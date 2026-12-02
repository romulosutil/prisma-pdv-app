import { createHash, timingSafeEqual } from 'node:crypto';
import { ConectarAsaasReqSchema, type ConectarAsaasReq } from '@pdv/shared';
import {
  ErroConector, type AvisoBruto, type CobrancaNoProvedor, type ConectorPix, type CtxChamada, type EntradaCobranca, type StatusNormalizado,
} from './tipos';

/**
 * Conector Pix do Asaas (API v3). Spec: docs/pesquisa-pagamentos-conectores.md, seção "Asaas".
 *
 * Credencial: `{ apiKey, ambiente, customerId?, contaId? }`. O ambiente vem do prefixo da chave
 * (`$aact_prod_` → produção, `$aact_hmlg_` → sandbox).
 *
 * Cliente de balcão: o motor não tem como persistir estado devolvido pelo conector (a credencial só é montada em
 * `montarCredencial`), então `customerId` só existe se vier preenchido. Caso contrário o cliente é resolvido por chamada:
 * cache em memória (por hash da chave) → `GET /customers?externalReference=pdv-balcao` → `POST /customers`.
 *
 * Conta: `cred.contaId` se existir; senão `asaas:` + 16 hex do SHA-256 da chave (estável, não reversível e não secreto),
 * igual em validação e consultas (o id de conta do Asaas em commercialInfo não é usado: não verificado e inconsistente entre chamadas).
 */

export const ASAAS_URL_PRODUCAO = 'https://api.asaas.com/v3';
export const ASAAS_URL_SANDBOX = 'https://api-sandbox.asaas.com/v3';
export const ASAAS_REFERENCIA_BALCAO = 'pdv-balcao';
const USER_AGENT = 'prisma-pdv';
const EVENTOS_WEBHOOK = ['PAYMENT_RECEIVED', 'PAYMENT_CONFIRMED', 'PAYMENT_OVERDUE', 'PAYMENT_DELETED', 'PAYMENT_REFUNDED', 'PAYMENT_PARTIALLY_REFUNDED', 'PAYMENT_REFUND_IN_PROGRESS'];

export interface CredencialAsaas {
  apiKey: string;
  ambiente: 'producao' | 'sandbox';
  customerId?: string;
  contaId?: string;
}

export function ambienteDaChaveAsaas(apiKey: string): 'producao' | 'sandbox' {
  return apiKey.startsWith('$aact_hmlg_') ? 'sandbox' : 'producao';
}

const contaDerivada = (apiKey: string): string => `asaas:${createHash('sha256').update(apiKey).digest('hex').slice(0, 16)}`;
const contaDe = (cred: CredencialAsaas): string => cred.contaId ?? contaDerivada(cred.apiKey);

const obj = (v: unknown): Record<string, unknown> | null => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : null);
const texto = (v: unknown): string | null => (typeof v === 'string' && v.trim() !== '' ? v.trim() : null);
const centavos = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.round(v * 100) : null);

/** Data civil (YYYY-MM-DD) em America/Sao_Paulo. */
export function dataSaoPaulo(d: Date): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
}

/** Mapeamento de status do Asaas (spec). `deleted:true` vence qualquer status. */
export function mapearStatusAsaas(status: string, deletada: boolean): { status: StatusNormalizado; detalhe: string | null } {
  if (deletada) return { status: 'cancelada', detalhe: null };
  switch (status) {
    case 'PENDING':
    case 'AWAITING_RISK_ANALYSIS':
    case 'APPROVED_BY_RISK_ANALYSIS':
      return { status: 'pendente', detalhe: null };
    case 'RECEIVED':
    case 'CONFIRMED':
      return { status: 'paga', detalhe: null };
    case 'OVERDUE':
      return { status: 'expirada', detalhe: null };
    case 'REFUNDED':
      return { status: 'estornada', detalhe: null };
    case 'REFUND_REQUESTED':
    case 'REFUND_IN_PROGRESS':
      return { status: 'paga', detalhe: 'estorno_em_andamento' };
    case 'REPROVED_BY_RISK_ANALYSIS':
      return { status: 'falhou', detalhe: null };
    default:
      if (status.startsWith('CHARGEBACK_')) return { status: 'contestada', detalhe: null };
      return { status: 'desconhecido', detalhe: null };
  }
}

