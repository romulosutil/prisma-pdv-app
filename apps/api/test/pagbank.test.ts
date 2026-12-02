import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { criarConectorPagBank, dataComOffsetBrasil } from '../src/pagamentos/conectores/pagbank';
import { ErroConector, criarCacheTokens, type AvisoBruto, type CtxChamada } from '../src/pagamentos/conectores/tipos';
import {
  AGORA_CONTRATO, CONTA_CONTRATO, ENTRADA_CONTRATO, ID_PROVEDOR_CONTRATO, contratoConectorPix, type CenarioContrato,
} from './contratoConectorPix';

const TOKEN = 'token-pagbank-secreto-0001';
const fixture = (nome: string): string => readFileSync(new URL(`./fixtures/pagbank/${nome}.json`, import.meta.url), 'utf8');

interface Chamada { url: string; metodo: string; cabecalhos: Record<string, string>; corpo: unknown }

function resposta(status: number, corpo: string, extra: Record<string, string> = {}): Response {
  return new Response(corpo, { status, headers: extra });
}

/** `fetch` falso: `rotas` decide a resposta por método + caminho (sem host). */
function fetchFalso(rotas: (metodo: string, caminho: string) => Response | Promise<Response>, chamadas: Chamada[] = []): typeof fetch {
  return (async (entrada: string | URL | Request, init?: RequestInit) => {
    const url = String(entrada);
    const metodo = init?.method ?? 'GET';
    chamadas.push({
      url, metodo,
      cabecalhos: Object.fromEntries(Object.entries((init?.headers ?? {}) as Record<string, string>)),
      corpo: init?.body ? JSON.parse(String(init.body)) : undefined,
    });
    return rotas(metodo, url.replace(/^https:\/\/[^/]+/, ''));
  }) as typeof fetch;
}

const ctxDe = (f: typeof fetch, agora = AGORA_CONTRATO): CtxChamada => ({ fetch: f, agora: () => agora, timeoutMs: 2000, cacheTokens: criarCacheTokens() });
const cred = { token: TOKEN, ambiente: 'sandbox' as const };

function rotasDoCenario(cenario: CenarioContrato): (m: string, c: string) => Response | Promise<Response> {
  const ID = `/orders/${ID_PROVEDOR_CONTRATO}`;
  return (metodo, caminho) => {
    switch (cenario) {
      case 'credencial_invalida': return resposta(401, '{"error_messages":[{"error":"unauthorized"}]}');
      case 'limite': return resposta(429, '{}', { 'retry-after': '7' });
      case 'indisponivel': return resposta(503, 'indisponivel');
      case 'json_invalido': return resposta(200, '<html>');
      case 'validar_ok': return resposta(404, '{"error_messages":[{"error":"not_found"}]}');
      case 'criar_ok': return metodo === 'POST' && caminho === '/orders' ? resposta(201, fixture('pedido_pendente')) : resposta(500, '');
      case 'consultar_pendente': return caminho === ID ? resposta(200, fixture('pedido_pendente')) : resposta(404, '{}');
      case 'consultar_paga': return caminho === ID ? resposta(200, fixture('pedido_pago')) : resposta(404, '{}');
      case 'consultar_inexistente': return resposta(404, '{}');
      case 'estornar_ok':
        if (metodo === 'GET' && caminho === ID) return resposta(200, fixture('pedido_pago'));
        if (metodo === 'POST' && caminho === '/charges/CHAR_1/cancel') return resposta(201, fixture('estorno_ok'));
        return resposta(500, '');
      default: return resposta(500, '');
    }
  };
}

const corpoAviso = '{"id":"ORDE_id-contrato-0001","reference_id":"00000000-0000-4000-8000-0000000000c1","charges":[{"status":"PAID"}]}';
const assinatura = (token: string, corpo: string): string => createHash('sha256').update(`${token}-${corpo}`).digest('hex');
const avisoCom = (cabecalhos: Record<string, string | undefined>, corpoBruto = corpoAviso): AvisoBruto => ({
  cabecalhos, corpoBruto, corpo: JSON.parse(corpoBruto), consulta: {},
});

contratoConectorPix({
  nome: 'PagBank',
  reqConexao: { token: TOKEN, ambiente: 'sandbox' },
  segredos: [TOKEN],
  preparar: (cenario) => ({ conector: criarConectorPagBank(), fetch: fetchFalso(rotasDoCenario(cenario)) }),
  aviso: {
    valido: { aviso: avisoCom({ 'x-authenticity-token': assinatura(TOKEN, corpoAviso) }), segredo: null, esperado: 'valido' },
    invalido: { aviso: avisoCom({ 'x-authenticity-token': assinatura('outro-token', corpoAviso) }), segredo: null },
    referencia: { aviso: avisoCom({}), esperada: { idProvedor: 'ORDE_id-contrato-0001', referenciaExterna: ENTRADA_CONTRATO.cobrancaId } },
  },
});

