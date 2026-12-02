import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { randomBytes } from 'node:crypto';
import { asc, eq } from 'drizzle-orm';
import { gerarId, type CobrancaPix, type Sessao } from '@pdv/shared';
import type { Conexao } from '../src/db/conexao';
import * as schema from '../src/db/schema';
import type { ConfigPagamentos } from '../src/deps';
import { criarCifradorPagamentos } from '../src/pagamentos/cifrador';
import { ErroProvedorMp, lerPedido } from '../src/pagamentos/mercadoPago';
import { ambientePix, aplicarPedido, conciliarCobrancasPix } from '../src/servicos/cobrancasPix';
import { abrirBanco, chamar, contaEmTeste, criarAmbiente, NUMEROS, type Ambiente } from './ajuda';
import { ProvedorMercadoPagoSimulado } from './provedorMercadoPagoSimulado';

const TOKEN = 'TESTE-SIMULADO-TOKEN-LOJA-A-0001';
const CHAVE = randomBytes(32).toString('base64');

type Conta = Awaited<ReturnType<typeof contaEmTeste>>;

let banco: Conexao;
let amb: Ambiente;
let sim: ProvedorMercadoPagoSimulado;
let config: ConfigPagamentos;

beforeAll(async () => { banco = await abrirBanco(); });
afterAll(async () => { await banco.fechar(); });
beforeEach(async () => {
  sim = new ProvedorMercadoPagoSimulado();
  sim.tokensValidos.add(TOKEN);
  config = { cifrador: criarCifradorPagamentos(CHAVE), mercadoPago: sim, pagadorEmail: 'pagador@exemplo.com.br' };
  amb = await criarAmbiente(banco, undefined, [], undefined, { pagamentos: config });
});
afterEach(async () => { await amb.fechar(); });

const pix = () => ambientePix({ db: amb.db, relogio: amb.relogio, pagamentos: config });
const linha = async (id: string) => (await amb.db.select().from(schema.cobrancasPagamento).where(eq(schema.cobrancasPagamento.id, id)))[0]!;
const eventos = async (id: string) => (await amb.db.select().from(schema.eventosCobrancaPagamento).where(eq(schema.eventosCobrancaPagamento.cobrancaId, id)).orderBy(asc(schema.eventosCobrancaPagamento.criadoEm))).map((e) => e.tipo);
const estornos = () => sim.chamadas.filter((c) => c.operacao === 'estornar');
const estornar = (conta: { token: string }, id: string, corpo: Record<string, unknown> = {}) =>
  chamar<{ status: string; cobranca: CobrancaPix; erro?: string }>(amb, 'POST', `/pagamentos/cobrancas/${id}/estornar`, { token: conta.token, corpo });

async function contaComCobrancaPaga(valorCentavos = 1000) {
  const dono = await contaEmTeste(amb);
  const c = await chamar(amb, 'PUT', '/pagamentos/mercadopago/conexao', { token: dono.token, corpo: { accessToken: TOKEN } });
  expect([200, 201]).toContain(c.status);
  const r = await chamar<CobrancaPix>(amb, 'POST', '/pagamentos/cobrancas', { token: dono.token, corpo: { vendaId: gerarId(), pagamentoId: gerarId(), valorCentavos } });
  expect(r.status).toBe(201);
  const id = r.corpo.id;
  const order = [...sim.orders.keys()].at(-1)!;
  sim.aprovar(order);
  amb.relogio.definir(new Date(amb.relogio.agora().getTime() + 5000));
  expect((await chamar<CobrancaPix>(amb, 'GET', `/pagamentos/cobrancas/${id}`, { token: dono.token })).corpo.estado).toBe('paga');
  return { dono, id, order };
}

async function operadora(dono: Conta): Promise<Sessao> {
  const email = 'operadora@exemplo.com.br';
  const convite = await chamar(amb, 'POST', '/equipe/convites', { token: dono.token, corpo: { email, nome: 'Operadora', papel: 'operador' } });
  const codigo = (await chamar(amb, 'POST', '/auth/codigo', { corpo: { email } })).corpo.codigo;
  const login = await chamar<Sessao>(amb, 'POST', '/auth/login', { corpo: { email, codigo, aparelhoId: gerarId(), aparelhoNome: 'Celular', operadorId: convite.corpo.operadorId, aceitarConvite: true } });
  return login.corpo;
}

