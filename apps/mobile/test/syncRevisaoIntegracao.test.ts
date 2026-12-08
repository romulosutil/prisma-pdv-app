// P0-02-F: revisão pelo dono de venda fora da janela offline, mobile contra a API real por HTTP
// (mesmo arranjo de syncIntegracao.test.ts: PGlite ou PostgreSQL via PDV_TEST_POSTGRES_URL).
import { DatabaseSync } from 'node:sqlite';
import { afterAll, afterEach, beforeAll, beforeEach, expect, it, vi } from 'vitest';
import { CONFIRMACAO_ACEITE_EXCEPCIONAL, gerarId, type Sessao } from '@pdv/shared';
import { eq } from 'drizzle-orm';
import { abrirBanco, contaEmTeste, criarAmbiente, chamar, enviar, INICIO, venda as fixtureVenda, type Ambiente } from '../../api/test/ajuda';
import type { Conexao } from '../../api/src/db/conexao';
import { itensVenda, mudancas, mutacoesAplicadas, pagamentosVenda, produtos, revisoesVenda, vendas } from '../../api/src/db/schema';
import { Dados } from '../src/dados/dados';
import { ArmazenamentoSqlite } from '../src/dados/sqlite/armazenamentoSqlite';
import { RepositorioSyncSqlite } from '../src/dados/sqlite/syncSqlite';
import { ArmazenamentoMemoria } from './ambiente';
import { sqliteBanco } from './sqliteBanco';

let banco: Conexao;
let amb: Ambiente;
let url: string;
let abertos: DatabaseSync[] = [];
beforeAll(async () => { banco = await abrirBanco(); }, 30000);
beforeEach(async () => {
  amb = await criarAmbiente(banco);
  url = await amb.app.listen({ port: 0, host: '127.0.0.1' });
  vi.spyOn(Date, 'now').mockReturnValue(INICIO.getTime());
});
afterEach(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); for (const db of abertos) db.close(); abertos = []; await amb.fechar(); });
afterAll(async () => { await banco.fechar(); });

const JUSTIFICATIVA = 'Conferido com o caderno de vendas do dia';

async function instalar(sessao: Sessao) {
  const base = new ArmazenamentoMemoria();
  const raw = new DatabaseSync(':memory:'); abertos.push(raw);
  const storage = new ArmazenamentoSqlite(async () => sqliteBanco(raw), base);
  const dados = new Dados(storage, gerarId, url);
  await dados.conta.registrar(sessao, { email: 'fixture@example.invalid', nomeResponsavel: 'Operador local', nomeLoja: 'Loja de teste', aparelhoNome: 'Teste' });
  await dados.iniciar();
  return { dados, sync: new RepositorioSyncSqlite(storage, gerarId, () => amb.relogio.agora()) };
}

/** Venda feita no INICIO e só sincronizada 8 dias depois (conta do dono, cobrança aprovada), com um vizinho válido. */
async function vendaDeOitoDias() {
  const c = await contaEmTeste(amb);
  amb.relogio.avancarDias(8);
  await chamar(amb, 'POST', '/dev/jobs/cobranca');
  vi.spyOn(Date, 'now').mockReturnValue(amb.relogio.agora().getTime());
  const { dados, sync } = await instalar(c);
  const antiga = fixtureVenda(c);
  await dados.vendas.substituirTodas({ vendas: [antiga], numeroBase: 0 });
  const vizinho = await dados.produtos.criar({ nome: 'Vizinho válido', precoCentavos: 100 });
  await dados.sincronizacao.sincronizar();
  const [pendente] = (await sync.estado()).entradas;
  expect(pendente).toMatchObject({ bloqueada: true, motivo: 'venda_fora_da_janela_offline', mutacao: { dados: antiga } });
  expect(await amb.db.select().from(produtos).where(eq(produtos.id, vizinho.id))).toHaveLength(1);
  // Cópia profunda do que está na fila: ID, data e payload devem permanecer idênticos até o fim.
  const original = JSON.parse(JSON.stringify(pendente!.mutacao));
  return { c, dados, sync, antiga, original };
}

async function contagens() {
  return {
    vendas: await amb.db.$count(vendas), itens: await amb.db.$count(itensVenda), pagamentos: await amb.db.$count(pagamentosVenda),
    mudancas: await amb.db.$count(mudancas), acks: await amb.db.$count(mutacoesAplicadas),
  };
}

