import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { iniciarTeste, cancelar, PLANOS, planoMinimoPara, type Assinatura, type ConfiguracaoCobrancaRes } from '@pdv/shared';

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
    oferta: null as Record<string, unknown> | null,
    toast: vi.fn(),
    servico: {
      ativarPlanoGratuito: vi.fn(),
      confirmarCompraGooglePlay: vi.fn(),
      restaurarCompraGooglePlay: vi.fn(),
      marcarCompraPendentePlay: vi.fn(),
      reconciliarComprasPlay: vi.fn(),
      previaTroca: () => null,
      reativar: vi.fn(),
    },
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
vi.mock('expo-router', () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn() }) }));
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
vi.mock('@/dados/hooks', () => {
  const dados = {
    relogio: {},
    listarPlanos: () => Promise.resolve([]),
    backend: { modo: 'http', obterConfiguracaoCobranca: () => Promise.resolve(m.configPlay), ativarPlanoGratuito: vi.fn() },
  };
  return {
    useConta: () => ({ identidade: { contaId: 'c-1' } }),
    useAssinatura: () => ({ assinatura: m.assinatura, agora: new Date('2026-11-21T12:00:00.000Z'), modo: 'http', servico: m.servico, compraPendentePlay: false }),
    useDados: () => dados,
  };
});

import AssinaturaTela from '../app/(tabs)/ajustes/assinatura';
import { avisoDeAssinatura } from '@/nucleo/avisosAssinatura';
import { respostaDaVerificacaoPlay } from '@/servicos/fluxoCompraPlay';
import { FolhaUpgrade } from '@/telas/pagar/FolhaUpgrade';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
let r: ReactTestRenderer;

const agoraAviso = new Date('2026-10-23T15:00:00.000Z');
const cartao = { bandeira: 'visa' as const, ultimos4: '4242', fingerprint: 'fp' };
const teste = (): Assinatura => iniciarTeste({ id: 'a', contaId: 'c', planoId: 'pro', cartao, agora: agoraAviso });
const dias = (n: number) => new Date(agoraAviso.getTime() + n * 86_400_000);

const ofertaPlay = {
  productId: 'prisma_pro_mensal', titulo: 'Pro', basePlanId: 'mensal', offerId: null, offerToken: 'tok',
  precoFormatado: 'R$ 31,50', precoMicros: 31_500_000, moeda: 'BRL', periodoCobranca: 'P1M',
  temTesteGratis: false, periodoTesteGratis: null, ciclosTesteGratis: 0,
  precoIntrodutorioFormatado: null, periodoIntrodutorio: null, ciclosIntrodutorio: 0,
};

const montar = async (el: React.ReactElement) => {
  await act(async () => {
    r = create(el);
  });
  await act(async () => undefined);
  await act(async () => undefined);
};
const json = () => JSON.stringify(r.toJSON());
const textos = (): string[] =>
  r.root.findAllByType('texto' as never).map((t) => [t.props.children].flat().join(''));
const textoCom = (trecho: string) => textos().find((t) => t.includes(trecho));

const proPlay = (extra: Partial<Assinatura> = {}): Assinatura => ({
  id: 'a-1', contaId: 'c-1', planoId: 'pro', planoAgendado: null, status: 'ativa', cartao: null, cupom: null,
  criadaEm: new Date('2026-11-01T12:00:00.000Z'), testeTerminaEm: new Date('2026-11-08T12:00:00.000Z'),
  periodoAtualInicio: new Date('2026-11-01T12:00:00.000Z'), periodoAtualFim: new Date('2026-12-01T12:00:00.000Z'),
  acessoAte: null, inadimplenteDesde: null, tentativasFalhas: 0, proximaTentativaEm: null, canceladaEm: null,
  ...extra,
});

beforeEach(() => {
  vi.clearAllMocks();
  m.configPlay.canal = 'google_play';
  m.rnPlatformOS = 'android';
  m.oferta = null;
  m.nativeModules = {
    PdvPlayBilling: {
      comprarAssinatura: vi.fn(),
      consultarComprasAssinatura: vi.fn().mockResolvedValue([]),
      consultarOfertaAssinatura: vi.fn(async () => m.oferta),
    },
  };
  m.servico.reconciliarComprasPlay.mockResolvedValue('sem_compra');
  m.assinatura = proPlay();
});

afterEach(async () => {
  if (r) await act(async () => r.unmount());
});

