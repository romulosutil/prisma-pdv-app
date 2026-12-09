import { describe, expect, it } from 'vitest';
import { executarMigracao } from '../src/migrar';

function saidaFalsa() {
  const linhas: string[] = [];
  return { linhas, saida: { info: (m: string) => { linhas.push(m); }, erro: (m: string) => { linhas.push(m); } } };
}

describe('CLI de migração: validação de entrada', () => {
  it('exige DATABASE_URL', async () => {
    const { linhas, saida } = saidaFalsa();
    expect(await executarMigracao([], {}, saida)).toBe(1);
    expect(linhas.join('\n')).toContain('DATABASE_URL é obrigatória');
  });

  it('rejeita URL inválida sem imprimi-la', async () => {
    const { linhas, saida } = saidaFalsa();
    expect(await executarMigracao(['--verificar'], { DATABASE_URL: 'mysql://u:segredo@h/db' }, saida)).toBe(1);
    expect(linhas.join('\n')).toContain('URL PostgreSQL válida');
    expect(linhas.join('\n')).not.toContain('segredo');
  });

  it('rejeita argumentos desconhecidos', async () => {
    const { saida } = saidaFalsa();
    expect(await executarMigracao(['--apagar'], { DATABASE_URL: 'postgres://h/db' }, saida)).toBe(1);
  });
});
