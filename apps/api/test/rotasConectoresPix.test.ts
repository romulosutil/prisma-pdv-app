import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { randomBytes } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { gerarId, type CobrancaPix, type Mutacao, type Sessao } from '@pdv/shared';
import type { Conexao } from '../src/db/conexao';
import * as schema from '../src/db/schema';
import type { ConfigPagamentos } from '../src/deps';
import { criarCifradorPagamentos } from '../src/pagamentos/cifrador';
import { montarConectoresPix } from '../src/pagamentos/conectores/catalogo';
import { ambientePix, conciliarCobrancasPix } from '../src/servicos/cobrancasPix';
import { abrirBanco, chamar, contaEmTeste, criarAmbiente, enviar, mutacao, venda, type Ambiente } from './ajuda';
import { ConectorPixSimulado } from './conectorPixSimulado';
import { ProvedorMercadoPagoSimulado } from './provedorMercadoPagoSimulado';

// Credencial fictícia.
const CHAVE = 'chave-simulada-loja-a-0001';
const CHAVE_CIFRA = randomBytes(32).toString('base64');

let banco: Conexao;
let amb: Ambiente;
let sim: ConectorPixSimulado;
let config: ConfigPagamentos;
type Conta = Awaited<ReturnType<typeof contaEmTeste>>;

beforeAll(async () => { banco = await abrirBanco(); });
afterAll(async () => { await banco.fechar(); });
beforeEach(async () => {
  sim = new ConectorPixSimulado('asaas');
  sim.contas.set(CHAVE, 'conta-a');
  config = {
    cifrador: criarCifradorPagamentos(CHAVE_CIFRA), mercadoPago: new ProvedorMercadoPagoSimulado(), pagadorEmail: 'pagador@exemplo.com.br',
    urlPublicaApi: 'https://api.exemplo.com.br',
  };
  amb = await criarAmbiente(banco, undefined, [], undefined, { pagamentos: config, conectoresPix: [sim] });
});
afterEach(async () => { await amb.fechar(); });

const avancarMs = (ms: number) => amb.relogio.definir(new Date(amb.relogio.agora().getTime() + ms));
const conectar = (c: { token: string }, corpo: unknown = { chave: CHAVE }) => chamar(amb, 'PUT', '/pagamentos/conexoes/asaas', { token: c.token, corpo });

async function operador(dono: Conta, email = 'operadora@exemplo.com.br'): Promise<Sessao> {
  const convite = await chamar(amb, 'POST', '/equipe/convites', { token: dono.token, corpo: { email, nome: 'Operadora', papel: 'operador' } });
  expect(convite.status).toBe(201);
  const codigo = (await chamar(amb, 'POST', '/auth/codigo', { corpo: { email } })).corpo.codigo;
  const login = await chamar<Sessao>(amb, 'POST', '/auth/login', { corpo: { email, codigo, aparelhoId: gerarId(), aparelhoNome: 'Celular', operadorId: convite.corpo.operadorId, aceitarConvite: true } });
  expect(login.status).toBe(200);
  return login.corpo;
}

async function cobrar(c: Conta, extras: { vendaId?: string; pagamentoId?: string; valorCentavos?: number } = {}) {
  const corpo = { vendaId: extras.vendaId ?? gerarId(), pagamentoId: extras.pagamentoId ?? gerarId(), valorCentavos: extras.valorCentavos ?? 700, provedor: 'asaas', meio: 'pix' };
  const r = await chamar<CobrancaPix>(amb, 'POST', '/pagamentos/cobrancas', { token: c.token, corpo });
  return { r, corpo };
}
const consultar = (c: Conta, id: string) => { avancarMs(3000); return chamar<CobrancaPix>(amb, 'GET', `/pagamentos/cobrancas/${id}`, { token: c.token }); };
const vendaPix = (c: Conta, pagamentoId: string, extras: Partial<Parameters<typeof venda>[1]> = {}): Mutacao =>
  mutacao('venda', venda(c, { pagamentos: [{ id: pagamentoId, meio: 'pix', provedor: 'asaas', valorCentavos: 700, trocoCentavos: 0 }], ...extras }));
