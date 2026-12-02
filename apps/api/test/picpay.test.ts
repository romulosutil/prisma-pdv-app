import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { criarConectorPicPay, mapearStatusPicPay, merchantChargeIdDe, PICPAY_URL_PRODUCAO, PICPAY_URL_SANDBOX } from '../src/pagamentos/conectores/picpay';
import { ErroConector, criarCacheTokens, type CtxChamada } from '../src/pagamentos/conectores/tipos';
import {
  AGORA_CONTRATO, CONTA_CONTRATO, ENTRADA_CONTRATO, ID_PROVEDOR_CONTRATO, contratoConectorPix, type CenarioContrato,
} from './contratoConectorPix';

const fixture = (nome: string): string => readFileSync(join(__dirname, 'fixtures', 'picpay', nome), 'utf8');
const json = (corpo: string, status = 200, cab: Record<string, string> = {}) =>
  new Response(corpo, { status, headers: { 'Content-Type': 'application/json', ...cab } });

const CLIENT_ID = 'client-id-picpay-1';
const CLIENT_SECRET = 'segredo-picpay-ultra-secreto';
const TOKEN_A = 'tok-picpay-AAAA';
const TOKEN_B = 'tok-picpay-BBBB';
const REF = ENTRADA_CONTRATO.cobrancaId;

interface Chamada { metodo: string; url: string; auth: string | null; corpo: any }
type Resposta = Response | Error;
type Rota = (c: Chamada, n: number) => Resposta;

/** fetch falso: `rotas` responde por "METODO caminho"; registra as chamadas. */
function fetchFalso(rotas: Record<string, Rota>) {
  const chamadas: Chamada[] = [];
  const contagem = new Map<string, number>();
  const fn = (async (url: string, init?: RequestInit) => {
    const metodo = init?.method ?? 'GET';
    const caminho = new URL(url).pathname;
    const chave = `${metodo} ${caminho}`;
    const c: Chamada = {
      metodo, url, auth: (init?.headers as Record<string, string>)?.Authorization ?? null,
      corpo: typeof init?.body === 'string' ? JSON.parse(init.body) : undefined,
    };
    chamadas.push(c);
    const n = (contagem.get(chave) ?? 0) + 1;
    contagem.set(chave, n);
    const rota = rotas[chave];
    if (!rota) throw new Error(`rota não prevista: ${chave}`);
    const r = rota(c, n);
    if (r instanceof Error) throw r;
    return r;
  }) as unknown as typeof fetch;
  return { fetch: fn, chamadas };
}

const TOKEN = '/oauth2/token';
const CHARGE = `/charge/${REF}`;
const REFUND = `/charge/${REF}/refund`;
const ctxDe = (f: typeof fetch, agora = () => AGORA_CONTRATO): CtxChamada => ({ fetch: f, agora, timeoutMs: 2000, cacheTokens: criarCacheTokens() });
const COMPRADOR = { nome: 'Loja do Lojista', email: 'lojista@exemplo.com.br', documento: '11144477735', tipoDocumento: 'CPF' as const };
const req = { clientId: CLIENT_ID, clientSecret: CLIENT_SECRET, ambiente: 'sandbox' as const, comprador: COMPRADOR };
const credDe = () => { const c = criarConectorPicPay(); return { c, cred: c.montarCredencial(c.schemaConexao.parse(req), null) }; };

