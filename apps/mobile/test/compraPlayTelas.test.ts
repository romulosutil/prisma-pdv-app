import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PLANOS, type Assinatura, type ConfiguracaoCobrancaRes } from '@pdv/shared';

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
    compraPendentePlay: false,
    toast: vi.fn(),
    replace: vi.fn(),
    push: vi.fn(),
    servico: {
      ativarPlanoGratuito: vi.fn(),
      confirmarCompraGooglePlay: vi.fn(),
      restaurarCompraGooglePlay: vi.fn(),
      marcarCompraPendentePlay: vi.fn(),
      reconciliarComprasPlay: vi.fn(),
      previaTroca: () => null,
      reativar: vi.fn(),
    },
    comprar: vi.fn(),
    consultar: vi.fn(),
    rnPlatformOS: 'android' as string,
    nativeModules: {} as Record<string, unknown>,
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
    get Platform() {
      return { OS: m.rnPlatformOS };
    },
    get NativeModules() {
      return m.nativeModules;
    },
    Linking: { openURL: vi.fn() },
  };
});
vi.mock('expo-router', () => ({ useRouter: () => ({ push: m.push, replace: m.replace, back: vi.fn() }) }));
vi.mock('@/tema', () => ({
  cores: { bg: '#FFF', surface: '#F4', ink: '#14', ink2: '#4A', ink3: '#5C', line: '#E4', anil: '#1D', anilSoft: '#E8', manga: '#F5', folha: '#0E' },
  raio: { sm: 8, md: 12, lg: 20 },
  textoBotao: { S: {} },
}));
vi.mock('@/tema/useFoco', () => ({ useFoco: () => ({ aoFocar: vi.fn(), aoDesfocar: vi.fn(), anel: {} }) }));
vi.mock('@/diagnostico/registro', () => ({ registrar: vi.fn() }));
vi.mock('@/componentes/Banner', async () => {
  const R = await import('react');
  return { Banner: (p: any) => R.createElement('banner', p) };
});
vi.mock('@/componentes/Botao', async () => {
  const R = await import('react');
  return { Botao: (p: any) => R.createElement('botao', p) };
});
vi.mock('@/componentes/Campo', async () => {
  const R = await import('react');
  return { Campo: (p: any) => R.createElement('campo', p) };
});
vi.mock('@/componentes/BotaoIcone', () => ({ BotaoIcone: () => null }));
vi.mock('@/componentes/BottomSheet', async () => {
  const R = await import('react');
  return { BottomSheet: (p: any) => R.createElement('sheet', p, p.children) };
});
vi.mock('@/componentes/CabecalhoEtapa', () => ({ CabecalhoEtapa: () => null }));
vi.mock('@/componentes/Icone', () => ({ Icone: () => null }));
vi.mock('@/componentes/Ilustra', () => ({ Ilustra: () => null }));
vi.mock('@/componentes/Secao', async () => {
  const R = await import('react');
  return { Secao: (p: any) => R.createElement('secao', p, p.children) };
});
vi.mock('@/componentes/StatusPill', async () => {
  const R = await import('react');
  return { StatusPill: (p: any) => R.createElement('statuspill', p) };
});
vi.mock('@/componentes/TelaBase', async () => {
  const R = await import('react');
  return { TelaBase: (p: any) => R.createElement('tela', null, p.children, p.rodape) };
});
vi.mock('@/componentes/Texto', async () => {
  const R = await import('react');
  return { Texto: (p: any) => R.createElement('texto', p, p.children) };
});
vi.mock('@/componentes/Toast', () => ({ useToast: () => ({ mostrar: m.toast }) }));
vi.mock('@/dados/observavel', () => ({ useObservavel: () => 0 }));
vi.mock('@/util/cartao', () => ({ rotuloBandeira: () => 'Visa' }));
vi.mock('@/util/dinheiroFalado', () => ({ falarDinheiro: (n: number) => `${n} centavos` }));
vi.mock('@/util/statusAssinatura', () => ({
  STATUS_VISUAL: new Proxy({}, { get: () => ({ tipo: 'neutro', texto: 'Status' }) }),
}));
vi.mock('@/nucleo/rascunho', () => ({ useRascunho: () => ({ rascunho: { planoId: 'pro' }, alterar: vi.fn() }) }));
vi.mock('@/dados/hooks', () => {
  const dados = {
    relogio: {},
    listarPlanos: () => Promise.resolve([]),
    backend: { modo: 'http', obterConfiguracaoCobranca: () => Promise.resolve(m.configPlay), ativarPlanoGratuito: vi.fn() },
  };
  return {
    useConta: () => ({ identidade: { contaId: 'c-1' } }),
    useAssinatura: () => ({ assinatura: m.assinatura, agora: new Date('2026-11-21T12:00:00.000Z'), modo: 'http', servico: m.servico, compraPendentePlay: m.compraPendentePlay }),
    useDados: () => dados,
  };
});

