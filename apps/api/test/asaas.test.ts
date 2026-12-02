import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  ambienteDaChaveAsaas, ASAAS_URL_PRODUCAO, ASAAS_URL_SANDBOX, criarConectorAsaas, dataSaoPaulo, mapearStatusAsaas,
} from '../src/pagamentos/conectores/asaas';
import { ErroConector, criarCacheTokens, type CtxChamada } from '../src/pagamentos/conectores/tipos';
import {
  AGORA_CONTRATO, ENTRADA_CONTRATO, ID_PROVEDOR_CONTRATO, contratoConectorPix, type CenarioContrato,
} from './contratoConectorPix';

const CHAVE = '$aact_hmlg_000MzkwODA2MWY2OGM3MWRlMDU2NWM3MzJlNzZmNGZhZGY6OjAwMDAwMDAwMDAwMDAwMDAwMDA6OiRhYWNoXzAw';
const CHAVE_PROD = '$aact_prod_000MzkwODA2MWY2OGM3MWRlMDU2NWM3MzJlNzZmNGZhZGY6OjAwMDAwMDAwMDAwMDAwMDAwMDA6OiRhYWNoXzAw';
const SEGREDO_WEBHOOK = 'segredo-webhook-asaas-com-mais-de-32-caracteres';

const fx = (nome: string): string => readFileSync(new URL(`./fixtures/asaas/${nome}.json`, import.meta.url), 'utf-8');

interface Resposta { status?: number; corpo?: string; cabecalhos?: Record<string, string>; erro?: 'rede' | 'timeout' }
interface Chamada { metodo: string; url: string; cabecalhos: Record<string, string>; corpo: unknown }
type Roteador = (metodo: string, caminho: string) => Resposta | undefined;

/** `fetch` falso: registra as chamadas e responde pelo roteador; rota sem resposta falha o teste. */
function fetchFalso(roteador: Roteador): { fetch: typeof fetch; chamadas: Chamada[] } {
  const chamadas: Chamada[] = [];
  const f = (async (entrada: unknown, init?: RequestInit) => {
    const url = String(entrada);
    const metodo = init?.method ?? 'GET';
    chamadas.push({ metodo, url, cabecalhos: (init?.headers ?? {}) as Record<string, string>, corpo: init?.body ? JSON.parse(String(init.body)) : undefined });
    const caminho = url.replace(/^https:\/\/[^/]+\/v3/, '');
    const r = roteador(metodo, caminho);
    if (!r) throw new Error(`rota não prevista no teste: ${metodo} ${caminho}`);
    if (r.erro === 'rede') throw new TypeError('fetch failed');
    if (r.erro === 'timeout') {
      return new Promise((_, rejeitar) => {
        init?.signal?.addEventListener('abort', () => rejeitar(new DOMException('aborted', 'AbortError')));
      });
    }
    return new Response(r.corpo ?? '{}', { status: r.status ?? 200, headers: r.cabecalhos });
  }) as unknown as typeof fetch;
  return { fetch: f, chamadas };
}

const ok = (corpo: string, status = 200): Resposta => ({ status, corpo });

/** Rotas comuns de uma conta saudável; `extra` sobrescreve por cenário. */
const base = (extra: Roteador): Roteador => (m, c) => {
  const r = extra(m, c);
  if (r) return r;
  if (m === 'GET' && c.startsWith('/myAccount/commercialInfo')) return ok(fx('commercial-info'));
  if (m === 'GET' && c.startsWith('/customers?')) return ok(fx('clientes-vazio'));
  if (m === 'POST' && c === '/customers') return ok(fx('cliente-criado'));
  return undefined;
};