export function criarConectorAsaas(): ConectorPix<CredencialAsaas, ConectarAsaasReq> {
  /** Cliente de balcão já resolvido, por hash da chave (só memória; guarda id público `cus_...`, nunca a chave). */
  const clientes = new Map<string, string>();

  async function chamar(cred: CredencialAsaas, ctx: CtxChamada, metodo: string, caminho: string, corpo?: unknown): Promise<{ status: number; json: unknown }> {
    const base = cred.ambiente === 'sandbox' ? ASAAS_URL_SANDBOX : ASAAS_URL_PRODUCAO;
    const controle = new AbortController();
    const prazo = setTimeout(() => controle.abort(), ctx.timeoutMs);
    let res: Response;
    let bruto: string;
    try {
      res = await ctx.fetch(`${base}${caminho}`, {
        method: metodo,
        headers: {
          Accept: 'application/json',
          access_token: cred.apiKey,
          'User-Agent': USER_AGENT,
          ...(corpo !== undefined ? { 'Content-Type': 'application/json' } : {}),
        },
        ...(corpo !== undefined ? { body: JSON.stringify(corpo) } : {}),
        signal: controle.signal,
      });
      bruto = await res.text();
    } catch {
      throw new ErroConector('indisponivel');
    } finally {
      clearTimeout(prazo);
    }
    if (res.status === 401) throw new ErroConector('credencial_invalida', 401);
    if (res.status === 403) throw new ErroConector('acesso_negado', 403);
    if (res.status === 429) {
      // RateLimit-Reset: segundos até a janela reiniciar (documentação do Asaas); Retry-After como reserva.
      const seg = Number(res.headers.get('RateLimit-Reset') ?? res.headers.get('Retry-After'));
      throw new ErroConector('limite', 429, null, Number.isFinite(seg) && seg > 0 ? Math.min(3_600_000, seg * 1000) : null);
    }
    if (res.status >= 500) throw new ErroConector('indisponivel', res.status);
    let json: unknown = null;
    let legivel = true;
    try {
      json = bruto.trim() === '' ? null : JSON.parse(bruto);
    } catch {
      legivel = false;
    }
    if (res.status === 404) throw new ErroConector('nao_encontrado', 404);
    if (res.status >= 400) {
      const erros = obj(json)?.errors;
      const codigo = Array.isArray(erros) ? texto(obj(erros[0])?.code) : null;
      throw new ErroConector('invalido', res.status, codigo);
    }
    if (!legivel) throw new ErroConector('resposta_invalida', res.status);
    return { status: res.status, json };
  }

  function lerPagamento(json: unknown, cred: CredencialAsaas, pix: CobrancaNoProvedor['pix'], expiraEm: Date | null): CobrancaNoProvedor {
    const p = obj(json);
    const id = texto(p?.id);
    if (!p || !id) throw new ErroConector('resposta_invalida');
    const statusBruto = texto(p.status) ?? 'DESCONHECIDO';
    const { status, detalhe } = mapearStatusAsaas(statusBruto, p.deleted === true);
    const valor = centavos(p.value);
    return {
      idProvedor: id,
      referenciaExterna: texto(p.externalReference),
      status,
      statusBruto,
      detalheBruto: detalhe,
      valorCentavos: valor,
      // O PDV cobra exatamente `value`; o Asaas não devolve "valor pago" separado de `netValue` (líquido de taxas).
      valorPagoCentavos: status === 'paga' || status === 'estornada' ? valor : null,
      pix,
      expiraEm,
      contaRecebedoraId: contaDe(cred),
    };
  }

  async function consultarInformacoes(cred: CredencialAsaas, ctx: CtxChamada): Promise<Record<string, unknown>> {
    const { json } = await chamar(cred, ctx, 'GET', '/myAccount/commercialInfo/');
    const info = obj(json);
    if (!info) throw new ErroConector('resposta_invalida');
    return info;
  }

  async function clienteBalcao(cred: CredencialAsaas, ctx: CtxChamada): Promise<string> {
    if (cred.customerId) return cred.customerId;
    const chave = createHash('sha256').update(cred.apiKey).digest('hex');
    const emCache = clientes.get(chave);
    if (emCache) return emCache;
    const lista = await chamar(cred, ctx, 'GET', `/customers?externalReference=${ASAAS_REFERENCIA_BALCAO}&limit=1`);
    const dados = obj(lista.json)?.data;
    const existente = Array.isArray(dados) ? texto(obj(dados[0])?.id) : null;
    if (existente) {
      clientes.set(chave, existente);
      return existente;
    }
    // Aceitação de CPF/CNPJ genérico é NÃO VERIFICADA: usa-se o documento do próprio lojista (commercialInfo.cpfCnpj).
    const info = await consultarInformacoes(cred, ctx);
    const cpfCnpj = texto(info.cpfCnpj)?.replace(/\D/g, '') ?? null;
    if (!cpfCnpj) throw new ErroConector('invalido', null, 'cliente_sem_documento');
    const criado = await chamar(cred, ctx, 'POST', '/customers', {
      name: 'Cliente balcão', cpfCnpj, externalReference: ASAAS_REFERENCIA_BALCAO, notificationDisabled: true,
    });
    const id = texto(obj(criado.json)?.id);
    if (!id) throw new ErroConector('resposta_invalida');
    clientes.set(chave, id);
    return id;
  }

  return {
    provedor: 'asaas',
    schemaConexao: ConectarAsaasReqSchema,
    // O QR do Asaas vale meses após `dueDate`; o prazo real é aplicado pelo PDV, que apaga a cobrança ao expirar.
    capacidades: { cancelar: true, estornar: true, webhook: 'automatico', expiracaoMaximaMs: 24 * 60 * 60_000 },

    montarCredencial(req, atual) {
      const apiKey = req.apiKey ?? atual?.apiKey;
      if (!apiKey) throw new ErroConector('invalido', null, 'api_key_ausente');
      // Trocar a chave invalida o que foi aprendido com a anterior (outra conta, outro cliente de balcão).
      const mesma = atual?.apiKey === apiKey;
      return {
        apiKey,
        ambiente: ambienteDaChaveAsaas(apiKey),
        ...(mesma && atual?.customerId ? { customerId: atual.customerId } : {}),
        ...(mesma && atual?.contaId ? { contaId: atual.contaId } : {}),
      };
    },

    async validarCredencial(cred, ctx) {
      const info = await consultarInformacoes(cred, ctx);
      // Desvio deliberado: a conta é sempre o id derivado da chave (ou `cred.contaId`, se o motor o fornecer). Um id vindo de
      // commercialInfo (NÃO VERIFICADO que exista) só serviria na validação e divergiria de `contaRecebedoraId` nas consultas.
      const rotulo = texto(info.tradeName) ?? texto(info.companyName) ?? texto(info.name);
      return { contaProvedorId: contaDe(cred), ambiente: cred.ambiente, rotulo: rotulo ? rotulo.slice(0, 60) : null };
    },

    async registrarWebhook(cred, url, segredo, ctx) {
      // NÃO VERIFICADO: `email` é pedido pela spec, mas o PDV não tem o do lojista; usa o de commercialInfo se existir e omite se não.
      let email: string | null = null;
      try {
        email = texto((await consultarInformacoes(cred, ctx)).email);
      } catch (erro) {
        if (erro instanceof ErroConector && erro.tipo !== 'invalido' && erro.tipo !== 'nao_encontrado') throw erro;
      }
      await chamar(cred, ctx, 'POST', '/webhooks', {
        name: 'pdv-pix',
        url,
        ...(email ? { email } : {}),
        enabled: true,
        interrupted: false,
        events: EVENTOS_WEBHOOK,
        sendType: 'SEQUENTIALLY',
        authToken: segredo,
      });
    },

    async criarCobranca(cred, e: EntradaCobranca, ctx) {
      const customer = await clienteBalcao(cred, ctx);
      const criado = await chamar(cred, ctx, 'POST', '/payments', {
        customer,
        billingType: 'PIX',
        value: e.valorCentavos / 100,
        dueDate: dataSaoPaulo(ctx.agora()),
        externalReference: e.cobrancaId,
        ...(e.descricao ? { description: e.descricao.slice(0, 500) } : {}),
      });
      const id = texto(obj(criado.json)?.id);
      if (!id) throw new ErroConector('resposta_invalida');
      const qr = obj((await chamar(cred, ctx, 'GET', `/payments/${encodeURIComponent(id)}/pixQrCode`)).json);
      const payload = texto(qr?.payload);
      if (!payload) throw new ErroConector('resposta_invalida');
      return lerPagamento(criado.json, cred, { qrCode: payload, qrCodeBase64: texto(qr?.encodedImage), ticketUrl: null }, e.expiraEm);
    },

    async consultarCobranca(cred, ref, ctx) {
      if (ref.idProvedor) {
        try {
          return lerPagamento((await chamar(cred, ctx, 'GET', `/payments/${encodeURIComponent(ref.idProvedor)}`)).json, cred, null, null);
        } catch (erro) {
          if (erro instanceof ErroConector && erro.tipo === 'nao_encontrado') return null;
          throw erro;
        }
      }
      const lista = await chamar(cred, ctx, 'GET', `/payments?externalReference=${encodeURIComponent(ref.referenciaExterna)}&limit=1`);
      const dados = obj(lista.json)?.data;
      if (!Array.isArray(dados) || dados.length === 0) return null;
      return lerPagamento(dados[0], cred, null, null);
    },

    async cancelarCobranca(cred, idProvedor, ctx) {
      const id = encodeURIComponent(idProvedor);
      try {
        await chamar(cred, ctx, 'DELETE', `/payments/${id}`);
      } catch (erro) {
        // O Asaas recusa (400) a remoção de cobrança já recebida/confirmada.
        if (erro instanceof ErroConector && erro.tipo === 'invalido') throw new ErroConector('nao_cancelavel', erro.status, erro.codigo);
        throw erro;
      }
      // O DELETE só devolve `{id, deleted}`; a consulta traz a referência para o motor conferir.
      try {
        const c = lerPagamento((await chamar(cred, ctx, 'GET', `/payments/${id}`)).json, cred, null, null);
        return { ...c, status: 'cancelada' };
      } catch (erro) {
        if (!(erro instanceof ErroConector) || erro.tipo === 'credencial_invalida') throw erro;
        return {
          idProvedor, referenciaExterna: null, status: 'cancelada', statusBruto: 'DELETED', detalheBruto: null,
          valorCentavos: null, valorPagoCentavos: null, pix: null, expiraEm: null, contaRecebedoraId: contaDe(cred),
        };
      }
    },

    async estornarCobranca(cred, idProvedor, e, ctx) {
      // O Asaas não aceita chave de idempotência; a deduplicação é do motor.
      const { json } = await chamar(cred, ctx, 'POST', `/payments/${encodeURIComponent(idProvedor)}/refund`, { value: e.valorCentavos / 100 });
      const p = obj(json);
      if (!p) throw new ErroConector('resposta_invalida');
      const refunds = Array.isArray(p.refunds) ? p.refunds.map(obj).filter((r): r is Record<string, unknown> => r !== null) : [];
      const ultimo = refunds.at(-1);
      // NÃO VERIFICADO: formato de `refunds[]` na resposta; sem ele o estorno é identificado pelo id da cobrança.
      const estornoId = texto(ultimo?.id) ?? texto(ultimo?.transactionReceiptUrl) ?? texto(p.id) ?? idProvedor;
      const statusBruto = texto(p.status) ?? '';
      const statusEstorno = texto(ultimo?.status);
      if (statusEstorno === 'DONE' || statusBruto === 'REFUNDED' || statusBruto === 'PARTIALLY_REFUNDED') return { estornoId, status: 'concluido' };
      if (statusEstorno === 'CANCELLED' || statusEstorno === 'REFUSED') return { estornoId, status: 'recusado' };
      return { estornoId, status: 'pendente' };
    },

    autenticarAviso(a: AvisoBruto, segredo) {
      if (!segredo) return 'invalido';
      const chave = Object.keys(a.cabecalhos).find((k) => k.toLowerCase() === 'asaas-access-token');
      const recebido = chave ? a.cabecalhos[chave] : undefined;
      if (!recebido) return 'invalido';
      // Hash antes da comparação: tamanhos iguais e tempo constante.
      const h = (s: string) => createHash('sha256').update(s).digest();
      return timingSafeEqual(h(recebido), h(segredo)) ? 'valido' : 'invalido';
    },

    // NÃO VERIFICADO: formato do evento `{id, event, payment:{id, externalReference, ...}}`.
    extrairReferencia(a) {
      const pagamento = obj(obj(a.corpo)?.payment);
      const idProvedor = texto(pagamento?.id);
      const referenciaExterna = texto(pagamento?.externalReference);
      if (!idProvedor && !referenciaExterna) return null;
      return { ...(idProvedor ? { idProvedor } : {}), ...(referenciaExterna ? { referenciaExterna } : {}) };
    },
  };
}
