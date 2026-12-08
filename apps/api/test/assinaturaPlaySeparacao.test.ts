import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { adicionarDias, gerarId, MockBillingProvider, RelogioFalso } from '@pdv/shared';
import type { FastifyInstance } from 'fastify';
import type { Conexao } from '../src/db/conexao';
import * as schema from '../src/db/schema';
import {
  ErroGooglePlay,
  type CompraAssinaturaPlay,
  type VerificadorGooglePlay,
} from '../src/pagamentos/googlePlayBilling';
import { criarApp } from '../src/servidor';
import { processarCobrancas } from '../src/servicos/cobranca';
import { abrirBanco, INICIO, NUMEROS, tokenDoCartao } from './ajuda';
import { emissaoTeste } from './emailFixture';

const PACOTE = 'br.com.pdv.mobile';
const WEBHOOK = '/webhooks/pdv-google-play?token=segredo-rtdn-play';

class VerificadorSimulado implements VerificadorGooglePlay {
  compras = new Map<string, CompraAssinaturaPlay>();
  confirmacoes: string[] = [];
  async consultarAssinatura(packageName: string, purchaseToken: string): Promise<CompraAssinaturaPlay> {
    const c = this.compras.get(`${packageName}:${purchaseToken}`);
    if (!c) throw new ErroGooglePlay('token_invalido', 404);
    return c;
  }
  async confirmarAssinatura(packageName: string, _productId: string, purchaseToken: string): Promise<void> {
    this.confirmacoes.push(purchaseToken);
    const c = this.compras.get(`${packageName}:${purchaseToken}`);
    if (c) this.compras.set(`${packageName}:${purchaseToken}`, { ...c, acknowledgementState: 'ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED' });
  }
}

let banco: Conexao;
let app: FastifyInstance;
let relogio: RelogioFalso;
let billing: MockBillingProvider;
let verificador: VerificadorSimulado;

beforeAll(async () => { banco = await abrirBanco(); });
afterAll(async () => { await banco.fechar(); });
beforeEach(async () => {
  await banco.db.execute('truncate table contas cascade');
  relogio = new RelogioFalso(INICIO);
  billing = new MockBillingProvider();
  verificador = new VerificadorSimulado();
  // Gateway mock (homologação/dev): o servidor não é "google_play", mas a conta pode ser.
  app = await criarApp({
    db: banco.db,
    relogio,
    billing,
    billingProvider: 'mock',
    cobrancaDesativada: false,
    googlePlay: { verificador, packageName: PACOTE, skuProMensal: 'prisma_pro_mensal', webhookToken: 'segredo-rtdn-play' },
    ...(process.env.NODE_ENV === 'production' ? { emissaoCodigo: emissaoTeste } : {}),
    fontesEan: [],
  });
});
afterEach(async () => { await app.close(); });

async function injetar(metodo: 'GET' | 'POST' | 'PUT', url: string, opts: { token?: string; corpo?: unknown } = {}) {
  const res = await app.inject({
    method: metodo,
    url,
    headers: opts.token ? { authorization: `Bearer ${opts.token}` } : {},
    ...(opts.corpo === undefined ? {} : { payload: opts.corpo as object }),
  });
  return { status: res.statusCode, corpo: (res.body ? res.json() : undefined) as any };
}

let seq = 0;
async function criarContaLocal() {
  seq += 1;
  const r = await injetar('POST', '/contas', {
    corpo: {
      email: `sep${seq}@exemplo.com.br`,
      nomeResponsavel: 'Carlos Lojista',
      nomeLoja: `Loja Sep ${seq}`,
      documento: String(30_000_000_000 + seq),
      aparelhoId: gerarId(),
      aparelhoNome: 'Android',
    },
  });
  expect(r.status).toBe(201);
  return r.corpo as { token: string };
}

