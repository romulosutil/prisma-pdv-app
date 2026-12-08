import { AssinaturaResSchema, RelogioFalso, type AssinaturaRes, type ConfirmarCompraPlayReq } from '@pdv/shared';
import { describe, expect, it, vi } from 'vitest';

const rnMock = vi.hoisted(() => ({ Platform: { OS: 'android' as string }, NativeModules: {} as Record<string, unknown>, Linking: { openURL: vi.fn() } }));
vi.mock('react-native', () => rnMock);
vi.mock('@/diagnostico/registro', () => ({ registrar: vi.fn() }));

import { ArmazenamentoEscopo } from '../src/dados/armazenamentoEscopo';
import { AssinaturaServico } from '../src/servicos/assinatura';
import { ErroBackend, type Backend } from '../src/servicos/backend';
import type { CompraPlayNativa, PontePlayBillingNativa } from '../src/servicos/playBilling';
import { ArmazenamentoMemoria } from './ambiente';

const id = (n: number) => '00000000-0000-4000-8000-' + String(n).padStart(12, '0');
const I = { contaId: id(1), lojaId: id(2), aparelhoId: id(3), operadorId: id(4) };
const data = '2026-01-01T00:00:00.000Z', fim = '2026-02-01T00:00:00.000Z';
const pro: AssinaturaRes = AssinaturaResSchema.parse({
  assinatura: { id: id(10), contaId: I.contaId, planoId: 'pro', status: 'ativa', criadaEm: data, testeTerminaEm: data, periodoAtualInicio: data, periodoAtualFim: fim, acessoAte: null, inadimplenteDesde: null, tentativasFalhas: 0, proximaTentativaEm: null, canceladaEm: null, planoAgendado: null, cartao: null, cupom: null },
  licenca: { planoId: 'pro', status: 'ativa', validaAte: fim, limites: { produtos: null, aparelhos: 5, operadores: null, lojas: 1, historicoDias: null }, recursos: [], emitidaEm: data },
});
const TOKEN = 'token-secreto-da-compra-123456';
const compra: CompraPlayNativa = { purchaseToken: TOKEN, productId: 'prisma_pro_mensal', packageName: 'br.com.pdv.mobile', estado: 'comprada', reconhecida: false };
const config = { modoGratuito: false, canal: 'google_play' as const, planoPadrao: 'free' as const, packageName: 'br.com.pdv.mobile', skuProMensal: 'prisma_pro_mensal' };

function montar(compras: CompraPlayNativa[] = []) {
  const base = new ArmazenamentoMemoria();
  const escopo = new ArmazenamentoEscopo(base, () => I, false);
  const confirmar = vi.fn<(req: ConfirmarCompraPlayReq) => Promise<AssinaturaRes>>().mockResolvedValue(pro);
  const backend = { obterAssinatura: vi.fn().mockResolvedValue(pro), obterConfiguracaoCobranca: vi.fn().mockResolvedValue(config), confirmarCompraGooglePlay: confirmar, restaurarCompraGooglePlay: confirmar } as unknown as Backend;
  const ponte: PontePlayBillingNativa = { comprarAssinatura: vi.fn(), consultarComprasAssinatura: vi.fn().mockResolvedValue(compras) };
  const servico = new AssinaturaServico(escopo, new RelogioFalso(new Date(data)), backend, () => true, () => I.contaId, ponte);
  return { base, escopo, confirmar, servico, ponte };
}

describe('AssinaturaServico: compra pela Google Play', () => {
  it('envia à API só os campos aceitos (sem estado nem reconhecimento)', async () => {
    const { servico, confirmar } = montar();
    await servico.confirmarCompraGooglePlay({ ...compra, codigoCupom: 'VITALICIO50' });
    expect(confirmar).toHaveBeenCalledWith({ productId: 'prisma_pro_mensal', purchaseToken: TOKEN, packageName: 'br.com.pdv.mobile', codigoCupom: 'VITALICIO50' });
    await servico.restaurarCompraGooglePlay(compra);
    expect(Object.keys(confirmar.mock.calls[1]![0]).sort()).toEqual(['packageName', 'productId', 'purchaseToken']);
  });

  it('falha de rede guarda só o código do cupom (nunca o token); sucesso apaga', async () => {
    const { servico, confirmar, base } = montar();
    confirmar.mockRejectedValueOnce(new ErroBackend('rede', ''));
    await expect(servico.confirmarCompraGooglePlay({ ...compra, codigoCupom: 'VITALICIO50' })).rejects.toBeInstanceOf(ErroBackend);
    const guardado = [...base.dados.values()].join('|');
    expect(guardado).toContain('VITALICIO50');
    expect(guardado).not.toContain(TOKEN);
    await servico.confirmarCompraGooglePlay({ ...compra, codigoCupom: 'VITALICIO50' });
    expect([...base.dados.values()].join('|')).not.toContain('VITALICIO50');
  });

  it('recusa definitiva descarta o cupom guardado', async () => {
    const { servico, confirmar, base } = montar();
    confirmar.mockRejectedValueOnce(new ErroBackend('rede', ''));
    await servico.confirmarCompraGooglePlay({ ...compra, codigoCupom: 'VITALICIO50' }).catch(() => undefined);
    confirmar.mockRejectedValueOnce(new ErroBackend('conflito', 'Outra conta.', 409));
    await servico.confirmarCompraGooglePlay({ ...compra, codigoCupom: 'VITALICIO50' }).catch(() => undefined);
    expect([...base.dados.values()].join('|')).not.toContain('VITALICIO50');
  });

  it('reconcilia a compra sem acknowledge com o cupom guardado e libera o acesso', async () => {
    const { servico, confirmar } = montar([compra]);
    confirmar.mockRejectedValueOnce(new ErroBackend('rede', ''));
    await servico.confirmarCompraGooglePlay({ ...compra, codigoCupom: 'VITALICIO50' }).catch(() => undefined);
    await expect(servico.reconciliarComprasPlay()).resolves.toBe('confirmada');
    expect(confirmar).toHaveBeenLastCalledWith(expect.objectContaining({ purchaseToken: TOKEN, codigoCupom: 'VITALICIO50' }));
    expect(servico.obter().assinatura?.planoId).toBe('pro');
  });

  it('expõe compraPendentePlay e o desliga quando a Play não tem mais pendente', async () => {
    const { servico, ponte } = montar([{ ...compra, estado: 'pendente' }]);
    await expect(servico.reconciliarComprasPlay()).resolves.toBe('pendente');
    expect(servico.obter().compraPendentePlay).toBe(true);
    (ponte.consultarComprasAssinatura as ReturnType<typeof vi.fn>).mockResolvedValue([]);
    await servico.reconciliarComprasPlay();
    expect(servico.obter().compraPendentePlay).toBe(false);
  });

  it('sincronizar dispara a reconciliação sem bloquear', async () => {
    const { servico, ponte, confirmar } = montar([compra]);
    await servico.sincronizar();
    await vi.waitFor(() => expect(confirmar).toHaveBeenCalledTimes(1));
    expect(ponte.consultarComprasAssinatura).toHaveBeenCalledTimes(1);
  });
});
