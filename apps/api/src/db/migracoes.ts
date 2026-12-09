import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { readMigrationFiles } from 'drizzle-orm/migrator';
import type { ModoMigracoes } from '../configuracao';

export const PASTA_MIGRACOES = fileURLToPath(new URL('../../drizzle', import.meta.url));

/**
 * Chave da trava consultiva (`pg_advisory_lock`) das migrações do PDV. Fixa e exclusiva: não reutilizar
 * em outra trava do mesmo banco. As réplicas que usam o modo `aplicar` ficam serializadas por ela.
 */
export const CHAVE_TRAVA_MIGRACOES = 7_204_050_001;

/** Erro com mensagem própria e segura (sem URL nem senha), repassada ao log da partida. */
export class ErroMigracoes extends Error {
  constructor(mensagem: string, opcoes?: { cause?: unknown }) {
    super(mensagem, opcoes);
    this.name = 'ErroMigracoes';
  }
}

/** Executor mínimo de SQL: o mesmo código serve para postgres-js e PGlite. */
export interface ExecutorSql {
  consultar(texto: string): Promise<Array<Record<string, unknown>>>;
}

export interface SituacaoMigracoes {
  /** Quantas migrações do código já constam como aplicadas no banco. */
  aplicadas: number;
  /** Tags (journal) das migrações do código ainda não aplicadas, em ordem. */
  pendentes: string[];
  /** Registros do banco à frente do código (banco de versão mais nova que esta API). */
  desconhecidas: number;
}

interface MigracaoConhecida { tag: string; folderMillis: number }

function lerMigracoesConhecidas(pasta: string): MigracaoConhecida[] {
  const arquivos = readMigrationFiles({ migrationsFolder: pasta });
  const journal = JSON.parse(readFileSync(`${pasta}/meta/_journal.json`, 'utf8')) as { entries: Array<{ tag: string; when: number }> };
  if (journal.entries.length !== arquivos.length) throw new Error('O journal de migrações é inconsistente.');
  return journal.entries.map((e, i) => ({ tag: e.tag, folderMillis: arquivos[i]!.folderMillis }));
}

/**
 * Compara as migrações do código com `drizzle.__drizzle_migrations` sem alterar o banco. Como o Drizzle,
 * considera aplicada toda migração com `folderMillis <= max(created_at)`. Banco sem a tabela = tudo pendente.
 */
export async function verificarMigracoes(executor: ExecutorSql, pasta: string = PASTA_MIGRACOES): Promise<SituacaoMigracoes> {
  const conhecidas = lerMigracoesConhecidas(pasta);
  const [existe] = await executor.consultar(`select to_regclass('drizzle.__drizzle_migrations') is not null as existe`);
  const registros = existe?.existe === true
    ? await executor.consultar('select created_at from drizzle.__drizzle_migrations')
    : [];
  const datas = registros.map((r) => Number(r.created_at)).filter((n) => Number.isFinite(n));
  const ultima = datas.length > 0 ? Math.max(...datas) : null;
  const pendentes = conhecidas.filter((m) => ultima === null || m.folderMillis > ultima);
  const ultimaConhecida = conhecidas.length > 0 ? Math.max(...conhecidas.map((m) => m.folderMillis)) : 0;
  return {
    aplicadas: conhecidas.length - pendentes.length,
    pendentes: pendentes.map((m) => m.tag),
    desconhecidas: datas.filter((d) => d > ultimaConhecida).length,
  };
}

async function comClientePostgres<T>(url: string, usar: (cliente: import('postgres').Sql, executor: ExecutorSql) => Promise<T>): Promise<T> {
  const { default: postgres } = await import('postgres');
  // Uma única sessão: a trava consultiva pertence à sessão e o migrador usa a mesma conexão.
  const cliente = postgres(url, { max: 1, onnotice: () => undefined });
  try {
    const executor: ExecutorSql = { consultar: async (texto) => [...(await cliente.unsafe(texto))] as Array<Record<string, unknown>> };
    return await usar(cliente, executor);
  } finally {
    try { await cliente.end(); } catch { /* preservar o resultado/erro original */ }
  }
}

/**
 * Aplica as migrações pendentes sob `pg_advisory_lock`. Réplicas que partem juntas ficam em fila: a segunda,
 * ao obter a trava, não encontra nada pendente. Devolve as tags aplicadas nesta chamada.
 */
export async function aplicarMigracoesPostgres(url: string, pasta: string = PASTA_MIGRACOES): Promise<string[]> {
  return comClientePostgres(url, async (cliente, executor) => {
    const { drizzle } = await import('drizzle-orm/postgres-js');
    const { migrate } = await import('drizzle-orm/postgres-js/migrator');
    await cliente`select pg_advisory_lock(${CHAVE_TRAVA_MIGRACOES}::bigint)`;
    try {
      // Lido já sob a trava: o que outra réplica aplicou enquanto esperávamos não conta como pendente.
      const { pendentes } = await verificarMigracoes(executor, pasta);
      await migrate(drizzle(cliente), { migrationsFolder: pasta });
      return pendentes;
    } finally {
      try { await cliente`select pg_advisory_unlock(${CHAVE_TRAVA_MIGRACOES}::bigint)`; } catch { /* encerrar a sessão libera a trava */ }
    }
  });
}

/** Só leitura: situação das migrações de um PostgreSQL. */
export async function verificarMigracoesPostgres(url: string, pasta: string = PASTA_MIGRACOES): Promise<SituacaoMigracoes> {
  return comClientePostgres(url, (_cliente, executor) => verificarMigracoes(executor, pasta));
}

/**
 * Preparação do banco na partida da API. `aplicar` migra com trava; `verificar` não altera o schema e falha
 * se houver migração pendente. Banco à frente do código sobe com aviso (o schema N+1 deve servir a API N).
 */
export async function prepararBancoPostgres(
  url: string,
  modo: ModoMigracoes,
  avisar: (mensagem: string) => void = (m) => console.warn(m),
): Promise<void> {
  if (modo === 'aplicar') {
    try {
      await aplicarMigracoesPostgres(url);
    } catch (causa) {
      throw new ErroMigracoes('Falha ao aplicar as migrações do banco. Consulte o log do PostgreSQL e use PDV_MIGRACOES=verificar com o comando db:migrar para isolar o erro.', { cause: causa });
    }
    return;
  }
  let situacao: SituacaoMigracoes;
  try {
    situacao = await verificarMigracoesPostgres(url);
  } catch (causa) {
    throw new ErroMigracoes('Falha ao verificar as migrações do banco.', { cause: causa });
  }
  if (situacao.pendentes.length > 0) {
    throw new ErroMigracoes(
      `Migrações pendentes (${situacao.pendentes.length}): ${situacao.pendentes.join(', ')}. `
      + 'Execute o comando de migração (npm run db:migrar -w @pdv/api, ou node --import tsx src/migrar.ts) antes de iniciar esta versão.',
    );
  }
  if (situacao.desconhecidas > 0) {
    avisar(`Aviso: o banco tem ${situacao.desconhecidas} migração(ões) mais nova(s) que esta versão da API. Isso é esperado após retorno de versão; o schema novo deve permanecer compatível com esta API.`);
  }
}
