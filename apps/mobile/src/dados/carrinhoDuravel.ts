import type { Produto, Venda } from '@pdv/shared';
import { Carrinho, type EstadoCarrinho, type Parcela } from './carrinho';
import type { PersistenciaCheckout, RegistroCheckout } from './checkoutTipos';
import { registrar } from '@/diagnostico/registro';
import { Observavel } from './observavel';
import { MOTIVO_PARCELA_INTEGRADA, normalizarMotivo, parcelaDesfazivel, type AuditoriaRecebimentoDesfeito, type MotivoDesfazerRecebimento } from './recebimentoDesfeito';
import { pagamentoAceitoNoApp } from './vendas';

const vazio = (): EstadoCarrinho => ({ itens: [], parcelas: [], removido: null, concluidaId: null });
type ProdutoCarrinho = Pick<Produto, 'id' | 'nome' | 'ean' | 'precoCentavos' | 'unidade'>;

/** ID de uma venda que o app registrou antes de fechar sem chegar ao recibo. Só memória: não é gravado. */
export class AvisoVendaRecuperada extends Observavel<string | null> {
  constructor() { super(null); }
  mostrar(vendaId: string | null): void { if (this.obter() !== vendaId) this.definir(vendaId); }
}

/** Fachada assíncrona do app. Carrinho continua sendo o redutor puro usado pelos testes de domínio. */
export class CarrinhoDuravel extends Observavel<EstadoCarrinho> {
  /** Venda concluída e descartada na reabertura: a UI avisa que ela já existe, para não cobrar de novo. */
  readonly vendaRecuperada = new AvisoVendaRecuperada();
  private registro: RegistroCheckout | null = null;
  private fila: Promise<void> = Promise.resolve();
  private persistencia: PersistenciaCheckout | null = null;
  private contexto: { novoId: () => string; agora: () => string; caixaId: () => string | null; aposConcluir?: () => Promise<void>; podeAlterar?: () => boolean; podeIniciar?: () => boolean } | null = null;

  constructor() { super(vazio()); }

  configurar(persistencia: PersistenciaCheckout, contexto: NonNullable<CarrinhoDuravel['contexto']>): void {
    this.persistencia = persistencia;
    this.contexto = contexto;
  }
  pendenteNoCaixa(caixaId: string): boolean { return this.registro?.caixaId === caixaId && !this.obter().concluidaId && this.obter().itens.length > 0; }
  vendaIdAtual(): string | null { return this.registro?.vendaId ?? null; }
  aguardarGravacoes(): Promise<void> { return this.fila; }
  limparMemoria(): void { this.registro = null; this.vendaRecuperada.mostrar(null); this.definir(vazio()); }
  vendaRecuperadaId(): string | null { return this.vendaRecuperada.obter(); }
  dispensarVendaRecuperada(): void { this.vendaRecuperada.mostrar(null); }
  private exigirDisponivel(): void {
    if (this.contexto?.podeAlterar?.() === false) throw new Error('Aguarde a troca de conta antes de alterar o checkout.');
  }

  private enfileirar<T>(tarefa: () => Promise<T>): Promise<T> {
    const resultado = this.fila.then(tarefa);
    this.fila = resultado.then(() => undefined, () => undefined);
    return resultado;
  }

  carregar(): Promise<void> {
    return this.enfileirar(async () => {
      if (!this.persistencia) throw new Error('Persistência do checkout não configurada.');
      const salvo = await this.persistencia.carregar();
      // Venda concluída já está gravada (venda/outbox no mesmo commit, validada em carregar): reabrir não pode
      // reapresentá-la como carrinho. Descarta só o rascunho concluído; se falhar, preserva o estado e propaga.
      if (salvo?.estado.concluidaId) {
        await this.persistencia.salvar(null);
        this.registro = null;
        this.vendaRecuperada.mostrar(salvo.vendaId);
        this.definir(vazio());
        return;
      }
      this.registro = salvo;
      this.definir(salvo?.estado ?? vazio());
    });
  }

  private mudar(operacao: (redutor: Carrinho) => void): Promise<void> {
    return this.enfileirar(async () => {
      if (!this.persistencia || !this.contexto) throw new Error('Persistência do checkout não configurada.');
      this.exigirDisponivel();
      if (this.obter().itens.length === 0 && this.contexto.podeIniciar?.() === false) throw new Error('Entre novamente antes de iniciar uma nova venda.');
      if (this.obter().concluidaId) throw new Error('Esta venda já foi concluída. Inicie uma nova venda.');
      const redutor = new Carrinho();
      redutor.restaurar(this.obter());
      operacao(redutor);
      const estado = redutor.obter();
      if (this.obter().parcelas.length > 0 && JSON.stringify(estado.itens) !== JSON.stringify(this.obter().itens)) {
        throw new Error('Conclua a cobrança antes de alterar os itens recebidos.');
      }
      const registro = estado.itens.length === 0 ? null : {
        vendaId: this.registro?.vendaId ?? this.contexto.novoId(),
        criadaEm: this.registro?.criadaEm ?? this.contexto.agora(),
        caixaId: this.registro ? this.registro.caixaId : this.contexto.caixaId(),
        estado,
      };
      await this.persistencia.salvar(registro);
      this.registro = registro;
      // Começar uma nova venda encerra o aviso da venda recuperada.
      if (estado.itens.length > 0) this.vendaRecuperada.mostrar(null);
      this.definir(estado);
    });
  }