const publicoId = async (c: Conta) => (await amb.db.select().from(schema.conexoesPagamento).where(eq(schema.conexoesPagamento.lojaId, c.lojaId)))[0]!.publicoId;
const webhook = async (c: Conta, ref: string, token: string | null, provedor = 'asaas', publico?: string) => {
  const p = publico ?? await publicoId(c);
  const a = sim.aviso(ref, token);
  return amb.app.inject({ method: 'POST', url: `/webhooks/pdv-pix/${provedor}/${p}`, headers: { 'content-type': 'application/json', ...(token ? { 'x-sim-token': token } : {}) }, payload: a.corpoBruto });
};
const linhaCobranca = async (id: string) => (await amb.db.select().from(schema.cobrancasPagamento).where(eq(schema.cobrancasPagamento.id, id)))[0]!;

describe('conexão', () => {
  it('conecta (201), reconecta (200), lista e desconecta (204) sem expor credencial', async () => {
    const dono = await contaEmTeste(amb, 'pro');
    const r = await conectar(dono);
    expect(r.status).toBe(201);
    expect(r.corpo).toMatchObject({ provedor: 'asaas', conectada: true });
    expect(JSON.stringify(r.corpo)).not.toContain(CHAVE);
    expect((await conectar(dono)).status).toBe(200);
    const lista = await chamar(amb, 'GET', '/pagamentos/conexoes', { token: dono.token });
    expect(lista.status).toBe(200);
    expect(lista.corpo).toHaveLength(1);
    expect(JSON.stringify(lista.corpo)).not.toContain(CHAVE);
    expect((await chamar(amb, 'DELETE', '/pagamentos/conexoes/asaas', { token: dono.token })).status).toBe(204);
    expect((await chamar(amb, 'GET', '/pagamentos/conexoes', { token: dono.token })).corpo[0].conectada).toBe(false);
  });

  it('informa a URL completa do aviso (ou null sem URL pública) e o comprador do PicPay só como booleano', async () => {
    const dono = await contaEmTeste(amb, 'pro');
    const r = await conectar(dono);
    const id = await publicoId(dono);
    expect(r.corpo.webhook.url).toBe(`https://api.exemplo.com.br/webhooks/pdv-pix/asaas/${id}`);
    expect(r.corpo.webhook.url).toBe(`https://api.exemplo.com.br${r.corpo.webhook.path}`);
    expect(r.corpo).not.toHaveProperty('compradorConfigurado');

    await amb.fechar();
    const picpay = new ConectorPixSimulado('picpay');
    picpay.contas.set(CHAVE, 'conta-p');
    amb = await criarAmbiente(banco, undefined, [], undefined, { pagamentos: { ...config, urlPublicaApi: null }, conectoresPix: [picpay] });
    const outro = await contaEmTeste(amb, 'pro');
    const put = (corpo: unknown) => chamar(amb, 'PUT', '/pagamentos/conexoes/picpay', { token: outro.token, corpo });
    const sem = await put({ chave: CHAVE });
    expect(sem.corpo.compradorConfigurado).toBe(false);
    expect(sem.corpo.webhook.url).toBeNull();
    const com = await put({ comprador: { nome: 'Titular Fulano' } });
    expect(com.corpo.compradorConfigurado).toBe(true);
    expect(JSON.stringify(com.corpo)).not.toContain('Titular');
    const lista = await chamar(amb, 'GET', '/pagamentos/conexoes', { token: outro.token });
    expect(lista.corpo[0].compradorConfigurado).toBe(true);
    // Reconectar sem o comprador mantém o guardado.
    expect((await put({ chave: CHAVE })).corpo.compradorConfigurado).toBe(true);
    await chamar(amb, 'DELETE', '/pagamentos/conexoes/picpay', { token: outro.token });
    expect((await chamar(amb, 'GET', '/pagamentos/conexoes', { token: outro.token })).corpo[0].compradorConfigurado).toBe(false);
  });

  it('só o dono: operador 403, sem sessão 401; credencial recusada 400; provedor desconhecido 404', async () => {
    const dono = await contaEmTeste(amb, 'pro');
    await conectar(dono);
    const op = await operador(dono);
    expect((await chamar(amb, 'GET', '/pagamentos/conexoes', { token: op.token })).status).toBe(403);
    expect((await conectar(op)).status).toBe(403);
    expect((await chamar(amb, 'DELETE', '/pagamentos/conexoes/asaas', { token: op.token })).status).toBe(403);
    expect((await chamar(amb, 'GET', '/pagamentos/conexoes')).status).toBe(401);
    expect((await conectar(dono, { chave: 'chave-simulada-desconhecida' })).status).toBe(400);
    expect((await chamar(amb, 'PUT', '/pagamentos/conexoes/efi', { token: dono.token, corpo: { chave: CHAVE } })).status).toBe(404);
    expect((await chamar(amb, 'DELETE', '/pagamentos/conexoes/efi', { token: dono.token })).status).toBe(404);
  });
});

