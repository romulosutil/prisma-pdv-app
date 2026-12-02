import { createHash, timingSafeEqual } from 'node:crypto';
import { ConectarPicPayReqSchema, type CompradorPicPay, type ConectarPicPayReq } from '@pdv/shared';
import {
  ErroConector, type AvisoBruto, type CobrancaNoProvedor, type ConectorPix, type CtxChamada, type EntradaCobranca, type StatusNormalizado,
} from './tipos';

/**
 * Conector Pix do PicPay (API Pix v1.5.0, ver docs/pesquisa-pagamentos-conectores.md, seção PicPay).
 * - OAuth `client_credentials`; o token (5 min) fica só em memória (`ctx.cacheTokens`), chaveado por hash do `clientId`.
 * - O PicPay identifica a cobrança pelo `merchantChargeId`, que aqui é sempre o `idProvedor` (e, via de regra, o `cobrancaId`).
 * - Webhook: cadastrado pelo lojista no painel (`capacidades.webhook = 'manual'`); o token do painel vem no header `Authorization`.
 * NÃO VERIFICADO (implementado de forma defensiva): prefixo de caminho da API, host de sandbox, formato exato das respostas
 * (campos lidos com tolerância) e o esquema do header (`Bearer`).
 */

export const PICPAY_URL_PRODUCAO = 'https://ecommerce-api.svcp.picpay.com';
export const PICPAY_URL_SANDBOX = 'https://ecommerce-api.svcp.ppay.me';
/** Prefixo de caminho da API (NÃO VERIFICADO): concentrado aqui para ajuste único. */
export const PICPAY_PREFIXO = '';
const EXPIRACAO_MAXIMA_MS = 24 * 60 * 60_000;
const MARGEM_TOKEN_MS = 30_000;
const TOKEN_PADRAO_S = 300;

export interface CredencialPicPay {
  clientId: string;
  clientSecret: string;
  ambiente: 'producao' | 'sandbox';
  /** Cliente enviado em `POST /charge/pix` (obrigatório no PicPay): os dados do próprio lojista, informados ao conectar. */
  comprador?: CompradorPicPay;
}

const urlBase = (c: CredencialPicPay) => (c.ambiente === 'producao' ? PICPAY_URL_PRODUCAO : PICPAY_URL_SANDBOX) + PICPAY_PREFIXO;
const sha256 = (t: string) => createHash('sha256').update(t).digest('hex');
const idConta = (c: CredencialPicPay) => sha256(c.clientId).slice(0, 16);
const chaveToken = (c: CredencialPicPay) => `picpay:${c.ambiente}:${sha256(c.clientId).slice(0, 32)}`;

/**
 * `merchantChargeId` aceito pelo PicPay: 6–36 caracteres [A-Za-z0-9-]. UUIDs do PDV já cabem e passam intactos;
 * qualquer outro id é derivado de forma determinística (SHA-256 em hex, 32 caracteres).
 */
export function merchantChargeIdDe(cobrancaId: string): string {
  return /^[A-Za-z0-9-]{6,36}$/.test(cobrancaId) ? cobrancaId : sha256(cobrancaId).slice(0, 32);
}

const obj = (v: unknown): Record<string, unknown> | null => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : null);
const texto = (v: unknown): string | null => (typeof v === 'string' && v.trim() !== '' ? v.trim() : null);
const inteiro = (v: unknown): number | null => (typeof v === 'number' && Number.isSafeInteger(v) && v >= 0 ? v : null);

function erroHttp(status: number, cab: Headers): ErroConector {
  if (status === 401) return new ErroConector('credencial_invalida', status);
  if (status === 403) return new ErroConector('acesso_negado', status);
  if (status === 404) return new ErroConector('nao_encontrado', status);
  if (status === 429) {
    const s = Number(cab.get('retry-after'));
    return new ErroConector('limite', status, null, Number.isFinite(s) && s > 0 ? Math.ceil(s * 1000) : null);
  }
  if (status >= 500) return new ErroConector('indisponivel', status);
  return new ErroConector('invalido', status);
}

