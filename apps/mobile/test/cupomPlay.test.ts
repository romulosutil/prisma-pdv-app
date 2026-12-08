import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PLANOS, type Assinatura, type ConfiguracaoCobrancaRes } from '@pdv/shared';
import type { OfertaAssinaturaPlay } from '@/servicos/playBilling';

const m = vi.hoisted(() => {
  const configPlay: ConfiguracaoCobrancaRes = {
    modoGratuito: false,
    canal: 'google_play',
    planoPadrao: 'free',
    packageName: 'br.com.pdv.mobile',
    skuProMensal: 'prisma_pro_mensal',
  };
  return {
    configPlay,
    assinatura: null as Assinatura | null,
    toast: vi.fn(),
    replace: vi.fn(),
    confirmarCompraGooglePlay: vi.fn().mockResolvedValue(undefined),
    comprarAssinatura: vi.fn(),
    consultarOfertaAssinatura: vi.fn<(sku: string, basePlanId: string | null) => Promise<OfertaAssinaturaPlay | null>>(),
    dados: {
      relogio: {},
      listarPlanos: vi.fn(),
      backend: { modo: 'http', obterConfiguracaoCobranca: vi.fn(), ativarPlanoGratuito: vi.fn() },
    },
  };
});

vi.mock('react-native', async () => {
  const R = await import('react');
  const el = (n: string) => (p: any) => R.createElement(n, p, p.children);
  return {
    View: el('view'),
    Pressable: el('pressable'),
    AccessibilityInfo: { announceForAccessibility: vi.fn() },
    StyleSheet: { create: (s: unknown) => s },
    Platform: { OS: 'android' },
    NativeModules: {
      PdvPlayBilling: {
        comprarAssinatura: (...a: unknown[]) => (m.comprarAssinatura as any)(...a),
        consultarComprasAssinatura: vi.fn(),
        consultarOfertaAssinatura: (...a: unknown[]) => (m.consultarOfertaAssinatura as any)(...a),
      },
    },
    Linking: { openURL: vi.fn() },
  };
});
vi.mock('expo-router', () => ({ useRouter: () => ({ push: vi.fn(), replace: m.replace, back: vi.fn() }) }));
vi.mock('@/tema', () => ({
  cores: { bg: '#FFF', surface: '#F4', ink: '#14', ink2: '#4A', ink3: '#5C', line: '#E4', anil: '#1D', anilSoft: '#E8', manga: '#F5', folha: '#0E' },
  raio: { sm: 8, md: 12, lg: 20 },
  textoBotao: { S: {} },
}));
vi.mock('@/tema/useFoco', () => ({ useFoco: () => ({ aoFocar: vi.fn(), aoDesfocar: vi.fn(), anel: {} }) }));
vi.mock('@/componentes/Banner', async () => {
  const R = await import('react');
  return { Banner: (p: any) => R.createElement('banner', p, p.children) };
});
vi.mock('@/componentes/Botao', async () => {
  const R = await import('react');
  return { Botao: (p: any) => R.createElement('botao', p, p.children) };
});
vi.mock('@/componentes/Campo', async () => {
  const R = await import('react');
  return { Campo: (p: any) => R.createElement('campo', p, p.children) };
});
vi.mock('@/componentes/BottomSheet', async () => {
  const R = await import('react');
  return { BottomSheet: (p: any) => R.createElement('sheet', p, p.children) };
});
vi.mock('@/componentes/Secao', async () => {
  const R = await import('react');
  return { Secao: (p: any) => R.createElement('secao', p, p.children) };
});
vi.mock('@/componentes/StatusPill', async () => {
  const R = await import('react');
  return { StatusPill: (p: any) => R.createElement('statuspill', p, p.children) };
});
vi.mock('@/componentes/Texto', async () => {
  const R = await import('react');
  return { Texto: (p: any) => R.createElement('texto', p, p.children) };
});
vi.mock('@/componentes/BotaoIcone', () => ({ BotaoIcone: () => null }));
vi.mock('@/componentes/CabecalhoEtapa', () => ({ CabecalhoEtapa: () => null }));
vi.mock('@/componentes/Icone', () => ({ Icone: () => null }));
vi.mock('@/componentes/TelaBase', async () => {
  const R = await import('react');
  return { TelaBase: (p: any) => R.createElement('tela', null, p.children, p.rodape) };
});
vi.mock('@/componentes/Toast', () => ({ useToast: () => ({ mostrar: m.toast }) }));
vi.mock('@/dados/observavel', () => ({ useObservavel: () => 0 }));
vi.mock('@/util/cartao', () => ({ rotuloBandeira: () => 'Visa' }));
vi.mock('@/util/dinheiroFalado', () => ({ falarDinheiro: (n: number) => `${n} centavos` }));
vi.mock('@/util/statusAssinatura', () => ({
  STATUS_VISUAL: new Proxy({}, { get: () => ({ tipo: 'neutro', texto: 'Status' }) }),
}));
vi.mock('@/nucleo/rascunho', () => ({ useRascunho: () => ({ rascunho: { planoId: 'pro' }, alterar: vi.fn() }) }));
vi.mock('@/dados/hooks', () => ({
  useConta: () => ({ identidade: { contaId: 'c-1' } }),
  useAssinatura: () => ({
    assinatura: m.assinatura,
    agora: new Date('2026-11-21T12:00:00.000Z'),
    modo: 'http',
    servico: { confirmarCompraGooglePlay: m.confirmarCompraGooglePlay, ativarPlanoGratuito: vi.fn(), previaTroca: () => null },
  }),
  useDados: () => m.dados,
}));