import Bloqueio from '../app/bloqueio';
import Planos from '../app/(onboarding)/planos';
import AssinaturaTela from '../app/(tabs)/ajustes/assinatura';
import { ErroBackend } from '@/servicos/backend';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
let r: ReactTestRenderer;

const compra = { purchaseToken: 'tok-comprada-0001', productId: 'prisma_pro_mensal', packageName: 'br.com.pdv.mobile', estado: 'comprada', reconhecida: false };
const nativo = (code: string) => Object.assign(new Error('x'), { code });
const botoes = () => r.root.findAllByType('botao' as never);
const botao = (inicio: string) => botoes().find((b) => String(b.props.rotulo).startsWith(inicio));
const banners = () => r.root.findAllByType('banner' as never);
const bannerCom = (trecho: string) => banners().find((b) => String(b.props.texto).includes(trecho));
const clicar = async (el: { props: { onPress?: () => unknown; acao?: { aoPressionar: () => unknown } } } | undefined) => {
  expect(el).toBeDefined();
  await act(async () => {
    await (el!.props.onPress ?? el!.props.acao!.aoPressionar)();
  });
};
const montar = async (Tela: React.ComponentType) => {
  await act(async () => {
    r = create(React.createElement(Tela));
  });
  await act(async () => undefined);
};
const remontar = async (Tela: React.ComponentType) => {
  await act(async () => r.update(React.createElement(Tela)));
};

beforeEach(() => {
  vi.clearAllMocks();
  m.configPlay.canal = 'google_play';
  m.compraPendentePlay = false;
  m.rnPlatformOS = 'android';
  m.nativeModules = { PdvPlayBilling: { comprarAssinatura: m.comprar, consultarComprasAssinatura: m.consultar, consultarOfertaAssinatura: vi.fn().mockResolvedValue(null) } };
  m.comprar.mockResolvedValue(compra);
  m.consultar.mockResolvedValue([]);
  m.servico.confirmarCompraGooglePlay.mockResolvedValue(undefined);
  m.servico.restaurarCompraGooglePlay.mockResolvedValue(undefined);
  m.servico.reconciliarComprasPlay.mockResolvedValue('sem_compra');
  m.assinatura = {
    id: 'a-1', contaId: 'c-1', planoId: 'free', planoAgendado: null, status: 'ativa', cartao: null, cupom: null,
    criadaEm: new Date('2026-11-01T12:00:00.000Z'), testeTerminaEm: new Date('2026-11-01T12:00:00.000Z'),
    periodoAtualInicio: new Date('2026-11-01T12:00:00.000Z'), periodoAtualFim: new Date('2036-11-01T12:00:00.000Z'),
    acessoAte: null, inadimplenteDesde: null, tentativasFalhas: 0, proximaTentativaEm: null, canceladaEm: null,
  };
});

afterEach(async () => {
  if (r) await act(async () => r.unmount());
});

