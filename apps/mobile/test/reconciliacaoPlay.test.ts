import type { ConfiguracaoCobrancaRes, ConfirmarCompraPlayReq } from '@pdv/shared';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const rnMock = vi.hoisted(() => ({
  Platform: { OS: 'android' as string },
  NativeModules: {} as Record<string, unknown>,
  Linking: { openURL: vi.fn() },
}));
vi.mock('react-native', () => rnMock);

const registrarMock = vi.hoisted(() => vi.fn());
vi.mock('@/diagnostico/registro', () => ({ registrar: registrarMock }));

import { ErroBackend } from '@/servicos/backend';
import type { CompraPlayNativa, PontePlayBillingNativa } from '@/servicos/playBilling';
import { ReconciliadorPlay, type DepsReconciliacaoPlay } from '@/servicos/reconciliacaoPlay';

const TOKEN = 'token-secreto-da-compra-123456';
const config: ConfiguracaoCobrancaRes = { modoGratuito: false, canal: 'google_play', planoPadrao: 'free', packageName: 'br.com.pdv.mobile', skuProMensal: 'prisma_pro_mensal' };
const compra = (extra: Partial<CompraPlayNativa> = {}): CompraPlayNativa => ({
  purchaseToken: TOKEN,
  productId: 'prisma_pro_mensal',
  packageName: 'br.com.pdv.mobile',
  estado: 'comprada',
  reconhecida: false,
  ...extra,
});

function montar(compras: CompraPlayNativa[] | Error, sobrescrita: Partial<DepsReconciliacaoPlay> = {}) {
  const consultar = vi.fn(async () => {
    if (compras instanceof Error) throw compras;
    return compras;
  });
  const ponte: PontePlayBillingNativa = { comprarAssinatura: vi.fn(), consultarComprasAssinatura: consultar };
  const confirmar = vi.fn<(req: ConfirmarCompraPlayReq) => Promise<void>>().mockResolvedValue(undefined);
  const aoMudarPendente = vi.fn();
  const deps: DepsReconciliacaoPlay = {
    temSessao: () => true,
    vinculo: () => 'conta-1',
    obterConfiguracao: async () => config,
    obterCupom: async () => null,
    confirmar,
    aoMudarPendente,
    ponte,
    ...sobrescrita,
  };
  return { rec: new ReconciliadorPlay(deps), consultar, confirmar, aoMudarPendente };
}

beforeEach(() => {
  registrarMock.mockClear();
});