import Planos from '../app/(onboarding)/planos';
import AssinaturaTela from '../app/(tabs)/ajustes/assinatura';
import { CampoCupom, useCupom } from '@/componentes/CampoCupom';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
let r: ReactTestRenderer;

const OFERTA_CUPOM: OfertaAssinaturaPlay = {
  productId: 'prisma_pro_mensal',
  titulo: 'Prisma Pro',
  basePlanId: 'mensal-vitalicio50',
  offerId: 'trial-7d',
  offerToken: 'tok',
  precoFormatado: 'R$ 24,95',
  precoMicros: 24_950_000,
  moeda: 'BRL',
  periodoCobranca: 'P1M',
  temTesteGratis: true,
  periodoTesteGratis: 'P7D',
  ciclosTesteGratis: 1,
  precoIntrodutorioFormatado: null,
  periodoIntrodutorio: null,
  ciclosIntrodutorio: 0,
};

const campo = () => r.root.findByType('campo' as never);
const botoes = () => r.root.findAllByType('botao' as never);
const botao = (re: RegExp) => botoes().find((b) => re.test(String(b.props.rotulo)))!;
const digitar = (v: string) => act(async () => campo().props.onChangeText(v));
const clicar = (re: RegExp) => act(async () => { await botao(re).props.onPress(); });
const json = () => JSON.stringify(r.toJSON());
const compraNativa = { purchaseToken: 'tok-123456', productId: 'prisma_pro_mensal', packageName: 'br.com.pdv.mobile' };

beforeEach(() => {
  vi.clearAllMocks();
  m.dados.listarPlanos.mockResolvedValue([PLANOS.free, PLANOS.pro]);
  m.dados.backend.obterConfiguracaoCobranca.mockResolvedValue(m.configPlay);
  m.consultarOfertaAssinatura.mockImplementation(async (_s, basePlanId) => (basePlanId ? OFERTA_CUPOM : null));
  m.comprarAssinatura.mockResolvedValue(compraNativa);
  m.assinatura = {
    id: 'a-1', contaId: 'c-1', planoId: 'free', planoAgendado: null, status: 'ativa', cartao: null, cupom: null,
    criadaEm: new Date('2026-11-01T12:00:00.000Z'), testeTerminaEm: new Date('2026-11-01T12:00:00.000Z'),
    periodoAtualInicio: new Date('2026-11-01T12:00:00.000Z'), periodoAtualFim: new Date('2036-11-01T12:00:00.000Z'),
    acessoAte: null, inadimplenteDesde: null, tentativasFalhas: 0, proximaTentativaEm: null, canceladaEm: null,
  };
});
afterEach(async () => { if (r) await act(async () => r.unmount()); });

describe('CampoCupom', () => {
  function Harness({ aoRender }: { aoRender: (e: ReturnType<typeof useCupom>) => void }) {
    const estado = useCupom({ exigirPlay: true });
    aoRender(estado);
    return React.createElement(CampoCupom, { estado, detalhe: 'Na Google Play: R$ 24,95/mês.' });
  }
  it('normaliza, aplica, invalida ao editar, remove e bloqueia código digitado sem aplicar', async () => {
    let estado!: ReturnType<typeof useCupom>;
    await act(async () => { r = create(React.createElement(Harness, { aoRender: (e) => { estado = e; } })); });
    await digitar(' vitalicio50 ');
    expect(estado.pendente).toBe(true);
    expect(estado.podeContinuar()).toBe(false);
    await act(async () => undefined);
    expect(campo().props.erro).toBe('Aplique ou remova o cupom antes de continuar.');
    await clicar(/Aplicar cupom/);
    expect(campo().props.value).toBe('VITALICIO50');
    expect(estado.cupom?.codigo).toBe('VITALICIO50');
    expect(estado.pendente).toBe(false);
    expect(json()).toContain('50% de desconto vitalício. Na Google Play: R$ 24,95/mês.');
    await digitar('VITALICIO5');
    expect(estado.cupom).toBeNull();
    await clicar(/Aplicar cupom/);
    expect(campo().props.erro).toBe('Cupom inválido. Confira o código e tente novamente.');
    await digitar('VITALICIO50');
    await clicar(/Aplicar cupom/);
    await clicar(/Remover cupom/);
    expect(campo().props.value).toBe('');
    expect(estado.cupom).toBeNull();
    expect(estado.podeContinuar()).toBe(true);
  });
});