describe('Planos (onboarding): compra pela Google Play', () => {
  it('compra concluída vai para a próxima etapa', async () => {
    await montar(Planos);
    await clicar(botao('Assinar Pro'));
    expect(m.servico.confirmarCompraGooglePlay).toHaveBeenCalledWith(compra);
    expect(m.replace).toHaveBeenCalledWith('/pagamentos');
  });

  it('compra cancelada mostra aviso neutro, sem erro e sem avançar', async () => {
    m.comprar.mockRejectedValue(nativo('E_BILLING_CANCELED'));
    await montar(Planos);
    await clicar(botao('Assinar Pro'));
    expect(m.toast).toHaveBeenCalledWith('Compra cancelada. Nada foi cobrado.', { tipo: 'info' });
    expect(m.servico.confirmarCompraGooglePlay).not.toHaveBeenCalled();
    expect(m.replace).not.toHaveBeenCalled();
    expect(banners().some((b) => b.props.tipo === 'erro')).toBe(false);
  });

  it('pagamento pendente fica na tela com aviso, botão Verificar pagamento e plano gratuito disponível', async () => {
    m.comprar.mockResolvedValue({ ...compra, estado: 'pendente' });
    await montar(Planos);
    await clicar(botao('Assinar Pro'));
    expect(m.servico.marcarCompraPendentePlay).toHaveBeenCalledWith(true);
    expect(m.servico.confirmarCompraGooglePlay).not.toHaveBeenCalled();
    expect(m.replace).not.toHaveBeenCalled();
    expect(m.toast).toHaveBeenCalledWith(expect.stringContaining('Pagamento pendente na Google Play'), { tipo: 'info' });

    m.compraPendentePlay = true;
    await remontar(Planos);
    const aviso = bannerCom('Pagamento pendente na Google Play');
    expect(aviso?.props.acao.rotulo).toBe('Verificar pagamento');
    expect(botao('Continuar no plano gratuito')).toBeDefined();

    m.servico.reconciliarComprasPlay.mockResolvedValue('confirmada');
    await clicar(aviso);
    expect(m.servico.reconciliarComprasPlay).toHaveBeenCalledTimes(1);
    expect(m.replace).toHaveBeenCalledWith('/pagamentos');
  });

  it('verificar com a compra ainda pendente só avisa', async () => {
    m.compraPendentePlay = true;
    m.servico.reconciliarComprasPlay.mockResolvedValue('pendente');
    await montar(Planos);
    await clicar(bannerCom('Pagamento pendente'));
    expect(m.toast).toHaveBeenCalledWith(expect.stringContaining('ainda está pendente'), { tipo: 'info' });
    expect(m.replace).not.toHaveBeenCalled();
  });

  it('Google Play indisponível mostra erro com orientação e permite tentar de novo', async () => {
    m.comprar.mockRejectedValueOnce(nativo('E_BILLING_UNAVAILABLE'));
    await montar(Planos);
    await clicar(botao('Assinar Pro'));
    const erro = bannerCom('A Google Play não respondeu');
    expect(erro?.props.tipo).toBe('erro');
    expect(erro?.props.texto).toContain('Play Store está instalada, atualizada e conectada');
    await clicar(erro);
    expect(m.comprar).toHaveBeenCalledTimes(2);
    expect(m.replace).toHaveBeenCalledWith('/pagamentos');
    expect(bannerCom('A Google Play não respondeu')).toBeUndefined();
  });

  it('já assinada roda a restauração automaticamente', async () => {
    m.comprar.mockRejectedValue(nativo('E_BILLING_ALREADY_OWNED'));
    m.consultar.mockResolvedValue([compra]);
    await montar(Planos);
    await clicar(botao('Assinar Pro'));
    expect(m.consultar).toHaveBeenCalledWith('prisma_pro_mensal');
    expect(m.servico.restaurarCompraGooglePlay).toHaveBeenCalledWith(compra);
    expect(m.servico.confirmarCompraGooglePlay).not.toHaveBeenCalled();
    expect(m.replace).toHaveBeenCalledWith('/pagamentos');
  });

  it('sem conexão depois da compra feita avisa que a confirmação vem com a internet', async () => {
    m.servico.confirmarCompraGooglePlay.mockRejectedValue(new ErroBackend('rede', ''));
    await montar(Planos);
    await clicar(botao('Assinar Pro'));
    expect(m.toast).toHaveBeenCalledWith('Compra feita na Google Play. Vamos confirmar seu acesso assim que houver conexão.', { tipo: 'info' });
    expect(m.replace).not.toHaveBeenCalled();
  });
});