describe('cobrança', () => {
  it('cria (201), repete (200), consulta, cancela e estorna pelas rotas genéricas', async () => {
    const dono = await contaEmTeste(amb, 'pro');
    await conectar(dono);
    const { r, corpo } = await cobrar(dono);
    expect(r.status).toBe(201);
    expect(r.corpo).toMatchObject({ estado: 'aguardando', provedor: 'asaas', meio: 'pix' });
    expect(r.corpo.pix?.qrCode).toBeTruthy();
    expect((await chamar(amb, 'POST', '/pagamentos/cobrancas', { token: dono.token, corpo })).status).toBe(200);
    expect((await consultar(dono, corpo.pagamentoId)).corpo.estado).toBe('aguardando');
    const outra = await cobrar(dono);
    const cancelada = await chamar<CobrancaPix>(amb, 'POST', `/pagamentos/cobrancas/${outra.corpo.pagamentoId}/cancelar`, { token: dono.token });
    expect(cancelada.status).toBe(200);
    expect(cancelada.corpo.estado).toBe('cancelada');
    sim.pagar(corpo.pagamentoId);
    expect((await consultar(dono, corpo.pagamentoId)).corpo.estado).toBe('paga');
    const est = await chamar(amb, 'POST', `/pagamentos/cobrancas/${corpo.pagamentoId}/estornar`, { token: dono.token, corpo: {} });
    expect(est.status).toBe(200);
    expect(est.corpo).toMatchObject({ status: 'concluido' });
    expect((await chamar(amb, 'POST', `/pagamentos/cobrancas/${gerarId()}/estornar`, { token: dono.token })).status).toBe(404);
    const op = await operador(dono);
    expect((await chamar(amb, 'POST', `/pagamentos/cobrancas/${corpo.pagamentoId}/estornar`, { token: op.token })).status).toBe(403);
  });

  it('provedor não habilitado neste servidor responde 404 e cartão com conector responde 400', async () => {
    const dono = await contaEmTeste(amb, 'pro');
    await conectar(dono);
    const base = { vendaId: gerarId(), pagamentoId: gerarId(), valorCentavos: 700 };
    expect((await chamar(amb, 'POST', '/pagamentos/cobrancas', { token: dono.token, corpo: { ...base, provedor: 'picpay', meio: 'pix' } })).status).toBe(404);
    expect((await chamar(amb, 'POST', '/pagamentos/cobrancas', { token: dono.token, corpo: { ...base, provedor: 'asaas', meio: 'cartao_credito' } })).status).toBe(400);
  });

  it('a lista do dono inclui a cobrança do conector sem QR', async () => {
    const dono = await contaEmTeste(amb, 'pro');
    await conectar(dono);
    const { corpo } = await cobrar(dono);
    const lista = await chamar<CobrancaPix[]>(amb, 'GET', '/pagamentos/cobrancas', { token: dono.token });
    expect(lista.status).toBe(200);
    expect(lista.corpo).toEqual([expect.objectContaining({ id: corpo.pagamentoId, provedor: 'asaas', pix: null })]);
  });
});

