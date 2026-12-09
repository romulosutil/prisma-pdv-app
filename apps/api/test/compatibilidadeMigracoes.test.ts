import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

/** Migrações 0000–0018 já estão aplicadas em produção e ficam fora da guarda. */
const PRIMEIRA_MIGRACAO_GUARDADA = 19;
const MARCADOR = /^[ \t]*--[ \t]*pdv:contracao-aprovada[ \t]*$/m;

const CONTRACOES: ReadonlyArray<[string, RegExp]> = [
  ['DROP TABLE', /\bDROP\s+TABLE\b/i],
  ['DROP COLUMN', /\bDROP\s+COLUMN\b/i],
  ['RENAME COLUMN', /\bRENAME\s+COLUMN\b/i],
  ['RENAME TO', /\bRENAME\s+TO\b/i],
  ['ALTER COLUMN ... TYPE', /\bALTER\s+COLUMN\s+("[^"]+"|\S+)\s+(SET\s+DATA\s+)?TYPE\b/i],
  ['SET NOT NULL', /\bSET\s+NOT\s+NULL\b/i],
  ['DROP CONSTRAINT', /\bDROP\s+CONSTRAINT\b/i],
];

/** Operações de contração (expand/contract) encontradas fora de comentários `--`. */
export function detectarContracoes(sql: string): string[] {
  const semComentarios = sql.replace(/--[^\n]*/g, '');
  return CONTRACOES.filter(([, regex]) => regex.test(semComentarios)).map(([nome]) => nome);
}

export function contracaoAprovada(sql: string): boolean {
  return MARCADOR.test(sql);
}

describe('detecção de contração de schema', () => {
  it.each([
    ['ALTER TABLE "venda" DROP COLUMN "obs";', 'DROP COLUMN'],
    ['DROP TABLE "antiga";', 'DROP TABLE'],
    ['ALTER TABLE "venda" RENAME COLUMN "a" TO "b";', 'RENAME COLUMN'],
    ['ALTER TABLE "venda" RENAME TO "vendas";', 'RENAME TO'],
    ['ALTER TABLE "venda" ALTER COLUMN "total" SET DATA TYPE bigint;', 'ALTER COLUMN ... TYPE'],
    ['alter table venda alter column total type bigint;', 'ALTER COLUMN ... TYPE'],
    ['ALTER TABLE "venda" ALTER COLUMN "total" SET NOT NULL;', 'SET NOT NULL'],
    ['ALTER TABLE "venda" DROP CONSTRAINT "venda_fk";', 'DROP CONSTRAINT'],
  ])('detecta %s', (sql, nome) => {
    expect(detectarContracoes(sql)).toContain(nome);
  });

  it('aceita operações de expansão e ignora comentários', () => {
    const sql = [
      '-- DROP TABLE "so_em_comentario";',
      'CREATE TABLE "nova" ("id" uuid PRIMARY KEY);',
      '--> statement-breakpoint',
      'ALTER TABLE "venda" ADD COLUMN "obs" text;',
      'ALTER TABLE "venda" ALTER COLUMN "obs" DROP NOT NULL;',
      'CREATE INDEX "i" ON "venda" ("obs");',
    ].join('\n');
    expect(detectarContracoes(sql)).toEqual([]);
  });

  it('reconhece a linha marcador de contração aprovada', () => {
    expect(contracaoAprovada('-- pdv:contracao-aprovada\nDROP TABLE "x";')).toBe(true);
    expect(contracaoAprovada('DROP TABLE "x"; -- pdv:contracao-aprovada')).toBe(false);
    expect(contracaoAprovada('DROP TABLE "x";')).toBe(false);
  });
});

describe('guarda expand/contract das migrações', () => {
  const pasta = fileURLToPath(new URL('../drizzle/', import.meta.url));
  const novas = readdirSync(pasta)
    .filter((nome) => /^\d{4}_.*\.sql$/.test(nome) && Number(nome.slice(0, 4)) >= PRIMEIRA_MIGRACAO_GUARDADA)
    .sort();

  it('migrações novas só contraem com a aprovação explícita no arquivo', () => {
    const violacoes = novas.flatMap((nome) => {
      const sql = readFileSync(`${pasta}${nome}`, 'utf8');
      const ops = detectarContracoes(sql);
      return ops.length > 0 && !contracaoAprovada(sql) ? [`${nome}: ${ops.join(', ')}`] : [];
    });
    expect(violacoes, 'Contração de schema exige a linha "-- pdv:contracao-aprovada" (ver docs/deploy-easypanel.md).').toEqual([]);
  });
});