function compra(estado: CompraAssinaturaPlay['subscriptionState'], dias: number, extra: Partial<CompraAssinaturaPlay> = {}): CompraAssinaturaPlay {
  return {
    subscriptionState: estado,
    acknowledgementState: 'ACKNOWLEDGEMENT_STATE_PENDING',
    startTime: INICIO,
    expiryTime: adicionarDias(INICIO, dias),
    autoRenewing: true,
    orderId: 'GPA.9000',
    productId: 'prisma_pro_mensal',
    emTesteGratis: false,
    basePlanId: null,
    offerId: null,
    contaExterna: null,
    linkedPurchaseToken: null,
    ...extra,
  };
}

async function confirmarPlay(token: string, purchaseToken: string, c: CompraAssinaturaPlay) {
  verificador.compras.set(`${PACOTE}:${purchaseToken}`, c);
  return injetar('POST', '/assinatura/google-play/confirmar', {
    token,
    corpo: { purchaseToken, productId: 'prisma_pro_mensal', packageName: PACOTE },
  });
}

function rtdn(purchaseToken: string, eventTimeMillis: number, notificationType: number) {
  return injetar('POST', WEBHOOK, {
    corpo: {
      message: {
        data: Buffer.from(JSON.stringify({
          packageName: PACOTE,
          eventTimeMillis,
          subscriptionNotification: { version: '1.0', purchaseToken, notificationType },
        }), 'utf8').toString('base64'),
      },
    },
  });
}

const rodarJob = () => processarCobrancas(banco.db, billing, relogio, () => undefined);
const cobrancasNoGateway = () => billing.transacoes.filter((t) => t.tipo === 'cobranca');
const linhaAssinatura = async () => (await banco.db.select().from(schema.assinaturas))[0]!;

describe('job de cobrança com assinatura da Google Play', () => {
  it('ativa vencida (antes da RTDN de renovação) não gera fatura nem cobra no gateway', async () => {
    const conta = await criarContaLocal();
    expect((await confirmarPlay(conta.token, 'token-play-job-1', compra('SUBSCRIPTION_STATE_ACTIVE', 7))).corpo.assinatura.status).toBe('ativa');
    relogio.avancarDias(8);
    const resumo = await rodarJob();
    expect(resumo).toMatchObject({ cobrancas: 0, aprovadas: 0, recusadas: 0, lembretes: 0, erros: 0, gerenciadasPelaPlay: 1 });
    expect(await banco.db.select().from(schema.faturas)).toEqual([]);
    expect(cobrancasNoGateway()).toHaveLength(0);
    expect((await linhaAssinatura()).status).toBe('ativa');
  });

  it('em_teste com teste encerrado não cobra nem avisa "cobraremos"', async () => {
    const conta = await criarContaLocal();
    const r = await confirmarPlay(conta.token, 'token-play-job-2', compra('SUBSCRIPTION_STATE_ACTIVE', 7, { emTesteGratis: true }));
    expect(r.corpo.assinatura.status).toBe('em_teste');
    relogio.avancarDias(6);
    expect(await rodarJob()).toMatchObject({ lembretes: 0, cobrancas: 0 });
    relogio.avancarDias(2);
    expect(await rodarJob()).toMatchObject({ lembretes: 0, cobrancas: 0, gerenciadasPelaPlay: 1 });
    expect(await banco.db.select().from(schema.faturas)).toEqual([]);
    expect(cobrancasNoGateway()).toHaveLength(0);
    expect((await linhaAssinatura()).status).toBe('em_teste');
  });

  it('inadimplente além da carência continua virando suspensa', async () => {
    const conta = await criarContaLocal();
    await confirmarPlay(conta.token, 'token-play-job-3', compra('SUBSCRIPTION_STATE_ACTIVE', 7));
    verificador.compras.set(`${PACOTE}:token-play-job-3`, compra('SUBSCRIPTION_STATE_IN_GRACE_PERIOD', 10, { acknowledgementState: 'ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED' }));
    expect((await rtdn('token-play-job-3', 1000, 6)).corpo.estado).toBe('inadimplente');
    relogio.avancarDias(8);
    expect(await rodarJob()).toMatchObject({ suspensas: 1, cobrancas: 0, erros: 0 });
    expect((await linhaAssinatura()).status).toBe('suspensa');
    expect(cobrancasNoGateway()).toHaveLength(0);
  });

  it('assinatura por cartão continua sendo cobrada', async () => {
    const conta = await criarContaLocal();
    const r = await injetar('POST', '/assinatura', { token: conta.token, corpo: { planoId: 'pro', tokenCartao: tokenDoCartao(NUMEROS.aprova) } });
    expect(r.status).toBe(201);
    relogio.avancarDias(7);
    expect(await rodarJob()).toMatchObject({ cobrancas: 1, aprovadas: 1, gerenciadasPelaPlay: 0 });
    expect(cobrancasNoGateway()).toHaveLength(1);
  });
});

