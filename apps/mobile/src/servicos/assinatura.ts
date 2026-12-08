import {
  calcularProrata,
  aplicarDesconto,
  desserializarAssinatura,
  desserializarLicenca,
  PLANOS,
  AssinaturaResSchema,
  type Assinatura,
  type AssinaturaRes,
  type Centavos,
  type ConfirmarCompraPlayReq,
  type Licenca,
  type PlanoId,
  type Relogio,
  type RestaurarCompraPlayReq,
} from '@pdv/shared';
import type { Armazenamento } from '@/dados/armazenamento';
import { ErroAlteracaoBloqueada } from '@/dados/armazenamentoEscopo';
import { Observavel } from '@/dados/observavel';
import { registrar } from '@/diagnostico/registro';
import { ErroBackend, type Backend } from './backend';
import type { PontePlayBillingNativa } from './playBilling';
import { ReconciliadorPlay, type ResultadoReconciliacaoPlay } from './reconciliacaoPlay';

/** Só os campos que a API aceita (o schema é estrito): a compra da ponte traz também estado e reconhecimento. */
function reqDaCompra(req: ConfirmarCompraPlayReq): ConfirmarCompraPlayReq {
  const { productId, purchaseToken, packageName, planoId, codigoCupom } = req;
  return {
    productId,
    purchaseToken,
    ...(packageName !== undefined ? { packageName } : {}),
    ...(planoId !== undefined ? { planoId } : {}),
    ...(codigoCupom !== undefined ? { codigoCupom } : {}),
  };
}

export interface EstadoAssinatura {
  assinatura: Assinatura | null;
  /** Licença em cache: é ela que decide offline se pode abrir uma venda. */
  licenca: Licenca | null;
  /** Instante (relógio do app) da última sincronização; as telas usam como "agora". */
  agora: Date;
  /** true quando a última tentativa de falar com o servidor falhou e o app segue com o cache. */
  offline: boolean;
  /** Há compra da Google Play com pagamento pendente: o Pro libera quando a Google confirmar. */
  compraPendentePlay: boolean;
}

export interface PreviaTroca {
  planoId: PlanoId;
  efeito: 'agora' | 'proximo_ciclo';
  /** Cobrança proporcional no ato da confirmação (upgrade em plano ativo). */
  cobrancaAgoraCentavos: Centavos;
  vigenteEm: Date;
  novoPrecoCentavos: Centavos;
}

const CHAVE = 'assinatura';
/** Só o código do cupom da compra em curso na Play, para reenviar se a confirmação falhar. Nunca o token. */
const CHAVE_CUPOM_PLAY = 'cupomCompraPlay';

/**
 * Assinatura e licença neste aparelho. Delega ao `Backend` (API ou `BackendLocal`) e guarda o
 * resultado para o app continuar decidindo offline. `sincronizar` roda ao abrir o app e a cada
 * volta ao primeiro plano: no modo demo é aí que o tempo é avaliado e as cobranças acontecem.
 */
export class AssinaturaServico extends Observavel<EstadoAssinatura> {
  constructor(
    private readonly armazenamento: Armazenamento,
    private readonly relogio: Relogio,
    private readonly backend: Backend,
    private readonly temSessao: () => boolean,
    private readonly obterContaId?: () => string | null,
    /** Ponte nativa da Play injetada (testes). `undefined` usa o módulo real. */
    ponteGooglePlay?: PontePlayBillingNativa | null,
  ) {
    super({ assinatura: null, licenca: null, agora: relogio.agora(), offline: false, compraPendentePlay: false });
    this.reconciliador = new ReconciliadorPlay({
      temSessao,
      vinculo: () => this.vinculo(),
      obterConfiguracao: async () => (this.backend.obterConfiguracaoCobranca ? await this.backend.obterConfiguracaoCobranca() : null),
      obterCupom: () => this.armazenamento.obter<string>(CHAVE_CUPOM_PLAY),
      confirmar: (req) => this.confirmarCompraGooglePlay(req),
      aoMudarPendente: (pendente) => this.marcarCompraPendentePlay(pendente),
      ponte: ponteGooglePlay,
    });
  }

  private readonly reconciliador: ReconciliadorPlay;

