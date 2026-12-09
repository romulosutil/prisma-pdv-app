import { pathToFileURL } from 'node:url';
import { validarDatabaseUrl } from './configuracao';
import { aplicarMigracoesPostgres, verificarMigracoesPostgres } from './db/migracoes';

export interface SaidaCli {
  info(mensagem: string): void;
  erro(mensagem: string): void;
}

const USO = 'Uso: node --import tsx src/migrar.ts [--verificar]';

/**
 * Migração controlada do PostgreSQL, separada da partida da API (ver docs/deploy-easypanel.md).
 * Sem argumentos aplica as pendentes sob trava consultiva; `--verificar` só relata e sai com 1 se houver pendentes.
 * Nunca imprime a URL do banco. Devolve o código de saída.
 */
export async function executarMigracao(argv: readonly string[], env: NodeJS.ProcessEnv, saida: SaidaCli): Promise<number> {
  const verificar = argv.includes('--verificar');
  if (argv.some((a) => a !== '--verificar')) {
    saida.erro(USO);
    return 1;
  }
  const url = env.DATABASE_URL;
  if (!url) {
    saida.erro('DATABASE_URL é obrigatória.');
    return 1;
  }
  try {
    validarDatabaseUrl(url);
    if (verificar) {
      const situacao = await verificarMigracoesPostgres(url);
      saida.info(`Migrações aplicadas: ${situacao.aplicadas}.`);
      if (situacao.desconhecidas > 0) {
        saida.info(`Aviso: o banco tem ${situacao.desconhecidas} migração(ões) mais nova(s) que este código.`);
      }
      if (situacao.pendentes.length > 0) {
        saida.erro(`Migrações pendentes (${situacao.pendentes.length}): ${situacao.pendentes.join(', ')}.`);
        return 1;
      }
      saida.info('Nenhuma migração pendente.');
      return 0;
    }
    const aplicadas = await aplicarMigracoesPostgres(url);
    saida.info(aplicadas.length > 0
      ? `Migrações aplicadas (${aplicadas.length}): ${aplicadas.join(', ')}.`
      : 'Nada pendente: o banco já está atualizado.');
    return 0;
  } catch (erro) {
    // A mensagem do PostgreSQL/driver não contém a senha; a URL nunca é impressa.
    saida.erro(`Falha na migração: ${erro instanceof Error ? erro.message : 'erro desconhecido'}`);
    return 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  executarMigracao(process.argv.slice(2), process.env, {
    info: (m) => console.log(m),
    erro: (m) => console.error(m),
  }).then((codigo) => { process.exitCode = codigo; }, () => { process.exitCode = 1; });
}