function rotasContrato(cenario: CenarioContrato): Record<string, Rota> {
  const token: Rota = () => json(fixture('token.json'));
  const id = `/charge/${ID_PROVEDOR_CONTRATO}`;
  const base: Record<string, Rota> = { [`POST ${TOKEN}`]: token };
  switch (cenario) {
    case 'validar_ok': return base;
    case 'criar_ok': return { ...base, 'POST /charge/pix': () => json(fixture('charge-pendente.json'), 201) };
    case 'consultar_pendente': return { ...base, [`GET ${CHARGE}`]: () => json(fixture('charge-pendente.json')) };
    case 'consultar_paga': return { ...base, [`GET ${CHARGE}`]: () => json(fixture('charge-paga.json')) };
    case 'consultar_inexistente': return { ...base, [`GET ${CHARGE}`]: () => json(fixture('nao-encontrada.json'), 404) };
    case 'cancelar_ok': return { ...base, [`GET ${id}`]: () => json(fixture('charge-pendente.json')), [`POST ${id}/refund`]: () => json(fixture('refund.json')) };
    case 'cancelar_paga': return { ...base, [`GET ${id}`]: () => json(fixture('charge-paga.json')) };
    case 'estornar_ok': return { ...base, [`POST ${id}/refund`]: () => json(fixture('refund.json')) };
    case 'credencial_invalida': return { [`POST ${TOKEN}`]: () => json('{"error":"invalid_client"}', 401), [`GET ${CHARGE}`]: () => json('{}', 401), 'POST /charge/pix': () => json('{}', 401) };
    case 'limite': return { ...base, [`GET ${CHARGE}`]: () => json('{}', 429, { 'Retry-After': '7' }) };
    case 'indisponivel': return { ...base, [`GET ${CHARGE}`]: () => json('{}', 503) };
    case 'json_invalido': return { ...base, [`GET ${CHARGE}`]: () => json('<html>nope') };
  }
}

contratoConectorPix({
  nome: 'picpay',
  preparar(cenario) {
    return { conector: criarConectorPicPay(), fetch: fetchFalso(rotasContrato(cenario)).fetch };
  },
  reqConexao: req,
  segredos: [CLIENT_SECRET, TOKEN_A],
  aviso: {
    valido: { aviso: { cabecalhos: { authorization: 'token-do-painel' }, corpoBruto: '', corpo: null, consulta: {} }, segredo: 'token-do-painel', esperado: 'valido' },
    invalido: { aviso: { cabecalhos: { authorization: 'outro' }, corpoBruto: '', corpo: null, consulta: {} }, segredo: 'token-do-painel' },
    referencia: {
      aviso: { cabecalhos: {}, corpoBruto: '', corpo: { type: 'PAYMENT', data: { status: 'PAID', merchantChargeId: REF } }, consulta: {} },
      esperada: { referenciaExterna: REF },
    },
  },
});
void CONTA_CONTRATO;