async function chamar(ctx: CtxChamada, metodo: 'GET' | 'POST', url: string, cabecalhos: Record<string, string>, corpo?: unknown): Promise<unknown> {
  let resp: Response;
  try {
    resp = await ctx.fetch(url, {
      method: metodo,
      headers: { Accept: 'application/json', ...(corpo === undefined ? {} : { 'Content-Type': 'application/json' }), ...cabecalhos },
      body: corpo === undefined ? undefined : JSON.stringify(corpo),
      signal: AbortSignal.timeout(ctx.timeoutMs),
    });
  } catch {
    throw new ErroConector('indisponivel');
  }
  if (!resp.ok) {
    const e = erroHttp(resp.status, resp.headers);
    // Código do provedor só para diagnóstico (nunca ecoamos o corpo inteiro).
    let codigo: string | null = null;
    try {
      const o = obj(await resp.json());
      codigo = texto(o?.code) ?? texto(o?.error) ?? null;
    } catch { /* corpo ilegível: segue sem código */ }
    throw new ErroConector(e.tipo, e.status, codigo && codigo.length <= 80 ? codigo : null, e.repetirEmMs);
  }
  const bruto = await resp.text();
  if (bruto.trim() === '') return {};
  try {
    return JSON.parse(bruto);
  } catch {
    throw new ErroConector('resposta_invalida', resp.status);
  }
}

async function obterTokenNovo(cred: CredencialPicPay, ctx: CtxChamada): Promise<string> {
  let corpo: unknown;
  try {
    corpo = await chamar(ctx, 'POST', `${urlBase(cred)}/oauth2/token`, {}, {
      grant_type: 'client_credentials', client_id: cred.clientId, client_secret: cred.clientSecret,
    });
  } catch (e) {
    // No endpoint de token, 400/403 também significam credencial recusada.
    if (e instanceof ErroConector && (e.status === 400 || e.status === 403)) throw new ErroConector('credencial_invalida', e.status);
    throw e;
  }
  const o = obj(corpo);
  const token = texto(o?.access_token) ?? texto(o?.accessToken);
  if (!token) throw new ErroConector('resposta_invalida');
  const s = typeof o?.expires_in === 'number' && o.expires_in > 0 ? o.expires_in : TOKEN_PADRAO_S;
  ctx.cacheTokens.guardar(chaveToken(cred), token, new Date(ctx.agora().getTime() + s * 1000 - MARGEM_TOKEN_MS));
  return token;
}

async function obterToken(cred: CredencialPicPay, ctx: CtxChamada): Promise<string> {
  return ctx.cacheTokens.obter(chaveToken(cred), ctx.agora()) ?? obterTokenNovo(cred, ctx);
}

/** Chamada de negócio: em 401 descarta o token em cache e repete uma única vez com token novo. */
async function negocio(cred: CredencialPicPay, ctx: CtxChamada, metodo: 'GET' | 'POST', caminho: string, corpo?: unknown): Promise<unknown> {
  const url = `${urlBase(cred)}${caminho}`;
  const tentar = (token: string) => chamar(ctx, metodo, url, { Authorization: `Bearer ${token}` }, corpo);
  const token = await obterToken(cred, ctx);
  try {
    return await tentar(token);
  } catch (e) {
    if (!(e instanceof ErroConector) || e.status !== 401) throw e;
    // O cache só tem `guardar`: sobrescrever com expiração no passado descarta o token.
    ctx.cacheTokens.guardar(chaveToken(cred), '', new Date(0));
    return tentar(await obterTokenNovo(cred, ctx));
  }
}

const PENDENTES = new Set(['PRE_AUTHORIZED', 'PENDING', 'CREATED', 'WAITING', 'IN_PROCESS']);

export function mapearStatusPicPay(statusCobranca: string | null, statusTransacao: string | null): StatusNormalizado {
  const c = (statusCobranca ?? '').toUpperCase();
  const t = (statusTransacao ?? '').toUpperCase();
  if (c === 'PAID' || c === 'COMPLETED') return 'paga';
  if (c === 'REFUNDED' || c === 'PARTIALLY_REFUNDED') return 'estornada';
  if (c === 'CANCELED' || c === 'CANCELLED') return 'cancelada';
  if (c === 'DENIED' || c === 'ERROR') return 'falhou';
  if (c === 'EXPIRED' || t === 'EXPIRED') return 'expirada';
  if (PENDENTES.has(c)) return 'pendente';
  if (c === '' && PENDENTES.has(t)) return 'pendente';
  return 'desconhecido';
}