describe('rotas de cartão com assinatura da Google Play (gateway mock)', () => {
  it('trocar-plano, cartão, cancelar e reativar respondem 409 e não geram fatura', async () => {
    const conta = await criarContaLocal();
    await confirmarPlay(conta.token, 'token-play-rota-1', compra('SUBSCRIPTION_STATE_ACTIVE', 7));
    const tokenCartao = tokenDoCartao(NUMEROS.aprova);
    const chamadas: Array<['POST' | 'PUT', string, unknown?]> = [
      ['POST', '/assinatura/trocar-plano', { planoId: 'negocio' }],
      ['PUT', '/assinatura/cartao', { tokenCartao }],
      ['POST', '/assinatura/cancelar'],
      ['POST', '/assinatura/reativar', { planoId: 'pro' }],
      ['POST', '/assinatura', { planoId: 'pro', tokenCartao }],
    ];
    for (const [metodo, url, corpo] of chamadas) {
      const res = await injetar(metodo, url, { token: conta.token, ...(corpo ? { corpo } : {}) });
      expect(res.status, `${metodo} ${url}`).toBe(409);
      expect(res.corpo.erro).toBe('gerenciado_pela_google_play');
    }
    expect(await banco.db.select().from(schema.faturas)).toEqual([]);
    expect(cobrancasNoGateway()).toHaveLength(0);
    expect((await linhaAssinatura()).status).toBe('ativa');
  });

  it('POST /assinatura por cartão é permitido depois que a assinatura Play terminou', async () => {
    const conta = await criarContaLocal();
    await confirmarPlay(conta.token, 'token-play-rota-2', compra('SUBSCRIPTION_STATE_ACTIVE', 7));
    verificador.compras.set(`${PACOTE}:token-play-rota-2`, compra('SUBSCRIPTION_STATE_EXPIRED', 0, { acknowledgementState: 'ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED', autoRenewing: false }));
    expect((await rtdn('token-play-rota-2', 1000, 13)).corpo.estado).toBe('cancelada');

    const r = await injetar('POST', '/assinatura', { token: conta.token, corpo: { planoId: 'pro', tokenCartao: tokenDoCartao(NUMEROS.aprova) } });
    expect(r.status).toBe(201);
    expect(r.corpo.assinatura.status).toBe('em_teste');
    expect((await linhaAssinatura()).clienteRef).not.toMatch(/^play:/);
  });
});

