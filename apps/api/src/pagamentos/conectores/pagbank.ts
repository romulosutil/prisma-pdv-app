import { createHash, timingSafeEqual } from 'node:crypto';
import { ConectarPagBankReqSchema, type AmbienteConectorPix, type ConectarPagBankReq } from '@pdv/shared';
import {
  ErroConector, type AvisoBruto, type CobrancaNoProvedor, type ConectorPix, type CtxChamada, type StatusNormalizado,
} from './tipos';

/**
 * Conector Pix do PagBank (Orders API). Spec: seção "PagBank" de docs/pesquisa-pagamentos-conectores.md.
 * Itens marcados NÃO VERIFICADO na pesquisa são tratados de forma defensiva e comentados abaixo.
 * Nunca registrar nem devolver o token.
 */

export interface CredencialPagBank {
  token: string;
  ambiente: AmbienteConectorPix;
}

const BASE_URL: Record<AmbienteConectorPix, string> = {
  producao: 'https://api.pagseguro.com',
  sandbox: 'https://sandbox.api.pagseguro.com',
};

const ID_PEDIDO_INEXISTENTE = 'ORDE_00000000-0000-0000-0000-000000000000';
const OFFSET_BRASIL_MS = 3 * 3_600_000;

type Objeto = Record<string, unknown>;

const objeto = (v: unknown): Objeto | null => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Objeto) : null);
const texto = (v: unknown): string | null => (typeof v === 'string' && v.trim() !== '' ? v.trim() : null);
const inteiro = (v: unknown): number | null => (typeof v === 'number' && Number.isSafeInteger(v) && v >= 0 ? v : null);

/** ISO-8601 com offset -03:00 (America/Sao_Paulo, sem horário de verão desde 2019). */
export function dataComOffsetBrasil(d: Date): string {
  return `${new Date(d.getTime() - OFFSET_BRASIL_MS).toISOString().slice(0, 19)}-03:00`;
}

function dataOuNull(v: unknown): Date | null {
  const t = texto(v);
  if (!t) return null;
  const d = new Date(t);
  return Number.isNaN(d.getTime()) ? null : d;
}

interface Resposta {
  status: number;
  json: unknown;
}

