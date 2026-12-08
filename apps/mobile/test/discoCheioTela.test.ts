import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

const m = vi.hoisted(() => ({ registrar: vi.fn(), toast: vi.fn(), voltar: vi.fn(), replace: vi.fn() }));
vi.mock('expo-router', () => ({ useRouter: () => ({ replace: m.replace, push: vi.fn() }), useLocalSearchParams: () => ({ tipo: 'suprimento' }) }));
vi.mock('react-native', async () => { const R = await import('react'); return { Pressable: 'pressable', View: (p: any) => R.createElement('view', p, p.children), StyleSheet: { create: (s: any) => s } }; });
vi.mock('@/tema/useFoco', () => ({ useFoco: () => ({}) }));
vi.mock('@/componentes/BottomSheet', () => ({ BottomSheet: ({ visivel, children }: any) => visivel ? children : null }));
vi.mock('@/componentes/EntradaDeValor', () => ({ EntradaDeValor: 'entrada' }));
vi.mock('@/tema', () => ({ cores: { ink2: 'ink', surface: 's', folha: 'f', folhaSoft: 'f', anil: 'a', anilSoft: 'a', pitanga: 'p', pitangaSoft: 'p' }, raio: { md: 8 } }));
vi.mock('@/util/useVoltar', () => ({ useVoltar: () => m.voltar }));
const dados = { pode: () => true };
vi.mock('@/dados/hooks', () => ({ useDados: () => dados, useConta: () => ({ identidade: { operadorId: 'op', aparelhoId: 'ap' } }), useCaixa: () => ({ caixa: { id: 'caixa', movimentos: [], abertura: { trocoInicialCentavos: 715 } }, registrarMovimento: m.registrar }), useResumoDoDia: () => ({ esperadoNaGavetaCentavos: 1000 }), useLicenca: () => ({ podeUsar: () => true }) }));
vi.mock('@/componentes/Botao', async () => { const R = await import('react'); return { Botao: (p: any) => R.createElement('botao', p) }; });
vi.mock('@/componentes/Campo', async () => { const R = await import('react'); return { Campo: (p: any) => R.createElement('campo', p) }; });
vi.mock('@/componentes/Texto', async () => { const R = await import('react'); return { Texto: (p: any) => R.createElement('texto', p, p.children) }; });
vi.mock('@/componentes/TelaBase', async () => { const R = await import('react'); return { TelaBase: (p: any) => R.createElement('tela', null, p.children) }; });
vi.mock('@/componentes/CabecalhoTela', async () => { const R = await import('react'); return { CabecalhoTela: (p: any) => R.createElement('cabecalho', p) }; });
vi.mock('@/componentes/Segmentado', async () => { const R = await import('react'); return { Segmentado: (p: any) => R.createElement('segmentado', p) }; });
vi.mock('@/componentes/Confirmacao', async () => { const R = await import('react'); return { Confirmacao: (p: any) => R.createElement('confirmacao', p) }; });
vi.mock('@/componentes/Banner', () => ({ Banner: () => null }));
vi.mock('@/componentes/Icone', () => ({ Icone: () => null }));
vi.mock('@/componentes/Toast', () => ({ useToast: () => ({ mostrar: m.toast }) }));
vi.mock('@/telas/caixa/icones', () => ({ IconeCaixa: () => null }));
vi.mock('@/telas/caixa/LinhaValor', () => ({ LinhaValor: () => null }));
vi.mock('@/telas/caixa/TelaDeValor', async () => { const R = await import('react'); return { TelaDeValor: (p: any) => R.createElement('valor', p, p.depois) }; });
import { ErroArmazenamento } from '@/dados/erros';
import { MovimentoDeCaixa } from '@/telas/caixa/MovimentoDeCaixa';

let r: ReactTestRenderer;
(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
afterEach(async () => { if (r) await act(async () => r.unmount()); });
beforeEach(() => vi.resetAllMocks());

it('gravação com disco cheio mostra o aviso em português e não sai da tela', async () => {
  m.registrar.mockRejectedValue(new ErroArmazenamento('disco_cheio', undefined, new Error('Error code 13: database or disk is full')));
  await act(async () => { r = create(React.createElement(MovimentoDeCaixa)); });
  const valor = () => r.root.findAll((n) => n.type === ('valor' as any))[0]!;
  await act(async () => valor().props.onChange(100));
  await act(async () => valor().props.acao.onPress());
  expect(m.registrar).toHaveBeenCalledTimes(1);
  expect(m.toast).toHaveBeenCalledWith('Sem espaço no aparelho. Nada foi salvo; libere espaço e tente de novo.', { tipo: 'erro' });
  expect(m.replace).not.toHaveBeenCalled();
  expect(valor()).toBeDefined();
});
