import { beforeEach, describe, expect, it, vi } from 'vitest';

const m = vi.hoisted(() => ({ migrate: vi.fn(), close: vi.fn(), end: vi.fn(), db: {} }));
vi.mock('@electric-sql/pglite', () => ({ PGlite: class { close = m.close; } }));
vi.mock('drizzle-orm/pglite', () => ({ drizzle: () => m.db }));
vi.mock('drizzle-orm/pglite/migrator', () => ({ migrate: m.migrate }));
vi.mock('postgres', () => ({ default: () => ({ end: m.end }) }));
vi.mock('drizzle-orm/postgres-js', () => ({ drizzle: () => m.db }));
import { abrirPglite, abrirPostgres } from '../src/db/conexao';

beforeEach(() => { vi.resetAllMocks(); m.migrate.mockResolvedValue(undefined); m.close.mockResolvedValue(undefined); m.end.mockResolvedValue(undefined); });

describe('limpeza de conexão PGlite', () => {
  it('mantém cliente aberto após sucesso e fecha ao chamar fechar', async () => {
    const conexao = await abrirPglite();
    expect(conexao.db).toBe(m.db); expect(m.close).not.toHaveBeenCalled();
    await conexao.fechar(); expect(m.close).toHaveBeenCalledTimes(1);
  });
  it('fecha cliente quando migração falha e preserva o erro original', async () => {
    const erro = new Error('falha de migração'); m.migrate.mockRejectedValueOnce(erro);
    await expect(abrirPglite()).rejects.toBe(erro); expect(m.close).toHaveBeenCalledTimes(1);
  });
  it('preserva erro de migração mesmo quando fechar falha', async () => {
    const erro = new Error('falha de migração'); m.migrate.mockRejectedValueOnce(erro); m.close.mockRejectedValueOnce(new Error('falha ao fechar'));
    await expect(abrirPglite()).rejects.toBe(erro); expect(m.close).toHaveBeenCalledTimes(1);
  });
});

describe('conexão PostgreSQL de serviço', () => {
  it('não migra: mantém cliente aberto e fecha ao chamar fechar', async () => {
    const conexao = await abrirPostgres('postgres://localhost/pdv_test');
    expect(conexao.db).toBe(m.db); expect(m.migrate).not.toHaveBeenCalled(); expect(m.end).not.toHaveBeenCalled();
    await conexao.fechar(); expect(m.end).toHaveBeenCalledTimes(1);
  });
});
