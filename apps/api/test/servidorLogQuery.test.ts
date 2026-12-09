import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { Conexao } from '../src/db/conexao';
import { criarApp, redigirQueryDaUrl } from '../src/servidor';
import { abrirBanco, criarAmbiente, type Ambiente } from './ajuda';

let banco: Conexao, amb: Ambiente;
beforeAll(async () => { banco = await abrirBanco(); });
beforeEach(async () => { amb = await criarAmbiente(banco); });
afterEach(async () => { await amb.fechar(); });
afterAll(async () => { await banco.fechar(); });

describe('log sem valores de query string', () => {
  it('redigirQueryDaUrl preserva caminho e nomes e troca cada valor', () => {
    expect(redigirQueryDaUrl('/x?token=abc&state=def')).toBe('/x?token=[redigido]&state=[redigido]');
    expect(redigirQueryDaUrl('/x?sem_valor&a=')).toBe('/x?sem_valor=[redigido]&a=[redigido]');
    expect(redigirQueryDaUrl('/x?a=1#frag')).toBe('/x?a=[redigido]');
    expect(redigirQueryDaUrl('/x')).toBe('/x');
    expect(redigirQueryDaUrl('/x?')).toBe('/x');
    expect(redigirQueryDaUrl(undefined)).toBeUndefined();
  });

  it('a linha de acesso mostra os nomes dos parâmetros, nunca os valores', async () => {
    const linhas: string[] = [];
    const app = await criarApp({
      db: amb.db, relogio: amb.relogio, billing: amb.billing, fontesEan: [],
      logger: { level: 'trace', stream: { write: (l: string) => { linhas.push(l); } } },
    });
    try {
      await app.inject({ method: 'GET', url: '/saude?token=SEGREDO123&code=OUTRO456' });
      const todas = linhas.join('\n');
      expect(todas).toContain('/saude');
      expect(todas).toContain('token=[redigido]');
      expect(todas).toContain('code=[redigido]');
      expect(todas).not.toContain('SEGREDO123');
      expect(todas).not.toContain('OUTRO456');
    } finally { await app.close(); }
  });
});