describe('estorno real do Mercado Pago', () => {
  it('estorno total: estornada e idempotente na repetição', async () => {
    const { dono, id, order } = await contaComCobrancaPaga();
    const r = await estornar(dono, id);
    expect(r.status, JSON.stringify(r.corpo)).toBe(200);
    expect(r.corpo.status).toBe('concluido');
    expect(r.corpo.cobranca.estado).toBe('estornada');
    expect(sim.orders.get(order)!.corpo.status).toBe('refunded');
    expect(await eventos(id)).toEqual(expect.arrayContaining(['estorno_solicitado', 'estorno']));
    const de = await estornar(dono, id);
    expect(de.status).toBe(200);
    expect(de.corpo.cobranca.estado).toBe('estornada');
    expect(estornos()).toHaveLength(1);
    expect((await linha(id)).proximaConsultaEm).toBeNull();
  });

  it('estorno parcial: segue paga com alerta; repetir o mesmo valor reaproveita a chave; o restante vira total', async () => {
    const { dono, id, order } = await contaComCobrancaPaga(1000);
    const p = await estornar(dono, id, { valorCentavos: 300 });
    expect(p.status, JSON.stringify(p.corpo)).toBe(200);
    expect(p.corpo.status).toBe('parcial');
    expect(p.corpo.cobranca.estado).toBe('paga');
    expect(p.corpo.cobranca.alerta).toBe('processed/partially_refunded');
    expect((await estornar(dono, id, { valorCentavos: 300 })).status).toBe(200);
    expect(sim.orders.get(order)!.estornadoCentavos).toBe(300);
    expect(new Set(estornos().map((c) => c.chave)).size).toBe(1);
    const t = await estornar(dono, id, { valorCentavos: 700 });
    expect(t.corpo.cobranca.estado).toBe('estornada');
    expect(sim.orders.get(order)!.estornadoCentavos).toBe(1000);
  });

  it('valor acima do pago: 400 sem chamar o provedor', async () => {
    const { dono, id } = await contaComCobrancaPaga(1000);
    const r = await estornar(dono, id, { valorCentavos: 1001 });
    expect(r.status).toBe(400);
    expect(r.corpo.erro).toBe('valor_invalido');
    expect(estornos()).toHaveLength(0);
  });

  it('cobrança não paga: 409 cobranca_nao_paga', async () => {
    const dono = await contaEmTeste(amb);
    await chamar(amb, 'PUT', '/pagamentos/mercadopago/conexao', { token: dono.token, corpo: { accessToken: TOKEN } });
    const r = await chamar<CobrancaPix>(amb, 'POST', '/pagamentos/cobrancas', { token: dono.token, corpo: { vendaId: gerarId(), pagamentoId: gerarId(), valorCentavos: 500 } });
    const e = await estornar(dono, r.corpo.id);
    expect(e.status).toBe(409);
    expect(e.corpo.erro).toBe('cobranca_nao_paga');
    expect(estornos()).toHaveLength(0);
  });

  it('falha do provedor: 502 com estado inalterado; recusa: 409 estorno_recusado; depois a repetição funciona', async () => {
    const { dono, id } = await contaComCobrancaPaga();
    sim.falharProxima('estornar', new ErroProvedorMp('indisponivel', 503));
    const f = await estornar(dono, id);
    expect(f.status).toBe(502);
    expect(f.corpo.erro).toBe('provedor_indisponivel');
    expect((await linha(id)).estado).toBe('paga');
    expect(await eventos(id)).toContain('falha_estorno');
    sim.falharProxima('estornar', new ErroProvedorMp('rejeitado', 400, 'order_not_refundable'));
    const r = await estornar(dono, id);
    expect(r.status).toBe(409);
    expect(r.corpo.erro).toBe('estorno_recusado');
    expect((await linha(id)).estado).toBe('paga');
    expect((await estornar(dono, id)).corpo.cobranca.estado).toBe('estornada');
  });

  it('operador comum: 403; cobrança de outra loja: 404', async () => {
    const { dono, id } = await contaComCobrancaPaga();
    const op = await operadora(dono);
    expect((await estornar(op, id)).status).toBe(403);
    const outra = await contaEmTeste(amb, 'negocio', NUMEROS.outroAprova);
    expect((await estornar(outra, id)).status).toBe(404);
    expect(estornos()).toHaveLength(0);
  });

  it('estorno total visto no provedor (feito no painel) vira o estado final estornada', async () => {
    const { dono, id, order } = await contaComCobrancaPaga();
    sim.definir(order, 'refunded', 'refunded');
    const depois = await aplicarPedido(pix(), await linha(id), lerPedido(structuredClone(sim.orders.get(order)!.corpo)), 'conciliacao');
    expect(depois.estado).toBe('estornada');
    expect(depois.alerta).toBe('refunded/refunded');
    expect(depois.valorPagoCentavos).toBe(1000);
    expect(await eventos(id)).toContain('transicao');
    expect((await estornar(dono, id)).corpo.status).toBe('concluido');
    expect(estornos()).toHaveLength(0);
  });

  it('a conciliação confere cobrança paga com consulta agendada e registra estorno parcial como alerta', async () => {
    const { id, order } = await contaComCobrancaPaga();
    sim.definir(order, 'processed', 'partially_refunded');
    await amb.db.update(schema.cobrancasPagamento).set({ proximaConsultaEm: new Date(amb.relogio.agora().getTime() - 1000) }).where(eq(schema.cobrancasPagamento.id, id));
    const resumo = await conciliarCobrancasPix(pix());
    expect(resumo.consultadas).toBe(1);
    const c = await linha(id);
    expect(c.estado).toBe('paga');
    expect(c.alerta).toBe('processed/partially_refunded');
    expect(c.proximaConsultaEm).toBeNull();
  });

  it('InfinitePay: 409 estorno_indisponivel_infinitepay', async () => {
    const { dono, id } = await contaComCobrancaPaga();
    await amb.db.update(schema.cobrancasPagamento).set({ provedor: 'infinitepay' }).where(eq(schema.cobrancasPagamento.id, id));
    const r = await estornar(dono, id);
    expect(r.status).toBe(409);
    expect(r.corpo.erro).toBe('estorno_indisponivel_infinitepay');
    expect(estornos()).toHaveLength(0);
  });
});
