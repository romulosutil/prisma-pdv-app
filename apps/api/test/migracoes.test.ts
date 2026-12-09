import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PASTA_MIGRACOES, verificarMigracoes, type ExecutorSql } from '../src/db/migracoes';

const TAGS = (JSON.parse(readFileSync(`${PASTA_MIGRACOES}/meta/_journal.json`, 'utf8')) as { entries: Array<{ tag: string }> }).entries.map((e) => e.tag);

const executorPglite = (cliente: PGlite): ExecutorSql => ({
  consultar: async (texto) => (await cliente.query(texto)).rows as Array<Record<string, unknown>>,
});

/** Aplica as migrações reais num PGlite novo (o mesmo caminho de `abrirPglite`). */
async function pgliteMigrado(): Promise<PGlite> {
  const [{ drizzle }, { migrate }] = await Promise.all([import('drizzle-orm/pglite'), import('drizzle-orm/pglite/migrator')]);
  const cliente = new PGlite();
  await migrate(drizzle(cliente), { migrationsFolder: PASTA_MIGRACOES });
  return cliente;
}

describe('verificarMigracoes (PGlite)', () => {
  const abertos: PGlite[] = [];
  afterEach(async () => { await Promise.all(abertos.splice(0).map((c) => c.close())); });

  it('banco sem a tabela de controle: tudo pendente, em ordem do journal', async () => {
    const cliente = new PGlite(); abertos.push(cliente);
    const situacao = await verificarMigracoes(executorPglite(cliente));
    expect(situacao).toEqual({ aplicadas: 0, pendentes: TAGS, desconhecidas: 0 });
    expect(TAGS.length).toBeGreaterThanOrEqual(19);
  });

  it('banco migrado: nada pendente nem desconhecido', async () => {
    const cliente = await pgliteMigrado(); abertos.push(cliente);
    expect(await verificarMigracoes(executorPglite(cliente))).toEqual({ aplicadas: TAGS.length, pendentes: [], desconhecidas: 0 });
  });

  it('banco atrás do código: lista as tags pendentes', async () => {
    const cliente = await pgliteMigrado(); abertos.push(cliente);
    await cliente.query('delete from drizzle.__drizzle_migrations where id in (select id from drizzle.__drizzle_migrations order by created_at desc limit 2)');
    const situacao = await verificarMigracoes(executorPglite(cliente));
    expect(situacao.pendentes).toEqual(TAGS.slice(-2));
    expect(situacao.aplicadas).toBe(TAGS.length - 2);
    expect(situacao.desconhecidas).toBe(0);
  });

  it('banco à frente do código (retorno de versão): conta as migrações desconhecidas sem pendentes', async () => {
    const cliente = await pgliteMigrado(); abertos.push(cliente);
    await cliente.query(`insert into drizzle.__drizzle_migrations (hash, created_at) values ('futura-1', 99999999999990), ('futura-2', 99999999999999)`);
    expect(await verificarMigracoes(executorPglite(cliente))).toEqual({ aplicadas: TAGS.length, pendentes: [], desconhecidas: 2 });
  });
});

describe('aplicação sob trava e modo verificar (postgres-js simulado)', () => {
  afterEach(() => { vi.resetModules(); vi.doUnmock('postgres'); vi.doUnmock('drizzle-orm/postgres-js'); vi.doUnmock('drizzle-orm/postgres-js/migrator'); });

  async function carregar(opcoes: { registros?: Array<{ created_at: string }>; migrarFalha?: Error } = {}) {
    const eventos: string[] = [];
    const registros = opcoes.registros ?? [];
    const fim = vi.fn(async () => { eventos.push('end'); });
    const cliente = Object.assign(
      async (strings: TemplateStringsArray) => { eventos.push(strings.join('?').includes('unlock') ? 'unlock' : 'lock'); return []; },
      {
        unsafe: async (texto: string) => (texto.includes('to_regclass') ? [{ existe: registros.length > 0 }] : registros),
        end: fim,
      },
    );
    vi.doMock('postgres', () => ({ default: () => cliente }));
    vi.doMock('drizzle-orm/postgres-js', () => ({ drizzle: () => ({}) }));
    vi.doMock('drizzle-orm/postgres-js/migrator', () => ({
      migrate: async () => { eventos.push('migrate'); if (opcoes.migrarFalha) throw opcoes.migrarFalha; },
    }));
    return { eventos, fim, modulo: await import('../src/db/migracoes') };
  }

  it('toma a trava antes de migrar, libera depois e fecha o cliente', async () => {
    const { eventos, fim, modulo } = await carregar();
    const aplicadas = await modulo.aplicarMigracoesPostgres('postgres://u:s@h/db');
    expect(eventos).toEqual(['lock', 'migrate', 'unlock', 'end']);
    expect(aplicadas).toEqual(TAGS);
    expect(fim).toHaveBeenCalledTimes(1);
  });

  it('libera a trava e fecha o cliente quando a migração falha, preservando o erro', async () => {
    const erro = new Error('falha de migração');
    const { eventos, modulo } = await carregar({ migrarFalha: erro });
    await expect(modulo.aplicarMigracoesPostgres('postgres://u:s@h/db')).rejects.toBe(erro);
    expect(eventos).toEqual(['lock', 'migrate', 'unlock', 'end']);
  });

  it('modo aplicar converte falha em ErroMigracoes sem vazar a URL', async () => {
    const { modulo } = await carregar({ migrarFalha: new Error('boom postgres://u:segredo@h/db') });
    const erro = await modulo.prepararBancoPostgres('postgres://u:segredo@h/db', 'aplicar').catch((e: unknown) => e);
    expect(erro).toBeInstanceOf(modulo.ErroMigracoes);
    expect((erro as Error).message).not.toContain('segredo');
  });

  it('modo verificar não migra nem trava e falha listando as pendentes', async () => {
    const { eventos, modulo } = await carregar();
    const erro = await modulo.prepararBancoPostgres('postgres://u:s@h/db', 'verificar').catch((e: unknown) => e);
    expect(erro).toBeInstanceOf(modulo.ErroMigracoes);
    expect((erro as Error).message).toContain(TAGS[0]);
    expect((erro as Error).message).toContain(TAGS[TAGS.length - 1]);
    expect((erro as Error).message).toContain('db:migrar');
    expect(eventos).toEqual(['end']);
  });

  it('modo verificar sobe com aviso quando o banco está à frente do código', async () => {
    const { modulo } = await carregar({ registros: [{ created_at: '99999999999999' }] });
    // Banco à frente mas com todas as migrações conhecidas ausentes seria pendente: aqui o max(created_at) cobre todas.
    const avisos: string[] = [];
    await modulo.prepararBancoPostgres('postgres://u:s@h/db', 'verificar', (m) => avisos.push(m));
    expect(avisos).toHaveLength(1);
    expect(avisos[0]).toContain('1 migração');
  });
});