describe('avisoDeAssinatura no canal Google Play', () => {
  it('fim do teste: sem preço nem "cobraremos"; no cartão continua igual', () => {
    const play = avisoDeAssinatura(teste(), dias(5), { canalGooglePlay: true });
    expect(play?.texto).toBe('Seu teste grátis termina em 2 dias. Depois, a Google Play renova a assinatura Pro automaticamente, a menos que você cancele.');
    expect(play?.texto).not.toContain('cobraremos');
    expect(play?.texto).not.toContain('R$');
    expect(play?.acao).toEqual({ rotulo: 'Gerenciar na Google Play', destino: '/ajustes/assinatura' });

    const cartaoAviso = avisoDeAssinatura(teste(), dias(5));
    expect(cartaoAviso?.texto).toContain('cobraremos R$');
    expect(cartaoAviso?.acao.rotulo).toBe('Ver assinatura');
  });

  it('"termina em" leva à Google Play e o cartão continua com Reativar', () => {
    const cancelada = cancelar(teste(), dias(1));
    const play = avisoDeAssinatura(cancelada, dias(2), { canalGooglePlay: true });
    expect(play?.texto).toBe('Sua assinatura Pro termina em 30/10. Para continuar, reative pela Google Play.');
    expect(play?.acao).toEqual({ rotulo: 'Gerenciar na Google Play', destino: '/ajustes/assinatura' });

    const cartaoAviso = avisoDeAssinatura(cancelada, dias(2));
    expect(cartaoAviso?.acao.rotulo).toBe('Reativar');
    expect(cartaoAviso?.texto).toContain('Reative para continuar vendendo');
  });
});

describe('Ajustes > Assinatura no canal Google Play', () => {
  it('com oferta mostra a renovação automática pela Play com o preço da oferta', async () => {
    m.oferta = ofertaPlay;
    await montar(React.createElement(AssinaturaTela));
    expect(textoCom('Renovação automática pela Google Play')).toBe('Renovação automática pela Google Play em 01/12/2026: R$ 31,50 por mês.');
    expect(json()).not.toContain('Próxima cobrança');
  });

  it('sem oferta não mostra valor local na linha de renovação', async () => {
    await montar(React.createElement(AssinaturaTela));
    const linha = textoCom('Renovação automática pela Google Play');
    expect(linha).toBe('Renovação automática pela Google Play em 01/12/2026. O valor aparece na Play Store.');
    expect(linha).not.toContain('R$');
  });

  it('teste grátis mostra até quando e que a Play cobra depois', async () => {
    m.oferta = ofertaPlay;
    m.assinatura = proPlay({ status: 'em_teste' });
    await montar(React.createElement(AssinaturaTela));
    expect(textoCom('Teste grátis até')).toBe('Teste grátis até 08/11/2026. Depois, a Google Play cobra R$ 31,50 por mês.');
    expect(json()).not.toContain('Primeira cobrança');
  });

  it('inadimplente mostra a data final da carência de 7 dias', async () => {
    m.assinatura = proPlay({ status: 'inadimplente', inadimplenteDesde: new Date('2026-11-20T12:00:00.000Z') });
    await montar(React.createElement(AssinaturaTela));
    expect(textoCom('A Google Play está tentando cobrar de novo')).toBe(
      'A Google Play está tentando cobrar de novo. Regularize a forma de pagamento na Play Store até 27/11/2026 para não perder o acesso.',
    );
  });

  it('cancelada com acesso orienta a reativar pela Play', async () => {
    m.assinatura = proPlay({ status: 'cancelada', acessoAte: new Date('2026-12-01T12:00:00.000Z') });
    await montar(React.createElement(AssinaturaTela));
    expect(textoCom('Você tem acesso até')).toBe('Você tem acesso até 01/12/2026. Para continuar, reative pela Google Play.');
  });

  it('não mostra "Na renovação o plano muda" na Play, mas mostra no cartão', async () => {
    m.assinatura = proPlay({ planoAgendado: 'free' });
    await montar(React.createElement(AssinaturaTela));
    expect(json()).not.toContain('Na renovação o plano muda');

    await act(async () => r.unmount());
    m.configPlay.canal = 'mock';
    await montar(React.createElement(AssinaturaTela));
    expect(json()).toContain('Na renovação o plano muda para');
  });

  it('orienta cancelamento, forma de pagamento e reembolso pela Play', async () => {
    await montar(React.createElement(AssinaturaTela));
    expect(textoCom('Para cancelar, trocar a forma de pagamento ou pedir reembolso')).toBe(
      'Para cancelar, trocar a forma de pagamento ou pedir reembolso, gerencie a assinatura na Google Play. Cancelando, o Pro continua até o fim do período já pago.',
    );
  });
});

describe('FolhaUpgrade', () => {
  it('não cita o plano Negócio, que não é vendido', async () => {
    await montar(React.createElement(FolhaUpgrade, { visivel: true, onFechar: vi.fn() }));
    expect(json()).not.toContain('Negócio');
    const folha = r.root.findByType('sheet' as never);
    expect(folha.props.titulo).toBe(`Cartão por aproximação é do plano ${PLANOS[planoMinimoPara('integracao_pagamentos')].nome}`);
  });
});

describe('compra não confirmada', () => {
  it('a mensagem orienta o suporte e pede o ID do pedido da Google Play', () => {
    const resposta = respostaDaVerificacaoPlay('recusada');
    expect(resposta.mensagem).toContain('ID do pedido (GPA');
    expect(resposta.mensagem).toContain('Ajustes › Suporte e privacidade');
    expect(resposta.mensagem).toContain('até 3 dias');
    expect(resposta.tom).toBe('erro');
  });
});