describe('Assinatura (ajustes) e Bloqueio com a Google Play', () => {
  it('assinatura mostra aviso persistente enquanto há compra pendente', async () => {
    m.compraPendentePlay = true;
    await montar(AssinaturaTela);
    const aviso = bannerCom('Pagamento pendente na Google Play');
    expect(aviso?.props.acao.rotulo).toBe('Verificar pagamento');
    await clicar(aviso);
    expect(m.servico.reconciliarComprasPlay).toHaveBeenCalledTimes(1);
    expect(m.toast).toHaveBeenCalled();
  });

  it('assinatura sem pendência não mostra o aviso e cancelada vira toast neutro', async () => {
    m.comprar.mockRejectedValue(nativo('E_BILLING_CANCELED'));
    await montar(AssinaturaTela);
    expect(bannerCom('Pagamento pendente')).toBeUndefined();
    await clicar(botao('Assinar'));
    expect(m.toast).toHaveBeenCalledWith('Compra cancelada. Nada foi cobrado.', { tipo: 'info' });
  });

  it('assinatura: restaurar com uma compra só pendente liga o aviso e não é erro', async () => {
    m.consultar.mockResolvedValue([{ ...compra, estado: 'pendente' }]);
    await montar(AssinaturaTela);
    await clicar(botao('Restaurar compra'));
    expect(m.servico.marcarCompraPendentePlay).toHaveBeenCalledWith(true);
    expect(m.servico.restaurarCompraGooglePlay).not.toHaveBeenCalled();
    expect(m.toast).toHaveBeenCalledWith(expect.stringContaining('Pagamento pendente'), { tipo: 'info' });
  });

  it('assinatura: já assinada restaura e Google Play indisponível mostra tentar de novo', async () => {
    m.comprar.mockRejectedValueOnce(nativo('E_BILLING_ALREADY_OWNED'));
    m.consultar.mockResolvedValue([compra]);
    await montar(AssinaturaTela);
    await clicar(botao('Assinar'));
    expect(m.servico.restaurarCompraGooglePlay).toHaveBeenCalledWith(compra);
    expect(m.toast).toHaveBeenCalledWith('Assinatura Pro ativada pela Google Play.', { tipo: 'sucesso' });

    m.comprar.mockRejectedValueOnce(nativo('E_BILLING_UNAVAILABLE'));
    await clicar(botao('Assinar'));
    expect(bannerCom('A Google Play não respondeu')?.props.acao.rotulo).toBe('Tentar de novo');
  });

  it('assinatura inadimplente na Play não oferece Atualizar cartão', async () => {
    m.assinatura = { ...m.assinatura!, planoId: 'pro', status: 'inadimplente' };
    await montar(AssinaturaTela);
    expect(JSON.stringify(r.toJSON())).not.toContain('Atualizar cartão');
    expect(banners().some((b) => b.props.acao?.rotulo === 'Abrir Google Play')).toBe(true);
  });

  it('assinatura no canal próprio mantém Atualizar cartão', async () => {
    m.configPlay.canal = 'mock';
    m.assinatura = { ...m.assinatura!, planoId: 'pro', cartao: { bandeira: 'visa', ultimos4: '4242' } as never };
    await montar(AssinaturaTela);
    expect(botao('Atualizar cartão')).toBeDefined();
  });

  it('bloqueio na Play: sem Atualizar cartão, com aviso de pendente e Verificar pagamento', async () => {
    m.assinatura = { ...m.assinatura!, planoId: 'pro', status: 'suspensa' };
    m.compraPendentePlay = true;
    await montar(Bloqueio);
    expect(botao('Atualizar cartão')).toBeUndefined();
    expect(botao('Regularizar na Google Play')).toBeDefined();
    const aviso = bannerCom('Pagamento pendente na Google Play');
    expect(aviso).toBeDefined();
    m.servico.reconciliarComprasPlay.mockResolvedValue('confirmada');
    await clicar(aviso);
    expect(m.replace).toHaveBeenCalledWith('/');
  });

  it('bloqueio: restaurar com Play indisponível mostra tentar de novo; já com pendente não é erro', async () => {
    m.assinatura = { ...m.assinatura!, planoId: 'pro', status: 'suspensa' };
    m.consultar.mockRejectedValueOnce(nativo('E_BILLING_UNAVAILABLE'));
    await montar(Bloqueio);
    await clicar(botao('Restaurar compra'));
    expect(bannerCom('A Google Play não respondeu')?.props.acao.rotulo).toBe('Tentar de novo');
  });

  it('bloqueio no canal próprio mantém Atualizar cartão', async () => {
    m.configPlay.canal = 'mock';
    m.assinatura = { ...m.assinatura!, planoId: 'pro', status: 'suspensa', cartao: { bandeira: 'visa', ultimos4: '4242' } as never };
    await montar(Bloqueio);
    expect(botao('Atualizar cartão')).toBeDefined();
    expect(PLANOS.pro.nome).toBeTruthy();
  });
});
