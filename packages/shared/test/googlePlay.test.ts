import { describe, expect, it } from 'vitest';
import {
  adicionarDias,
  adicionarMeses,
  aplicarCompraPlay,
  BASE_PLAN_PLAY_POR_CUPOM,
  criarAssinaturaGratuita,
  estadoPlayLiberaCompra,
  licencaDe,
  PLANOS_BASE_PLAY,
  PLAY_BASE_PLAN_PADRAO,
  PLAY_PRODUTO_PRO,
  resolverProdutoPlay,
  temAcesso,
  type Assinatura,
  type CompraPlayParaLicenca,
  type EstadoAssinaturaPlay,
  type ProdutoPlayResolvido,
} from '../src';

const agora = new Date('2026-11-15T12:00:00Z');
const expiry = new Date('2026-12-10T12:00:00Z');
const startAntigo = new Date('2026-06-10T12:00:00Z');

const atual: Assinatura = { ...criarAssinaturaGratuita({ id: 'a1', contaId: 'c1', agora: new Date('2026-01-01T00:00:00Z') }) };

function produtoMensal(): ProdutoPlayResolvido {
  const r = resolverProdutoPlay({ productId: PLAY_PRODUTO_PRO, basePlanId: 'mensal' });
  if (!r.ok) throw new Error('catálogo');
  return r;
}

const compra = (subscriptionState: EstadoAssinaturaPlay, extra: Partial<CompraPlayParaLicenca> = {}): CompraPlayParaLicenca => ({
  subscriptionState,
  startTime: startAntigo,
  expiryTime: expiry,
  emTesteGratis: false,
  ...extra,
});

describe('catálogo de planos base da Play', () => {
  it('tem o plano mensal de preço cheio e um plano base por cupom', () => {
    expect(PLANOS_BASE_PLAY[PLAY_BASE_PLAN_PADRAO]).toEqual({ planoId: 'pro', periodoMeses: 1, cupom: null });
    for (const [codigo, basePlanId] of Object.entries(BASE_PLAN_PLAY_POR_CUPOM)) {
      expect(PLANOS_BASE_PLAY[basePlanId]?.cupom?.codigo).toBe(codigo);
      expect(PLANOS_BASE_PLAY[basePlanId]?.planoId).toBe('pro');
    }
    expect(PLANOS_BASE_PLAY['mensal-vitalicio50']?.cupom).toEqual({ codigo: 'VITALICIO50', percentualDesconto: 50, duracao: 'vitalicio' });
  });
});

describe('resolverProdutoPlay', () => {
  it('resolve o plano mensal', () => {
    expect(resolverProdutoPlay({ productId: 'prisma_pro_mensal', basePlanId: 'mensal' }))
      .toEqual({ ok: true, planoId: 'pro', periodoMeses: 1, basePlanId: 'mensal', cupom: null });
  });

  it('resolve o plano base do cupom com o cupom', () => {
    const r = resolverProdutoPlay({ productId: 'prisma_pro_mensal', basePlanId: 'mensal-vitalicio50' });
    expect(r).toMatchObject({ ok: true, planoId: 'pro', basePlanId: 'mensal-vitalicio50', cupom: { codigo: 'VITALICIO50' } });
  });

  it('recusa produto diferente do esperado', () => {
    expect(resolverProdutoPlay({ productId: 'outro', basePlanId: 'mensal' })).toEqual({ ok: false, motivo: 'produto_desconhecido' });
    expect(resolverProdutoPlay({ productId: '', basePlanId: 'mensal' })).toEqual({ ok: false, motivo: 'produto_desconhecido' });
    expect(resolverProdutoPlay({ productId: 'prisma_pro_mensal', basePlanId: 'mensal', produtoEsperado: 'sku_custom' }))
      .toEqual({ ok: false, motivo: 'produto_desconhecido' });
    expect(resolverProdutoPlay({ productId: 'sku_custom', basePlanId: 'mensal', produtoEsperado: 'sku_custom' }).ok).toBe(true);
  });

  it('recusa plano base não catalogado, inclusive nomes herdados de Object', () => {
    expect(resolverProdutoPlay({ productId: 'prisma_pro_mensal', basePlanId: 'anual' })).toEqual({ ok: false, motivo: 'plano_base_desconhecido' });
    expect(resolverProdutoPlay({ productId: 'prisma_pro_mensal', basePlanId: 'constructor' })).toEqual({ ok: false, motivo: 'plano_base_desconhecido' });
  });

  it('trata basePlanId nulo ou vazio como plano base padrão', () => {
    for (const basePlanId of [null, undefined, '']) {
      expect(resolverProdutoPlay({ productId: 'prisma_pro_mensal', basePlanId }))
        .toEqual({ ok: true, planoId: 'pro', periodoMeses: 1, basePlanId: 'mensal', cupom: null });
    }
  });
});

