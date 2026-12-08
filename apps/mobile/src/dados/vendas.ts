import { multiplicarPreco, pagamentoManualDisponivel, somar, type Centavos, type PagamentoVenda, type Venda } from '@pdv/shared';
import { registrar } from '@/diagnostico/registro';
import { inicioDoDia } from '@/util/tempo';
import type { Ambiente } from './ambiente';
import { ErroDeDominio } from './erros';
import { Persistido } from './observavel';
import type { MeioPagamento, ProvedorVenda } from './tipos';

export function pagamentoAceitoNoApp(p: {
  meio: MeioPagamento;
  provedor?: ProvedorVenda | null;
  confirmacao?: PagamentoVenda['confirmacao'];
  identificadorExterno?: string;
}): boolean {
  if (pagamentoManualDisponivel(p)) return true;
  if (p.confirmacao === 'integrado' && (p.provedor === 'infinitepay' || p.provedor === 'mercadopago') && p.meio !== 'tap') {
    return true;
  }
  return p.meio === 'tap' && p.provedor === 'infinitepay' && p.confirmacao === 'aparelho' && Boolean(p.identificadorExterno);
}

/**
 * Troco só existe em dinheiro: inteiro, nunca negativo, e zero nos demais meios. Vale para parcelas novas
 * (carrinho, gravação do checkout e registro de venda); vendas já gravadas não são revalidadas.
 */
export function validarTrocoDaParcela(p: { meio: MeioPagamento; trocoCentavos?: Centavos }): void {
  const troco = p.trocoCentavos ?? 0;
  if (!Number.isInteger(troco) || troco < 0) throw new RangeError('O troco precisa ser um valor inteiro, sem negativo.');
  if (troco > 0 && p.meio !== 'dinheiro') throw new RangeError('Só o pagamento em dinheiro pode ter troco.');
}

export interface ItemNovaVenda {
  /** `null` para venda avulsa (valor digitado sem produto). */
  produtoId: string | null;
  descricao: string;
  /** Preço da unidade (ou do kg) em centavos. */
  precoUnitarioCentavos: Centavos;
  /** 1 un = 1000; 0,350 kg = 350. */
  quantidadeMilesimos: number;
}

export interface PagamentoNovaVenda {
  id?: string;
  meio: MeioPagamento;
  provedor?: ProvedorVenda | null;
  /** Quanto este meio pagou da venda (líquido: no dinheiro, sem o troco). A soma dos pagamentos é o total. */
  valorCentavos: Centavos;
  /** Troco devolvido (só dinheiro). Dinheiro recebido = valor + troco. */
  trocoCentavos?: Centavos;
  confirmacao?: PagamentoVenda['confirmacao'];
  identificadorExterno?: string;
  maquininha?: string;
}

export interface NovaVenda {
  itens: ItemNovaVenda[];
  pagamentos: PagamentoNovaVenda[];
  caixaId?: string | null;
  fiado?: Venda['fiado'];
}

export interface EstadoVendas {
  vendas: Venda[];
  /** O número exibido da venda é `numeroBase` + posição na ordem de criação. */
  numeroBase: number;
}

export interface ContextoVendas {
  sessao: () => { lojaId: string; aparelhoId: string; operadorId: string };
  caixaId?: () => string | null;
  autorizarCancelamento?: () => void;
  autorizarVenda?: () => void;
  conferirOutros?: () => boolean;
}

export const totalDoItem = (item: ItemNovaVenda): Centavos => multiplicarPreco(item.precoUnitarioCentavos, item.quantidadeMilesimos);

export const totalDosItens = (itens: readonly ItemNovaVenda[]): Centavos => somar(...itens.map(totalDoItem));

/** Vendas imutáveis: só o cancelamento muda o `status`. */
export class VendasRepo extends Persistido<EstadoVendas> {
  private ocultos: Venda[] = [];
  constructor(
    private readonly amb: Ambiente,
    private readonly contexto: ContextoVendas,
  ) {
    super(amb.armazenamento, 'vendas', { vendas: [], numeroBase: 0 });
  }

  protected validarCarregado(valor: EstadoVendas): EstadoVendas {
    if (this.contexto.conferirOutros?.() === false) {
      this.ocultos = valor.vendas.filter(v => v.operadorId !== this.contexto.sessao().operadorId);
      return { ...valor, vendas: valor.vendas.filter(v => !this.ocultos.includes(v)) };
    }
    this.ocultos = [];
    return valor;
  }

  protected override paraGravar(novo: EstadoVendas): EstadoVendas {
    return { ...novo, vendas: [...novo.vendas, ...this.ocultos.filter(o => !novo.vendas.some(n => n.id === o.id))] };
  }

  override limparMemoria(): void { this.ocultos = []; super.limparMemoria(); }

