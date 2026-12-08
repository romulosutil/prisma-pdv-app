import { DatabaseSync } from 'node:sqlite';
import { describe, expect, it, vi } from 'vitest';
import type { RegistroCheckout } from '../src/dados/checkoutTipos';
import { Carrinho } from '../src/dados/carrinho';
import { CarrinhoDuravel } from '../src/dados/carrinhoDuravel';
import { VendasRepo } from '../src/dados/vendas';
import { ArmazenamentoSqlite } from '../src/dados/sqlite/armazenamentoSqlite';
import { CheckoutSqlite } from '../src/dados/sqlite/checkoutSqlite';
import { criarAmbiente } from './ambiente';
import { sqliteBanco } from './sqliteBanco';

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const sessao = { token: 'token', contaId: id(1), lojaId: id(2), aparelhoId: id(3), operadorId: id(4) };
const agora = '2026-10-28T12:00:00.000Z';
const item = { produtoId: null, descricao: 'Avulso', precoUnitarioCentavos: 2500, quantidadeMilesimos: 1000 };
const base: RegistroCheckout = { vendaId: id(5), criadaEm: agora, caixaId: null,
  estado: { itens: [{ chave: 'linha-1', produtoId: null, descricao: 'Avulso', precoUnitarioCentavos: 2500, quantidadeMilesimos: 1000, unidade: 'un', ean: null }], parcelas: [], removido: null, concluidaId: null } };
const tabelas = ['rascunhos', 'vendas', 'itens_venda', 'pagamentos_venda', 'outbox'];
const snapshot = (raw: DatabaseSync) => Object.fromEntries(tabelas.map((t) => [t, raw.prepare(`SELECT * FROM ${t}`).all()]));
const json = (raw: DatabaseSync, tabela: string) => (raw.prepare(`SELECT payload_json FROM ${tabela} ORDER BY 1`).all() as { payload_json: string }[]).map((l) => JSON.parse(l.payload_json));

async function montar() {
  const raw = new DatabaseSync(':memory:');
  const amb = criarAmbiente();
  let seq = 20;
  const novoId = () => id(seq++);
  await amb.armazenamento.gravar('conta', { sessao });
  const checkout = new CheckoutSqlite(new ArmazenamentoSqlite(async () => sqliteBanco(raw), amb.armazenamento), novoId);
  const carrinho = new CarrinhoDuravel();
  carrinho.configurar(checkout, { novoId: () => id(5), agora: () => agora, caixaId: () => null });
  return { raw, amb, checkout, carrinho };
}

