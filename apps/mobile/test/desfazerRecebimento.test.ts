import { DatabaseSync } from 'node:sqlite';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import type { Armazenamento } from '../src/dados/armazenamento';
import { CarrinhoDuravel } from '../src/dados/carrinhoDuravel';
import { CheckoutNavegador } from '../src/dados/checkoutNavegador';
import { parcelaDesfazivel } from '../src/dados/recebimentoDesfeito';
import { ArmazenamentoSqlite } from '../src/dados/sqlite/armazenamentoSqlite';
import { CheckoutSqlite } from '../src/dados/sqlite/checkoutSqlite';
import { VERSAO_SCHEMA } from '../src/dados/sqlite/schema';
import type { VendasRepo } from '../src/dados/vendas';
import { ArmazenamentoMemoria } from './ambiente';
import { sqliteBanco } from './sqliteBanco';

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const sessao = { token: 'token', contaId: id(1), lojaId: id(2), aparelhoId: id(3), operadorId: id(4) };
const AGORA = '2026-12-08T15:00:00.000Z';
const pix = { meio: 'pix' as const, provedor: null, valorCentavos: 1000 };
const dinheiro = { meio: 'dinheiro' as const, provedor: null, valorCentavos: 500, trocoCentavos: 0 };

const dirs: string[] = [];
const abertos: DatabaseSync[] = [];
afterEach(() => {
  for (const db of abertos.splice(0)) { try { db.close(); } catch { /* já fechado */ } }
  for (const d of dirs.splice(0)) rmSync(d, { recursive: true, force: true });
});

function montar() {
  const dir = mkdtempSync(join(tmpdir(), 'desfazer-recebimento-')); dirs.push(dir);
  const caminho = join(dir, 'db.sqlite');
  const legado: Armazenamento = { obter: async <T>(chave: string) => (chave === 'conta' ? { sessao } as T : null), gravar: async () => {}, remover: async () => {}, limpar: async () => {} };
  let raw = new DatabaseSync(caminho); abertos.push(raw);
  const falha = { quando: null as null | ((sql: string) => boolean) };
  let seq = 100; let vendaId = id(50);
  const abrir = () => {
    const checkout = new CheckoutSqlite(new ArmazenamentoSqlite(async () => sqliteBanco(raw, (sql) => falha.quando?.(sql) ?? false), legado), () => id(seq++));
    const carrinho = new CarrinhoDuravel();
    // O primeiro novoId() vira o id da venda; os seguintes, os ids de auditoria.
    carrinho.configurar(checkout, { novoId: () => { const v = vendaId; vendaId = id(seq++); return v; }, agora: () => AGORA, caixaId: () => null });
    return { checkout, carrinho };
  };
  const reabrir = () => { raw.close(); raw = new DatabaseSync(caminho); abertos.push(raw); return abrir(); };
  return { ...abrir(), raw: () => raw, falha, reabrir };
}
const contar = (raw: DatabaseSync, tabela: string) => (raw.prepare(`SELECT COUNT(*) AS n FROM ${tabela}`).get() as { n: number }).n;
const parcelasNoDisco = (raw: DatabaseSync) => JSON.parse((raw.prepare('SELECT payload_json FROM rascunhos').get() as { payload_json: string }).payload_json).estado.parcelas;

