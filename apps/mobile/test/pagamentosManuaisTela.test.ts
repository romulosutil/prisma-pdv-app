import { DatabaseSync } from 'node:sqlite';
import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const m = vi.hoisted(() => ({
  push: vi.fn(), replace: vi.fn(), dismissTo: vi.fn(), back: vi.fn(), mostrar: vi.fn(),
  params: {} as Record<string, string>,
  dados: null as any,
  vendas: [] as any[],
}));

vi.mock('expo-router', () => ({
  useRouter: () => ({ push: m.push, replace: m.replace, dismissTo: m.dismissTo, back: m.back }),
  useLocalSearchParams: () => m.params,
  Redirect: (p: any) => `redirect:${p.href}`,
}));
vi.mock('expo-clipboard', () => ({ setStringAsync: vi.fn() }));
vi.mock('react-native', async () => {
  const R = await import('react');
  return {
    Pressable: (p: any) => R.createElement('pressable', p, p.children), View: (p: any) => R.createElement('view', p, p.children),
    StyleSheet: { create: (s: any) => s }, Platform: { OS: 'web' }, Linking: { openURL: vi.fn() },
    AccessibilityInfo: { announceForAccessibility: vi.fn() }, BackHandler: { addEventListener: () => ({ remove: vi.fn() }) },
    Share: { share: vi.fn(async () => ({})) },
  };
});
vi.mock('@/tema', () => ({
  cores: new Proxy({}, { get: () => '#000' }), raio: { sm: 4, md: 8, lg: 16 }, textoBotao: { S: {}, M: {}, L: {} }, legendaForte: {}, margemTela: 16, sombras: {},
}));
vi.mock('@/tema/useFoco', () => ({ useFoco: () => ({ aoFocar: vi.fn(), aoDesfocar: vi.fn(), anel: {} }) }));
const { simples } = vi.hoisted(() => ({
  simples: (tag: string) => async () => { const R = await import('react'); return (p: any) => R.createElement(tag, p, p.children); },
}));
vi.mock('@/componentes/Botao', async () => ({ Botao: await simples('botao')() }));
vi.mock('@/componentes/Banner', async () => ({ Banner: await simples('banner')() }));
vi.mock('@/componentes/BottomSheet', async () => ({ BottomSheet: await simples('folha')() }));
vi.mock('@/componentes/Campo', async () => ({ Campo: await simples('campo')() }));
vi.mock('@/componentes/CampoDinheiro', async () => ({ CampoDinheiro: await simples('campodinheiro')() }));
vi.mock('@/componentes/Chip', async () => ({ Chip: await simples('chip')() }));
vi.mock('@/componentes/Dinheiro', async () => ({ Dinheiro: await simples('dinheiro')() }));
vi.mock('@/componentes/Icone', () => ({ Icone: () => null }));
vi.mock('@/componentes/Ilustra', () => ({ Ilustra: () => null }));
vi.mock('@/componentes/BotaoIcone', () => ({ BotaoIcone: () => null }));
vi.mock('@/componentes/Segmentado', async () => ({ Segmentado: await simples('segmentado')() }));
vi.mock('@/componentes/StatusPill', () => ({ StatusPill: () => null }));
vi.mock('@/componentes/TecladoNumerico', () => ({ TecladoNumerico: () => null }));
vi.mock('@/componentes/Texto', async () => ({ Texto: await simples('texto')() }));
vi.mock('@/componentes/TelaBase', async () => { const R = await import('react'); return { TelaBase: (p: any) => R.createElement('telabase', null, p.children, p.rodape) }; });
vi.mock('@/componentes/Toast', () => ({ useToast: () => ({ mostrar: m.mostrar }) }));
vi.mock('@/diagnostico/registro', () => ({ registrar: vi.fn(), salvarAgora: vi.fn() }));
vi.mock('@/dados/tapPendente', () => ({ salvarTapPendente: vi.fn() }));
vi.mock('@/servicos/backend', () => ({ mensagemDeErro: (e: unknown) => String(e) }));
vi.mock('@/util/infiniteTap', () => ({ ErroInfiniteTap: class extends Error {}, montarUrlInfiniteTap: () => 'url' }));
vi.mock('@/util/brcode', () => ({ gerarBrCodeEstatico: () => 'BR-CODE' }));
vi.mock('../src/telas/pagar/CartaoQr', async () => ({ CartaoQr: await simples('cartaoqr')() }));
vi.mock('../src/telas/pagar/FolhaValorParte', () => ({ FolhaValorParte: () => null }));
vi.mock('../src/telas/pagar/chavePix', () => ({
  useChavePix: () => ({ carregada: true, chave: { tipo: 'aleatoria', chave: 'chave-teste' }, erro: null, salvar: vi.fn(), recarregar: vi.fn() }),
}));
vi.mock('../src/telas/pagar/meiosDisponiveis', () => ({ useMeiosDisponiveis: () => ({ integracao: false, conectados: [], comProvedor: false, padrao: undefined }) }));
vi.mock('@/dados/hooks', () => ({
  useDados: () => m.dados,
  useConta: () => ({ nomeLoja: 'Loja Teste', identidade: null }),
  usePreferencias: () => ({ preferencias: { conectados: {} } }),
  useVendas: () => ({ vendas: m.vendas, numeroDe: () => '#000001' }),
  useProdutos: () => ({ buscarPorId: () => undefined }),
}));