describe('P0-06-C: troco só em dinheiro, gravado em venda, filhos e outbox', () => {
  it('venda de R$ 25,00 com R$ 30,00 em dinheiro: parcela líquida de R$ 25,00 e troco de R$ 5,00 em venda e outbox', async () => {
    const { raw, carrinho } = await montar();
    try {
      await carrinho.adicionarAvulso(2500, 'Avulso');
      await carrinho.adicionarParcela({ meio: 'dinheiro', provedor: null, valorCentavos: 2500, trocoCentavos: 500 });
      const venda = await carrinho.concluir();
      expect(venda.totalCentavos).toBe(2500);
      expect(venda.pagamentos).toMatchObject([{ meio: 'dinheiro', valorCentavos: 2500, trocoCentavos: 500 }]);
      const [persistida] = json(raw, 'vendas');
      expect(persistida.pagamentos).toMatchObject([{ meio: 'dinheiro', valorCentavos: 2500, trocoCentavos: 500 }]);
      expect(json(raw, 'pagamentos_venda')).toMatchObject([{ valorCentavos: 2500, trocoCentavos: 500 }]);
      const [mutacao] = json(raw, 'outbox');
      expect(mutacao).toMatchObject({ entidade: 'venda', operacao: 'upsert' });
      expect(mutacao.dados.totalCentavos).toBe(2500);
      expect(mutacao.dados.pagamentos).toMatchObject([{ meio: 'dinheiro', valorCentavos: 2500, trocoCentavos: 500 }]);
      expect(mutacao.dados).toEqual(venda);
    } finally { raw.close(); }
  });

  it('split de R$ 25,00 = R$ 15,00 Pix manual + R$ 10,00 em dinheiro com R$ 20,00: troco de R$ 10,00 só na parcela em dinheiro', async () => {
    const { raw, carrinho } = await montar();
    try {
      await carrinho.adicionarAvulso(2500, 'Avulso');
      await carrinho.adicionarParcela({ meio: 'pix', provedor: null, valorCentavos: 1500 });
      await carrinho.adicionarParcela({ meio: 'dinheiro', provedor: null, valorCentavos: 1000, trocoCentavos: 1000 });
      const venda = await carrinho.concluir();
      const esperado = [
        { meio: 'pix', valorCentavos: 1500, trocoCentavos: 0 },
        { meio: 'dinheiro', valorCentavos: 1000, trocoCentavos: 1000 },
      ];
      expect(venda.totalCentavos).toBe(2500);
      expect(venda.pagamentos).toMatchObject(esperado);
      expect(json(raw, 'pagamentos_venda')).toMatchObject(esperado);
      const [mutacao] = json(raw, 'outbox');
      expect(mutacao.dados.totalCentavos).toBe(2500);
      expect(mutacao.dados.pagamentos).toMatchObject(esperado);
      expect(json(raw, 'outbox')).toHaveLength(1);
    } finally { raw.close(); }
  });

  const invalidas = [
    { rotulo: 'troco em Pix', parcela: { meio: 'pix' as const, valorCentavos: 2500, trocoCentavos: 500 }, erro: /Só o pagamento em dinheiro/ },
    { rotulo: 'troco em cartão de crédito', parcela: { meio: 'cartao_credito' as const, provedor: 'stone' as const, confirmacao: 'manual' as const, valorCentavos: 2500, trocoCentavos: 1 }, erro: /Só o pagamento em dinheiro/ },
    { rotulo: 'troco em cartão de débito', parcela: { meio: 'cartao_debito' as const, provedor: 'stone' as const, confirmacao: 'manual' as const, valorCentavos: 2500, trocoCentavos: 500 }, erro: /Só o pagamento em dinheiro/ },
    { rotulo: 'troco negativo em dinheiro', parcela: { meio: 'dinheiro' as const, valorCentavos: 2500, trocoCentavos: -1 }, erro: /inteiro/ },
    { rotulo: 'troco fracionado em dinheiro', parcela: { meio: 'dinheiro' as const, valorCentavos: 2500, trocoCentavos: 0.5 }, erro: /inteiro/ },
  ];

  it.each(invalidas)('Carrinho recusa $rotulo sem alterar o estado', ({ parcela, erro }) => {
    const carrinho = new Carrinho();
    carrinho.adicionarAvulso(2500, 'Avulso');
    const antes = carrinho.obter();
    expect(() => carrinho.adicionarParcela(parcela)).toThrow(erro);
    expect(carrinho.obter()).toBe(antes);
  });

  it.each(invalidas)('fachada durável recusa $rotulo sem gravar nada', async ({ parcela, erro }) => {
    const { raw, carrinho } = await montar();
    try {
      await carrinho.adicionarAvulso(2500, 'Avulso');
      const antes = snapshot(raw); const estado = carrinho.obter();
      await expect(carrinho.adicionarParcela(parcela)).rejects.toThrow(erro);
      expect(carrinho.obter()).toBe(estado);
      expect(snapshot(raw)).toEqual(antes);
    } finally { raw.close(); }
  });

  it.each(invalidas)('CheckoutSqlite recusa $rotulo na gravação, em rascunho novo e existente, sem escrita', async ({ parcela, erro }) => {
    const { raw, checkout } = await montar();
    try {
      const invalido = { ...base, estado: { ...base.estado, parcelas: [parcela] } };
      // Sem rascunho anterior.
      await expect(checkout.salvar(invalido)).rejects.toThrow();
      expect(snapshot(raw)).toEqual(Object.fromEntries(tabelas.map((t) => [t, []])));
      // Com rascunho anterior sem parcelas.
      await checkout.salvar(base);
      const antes = snapshot(raw);
      await expect(checkout.salvar(invalido)).rejects.toThrow();
      expect(snapshot(raw)).toEqual(antes);
      expect(await checkout.carregar()).toEqual(base);
      // O erro de domínio (não o do schema) é o que o operador vê para troco fora do dinheiro.
      if (erro.source.includes('Só o pagamento')) await expect(checkout.salvar(invalido)).rejects.toThrow(erro);
    } finally { raw.close(); }
  });

  it('o mesmo troco em Pix é recusado ao registrar a venda no repositório de vendas', async () => {
    const amb = criarAmbiente(); const repo = new VendasRepo(amb, { sessao: () => sessao });
    const antes = repo.obter(); const ouvinte = vi.fn(); repo.assinar(ouvinte);
    await expect(repo.registrar({ itens: [item], pagamentos: [{ meio: 'pix', valorCentavos: 2500, trocoCentavos: 500 }] })).rejects.toThrow(/Só o pagamento em dinheiro/);
    expect(repo.obter()).toBe(antes); expect(ouvinte).not.toHaveBeenCalled(); expect(await amb.armazenamento.obter('vendas')).toBeNull();
    const ok = await repo.registrar({ itens: [item], pagamentos: [{ meio: 'dinheiro', valorCentavos: 2500, trocoCentavos: 500 }] });
    expect(ok.pagamentos).toMatchObject([{ meio: 'dinheiro', valorCentavos: 2500, trocoCentavos: 500 }]);
  });

  it('rascunho antigo já gravado com parcela sem troco inválido continua legível e não é reescrito pela regra', async () => {
    const { raw, checkout } = await montar();
    try {
      await checkout.salvar({ ...base, estado: { ...base.estado, parcelas: [{ meio: 'pix', valorCentavos: 1000 }] } });
      // Simula legado: parcela em Pix com troco gravada antes da regra.
      const legado: RegistroCheckout = { ...base, estado: { ...base.estado, parcelas: [{ meio: 'pix', valorCentavos: 1000, trocoCentavos: 200 }] } };
      raw.prepare('UPDATE rascunhos SET payload_json = ?').run(JSON.stringify(legado));
      expect(await checkout.carregar()).toEqual(legado);
      // Parcela nova continua sendo validada; a anterior é preservada intacta.
      await expect(checkout.salvar({ ...legado, estado: { ...legado.estado, parcelas: [...legado.estado.parcelas, { meio: 'pix', valorCentavos: 1500, trocoCentavos: 5 }] } })).rejects.toThrow(/Só o pagamento em dinheiro/);
      await checkout.salvar({ ...legado, estado: { ...legado.estado, parcelas: [...legado.estado.parcelas, { meio: 'dinheiro', valorCentavos: 1500, trocoCentavos: 500 }] } });
      expect((await checkout.carregar())!.estado.parcelas).toHaveLength(2);
    } finally { raw.close(); }
  });
});
