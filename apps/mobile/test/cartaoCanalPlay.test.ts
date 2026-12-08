import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { iniciarTeste, registrarCobrancaRecusada } from '@pdv/shared';

const m = vi.hoisted(() => ({
  canal: 'google_play' as 'google_play' | 'mock',
  modo: 'http' as 'http' | 'demo',
  replace: vi.fn(),
  config: undefined as undefined | (() => Promise<unknown>),
  backend: null as unknown as { modo: string; obterConfiguracaoCobranca: () => Promise<unknown> },
  router: null as unknown as object,
  dados: null as unknown as object,
}));

vi.mock('react-native', async () => {
  const R = await import('react');
  return { View: (p: React.PropsWithChildren) => R.createElement('view', p, p.children), StyleSheet: { create: (v: unknown) => v } };
});
vi.mock('expo-router', () => ({ useRouter: () => m.router }));
vi.mock('@/dados/hooks', () => ({
  useDados: () => m.dados,
  useConta: () => ({ perfil: { nomeResponsavel: 'Teste' } }),
  useAssinatura: () => ({ modo: m.modo, assinatura: { planoId: 'pro', planoAgendado: null, status: 'inadimplente', cartao: null }, servico: { iniciarTeste: vi.fn(), atualizarCartao: vi.fn() } }),
}));
vi.mock('@/componentes/Toast', () => ({ useToast: () => ({ mostrar: vi.fn() }) }));
vi.mock('@/nucleo/rascunho', () => ({ useRascunho: () => ({ rascunho: { planoId: 'pro' } }) }));
vi.mock('@/tema', () => ({ cores: { ink2: '#000', folha: '#080', anil: '#00f', anilSoft: '#eef' }, raio: { md: 8 } }));
vi.mock('@/componentes/CabecalhoEtapa', async () => { const R = await import('react'); return { CabecalhoEtapa: (p: object) => R.createElement('etapa', p) }; });
vi.mock('@/componentes/Botao', async () => { const R = await import('react'); return { Botao: (p: object) => R.createElement('botao', p) }; });
vi.mock('@/componentes/BotaoIcone', async () => { const R = await import('react'); return { BotaoIcone: (p: object) => R.createElement('botaoicone', p) }; });
vi.mock('@/componentes/Campo', async () => { const R = await import('react'); return { Campo: (p: object) => R.createElement('campo', p) }; });
vi.mock('@/componentes/Icone', async () => { const R = await import('react'); return { Icone: (p: object) => R.createElement('icone', p) }; });
vi.mock('@/componentes/Texto', async () => { const R = await import('react'); return { Texto: (p: React.PropsWithChildren) => R.createElement('texto', p, p.children) }; });
vi.mock('@/componentes/TelaBase', async () => { const R = await import('react'); return { TelaBase: (p: React.PropsWithChildren) => R.createElement('tela', p, p.children) }; });
vi.mock('@/componentes/FormularioCartao', async () => { const R = await import('react'); return { FormularioCartao: (p: { resumo?: React.ReactNode }) => R.createElement('formulariocartao', p, p.resumo) }; });

import AtualizarCartao from '../app/atualizar-cartao';
import Cartao from '../app/(onboarding)/cartao';
import { avisoDeAssinatura } from '@/nucleo/avisosAssinatura';
import { resolverCanalCobranca } from '@/servicos/canalCobranca';

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let r: ReactTestRenderer;
const formularios = () => r.root.findAllByType('formulariocartao' as never);
const montar = async (Tela: React.ComponentType) => {
  await act(async () => {
    r = create(React.createElement(Tela));
  });
  await act(async () => undefined);
};

beforeEach(() => {
  m.canal = 'google_play';
  m.modo = 'http';
  m.config = undefined;
  m.router = { back: vi.fn(), replace: m.replace, canGoBack: () => false };
  m.backend = { modo: m.modo, obterConfiguracaoCobranca: () => (m.config ? m.config() : Promise.resolve({ modoGratuito: false, canal: m.canal, planoPadrao: 'free', packageName: 'br.com.pdv.mobile', skuProMensal: 'prisma_pro_mensal' })) };
  m.dados = { relogio: { agora: () => new Date('2026-10-30T12:00:00Z') }, backend: m.backend };
});
afterEach(async () => {
  if (r) await act(async () => r.unmount());
  vi.clearAllMocks();
});