function roteadorDoCenario(cenario: CenarioContrato): Roteador {
  const porId = `/payments/${ID_PROVEDOR_CONTRATO}`;
  switch (cenario) {
    case 'criar_ok':
      return base((m, c) => (m === 'POST' && c === '/payments' ? ok(fx('pagamento-pendente')) : m === 'GET' && c === `${porId}/pixQrCode` ? ok(fx('pix-qrcode')) : undefined));
    case 'consultar_pendente':
      return base((m, c) => (m === 'GET' && c === porId ? ok(fx('pagamento-pendente')) : undefined));
    case 'consultar_paga':
      return base((m, c) => (m === 'GET' && c === porId ? ok(fx('pagamento-recebido')) : undefined));
    case 'consultar_inexistente':
      return base((m, c) => (m === 'GET' && c.startsWith('/payments?') ? ok(fx('lista-vazia')) : undefined));
    case 'cancelar_ok':
      return base((m, c) => (m === 'DELETE' && c === porId ? ok(fx('remocao')) : m === 'GET' && c === porId ? ok(fx('pagamento-removido')) : undefined));
    case 'cancelar_paga':
      return base((m, c) => (m === 'DELETE' && c === porId ? ok(fx('erro-cancelar'), 400) : undefined));
    case 'estornar_ok':
      return base((m, c) => (m === 'POST' && c === `${porId}/refund` ? ok(fx('estorno')) : undefined));
    case 'credencial_invalida':
      return () => ok(fx('erro-401'), 401);
    case 'limite':
      return () => ({ status: 429, corpo: '{}', cabecalhos: { 'RateLimit-Reset': '30' } });
    case 'indisponivel':
      return (m, c) => (c === porId ? { erro: 'rede' } : undefined);
    case 'json_invalido':
      return () => ok('<html>nao e json</html>');
    default:
      return base(() => undefined);
  }
}

const ctxDe = (f: typeof fetch, timeoutMs = 2000): CtxChamada => ({ fetch: f, agora: () => AGORA_CONTRATO, timeoutMs, cacheTokens: criarCacheTokens() });
const aviso = (cabecalhos: Record<string, string | undefined>, corpo: unknown = {}) => ({ cabecalhos, corpoBruto: JSON.stringify(corpo), corpo, consulta: {} });

contratoConectorPix({
  nome: 'Asaas',
  preparar: (cenario) => ({ conector: criarConectorAsaas(), fetch: fetchFalso(roteadorDoCenario(cenario)).fetch }),
  reqConexao: { apiKey: CHAVE },
  segredos: [CHAVE],
  aviso: {
    valido: { aviso: aviso({ 'asaas-access-token': SEGREDO_WEBHOOK }), segredo: SEGREDO_WEBHOOK, esperado: 'valido' },
    invalido: { aviso: aviso({ 'asaas-access-token': 'outro-segredo' }), segredo: SEGREDO_WEBHOOK },
    referencia: { aviso: aviso({}, JSON.parse(fx('webhook-recebido'))), esperada: { idProvedor: ID_PROVEDOR_CONTRATO, referenciaExterna: ENTRADA_CONTRATO.cobrancaId } },
  },
});

