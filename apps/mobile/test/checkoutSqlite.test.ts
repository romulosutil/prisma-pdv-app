import { DatabaseSync } from 'node:sqlite';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { Armazenamento } from '../src/dados/armazenamento';
import type { RegistroCheckout } from '../src/dados/checkoutTipos';
import { ArmazenamentoSqlite } from '../src/dados/sqlite/armazenamentoSqlite';
import { CheckoutSqlite } from '../src/dados/sqlite/checkoutSqlite';
import { conectarTransacoes } from '../src/dados/sqlite/conexao';
import { RepositorioSyncSqlite } from '../src/dados/sqlite/syncSqlite';
import { liberarDiferidos, paginaEnvelope, vazioSync } from '../src/dados/syncAplicacao';
import type { BancoSqlite } from '../src/dados/sqlite/driver';
import { sqliteBanco } from './sqliteBanco';

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const sessao = { token: 'token', contaId: id(1), lojaId: id(2), aparelhoId: id(3), operadorId: id(4) };
class Memoria implements Armazenamento {
  dados = new Map<string, unknown>([['conta', { sessao }]]);
  async obter<T>(chave: string) { return (this.dados.get(chave) as T | undefined) ?? null; }
  async gravar<T>(chave: string, valor: T) { this.dados.set(chave, structuredClone(valor)); }
  async remover(chave: string) { this.dados.delete(chave); }
  async limpar() { this.dados.clear(); }
}
const registro: RegistroCheckout = { vendaId: id(5), criadaEm: '2026-10-28T12:00:00.000Z', caixaId: null,
  estado: { itens: [{ chave: 'linha-1', produtoId: null, descricao: 'Avulso', precoUnitarioCentavos: 2500, quantidadeMilesimos: 1000, unidade: 'un', ean: null }], parcelas: [{ meio: 'pix', valorCentavos: 1000 }], removido: null, concluidaId: null } };
const completo: RegistroCheckout = { ...registro, estado: { ...registro.estado, parcelas: [...registro.estado.parcelas, { meio: 'dinheiro', valorCentavos: 1500, trocoCentavos: 500 }] } };
function criar(raw: DatabaseSync, legado: Memoria, falhar?: (sql: string) => boolean) {
  let proximo = 20;
  const storage = new ArmazenamentoSqlite(async () => sqliteBanco(raw, falhar), legado);
  return new CheckoutSqlite(storage, () => id(proximo++));
}
function contagem(raw: DatabaseSync, tabela: string) { return (raw.prepare(`SELECT COUNT(*) AS n FROM ${tabela}`).get() as { n: number }).n; }