describe('formulário de cartão fora do fluxo da Google Play', () => {
  it('/cartao no canal Play não renderiza o formulário e volta para os planos', async () => {
    await montar(Cartao);
    expect(formularios()).toHaveLength(0);
    expect(m.replace).toHaveBeenCalledWith('/planos');
  });

  it('/atualizar-cartao no canal Play não renderiza o formulário e vai para a assinatura', async () => {
    await montar(AtualizarCartao);
    expect(formularios()).toHaveLength(0);
    expect(m.replace).toHaveBeenCalledWith('/ajustes/assinatura');
  });

  it('enquanto a configuração carrega, nenhum dos dois mostra o formulário nem redireciona', async () => {
    m.config = () => new Promise(() => undefined);
    await montar(Cartao);
    expect(formularios()).toHaveLength(0);
    expect(m.replace).not.toHaveBeenCalled();
    await act(async () => r.unmount());
    await montar(AtualizarCartao);
    expect(formularios()).toHaveLength(0);
    expect(m.replace).not.toHaveBeenCalled();
  });

  it('canal próprio mantém o formulário de cartão em ambas as telas', async () => {
    m.canal = 'mock';
    await montar(Cartao);
    expect(formularios()).toHaveLength(1);
    await act(async () => r.unmount());
    await montar(AtualizarCartao);
    expect(formularios()).toHaveLength(1);
    expect(m.replace).not.toHaveBeenCalled();
  });

  it('modo demo mantém o formulário de cartão', async () => {
    m.modo = 'demo';
    m.config = () => Promise.reject(new Error('sem API'));
    await montar(Cartao);
    expect(formularios()).toHaveLength(1);
  });
});

describe('resolverCanalCobranca', () => {
  it('a configuração do servidor manda; sem ela, API real sem cartão é Google Play', () => {
    expect(resolverCanalCobranca({ config: { canal: 'google_play' }, modo: 'demo', semCartao: false })).toBe('google_play');
    expect(resolverCanalCobranca({ config: { canal: 'mock' }, modo: 'http', semCartao: true })).toBe('proprio');
    expect(resolverCanalCobranca({ config: null, modo: 'http', semCartao: true })).toBe('google_play');
    expect(resolverCanalCobranca({ config: null, modo: 'http', semCartao: false })).toBe('proprio');
    expect(resolverCanalCobranca({ config: null, modo: 'demo', semCartao: true })).toBe('proprio');
  });
});

describe('aviso da tela Início para cobrança que falhou', () => {
  const base = new Date('2026-10-23T15:00:00.000Z');
  const teste = iniciarTeste({ id: 'a', contaId: 'c', planoId: 'pro', cartao: { bandeira: 'visa', ultimos4: '4242', fingerprint: 'fp' }, agora: base });
  const inadimplente = registrarCobrancaRecusada(teste, new Date(base.getTime() + 7 * 86_400_000));
  const agora = new Date(base.getTime() + 8 * 86_400_000);

  it('no canal Play nunca leva a /atualizar-cartao', () => {
    const aviso = avisoDeAssinatura(inadimplente, agora, { canalGooglePlay: true });
    expect(aviso?.acao.destino).toBe('/ajustes/assinatura');
    expect(aviso?.acao.rotulo).toBe('Gerenciar na Google Play');
    expect(aviso?.texto).not.toContain('cartão');
  });

  it('no canal próprio segue levando a /atualizar-cartao', () => {
    expect(avisoDeAssinatura(inadimplente, agora)?.acao).toEqual({ rotulo: 'Atualizar cartão', destino: '/atualizar-cartao' });
    expect(avisoDeAssinatura(inadimplente, agora, { canalGooglePlay: false })?.acao.destino).toBe('/atualizar-cartao');
  });
});