  async carregar(): Promise<void> {
    const escopo = this.armazenamento.obterEscopo?.();
    const salvo = await this.armazenamento.obter<AssinaturaRes>(CHAVE);
    if (escopo !== this.armazenamento.obterEscopo?.()) throw new ErroBackend('conflito', 'A conta mudou durante a carga da licença.');
    if (salvo) { this.validarConta(salvo); this.aplicarEmMemoria(AssinaturaResSchema.parse(salvo)); }
    else this.limparMemoria();
  }

  async sincronizar(): Promise<void> {
    if (!this.temSessao()) return;
    const vinculo = this.vinculo();
    try {
      const res = await this.backend.obterAssinatura();
      if (vinculo !== this.vinculo()) return;
      if (res) await this.aplicar(res);
      else this.definir({ ...this.obter(), agora: this.relogio.agora(), offline: false });
    } catch (erro) {
      if (vinculo !== this.vinculo()) return;
      // A revalidação de perfil e o sync local bloqueiam gravações da loja por instantes ao voltar ao primeiro
      // plano. Nada foi gravado: o cache atual segue válido e a próxima sincronização renova a licença.
      if (erro instanceof ErroAlteracaoBloqueada) { registrar('assinatura', 'licença não gravada: troca de conta ou sync em andamento'); return; }
      if (!(erro instanceof ErroBackend)) throw erro;
      const offline = erro.codigo === 'rede';
      if (offline !== this.obter().offline) registrar('assinatura', offline ? 'sem conexão: usando a licença em cache' : 'sincronização falhou', { codigo: erro.codigo });
      this.definir({ ...this.obter(), agora: this.relogio.agora(), offline });
    }
    // Sem bloquear a interface: confirma na API compras da Play que ficaram sem acknowledge.
    void this.reconciliarComprasPlay();
  }

  /**
   * Consulta a Google Play e confirma no servidor as compras pagas e ainda não reconhecidas, e
   * atualiza `compraPendentePlay`. Nunca lança; execuções simultâneas compartilham o mesmo resultado.
   */
  reconciliarComprasPlay(): Promise<ResultadoReconciliacaoPlay> {
    return this.reconciliador.reconciliar();
  }

  marcarCompraPendentePlay(pendente: boolean): void {
    if (this.obter().compraPendentePlay === pendente) return;
    this.definir({ ...this.obter(), compraPendentePlay: pendente });
  }

  /** Cria a assinatura com 7 dias grátis. `tokenCartao` vem de `tokenizarCartaoMock` (ou do SDK do gateway). */
  async iniciarTeste(planoId: PlanoId, tokenCartao: string, codigoCupom?: string): Promise<void> {
    await this.alterar(() => this.backend.criarAssinatura({ planoId, tokenCartao, ...(codigoCupom ? { codigoCupom } : {}) }));
  }

  async trocarPlano(planoId: PlanoId): Promise<void> {
    await this.alterar(() => this.backend.trocarPlano(planoId));
  }

  async cancelar(): Promise<void> {
    await this.alterar(() => this.backend.cancelarAssinatura());
  }

  async reativar(planoId: PlanoId): Promise<void> {
    await this.alterar(() => this.backend.reativarAssinatura(planoId));
  }

  async atualizarCartao(tokenCartao: string): Promise<void> {
    await this.alterar(() => this.backend.atualizarCartao(tokenCartao));
  }

  async confirmarCompraGooglePlay(req: ConfirmarCompraPlayReq): Promise<void> {
    if (!this.backend.confirmarCompraGooglePlay) {
      throw new ErroBackend('conflito', 'Compra pela Google Play indisponível neste modo.');
    }
    const corpo = reqDaCompra(req);
    try {
      await this.alterar(() => this.backend.confirmarCompraGooglePlay!(corpo));
    } catch (erro) {
      await this.guardarCupomDaCompra(corpo.codigoCupom, erro);
      throw erro;
    }
    await this.armazenamento.remover(CHAVE_CUPOM_PLAY).catch(() => undefined);
  }

  async restaurarCompraGooglePlay(req: RestaurarCompraPlayReq): Promise<void> {
    if (!this.backend.restaurarCompraGooglePlay) {
      throw new ErroBackend('conflito', 'Restauração pela Google Play indisponível neste modo.');
    }
    await this.alterar(() => this.backend.restaurarCompraGooglePlay!(reqDaCompra(req)));
  }