describe('ReconciliadorPlay', () => {
  it('confirma uma vez a compra paga e ainda não reconhecida, sem campos extras da ponte', async () => {
    const { rec, confirmar, aoMudarPendente } = montar([compra()]);
    await expect(rec.reconciliar()).resolves.toBe('confirmada');
    expect(confirmar).toHaveBeenCalledTimes(1);
    expect(confirmar).toHaveBeenCalledWith({ productId: 'prisma_pro_mensal', purchaseToken: TOKEN, packageName: 'br.com.pdv.mobile' });
    expect(aoMudarPendente).toHaveBeenLastCalledWith(false);
  });

  it('não confirma compra já reconhecida', async () => {
    const { rec, confirmar } = montar([compra({ reconhecida: true })]);
    await expect(rec.reconciliar()).resolves.toBe('sem_compra');
    expect(confirmar).not.toHaveBeenCalled();
  });

  it('compra pendente liga o estado e não confirma', async () => {
    const { rec, confirmar, aoMudarPendente } = montar([compra({ estado: 'pendente' })]);
    await expect(rec.reconciliar()).resolves.toBe('pendente');
    expect(aoMudarPendente).toHaveBeenCalledWith(true);
    expect(confirmar).not.toHaveBeenCalled();
  });

  it('sem compra pendente desliga o estado', async () => {
    const { rec, aoMudarPendente } = montar([]);
    await rec.reconciliar();
    expect(aoMudarPendente).toHaveBeenCalledWith(false);
  });

  it('reenvia o código do cupom guardado', async () => {
    const { rec, confirmar } = montar([compra()], { obterCupom: async () => 'VITALICIO50' });
    await rec.reconciliar();
    expect(confirmar).toHaveBeenCalledWith(expect.objectContaining({ codigoCupom: 'VITALICIO50' }));
  });

  it('sem conexão não lança e mantém para a próxima tentativa', async () => {
    const { rec, confirmar } = montar([compra()]);
    confirmar.mockRejectedValueOnce(new ErroBackend('rede', 'Sem conexão com o servidor.'));
    await expect(rec.reconciliar()).resolves.toBe('sem_conexao');
    // Próxima execução tenta de novo e conclui.
    await expect(rec.reconciliar()).resolves.toBe('confirmada');
    expect(confirmar).toHaveBeenCalledTimes(2);
  });

  it('recusa definitiva (409) registra sem o token e segue para a próxima compra', async () => {
    const { rec, confirmar } = montar([compra(), compra({ purchaseToken: 'outro-token-secreto-654321' })]);
    confirmar.mockRejectedValueOnce(new ErroBackend('conflito', 'Compra de outra conta.', 409));
    await expect(rec.reconciliar()).resolves.toBe('confirmada');
    expect(confirmar).toHaveBeenCalledTimes(2);
    const registros = JSON.stringify(registrarMock.mock.calls);
    expect(registros).toContain('servidor recusou a compra da Google Play');
    expect(registros).toContain('409');
    expect(registros).not.toContain(TOKEN);
    expect(registros).not.toContain('outro-token-secreto');
  });

  it('só recusa: resultado recusada', async () => {
    const { rec, confirmar } = montar([compra()]);
    confirmar.mockRejectedValueOnce(new ErroBackend('conflito', '', 409));
    await expect(rec.reconciliar()).resolves.toBe('recusada');
  });

  it('erro inesperado do servidor não lança e não registra o token', async () => {
    const { rec, confirmar } = montar([compra()]);
    confirmar.mockRejectedValueOnce(new ErroBackend('desconhecido', '', 502));
    await expect(rec.reconciliar()).resolves.toBe('indisponivel');
    expect(JSON.stringify(registrarMock.mock.calls)).not.toContain(TOKEN);
  });

  it('falha ao consultar a Play não lança', async () => {
    const { rec, confirmar } = montar(Object.assign(new Error('x'), { code: 'E_BILLING_UNAVAILABLE' }));
    await expect(rec.reconciliar()).resolves.toBe('indisponivel');
    expect(confirmar).not.toHaveBeenCalled();
  });

  it('ignora sem sessão, fora do canal Google Play ou sem configuração', async () => {
    const semSessao = montar([compra()], { temSessao: () => false });
    await expect(semSessao.rec.reconciliar()).resolves.toBe('ignorado');
    expect(semSessao.consultar).not.toHaveBeenCalled();

    const canalProprio = montar([compra()], { obterConfiguracao: async () => ({ ...config, canal: 'mock' }) });
    await expect(canalProprio.rec.reconciliar()).resolves.toBe('ignorado');
    expect(canalProprio.consultar).not.toHaveBeenCalled();

    const semConfig = montar([compra()], { obterConfiguracao: async () => { throw new ErroBackend('rede', ''); } });
    await expect(semConfig.rec.reconciliar()).resolves.toBe('ignorado');
    expect(semConfig.confirmar).not.toHaveBeenCalled();
  });

  it('ignora quando não há ponte nativa (fora do Android)', async () => {
    const { rec, confirmar } = montar([compra()], { ponte: null });
    await expect(rec.reconciliar()).resolves.toBe('ignorado');
    expect(confirmar).not.toHaveBeenCalled();
  });

  it('para quando a conta muda no meio da execução', async () => {
    let vinculo = 'conta-1';
    const { rec, confirmar } = montar([compra()], {
      vinculo: () => vinculo,
      obterConfiguracao: async () => {
        vinculo = 'conta-2';
        return config;
      },
    });
    await expect(rec.reconciliar()).resolves.toBe('ignorado');
    expect(confirmar).not.toHaveBeenCalled();
  });

  it('execuções simultâneas compartilham uma só consulta e uma só confirmação', async () => {
    let liberar!: () => void;
    const trava = new Promise<void>((r) => { liberar = r; });
    const { rec, consultar, confirmar } = montar([compra()], { obterConfiguracao: async () => { await trava; return config; } });
    const a = rec.reconciliar();
    const b = rec.reconciliar();
    liberar();
    await expect(Promise.all([a, b])).resolves.toEqual(['confirmada', 'confirmada']);
    expect(consultar).toHaveBeenCalledTimes(1);
    expect(confirmar).toHaveBeenCalledTimes(1);
    // Terminada a execução, uma nova pode rodar.
    await rec.reconciliar();
    expect(consultar).toHaveBeenCalledTimes(2);
  });
});