function lerCobranca(corpo: unknown, referencia: string | null, idFallback: string | null, cred: CredencialPicPay, expiraEmPadrao: Date | null): CobrancaNoProvedor {
  const o = obj(corpo);
  if (!o) throw new ErroConector('resposta_invalida');
  const dados = obj(o.data) ?? o;
  const merchantId = texto(dados.merchantChargeId) ?? idFallback;
  if (!merchantId) throw new ErroConector('resposta_invalida');
  const transacoes = Array.isArray(dados.transactions) ? dados.transactions.map(obj).filter((x): x is Record<string, unknown> => x !== null) : [];
  const tx = transacoes.find((x) => (texto(x.paymentType) ?? 'PIX').toUpperCase() === 'PIX') ?? transacoes[0] ?? null;
  const statusCobranca = texto(dados.status);
  const statusTx = texto(tx?.status);
  const status = mapearStatusPicPay(statusCobranca, statusTx);
  const valor = inteiro(dados.amount) ?? inteiro(tx?.amount);
  const pix = obj(tx?.pix);
  const qr = texto(pix?.qrCode);
  const expiracao = texto(pix?.expiresAt) ?? texto(tx?.expiresAt);
  const dataExp = expiracao && !Number.isNaN(Date.parse(expiracao)) ? new Date(expiracao) : expiraEmPadrao;
  return {
    idProvedor: merchantId,
    // Quando o id veio da derivação da referência conhecida, a referência original é a do PDV.
    referenciaExterna: referencia !== null && merchantChargeIdDe(referencia) === merchantId ? referencia : merchantId,
    status,
    statusBruto: [statusCobranca, statusTx].filter(Boolean).join('/') || 'desconhecido',
    detalheBruto: texto(dados.statusDescription) ?? texto(tx?.statusDescription) ?? null,
    valorCentavos: valor,
    valorPagoCentavos: status === 'paga' ? valor : null,
    pix: qr ? { qrCode: qr, qrCodeBase64: texto(pix?.qrCodeBase64), ticketUrl: null } : null,
    expiraEm: dataExp,
    // A API não devolve a conta recebedora: é a dona da credencial.
    contaRecebedoraId: idConta(cred),
  };
}

function iguais(a: string, b: string): boolean {
  return timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest());
}

const semBearer = (t: string) => t.replace(/^Bearer\s+/i, '').trim();