async function chamar(
  cred: CredencialPagBank,
  ctx: CtxChamada,
  metodo: 'GET' | 'POST',
  caminho: string,
  corpo?: unknown,
  cabecalhosExtras: Record<string, string> = {},
): Promise<Resposta> {
  const controle = new AbortController();
  const prazo = setTimeout(() => controle.abort(), ctx.timeoutMs);
  let res: Response;
  let bruto: string;
  try {
    res = await ctx.fetch(`${BASE_URL[cred.ambiente]}${caminho}`, {
      method: metodo,
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${cred.token}`,
        ...(corpo === undefined ? {} : { 'Content-Type': 'application/json' }),
        ...cabecalhosExtras,
      },
      body: corpo === undefined ? undefined : JSON.stringify(corpo),
      signal: controle.signal,
    });
    bruto = await res.text();
  } catch {
    throw new ErroConector('indisponivel');
  } finally {
    clearTimeout(prazo);
  }

  if (res.status === 401 || res.status === 403) throw new ErroConector('credencial_invalida', res.status);
  if (res.status === 404) throw new ErroConector('nao_encontrado', res.status);
  if (res.status === 409) throw new ErroConector('idempotencia_conflito', res.status);
  if (res.status === 429) {
    const retry = Number(res.headers.get('retry-after'));
    throw new ErroConector('limite', res.status, null, Number.isFinite(retry) && retry > 0 ? Math.min(3_600_000, retry * 1000) : null);
  }
  if (res.status >= 500) throw new ErroConector('indisponivel', res.status);
  if (!res.ok) throw new ErroConector('invalido', res.status);

  let json: unknown = null;
  try {
    json = bruto ? JSON.parse(bruto) : null;
  } catch {
    throw new ErroConector('resposta_invalida', res.status);
  }
  return { status: res.status, json };
}

interface ChargePagBank {
  id: string | null;
  status: string;
  valor: number | null;
  pago: number | null;
  estornado: number;
  temPagoEm: boolean;
}

function lerCharges(pedido: Objeto): ChargePagBank[] {
  const lista = Array.isArray(pedido.charges) ? pedido.charges : [];
  return lista.flatMap((item) => {
    const c = objeto(item);
    if (!c) return [];
    const valor = objeto(c.amount);
    const resumo = objeto(valor?.summary);
    return [{
      id: texto(c.id),
      status: (texto(c.status) ?? '').toUpperCase(),
      valor: inteiro(valor?.value),
      // `summary.paid` é o valor efetivamente pago; sem ele, o valor da cobrança (Pix paga sempre o valor total do QR).
      pago: inteiro(resumo?.paid) ?? inteiro(valor?.value),
      estornado: inteiro(resumo?.refunded) ?? 0,
      temPagoEm: texto(c.paid_at) !== null,
    }];
  });
}

/** Identificador estável e não reversível da conta: prefixo do SHA-256 do token. O token em si nunca sai daqui. */
function contaDoToken(token: string): string {
  return createHash('sha256').update(token).digest('hex').slice(0, 16);
}

/**
 * Mapeia o pedido do PagBank para o formato do PDV.
 * - sem `charges`: pendente (ou expirada depois da `expiration_date` do QR);
 * - PAID: paga (reembolso parcial mantém PAID; só vira estornada se o reembolso cobrir todo o valor pago);
 * - CANCELED: estornada se chegou a ser paga (`paid_at`/`summary.refunded`), senão cancelada;
 * - DECLINED: falhou.
 * O enum completo de status de charge Pix é NÃO VERIFICADO: o que não é conhecido vira `desconhecido`
 * (o motor reconsulta; nunca marca como paga por suposição).
 */
export function lerPedidoPagBank(corpo: unknown, cred: CredencialPagBank, agora: Date): CobrancaNoProvedor {
  const pedido = objeto(corpo);
  const id = texto(pedido?.id);
  if (!pedido || !id) throw new ErroConector('resposta_invalida');
  const qr = objeto(Array.isArray(pedido.qr_codes) ? pedido.qr_codes[0] : null);
  const copiaECola = texto(qr?.text);
  const expiraEm = dataOuNull(qr?.expiration_date);
  const valorQr = inteiro(objeto(qr?.amount)?.value);
  const charges = lerCharges(pedido);

  let status: StatusNormalizado;
  let statusBruto: string;
  let valorPagoCentavos: number | null = null;
  const paga = charges.find((c) => c.status === 'PAID');
  const cancelada = charges.find((c) => c.status === 'CANCELED');
  const recusada = charges.find((c) => c.status === 'DECLINED');
  if (paga) {
    statusBruto = 'PAID';
    valorPagoCentavos = paga.pago;
    status = paga.pago !== null && paga.pago > 0 && paga.estornado >= paga.pago ? 'estornada' : 'paga';
  } else if (cancelada) {
    statusBruto = 'CANCELED';
    const foiPaga = cancelada.estornado > 0 || cancelada.temPagoEm;
    valorPagoCentavos = foiPaga ? cancelada.pago : null;
    status = foiPaga ? 'estornada' : 'cancelada';
  } else if (recusada) {
    statusBruto = 'DECLINED';
    status = 'falhou';
  } else if (charges.length > 0) {
    statusBruto = charges[0]!.status || 'DESCONHECIDO';
    // Ex.: WAITING/IN_ANALYSIS (NÃO VERIFICADO para Pix): ainda sem confirmação de pagamento.
    status = ['WAITING', 'IN_ANALYSIS', 'AUTHORIZED'].includes(statusBruto) ? 'pendente' : 'desconhecido';
  } else if (expiraEm && expiraEm.getTime() <= agora.getTime()) {
    statusBruto = 'EXPIRED';
    status = 'expirada';
  } else {
    statusBruto = 'WAITING';
    status = 'pendente';
  }

  return {
    idProvedor: id,
    referenciaExterna: texto(pedido.reference_id),
    status,
    statusBruto,
    detalheBruto: null,
    valorCentavos: valorQr ?? paga?.valor ?? null,
    valorPagoCentavos,
    // O link QRCODE.BASE64 exigiria uma chamada extra por cobrança; o app gera o QR a partir do copia-e-cola (`text`).
    pix: copiaECola ? { qrCode: copiaECola, qrCodeBase64: null, ticketUrl: null } : null,
    expiraEm,
    // A API não devolve a conta recebedora: usa-se a identificação derivada do token (a mesma de `validarCredencial`).
    contaRecebedoraId: contaDoToken(cred.token),
  };
}

function cabecalho(a: AvisoBruto, nome: string): string | null {
  for (const [k, v] of Object.entries(a.cabecalhos)) {
    if (k.toLowerCase() === nome && typeof v === 'string' && v.trim() !== '') return v.trim();
  }
  return null;
}

export function criarConectorPagBank(): ConectorPix<CredencialPagBank, ConectarPagBankReq> {
  async function buscarPedido(cred: CredencialPagBank, idProvedor: string, ctx: CtxChamada): Promise<CobrancaNoProvedor | null> {
    try {
      const { json } = await chamar(cred, ctx, 'GET', `/orders/${encodeURIComponent(idProvedor)}`);
      return lerPedidoPagBank(json, cred, ctx.agora());
    } catch (erro) {
      if (erro instanceof ErroConector && erro.tipo === 'nao_encontrado') return null;
      throw erro;
    }
  }

  return {
    provedor: 'pagbank',
    schemaConexao: ConectarPagBankReqSchema,
    capacidades: {
      // QR Pix não pago não tem endpoint de cancelamento (só expira): `false` faz o motor cancelar só localmente.
      cancelar: false,
      estornar: true,
      // Aviso automático: `notification_urls` vai em cada pedido; não há cadastro de webhook.
      webhook: 'automatico',
      expiracaoMaximaMs: 24 * 3_600_000,
    },

    montarCredencial(req, atual) {
      const token = req.token ?? atual?.token;
      const ambiente = req.ambiente ?? atual?.ambiente;
      if (!token || !ambiente) throw new ErroConector('invalido');
      return { token, ambiente };
    },

    async validarCredencial(cred, ctx) {
      // NÃO VERIFICADO: pedido inexistente responde 404 com token válido e 401/403 com token inválido.
      try {
        await chamar(cred, ctx, 'GET', `/orders/${ID_PEDIDO_INEXISTENTE}`);
      } catch (erro) {
        if (!(erro instanceof ErroConector && erro.tipo === 'nao_encontrado')) throw erro;
      }
      return { contaProvedorId: contaDoToken(cred.token), ambiente: cred.ambiente, rotulo: null };
    },

    async criarCobranca(cred, e, ctx) {
      // `customer` é omitido de propósito: a obrigatoriedade para pedidos só com `qr_codes` é NÃO VERIFICADA e o PDV
      // não tem (nem deve enviar) CPF/dados do comprador. Se o PagBank exigir, a resposta 4xx vira `invalido`.
      const corpo = {
        reference_id: e.cobrancaId,
        items: [{ name: (e.descricao ?? '').trim().slice(0, 100) || 'Venda PDV', quantity: 1, unit_amount: e.valorCentavos }],
        qr_codes: [{ amount: { value: e.valorCentavos }, expiration_date: dataComOffsetBrasil(e.expiraEm) }],
        notification_urls: e.urlAviso ? [e.urlAviso] : undefined,
      };
      // `x-idempotency-key`: suporte NÃO VERIFICADO; se ignorado, o motor evita duplicar pela referência.
      const { json } = await chamar(cred, ctx, 'POST', '/orders', corpo, { 'x-idempotency-key': e.chaveIdempotencia });
      const c = lerPedidoPagBank(json, cred, ctx.agora());
      if (!c.pix) throw new ErroConector('resposta_invalida');
      return { ...c, referenciaExterna: c.referenciaExterna ?? e.cobrancaId, expiraEm: c.expiraEm ?? e.expiraEm };
    },

    async consultarCobranca(cred, ref, ctx) {
      if (ref.idProvedor) return buscarPedido(cred, ref.idProvedor, ctx);
      // Busca por `reference_id` (NÃO VERIFICADO: `GET /orders?reference_id=`). Resposta esperada `{orders:[...]}`;
      // 404/400, lista vazia ou formato desconhecido = ainda não existe no provedor.
      try {
        const { json } = await chamar(cred, ctx, 'GET', `/orders?reference_id=${encodeURIComponent(ref.referenciaExterna)}`);
        const lista = objeto(json)?.orders;
        const achado = Array.isArray(lista) ? lista.find((o) => objeto(o)?.reference_id === ref.referenciaExterna) : null;
        return achado ? lerPedidoPagBank(achado, cred, ctx.agora()) : null;
      } catch (erro) {
        if (erro instanceof ErroConector && (erro.tipo === 'nao_encontrado' || erro.tipo === 'invalido')) return null;
        throw erro;
      }
    },

    async cancelarCobranca() {
      // Sem endpoint de cancelamento para QR não pago; com `capacidades.cancelar=false` o motor nem chama.
      throw new ErroConector('nao_cancelavel');
    },

    async estornarCobranca(cred, idProvedor, e, ctx) {
      const { json } = await chamar(cred, ctx, 'GET', `/orders/${encodeURIComponent(idProvedor)}`);
      const pedido = objeto(json);
      const charge = pedido ? lerCharges(pedido).find((c) => c.status === 'PAID' && c.id) : undefined;
      if (!charge?.id) throw new ErroConector('nao_cancelavel');
      // Suporte a estorno de Pix por este endpoint: NÃO VERIFICADO.
      const { json: resp } = await chamar(
        cred, ctx, 'POST', `/charges/${encodeURIComponent(charge.id)}/cancel`,
        { amount: { value: e.valorCentavos } }, { 'x-idempotency-key': e.chaveIdempotencia },
      );
      const r = objeto(resp);
      const bruto = (texto(r?.status) ?? '').toUpperCase();
      // Estorno parcial mantém PAID (com `summary.refunded`); total vira CANCELED.
      const status = bruto === 'DECLINED' ? 'recusado' : bruto === 'PAID' || bruto === 'CANCELED' ? 'concluido' : 'pendente';
      return { estornoId: texto(r?.id) ?? charge.id, status };
    },

    autenticarAviso(a, _segredo, cred) {
      // Sandbox pode omitir o header (relatado, NÃO VERIFICADO): sem header = `nao_verificavel`, e o motor
      // sempre re-consulta o pedido antes de confiar no aviso.
      const recebido = cabecalho(a, 'x-authenticity-token');
      if (!recebido) return 'nao_verificavel';
      const esperado = createHash('sha256').update(`${cred.token}-${a.corpoBruto}`).digest('hex');
      const x = Buffer.from(recebido.toLowerCase(), 'utf8');
      const y = Buffer.from(esperado, 'utf8');
      return x.length === y.length && timingSafeEqual(x, y) ? 'valido' : 'invalido';
    },

    extrairReferencia(a) {
      const corpo = objeto(a.corpo);
      if (!corpo) return null;
      const idProvedor = texto(corpo.id);
      const referenciaExterna = texto(corpo.reference_id);
      if (!idProvedor && !referenciaExterna) return null;
      return { ...(idProvedor ? { idProvedor } : {}), ...(referenciaExterna ? { referenciaExterna } : {}) };
    },
  };
}