describe('PagBank: validação de credencial', () => {
  const conector = criarConectorPagBank();

  it('404 no pedido inexistente significa credencial válida; conta é o prefixo do SHA-256 do token', async () => {
    const chamadas: Chamada[] = [];
    const r = await conector.validarCredencial(cred, ctxDe(fetchFalso(() => resposta(404, '{}'), chamadas)));
    expect(r.contaProvedorId).toBe(createHash('sha256').update(TOKEN).digest('hex').slice(0, 16));
    expect(r.contaProvedorId).not.toContain(TOKEN);
    expect(r.ambiente).toBe('sandbox');
    expect(chamadas[0]!.url).toBe('https://sandbox.api.pagseguro.com/orders/ORDE_00000000-0000-0000-0000-000000000000');
    expect(chamadas[0]!.cabecalhos.Authorization).toBe(`Bearer ${TOKEN}`);
    expect(CONTA_CONTRATO).toBeTruthy();
  });

  it('usa a base de produção no ambiente producao', async () => {
    const chamadas: Chamada[] = [];
    await conector.validarCredencial({ token: TOKEN, ambiente: 'producao' }, ctxDe(fetchFalso(() => resposta(404, '{}'), chamadas)));
    expect(chamadas[0]!.url.startsWith('https://api.pagseguro.com/orders/')).toBe(true);
  });

  it.each([401, 403])('%i vira credencial_invalida', async (status) => {
    const erro = await conector.validarCredencial(cred, ctxDe(fetchFalso(() => resposta(status, '{}')))).catch((e: unknown) => e);
    expect(erro).toBeInstanceOf(ErroConector);
    expect((erro as ErroConector).tipo).toBe('credencial_invalida');
  });
});

describe('PagBank: criação do pedido', () => {
  it('envia o corpo mínimo com expiração em -03:00 e a URL de aviso', async () => {
    const chamadas: Chamada[] = [];
    const c = await criarConectorPagBank().criarCobranca(cred, ENTRADA_CONTRATO, ctxDe(fetchFalso(() => resposta(201, fixture('pedido_pendente')), chamadas)));
    expect(chamadas[0]!.metodo).toBe('POST');
    expect(chamadas[0]!.corpo).toEqual({
      reference_id: ENTRADA_CONTRATO.cobrancaId,
      items: [{ name: 'Venda de teste', quantity: 1, unit_amount: 1234 }],
      qr_codes: [{ amount: { value: 1234 }, expiration_date: '2026-12-02T09:30:00-03:00' }],
      notification_urls: [ENTRADA_CONTRATO.urlAviso],
    });
    expect(c.pix).toEqual({ qrCode: '00020126PAGBANKQR', qrCodeBase64: null, ticketUrl: null });
    expect(c.idProvedor).toBe('ORDE_id-contrato-0001');
  });

  it('omite notification_urls sem urlAviso e usa o nome padrão sem descrição', async () => {
    const chamadas: Chamada[] = [];
    await criarConectorPagBank().criarCobranca(cred, { ...ENTRADA_CONTRATO, descricao: undefined, urlAviso: null }, ctxDe(fetchFalso(() => resposta(201, fixture('pedido_pendente')), chamadas)));
    const corpo = chamadas[0]!.corpo as { items: { name: string }[]; notification_urls?: unknown };
    expect(corpo.items[0]!.name).toBe('Venda PDV');
    expect(corpo.notification_urls).toBeUndefined();
  });

  it('formata datas com offset de Brasília', () => {
    expect(dataComOffsetBrasil(new Date('2026-12-02T02:00:00.000Z'))).toBe('2026-12-01T23:00:00-03:00');
  });
});

