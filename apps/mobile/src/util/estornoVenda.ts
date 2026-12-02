import type { PagamentoVenda, ResultadoEstornoCobranca, Venda } from '@pdv/shared';
import { NOME_PROVEDOR } from '@/telas/pagar/rotulos';

export type EstornoCancelamento = NonNullable<Venda['cancelamento']>['estorno'];

/** Provedores cuja API estorna Pix (a InfinitePay não tem API de estorno). */
const COM_ESTORNO_API = new Set<string>(['mercadopago', 'asaas', 'picpay', 'pagbank']);

export interface AcaoEstorno {
  pagamentoId: string;
  /** `api`: o PDV pede o estorno ao provedor; `manual`: o dono estorna no app do provedor/maquininha. */
  tipo: 'api' | 'manual';
  provedorNome: string | null;
  valorCentavos: number;
}

type ParcelaEstorno = Pick<PagamentoVenda, 'id' | 'meio' | 'provedor' | 'valorCentavos'> & { confirmacao?: PagamentoVenda['confirmacao'] };

/**
 * O que fazer com cada pagamento ao cancelar a venda. O id do pagamento integrado é o id da cobrança no servidor
 * (é o que `vincularCobrancas` usa), então basta ele para pedir o estorno. Dinheiro não tem estorno.
 */
export function planejarEstornos(pagamentos: readonly ParcelaEstorno[]): AcaoEstorno[] {
  const acoes: AcaoEstorno[] = [];
  for (const p of pagamentos) {
    if (p.meio === 'dinheiro') continue;
    const nome = p.provedor ? NOME_PROVEDOR[p.provedor] : null;
    const api = p.confirmacao === 'integrado' && p.meio === 'pix' && p.provedor != null && COM_ESTORNO_API.has(p.provedor);
    acoes.push({ pagamentoId: p.id, tipo: api ? 'api' : 'manual', provedorNome: nome, valorCentavos: p.valorCentavos });
  }
  return acoes;
}

export const temEstornoPelaApi = (acoes: readonly AcaoEstorno[]): boolean => acoes.some((a) => a.tipo === 'api');
export const temEstornoManual = (acoes: readonly AcaoEstorno[]): boolean => acoes.some((a) => a.tipo === 'manual');

export const DICA_ESTORNO_MANUAL = 'Estorne no app do provedor.';

/** Resultado do provedor → andamento gravado no cancelamento. */
export function estornoDoResultado(status: ResultadoEstornoCobranca['status']): Exclude<EstornoCancelamento, 'nao_realizado' | 'manual'> {
  if (status === 'concluido') return 'concluido';
  if (status === 'recusado') return 'recusado';
  return 'solicitado';
}

export type DesfechoEstorno = Exclude<EstornoCancelamento, 'nao_realizado' | 'manual'> | 'erro';

export interface ResultadoEstornos {
  desfechos: { pagamentoId: string; desfecho: DesfechoEstorno }[];
  /** Valor para `cancelamento.estorno`. */
  estorno: EstornoCancelamento;
  /** Nenhum estorno foi aceito e houve erro: a venda não deve ser cancelada ainda. */
  abortar: boolean;
}

/** Valor agregado do cancelamento: pior caso primeiro; sobra de estorno manual vira `manual`. */
export function agregarEstorno(desfechos: readonly DesfechoEstorno[], haManual: boolean): EstornoCancelamento {
  if (desfechos.some((d) => d === 'recusado' || d === 'erro')) return 'recusado';
  if (desfechos.includes('solicitado')) return 'solicitado';
  if (haManual) return 'manual';
  return desfechos.length > 0 ? 'concluido' : 'nao_realizado';
}

/** Executa os estornos pela API, um de cada vez; só os de tipo `api`. Falha de rede/servidor vira `erro`. */
export async function executarEstornos(
  acoes: readonly AcaoEstorno[],
  estornar: (cobrancaId: string) => Promise<ResultadoEstornoCobranca>,
): Promise<ResultadoEstornos> {
  const desfechos: ResultadoEstornos['desfechos'] = [];
  for (const a of acoes.filter((x) => x.tipo === 'api')) {
    try {
      desfechos.push({ pagamentoId: a.pagamentoId, desfecho: estornoDoResultado((await estornar(a.pagamentoId)).status) });
    } catch {
      desfechos.push({ pagamentoId: a.pagamentoId, desfecho: 'erro' });
      break;
    }
  }
  const lista = desfechos.map((d) => d.desfecho);
  const aceitos = lista.some((d) => d === 'concluido' || d === 'solicitado');
  return {
    desfechos,
    estorno: agregarEstorno(lista, temEstornoManual(acoes)),
    abortar: lista.includes('erro') && !aceitos,
  };
}

/** Mensagem curta para o dono depois de estornar e cancelar. */
export function mensagemDoEstorno(estorno: EstornoCancelamento): string {
  switch (estorno) {
    case 'concluido': return 'Venda cancelada e valor estornado.';
    case 'solicitado': return 'Venda cancelada. O estorno foi solicitado e o provedor conclui em instantes.';
    case 'recusado': return 'Venda cancelada, mas o estorno não foi concluído. Confira no painel do provedor.';
    case 'manual': return `Venda cancelada. ${DICA_ESTORNO_MANUAL}`;
    default: return 'Venda cancelada.';
  }
}