describe('desfazer recebimento (SQLite)', () => {
  it('o schema local está na versão 3', () => { expect(VERSAO_SCHEMA).toBe(3); });

  it('remove a parcela manual e grava a auditoria no mesmo commit', async () => {
    const t = montar();
    await t.carrinho.adicionarAvulso(2500, 'Avulso');
    const vendaId = t.carrinho.vendaIdAtual();
    await t.carrinho.adicionarParcela(pix); await t.carrinho.adicionarParcela(dinheiro);
    expect((t.raw().prepare('PRAGMA user_version').get() as { user_version: number }).user_version).toBe(3);
    await t.carrinho.desfazerRecebimento(0, 'valor_errado');
    expect(t.carrinho.obter().parcelas).toEqual([dinheiro]);
    expect(parcelasNoDisco(t.raw())).toEqual([dinheiro]);
    expect(t.carrinho.vendaIdAtual()).toBe(vendaId);
    const auditorias = await t.carrinho.listarRecebimentosDesfeitos();
    expect(auditorias).toHaveLength(1);
    expect(auditorias[0]).toMatchObject({
      contaId: sessao.contaId, lojaId: sessao.lojaId, vendaId, meio: 'pix', valorCentavos: 1000, trocoCentavos: 0,
      provedor: null, confirmacao: null, operadorId: sessao.operadorId, motivo: 'valor_errado', motivoTexto: null, em: AGORA,
    });
  });

  it('se a gravação falhar, nada muda (parcela, disco e auditoria)', async () => {
    const t = montar();
    await t.carrinho.adicionarAvulso(2500, 'Avulso'); await t.carrinho.adicionarParcela(pix);
    const antes = t.carrinho.obter(); const disco = t.raw().prepare('SELECT payload_json FROM rascunhos').get();
    // Falha só no UPDATE do rascunho, depois do INSERT da auditoria: a transação inteira precisa reverter.
    t.falha.quando = (sql) => sql.startsWith('UPDATE rascunhos');
    await expect(t.carrinho.desfazerRecebimento(0, 'engano')).rejects.toThrow();
    t.falha.quando = null;
    expect(t.carrinho.obter()).toBe(antes);
    expect(t.raw().prepare('SELECT payload_json FROM rascunhos').get()).toEqual(disco);
    expect(contar(t.raw(), 'recebimentos_desfeitos')).toBe(0);
    await t.carrinho.desfazerRecebimento(0, 'engano');
    expect(t.carrinho.obter().parcelas).toEqual([]);
    expect(contar(t.raw(), 'recebimentos_desfeitos')).toBe(1);
  });

  it.each([
    ['Pix integrado', { meio: 'pix' as const, provedor: 'mercadopago' as const, valorCentavos: 1000, confirmacao: 'integrado' as const }],
    ['Tap no aparelho', { meio: 'tap' as const, provedor: 'infinitepay' as const, valorCentavos: 1000, confirmacao: 'aparelho' as const, identificadorExterno: 'nsu-1' }],
  ])('recusa parcela confirmada pelo provedor: %s', async (_nome, parcela) => {
    const t = montar();
    await t.carrinho.adicionarAvulso(2500, 'Avulso'); await t.carrinho.adicionarParcela(parcela);
    expect(parcelaDesfazivel(parcela)).toBe(false);
    await expect(t.carrinho.desfazerRecebimento(0, 'engano')).rejects.toThrow(/provedor/);
    // Também recusada pela camada de persistência, sem passar pela fachada.
    await expect(t.checkout.desfazerRecebimento({ indice: 0, motivo: 'engano', id: id(90), em: AGORA })).rejects.toThrow(/provedor/);
    expect(t.carrinho.obter().parcelas).toEqual([parcela]);
    expect(contar(t.raw(), 'recebimentos_desfeitos')).toBe(0);
  });

  it('só aceita parcelas manuais (dinheiro, Pix chave, cartão confirmado à mão)', () => {
    expect(parcelaDesfazivel(pix)).toBe(true);
    expect(parcelaDesfazivel(dinheiro)).toBe(true);
    expect(parcelaDesfazivel({ meio: 'cartao_credito', provedor: null, valorCentavos: 1, confirmacao: 'manual' })).toBe(true);
    expect(parcelaDesfazivel({ meio: 'cartao_debito', provedor: 'stone', valorCentavos: 1, confirmacao: 'manual' })).toBe(true);
    expect(parcelaDesfazivel({ meio: 'cartao_debito', provedor: 'infinitepay', valorCentavos: 1, confirmacao: 'integrado' })).toBe(false);
  });

  it('motivo "Outro" exige texto de 3 a 120 caracteres; motivo desconhecido é recusado', async () => {
    const t = montar();
    await t.carrinho.adicionarAvulso(2500, 'Avulso'); await t.carrinho.adicionarParcela(pix);
    await expect(t.carrinho.desfazerRecebimento(0, 'outro')).rejects.toThrow(/Descreva o motivo/);
    await expect(t.carrinho.desfazerRecebimento(0, 'outro', '  ab ')).rejects.toThrow(/Descreva o motivo/);
    await expect(t.carrinho.desfazerRecebimento(0, 'outro', 'x'.repeat(121))).rejects.toThrow(/Descreva o motivo/);
    await expect(t.carrinho.desfazerRecebimento(0, 'inventado' as never)).rejects.toThrow(/motivo/);
    await expect(t.checkout.desfazerRecebimento({ indice: 0, motivo: 'outro', id: id(91), em: AGORA })).rejects.toThrow(/Descreva o motivo/);
    expect(t.carrinho.obter().parcelas).toHaveLength(1);
    await t.carrinho.desfazerRecebimento(0, 'outro', '  Cliente trocou de ideia  ');
    expect((await t.carrinho.listarRecebimentosDesfeitos())[0]).toMatchObject({ motivo: 'outro', motivoTexto: 'Cliente trocou de ideia' });
  });

  it('recusa índice inexistente e venda já concluída', async () => {
    const t = montar();
    await t.carrinho.adicionarAvulso(1000, 'Avulso'); await t.carrinho.adicionarParcela(pix);
    await expect(t.carrinho.desfazerRecebimento(3, 'engano')).rejects.toThrow(/não encontrado/);
    await t.carrinho.concluir();
    await expect(t.carrinho.desfazerRecebimento(0, 'engano')).rejects.toThrow(/já foi concluída/);
    expect(contar(t.raw(), 'recebimentos_desfeitos')).toBe(0);
  });

  it('a auditoria sobrevive ao reinício e é imutável', async () => {
    const t = montar();
    await t.carrinho.adicionarAvulso(2500, 'Avulso'); await t.carrinho.adicionarParcela(pix);
    await t.carrinho.desfazerRecebimento(0, 'cliente_desistiu');
    const antes = await t.carrinho.listarRecebimentosDesfeitos();
    const reaberto = t.reabrir();
    expect(await reaberto.carrinho.listarRecebimentosDesfeitos()).toEqual(antes);
    expect(antes).toHaveLength(1);
    expect(() => t.raw().exec("UPDATE recebimentos_desfeitos SET em = 'x'")).toThrow(/imutável/);
    expect(() => t.raw().exec('DELETE FROM recebimentos_desfeitos')).toThrow(/imutável/);
    expect(contar(t.raw(), 'recebimentos_desfeitos')).toBe(1);
  });

  it('sem parcelas, a venda volta a ser editável e pode ser descartada', async () => {
    const t = montar();
    await t.carrinho.adicionarAvulso(2500, 'Avulso'); await t.carrinho.adicionarParcela(pix);
    await expect(t.carrinho.limpar()).rejects.toThrow(/valores recebidos/);
    await expect(t.carrinho.adicionarAvulso(100, 'Extra')).rejects.toThrow();
    await t.carrinho.desfazerRecebimento(0, 'engano');
    await t.carrinho.adicionarAvulso(100, 'Extra');
    expect(t.carrinho.obter().itens).toHaveLength(2);
    await t.carrinho.limpar();
    expect(t.carrinho.obter().itens).toEqual([]);
    expect(contar(t.raw(), 'rascunhos')).toBe(0);
    expect(contar(t.raw(), 'recebimentos_desfeitos')).toBe(1);
  });

  it('concluir depois de desfazer e receber de novo gera uma única venda, com o mesmo ID e só as parcelas válidas', async () => {
    const t = montar();
    await t.carrinho.adicionarAvulso(2500, 'Avulso');
    const vendaId = t.carrinho.vendaIdAtual();
    await t.carrinho.adicionarParcela(pix);
    await t.carrinho.desfazerRecebimento(0, 'valor_errado');
    await t.carrinho.adicionarParcela({ meio: 'dinheiro', provedor: null, valorCentavos: 2500, trocoCentavos: 0 });
    const venda = await t.carrinho.concluir();
    expect(venda.id).toBe(vendaId);
    expect(venda.pagamentos).toHaveLength(1);
    expect(venda.pagamentos[0]).toMatchObject({ meio: 'dinheiro', valorCentavos: 2500 });
    expect(contar(t.raw(), 'vendas')).toBe(1);
    expect(contar(t.raw(), 'pagamentos_venda')).toBe(1);
    const outbox = t.raw().prepare('SELECT payload_json FROM outbox').all() as { payload_json: string }[];
    expect(outbox).toHaveLength(1);
    const mutacao = JSON.parse(outbox[0]!.payload_json);
    expect(mutacao.entidade).toBe('venda'); expect(mutacao.dados.id).toBe(vendaId);
    expect(mutacao.dados.pagamentos.map((p: { meio: string }) => p.meio)).toEqual(['dinheiro']);
    // A auditoria continua local e não vira mutação.
    expect(JSON.stringify(mutacao)).not.toContain('valor_errado');
    expect(await t.carrinho.listarRecebimentosDesfeitos()).toHaveLength(1);
  });
});

