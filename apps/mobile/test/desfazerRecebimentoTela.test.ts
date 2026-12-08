import { DatabaseSync } from 'node:sqlite';
import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const m = vi.hoisted(() => ({
  push: vi.fn(), replace: vi.fn(), dismissTo: vi.fn(), back: vi.fn(), mostrar: vi.fn(),
  dados: null as any,
}));

vi.mock('expo-router', () => ({
  useRouter: () => ({ push: m.push, replace: m.replace, dismissTo: m.dismissTo, back: m.back }),
  useLocalSearchParams: () => ({}),
  Redirect: (p: any) => `redirect:${p.href}`,
}));
vi.mock('react-native', async () => {
  const R = await import('react');
  return {
    Pressable: (p: any) => R.createElement('pressable', p, p.children), View: (p: any) => R.createElement('view', p, p.children),
    StyleSheet: { create: (s: any) => s }, Platform: { OS: 'web' }, Linking: { openURL: vi.fn() },
    AccessibilityInfo: { announceForAccessibility: vi.fn() }, BackHandler: { addEventListener: () => ({ remove: vi.fn() }) },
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
vi.mock('@/componentes/Campo', async () => ({ Campo: await simples('campo')() }));
vi.mock('@/componentes/Chip', async () => ({ Chip: await simples('chip')() }));
vi.mock('@/componentes/BottomSheet', async () => ({ BottomSheet: await simples('folha')() }));
vi.mock('@/componentes/Dinheiro', async () => ({ Dinheiro: await simples('dinheiro')() }));
vi.mock('@/componentes/Icone', () => ({ Icone: () => null }));
vi.mock('@/componentes/Texto', async () => ({ Texto: await simples('texto')() }));
vi.mock('@/componentes/TelaBase', async () => { const R = await import('react'); return { TelaBase: (p: any) => R.createElement('telabase', null, p.children, p.rodape) }; });
vi.mock('@/componentes/Toast', () => ({ useToast: () => ({ mostrar: m.mostrar }) }));
vi.mock('@/diagnostico/registro', () => ({ registrar: vi.fn(), salvarAgora: vi.fn() }));
vi.mock('../src/telas/pagar/FolhaValorParte', () => ({ FolhaValorParte: () => null }));
vi.mock('../src/telas/pagar/meiosDisponiveis', () => ({ useMeiosDisponiveis: () => ({ integracao: false, conectados: [], comProvedor: false, padrao: undefined }) }));
vi.mock('@/dados/hooks', () => ({
  useDados: () => m.dados,
  useConta: () => ({ nomeLoja: 'Loja Teste', identidade: null }),
  usePreferencias: () => ({ preferencias: { conectados: {} } }),
  useVendas: () => ({ vendas: [], numeroDe: () => '#000001' }),
  useProdutos: () => ({ buscarPorId: () => undefined }),
}));

import { CarrinhoDuravel } from '../src/dados/carrinhoDuravel';
import { ArmazenamentoSqlite } from '../src/dados/sqlite/armazenamentoSqlite';
import { CheckoutSqlite } from '../src/dados/sqlite/checkoutSqlite';
import { TelaCheckout } from '../src/telas/pagar/TelaCheckout';
import { TelaDividir } from '../src/telas/pagar/TelaDividir';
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
  const carrinho = new CarrinhoDuravel();
  let primeiro = true;
  carrinho.configurar(checkout, { novoId: () => { if (primeiro) { primeiro = false; return id(5); } return id(seq++); }, agora: () => '2026-12-08T15:00:00.000Z', caixaId: () => null });
  m.dados = { carrinho, backend: { modo: 'local' }, armazenamentoDaLoja: {} };
  return carrinho;
}
const montar = async (Tela: () => React.ReactElement | null) => { await act(async () => { r = create(React.createElement(Tela)); }); };
const todos = (tipo: string) => r!.root.findAll((n) => (n.type as unknown) === tipo);
const textos = () => todos('texto').map((n) => [n.props.children].flat().join(''));
const valores = () => todos('dinheiro').map((n) => n.props.centavos as number);
const desfazer = () => todos('botao').filter((n) => n.props.rotulo === 'Desfazer');
const botao = (rotulo: string) => todos('botao').find((n) => n.props.rotulo === rotulo)!;
const chip = (rotulo: string) => todos('chip').find((n) => n.props.rotulo === rotulo)!;
const apertar = async (no: { props: any }) => { await act(async () => { await no.props.onPress(); }); };
const dialogo = () => todos('folha')[0];

beforeEach(() => { vi.clearAllMocks(); m.dados = null; });
afterEach(async () => {
  if (r) await act(async () => r!.unmount());
  r = undefined; raw?.close(); raw = undefined;
});

const pix = { meio: 'pix' as const, provedor: null, valorCentavos: 1000 };
const dinheiro = { meio: 'dinheiro' as const, provedor: null, valorCentavos: 500, trocoCentavos: 0 };

describe('Desfazer recebimento na tela de cobrança', () => {
  it('lista as parcelas recebidas e oferece "Desfazer" só nas manuais', async () => {
    const carrinho = await iniciar();
    await carrinho.adicionarAvulso(5000, 'Avulso');
    await carrinho.adicionarParcela(pix); await carrinho.adicionarParcela(dinheiro);
    await carrinho.adicionarParcela({ meio: 'pix', provedor: 'mercadopago', valorCentavos: 700, confirmacao: 'integrado' });
    await montar(TelaCheckout);
    const t = textos();
    expect(t).toContain('Pix · chave'); expect(t).toContain('Dinheiro'); expect(t).toContain('Pix · Mercado Pago');
    expect(valores()).toEqual(expect.arrayContaining([1000, 500, 700]));
    expect(desfazer()).toHaveLength(2);
    expect(t.some((x) => /confirmado pelo provedor/.test(x) && /estorne pelo provedor/.test(x))).toBe(true);
    expect(dialogo()).toBeUndefined();
  });

  it('abre o diálogo com meio e valor e exige o motivo antes de desfazer', async () => {
    const carrinho = await iniciar();
    await carrinho.adicionarAvulso(2500, 'Avulso'); await carrinho.adicionarParcela(pix);
    await montar(TelaCheckout);
    await apertar(desfazer()[0]!);
    expect(dialogo()!.props.titulo.replace(/\s/g, ' ')).toBe('Desfazer recebimento de R$ 10,00 no Pix?');
    expect(todos('chip').map((c) => c.props.rotulo)).toEqual(['Registrado por engano', 'Valor errado', 'Cliente desistiu da compra', 'Outro']);
    await apertar(botao('Desfazer recebimento'));
    expect(textos()).toContain('Escolha o motivo para continuar.');
    expect(carrinho.obter().parcelas).toHaveLength(1);
    expect(await carrinho.listarRecebimentosDesfeitos()).toEqual([]);
  });

  it('no dinheiro o diálogo lembra de devolver o valor ao cliente', async () => {
    const carrinho = await iniciar();
    await carrinho.adicionarAvulso(2500, 'Avulso'); await carrinho.adicionarParcela(dinheiro);
    await montar(TelaCheckout);
    await apertar(desfazer()[0]!);
    expect(dialogo()!.props.titulo.replace(/\s/g, ' ')).toBe('Desfazer recebimento de R$ 5,00 em dinheiro?');
    expect(textos().some((x) => /^Devolva R\$\s5,00 ao cliente/.test(x))).toBe(true);
  });

  it('desfazer atualiza o saldo e fecha o diálogo; a auditoria guarda o motivo', async () => {
    const carrinho = await iniciar();
    await carrinho.adicionarAvulso(2500, 'Avulso'); await carrinho.adicionarParcela(pix);
    await montar(TelaCheckout);
    expect(textos()).toContain('Falta cobrar');
    expect(valores()).toContain(1500);
    await apertar(desfazer()[0]!);
    await apertar(chip('Cliente desistiu da compra'));
    await apertar(botao('Desfazer recebimento'));
    expect(carrinho.obter().parcelas).toEqual([]);
    expect(dialogo()).toBeUndefined();
    expect(desfazer()).toHaveLength(0);
    expect(textos()).toContain('Total da venda');
    expect(valores()).toContain(2500);
    expect(m.mostrar).toHaveBeenCalledWith('Recebimento desfeito');
    expect(await carrinho.listarRecebimentosDesfeitos()).toMatchObject([{ vendaId: id(5), meio: 'pix', valorCentavos: 1000, motivo: 'cliente_desistiu' }]);
  });

  it('"Outro" pede o texto: com menos de 3 caracteres não desfaz', async () => {
    const carrinho = await iniciar();
    await carrinho.adicionarAvulso(2500, 'Avulso'); await carrinho.adicionarParcela(pix);
    await montar(TelaCheckout);
    await apertar(desfazer()[0]!);
    await apertar(chip('Outro'));
    expect(todos('campo')).toHaveLength(1);
    await act(async () => { todos('campo')[0]!.props.onChangeText('ab'); });
    await apertar(botao('Desfazer recebimento'));
    expect(todos('campo')[0]!.props.erro).toMatch(/3 a 120 caracteres/);
    expect(carrinho.obter().parcelas).toHaveLength(1);
    await act(async () => { todos('campo')[0]!.props.onChangeText('Cliente trocou o meio'); });
    await apertar(botao('Desfazer recebimento'));
    expect(carrinho.obter().parcelas).toEqual([]);
    expect(await carrinho.listarRecebimentosDesfeitos()).toMatchObject([{ motivo: 'outro', motivoTexto: 'Cliente trocou o meio' }]);
  });

  it('falha na gravação mostra o erro e mantém a parcela e o diálogo', async () => {
    const carrinho = await iniciar();
    await carrinho.adicionarAvulso(2500, 'Avulso'); await carrinho.adicionarParcela(pix);
    await montar(TelaCheckout);
    await apertar(desfazer()[0]!);
    await apertar(chip('Registrado por engano'));
    // Fecha o banco para forçar a falha de escrita.
    raw!.close(); raw = undefined;
    await apertar(botao('Desfazer recebimento'));
    expect(m.mostrar).toHaveBeenCalledWith(expect.any(String), { tipo: 'erro' });
    expect(carrinho.obter().parcelas).toHaveLength(1);
    expect(dialogo()).toBeDefined();
  });

  it('a divisão de pagamento também permite desfazer', async () => {
    const carrinho = await iniciar();
    await carrinho.adicionarAvulso(2500, 'Avulso'); await carrinho.adicionarParcela(pix);
    await montar(TelaDividir);
    expect(desfazer()).toHaveLength(1);
    await apertar(desfazer()[0]!);
    await apertar(chip('Valor errado'));
    await apertar(botao('Desfazer recebimento'));
    expect(carrinho.obter().parcelas).toEqual([]);
  });
});