describe('planos.tsx com cupom na Google Play', () => {
  it('compra o plano base do cupom, mostra o preço com desconto e envia codigoCupom', async () => {
    await act(async () => { r = create(React.createElement(Planos)); });
    await digitar('vitalicio50');
    await clicar(/Aplicar cupom/);
    await vi.waitFor(() => {
      expect(m.consultarOfertaAssinatura).toHaveBeenLastCalledWith('prisma_pro_mensal', 'mensal-vitalicio50');
      expect(json()).toContain('R$ 24,95');
    });
    await clicar(/Google Play/);
    expect(m.comprarAssinatura).toHaveBeenCalledWith('prisma_pro_mensal', 'c-1', 'mensal-vitalicio50');
    expect(m.confirmarCompraGooglePlay).toHaveBeenCalledWith({ ...compraNativa, codigoCupom: 'VITALICIO50' });
    expect(m.replace).toHaveBeenCalledWith('/pagamentos');
  });

  it('sem cupom não passa basePlanId nem codigoCupom', async () => {
    await act(async () => { r = create(React.createElement(Planos)); });
    await clicar(/Google Play/);
    expect(m.comprarAssinatura).toHaveBeenCalledWith('prisma_pro_mensal', 'c-1', null);
    expect(m.confirmarCompraGooglePlay).toHaveBeenCalledWith(compraNativa);
  });

  it('código digitado e não aplicado bloqueia a compra', async () => {
    await act(async () => { r = create(React.createElement(Planos)); });
    await digitar('VITALICIO50');
    await clicar(/Google Play/);
    expect(m.comprarAssinatura).not.toHaveBeenCalled();
    expect(campo().props.erro).toBe('Aplique ou remova o cupom antes de continuar.');
  });

  it('mostra mensagens amigáveis para oferta indisponível e divergência do servidor', async () => {
    await act(async () => { r = create(React.createElement(Planos)); });
    await digitar('VITALICIO50');
    await clicar(/Aplicar cupom/);
    m.comprarAssinatura.mockRejectedValueOnce(Object.assign(new Error('msg nativa'), { code: 'oferta_cupom_indisponivel' }));
    await clicar(/Google Play/);
    expect(m.toast).toHaveBeenLastCalledWith(expect.stringContaining('desconto do cupom não está disponível'), { tipo: 'erro' });
    const { ErroBackend } = await import('@/servicos/backend');
    m.confirmarCompraGooglePlay.mockRejectedValueOnce(new ErroBackend('cupom_play_divergente', '', 409));
    await clicar(/Google Play/);
    expect(m.toast).toHaveBeenLastCalledWith(expect.stringContaining('cupom não confere'), { tipo: 'erro' });
  });
});

describe('assinatura.tsx com cupom na Google Play', () => {
  it('Free compra com o plano base do cupom aplicado e envia codigoCupom', async () => {
    await act(async () => { r = create(React.createElement(AssinaturaTela)); });
    await digitar('VITALICIO50');
    await clicar(/Aplicar cupom/);
    await vi.waitFor(() => expect(m.consultarOfertaAssinatura).toHaveBeenLastCalledWith('prisma_pro_mensal', 'mensal-vitalicio50'));
    await clicar(/^Assinar/);
    expect(m.comprarAssinatura).toHaveBeenCalledWith('prisma_pro_mensal', 'c-1', 'mensal-vitalicio50');
    expect(m.confirmarCompraGooglePlay).toHaveBeenCalledWith({ ...compraNativa, codigoCupom: 'VITALICIO50' });
  });

  it('código não aplicado bloqueia; sem cupom compra sem basePlanId', async () => {
    await act(async () => { r = create(React.createElement(AssinaturaTela)); });
    await digitar('VITALICIO50');
    await clicar(/^Assinar/);
    expect(m.comprarAssinatura).not.toHaveBeenCalled();
    await digitar('');
    await clicar(/^Assinar/);
    expect(m.comprarAssinatura).toHaveBeenCalledWith('prisma_pro_mensal', 'c-1', null);
  });

  it('Pro com cupom na assinatura mostra a linha do cupom no modo Play e consulta o plano base do cupom', async () => {
    m.assinatura = { ...m.assinatura!, planoId: 'pro', cupom: { codigo: 'VITALICIO50', percentualDesconto: 50, duracao: 'vitalicio' } };
    await act(async () => { r = create(React.createElement(AssinaturaTela)); });
    await vi.waitFor(() => {
      expect(m.consultarOfertaAssinatura).toHaveBeenCalledWith('prisma_pro_mensal', 'mensal-vitalicio50');
      expect(json()).toContain('Cupom VITALICIO50: 50% de desconto vitalício');
      expect(json()).toContain('R$ 24,95 por mês');
    });
  });
});