describe('conector PicPay', () => {
  it('obtém o token em JSON, usa o host do ambiente e o guarda em cache por hash do clientId', async () => {
    const f = fetchFalso({ [`POST ${TOKEN}`]: () => json(fixture('token.json')), [`GET ${CHARGE}`]: () => json(fixture('charge-pendente.json')) });
    const { c, cred } = credDe();
    const ctx = ctxDe(f.fetch);
    await c.consultarCobranca(cred, { idProvedor: null, referenciaExterna: REF }, ctx);
    await c.consultarCobranca(cred, { idProvedor: null, referenciaExterna: REF }, ctx);
    expect(f.chamadas.filter((x) => x.url.endsWith(TOKEN))).toHaveLength(1);
    const t = f.chamadas[0]!;
    expect(t.url.startsWith(PICPAY_URL_SANDBOX)).toBe(true);
    expect(t.corpo).toEqual({ grant_type: 'client_credentials', client_id: CLIENT_ID, client_secret: CLIENT_SECRET });
    expect(f.chamadas[1]!.auth).toBe(`Bearer ${TOKEN_A}`);
    const prod = criarConectorPicPay();
    const f2 = fetchFalso({ [`POST ${TOKEN}`]: () => json(fixture('token.json')) });
    await prod.validarCredencial(prod.montarCredencial({ ...req, ambiente: 'producao' }, null), ctxDe(f2.fetch));
    expect(f2.chamadas[0]!.url.startsWith(PICPAY_URL_PRODUCAO)).toBe(true);
  });

  it('renova o token ~30 s antes de expirar (sem usar o segredo na chave)', async () => {
    let agora = AGORA_CONTRATO.getTime();
    const f = fetchFalso({
      [`POST ${TOKEN}`]: (_c, n) => json(fixture(n === 1 ? 'token.json' : 'token2.json')),
      [`GET ${CHARGE}`]: () => json(fixture('charge-pendente.json')),
    });
    const { c, cred } = credDe();
    const ctx = ctxDe(f.fetch, () => new Date(agora));
    const ref = { idProvedor: null, referenciaExterna: REF };
    await c.consultarCobranca(cred, ref, ctx);
    agora += 269_000; // 300 s - 30 s de margem = 270 s
    await c.consultarCobranca(cred, ref, ctx);
    expect(f.chamadas.filter((x) => x.url.endsWith(TOKEN))).toHaveLength(1);
    agora += 2_000;
    await c.consultarCobranca(cred, ref, ctx);
    expect(f.chamadas.filter((x) => x.url.endsWith(TOKEN))).toHaveLength(2);
    expect(f.chamadas.at(-1)!.auth).toBe(`Bearer ${TOKEN_B}`);
  });

  it('em 401 de chamada de negócio descarta o token e repete uma vez; segundo 401 vira credencial_invalida', async () => {
    const f = fetchFalso({
      [`POST ${TOKEN}`]: (_c, n) => json(fixture(n === 1 ? 'token.json' : 'token2.json')),
      [`GET ${CHARGE}`]: (c) => (c.auth === `Bearer ${TOKEN_A}` ? json('{}', 401) : json(fixture('charge-pendente.json'))),
    });
    const { c, cred } = credDe();
    const ctx = ctxDe(f.fetch);
    const r = await c.consultarCobranca(cred, { idProvedor: null, referenciaExterna: REF }, ctx);
    expect(r?.status).toBe('pendente');
    expect(f.chamadas.filter((x) => x.url.endsWith(TOKEN))).toHaveLength(2);
    // O token novo ficou em cache.
    await c.consultarCobranca(cred, { idProvedor: null, referenciaExterna: REF }, ctx);
    expect(f.chamadas.filter((x) => x.url.endsWith(TOKEN))).toHaveLength(2);

    const sempre = fetchFalso({ [`POST ${TOKEN}`]: () => json(fixture('token.json')), [`GET ${CHARGE}`]: () => json('{}', 401) });
    await expect(c.consultarCobranca(cred, { idProvedor: null, referenciaExterna: REF }, ctxDe(sempre.fetch))).rejects.toMatchObject({ tipo: 'credencial_invalida' });
    expect(sempre.chamadas.filter((x) => x.metodo === 'GET')).toHaveLength(2);
  });

  it('validarCredencial ignora o cache e devolve um id estável sem o segredo', async () => {
    const f = fetchFalso({ [`POST ${TOKEN}`]: () => json(fixture('token.json')) });
    const { c, cred } = credDe();
    const ctx = ctxDe(f.fetch);
    const a = await c.validarCredencial(cred, ctx);
    const b = await c.validarCredencial(cred, ctx);
    expect(f.chamadas).toHaveLength(2);
    expect(a).toEqual(b);
    expect(a.contaProvedorId).toMatch(/^[0-9a-f]{16}$/);
    expect(JSON.stringify(a)).not.toContain(CLIENT_SECRET);
    expect(a.ambiente).toBe('sandbox');
  });

  it('cria a cobrança com o corpo documentado, comprador do lojista e expiração em segundos', async () => {
    const f = fetchFalso({ [`POST ${TOKEN}`]: () => json(fixture('token.json')), 'POST /charge/pix': () => json(fixture('charge-pendente.json'), 201) });
    const { c, cred } = credDe();
    const r = await c.criarCobranca(cred, ENTRADA_CONTRATO, ctxDe(f.fetch));
    expect(f.chamadas[1]!.corpo).toEqual({
      paymentSource: 'GATEWAY',
      merchantChargeId: REF,
      customer: { name: COMPRADOR.nome, email: COMPRADOR.email, documentType: 'CPF', document: COMPRADOR.documento },
      transactions: [{ paymentType: 'PIX', amount: 1234 }],
      pix: { expiration: 1800 },
    });
    expect(r).toMatchObject({ idProvedor: REF, referenciaExterna: REF, status: 'pendente', valorCentavos: 1234, valorPagoCentavos: null });
    expect(r.pix?.qrCodeBase64).toContain('base64');
    expect(r.expiraEm).toEqual(ENTRADA_CONTRATO.expiraEm);
    expect(r.contaRecebedoraId).toBeTruthy();
  });

it('sem comprador configurado a criação falha com invalido/comprador_nao_configurado e não chama o provedor', async () => {
    const f = fetchFalso({});
    const c = criarConectorPicPay();
    const cred = c.montarCredencial(c.schemaConexao.parse({ clientId: CLIENT_ID, clientSecret: CLIENT_SECRET, ambiente: 'sandbox' }), null);
    expect(cred.comprador).toBeUndefined();
    await expect(c.criarCobranca(cred, ENTRADA_CONTRATO, ctxDe(f.fetch))).rejects.toMatchObject({ tipo: 'invalido', codigo: 'comprador_nao_configurado' });
    expect(f.chamadas).toHaveLength(0);
  });

  it('montarCredencial grava o comprador, mantém o atual quando omitido e troca quando informado', () => {
    const c = criarConectorPicPay();
    const a = c.montarCredencial(c.schemaConexao.parse(req), null);
    expect(a.comprador).toEqual(COMPRADOR);
    const b = c.montarCredencial(c.schemaConexao.parse({ clientId: CLIENT_ID, ambiente: 'sandbox' }), a);
    expect(b.comprador).toEqual(COMPRADOR);
    const outro = { nome: 'Empresa Ltda', email: 'empresa@exemplo.com.br', documento: '11222333000181', tipoDocumento: 'CNPJ' as const };
    expect(c.montarCredencial(c.schemaConexao.parse({ ...req, comprador: outro }), a).comprador).toEqual(outro);
  });

  it('o schema recusa comprador com documento inválido, tipo incompatível ou campo extra', () => {
    const c = criarConectorPicPay();
    for (const comprador of [
      { ...COMPRADOR, documento: '11144477736' },
      { ...COMPRADOR, documento: '11111111111' },
      { ...COMPRADOR, tipoDocumento: 'CNPJ' as const },
      { ...COMPRADOR, email: 'sem-arroba' },
      { ...COMPRADOR, extra: 1 },
    ]) expect(c.schemaConexao.safeParse({ ...req, comprador }).success).toBe(false);
  });

  it('deriva merchantChargeId válido (6–36, [A-Za-z0-9-]) quando o id não cabe', () => {
    expect(merchantChargeIdDe(REF)).toBe(REF);
    const d = merchantChargeIdDe('id com espaço/ç');
    expect(d).toMatch(/^[A-Za-z0-9-]{6,36}$/);
    expect(merchantChargeIdDe('id com espaço/ç')).toBe(d);
    expect(merchantChargeIdDe('abc')).toMatch(/^[A-Za-z0-9-]{32}$/);
  });

  it('mapeia status do PicPay', () => {
    const casos: [string | null, string | null, string][] = [
      ['PRE_AUTHORIZED', null, 'pendente'], ['PENDING', 'PENDING', 'pendente'], ['PAID', 'PAID', 'paga'],
      ['PENDING', 'EXPIRED', 'expirada'], ['CANCELED', null, 'cancelada'], ['REFUNDED', null, 'estornada'],
      ['PARTIALLY_REFUNDED', null, 'estornada'], ['DENIED', null, 'falhou'], ['ERROR', null, 'falhou'], ['XYZ', null, 'desconhecido'],
    ];
    for (const [c, t, esperado] of casos) expect(mapearStatusPicPay(c, t), `${c}/${t}`).toBe(esperado);
  });

  it('consulta cobrança com transação EXPIRED como expirada', async () => {
    const f = fetchFalso({ [`POST ${TOKEN}`]: () => json(fixture('token.json')), [`GET ${CHARGE}`]: () => json(fixture('charge-expirada.json')) });
    const { c, cred } = credDe();
    const r = await c.consultarCobranca(cred, { idProvedor: null, referenciaExterna: REF }, ctxDe(f.fetch));
    expect(r?.status).toBe('expirada');
  });

  it('cancelar usa o valor total no refund; cobrança paga não é cancelada nem chama refund', async () => {
    const ok = fetchFalso({
      [`POST ${TOKEN}`]: () => json(fixture('token.json')),
      [`GET ${CHARGE}`]: () => json(fixture('charge-pendente.json')),
      [`POST ${REFUND}`]: () => json(fixture('refund.json')),
    });
    const { c, cred } = credDe();
    const r = await c.cancelarCobranca(cred, REF, ctxDe(ok.fetch));
    expect(r.status).toBe('cancelada');
    expect(ok.chamadas.find((x) => x.url.endsWith('/refund'))!.corpo).toEqual({ amount: 1234 });

    const paga = fetchFalso({ [`POST ${TOKEN}`]: () => json(fixture('token.json')), [`GET ${CHARGE}`]: () => json(fixture('charge-paga.json')) });
    await expect(c.cancelarCobranca(cred, REF, ctxDe(paga.fetch))).rejects.toMatchObject({ tipo: 'nao_cancelavel' });
    expect(paga.chamadas.some((x) => x.url.endsWith('/refund'))).toBe(false);

    const recusa = fetchFalso({
      [`POST ${TOKEN}`]: () => json(fixture('token.json')),
      [`GET ${CHARGE}`]: () => json(fixture('charge-pendente.json')),
      [`POST ${REFUND}`]: () => json('{"code":"CHARGE_PAID"}', 422),
    });
    await expect(c.cancelarCobranca(cred, REF, ctxDe(recusa.fetch))).rejects.toMatchObject({ tipo: 'nao_cancelavel', codigo: 'CHARGE_PAID' });
  });

  it('estornar envia o valor parcial e interpreta o status', async () => {
    const respostas: [string, string][] = [['{"refundId":"rf-9","status":"REFUNDED"}', 'concluido'], ['{"status":"PENDING"}', 'pendente'], ['{"status":"DENIED"}', 'recusado'], ['{}', 'pendente']];
    const { c, cred } = credDe();
    for (const [corpo, esperado] of respostas) {
      const f = fetchFalso({ [`POST ${TOKEN}`]: () => json(fixture('token.json')), [`POST ${REFUND}`]: () => json(corpo) });
      const r = await c.estornarCobranca!(cred, REF, { valorCentavos: 500, chaveIdempotencia: 'pdv-estorno-1' }, ctxDe(f.fetch));
      expect(f.chamadas.at(-1)!.corpo).toEqual({ amount: 500 });
      expect(r.status).toBe(esperado);
      expect(r.estornoId).toBe(corpo.includes('rf-9') ? 'rf-9' : 'pdv-estorno-1');
    }
  });

  it('autentica o aviso por Authorization em tempo constante; sem segredo, não verificável', () => {
    const { c, cred } = credDe();
    const aviso = (auth?: string) => ({ cabecalhos: auth === undefined ? {} : { Authorization: auth }, corpoBruto: '', corpo: null, consulta: {} });
    expect(c.autenticarAviso(aviso('abc123'), 'abc123', cred)).toBe('valido');
    expect(c.autenticarAviso(aviso('Bearer abc123'), 'abc123', cred)).toBe('valido');
    expect(c.autenticarAviso(aviso('abc124'), 'abc123', cred)).toBe('invalido');
    expect(c.autenticarAviso(aviso('abc'), 'abc123', cred)).toBe('invalido');
    expect(c.autenticarAviso(aviso(), 'abc123', cred)).toBe('invalido');
    expect(c.autenticarAviso(aviso('qualquer'), null, cred)).toBe('nao_verificavel');
  });

  it('montarCredencial exige id e segredo na primeira conexão e mantém o segredo ao reconectar', () => {
    const c = criarConectorPicPay();
    expect(() => c.montarCredencial({ clientId: 'abcdef', ambiente: 'sandbox' }, null)).toThrow(ErroConector);
    const atual = c.montarCredencial(c.schemaConexao.parse(req), null);
    expect(c.montarCredencial({ clientId: 'outro-id', ambiente: 'producao' }, atual)).toMatchObject({ clientId: 'outro-id', clientSecret: CLIENT_SECRET, ambiente: 'producao' });
  });
});
