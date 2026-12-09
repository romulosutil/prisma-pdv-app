import { randomBytes } from 'node:crypto';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  aplicarMigracoesPostgres, ErroMigracoes, prepararBancoPostgres, verificarMigracoesPostgres,
} from '../src/db/migracoes';
import { executarMigracao } from '../src/migrar';

/** Só roda com PostgreSQL real (PDV_TEST_POSTGRES_URL, mesmo banco local dedicado de test/ajuda.ts). */
const base = process.env.PDV_TEST_POSTGRES_URL;

describe.skipIf(!base)('migrações em PostgreSQL real', () => {
  const nome = `pdv_migracao_${randomBytes(4).toString('hex')}`;
  let admin: postgres.Sql;
  let url: string;
  const novoBanco = async (sufixo: string) => {
    const banco = `${nome}_${sufixo}`;
    await admin.unsafe(`create database ${banco}`);
    const u = new URL(base!); u.pathname = `/${banco}`;
    return { banco, url: u.toString() };
  };
  const criados: string[] = [];

  beforeAll(() => { admin = postgres(base!, { max: 1 }); });
  afterAll(async () => {
    for (const banco of criados) await admin.unsafe(`drop database if exists ${banco} with (force)`);
    await admin.end();
  });

  it('duas aplicações concorrentes em banco limpo terminam sem erro e só uma aplica', async () => {
    const criado = await novoBanco('conc'); criados.push(criado.banco); url = criado.url;
    const antes = await verificarMigracoesPostgres(url);
    expect(antes.aplicadas).toBe(0);
    const [a, b] = await Promise.all([aplicarMigracoesPostgres(url), aplicarMigracoesPostgres(url)]);
    expect([a.length, b.length].sort((x, y) => x - y)).toEqual([0, antes.pendentes.length]);
    expect(await verificarMigracoesPostgres(url)).toEqual({ aplicadas: antes.pendentes.length, pendentes: [], desconhecidas: 0 });
  });

  it('modo verificar: falha com pendentes, passa depois de aplicar e avisa sobre banco à frente', async () => {
    const criado = await novoBanco('verif'); criados.push(criado.banco);
    const avisos: string[] = [];
    await expect(prepararBancoPostgres(criado.url, 'verificar', (m) => avisos.push(m))).rejects.toBeInstanceOf(ErroMigracoes);
    await prepararBancoPostgres(criado.url, 'aplicar');
    await prepararBancoPostgres(criado.url, 'verificar', (m) => avisos.push(m));
    expect(avisos).toEqual([]);
    const cliente = postgres(criado.url, { max: 1 });
    try { await cliente.unsafe(`insert into drizzle.__drizzle_migrations (hash, created_at) values ('futura', 99999999999999)`); } finally { await cliente.end(); }
    await prepararBancoPostgres(criado.url, 'verificar', (m) => avisos.push(m));
    expect(avisos).toHaveLength(1);
  });

  it('CLI: verificar=1, aplicar=0, verificar=0, aplicar de novo sem pendências', async () => {
    const criado = await novoBanco('cli'); criados.push(criado.banco);
    const linhas: string[] = [];
    const saida = { info: (m: string) => { linhas.push(m); }, erro: (m: string) => { linhas.push(m); } };
    const env = { DATABASE_URL: criado.url };
    expect(await executarMigracao(['--verificar'], env, saida)).toBe(1);
    expect(await executarMigracao([], env, saida)).toBe(0);
    expect(await executarMigracao(['--verificar'], env, saida)).toBe(0);
    expect(await executarMigracao([], env, saida)).toBe(0);
    expect(linhas.join('\n')).toContain('Nada pendente');
    expect(linhas.join('\n')).not.toContain(new URL(criado.url).password || 'sem-senha-para-conferir');
  });
});