describe('conector Asaas', () => {
  const conector = criarConectorAsaas();
  const cred = conector.montarCredencial({ apiKey: CHAVE }, null);

  it('deduz o ambiente do prefixo da chave e usa a base correspondente com User-Agent e access_token', async () => {
    expect(ambienteDaChaveAsaas(CHAVE)).toBe('sandbox');
    expect(ambienteDaChaveAsaas(CHAVE_PROD)).toBe('producao');
    expect(conector.montarCredencial({ apiKey: CHAVE_PROD }, null).ambiente).toBe('producao');
    for (const [chave, base_] of [[CHAVE, ASAAS_URL_SANDBOX], [CHAVE_PROD, ASAAS_URL_PRODUCAO]] as const) {
      const { fetch: f, chamadas } = fetchFalso(base(() => undefined));
      const r = await conector.validarCredencial(conector.montarCredencial({ apiKey: chave }, null), ctxDe(f));
      expect(r.ambiente).toBe(chave === CHAVE ? 'sandbox' : 'producao');
      expect(chamadas[0]!.url).toBe(`${base_}/myAccount/commercialInfo/`);
      expect(chamadas[0]!.cabecalhos.access_token).toBe(chave);
      expect(chamadas[0]!.cabecalhos['User-Agent']).toBe('prisma-pdv');
    }
  });

  it('a conta é derivada da chave, estável e sem expor a chave', async () => {
    const { fetch: f } = fetchFalso(base(() => undefined));
    const a = await conector.validarCredencial(cred, ctxDe(f));
    const b = await conector.validarCredencial(conector.montarCredencial({ apiKey: CHAVE }, null), ctxDe(f));
    expect(a.contaProvedorId).toBe(b.contaProvedorId);
    expect(a.contaProvedorId).toMatch(/^asaas:[0-9a-f]{16}$/);
    expect(a.contaProvedorId).not.toContain(CHAVE.slice(0, 20));
    expect(a.rotulo).toBe('Mercearia Exemplo');
  });

  it('montarCredencial mantém o cliente de balcão só quando a chave não muda', () => {
    const atual = { ...cred, customerId: 'cus_1' };
    expect(conector.montarCredencial({} as never, atual).customerId).toBe('cus_1');
    expect(conector.montarCredencial({ apiKey: CHAVE_PROD }, atual).customerId).toBeUndefined();
    expect(() => conector.montarCredencial({} as never, null)).toThrow(ErroConector);
  });

  it('cria o cliente de balcão uma vez (documento do lojista) e o reaproveita em novas cobranças', async () => {
    const { fetch: f, chamadas } = fetchFalso(base((m, c) => (m === 'POST' && c === '/payments' ? ok(fx('pagamento-pendente')) : c.endsWith('/pixQrCode') ? ok(fx('pix-qrcode')) : undefined)));
    const ctx = ctxDe(f);
    await conector.criarCobranca(cred, ENTRADA_CONTRATO, ctx);
    await conector.criarCobranca(cred, ENTRADA_CONTRATO, ctx);
    const novos = chamadas.filter((c) => c.metodo === 'POST' && c.url.endsWith('/customers'));
    expect(novos).toHaveLength(1);
    expect(novos[0]!.corpo).toMatchObject({ name: 'Cliente balcão', cpfCnpj: '24354678000190', externalReference: 'pdv-balcao' });
    expect(chamadas.filter((c) => c.url.includes('/customers?'))).toHaveLength(1);
  });

  it('reaproveita o cliente existente e o customerId da credencial', async () => {
    const existente = JSON.stringify({ data: [{ id: 'cus_existente' }] });
    const r = fetchFalso(base((m, c) => (c.startsWith('/customers?') ? ok(existente) : m === 'POST' && c === '/payments' ? ok(fx('pagamento-pendente')) : c.endsWith('/pixQrCode') ? ok(fx('pix-qrcode')) : undefined)));
    await criarConectorAsaas().criarCobranca(cred, ENTRADA_CONTRATO, ctxDe(r.fetch));
    expect(r.chamadas.find((c) => c.url.endsWith('/payments'))!.corpo).toMatchObject({ customer: 'cus_existente' });
    const r2 = fetchFalso(base((m, c) => (m === 'POST' && c === '/payments' ? ok(fx('pagamento-pendente')) : c.endsWith('/pixQrCode') ? ok(fx('pix-qrcode')) : undefined)));
    await conector.criarCobranca({ ...cred, customerId: 'cus_da_credencial' }, ENTRADA_CONTRATO, ctxDe(r2.fetch));
    expect(r2.chamadas.some((c) => c.url.includes('/customers'))).toBe(false);
  });

  it('cria a cobrança com valor em reais, vencimento em America/Sao_Paulo e referência do PDV', async () => {
    const r = fetchFalso(base((m, c) => (m === 'POST' && c === '/payments' ? ok(fx('pagamento-pendente')) : c.endsWith('/pixQrCode') ? ok(fx('pix-qrcode')) : undefined)));
    const c = await conector.criarCobranca({ ...cred, customerId: 'cus_1' }, { ...ENTRADA_CONTRATO }, ctxDe(r.fetch));
    expect(r.chamadas[0]!.corpo).toEqual({
      customer: 'cus_1', billingType: 'PIX', value: 12.34, dueDate: '2026-12-02', externalReference: ENTRADA_CONTRATO.cobrancaId, description: 'Venda de teste',
    });
    expect(c.pix?.qrCodeBase64).toBeTruthy();
    expect(c.valorCentavos).toBe(1234);
    expect(c.expiraEm).toEqual(ENTRADA_CONTRATO.expiraEm);
    // 01:30 UTC ainda é o dia anterior em São Paulo.
    expect(dataSaoPaulo(new Date('2026-12-02T01:30:00Z'))).toBe('2026-12-01');
  });

  it('mapeia os status do Asaas', () => {
    const m = (s: string, apagada = false) => mapearStatusAsaas(s, apagada);
    expect(m('PENDING').status).toBe('pendente');
    expect(m('RECEIVED').status).toBe('paga');
    expect(m('CONFIRMED').status).toBe('paga');
    expect(m('OVERDUE').status).toBe('expirada');
    expect(m('REFUNDED').status).toBe('estornada');
    expect(m('REFUND_REQUESTED')).toEqual({ status: 'paga', detalhe: 'estorno_em_andamento' });
    expect(m('REFUND_IN_PROGRESS')).toEqual({ status: 'paga', detalhe: 'estorno_em_andamento' });
    expect(m('PENDING', true).status).toBe('cancelada');
    expect(m('CHARGEBACK_REQUESTED').status).toBe('contestada');
    expect(m('CHARGEBACK_DISPUTE').status).toBe('contestada');
    expect(m('ALGO_NOVO').status).toBe('desconhecido');
  });

  it('consulta por referência usa externalReference e devolve a cobrança encontrada', async () => {
    const r = fetchFalso(base((m, c) => (c.startsWith('/payments?') ? ok(fx('lista-pendente')) : undefined)));
    const c = await conector.consultarCobranca(cred, { idProvedor: null, referenciaExterna: ENTRADA_CONTRATO.cobrancaId }, ctxDe(r.fetch));
    expect(r.chamadas[0]!.url).toContain(`/payments?externalReference=${ENTRADA_CONTRATO.cobrancaId}`);
    expect(c?.idProvedor).toBe(ID_PROVEDOR_CONTRATO);
  });

  it('consulta por id inexistente (404) devolve null', async () => {
    const r = fetchFalso(() => ok('{}', 404));
    expect(await conector.consultarCobranca(cred, { idProvedor: 'pay_x', referenciaExterna: 'r' }, ctxDe(r.fetch))).toBeNull();
  });

  it('cancelar chama DELETE e devolve cancelada com a referência', async () => {
    const r = fetchFalso(roteadorDoCenario('cancelar_ok'));
    const c = await conector.cancelarCobranca(cred, ID_PROVEDOR_CONTRATO, ctxDe(r.fetch));
    expect(r.chamadas[0]).toMatchObject({ metodo: 'DELETE' });
    expect(c.status).toBe('cancelada');
    expect(c.referenciaExterna).toBe(ENTRADA_CONTRATO.cobrancaId);
  });

  it('estorna parcialmente com o valor em reais e informa estorno pendente', async () => {
    const r = fetchFalso(roteadorDoCenario('estornar_ok'));
    const res = await conector.estornarCobranca!(cred, ID_PROVEDOR_CONTRATO, { valorCentavos: 500, chaveIdempotencia: 'k' }, ctxDe(r.fetch));
    expect(r.chamadas[0]).toMatchObject({ metodo: 'POST', corpo: { value: 5 } });
    expect(r.chamadas[0]!.url).toMatch(/\/payments\/id-contrato-0001\/refund$/);
    expect(res.status).toBe('pendente');
    const concluido = fetchFalso(() => ok(JSON.stringify({ id: ID_PROVEDOR_CONTRATO, status: 'REFUNDED', refunds: [{ id: 'ref_1', status: 'DONE' }] })));
    expect(await conector.estornarCobranca!(cred, ID_PROVEDOR_CONTRATO, { valorCentavos: 1234, chaveIdempotencia: 'k' }, ctxDe(concluido.fetch))).toEqual({ estornoId: 'ref_1', status: 'concluido' });
  });

  it('registra o webhook com authToken, eventos e envio sequencial', async () => {
    const r = fetchFalso(base((m, c) => (m === 'POST' && c === '/webhooks' ? ok('{"id":"wh_1"}') : undefined)));
    await conector.registrarWebhook!(cred, 'https://api.exemplo.com.br/aviso', SEGREDO_WEBHOOK, ctxDe(r.fetch));
    const corpo = r.chamadas.find((c) => c.url.endsWith('/webhooks'))!.corpo as Record<string, unknown>;
    expect(corpo).toMatchObject({
      url: 'https://api.exemplo.com.br/aviso', enabled: true, interrupted: false, sendType: 'SEQUENTIALLY', authToken: SEGREDO_WEBHOOK, email: 'contato@exemplo.com.br',
    });
    expect(corpo.events).toEqual([
      'PAYMENT_RECEIVED', 'PAYMENT_CONFIRMED', 'PAYMENT_OVERDUE', 'PAYMENT_DELETED', 'PAYMENT_REFUNDED', 'PAYMENT_PARTIALLY_REFUNDED', 'PAYMENT_REFUND_IN_PROGRESS',
    ]);
  });

  it('autentica o aviso pelo header asaas-access-token, sem diferenciar maiúsculas do nome', () => {
    expect(conector.autenticarAviso(aviso({ 'Asaas-Access-Token': SEGREDO_WEBHOOK }), SEGREDO_WEBHOOK, cred)).toBe('valido');
    expect(conector.autenticarAviso(aviso({ 'asaas-access-token': `${SEGREDO_WEBHOOK}x` }), SEGREDO_WEBHOOK, cred)).toBe('invalido');
    expect(conector.autenticarAviso(aviso({}), SEGREDO_WEBHOOK, cred)).toBe('invalido');
    expect(conector.autenticarAviso(aviso({ 'asaas-access-token': SEGREDO_WEBHOOK }), null, cred)).toBe('invalido');
  });

  it('extrai só o que o aviso traz', () => {
    expect(conector.extrairReferencia(aviso({}, { payment: { id: 'pay_1' } }))).toEqual({ idProvedor: 'pay_1' });
    expect(conector.extrairReferencia(aviso({}, { payment: { externalReference: 'r' } }))).toEqual({ referenciaExterna: 'r' });
    expect(conector.extrairReferencia(aviso({}, { event: 'x' }))).toBeNull();
  });

  describe('mapeamento de erros HTTP', () => {
    const tipoDe = async (resposta: Resposta): Promise<ErroConector> => {
      const r = fetchFalso(() => resposta);
      try {
        await conector.consultarCobranca(cred, { idProvedor: 'pay_x', referenciaExterna: 'r' }, ctxDe(r.fetch, 30));
      } catch (e) {
        return e as ErroConector;
      }
      throw new Error('esperava falha');
    };

    it('401, 403, 404 (em operações sem tratamento próprio), 429, 5xx, timeout e JSON ilegível', async () => {
      expect((await tipoDe({ status: 401 })).tipo).toBe('credencial_invalida');
      expect((await tipoDe({ status: 403 })).tipo).toBe('acesso_negado');
      expect((await tipoDe({ status: 502 })).tipo).toBe('indisponivel');
      expect((await tipoDe({ erro: 'timeout' })).tipo).toBe('indisponivel');
      expect((await tipoDe({ status: 200, corpo: 'xx' })).tipo).toBe('resposta_invalida');
      const lim = await tipoDe({ status: 429, cabecalhos: { 'RateLimit-Reset': '12' } });
      expect(lim).toMatchObject({ tipo: 'limite', repetirEmMs: 12_000 });
      expect((await tipoDe({ status: 429 })).repetirEmMs).toBeNull();
      const inv = await tipoDe({ status: 400, corpo: fx('erro-cancelar') });
      expect(inv).toMatchObject({ tipo: 'invalido', codigo: 'invalid_action' });
      const r = fetchFalso(() => ok('{}', 404));
      await expect(conector.validarCredencial(cred, ctxDe(r.fetch))).rejects.toMatchObject({ tipo: 'nao_encontrado' });
    });

    it('nunca inclui a chave no erro', async () => {
      const e = await tipoDe({ status: 401, corpo: fx('erro-401') });
      expect(`${e.message} ${e.stack} ${JSON.stringify(e)}`).not.toContain(CHAVE);
    });
  });
});
