import { randomBytes } from 'node:crypto';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { adicionarDias, gerarId, MockBillingProvider, RelogioFalso } from '@pdv/shared';
import type { FastifyInstance } from 'fastify';
import type { Conexao } from '../src/db/conexao';
import * as schema from '../src/db/schema';
import type { ConfigPagamentos } from '../src/deps';
import { criarCifradorPagamentos } from '../src/pagamentos/cifrador';
import {
  ErroGooglePlay,
  type CompraAssinaturaPlay,
  type VerificadorGooglePlay,
} from '../src/pagamentos/googlePlayBilling';
import { criarApp } from '../src/servidor';
import { ambienteGooglePlay, clienteRefPlay, hashPurchaseToken, reconciliarAssinaturasPlay } from '../src/servicos/assinaturaPlay';
import { abrirBanco, INICIO } from './ajuda';
import { emissaoTeste } from './emailFixture';

const PACOTE = 'br.com.pdv.mobile';
const WEBHOOK = '/webhooks/pdv-google-play?token=segredo-rtdn-play';
const cifrador = criarCifradorPagamentos(randomBytes(32).toString('base64'));

class VerificadorSimulado implements VerificadorGooglePlay {
  compras = new Map<string, CompraAssinaturaPlay>();
  falhas = new Map<string, ErroGooglePlay>();
  consultas: string[] = [];
  confirmacoes: string[] = [];
  async consultarAssinatura(packageName: string, purchaseToken: string): Promise<CompraAssinaturaPlay> {
    this.consultas.push(purchaseToken);
    const falha = this.falhas.get(purchaseToken);
    if (falha) throw falha;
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
let verificador: VerificadorSimulado;
let comCifrador = true;

const pagamentos = (): ConfigPagamentos => ({ cifrador: comCifrador ? cifrador : null, mercadoPago: null as never, pagadorEmail: 'pagador@exemplo.com.br' });
const googlePlay = () => ({ verificador, packageName: PACOTE, skuProMensal: 'prisma_pro_mensal', webhookToken: 'segredo-rtdn-play' });
const ambiente = () => ambienteGooglePlay({ db: banco.db, relogio, googlePlay: googlePlay(), cobrancaDesativada: false, pagamentos: pagamentos() });
const reconciliar = (opcoes: { limite?: number } = {}) => reconciliarAssinaturasPlay(ambiente(), opcoes);

beforeAll(async () => { banco = await abrirBanco(); });
afterAll(async () => { await banco.fechar(); });
beforeEach(async () => {
  comCifrador = true;
  await banco.db.execute('truncate table contas cascade');
  relogio = new RelogioFalso(INICIO);
  verificador = new VerificadorSimulado();
  await subir();
});
afterEach(async () => { await app.close(); });

async function subir() {
  app = await criarApp({
    db: banco.db,
    relogio,
    billing: new MockBillingProvider(),
    billingProvider: 'mock',
    cobrancaDesativada: false,
    googlePlay: googlePlay(),
    pagamentos: pagamentos(),
    ...(process.env.NODE_ENV === 'production' ? { emissaoCodigo: emissaoTeste } : {}),
    fontesEan: [],
  });
}

async function injetar(metodo: 'GET' | 'POST', url: string, opts: { token?: string; corpo?: unknown } = {}) {
  const res = await app.inject({
    method: metodo,
    url,
    headers: opts.token ? { authorization: `Bearer ${opts.token}` } : {},
    ...(opts.corpo === undefined ? {} : { payload: opts.corpo as object }),
  });
  return { status: res.statusCode, corpo: (res.body ? res.json() : undefined) as any, texto: res.body };
}

let seq = 0;
async function criarContaLocal() {
  seq += 1;
  const r = await injetar('POST', '/contas', {
    corpo: {
      email: `rec${seq}@exemplo.com.br`,
      nomeResponsavel: 'Carlos Lojista',
      nomeLoja: `Loja Rec ${seq}`,
      documento: String(40_000_000_000 + seq),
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
    orderId: 'GPA.9100',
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

const linhaAssinatura = async () => (await banco.db.select().from(schema.assinaturas))[0]!;
const linhasPlay = () => banco.db.select().from(schema.assinaturasPlay);
const eventos = () => banco.db.select().from(schema.eventosCobranca);
const ativaVencida = async (purchaseToken: string, dias = 7) => {
  const conta = await criarContaLocal();
  const r = await confirmarPlay(conta.token, purchaseToken, compra('SUBSCRIPTION_STATE_ACTIVE', dias));
  expect(r.corpo.assinatura.status).toBe('ativa');
  return conta;
};

describe('token da compra cifrado', () => {
  it('a confirmação grava o token cifrado e ele não vaza em evento nem resposta', async () => {
    const conta = await criarContaLocal();
    const r = await confirmarPlay(conta.token, 'token-segredo-play-1', compra('SUBSCRIPTION_STATE_ACTIVE', 7));
    expect(r.status).toBe(200);
    const [linha] = await linhasPlay();
    expect(linha!.purchaseTokenCifrado).toMatchObject({ versao: 1 });
    expect(JSON.stringify(linha!.purchaseTokenCifrado)).not.toContain('token-segredo-play-1');
    expect(cifrador.decifrar(linha!.purchaseTokenCifrado, { lojaId: linha!.contaId, conexaoId: linha!.id, campo: 'purchase_token' })).toBe('token-segredo-play-1');
    // AAD amarrado à linha: outro contexto não decifra.
    expect(() => cifrador.decifrar(linha!.purchaseTokenCifrado, { lojaId: linha!.contaId, conexaoId: gerarId(), campo: 'purchase_token' })).toThrow();
    expect(r.texto).not.toContain('token-segredo-play-1');
    expect(JSON.stringify(await eventos())).not.toContain('token-segredo-play-1');
  });

  it('sem cifrador a confirmação e a RTDN funcionam e nada é gravado; a reconciliação não faz nada', async () => {
    comCifrador = false;
    await app.close();
    await subir();
    const conta = await ativaVencida('token-sem-cifra');
    expect((await linhasPlay())[0]!.purchaseTokenCifrado).toBeNull();
    verificador.compras.set(`${PACOTE}:token-sem-cifra`, compra('SUBSCRIPTION_STATE_IN_GRACE_PERIOD', 10, { acknowledgementState: 'ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED' }));
    expect((await rtdn('token-sem-cifra', 1000, 6)).corpo.estado).toBe('inadimplente');
    expect((await linhasPlay())[0]!.purchaseTokenCifrado).toBeNull();
    relogio.avancarDias(20);
    expect(await reconciliar()).toEqual({ verificadas: 0, atualizadas: 0, falhas: 0, ignoradas: 0 });
    expect(conta.token).toBeTruthy();
  });

  it('uma RTDN de linha antiga (sem token cifrado) passa a guardá-lo', async () => {
    await ativaVencida('token-legado');
    await banco.db.update(schema.assinaturasPlay).set({ purchaseTokenCifrado: null });
    expect((await rtdn('token-legado', 1000, 2)).status).toBe(200);
    expect((await linhasPlay())[0]!.purchaseTokenCifrado).not.toBeNull();
  });
});

describe('reconciliação ativa', () => {
  it('ativa vencida sem RTDN e Play ACTIVE com novo expiryTime renova o período e confirma o pendente', async () => {
    await ativaVencida('token-rec-1');
    relogio.avancarDias(8);
    verificador.compras.set(`${PACOTE}:token-rec-1`, compra('SUBSCRIPTION_STATE_ACTIVE', 37, { acknowledgementState: 'ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED' }));
    expect(await reconciliar()).toEqual({ verificadas: 1, atualizadas: 1, falhas: 0, ignoradas: 0 });
    const a = await linhaAssinatura();
    expect(a.status).toBe('ativa');
    expect(a.periodoAtualFim.getTime()).toBe(adicionarDias(INICIO, 37).getTime());
    const [play] = await linhasPlay();
    expect(play!.ultimaReconciliacaoEm).not.toBeNull();
    expect((await eventos()).map((e) => e.tipo)).toContain('play_reconciliada');
  });

  it('Play EXPIRED (revogação) leva a cancelada e a linha sai do lote', async () => {
    await ativaVencida('token-rec-2');
    relogio.avancarDias(8);
    verificador.compras.set(`${PACOTE}:token-rec-2`, compra('SUBSCRIPTION_STATE_EXPIRED', 7, { acknowledgementState: 'ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED', autoRenewing: false }));
    expect(await reconciliar()).toMatchObject({ verificadas: 1, atualizadas: 1 });
    const a = await linhaAssinatura();
    expect(a.status).toBe('cancelada');
    expect(a.acessoAte!.getTime()).toBeLessThanOrEqual(relogio.agora().getTime());
    relogio.avancarDias(1);
    const antes = verificador.consultas.length;
    expect(await reconciliar()).toMatchObject({ verificadas: 0 });
    expect(verificador.consultas.length).toBe(antes);
  });

  it('Play IN_GRACE_PERIOD leva a inadimplente', async () => {
    await ativaVencida('token-rec-3');
    relogio.avancarDias(8);
    verificador.compras.set(`${PACOTE}:token-rec-3`, compra('SUBSCRIPTION_STATE_IN_GRACE_PERIOD', 10, { acknowledgementState: 'ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED' }));
    expect(await reconciliar()).toMatchObject({ verificadas: 1, atualizadas: 1 });
    expect((await linhaAssinatura()).status).toBe('inadimplente');
  });

  it('acknowledge pendente de compra ainda no prazo é feito', async () => {
    await ativaVencida('token-rec-4', 30);
    await banco.db.update(schema.assinaturasPlay).set({ acknowledgedEm: null });
    verificador.compras.set(`${PACOTE}:token-rec-4`, compra('SUBSCRIPTION_STATE_ACTIVE', 30));
    verificador.confirmacoes.length = 0;
    expect(await reconciliar()).toMatchObject({ verificadas: 1, atualizadas: 1 });
    expect(verificador.confirmacoes).toEqual(['token-rec-4']);
    expect((await linhasPlay())[0]!.acknowledgedEm).not.toBeNull();
  });

  it('assinatura saudável e dentro do prazo não é consultada', async () => {
    await ativaVencida('token-rec-5', 30);
    verificador.consultas.length = 0;
    expect(await reconciliar()).toMatchObject({ verificadas: 0 });
    expect(verificador.consultas).toEqual([]);
  });

  it('token substituído por cartão ou pelo Free é ignorado sem alterar a assinatura', async () => {
    await ativaVencida('token-rec-6');
    relogio.avancarDias(8);
    verificador.consultas.length = 0;

    await banco.db.update(schema.assinaturas).set({ clienteRef: 'cartao:cli_123' });
    expect(await reconciliar()).toMatchObject({ verificadas: 0 });

    await banco.db.update(schema.assinaturas).set({ clienteRef: clienteRefPlay(hashPurchaseToken('token-rec-6')), planoId: 'free' });
    expect(await reconciliar()).toMatchObject({ verificadas: 0 });

    await banco.db.update(schema.assinaturas).set({ clienteRef: clienteRefPlay(hashPurchaseToken('outro-token')), planoId: 'pro' });
    expect(await reconciliar()).toMatchObject({ verificadas: 0 });
    expect(verificador.consultas).toEqual([]);
    expect((await linhaAssinatura()).status).toBe('ativa');
  });

  it('sem token cifrado a linha não entra no lote', async () => {
    await ativaVencida('token-rec-7');
    relogio.avancarDias(8);
    await banco.db.update(schema.assinaturasPlay).set({ purchaseTokenCifrado: null });
    verificador.consultas.length = 0;
    expect(await reconciliar()).toMatchObject({ verificadas: 0 });
    expect(verificador.consultas).toEqual([]);
  });

  it('erro da Play em uma linha não impede a outra', async () => {
    await ativaVencida('token-rec-8a');
    await ativaVencida('token-rec-8b');
    relogio.avancarDias(8);
    verificador.falhas.set('token-rec-8a', new ErroGooglePlay('indisponivel', 503));
    verificador.compras.set(`${PACOTE}:token-rec-8b`, compra('SUBSCRIPTION_STATE_ACTIVE', 37, { acknowledgementState: 'ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED' }));
    expect(await reconciliar()).toEqual({ verificadas: 2, atualizadas: 1, falhas: 1, ignoradas: 0 });
    const porToken = new Map((await linhasPlay()).map((l) => [l.purchaseTokenHash, l]));
    expect(porToken.get(hashPurchaseToken('token-rec-8a'))!.purchaseTokenCifrado).not.toBeNull();
    expect(porToken.get(hashPurchaseToken('token-rec-8b'))!.ultimaReconciliacaoEm).not.toBeNull();
  });

  it('segunda passada dentro da janela de 6 horas não reconsulta; depois dela, reconsulta', async () => {
    await ativaVencida('token-rec-9');
    relogio.avancarDias(8);
    verificador.compras.set(`${PACOTE}:token-rec-9`, compra('SUBSCRIPTION_STATE_IN_GRACE_PERIOD', 10, { acknowledgementState: 'ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED' }));
    await reconciliar();
    const antes = verificador.consultas.length;
    relogio.avancarHoras(1);
    expect(await reconciliar()).toMatchObject({ verificadas: 0 });
    expect(verificador.consultas.length).toBe(antes);
    relogio.avancarHoras(6);
    expect(await reconciliar()).toMatchObject({ verificadas: 1 });
    expect(verificador.consultas.length).toBe(antes + 1);
    // Mesmo estado e mesmo expiryTime: evento idempotente, sem duplicar.
    expect((await eventos()).filter((e) => e.tipo === 'play_reconciliada')).toHaveLength(1);
  });

  it('token inválido na Play (404) registra e não é tentado de novo', async () => {
    await ativaVencida('token-rec-10');
    relogio.avancarDias(8);
    verificador.compras.delete(`${PACOTE}:token-rec-10`);
    expect(await reconciliar()).toMatchObject({ verificadas: 1, falhas: 1 });
    const [play] = await linhasPlay();
    expect(play!.purchaseTokenCifrado).toBeNull();
    expect(play!.ultimaReconciliacaoEm).not.toBeNull();
    expect((await eventos()).map((e) => e.tipo)).toContain('play_reconciliacao_token_invalido');
    relogio.avancarDias(1);
    const antes = verificador.consultas.length;
    expect(await reconciliar()).toMatchObject({ verificadas: 0 });
    expect(verificador.consultas.length).toBe(antes);
  });

  it('respeita o limite do lote e deveParar', async () => {
    await ativaVencida('token-rec-11a');
    await ativaVencida('token-rec-11b');
    relogio.avancarDias(8);
    for (const t of ['token-rec-11a', 'token-rec-11b']) {
      verificador.compras.set(`${PACOTE}:${t}`, compra('SUBSCRIPTION_STATE_ACTIVE', 37, { acknowledgementState: 'ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED' }));
    }
    expect(await reconciliar({ limite: 1 })).toMatchObject({ verificadas: 1 });
    expect(await reconciliarAssinaturasPlay(ambiente(), { deveParar: () => true })).toMatchObject({ verificadas: 0 });
  });
});

describe('RTDN: idempotência e ordem', () => {
  it('a mesma RTDN entregue duas vezes não duplica evento nem muda o resultado', async () => {
    await ativaVencida('token-rtdn-1');
    verificador.compras.set(`${PACOTE}:token-rtdn-1`, compra('SUBSCRIPTION_STATE_IN_GRACE_PERIOD', 10, { acknowledgementState: 'ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED' }));
    const a = await rtdn('token-rtdn-1', 5000, 6);
    const antes = await linhaAssinatura();
    const b = await rtdn('token-rtdn-1', 5000, 6);
    expect(a.corpo).toMatchObject({ processado: true, estado: 'inadimplente' });
    expect(b.corpo).toMatchObject({ processado: true, estado: 'inadimplente' });
    expect((await eventos()).filter((e) => e.tipo === 'play_rtdn')).toHaveLength(1);
    const depois = await linhaAssinatura();
    expect(depois.status).toBe(antes.status);
    expect(depois.periodoAtualFim.getTime()).toBe(antes.periodoAtualFim.getTime());
  });

  it('RTDN antiga depois de uma nova é descartada', async () => {
    await ativaVencida('token-rtdn-2');
    verificador.compras.set(`${PACOTE}:token-rtdn-2`, compra('SUBSCRIPTION_STATE_IN_GRACE_PERIOD', 10, { acknowledgementState: 'ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED' }));
    expect((await rtdn('token-rtdn-2', 9000, 6)).corpo.estado).toBe('inadimplente');
    verificador.compras.set(`${PACOTE}:token-rtdn-2`, compra('SUBSCRIPTION_STATE_ACTIVE', 40, { acknowledgementState: 'ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED' }));
    const antiga = await rtdn('token-rtdn-2', 4000, 2);
    expect(antiga.corpo).toMatchObject({ processado: false, motivo: 'evento_fora_de_ordem' });
    expect((await linhaAssinatura()).status).toBe('inadimplente');
    expect((await linhasPlay())[0]!.ultimoEventoOrdem).toBe(9000);
  });

  it('Free com cliente_ref play: legado não é alterado pela RTDN', async () => {
    await ativaVencida('token-rtdn-3');
    await banco.db.update(schema.assinaturas).set({ planoId: 'free' });
    const antes = await linhaAssinatura();
    verificador.compras.set(`${PACOTE}:token-rtdn-3`, compra('SUBSCRIPTION_STATE_ACTIVE', 40, { acknowledgementState: 'ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED' }));
    const r = await rtdn('token-rtdn-3', 7000, 2);
    expect(r.corpo).toMatchObject({ processado: false, motivo: 'assinatura_substituida' });
    const depois = await linhaAssinatura();
    expect(depois.planoId).toBe('free');
    expect(depois.status).toBe(antes.status);
    expect(depois.periodoAtualFim.getTime()).toBe(antes.periodoAtualFim.getTime());
    expect((await eventos()).map((e) => e.tipo)).toContain('play_rtdn_ignorada');
  });
});