describe('plano Free e RTDN de token antigo', () => {
  it('Free é bloqueado com Play ativa e permitido após EXPIRED, limpando o clienteRef; RTDN antiga não altera o Free', async () => {
    const conta = await criarContaLocal();
    await confirmarPlay(conta.token, 'token-play-free-1', compra('SUBSCRIPTION_STATE_ACTIVE', 7));
    const bloqueado = await injetar('POST', '/assinatura/gratuito', { token: conta.token });
    expect(bloqueado.status).toBe(409);
    expect(bloqueado.corpo.erro).toBe('gerenciado_pela_google_play');
    expect((await linhaAssinatura()).planoId).toBe('pro');

    verificador.compras.set(`${PACOTE}:token-play-free-1`, compra('SUBSCRIPTION_STATE_EXPIRED', 0, { acknowledgementState: 'ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED', autoRenewing: false }));
    expect((await rtdn('token-play-free-1', 1000, 13)).corpo.estado).toBe('cancelada');

    const free = await injetar('POST', '/assinatura/gratuito', { token: conta.token });
    expect(free.status).toBe(200);
    expect(free.corpo.assinatura).toMatchObject({ planoId: 'free', status: 'ativa' });
    expect((await linhaAssinatura()).clienteRef).toBeNull();

    // A Play "renova" o token antigo depois: o Free não muda.
    verificador.compras.set(`${PACOTE}:token-play-free-1`, compra('SUBSCRIPTION_STATE_ACTIVE', 37, { acknowledgementState: 'ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED' }));
    const tardia = await rtdn('token-play-free-1', 2000, 2);
    expect(tardia.corpo).toMatchObject({ processado: false, motivo: 'assinatura_substituida' });
    const ass = await injetar('GET', '/assinatura', { token: conta.token });
    expect(ass.corpo.assinatura).toMatchObject({ planoId: 'free', status: 'ativa' });
    const [play] = await banco.db.select().from(schema.assinaturasPlay);
    expect(play?.estadoPlay).toBe('SUBSCRIPTION_STATE_ACTIVE');
  });

  it('RTDN de token antigo após nova compra Play com outro token não muda a assinatura atual', async () => {
    const conta = await criarContaLocal();
    await confirmarPlay(conta.token, 'token-play-velho', compra('SUBSCRIPTION_STATE_ACTIVE', 7));
    const nova = await confirmarPlay(conta.token, 'token-play-novo', compra('SUBSCRIPTION_STATE_ACTIVE', 30, { orderId: 'GPA.9001' }));
    expect(nova.status).toBe(200);
    const antes = await linhaAssinatura();

    verificador.compras.set(`${PACOTE}:token-play-velho`, compra('SUBSCRIPTION_STATE_EXPIRED', 0, { acknowledgementState: 'ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED', autoRenewing: false }));
    const r = await rtdn('token-play-velho', 1000, 13);
    expect(r.corpo).toMatchObject({ processado: false, motivo: 'assinatura_substituida' });
    const depois = await linhaAssinatura();
    expect(depois.status).toBe('ativa');
    expect(depois.periodoAtualFim).toEqual(antes.periodoAtualFim);
    expect(depois.clienteRef).toBe(antes.clienteRef);
    const eventos = await banco.db.select().from(schema.eventosCobranca);
    expect(eventos.some((e) => e.tipo === 'play_rtdn_ignorada')).toBe(true);
  });
});

describe('compra Play com assinatura por cartão em vigor', () => {
  it('409 assinatura_cartao_ativa, sem acknowledge e sem linha em assinaturas_play', async () => {
    const conta = await criarContaLocal();
    const r = await injetar('POST', '/assinatura', { token: conta.token, corpo: { planoId: 'pro', tokenCartao: tokenDoCartao(NUMEROS.aprova) } });
    expect(r.status).toBe(201);

    const res = await confirmarPlay(conta.token, 'token-play-cartao-1', compra('SUBSCRIPTION_STATE_ACTIVE', 30));
    expect(res.status).toBe(409);
    expect(res.corpo.erro).toBe('assinatura_cartao_ativa');
    expect(verificador.confirmacoes).toHaveLength(0);
    expect(await banco.db.select().from(schema.assinaturasPlay)).toEqual([]);
    expect((await linhaAssinatura()).clienteRef).not.toMatch(/^play:/);
  });
});