  /**
   * Se a confirmação de uma compra com cupom falhar sem recusa definitiva (rede, servidor fora),
   * guarda só o código do cupom para o reconciliador reenviar. Recusa definitiva descarta.
   */
  private async guardarCupomDaCompra(codigoCupom: string | undefined, erro: unknown): Promise<void> {
    try {
      const definitiva = erro instanceof ErroBackend && (erro.status === 409 || erro.status === 400);
      if (definitiva) await this.armazenamento.remover(CHAVE_CUPOM_PLAY);
      else if (codigoCupom) await this.armazenamento.gravar(CHAVE_CUPOM_PLAY, codigoCupom);
    } catch {
      // O cupom é só um reforço da recuperação; a falha original é a que importa.
    }
  }

  async ativarPlanoGratuito(): Promise<void> {
    if (!this.backend.ativarPlanoGratuito) {
      throw new ErroBackend('conflito', 'Troca para o plano gratuito indisponível neste modo.');
    }
    await this.alterar(() => this.backend.ativarPlanoGratuito!());
  }

  /** O que a troca para `planoId` vai fazer, para mostrar antes de confirmar. `null` se não houver troca possível. */
  previaTroca(planoId: PlanoId): PreviaTroca | null {
    const { assinatura, agora } = this.obter();
    if (!assinatura || (assinatura.status !== 'em_teste' && assinatura.status !== 'ativa')) return null;
    if (planoId === assinatura.planoId && assinatura.planoAgendado === null) return null;
    const novoPrecoCentavos = aplicarDesconto(PLANOS[planoId].precoMensalCentavos, assinatura.cupom);
    const atual = aplicarDesconto(PLANOS[assinatura.planoId].precoMensalCentavos, assinatura.cupom);
    if (assinatura.status === 'ativa' && novoPrecoCentavos < atual) {
      return { planoId, efeito: 'proximo_ciclo', cobrancaAgoraCentavos: 0, vigenteEm: assinatura.periodoAtualFim, novoPrecoCentavos };
    }
    return { planoId, efeito: 'agora', cobrancaAgoraCentavos: calcularProrata(assinatura, planoId, agora), vigenteEm: agora, novoPrecoCentavos };
  }

  async limpar(): Promise<void> {
    const vinculo = this.vinculo();
    await this.armazenamento.remover(CHAVE);
    this.exigirVinculo(vinculo);
    this.limparMemoria();
  }

  limparMemoria(): void { this.definir({ assinatura: null, licenca: null, agora: this.relogio.agora(), offline: false, compraPendentePlay: false }); }

  private vinculo(): string { return JSON.stringify([this.armazenamento.obterEscopo?.(), this.obterContaId?.()]); }
  private exigirVinculo(esperado: string): void { if (esperado !== this.vinculo()) throw new ErroBackend('conflito', 'A conta mudou durante a operação.'); }
  private async alterar(operacao: () => Promise<AssinaturaRes>): Promise<void> {
    const vinculo = this.vinculo();
    const resultado = await operacao();
    this.exigirVinculo(vinculo);
    await this.aplicar(resultado);
  }

  private validarConta(res: AssinaturaRes): void {
    if (this.obterContaId && res.assinatura.contaId !== this.obterContaId()) throw new ErroBackend('conflito', 'A licença recebida pertence a outra conta.');
  }

  private async aplicar(res: AssinaturaRes): Promise<void> {
    const escopo = this.armazenamento.obterEscopo?.();
    this.validarConta(res);
    await this.armazenamento.gravar(CHAVE, res);
    if (escopo !== this.armazenamento.obterEscopo?.()) throw new ErroBackend('conflito', 'A conta mudou durante a atualização da licença.');
    this.validarConta(res);
    this.aplicarEmMemoria(res);
  }

  private aplicarEmMemoria(res: AssinaturaRes): void {
    const anterior = this.obter().assinatura;
    const nova = desserializarAssinatura(res.assinatura);
    this.definir({
      assinatura: nova,
      licenca: desserializarLicenca(res.licenca),
      agora: this.relogio.agora(),
      offline: false,
      compraPendentePlay: this.obter().compraPendentePlay,
    });
    if (anterior?.status !== nova.status || anterior?.planoId !== nova.planoId) {
      registrar('assinatura', 'assinatura mudou', {
        de: anterior ? { status: anterior.status, plano: anterior.planoId } : null,
        para: { status: nova.status, plano: nova.planoId, planoAgendado: nova.planoAgendado },
      });
    }
  }
}