describe('estadoPlayLiberaCompra', () => {
  it('só ACTIVE e IN_GRACE_PERIOD', () => {
    expect(estadoPlayLiberaCompra('SUBSCRIPTION_STATE_ACTIVE')).toBe(true);
    expect(estadoPlayLiberaCompra('SUBSCRIPTION_STATE_IN_GRACE_PERIOD')).toBe(true);
    for (const e of ['PENDING', 'ON_HOLD', 'PAUSED', 'CANCELED', 'EXPIRED'] as const) {
      expect(estadoPlayLiberaCompra(`SUBSCRIPTION_STATE_${e}`)).toBe(false);
    }
  });
});

describe('aplicarCompraPlay (tabela de estados)', () => {
  it('ACTIVE vira ativa, com o ciclo vigente derivado do vencimento', () => {
    const r = aplicarCompraPlay(atual, compra('SUBSCRIPTION_STATE_ACTIVE'), produtoMensal(), agora);
    expect(r).toMatchObject({
      planoId: 'pro', status: 'ativa', planoAgendado: null, cupom: null,
      acessoAte: null, inadimplenteDesde: null, tentativasFalhas: 0, proximaTentativaEm: null, canceladaEm: null,
    });
    expect(r.periodoAtualFim).toEqual(expiry);
    // startTime antigo (início da assinatura): o ciclo vigente começa 1 mês antes do vencimento.
    expect(r.periodoAtualInicio).toEqual(adicionarMeses(expiry, -1));
    expect(temAcesso(r, agora)).toBe(true);
  });

  it('startTime dentro do ciclo vigente é preservado como início', () => {
    const start = adicionarDias(expiry, -10);
    const r = aplicarCompraPlay(atual, compra('SUBSCRIPTION_STATE_ACTIVE', { startTime: start }), produtoMensal(), agora);
    expect(r.periodoAtualInicio).toEqual(start);
  });

  it('startTime nulo usa o início do ciclo derivado', () => {
    const r = aplicarCompraPlay(atual, compra('SUBSCRIPTION_STATE_ACTIVE', { startTime: null }), produtoMensal(), agora);
    expect(r.periodoAtualInicio).toEqual(adicionarMeses(expiry, -1));
  });

  it('aplica o cupom do plano base e zera o plano agendado', () => {
    const p = resolverProdutoPlay({ productId: PLAY_PRODUTO_PRO, basePlanId: 'mensal-vitalicio50' });
    if (!p.ok) throw new Error('catálogo');
    const r = aplicarCompraPlay({ ...atual, planoAgendado: 'free', cupom: null }, compra('SUBSCRIPTION_STATE_ACTIVE'), p, agora);
    expect(r.cupom?.codigo).toBe('VITALICIO50');
    expect(r.planoAgendado).toBeNull();
  });

  it('ACTIVE em teste grátis vira em_teste até o vencimento', () => {
    const r = aplicarCompraPlay(atual, compra('SUBSCRIPTION_STATE_ACTIVE', { emTesteGratis: true, startTime: new Date('2026-11-14T00:00:00Z') }), produtoMensal(), agora);
    expect(r).toMatchObject({ status: 'em_teste', acessoAte: null, inadimplenteDesde: null, tentativasFalhas: 0, proximaTentativaEm: null, canceladaEm: null });
    expect(r.testeTerminaEm).toEqual(expiry);
    expect(r.periodoAtualInicio).toEqual(new Date('2026-11-14T00:00:00Z'));
    expect(r.periodoAtualFim).toEqual(expiry);
    const semStart = aplicarCompraPlay(atual, compra('SUBSCRIPTION_STATE_ACTIVE', { emTesteGratis: true, startTime: null }), produtoMensal(), agora);
    expect(semStart.periodoAtualInicio).toEqual(agora);
  });

  it('IN_GRACE_PERIOD vira inadimplente, mantém acesso e nunca agenda retentativa interna', () => {
    const r = aplicarCompraPlay(atual, compra('SUBSCRIPTION_STATE_IN_GRACE_PERIOD'), produtoMensal(), agora);
    expect(r).toMatchObject({ status: 'inadimplente', tentativasFalhas: 1, proximaTentativaEm: null, acessoAte: null });
    expect(r.inadimplenteDesde).toEqual(agora);
    expect(temAcesso(r, agora)).toBe(true);
    const de = new Date('2026-11-01T00:00:00Z');
    const de2 = aplicarCompraPlay({ ...atual, inadimplenteDesde: de, tentativasFalhas: 3 }, compra('SUBSCRIPTION_STATE_IN_GRACE_PERIOD'), produtoMensal(), agora);
    expect(de2.inadimplenteDesde).toEqual(de);
    expect(de2.tentativasFalhas).toBe(3);
    expect(de2.proximaTentativaEm).toBeNull();
  });

  it.each(['SUBSCRIPTION_STATE_ON_HOLD', 'SUBSCRIPTION_STATE_PAUSED'] as const)('%s vira suspensa sem acesso', (estado) => {
    const r = aplicarCompraPlay(atual, compra(estado), produtoMensal(), agora);
    expect(r).toMatchObject({ status: 'suspensa', proximaTentativaEm: null, acessoAte: null });
    expect(r.inadimplenteDesde).toEqual(agora);
    expect(temAcesso(r, agora)).toBe(false);
    const de = new Date('2026-11-01T00:00:00Z');
    expect(aplicarCompraPlay({ ...atual, inadimplenteDesde: de }, compra(estado), produtoMensal(), agora).inadimplenteDesde).toEqual(de);
  });

  it('CANCELED vira cancelada com acesso até o vencimento', () => {
    const r = aplicarCompraPlay(atual, compra('SUBSCRIPTION_STATE_CANCELED'), produtoMensal(), agora);
    expect(r).toMatchObject({ status: 'cancelada', proximaTentativaEm: null });
    expect(r.acessoAte).toEqual(expiry);
    expect(r.canceladaEm).toEqual(agora);
    expect(temAcesso(r, agora)).toBe(true);
    expect(temAcesso(r, expiry)).toBe(false);
    const antes = new Date('2026-11-02T00:00:00Z');
    expect(aplicarCompraPlay({ ...atual, canceladaEm: antes }, compra('SUBSCRIPTION_STATE_CANCELED'), produtoMensal(), agora).canceladaEm).toEqual(antes);
  });

  it('EXPIRED vira cancelada sem acesso (não suspensa) e a licença não vale além de agora', () => {
    const vencida = new Date('2026-11-10T00:00:00Z');
    const r = aplicarCompraPlay(
      { ...atual, inadimplenteDesde: new Date('2026-11-01T00:00:00Z'), proximaTentativaEm: agora },
      compra('SUBSCRIPTION_STATE_EXPIRED', { expiryTime: vencida }),
      produtoMensal(),
      agora,
    );
    expect(r.status).toBe('cancelada');
    expect(r.acessoAte).toEqual(vencida);
    expect(r.inadimplenteDesde).toBeNull();
    expect(r.proximaTentativaEm).toBeNull();
    expect(r.canceladaEm).toEqual(agora);
    expect(temAcesso(r, agora)).toBe(false);
    expect(licencaDe(r, agora).validaAte.getTime()).toBeLessThanOrEqual(agora.getTime());
  });

  it('EXPIRED com vencimento no futuro (revogação/reembolso) limita o acesso a agora', () => {
    const r = aplicarCompraPlay(atual, compra('SUBSCRIPTION_STATE_EXPIRED'), produtoMensal(), agora);
    expect(r.status).toBe('cancelada');
    expect(r.acessoAte).toEqual(agora);
    expect(temAcesso(r, agora)).toBe(false);
    expect(licencaDe(r, agora).validaAte.getTime()).toBeLessThanOrEqual(agora.getTime());
  });

  it('PENDING devolve a assinatura inalterada', () => {
    expect(aplicarCompraPlay(atual, compra('SUBSCRIPTION_STATE_PENDING'), produtoMensal(), agora)).toBe(atual);
  });
});