describe('PagBank: mapeamento de status', () => {
  const conector = criarConectorPagBank();
  const ref = { idProvedor: ID_PROVEDOR_CONTRATO, referenciaExterna: ENTRADA_CONTRATO.cobrancaId };
  const consultar = (corpo: string, agora = AGORA_CONTRATO) => conector.consultarCobranca(cred, ref, ctxDe(fetchFalso(() => resposta(200, corpo)), agora));

  it('sem charges: pendente antes e expirada depois da expiração do QR', async () => {
    expect((await consultar(fixture('pedido_pendente')))!.status).toBe('pendente');
    const tarde = await consultar(fixture('pedido_pendente'), new Date('2026-12-02T12:31:00.000Z'));
    expect(tarde!.status).toBe('expirada');
  });

  it('PAID: paga com o valor pago', async () => {
    const c = await consultar(fixture('pedido_pago'));
    expect(c).toMatchObject({ status: 'paga', statusBruto: 'PAID', valorPagoCentavos: 1234, valorCentavos: 1234 });
  });

  it('PAID com reembolso parcial continua paga', async () => {
    expect(await consultar(fixture('pedido_estorno_parcial'))).toMatchObject({ status: 'paga', valorPagoCentavos: 1234 });
  });

  it('CANCELED depois de paga é estornada; sem pagamento é cancelada', async () => {
    expect((await consultar(fixture('pedido_estornado')))!.status).toBe('estornada');
    expect((await consultar(fixture('pedido_cancelado')))!.status).toBe('cancelada');
  });

  it('DECLINED é falhou; status desconhecido não vira paga', async () => {
    expect((await consultar(fixture('pedido_recusado')))!.status).toBe('falhou');
    const estranho = fixture('pedido_pago').replace('"PAID"', '"ALGO_NOVO"');
    expect((await consultar(estranho))!.status).toBe('desconhecido');
  });

  it('sem idProvedor busca por reference_id; lista vazia devolve null e achado é mapeado', async () => {
    const chamadas: Chamada[] = [];
    const semId = { idProvedor: null, referenciaExterna: ENTRADA_CONTRATO.cobrancaId };
    expect(await conector.consultarCobranca(cred, semId, ctxDe(fetchFalso(() => resposta(200, fixture('busca_vazia')), chamadas)))).toBeNull();
    expect(chamadas[0]!.url).toContain(`/orders?reference_id=${ENTRADA_CONTRATO.cobrancaId}`);
    const achado = await conector.consultarCobranca(cred, semId, ctxDe(fetchFalso(() => resposta(200, `{"orders":[${fixture('pedido_pago')}]}`))));
    expect(achado!.status).toBe('paga');
  });
});

describe('PagBank: estorno e cancelamento', () => {
  const conector = criarConectorPagBank();

  it('estorna parcialmente pela charge do pedido', async () => {
    const chamadas: Chamada[] = [];
    const f = fetchFalso(rotasDoCenario('estornar_ok'), chamadas);
    const r = await conector.estornarCobranca!(cred, ID_PROVEDOR_CONTRATO, { valorCentavos: 500, chaveIdempotencia: 'pdv-estorno-1' }, ctxDe(f));
    expect(r).toEqual({ estornoId: 'CHAR_1', status: 'concluido' });
    expect(chamadas[1]!.corpo).toEqual({ amount: { value: 500 } });
    expect(chamadas[1]!.url).toBe('https://sandbox.api.pagseguro.com/charges/CHAR_1/cancel');
  });

  it('pedido sem charge paga não é estornável', async () => {
    const f = fetchFalso(() => resposta(200, fixture('pedido_pendente')));
    const erro = await conector.estornarCobranca!(cred, ID_PROVEDOR_CONTRATO, { valorCentavos: 500, chaveIdempotencia: 'k' }, ctxDe(f)).catch((e: unknown) => e);
    expect((erro as ErroConector).tipo).toBe('nao_cancelavel');
  });

  it('declara que não cancela e cancelarCobranca lança nao_cancelavel', async () => {
    expect(conector.capacidades.cancelar).toBe(false);
    const erro = await conector.cancelarCobranca(cred, 'x', ctxDe(fetchFalso(() => resposta(500, '')))).catch((e: unknown) => e);
    expect((erro as ErroConector).tipo).toBe('nao_cancelavel');
  });
});

describe('PagBank: autenticação do aviso', () => {
  const conector = criarConectorPagBank();

  it('aceita a assinatura SHA-256 de token-corpo, inclusive em maiúsculas e com cabeçalho em outra caixa', () => {
    const a = assinatura(TOKEN, corpoAviso);
    expect(conector.autenticarAviso(avisoCom({ 'x-authenticity-token': a }), null, cred)).toBe('valido');
    expect(conector.autenticarAviso(avisoCom({ 'X-Authenticity-Token': a.toUpperCase() }), null, cred)).toBe('valido');
  });

  it('recusa assinatura errada, de outro corpo ou de tamanho diferente', () => {
    expect(conector.autenticarAviso(avisoCom({ 'x-authenticity-token': assinatura('outro', corpoAviso) }), null, cred)).toBe('invalido');
    expect(conector.autenticarAviso(avisoCom({ 'x-authenticity-token': assinatura(TOKEN, corpoAviso) }, `${corpoAviso} `), null, cred)).toBe('invalido');
    expect(conector.autenticarAviso(avisoCom({ 'x-authenticity-token': 'abc' }), null, cred)).toBe('invalido');
  });

  it('sem o cabeçalho a autenticidade é nao_verificavel', () => {
    expect(conector.autenticarAviso(avisoCom({}), null, cred)).toBe('nao_verificavel');
    expect(conector.autenticarAviso(avisoCom({ 'x-authenticity-token': '  ' }), null, cred)).toBe('nao_verificavel');
  });

  it('extrai id e referência do corpo; corpo sem nenhum devolve null', () => {
    expect(conector.extrairReferencia(avisoCom({}))).toEqual({ idProvedor: 'ORDE_id-contrato-0001', referenciaExterna: ENTRADA_CONTRATO.cobrancaId });
    expect(conector.extrairReferencia(avisoCom({}, '{"x":1}'))).toBeNull();
  });
});