export function criarConectorPicPay(): ConectorPix<CredencialPicPay, ConectarPicPayReq> {
  const consultar = async (cred: CredencialPicPay, id: string, referencia: string | null, ctx: CtxChamada) =>
    lerCobranca(await negocio(cred, ctx, 'GET', `/charge/${encodeURIComponent(id)}`), referencia, id, cred, null);

  return {
    provedor: 'picpay',
    schemaConexao: ConectarPicPayReqSchema,
    capacidades: { cancelar: true, estornar: true, webhook: 'manual', expiracaoMaximaMs: EXPIRACAO_MAXIMA_MS },

    montarCredencial(req, atual) {
      const clientId = req.clientId ?? atual?.clientId;
      const clientSecret = req.clientSecret ?? atual?.clientSecret;
      const ambiente = req.ambiente ?? atual?.ambiente;
      if (!clientId || !clientSecret || !ambiente) throw new ErroConector('invalido');
      const cred: CredencialPicPay = { clientId, clientSecret, ambiente };
      const comprador = req.comprador ?? atual?.comprador;
      if (comprador) cred.comprador = comprador;
      return cred;
    },

    async validarCredencial(cred, ctx) {
      // Sempre um token novo: valida de verdade o par id/segredo, sem aproveitar o cache.
      await obterTokenNovo(cred, ctx);
      return { contaProvedorId: idConta(cred), ambiente: cred.ambiente, rotulo: null };
    },

    async criarCobranca(cred, e: EntradaCobranca, ctx) {
      const merchantChargeId = merchantChargeIdDe(e.cobrancaId);
      const c = cred.comprador;
      // Sem os dados do lojista não há cobrança: nunca se envia comprador inventado.
      if (!c) throw new ErroConector('invalido', null, 'comprador_nao_configurado');
      const expiracao = Math.max(60, Math.ceil((e.expiraEm.getTime() - ctx.agora().getTime()) / 1000));
      const corpo = await negocio(cred, ctx, 'POST', '/charge/pix', {
        paymentSource: 'GATEWAY',
        merchantChargeId,
        customer: { name: c.nome, email: c.email, documentType: c.tipoDocumento, document: c.documento },
        transactions: [{ paymentType: 'PIX', amount: e.valorCentavos }],
        pix: { expiration: expiracao },
      });
      const r = lerCobranca(corpo, e.cobrancaId, merchantChargeId, cred, e.expiraEm);
      return { ...r, referenciaExterna: e.cobrancaId, expiraEm: r.expiraEm ?? e.expiraEm };
    },

    async consultarCobranca(cred, ref, ctx) {
      // Conhecemos o merchantChargeId pela referência: funciona mesmo sem `idProvedor`.
      try {
        return await consultar(cred, merchantChargeIdDe(ref.referenciaExterna), ref.referenciaExterna, ctx);
      } catch (e) {
        if (e instanceof ErroConector && e.tipo === 'nao_encontrado') return null;
        throw e;
      }
    },

    async cancelarCobranca(cred, idProvedor, ctx) {
      const atual = await consultar(cred, idProvedor, null, ctx);
      if (atual.status === 'paga' || atual.status === 'estornada') throw new ErroConector('nao_cancelavel');
      if (atual.status === 'cancelada' || atual.status === 'expirada') return atual;
      if (atual.valorCentavos === null || atual.valorCentavos <= 0) throw new ErroConector('resposta_invalida');
      try {
        // Cobrança não paga: o refund cancela e expira o QR (valor total).
        await negocio(cred, ctx, 'POST', `/charge/${encodeURIComponent(idProvedor)}/refund`, { amount: atual.valorCentavos });
      } catch (e) {
        if (e instanceof ErroConector && (e.tipo === 'invalido' || e.tipo === 'nao_encontrado')) {
          throw new ErroConector('nao_cancelavel', e.status, e.codigo);
        }
        throw e;
      }
      return { ...atual, status: 'cancelada', statusBruto: 'CANCELED', pix: null };
    },

    async estornarCobranca(cred, idProvedor, e, ctx) {
      // Após falha o PicPay pede ~3 min de espera: o motor trata `limite`/`invalido` como falha repetível depois.
      const corpo = await negocio(cred, ctx, 'POST', `/charge/${encodeURIComponent(idProvedor)}/refund`, { amount: e.valorCentavos });
      const o = obj(corpo);
      const dados = obj(o?.data) ?? o;
      const bruto = (texto(dados?.status) ?? '').toUpperCase();
      // NÃO VERIFICADO: formato da resposta do refund. Sem status reconhecível fica `pendente`; o motor concilia pela consulta.
      const status = ['REFUNDED', 'PARTIALLY_REFUNDED', 'COMPLETED', 'SUCCESS', 'APPROVED'].includes(bruto)
        ? 'concluido'
        : ['DENIED', 'ERROR', 'FAILED', 'REFUSED'].includes(bruto) ? 'recusado' : 'pendente';
      return { estornoId: texto(dados?.refundId) ?? texto(dados?.id) ?? e.chaveIdempotencia, status };
    },

    autenticarAviso(a: AvisoBruto, segredo) {
      if (!segredo) return 'nao_verificavel';
      const enviado = Object.entries(a.cabecalhos).find(([k]) => k.toLowerCase() === 'authorization')?.[1];
      if (!enviado) return 'invalido';
      return iguais(semBearer(enviado), semBearer(segredo)) ? 'valido' : 'invalido';
    },

    extrairReferencia(a) {
      const id = texto(obj(obj(a.corpo)?.data)?.merchantChargeId);
      return id ? { idProvedor: id, referenciaExterna: id } : null;
    },
  };
}