describe('webhook', () => {
  it('aviso autêntico reconsulta o provedor e confirma; o corpo "pago" sozinho não confirma', async () => {
    const dono = await contaEmTeste(amb, 'pro');
    await conectar(dono);
    const segredo = sim.ultimoSegredo;
    const { corpo } = await cobrar(dono);
    avancarMs(3000);
    // O corpo afirma PAGA, mas o provedor ainda diz pendente.
    expect((await webhook(dono, corpo.pagamentoId, segredo)).statusCode).toBe(200);
    expect((await linhaCobranca(corpo.pagamentoId)).estado).toBe('aguardando');
    sim.pagar(corpo.pagamentoId);
    avancarMs(3000);
    const res = await webhook(dono, corpo.pagamentoId, segredo);
    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({ recebido: true, resultado: 'consultado' });
    expect((await linhaCobranca(corpo.pagamentoId)).estado).toBe('paga');
  });

  it('assinatura inválida ou ausente → 401 sem alterar nada; provedor ou conexão desconhecidos → 404', async () => {
    const dono = await contaEmTeste(amb, 'pro');
    await conectar(dono);
    const segredo = sim.ultimoSegredo;
    const { corpo } = await cobrar(dono);
    sim.pagar(corpo.pagamentoId);
    avancarMs(3000);
    const consultas = sim.chamadasDe('consultar');
    expect((await webhook(dono, corpo.pagamentoId, 'segredo-errado-0000000000000000000000')).statusCode).toBe(401);
    expect((await webhook(dono, corpo.pagamentoId, null)).statusCode).toBe(401);
    expect(sim.chamadasDe('consultar')).toBe(consultas);
    expect((await linhaCobranca(corpo.pagamentoId)).estado).toBe('aguardando');
    expect((await webhook(dono, corpo.pagamentoId, segredo, 'efi')).statusCode).toBe(404);
    expect((await webhook(dono, corpo.pagamentoId, segredo, 'picpay')).statusCode).toBe(404);
    expect((await webhook(dono, corpo.pagamentoId, segredo, 'asaas', 'x'.repeat(43))).statusCode).toBe(404);
  });
});

describe('integração com o legado e o sync', () => {
  it('a conciliação legada do Mercado Pago ignora linhas de conector', async () => {
    const dono = await contaEmTeste(amb, 'pro');
    await conectar(dono);
    const { corpo } = await cobrar(dono);
    sim.pagar(corpo.pagamentoId);
    avancarMs(120_000);
    const consultas = sim.chamadasDe('consultar');
    await conciliarCobrancasPix(ambientePix({ db: amb.db, relogio: amb.relogio, pagamentos: config }));
    expect(sim.chamadasDe('consultar')).toBe(consultas);
    expect((await linhaCobranca(corpo.pagamentoId)).estado).toBe('aguardando');
  });

  it('o sync aceita o Pix de conector pago e rejeita o não pago', async () => {
    const dono = await contaEmTeste(amb, 'pro');
    await conectar(dono);
    const { corpo } = await cobrar(dono);
    expect((await enviar(amb, dono, [vendaPix(dono, corpo.pagamentoId, { id: corpo.vendaId })])).corpo.rejeitadas[0].motivo).toBe('pagamento_nao_confirmado');
    sim.pagar(corpo.pagamentoId);
    expect((await consultar(dono, corpo.pagamentoId)).corpo.estado).toBe('paga');
    const m = vendaPix(dono, corpo.pagamentoId, { id: corpo.vendaId });
    expect((await enviar(amb, dono, [m])).corpo.aceitas).toEqual([m.id]);
    // Sem cobrança nenhuma, ou cobrança já usada em outra venda.
    expect((await enviar(amb, dono, [vendaPix(dono, gerarId())])).corpo.rejeitadas[0].motivo).toBe('pagamento_indisponivel');
    expect((await enviar(amb, dono, [vendaPix(dono, corpo.pagamentoId)])).corpo.rejeitadas).toHaveLength(1);
  });
});

describe('catálogo', () => {
  it('monta pelas fábricas e falha na partida com nome desconhecido', () => {
    const s = new ConectorPixSimulado('picpay');
    expect(montarConectoresPix([], {})).toEqual([]);
    expect(montarConectoresPix(['picpay'], { picpay: () => s })).toEqual([s]);
    expect(() => montarConectoresPix(['inexistente'], { picpay: () => s })).toThrow(/inexistente/);
    expect(() => montarConectoresPix(['toString'], {})).toThrow(/toString/);
  });
});
