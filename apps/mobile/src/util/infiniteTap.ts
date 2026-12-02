/** Deeplink do InfiniteTap (InfinitePay): montagem do pedido e leitura do retorno. Funções puras. */

export const URL_RESULTADO_TAP = 'pdv://tap-resultado';
export const VALOR_MINIMO_TAP_CENTAVOS = 100;
export const MAXIMO_PARCELAS_TAP = 12;

export type MetodoTap = 'credit' | 'debit';

export interface PedidoInfiniteTap {
  valorCentavos: number;
  metodo: MetodoTap;
  parcelas: number;
  pedidoId: string;
  handle?: string | null;
}

/** Erro de validação com texto pronto para o operador. */
export class ErroInfiniteTap extends Error {
  constructor(mensagem: string) {
    super(mensagem);
    this.name = 'ErroInfiniteTap';
  }
}

export function montarUrlInfiniteTap(pedido: PedidoInfiniteTap): string {
  const { valorCentavos, metodo, parcelas, pedidoId } = pedido;
  if (!Number.isInteger(valorCentavos) || valorCentavos < VALOR_MINIMO_TAP_CENTAVOS) {
    throw new ErroInfiniteTap('O InfiniteTap aceita cobranças a partir de R$ 1,00.');
  }
  if (metodo !== 'credit' && metodo !== 'debit') throw new ErroInfiniteTap('Forma de pagamento inválida para o InfiniteTap.');
  if (!Number.isInteger(parcelas) || parcelas < 1) throw new ErroInfiniteTap('Número de parcelas inválido.');
  if (metodo === 'debit' && parcelas !== 1) throw new ErroInfiniteTap('Débito não aceita parcelamento.');
  if (parcelas > MAXIMO_PARCELAS_TAP) throw new ErroInfiniteTap(`O parcelamento vai até ${MAXIMO_PARCELAS_TAP}x.`);
  if (valorCentavos / parcelas < VALOR_MINIMO_TAP_CENTAVOS) throw new ErroInfiniteTap('Cada parcela precisa ser de pelo menos R$ 1,00.');
  if (!pedidoId.trim()) throw new ErroInfiniteTap('Identificador do pedido ausente.');

  const partes: [string, string][] = [
    ['amount', String(valorCentavos)],
    ['payment_method', metodo],
    ['installments', String(parcelas)],
    ['order_id', pedidoId],
    ['result_url', URL_RESULTADO_TAP],
    ['app_client_referrer', 'prisma-pdv'],
  ];
  const handle = pedido.handle?.trim();
  if (handle) partes.push(['handle', handle]);
  const consulta = partes.map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');
  return `infinitepaydash://infinitetap-app?${consulta}`;
}

export type ResultadoInfiniteTap =
  | { tipo: 'aprovado'; nsu: string; aut: string; bandeira: string | null }
  | { tipo: 'recusado' | 'divergente'; motivo: string };

type Parametros = Record<string, string | string[] | undefined>;

function texto(params: Parametros, chave: string): string {
  const v = params[chave];
  const bruto = Array.isArray(v) ? v[0] : v;
  return (bruto ?? '').trim();
}

/**
 * O InfinitePay não devolve campo de status: só é aprovado quando o pedido confere, há `nsu` e `aut`
 * e não veio `warning`. (Não verificado se isso cobre todos os erros do provedor.)
 */
export function lerResultadoInfiniteTap(params: Parametros, pedidoIdEsperado: string): ResultadoInfiniteTap {
  const pedido = texto(params, 'order_id');
  if (!pedidoIdEsperado || pedido !== pedidoIdEsperado) {
    return { tipo: 'divergente', motivo: 'O retorno do InfiniteTap não corresponde à cobrança em andamento.' };
  }
  const aviso = texto(params, 'warning');
  if (aviso) return { tipo: 'recusado', motivo: `O InfiniteTap não concluiu a cobrança: ${aviso}` };
  const nsu = texto(params, 'nsu');
  const aut = texto(params, 'aut');
  if (!nsu || !aut) return { tipo: 'recusado', motivo: 'O InfiniteTap não devolveu o comprovante (NSU e autorização).' };
  const bandeira = texto(params, 'card_brand');
  return { tipo: 'aprovado', nsu, aut, bandeira: bandeira || null };
}
