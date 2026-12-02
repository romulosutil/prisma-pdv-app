import { describe, expect, it } from 'vitest';
import { esquecerMemoriaTapPendente, lerTapPendente, limparTapPendente, salvarTapPendente } from '../src/dados/tapPendente';
import { lerResultadoInfiniteTap, montarUrlInfiniteTap } from '../src/util/infiniteTap';

const base = { valorCentavos: 5000, metodo: 'credit' as const, parcelas: 3, pedidoId: 'ped-1' };

describe('montarUrlInfiniteTap', () => {
  it('monta o deeplink completo', () => {
    expect(montarUrlInfiniteTap(base)).toBe(
      'infinitepaydash://infinitetap-app?amount=5000&payment_method=credit&installments=3&order_id=ped-1&result_url=pdv%3A%2F%2Ftap-resultado&app_client_referrer=prisma-pdv',
    );
  });
  it('inclui handle quando informado', () => {
    expect(montarUrlInfiniteTap({ ...base, handle: 'loja' })).toMatch(/&handle=loja$/);
  });
  it('limites de valor e parcelas', () => {
    expect(() => montarUrlInfiniteTap({ ...base, valorCentavos: 99 })).toThrow();
    expect(montarUrlInfiniteTap({ ...base, valorCentavos: 100, parcelas: 1 })).toContain('amount=100');
    expect(() => montarUrlInfiniteTap({ ...base, valorCentavos: 100, parcelas: 2 })).toThrow();
    expect(montarUrlInfiniteTap({ ...base, valorCentavos: 1200, parcelas: 12 })).toContain('installments=12');
    expect(() => montarUrlInfiniteTap({ ...base, valorCentavos: 5000, parcelas: 13 })).toThrow();
    expect(() => montarUrlInfiniteTap({ ...base, parcelas: 0 })).toThrow();
  });
  it('débito não parcela', () => {
    expect(() => montarUrlInfiniteTap({ ...base, metodo: 'debit', parcelas: 2 })).toThrow();
    expect(montarUrlInfiniteTap({ ...base, metodo: 'debit', parcelas: 1 })).toContain('payment_method=debit&installments=1');
  });
});

describe('lerResultadoInfiniteTap', () => {
  const ok = { order_id: 'ped-1', nsu: 'abc', aut: '123', card_brand: 'visa' };
  it('aprova com retorno válido', () => {
    expect(lerResultadoInfiniteTap(ok, 'ped-1')).toEqual({ tipo: 'aprovado', nsu: 'abc', aut: '123', bandeira: 'visa' });
  });
  it('order_id diferente é divergente', () => {
    expect(lerResultadoInfiniteTap({ ...ok, order_id: 'outro' }, 'ped-1').tipo).toBe('divergente');
  });
  it('sem aut ou nsu é recusado', () => {
    expect(lerResultadoInfiniteTap({ ...ok, aut: '' }, 'ped-1').tipo).toBe('recusado');
    expect(lerResultadoInfiniteTap({ order_id: 'ped-1', aut: '1' }, 'ped-1').tipo).toBe('recusado');
  });
  it('warning recusa mesmo com nsu e aut', () => {
    expect(lerResultadoInfiniteTap({ ...ok, warning: 'cancelado' }, 'ped-1').tipo).toBe('recusado');
  });
  it('aceita parâmetros em array', () => {
    expect(lerResultadoInfiniteTap({ ...ok, nsu: ['abc'] }, 'ped-1').tipo).toBe('aprovado');
  });
});

describe('tapPendente', () => {
  const mem = new Map<string, unknown>();
  const arm = {
    obter: async <T>(c: string) => (mem.has(c) ? (mem.get(c) as T) : null),
    gravar: async (c: string, v: unknown) => void mem.set(c, v),
    remover: async (c: string) => void mem.delete(c),
    limpar: async () => mem.clear(),
  };
  const t = { pedidoId: 'p', valorCentavos: 500, metodo: 'debit' as const, parcelas: 1, criadoEm: new Date().toISOString() };
  it('persiste, relê após perder a memória e expira', async () => {
    await salvarTapPendente(arm, t);
    esquecerMemoriaTapPendente();
    expect(await lerTapPendente(arm)).toEqual(t);
    expect(await lerTapPendente(arm, Date.now() + 7 * 3600_000)).toBeNull();
    await salvarTapPendente(arm, t);
    await limparTapPendente(arm);
    esquecerMemoriaTapPendente();
    expect(await lerTapPendente(arm)).toBeNull();
  });
});
