import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { adicionarDias, gerarId, MockBillingProvider, RelogioFalso } from '@pdv/shared';
import { eq } from 'drizzle-orm';
import type { FastifyInstance } from 'fastify';
import type { Conexao } from '../src/db/conexao';
import * as schema from '../src/db/schema';
import {
  ErroGooglePlay,
  lerRespostaSubscriptionsV2,
  type CompraAssinaturaPlay,
  type VerificadorGooglePlay,
} from '../src/pagamentos/googlePlayBilling';
import { criarApp } from '../src/servidor';
import { hashPurchaseToken } from '../src/servicos/assinaturaPlay';
import { abrirBanco, INICIO } from './ajuda';
import { emissaoTeste } from './emailFixture';

const PACOTE = 'br.com.pdv.mobile';
const WEBHOOK = '/webhooks/pdv-google-play?token=segredo-rtdn-play';

class VerificadorSimulado implements VerificadorGooglePlay {
  compras = new Map<string, CompraAssinaturaPlay>();
  confirmacoes: string[] = [];
  indisponivel = false;
  async consultarAssinatura(packageName: string, purchaseToken: string): Promise<CompraAssinaturaPlay> {
    if (this.indisponivel) throw new ErroGooglePlay('indisponivel', 503);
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
let verificador: VerificadorSimulado;

beforeAll(async () => { banco = await abrirBanco(); });
afterAll(async () => { await banco.fechar(); });
beforeEach(async () => {
  await banco.db.execute('truncate table contas cascade');
  verificador = new VerificadorSimulado();
  app = await criarApp({
    db: banco.db,
    relogio: new RelogioFalso(INICIO),
    billing: new MockBillingProvider(),
    billingProvider: 'mock',
    cobrancaDesativada: false,
    googlePlay: { verificador, packageName: PACOTE, skuProMensal: 'prisma_pro_mensal', webhookToken: 'segredo-rtdn-play' },
    ...(process.env.NODE_ENV === 'production' ? { emissaoCodigo: emissaoTeste } : {}),
    fontesEan: [],
  });
});
afterEach(async () => { await app.close(); });

async function injetar(metodo: 'GET' | 'POST', url: string, opts: { token?: string; corpo?: unknown } = {}) {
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
  const email = `vinc${seq}@exemplo.com.br`;
  const r = await injetar('POST', '/contas', {
    corpo: {
      email,
      nomeResponsavel: 'Carlos Lojista',
      nomeLoja: `Loja Vinc ${seq}`,
      documento: String(50_000_000_000 + seq),
      aparelhoId: gerarId(),
      aparelhoNome: 'Android',
    },
  });
  expect(r.status).toBe(201);
  const [conta] = await banco.db.select().from(schema.contas).where(eq(schema.contas.email, email));
  return { token: (r.corpo as { token: string }).token, id: conta!.id };
}

function compra(extra: Partial<CompraAssinaturaPlay> = {}): CompraAssinaturaPlay {
  return {
    subscriptionState: 'SUBSCRIPTION_STATE_ACTIVE',
    acknowledgementState: 'ACKNOWLEDGEMENT_STATE_PENDING',
    startTime: INICIO,
    expiryTime: adicionarDias(INICIO, 30),
    autoRenewing: true,
    orderId: 'GPA.7000',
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

function rtdn(purchaseToken: string, eventTimeMillis: number, notificationType = 4) {
  return injetar('POST', WEBHOOK, {
    corpo: {
      message: {
        data: Buffer.from(JSON.stringify({
          packageName: PACOTE,
          eventTimeMillis,
          subscriptionNotification: { version: '1.0', purchaseToken, notificationType, subscriptionId: 'prisma_pro_mensal' },
        }), 'utf8').toString('base64'),
      },
    },
  });
}

const linhasPlay = () => banco.db.select().from(schema.assinaturasPlay);

describe('leitura de externalAccountIdentifiers e linkedPurchaseToken', () => {
  const base = {
    subscriptionState: 'SUBSCRIPTION_STATE_ACTIVE',
    lineItems: [{ productId: 'prisma_pro_mensal', expiryTime: '2026-04-17T12:00:00.000Z' }],
  };

  it('lê os dois campos quando presentes', () => {
    const c = lerRespostaSubscriptionsV2({
      ...base,
      externalAccountIdentifiers: { obfuscatedExternalAccountId: 'conta-123' },
      linkedPurchaseToken: 'token-anterior',
    });
    expect(c.contaExterna).toBe('conta-123');
    expect(c.linkedPurchaseToken).toBe('token-anterior');
  });

  it('devolve null quando ausentes ou vazios', () => {
    const sem = lerRespostaSubscriptionsV2(base);
    expect(sem.contaExterna).toBeNull();
    expect(sem.linkedPurchaseToken).toBeNull();
    const vazios = lerRespostaSubscriptionsV2({
      ...base,
      externalAccountIdentifiers: { obfuscatedExternalAccountId: '' },
      linkedPurchaseToken: '',
    });
    expect(vazios.contaExterna).toBeNull();
    expect(vazios.linkedPurchaseToken).toBeNull();
  });
});

describe('confirmação com identificador de conta da compra', () => {
  it('contaExterna igual à conta da sessão confirma', async () => {
    const conta = await criarContaLocal();
    const r = await confirmarPlay(conta.token, 'tok-vinc-1', compra({ contaExterna: conta.id }));
    expect(r.status).toBe(200);
    expect(r.corpo.assinatura.status).toBe('ativa');
    expect(await linhasPlay()).toHaveLength(1);
  });

  it('contaExterna de outra conta: 409 compra_de_outra_conta, sem acknowledge e sem linha', async () => {
    const dona = await criarContaLocal();
    const outra = await criarContaLocal();
    const r = await confirmarPlay(outra.token, 'tok-vinc-2', compra({ contaExterna: dona.id }));
    expect(r.status).toBe(409);
    expect(r.corpo.erro).toBe('compra_de_outra_conta');
    expect(verificador.confirmacoes).toHaveLength(0);
    expect(await linhasPlay()).toEqual([]);
  });

  it('contaExterna ausente mantém a regra atual (compatibilidade)', async () => {
    const conta = await criarContaLocal();
    const r = await confirmarPlay(conta.token, 'tok-vinc-3', compra());
    expect(r.status).toBe(200);
    expect(await linhasPlay()).toHaveLength(1);
  });

  it('linkedPurchaseToken vinculado a outra conta: 409 token_em_outra_conta, sem acknowledge', async () => {
    const dona = await criarContaLocal();
    const outra = await criarContaLocal();
    expect((await confirmarPlay(dona.token, 'token-anterior-conta-1', compra())).status).toBe(200);
    verificador.confirmacoes.length = 0;

    const r = await confirmarPlay(outra.token, 'tok-novo-1', compra({ linkedPurchaseToken: 'token-anterior-conta-1', orderId: 'GPA.7001' }));
    expect(r.status).toBe(409);
    expect(r.corpo.erro).toBe('token_em_outra_conta');
    expect(verificador.confirmacoes).toHaveLength(0);
    expect(await linhasPlay()).toHaveLength(1);
  });

  it('linkedPurchaseToken da mesma conta confirma e a nova linha fica vigente', async () => {
    const conta = await criarContaLocal();
    expect((await confirmarPlay(conta.token, 'token-anterior-conta-2', compra())).status).toBe(200);
    const r = await confirmarPlay(conta.token, 'tok-novo-2', compra({ linkedPurchaseToken: 'token-anterior-conta-2', orderId: 'GPA.7002', expiryTime: adicionarDias(INICIO, 60) }));
    expect(r.status).toBe(200);
    expect(await linhasPlay()).toHaveLength(2);
    const [ass] = await banco.db.select().from(schema.assinaturas);
    expect(ass?.clienteRef).toBe(`play:${hashPurchaseToken('tok-novo-2').slice(0, 16)}`);
  });
});

describe('vínculo automático pela RTDN', () => {
  it('token desconhecido com contaExterna válida vincula, confirma e registra evento distinguível; repetir não duplica', async () => {
    const conta = await criarContaLocal();
    verificador.compras.set(`${PACOTE}:tok-rtdn-1`, compra({ contaExterna: conta.id }));

    const r = await rtdn('tok-rtdn-1', 1000);
    expect(r.status).toBe(200);
    expect(r.corpo).toMatchObject({ recebido: true, processado: true, estado: 'ativa' });
    expect(verificador.confirmacoes).toEqual(['tok-rtdn-1']);
    const linhas = await linhasPlay();
    expect(linhas).toHaveLength(1);
    expect(linhas[0]?.contaId).toBe(conta.id);
    expect(linhas[0]?.acknowledgedEm).not.toBeNull();
    const [ass] = await banco.db.select().from(schema.assinaturas);
    expect(ass).toMatchObject({ contaId: conta.id, status: 'ativa' });

    const eventos = await banco.db.select().from(schema.eventosCobranca);
    const vinculo = eventos.filter((e) => e.tipo === 'play_vinculada_por_rtdn');
    expect(vinculo).toHaveLength(1);
    expect(vinculo[0]?.dados).toMatchObject({ origem: 'rtdn' });

    const repetida = await rtdn('tok-rtdn-1', 1000);
    expect(repetida.status).toBe(200);
    expect(verificador.confirmacoes).toEqual(['tok-rtdn-1']);
    expect(await linhasPlay()).toHaveLength(1);
    const depois = await banco.db.select().from(schema.eventosCobranca);
    expect(depois.filter((e) => e.tipo === 'play_vinculada_por_rtdn')).toHaveLength(1);
  });

  it('plano base de cupom sem o código: não vincula, 200 com motivo cupom_play_divergente', async () => {
    const conta = await criarContaLocal();
    verificador.compras.set(`${PACOTE}:tok-rtdn-2`, compra({ contaExterna: conta.id, basePlanId: 'mensal-vitalicio50' }));
    const r = await rtdn('tok-rtdn-2', 1000);
    expect(r.status).toBe(200);
    expect(r.corpo).toMatchObject({ recebido: true, processado: false, motivo: 'cupom_play_divergente' });
    expect(verificador.confirmacoes).toHaveLength(0);
    expect(await linhasPlay()).toEqual([]);
  });

  it('contaExterna de conta inexistente ou ausente: token_desconhecido', async () => {
    await criarContaLocal();
    verificador.compras.set(`${PACOTE}:tok-rtdn-3`, compra({ contaExterna: gerarId() }));
    verificador.compras.set(`${PACOTE}:tok-rtdn-4`, compra());
    verificador.compras.set(`${PACOTE}:tok-rtdn-5`, compra({ contaExterna: 'nao-e-uuid' }));
    for (const t of ['tok-rtdn-3', 'tok-rtdn-4', 'tok-rtdn-5']) {
      const r = await rtdn(t, 1000);
      expect(r.status).toBe(200);
      expect(r.corpo).toMatchObject({ processado: false, motivo: 'token_desconhecido' });
    }
    expect(verificador.confirmacoes).toHaveLength(0);
    expect(await linhasPlay()).toEqual([]);
  });

  it('Play indisponível na reconsulta: 502 para o Pub/Sub reentregar', async () => {
    verificador.indisponivel = true;
    const r = await rtdn('tok-rtdn-6', 1000);
    expect(r.status).toBe(502);
  });
});