import { CarrinhoDuravel } from '../src/dados/carrinhoDuravel';
import { ArmazenamentoSqlite } from '../src/dados/sqlite/armazenamentoSqlite';
import { CheckoutSqlite } from '../src/dados/sqlite/checkoutSqlite';
import { PixEstatico } from '../src/telas/pagar/PixEstatico';
import { TelaCartao } from '../src/telas/pagar/TelaCartao';
import { TelaCheckout } from '../src/telas/pagar/TelaCheckout';
import { TelaDinheiro } from '../src/telas/pagar/TelaDinheiro';
import { TelaDividir } from '../src/telas/pagar/TelaDividir';
import { TelaSucesso } from '../src/telas/pagar/TelaSucesso';
import { criarAmbiente } from './ambiente';
import { sqliteBanco } from './sqliteBanco';

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const sessao = { token: 'token', contaId: id(1), lojaId: id(2), aparelhoId: id(3), operadorId: id(4) };
(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

let r: ReactTestRenderer | undefined;
let raw: DatabaseSync | undefined;

async function iniciar() {
  raw = new DatabaseSync(':memory:');
  const amb = criarAmbiente();
  await amb.armazenamento.gravar('conta', { sessao });
  let seq = 20;
  const checkout = new CheckoutSqlite(new ArmazenamentoSqlite(async () => sqliteBanco(raw!), amb.armazenamento), () => id(seq++));
  const novoCarrinho = () => {
    const c = new CarrinhoDuravel();
    c.configurar(checkout, { novoId: () => id(5), agora: () => '2026-10-28T12:00:00.000Z', caixaId: () => null });
    return c;
  };
  const usar = (carrinho: CarrinhoDuravel) => { m.dados = { carrinho, backend: { modo: 'local' }, armazenamentoDaLoja: {} }; };
  const carrinho = novoCarrinho();
  usar(carrinho);
  return { carrinho, checkout, novoCarrinho, usar };
}
const parcelasNoDisco = () => {
  const linha = raw!.prepare('SELECT payload_json FROM rascunhos').get() as { payload_json: string } | undefined;
  return linha ? (JSON.parse(linha.payload_json).estado.parcelas as { valorCentavos: number; meio: string }[]) : [];
};
const montar = async (Tela: () => React.ReactElement | null) => { await act(async () => { r = create(React.createElement(Tela)); }); };
const todos = (tipo: string) => r!.root.findAll((n) => (n.type as unknown) === tipo);
const textos = () => todos('texto').map((n) => [n.props.children].flat().join(''));
const valores = () => todos('dinheiro').map((n) => n.props.centavos as number);
const botao = (rotulo: string) => todos('botao').find((n) => n.props.rotulo === rotulo)!;
const apertar = async (rotulo: string) => { const b = botao(rotulo); expect(b, rotulo).toBeDefined(); await act(async () => { await b.props.onPress(); }); };

beforeEach(() => { vi.clearAllMocks(); m.params = {}; m.vendas = []; m.dados = null; });
afterEach(async () => {
  vi.useRealTimers();
  if (r) await act(async () => r!.unmount());
  r = undefined; raw?.close(); raw = undefined;
});

describe('P0-06-C: pagamento manual só é registrado por confirmação explícita', () => {
  it('PixEstatico: passar 60 s sem tocar não registra parcela; só "Recebi o Pix" registra', async () => {
    const { carrinho } = await iniciar();
    await carrinho.adicionarAvulso(2500, 'Avulso');
    vi.useFakeTimers();
    await montar(PixEstatico);
    expect(botao('Recebi o Pix')).toBeDefined();
    await act(async () => { await vi.advanceTimersByTimeAsync(60_000); });
    expect(carrinho.obter().parcelas).toEqual([]);
    expect(parcelasNoDisco()).toEqual([]);
    expect(m.replace).not.toHaveBeenCalled();
    await apertar('Recebi o Pix');
    expect(carrinho.obter().parcelas).toEqual([{ meio: 'pix', provedor: null, valorCentavos: 2500 }]);
    expect(m.replace).toHaveBeenCalledWith({ pathname: '/pagar/sucesso', params: { venda: id(5) } });
  });

  it('TelaCartao (manual): passar 60 s sem tocar não registra parcela; só "Aprovado na maquininha" registra', async () => {
    const { carrinho } = await iniciar();
    await carrinho.adicionarAvulso(2500, 'Avulso');
    vi.useFakeTimers();
    await montar(TelaCartao);
    await act(async () => { await vi.advanceTimersByTimeAsync(60_000); });
    expect(carrinho.obter().parcelas).toEqual([]);
    expect(parcelasNoDisco()).toEqual([]);
    expect(m.replace).not.toHaveBeenCalled();
    await apertar('Aprovado na maquininha');
    expect(carrinho.obter().parcelas).toMatchObject([{ meio: 'cartao_credito', valorCentavos: 2500, confirmacao: 'manual' }]);
    expect(m.replace).toHaveBeenCalledTimes(1);
  });

  describe('depois de reabrir o app com R$ 10,00 já recebidos de R$ 25,00', () => {
    async function reaberto() {
      const base = await iniciar();
      await base.carrinho.adicionarAvulso(2500, 'Avulso');
      await base.carrinho.adicionarParcela({ meio: 'dinheiro', provedor: null, valorCentavos: 1000 });
      // Reinício do processo: carrinho novo, mesmo banco.
      const novo = base.novoCarrinho();
      base.usar(novo);
      await novo.carregar();
      expect(novo.obter().parcelas).toHaveLength(1);
      return novo;
    }

    it('o checkout mostra o já recebido e o que falta (R$ 15,00), nunca o total', async () => {
      await reaberto();
      await montar(TelaCheckout);
      const t = textos();
      expect(t).toContain('Falta cobrar');
      expect(t.some((x) => /^Já recebido R\$\s10,00 de R\$\s25,00$/.test(x))).toBe(true);
      expect(valores()).toContain(1500);
      expect(valores()).not.toContain(2500);
    });

    it('a divisão mostra o pago e o total', async () => {
      await reaberto();
      await montar(TelaDividir);
      const t = textos();
      expect(t.some((x) => /^Pago R\$\s10,00$/.test(x))).toBe(true);
      expect(t.some((x) => /^de R\$\s25,00$/.test(x))).toBe(true);
    });

    it.each([['Dinheiro', TelaDinheiro], ['Pix', PixEstatico], ['Cartão', TelaCartao]] as const)('a cobrança do restante em %s usa R$ 15,00', async (_nome, Tela) => {
      await reaberto();
      await montar(Tela);
      // A tela de dinheiro mostra o valor em texto; as demais usam o componente de dinheiro.
      if (Tela === TelaDinheiro) {
        expect(textos().some((x) => /^R\$\s15,00$/.test(x))).toBe(true);
        expect(textos().some((x) => /25,00/.test(x))).toBe(false);
        return;
      }
      expect(valores()).toContain(1500);
      expect(valores()).not.toContain(2500);
      if (Tela === PixEstatico) expect(todos('cartaoqr')[0]!.props.valorCentavos).toBe(1500);
    });

    it('confirmar o Pix do restante grava R$ 15,00 e fecha a venda em R$ 25,00', async () => {
      const carrinho = await reaberto();
      await montar(PixEstatico);
      await apertar('Recebi o Pix');
      expect(carrinho.obter().parcelas.map((p) => p.valorCentavos)).toEqual([1000, 1500]);
      const venda = JSON.parse((raw!.prepare('SELECT payload_json FROM vendas').get() as { payload_json: string }).payload_json);
      expect(venda.totalCentavos).toBe(2500);
      expect(venda.pagamentos.map((p: { valorCentavos: number }) => p.valorCentavos)).toEqual([1000, 1500]);
    });
  });

  describe('recibo (TelaSucesso)', () => {
    const vendaGravada = () => JSON.parse((raw!.prepare('SELECT payload_json FROM vendas').get() as { payload_json: string }).payload_json);

    it('R$ 25,00 pagos com R$ 30,00 em dinheiro: troco de R$ 5,00 na tela e no recibo', async () => {
      const { carrinho } = await iniciar();
      await carrinho.adicionarAvulso(2500, 'Avulso');
      await carrinho.adicionarParcela({ meio: 'dinheiro', provedor: null, valorCentavos: 2500, trocoCentavos: 500 });
      await carrinho.concluir();
      m.vendas = [vendaGravada()]; m.params = { venda: id(5) };
      await montar(TelaSucesso);
      expect(textos().some((x) => /^Troco R\$\s5,00$/.test(x))).toBe(true);
      await apertar('Ver recibo');
      const t = textos();
      expect(t).toContain('Dinheiro recebido');
      expect(t).toContain('Troco');
      const v = valores();
      expect(v).toContain(3000); // dinheiro recebido = líquido + troco
      expect(v).toContain(500); // troco
      expect(v.filter((x) => x === 2500).length).toBeGreaterThan(0); // total
    });

    it('split Pix R$ 15,00 + dinheiro R$ 10,00 com R$ 20,00: troco de R$ 10,00 só no dinheiro', async () => {
      const { carrinho } = await iniciar();
      await carrinho.adicionarAvulso(2500, 'Avulso');
      await carrinho.adicionarParcela({ meio: 'pix', provedor: null, valorCentavos: 1500 });
      await carrinho.adicionarParcela({ meio: 'dinheiro', provedor: null, valorCentavos: 1000, trocoCentavos: 1000 });
      await carrinho.concluir();
      m.vendas = [vendaGravada()]; m.params = { venda: id(5) };
      await montar(TelaSucesso);
      expect(textos().some((x) => /^Troco R\$\s10,00$/.test(x))).toBe(true);
      await apertar('Ver recibo');
      const t = textos();
      expect(t).toContain('Dinheiro recebido');
      expect(t).toContain('Pix · chave');
      const v = valores();
      expect(v).toContain(1500); // Pix, sem troco
      expect(v).toContain(2000); // dinheiro recebido
      expect(v).toContain(1000); // troco
      expect(v).not.toContain(3000);
    });
  });
});
