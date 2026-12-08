import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

const m = vi.hoisted(() => ({
  push: vi.fn(), replace: vi.fn(), dispensar: vi.fn(),
  recuperada: { vendaId: null as string | null },
  vendas: [] as { id: string; totalCentavos: number }[],
}));
vi.mock('expo-router', () => ({
  useRouter: () => ({ push: m.push, replace: m.replace, back: vi.fn(), canGoBack: () => false, setParams: vi.fn() }),
  useIsFocused: () => true, useFocusEffect: () => {}, useLocalSearchParams: () => ({}),
}));
vi.mock('expo-status-bar', () => ({ setStatusBarStyle: vi.fn() }));
vi.mock('react-native', async () => { const R = await import('react'); return { Pressable: 'pressable', ScrollView: (p: any) => R.createElement('scroll', p, p.children), View: (p: any) => R.createElement('view', p, p.children), StyleSheet: { create: (s: any) => s, absoluteFill: {} } }; });
vi.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
vi.mock('@/tema', () => ({ cores: new Proxy({}, { get: () => '#000' }), margemTela: 16, raio: { md: 8, lg: 16 }, sombras: { sheet: {} } }));
vi.mock('@/tema/useFoco', () => ({ useFoco: () => ({}) }));
vi.mock("@/componentes/Botao", async () => { const R = await import("react"); return { Botao: (p: any) => R.createElement("botao", p, p.children) }; });
vi.mock("@/componentes/Chip", async () => { const R = await import("react"); return { Chip: (p: any) => R.createElement("chip", p, p.children) }; });
vi.mock("@/componentes/Texto", async () => { const R = await import("react"); return { Texto: (p: any) => R.createElement("texto", p, p.children) }; });
vi.mock("@/componentes/Banner", async () => { const R = await import("react"); return { Banner: (p: any) => R.createElement("banner", p, p.children) }; });
vi.mock('@/componentes/BottomSheet', () => ({ BottomSheet: () => null }));
vi.mock('@/componentes/Icone', () => ({ Icone: () => null }));
vi.mock('@/componentes/Ilustra', () => ({ Ilustra: () => null }));
vi.mock('@/componentes/Scanner', () => ({ Scanner: () => null }));
vi.mock('@/componentes/Toast', () => ({ useToast: () => ({ mostrar: vi.fn() }) }));
vi.mock('@/diagnostico/registro', () => ({ registrar: vi.fn() }));
vi.mock('@/dados/erros', () => ({ mensagemDeFalhaLocal: () => 'falha' }));
vi.mock('@/dados/carrinho', () => ({
  useCarrinho: () => ({ itens: [], parcelas: [], concluidaId: null, vazio: true, quantidade: 0, totalCentavos: 0 }),
  useVendaRecuperada: () => ({ vendaId: m.recuperada.vendaId, dispensar: m.dispensar }),
}));
vi.mock('@/dados/hooks', () => ({
  mensagemDeBloqueio: () => '', useLicenca: () => ({ permissaoDeVenda: { permitido: true } }),
  usePreferencias: () => ({ preferencias: { pausarCameraSeg: 60 } }),
  useProdutos: () => ({ buscarPorEan: () => undefined, atalhos: [] }),
  useVendas: () => ({ vendas: m.vendas }),
}));
vi.mock("@/telas/vender/FolhaAvulso", () => ({ FolhaAvulso: () => null }));
vi.mock("@/telas/vender/FolhaNaoEncontrado", () => ({ FolhaNaoEncontrado: () => null }));
vi.mock("@/telas/vender/FolhaPeso", () => ({ FolhaPeso: () => null }));
vi.mock("@/telas/vender/ItensDoCarrinho", () => ({ ItensDoCarrinho: () => null }));
vi.mock('@/telas/vender/useAdicionar', () => ({ useAdicionar: () => vi.fn() }));
import { TelaVender } from '@/telas/vender/TelaVender';

let r: ReactTestRenderer | undefined;
(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
afterEach(async () => { if (r) await act(async () => r!.unmount()); r = undefined; });
beforeEach(() => { vi.clearAllMocks(); m.recuperada.vendaId = null; m.vendas = []; });
const banners = () => r!.root.findAll((n) => (n.type as unknown) === 'banner');
const montar = async () => { await act(async () => { r = create(React.createElement(TelaVender)); }); };

it('mostra o aviso com o valor e leva ao recibo da venda recuperada', async () => {
  m.recuperada.vendaId = 'v1'; m.vendas = [{ id: 'v1', totalCentavos: 2500 }];
  await montar();
  expect(banners()).toHaveLength(1);
  expect(banners()[0]!.props.texto).toMatch(/A venda de R\$\s25,00 foi registrada antes de o app fechar\. Não cobre de novo\./);
  await act(async () => banners()[0]!.props.acao.aoPressionar());
  expect(m.dispensar).toHaveBeenCalledTimes(1);
  expect(m.push).toHaveBeenCalledWith({ pathname: '/pagar/sucesso', params: { venda: 'v1' } });
});

it('permite dispensar o aviso sem navegar', async () => {
  m.recuperada.vendaId = 'v1'; m.vendas = [{ id: 'v1', totalCentavos: 2500 }];
  await montar();
  const botao = r!.root.findAll((n) => (n.type as unknown) === 'botao' && n.props.rotulo === 'Dispensar aviso')[0]!;
  await act(async () => botao.props.onPress());
  expect(m.dispensar).toHaveBeenCalledTimes(1); expect(m.push).not.toHaveBeenCalled();
});

it('não mostra o aviso sem venda recuperada ou quando ela não está no histórico', async () => {
  await montar(); expect(banners()).toHaveLength(0);
  m.recuperada.vendaId = 'v1'; m.vendas = [{ id: 'outra', totalCentavos: 100 }];
  await act(async () => r!.update(React.createElement(TelaVender)));
  expect(banners()).toHaveLength(0);
});