describe('desfazer recebimento (adaptador de navegador)', () => {
  function criar() {
    const memoria = new ArmazenamentoMemoria();
    const gravar = memoria.gravar.bind(memoria);
    const falha = { chave: null as null | string };
    memoria.gravar = async (chave, valor) => { if (falha.chave && chave.startsWith(falha.chave)) throw new Error('falha injetada'); return gravar(chave, valor); };
    let seq = 200;
    const checkout = new CheckoutNavegador(memoria, { registrar: async () => { throw new Error('não usado'); } } as unknown as VendasRepo, () => 'p1', () => ({ contaId: sessao.contaId, lojaId: sessao.lojaId, operadorId: sessao.operadorId }));
    const carrinho = new CarrinhoDuravel();
    let primeiro = true;
    carrinho.configurar(checkout, { novoId: () => { if (primeiro) { primeiro = false; return id(60); } return id(seq++); }, agora: () => AGORA, caixaId: () => null });
    return { carrinho, memoria, falha, checkout };
  }

  it('remove a parcela manual e guarda a auditoria com o operador', async () => {
    const { carrinho } = criar();
    await carrinho.adicionarAvulso(2500, 'Avulso'); await carrinho.adicionarParcela(pix); await carrinho.adicionarParcela(dinheiro);
    await carrinho.desfazerRecebimento(1, 'outro', 'Troco errado');
    expect(carrinho.obter().parcelas).toEqual([pix]);
    expect(carrinho.vendaIdAtual()).toBe(id(60));
    expect(await carrinho.listarRecebimentosDesfeitos()).toMatchObject([{ vendaId: id(60), meio: 'dinheiro', valorCentavos: 500, operadorId: sessao.operadorId, motivo: 'outro', motivoTexto: 'Troco errado' }]);
  });

  it('recusa parcela integrada e motivo "Outro" sem texto', async () => {
    const { carrinho } = criar();
    await carrinho.adicionarAvulso(2500, 'Avulso');
    await carrinho.adicionarParcela({ meio: 'pix', provedor: 'mercadopago', valorCentavos: 1000, confirmacao: 'integrado' });
    await expect(carrinho.desfazerRecebimento(0, 'engano')).rejects.toThrow(/provedor/);
    await expect(carrinho.desfazerRecebimento(0, 'outro')).rejects.toThrow();
    expect(carrinho.obter().parcelas).toHaveLength(1);
    expect(await carrinho.listarRecebimentosDesfeitos()).toEqual([]);
  });

  it('se gravar o rascunho falhar, a auditoria é retirada e a tela não muda', async () => {
    const { carrinho, falha } = criar();
    await carrinho.adicionarAvulso(2500, 'Avulso'); await carrinho.adicionarParcela(pix);
    const antes = carrinho.obter();
    falha.chave = 'checkout-demo:';
    await expect(carrinho.desfazerRecebimento(0, 'engano')).rejects.toThrow('falha injetada');
    falha.chave = null;
    expect(carrinho.obter()).toBe(antes);
    expect(await carrinho.listarRecebimentosDesfeitos()).toEqual([]);
  });
});