it('pedido de revisão não aceita a venda: o push segue rejeitando, a entrada fica intacta e o vizinho é confirmado', async () => {
  const { c, dados, sync, antiga, original } = await vendaDeOitoDias();
  const revisao = await dados.sincronizacao.pedirRevisao(original.id, 'Sem internet na feira');
  expect(revisao).toMatchObject({ id: original.id, vendaId: antiga.id, estado: 'pendente', observacao: 'Sem internet na feira', vendaCriadaEm: antiga.criadaEm, venda: antiga });
  expect(await amb.db.$count(revisoesVenda)).toBe(1);
  // O pedido reenviou a entrada e o servidor a recusou de novo, agora como em revisão.
  expect((await sync.estado()).entradas).toEqual([expect.objectContaining({ bloqueada: true, motivo: 'venda_em_revisao', mutacao: original })]);

  const novoVizinho = await dados.produtos.criar({ nome: 'Outro vizinho', precoCentavos: 200 });
  await dados.sincronizacao.retentarRejeitadas();
  await dados.sincronizacao.sincronizar({ forcar: true });
  const entradas = (await sync.estado()).entradas;
  expect(entradas).toHaveLength(1);
  expect(entradas[0]).toMatchObject({ bloqueada: true, motivo: 'venda_em_revisao' });
  expect(entradas[0]!.mutacao).toEqual(original);
  expect(await amb.db.select().from(produtos).where(eq(produtos.id, novoVizinho.id))).toHaveLength(1);
  expect(await amb.db.select().from(vendas).where(eq(vendas.id, antiga.id))).toEqual([]);
  expect(await amb.db.select().from(mutacoesAplicadas).where(eq(mutacoesAplicadas.id, original.id))).toEqual([]);
  expect(dados.vendas.obter().vendas).toEqual([antiga]);
  // Pedir de novo não cria outra revisão nem muda a entrada.
  await expect(dados.sincronizacao.pedirRevisao(original.id)).rejects.toMatchObject({ codigo: 'conflito' });
  expect(await amb.db.$count(revisoesVenda)).toBe(1);
  expect(JSON.stringify(await dados.sincronizacao.exportar())).not.toContain(c.token);
}, 30000);

it('após o aceite do dono o aparelho reenvia a mesma mutação: 1 venda com a data original, 1 ACK e replay sem duplicar', async () => {
  const { c, dados, sync, antiga, original } = await vendaDeOitoDias();
  await dados.sincronizacao.pedirRevisao(original.id);
  // O dono decide pelo cliente HTTP do app (a conta de teste é do dono).
  const decidida = await dados.backend.decidirRevisaoVenda!(original.id, { decisao: 'aceitar', justificativa: JUSTIFICATIVA, confirmacao: CONFIRMACAO_ACEITE_EXCEPCIONAL }, c.token);
  expect(decidida).toMatchObject({ estado: 'aceita', justificativa: JUSTIFICATIVA, decididaPor: c.operadorId });
  expect((await sync.estado()).entradas).toEqual([expect.objectContaining({ bloqueada: true, motivo: 'venda_em_revisao', mutacao: original })]);

  await dados.sincronizacao.sincronizar();
  expect((await sync.estado()).entradas).toEqual([]);
  expect(dados.sincronizacao.obter()).toMatchObject({ pendentes: 0, rejeitadas: 0, situacao: 'ocioso' });
  const gravadas = await amb.db.select().from(vendas).where(eq(vendas.id, antiga.id));
  expect(gravadas).toHaveLength(1);
  expect(gravadas[0]!.criadoEm.toISOString()).toBe(antiga.criadaEm);
  expect(await amb.db.select().from(mutacoesAplicadas).where(eq(mutacoesAplicadas.id, original.id))).toHaveLength(1);
  expect(dados.vendas.obter().vendas).toEqual([antiga]);

  const antes = await contagens();
  const mudancasAntes = await amb.db.select().from(mudancas);
  await dados.sincronizacao.sincronizar({ forcar: true });
  // Replay direto da mesma mutação: o servidor confirma pelo ACK e não grava nada de novo.
  const replay = await enviar(amb, c, [original]);
  expect(replay.corpo).toMatchObject({ aceitas: [original.id], rejeitadas: [] });
  expect(await contagens()).toEqual(antes);
  expect(await amb.db.select().from(mudancas)).toEqual(mudancasAntes);
  expect(antes).toMatchObject({ vendas: 1, itens: antiga.itens.length, pagamentos: antiga.pagamentos.length });
}, 30000);

it('recusa definitiva: o push devolve venda_recusada_na_revisao, nada é gravado e a venda segue local e exportável', async () => {
  const { c, dados, sync, antiga, original } = await vendaDeOitoDias();
  await dados.sincronizacao.pedirRevisao(original.id);
  const recusada = await dados.backend.decidirRevisaoVenda!(original.id, { decisao: 'recusar', justificativa: 'Venda lançada em duplicidade no caderno' }, c.token);
  expect(recusada.estado).toBe('recusada');
  await dados.sincronizacao.retentarRejeitadas();
  await dados.sincronizacao.sincronizar({ forcar: true });
  const entradas = (await sync.estado()).entradas;
  expect(entradas).toEqual([expect.objectContaining({ bloqueada: true, motivo: 'venda_recusada_na_revisao' })]);
  expect(entradas[0]!.mutacao).toEqual(original);
  expect(await amb.db.select().from(vendas).where(eq(vendas.id, antiga.id))).toEqual([]);
  expect(await amb.db.select().from(mutacoesAplicadas).where(eq(mutacoesAplicadas.id, original.id))).toEqual([]);
  expect(dados.vendas.obter().vendas).toEqual([antiga]);
  // Sincronizar de novo não reabre a entrada recusada.
  await dados.sincronizacao.sincronizar({ forcar: true });
  expect((await sync.estado()).entradas).toEqual([expect.objectContaining({ bloqueada: true, motivo: 'venda_recusada_na_revisao', mutacao: original })]);
  const exportado = await dados.sincronizacao.exportar();
  expect(JSON.parse(exportado).entradas[0].mutacao).toEqual(original);
  expect(exportado).not.toContain(c.token);
  expect(await dados.sincronizacao.listarRevisoes()).toEqual([expect.objectContaining({ id: original.id, estado: 'recusada', justificativa: 'Venda lançada em duplicidade no caderno' })]);
}, 30000);