  /** Da mais recente para a mais antiga. */
  listar(): Venda[] {
    return [...this.obter().vendas].sort((a, b) => b.criadaEm.localeCompare(a.criadaEm));
  }

  listarPorDia(dia: Date): Venda[] {
    const inicio = inicioDoDia(dia).getTime();
    const fim = inicio + 24 * 60 * 60 * 1000;
    return this.listar().filter((v) => {
      const t = new Date(v.criadaEm).getTime();
      return t >= inicio && t < fim;
    });
  }

  /** "#000230". */
  numeroDe(venda: Venda): string {
    const { vendas, numeroBase } = this.obter();
    const ordem = [...vendas].sort((a, b) => a.criadaEm.localeCompare(b.criadaEm)).findIndex((v) => v.id === venda.id);
    return `#${String(numeroBase + ordem + 1).padStart(6, '0')}`;
  }

  /**
   * Registra uma venda concluída. Nunca depende da rede nem do estado da assinatura: quem já abriu a
   * venda consegue fechá-la. Lança `ErroDeDominio` se não houver itens ou se os pagamentos não fecharem o total.
   */
  async registrar(nova: NovaVenda, id?: string, criadaEm?: string): Promise<Venda> {
    const existente = id ? this.obter().vendas.find((v) => v.id === id) : null;
    if (existente) return existente;
    if (!id) this.contexto.autorizarVenda?.();
    if (nova.pagamentos.some((p) => !pagamentoAceitoNoApp(p))) throw new Error('Pagamento integrado indisponível nesta fase.');
    nova.pagamentos.forEach(validarTrocoDaParcela);
    if (nova.itens.length === 0) throw new ErroDeDominio('sem_itens', 'Adicione ao menos um item à venda.');
    const totalCentavos = totalDosItens(nova.itens);
    if (somar(...nova.pagamentos.map((p) => p.valorCentavos), nova.fiado?.valorCentavos ?? 0) !== totalCentavos) {
      throw new ErroDeDominio('pagamento_incompleto', 'Os pagamentos não fecham o total da venda.');
    }
    const { lojaId, aparelhoId, operadorId } = this.contexto.sessao();
    const venda: Venda = {
      id: id ?? this.amb.novoId(),
      lojaId,
      aparelhoId,
      operadorId,
      ...(nova.fiado ? { fiado: nova.fiado } : {}),
      itens: nova.itens.map((item) => ({
        id: this.amb.novoId(),
        produtoId: item.produtoId,
        descricao: item.descricao,
        precoUnitarioCentavos: item.precoUnitarioCentavos,
        quantidadeMilesimos: item.quantidadeMilesimos,
        totalCentavos: totalDoItem(item),
      })),
      pagamentos: nova.pagamentos.map((p) => ({
        id: p.id ?? this.amb.novoId(),
        meio: p.meio,
        provedor: p.provedor ?? null,
        valorCentavos: p.valorCentavos,
        trocoCentavos: p.trocoCentavos ?? 0,
        ...(p.confirmacao ? { confirmacao: p.confirmacao } : {}),
        ...(p.identificadorExterno ? { identificadorExterno: p.identificadorExterno } : {}),
        ...(p.maquininha ? { maquininha: p.maquininha } : {}),
      })),
      totalCentavos,
      status: 'concluida',
      criadaEm: criadaEm ?? this.amb.relogio.agora().toISOString(),
      caixaId: nova.caixaId !== undefined ? nova.caixaId : this.contexto.caixaId?.() ?? null,
    };
    await this.modificar((atual) => ({ ...atual, vendas: [...atual.vendas, venda] }));
    registrar('venda', 'venda registrada', {
      totalCentavos,
      itens: venda.itens.length,
      meios: venda.pagamentos.map((p) => p.meio),
    });
    return venda;
  }

  async cancelar(id: string, motivo = 'Cancelamento solicitado pelo operador', estorno: NonNullable<Venda['cancelamento']>['estorno'] = 'nao_realizado'): Promise<Venda> {
    this.contexto.autorizarCancelamento?.();
    let resultado: Venda | undefined;
    await this.modificar((atual) => {
      const venda = atual.vendas.find((v) => v.id === id);
      if (!venda) throw new ErroDeDominio('venda_inexistente', 'Venda não encontrada.');
      if (venda.status === 'cancelada') { resultado = venda; return atual; }
      resultado = { ...venda, status: 'cancelada', cancelamento: { id: this.amb.novoId(), em: this.amb.relogio.agora().toISOString(), operadorId: this.contexto.sessao().operadorId, motivo, estorno } };
      return { ...atual, vendas: atual.vendas.map((v) => v.id === id ? resultado! : v) };
    });
    return resultado!;
  }

  async substituirTodas(estado: EstadoVendas): Promise<void> {
    this.ocultos = [];
    await this.modificar(() => estado);
  }
}
