import { mkdir } from 'node:fs/promises';
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import * as schema from './schema';
import { PASTA_MIGRACOES } from './migracoes';

/** Banco usado pelo app: o mesmo código roda sobre PGlite (dev/testes) e Postgres (produção). */
export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

export interface Conexao {
  db: Db;
  fechar(): Promise<void>;
}

/** Sem `pasta`, o banco vive em memória (testes). */
export async function abrirPglite(pasta?: string): Promise<Conexao> {
  const [{ PGlite }, { drizzle }, { migrate }] = await Promise.all([
    import('@electric-sql/pglite'),
    import('drizzle-orm/pglite'),
    import('drizzle-orm/pglite/migrator'),
  ]);
  if (pasta) await mkdir(pasta, { recursive: true });
  const cliente = new PGlite(pasta);
  try {
    const db = drizzle(cliente, { schema });
    await migrate(db, { migrationsFolder: PASTA_MIGRACOES });
    return { db, fechar: () => cliente.close() };
  } catch (erro) {
    try { await cliente.close(); } catch { /* preservar falha de inicialização */ }
    throw erro;
  }
}

/**
 * Abre a conexão de serviço. Não altera o schema: a migração é etapa separada
 * (`aplicarMigracoesPostgres` / `prepararBancoPostgres` em ./migracoes), feita antes, sob trava.
 */
export async function abrirPostgres(url: string): Promise<Conexao> {
  const [{ default: postgres }, { drizzle }] = await Promise.all([
    import('postgres'),
    import('drizzle-orm/postgres-js'),
  ]);
  const cliente = postgres(url);
  try {
    const db = drizzle(cliente, { schema });
    return { db, fechar: () => cliente.end() };
  } catch (erro) {
    try { await cliente.end(); } catch { /* preservar falha de inicialização */ }
    throw erro;
  }
}