describe('CheckoutSqlite', () => {
  it('preserva arredondamento exato na fronteira em venda, filhos e outbox após reabrir', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'checkout-arredondamento-'));
    const caminho = join(dir, 'db.sqlite');
    const legado = new Memoria();
    let raw = new DatabaseSync(caminho);
    const limite: RegistroCheckout = { ...completo, estado: { ...completo.estado,
      itens: [{ ...completo.estado.itens[0]!, precoUnitarioCentavos: 9007199254740499, quantidadeMilesimos: 1, unidade: 'kg' }],
      parcelas: [{ meio: 'dinheiro', valorCentavos: 9007199254740, trocoCentavos: 0 }],
    } };
    try {
      const checkout = criar(raw, legado);
      await checkout.salvar(limite);
      const venda = await checkout.concluir();
      expect(venda.totalCentavos).toBe(9007199254740);
      expect(venda.itens).toMatchObject([{ precoUnitarioCentavos: 9007199254740499, quantidadeMilesimos: 1, totalCentavos: 9007199254740 }]);
      expect(venda.pagamentos).toMatchObject([{ meio: 'dinheiro', valorCentavos: 9007199254740, trocoCentavos: 0 }]);
      raw.close(); raw = new DatabaseSync(caminho);
      expect(await criar(raw, legado).concluir()).toEqual(venda);
      expect(['vendas', 'itens_venda', 'pagamentos_venda', 'outbox'].map(t => contagem(raw, t))).toEqual([1, 1, 1, 1]);
      const pai = raw.prepare('SELECT payload_json FROM vendas').get() as { payload_json: string };
      const itens = raw.prepare('SELECT payload_json FROM itens_venda ORDER BY posicao').all() as { payload_json: string }[];
      const pagamentos = raw.prepare('SELECT payload_json FROM pagamentos_venda ORDER BY posicao').all() as { payload_json: string }[];
      expect(JSON.parse(pai.payload_json)).toEqual(venda);
      expect(itens.map(i => JSON.parse(i.payload_json))).toEqual(venda.itens);
      expect(pagamentos.map(p => JSON.parse(p.payload_json))).toEqual(venda.pagamentos);
      const linha = raw.prepare('SELECT payload_json FROM outbox').get() as { payload_json: string };
      expect(JSON.parse(linha.payload_json)).toMatchObject({ entidade: 'venda', operacao: 'upsert', dados: venda });
    } finally { raw.close(); rmSync(dir, { recursive: true, force: true }); }
  });

  it('recupera parcela, itens e saldo após reabrir arquivo', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'checkout-'));
    const caminho = join(dir, 'db.sqlite');
    const legado = new Memoria();
    let raw = new DatabaseSync(caminho);
    try {
      await criar(raw, legado).salvar(registro);
      raw.close(); raw = new DatabaseSync(caminho);
      const retomado = await criar(raw, legado).carregar();
      expect(retomado).toEqual(registro);
      expect(retomado!.estado.itens[0]!.precoUnitarioCentavos - retomado!.estado.parcelas[0]!.valorCentavos).toBe(1500);
    } finally { raw.close(); rmSync(dir, { recursive: true, force: true }); }
  });

  it('conclui uma vez e recupera a mesma venda após perda da resposta', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'checkout-'));
    const caminho = join(dir, 'db.sqlite');
    const legado = new Memoria();
    let raw = new DatabaseSync(caminho);
    try {
      const checkout = criar(raw, legado);
      await checkout.salvar(completo);
      const venda = await checkout.concluir();
      raw.close(); raw = new DatabaseSync(caminho);
      const retomado = criar(raw, legado);
      expect(await retomado.concluir()).toEqual(venda);
      expect(venda.id).toBe(registro.vendaId);
      expect(venda.totalCentavos).toBe(2500);
      expect(venda.pagamentos.map((p) => p.valorCentavos)).toEqual([1000, 1500]);
      expect((await retomado.carregar())?.estado.concluidaId).toBe(venda.id);
      expect(['vendas', 'itens_venda', 'pagamentos_venda', 'outbox'].map((t) => contagem(raw, t))).toEqual([1, 1, 2, 1]);
      const mutacao = JSON.parse((raw.prepare('SELECT payload_json FROM outbox').get() as { payload_json: string }).payload_json);
      expect(mutacao).toMatchObject({ entidade: 'venda', operacao: 'upsert', dados: venda });
    } finally { raw.close(); rmSync(dir, { recursive: true, force: true }); }
  });

  it.each([1, 2, 3, 4, 5, 6])('reverte falha na fronteira de escrita %i', async (fronteira) => {
    const raw = new DatabaseSync(':memory:');
    const legado = new Memoria();
    let ativa = false; let escrita = 0;
    try {
      const checkout = criar(raw, legado, () => ativa && ++escrita === fronteira);
      await checkout.salvar(completo);
      ativa = true;
      await expect(checkout.concluir()).rejects.toThrow('falha injetada');
      ativa = false;
      expect(await checkout.carregar()).toEqual(completo);
      expect(['vendas', 'itens_venda', 'pagamentos_venda', 'outbox'].map((t) => contagem(raw, t))).toEqual([0, 0, 0, 0]);
      const venda = await checkout.concluir();
      expect(venda.id).toBe(registro.vendaId);
      expect(['vendas', 'itens_venda', 'pagamentos_venda', 'outbox'].map((t) => contagem(raw, t))).toEqual([1, 1, 2, 1]);
    } finally { raw.close(); }
  });

  it('recusa saldo aberto e mudanças ou descarte após recebimento', async () => {
    const raw = new DatabaseSync(':memory:');
    try {
      const checkout = criar(raw, new Memoria());
      await checkout.salvar(registro);
      await expect(checkout.concluir()).rejects.toThrow();
      await expect(checkout.salvar(null)).rejects.toThrow();
      await expect(checkout.salvar({ ...registro, estado: { ...registro.estado, itens: [] } })).rejects.toThrow();
      await expect(checkout.salvar({ ...registro, estado: { ...registro.estado, parcelas: [{ meio: 'pix', valorCentavos: 999 }] } })).rejects.toThrow();
      expect(await checkout.carregar()).toEqual(registro);
      expect(contagem(raw, 'vendas')).toBe(0);
      expect(contagem(raw, 'outbox')).toBe(0);
    } finally { raw.close(); }
  });

  it('recusa rascunho corrompido e múltiplos rascunhos sem descartá-los', async () => {
    const raw = new DatabaseSync(':memory:');
    try {
      const checkout = criar(raw, new Memoria());
      await checkout.salvar(registro);
      raw.prepare('UPDATE rascunhos SET payload_json = ?').run('{inválido');
      await expect(checkout.carregar()).rejects.toThrow();
      raw.prepare('UPDATE rascunhos SET payload_json = ?').run(JSON.stringify(registro));
      raw.prepare('INSERT INTO rascunhos VALUES (?, ?, ?, ?)').run(sessao.contaId, sessao.lojaId, id(6), JSON.stringify({ ...registro, vendaId: id(6) }));
      await expect(checkout.carregar()).rejects.toThrow();
      expect(contagem(raw, 'rascunhos')).toBe(2);
    } finally { raw.close(); }
  });

  it('preserva caixa vinculado e permite limpar apenas depois da conclusão', async () => {
    const raw = new DatabaseSync(':memory:');
    const legado = new Memoria();
    const caixa = { id: id(7), lojaId: sessao.lojaId, aparelhoId: sessao.aparelhoId, operadorId: sessao.operadorId, abertura: { em: registro.criadaEm, trocoInicialCentavos: 0 }, fechamento: null, movimentos: [] };
    try {
      await legado.gravar('caixas', [caixa]);
      const checkout = criar(raw, legado);
      const comCaixa = { ...completo, caixaId: caixa.id };
      await checkout.salvar(comCaixa);
      await expect(checkout.salvar({ ...comCaixa, caixaId: null })).rejects.toThrow();
      const venda = await checkout.concluir();
      expect(venda.caixaId).toBe(caixa.id);
      expect(raw.prepare('SELECT caixa_id FROM vendas WHERE id = ?').get(venda.id)).toMatchObject({ caixa_id: caixa.id });
      expect(JSON.parse((raw.prepare('SELECT payload_json FROM outbox').get() as { payload_json: string }).payload_json).dados.caixaId).toBe(caixa.id);
      await expect(checkout.salvar(comCaixa)).rejects.toThrow();
      await checkout.salvar(null);
      expect(await checkout.carregar()).toBeNull();
      expect(contagem(raw, 'vendas')).toBe(1);
      expect(contagem(raw, 'outbox')).toBe(1);
    } finally { raw.close(); }
  });

  it('preserva caixa ao regravar venda cancelada e recupera checkout concluído', async () => {
    const raw = new DatabaseSync(':memory:');
    const legado = new Memoria();
    const caixa = { id: id(7), lojaId: sessao.lojaId, aparelhoId: sessao.aparelhoId, operadorId: sessao.operadorId, abertura: { em: registro.criadaEm, trocoInicialCentavos: 0 }, fechamento: null, movimentos: [] };
    let proximo = 20;
    try {
      await legado.gravar('caixas', [caixa]);
      const armazenamento = new ArmazenamentoSqlite(async () => sqliteBanco(raw), legado);
      const checkout = new CheckoutSqlite(armazenamento, () => id(proximo++));
      await checkout.salvar({ ...completo, caixaId: caixa.id });
      const venda = await checkout.concluir();
      const estado = await armazenamento.obter<{ vendas: typeof venda[]; numeroBase: number }>('vendas');
      expect(estado).not.toBeNull();
      await armazenamento.gravar('vendas', { ...estado!, vendas: estado!.vendas.map((v) => ({ ...v, status: 'cancelada' })) });
      expect(raw.prepare('SELECT caixa_id FROM vendas WHERE id = ?').get(venda.id)).toMatchObject({ caixa_id: caixa.id });
      expect((await checkout.carregar())?.estado.concluidaId).toBe(venda.id);
      expect((await checkout.concluir()).status).toBe('cancelada');
    } finally { raw.close(); }
  });

  it('recupera vínculo antigo explícito e atualiza payload e outbox ao reabrir', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'vinculo-legado-'));
    const caminho = join(dir, 'db.sqlite');
    const legado = new Memoria();
    let raw = new DatabaseSync(caminho);
    const caixa = { id: id(7), lojaId: sessao.lojaId, aparelhoId: sessao.aparelhoId, operadorId: sessao.operadorId, abertura: { em: registro.criadaEm, trocoInicialCentavos: 0 }, fechamento: null, movimentos: [] };
    try {
      await legado.gravar('caixas', [caixa]);
      const checkout = criar(raw, legado);
      await checkout.salvar({ ...completo, caixaId: caixa.id });
      const venda = await checkout.concluir();
      const antiga = { ...venda }; delete antiga.caixaId;
      raw.prepare('UPDATE vendas SET payload_json = ?').run(JSON.stringify(antiga));
      const mutacao = JSON.parse((raw.prepare('SELECT payload_json FROM outbox').get() as { payload_json: string }).payload_json);
      mutacao.dados.caixaId = null;
      raw.prepare('UPDATE outbox SET payload_json = ?').run(JSON.stringify(mutacao));
      await expect(checkout.carregar()).rejects.toThrow('Vínculo da outbox divergente');
      expect(JSON.parse((raw.prepare('SELECT payload_json FROM vendas').get() as { payload_json: string }).payload_json).caixaId).toBeUndefined();
      expect(JSON.parse((raw.prepare('SELECT payload_json FROM outbox').get() as { payload_json: string }).payload_json).dados.caixaId).toBeNull();
      delete mutacao.dados.caixaId;
      raw.prepare('UPDATE outbox SET payload_json = ?').run(JSON.stringify(mutacao));
      raw.close(); raw = new DatabaseSync(caminho);
      expect(await criar(raw, legado).concluir()).toEqual(venda);
      expect(JSON.parse((raw.prepare('SELECT payload_json FROM vendas').get() as { payload_json: string }).payload_json).caixaId).toBe(caixa.id);
      expect(JSON.parse((raw.prepare('SELECT payload_json FROM outbox').get() as { payload_json: string }).payload_json).dados.caixaId).toBe(caixa.id);
      expect(await criar(raw, legado).concluir()).toEqual(venda);
    } finally { raw.close(); rmSync(dir, { recursive: true, force: true }); }
  });

  it('preserva ausência de vínculo legado mesmo com caixa e venda na mesma data', async () => {
    const raw = new DatabaseSync(':memory:');
    const legado = new Memoria();
    const caixa = { id: id(7), lojaId: sessao.lojaId, aparelhoId: sessao.aparelhoId, operadorId: sessao.operadorId, abertura: { em: registro.criadaEm, trocoInicialCentavos: 0 }, fechamento: null, movimentos: [] };
    try {
      await legado.gravar('caixas', [caixa]);
      const checkout = criar(raw, legado);
      await checkout.salvar(completo);
      const venda = await checkout.concluir();
      const antiga = { ...venda }; delete antiga.caixaId;
      raw.prepare('UPDATE vendas SET payload_json = ?').run(JSON.stringify(antiga));
      const mutacao = JSON.parse((raw.prepare('SELECT payload_json FROM outbox').get() as { payload_json: string }).payload_json);
      delete mutacao.dados.caixaId;
      raw.prepare('UPDATE outbox SET payload_json = ?').run(JSON.stringify(mutacao));
      expect((await checkout.concluir()).caixaId ?? null).toBeNull();
      expect((raw.prepare('SELECT caixa_id FROM vendas').get() as { caixa_id: string | null }).caixa_id).toBeNull();
      expect(JSON.parse((raw.prepare('SELECT payload_json FROM outbox').get() as { payload_json: string }).payload_json).dados.caixaId ?? null).toBeNull();
    } finally { raw.close(); }
  });

  it.each(['checkout', 'fechamento'] as const)('serializa %s antes da operação concorrente sem gravar o perdedor', async (primeiro) => {
    const raw = new DatabaseSync(':memory:');
    const legado = new Memoria();
    const caixa = { id: id(7), lojaId: sessao.lojaId, aparelhoId: sessao.aparelhoId, operadorId: sessao.operadorId, abertura: { em: registro.criadaEm, trocoInicialCentavos: 0 }, fechamento: null, movimentos: [] };
    const fechado = { ...caixa, fechamento: { em: '2026-10-28T13:00:00.000Z', esperadoCentavos: 0, contadoCentavos: 0 } };
    let liberar!: () => void;
    let sinalizar!: () => void;
    const bloqueado = new Promise<void>((resolve) => { sinalizar = resolve; });
    const barreira = new Promise<void>((resolve) => { liberar = resolve; });
    let ativo = false;
    const base = sqliteBanco(raw);
    const banco: BancoSqlite = { ...base, withExclusiveTransactionAsync: (tarefa) => base.withExclusiveTransactionAsync((tx) => tarefa({
      ...tx,
      async runAsync(sql, ...params) {
        if (ativo && sql.startsWith(primeiro === 'checkout' ? 'INSERT INTO rascunhos' : 'INSERT INTO caixas')) {
          ativo = false; sinalizar(); await barreira;
        }
        return tx.runAsync(sql, ...params);
      },
    })) };
    try {
      await legado.gravar('caixas', [caixa]);
      const armazenamento = new ArmazenamentoSqlite(async () => banco, legado);
      const checkout = new CheckoutSqlite(armazenamento, () => id(30));
      await armazenamento.obter('caixas');
      ativo = true;
      const primeira = primeiro === 'checkout' ? checkout.salvar({ ...registro, caixaId: caixa.id }) : armazenamento.gravar('caixas', [fechado]);
      await bloqueado;
      const segunda = primeiro === 'checkout' ? armazenamento.gravar('caixas', [fechado]) : checkout.salvar({ ...registro, caixaId: caixa.id });
      const rejeitada = expect(segunda).rejects.toThrow();
      liberar();
      await primeira;
      await rejeitada;
      expect(await checkout.carregar()).toEqual(primeiro === 'checkout' ? { ...registro, caixaId: caixa.id } : null);
      expect(await armazenamento.obter('caixas')).toEqual([primeiro === 'checkout' ? caixa : fechado]);
      if (primeiro === 'fechamento') {
        await expect(armazenamento.gravar('caixas', [])).rejects.toThrow('não pode ser removido');
        expect(await armazenamento.obter('caixas')).toEqual([fechado]);
      }
      expect(contagem(raw, 'vendas')).toBe(0);
      expect(contagem(raw, 'outbox')).toBe(0);
    } finally { liberar(); raw.close(); }
  });

  it('recusa fechamento calculado antes da conclusão já confirmada e permite retry atualizado', async () => {
    const raw = new DatabaseSync(':memory:');
    const legado = new Memoria();
    const caixa = { id: id(7), lojaId: sessao.lojaId, aparelhoId: sessao.aparelhoId, operadorId: sessao.operadorId, abertura: { em: registro.criadaEm, trocoInicialCentavos: 0 }, fechamento: null, movimentos: [] };
    try {
      await legado.gravar('caixas', [caixa]);
      let proximo = 20;
      const armazenamento = new ArmazenamentoSqlite(async () => sqliteBanco(raw), legado);
      const checkout = new CheckoutSqlite(armazenamento, () => id(proximo++));
      await checkout.salvar({ ...completo, caixaId: caixa.id });
      const venda = await checkout.concluir();
      const fechamento = { em: '2026-10-28T13:00:00.000Z', esperadoCentavos: 0, contadoCentavos: 1500 };
      await expect(armazenamento.gravar('caixas', [{ ...caixa, fechamento }])).rejects.toThrow('Vendas do caixa mudaram');
      expect(await armazenamento.obter('caixas')).toEqual([caixa]);
      expect((await armazenamento.obter<{ vendas: typeof venda[] }>('vendas'))?.vendas).toEqual([venda]);
      const correto = { ...caixa, fechamento: { ...fechamento, esperadoCentavos: 1500 } };
      await armazenamento.gravar('caixas', [correto]);
      expect(await armazenamento.obter('caixas')).toEqual([correto]);
    } finally { raw.close(); }
  });

  it('reverte cancelamento com falha na outbox e persiste uma única mutação no retry', async () => {
    const raw = new DatabaseSync(':memory:');
    const legado = new Memoria();
    let falhar = false;
    let proximo = 20;
    try {
      const armazenamento = new ArmazenamentoSqlite(async () => sqliteBanco(raw, (sql) => falhar && sql.includes('INSERT INTO outbox')), legado);
      const checkout = new CheckoutSqlite(armazenamento, () => id(proximo++));
      await checkout.salvar(completo);
      const venda = await checkout.concluir();
      const cancelada = { ...venda, status: 'cancelada' as const, cancelamento: { id: id(90), em: registro.criadaEm, operadorId: sessao.operadorId, motivo: 'Cancelamento solicitado pelo operador', estorno: 'nao_realizado' as const } };
      const estado = { vendas: [cancelada], numeroBase: 0 };
      falhar = true;
      await expect(armazenamento.gravar('vendas', estado)).rejects.toThrow();
      falhar = false;
      expect((await armazenamento.obter<typeof estado>('vendas'))?.vendas[0]).toEqual(venda);
      expect(contagem(raw, 'outbox')).toBe(1);
      await armazenamento.gravar('vendas', estado);
      await armazenamento.gravar('vendas', estado);
      expect(contagem(raw, 'outbox')).toBe(2);
      expect(JSON.parse((raw.prepare('SELECT payload_json FROM outbox WHERE id = ?').get(id(90)) as { payload_json: string }).payload_json).dados).toEqual(cancelada);
    } finally { raw.close(); }
  });

  it('rejeita id divergente na coluna e conclusão sem venda', async () => {
    const raw = new DatabaseSync(':memory:');
    try {
      const checkout = criar(raw, new Memoria());
      await checkout.salvar(registro);
      raw.prepare('UPDATE rascunhos SET venda_id = ?').run(id(6));
      await expect(checkout.carregar()).rejects.toThrow();
      raw.prepare('UPDATE rascunhos SET venda_id = ?, payload_json = ?').run(registro.vendaId, JSON.stringify({ ...registro, estado: { ...registro.estado, concluidaId: registro.vendaId } }));
      await expect(checkout.carregar()).rejects.toThrow();
      await expect(checkout.concluir()).rejects.toThrow();
      await expect(checkout.salvar(null)).rejects.toThrow();
      expect(contagem(raw, 'rascunhos')).toBe(1);
    } finally { raw.close(); }
  });

  it('recusa recuperação quando o conteúdo da venda diverge do rascunho', async () => {
    const raw = new DatabaseSync(':memory:');
    try {
      const checkout = criar(raw, new Memoria());
      await checkout.salvar(completo);
      await checkout.concluir();
      const alterado = { ...completo, estado: { ...completo.estado, concluidaId: completo.vendaId, itens: [{ ...completo.estado.itens[0]!, descricao: 'Outro' }] } };
      raw.prepare('UPDATE rascunhos SET payload_json = ?').run(JSON.stringify(alterado));
      await expect(checkout.carregar()).rejects.toThrow();
      await expect(checkout.concluir()).rejects.toThrow();
      await expect(checkout.salvar(null)).rejects.toThrow();
      expect(contagem(raw, 'rascunhos')).toBe(1);
      expect(contagem(raw, 'vendas')).toBe(1);
      expect(contagem(raw, 'outbox')).toBe(1);
    } finally { raw.close(); }
  });

  it('reverte falha antes do COMMIT e conclui uma vez na tentativa seguinte', async () => {
    const raw = new DatabaseSync(':memory:');
    const legado = new Memoria();
    let falhaCommit = false;
    let proximo = 20;
    try {
      const conexao = sqliteBanco(raw);
      const banco = conectarTransacoes({ ...conexao, async execAsync(sql) {
        if (sql === 'COMMIT' && falhaCommit) throw new Error('falha no commit');
        await conexao.execAsync(sql);
      } });
      const checkout = new CheckoutSqlite(new ArmazenamentoSqlite(async () => banco, legado), () => id(proximo++));
      await checkout.salvar(completo);
      falhaCommit = true;
      await expect(checkout.concluir()).rejects.toThrow('falha no commit');
      falhaCommit = false;
      expect(await checkout.carregar()).toEqual(completo);
      expect(['vendas', 'itens_venda', 'pagamentos_venda', 'outbox'].map((t) => contagem(raw, t))).toEqual([0, 0, 0, 0]);
      const venda = await checkout.concluir();
      expect(await checkout.concluir()).toEqual(venda);
      expect(['vendas', 'itens_venda', 'pagamentos_venda', 'outbox'].map((t) => contagem(raw, t))).toEqual([1, 1, 2, 1]);
    } finally { raw.close(); }
  });

  describe('P0-01-E: venda concluída e outbox na mesma transação', () => {
    const caixa = { id: id(7), lojaId: sessao.lojaId, aparelhoId: sessao.aparelhoId, operadorId: sessao.operadorId, abertura: { em: registro.criadaEm, trocoInicialCentavos: 0 }, fechamento: null, movimentos: [] };
    const idParcela = id(70);
    const rascunho: RegistroCheckout = { ...completo, caixaId: caixa.id, estado: { ...completo.estado,
      itens: [{ ...completo.estado.itens[0]!, precoUnitarioCentavos: 1500 }, { chave: 'linha-2', produtoId: null, descricao: 'Avulso 2', precoUnitarioCentavos: 1000, quantidadeMilesimos: 1000, unidade: 'un', ean: null }],
      parcelas: [{ ...completo.estado.parcelas[0]!, id: idParcela }, completo.estado.parcelas[1]!] } };
    const json = (raw: DatabaseSync, sql: string) => JSON.parse((raw.prepare(sql).get() as { payload_json: string }).payload_json);
    const ids = (raw: DatabaseSync, tabela: string) => (raw.prepare(`SELECT id FROM ${tabela} ORDER BY posicao`).all() as { id: string }[]).map((l) => l.id);

    it('grava vínculos, ids e outbox de forma idêntica e é idempotente após reabrir o arquivo', async () => {
      const dir = mkdtempSync(join(tmpdir(), 'checkout-p001e-'));
      const caminho = join(dir, 'db.sqlite');
      const legado = new Memoria();
      let raw = new DatabaseSync(caminho);
      try {
        await legado.gravar('caixas', [caixa]);
        const checkout = criar(raw, legado);
        await checkout.salvar(rascunho);
        const venda = await checkout.concluir();
        raw.close(); raw = new DatabaseSync(caminho);

        // a. contagens e vínculo com o caixa em todas as representações
        expect(['vendas', 'itens_venda', 'pagamentos_venda', 'outbox'].map((t) => contagem(raw, t))).toEqual([1, 2, 2, 1]);
        const coluna = (raw.prepare('SELECT id, caixa_id FROM vendas').get() as { id: string; caixa_id: string });
        const persistida = json(raw, 'SELECT payload_json FROM vendas');
        const mutacao = json(raw, 'SELECT payload_json FROM outbox');
        expect(coluna).toEqual({ id: venda.id, caixa_id: caixa.id });
        expect(persistida.caixaId).toBe(caixa.id);
        expect(mutacao.dados.caixaId).toBe(caixa.id);

        // b. ids de pagamentos e itens coincidem entre tabelas filhas, venda e outbox
        const idsPagamentos = ids(raw, 'pagamentos_venda');
        expect(idsPagamentos).toEqual(persistida.pagamentos.map((p: { id: string }) => p.id));
        expect(idsPagamentos).toEqual(mutacao.dados.pagamentos.map((p: { id: string }) => p.id));
        expect(idsPagamentos[0]).toBe(idParcela);
        expect(idsPagamentos[1]).not.toBe(idParcela);
        const idsItens = ids(raw, 'itens_venda');
        expect(idsItens).toEqual(persistida.itens.map((i: { id: string }) => i.id));
        expect(idsItens).toEqual(mutacao.dados.itens.map((i: { id: string }) => i.id));
        const filhos = (raw.prepare('SELECT venda_id FROM pagamentos_venda UNION ALL SELECT venda_id FROM itens_venda').all() as { venda_id: string }[]);
        expect(filhos.every((f) => f.venda_id === venda.id)).toBe(true);

        // c. outbox.dados == venda persistida e a mutação nasce com o instante da venda
        expect(mutacao.dados).toEqual(persistida);
        expect(persistida).toEqual(venda);
        expect(mutacao).toMatchObject({ entidade: 'venda', operacao: 'upsert' });
        expect(mutacao.criadaEm).toBe(venda.criadaEm);

        // d. retomada devolve a mesma venda sem duplicar linhas nem mutações
        expect(await criar(raw, legado).concluir()).toEqual(venda);
        expect(await criar(raw, legado).concluir()).toEqual(venda);
        expect(['vendas', 'itens_venda', 'pagamentos_venda', 'outbox'].map((t) => contagem(raw, t))).toEqual([1, 2, 2, 1]);
        expect(json(raw, 'SELECT payload_json FROM outbox')).toEqual(mutacao);
        expect(ids(raw, 'pagamentos_venda')).toEqual(idsPagamentos);
        expect(ids(raw, 'itens_venda')).toEqual(idsItens);
      } finally { raw.close(); rmSync(dir, { recursive: true, force: true }); }
    });

    // Decisão "o pull não fecha": o fechamento remoto de um caixa com venda em andamento fica adiado no envelope
    // (cursor avança) e só é aplicado depois que a venda é concluída e confirmada, em vez de a venda cair num caixa fechado.
    describe('fechamento remoto com venda em andamento', () => {
      const fechado = { ...caixa, fechamento: { em: '2026-10-28T13:00:00.000Z', esperadoCentavos: 0, contadoCentavos: 0 } };
      const pagina = (cursor = '1') => ({ cursor, mudancas: [{ entidade: 'caixa' as const, operacao: 'upsert' as const, dados: fechado }] });
      const montar = (raw: DatabaseSync, legado: Memoria, inicio = 20) => {
        let proximo = inicio;
        const novoId = () => id(proximo++);
        const storage = new ArmazenamentoSqlite(async () => sqliteBanco(raw), legado);
        return { storage, checkout: new CheckoutSqlite(storage, novoId), sync: new RepositorioSyncSqlite(storage, novoId, () => new Date(registro.criadaEm)) };
      };
      const diferidos = (raw: DatabaseSync) => JSON.parse((raw.prepare("SELECT valor_json FROM estado_local WHERE chave LIKE '%sync_v2%'").get() as { valor_json: string }).valor_json).diferidos as unknown[];

      it('adia o fechamento, conclui a venda no caixa aberto e aplica o fechamento depois da confirmação', async () => {
        const raw = new DatabaseSync(':memory:');
        const legado = new Memoria();
        try {
          await legado.gravar('caixas', [caixa]);
          const { storage, checkout, sync } = montar(raw, legado);
          await checkout.salvar({ ...completo, caixaId: caixa.id });
          // Caminho local continua bloqueado pelo rascunho em andamento.
          await expect(storage.gravar('caixas', [fechado])).rejects.toThrow('Conclua a venda em andamento');
          await sync.aplicarPagina(pagina('7'));
          expect((await sync.estado()).cursor).toBe('7');
          expect(await storage.obter('caixas')).toEqual([caixa]);
          expect(diferidos(raw)).toHaveLength(1);
          // finalizar com a venda ainda em andamento não libera o fechamento.
          await sync.finalizar('2026-10-28T12:30:00.000Z');
          expect(await storage.obter('caixas')).toEqual([caixa]);
          const venda = await checkout.concluir();
          expect(venda.caixaId).toBe(caixa.id);
          expect(raw.prepare('SELECT caixa_id FROM vendas').get()).toMatchObject({ caixa_id: caixa.id });
          expect(contagem(raw, 'outbox')).toBe(1);
          expect(await storage.obter('caixas')).toEqual([caixa]);
          // Com o fechamento adiado, venda nova no mesmo caixa é recusada e não grava rascunho; em outro caixa aberto segue permitida.
          const nova: RegistroCheckout = { ...registro, vendaId: id(11), caixaId: caixa.id };
          await checkout.salvar(null);
          await expect(checkout.salvar(nova)).rejects.toThrow('Este caixa foi fechado em outro aparelho. Sincronize para atualizar antes de vender.');
          expect(contagem(raw, 'rascunhos')).toBe(0);
          const mutacoes = (await sync.estado()).entradas.map((x) => x.mutacao.id);
          expect(mutacoes).toHaveLength(1);
          await sync.confirmar(mutacoes);
          expect(await storage.obter('caixas')).toEqual([fechado]);
          await expect(checkout.salvar(nova)).rejects.toThrow('O caixa selecionado não está aberto.');
          expect(contagem(raw, 'rascunhos')).toBe(0);
          expect(diferidos(raw)).toEqual([]);
          expect(contagem(raw, 'outbox')).toBe(0);
          expect((await sync.estado()).cursor).toBe('7');
        } finally { raw.close(); }
      });

      it('com fechamento adiado, rascunho novo em outro caixa aberto continua permitido', async () => {
        const raw = new DatabaseSync(':memory:');
        const legado = new Memoria();
        try {
          await legado.gravar('caixas', [caixa, { ...caixa, id: id(8) }]);
          const { checkout, sync } = montar(raw, legado);
          await checkout.salvar({ ...completo, caixaId: caixa.id });
          await sync.aplicarPagina(pagina());
          await checkout.concluir();
          await checkout.salvar(null);
          await checkout.salvar({ ...registro, vendaId: id(12), caixaId: id(8) });
          expect(contagem(raw, 'rascunhos')).toBe(1);
        } finally { raw.close(); }
      });

      it('sem venda em andamento aplica o fechamento remoto na hora', async () => {
        const raw = new DatabaseSync(':memory:');
        const legado = new Memoria();
        try {
          await legado.gravar('caixas', [caixa]);
          const { storage, sync } = montar(raw, legado);
          await sync.aplicarPagina(pagina());
          expect(await storage.obter('caixas')).toEqual([fechado]);
          expect(diferidos(raw)).toEqual([]);
        } finally { raw.close(); }
      });

      it('rascunho vazio ou de outro caixa não bloqueia o fechamento remoto', async () => {
        const vazio: RegistroCheckout = { ...registro, caixaId: caixa.id, estado: { ...registro.estado, itens: [], parcelas: [] } };
        const outro: RegistroCheckout = { ...completo, caixaId: id(8) };
        for (const r of [vazio, outro]) {
          const raw = new DatabaseSync(':memory:');
          const legado = new Memoria();
          try {
            await legado.gravar('caixas', [caixa, { ...caixa, id: id(8) }]);
            const { storage, checkout, sync } = montar(raw, legado);
            await checkout.salvar(r);
            await sync.aplicarPagina(pagina());
            expect(await storage.obter('caixas')).toEqual([fechado, { ...caixa, id: id(8) }]);
            expect(diferidos(raw)).toEqual([]);
          } finally { raw.close(); }
        }
      });

      it('o adiamento sobrevive a fechar e reabrir o banco em arquivo e é liberado por finalizar após a venda', async () => {
        const dir = mkdtempSync(join(tmpdir(), 'checkout-p001e-diferido-'));
        const caminho = join(dir, 'db.sqlite');
        const legado = new Memoria();
        let raw = new DatabaseSync(caminho);
        try {
          await legado.gravar('caixas', [caixa]);
          let t = montar(raw, legado);
          await t.checkout.salvar({ ...completo, caixaId: caixa.id });
          await t.sync.aplicarPagina(pagina());
          raw.close(); raw = new DatabaseSync(caminho);
          t = montar(raw, legado, 40);
          expect(diferidos(raw)).toHaveLength(1);
          expect(await t.storage.obter('caixas')).toEqual([caixa]);
          const venda = await t.checkout.concluir();
          expect(venda.caixaId).toBe(caixa.id);
          expect(await t.storage.obter('caixas')).toEqual([caixa]);
          raw.close(); raw = new DatabaseSync(caminho);
          t = montar(raw, legado, 60);
          await t.sync.finalizar('2026-10-28T12:30:00.000Z');
          expect(await t.storage.obter('caixas')).toEqual([fechado]);
          expect(diferidos(raw)).toEqual([]);
          expect(contagem(raw, 'outbox')).toBe(1);
        } finally { raw.close(); rmSync(dir, { recursive: true, force: true }); }
      });

      it('paginaEnvelope e liberarDiferidos: a mudança mais recente vence e o diferido só sai sem venda em andamento', () => {
        const p = { contaId: sessao.contaId, lojaId: sessao.lojaId };
        const e = vazioSync();
        e.agregados.caixas = [caixa];
        const bloqueio = new Set([caixa.id]);
        const fecha = (contadoCentavos: number) => ({ cursor: String(contadoCentavos + 1), mudancas: [{ entidade: 'caixa' as const, operacao: 'upsert' as const, dados: { ...fechado, fechamento: { ...fechado.fechamento, contadoCentavos } } }] });
        paginaEnvelope(e, fecha(1), p, bloqueio);
        paginaEnvelope(e, fecha(5), p, bloqueio);
        expect(e.diferidos).toHaveLength(1);
        expect((e.diferidos[0]!.dados as any).fechamento.contadoCentavos).toBe(5);
        expect((e.agregados.caixas[0] as any).fechamento).toBeNull();
        liberarDiferidos(e, bloqueio);
        expect(e.diferidos).toHaveLength(1);
        // Sem o bloqueio, uma mudança nova descarta o diferido antigo e é aplicada.
        paginaEnvelope(e, fecha(9), p);
        expect(e.diferidos).toEqual([]);
        expect((e.agregados.caixas[0] as any).fechamento.contadoCentavos).toBe(9);
        expect(e.confirmados).toEqual(['caixa:' + caixa.id]);
        // liberarDiferidos aplica o diferido assim que o bloqueio some.
        const f = vazioSync();
        f.agregados.caixas = [caixa];
        paginaEnvelope(f, fecha(2), p, bloqueio);
        liberarDiferidos(f);
        expect(f.diferidos).toEqual([]);
        expect((f.agregados.caixas[0] as any).fechamento.contadoCentavos).toBe(2);
        expect(f.confirmados).toEqual(['caixa:' + caixa.id]);
      });
    });
  });

  it.each(['aparelhoId', 'operadorId'] as const)('recusa troca de %s durante a conclusão', async (campo) => {
    const raw = new DatabaseSync(':memory:');
    const legado = new Memoria();
    try {
      const checkout = criar(raw, legado);
      await checkout.salvar(completo);
      const obterOriginal = legado.obter.bind(legado);
      let leituras = 0;
      legado.obter = async <T>(chave: string) => {
        const valor = await obterOriginal<T>(chave);
        if (chave === 'conta' && ++leituras === 2) await legado.gravar('conta', { sessao: { ...sessao, [campo]: id(9) } });
        return valor;
      };
      await expect(checkout.concluir()).rejects.toThrow('Sessão alterada');
      expect(contagem(raw, 'vendas')).toBe(0);
      expect(contagem(raw, 'outbox')).toBe(0);
      expect(contagem(raw, 'rascunhos')).toBe(1);
    } finally { raw.close(); }
  });
});