  readonly adicionarProduto = (produto: ProdutoCarrinho, milesimos?: number) => this.mudar((r) => r.adicionarProduto(produto, milesimos));
  readonly adicionarAvulso = (valor: number, descricao: string) => this.mudar((r) => r.adicionarAvulso(valor, descricao));
  readonly definirQuantidade = (chave: string, quantidade: number) => this.mudar((r) => r.definirQuantidade(chave, quantidade));
  readonly remover = (chave: string) => this.mudar((r) => r.remover(chave));
  readonly desfazerRemocao = () => this.mudar((r) => r.desfazerRemocao());
  readonly destacar = (chave: string) => this.mudar((r) => r.destacar(chave));
  readonly adicionarParcela = (parcela: Parcela) => this.mudar((r) => {
    if (!pagamentoAceitoNoApp(parcela)) throw new Error('Pagamento integrado indisponível nesta fase.');
    r.adicionarParcela(parcela);
  });

  /**
   * Desfaz um recebimento manual registrado por engano antes de concluir a venda. A parcela e a auditoria
   * saem do mesmo commit; só depois de gravado o estado é publicado. O ID da venda não muda.
   */
  readonly desfazerRecebimento = (indice: number, motivo: MotivoDesfazerRecebimento, motivoTexto?: string): Promise<void> => this.enfileirar(async () => {
    if (!this.persistencia || !this.contexto) throw new Error('Persistência do checkout não configurada.');
    this.exigirDisponivel();
    const atual = this.obter();
    if (atual.concluidaId) throw new Error('Esta venda já foi concluída. Não há recebimento a desfazer.');
    const parcela = atual.parcelas[indice];
    if (!parcela) throw new Error('Recebimento não encontrado.');
    if (!parcelaDesfazivel(parcela)) throw new Error(MOTIVO_PARCELA_INTEGRADA);
    const { motivo: m, motivoTexto: texto } = normalizarMotivo(motivo, motivoTexto);
    if (!this.persistencia.desfazerRecebimento) throw new Error('Esta persistência não permite desfazer recebimentos.');
    const gravado = await this.persistencia.desfazerRecebimento({ indice, motivo: m, motivoTexto: texto, id: this.contexto.novoId(), em: this.contexto.agora() });
    this.registro = gravado;
    this.definir(gravado.estado);
  });

  listarRecebimentosDesfeitos(): Promise<AuditoriaRecebimentoDesfeito[]> {
    if (!this.persistencia) return Promise.reject(new Error('Persistência do checkout não configurada.'));
    if (!this.persistencia.listarRecebimentosDesfeitos) return Promise.reject(new Error('Esta persistência não guarda auditoria de recebimentos desfeitos.'));
    return this.persistencia.listarRecebimentosDesfeitos();
  }

  readonly limpar = (): Promise<void> => this.enfileirar(async () => {
    if (!this.persistencia) throw new Error('Persistência do checkout não configurada.');
    this.exigirDisponivel();
    if (this.obter().parcelas.length > 0 && !this.obter().concluidaId) throw new Error('Há valores recebidos. Conclua a venda antes de limpar.');
    await this.persistencia.salvar(null);
    this.registro = null;
    this.definir(vazio());
  });

  readonly concluir = (): Promise<Venda> => this.enfileirar(async () => {
    if (!this.persistencia) throw new Error('Persistência do checkout não configurada.');
    this.exigirDisponivel();
    if (!this.obter().concluidaId && this.obter().parcelas.some((p) => !pagamentoAceitoNoApp(p))) throw new Error('Pagamento integrado indisponível nesta fase. Preserve o checkout para recuperação.');
    const venda = await this.persistencia.concluir();
    // A venda já está confirmada no disco: a releitura pós-commit não pode transformar sucesso em falha.
    try { await this.contexto?.aposConcluir?.(); }
    catch (erro) { registrar('venda', 'releitura após concluir a venda falhou', { mensagem: erro instanceof Error ? erro.message : String(erro) }); }
    // Não há segunda gravação: o serviço já confirmou venda/outbox/rascunho no mesmo commit.
    if (this.registro) this.registro = { ...this.registro, estado: { ...this.obter(), concluidaId: venda.id } };
    this.definir({ ...this.obter(), concluidaId: venda.id });
    return venda;
  });
}

