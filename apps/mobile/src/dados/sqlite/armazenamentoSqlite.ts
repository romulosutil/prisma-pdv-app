import { IdentidadeLocalSchema, perfilFinanceiro } from '../estadoConta';
import type { Armazenamento } from '../armazenamento';
import type { BancoSqlite, SqlExecutor } from './driver';
import { ehFinanceira, escreverFinanceiro, lerFinanceiro, validarFinanceiro, lojaLocal, type ChaveFinanceira, type ParticaoLocal } from './financeiro';
import { inicializarSchema } from './schema';
import { alterar, vazioSync } from '../syncAplicacao';
import { ErroArmazenamento } from '../erros';

const CHAVES = ['produtos', 'caixas', 'vendas'] as const;
const PROPRIETARIO_LEGADO = 'proprietario_legado_v1';
const ERRO_MIGRACAO = 'Migração local não validada. Os dados de origem foram preservados para recuperação.';

/** SQLite para agregados financeiros; configuração/sessão legadas serão tratadas em P0-03. */
export class ArmazenamentoSqlite implements Armazenamento {
  private banco: Promise<BancoSqlite> | null = null;
  private fila: Promise<void> = Promise.resolve();
  private sync: { novoId: () => string; agora: () => Date } | null = null;

  configurarSync(novoId: () => string, agora: () => Date): void { this.sync = { novoId, agora }; }

  constructor(private readonly abrir: () => Promise<BancoSqlite>, private readonly legado: Armazenamento) {}

  retirarCredencial(tokenUsado: string): Promise<void> {
    return this.legado.retirarCredencial?.(tokenUsado) ?? Promise.resolve();
  }

  private enfileirar<T>(tarefa: () => Promise<T>): Promise<T> {
    const resultado = this.fila.then(tarefa);
    this.fila = resultado.then(() => undefined, () => undefined);
    return resultado;
  }

  private async db(): Promise<BancoSqlite> {
    if (!this.banco) {
      this.banco = this.abrir().then(async (db) => { await inicializarSchema(db); return db; });
      this.banco.catch(() => { this.banco = null; });
    }
    return this.banco;
  }

  private async particao(): Promise<ParticaoLocal | null> {
    const conta = await this.legado.obter<{ sessao?: unknown; identidade?: unknown }>('conta');
    const identidade = conta?.identidade ?? conta?.sessao;
    if (!identidade) return null;
    const sessao = IdentidadeLocalSchema.safeParse(identidade);
    if (!sessao.success) throw new ErroArmazenamento('leitura_invalida', 'Identidade local inválida. Recupere o acesso sem apagar os dados.');
    return { contaId: sessao.data.contaId, lojaId: sessao.data.lojaId, ...(perfilFinanceiro(sessao.data) ? { perfilId: perfilFinanceiro(sessao.data) } : {}) };
  }

  private async migrar(db: BancoSqlite, p: ParticaoLocal): Promise<void> {
    const marcador = await db.getFirstAsync('SELECT chave FROM migracoes_legado WHERE conta_id = ? AND loja_id = ? AND chave = ?', p.contaId, lojaLocal(p), 'financeiro_v1');
    if (marcador) return;
    const proprietario = await db.getFirstAsync<{ valor_json: string }>('SELECT valor_json FROM estado_local WHERE chave = ?', PROPRIETARIO_LEGADO);
    // Os mesmos dados de origem nunca são importados para uma segunda conta.
    const importar = !p.perfilId && (!proprietario || proprietario.valor_json === JSON.stringify(p));
    const valores = importar ? await Promise.all(CHAVES.map((chave) => this.legado.obter(chave))) : [null, null, null];
    const entrada = Object.fromEntries(CHAVES.map((chave, i) => [chave, validarFinanceiro(chave, valores[i] ?? (chave === 'vendas' ? { vendas: [], numeroBase: 0 } : []), p)]));
    await db.withExclusiveTransactionAsync(async (tx) => {
      // Não sobrescrever destino sem marcador: pode ser um banco recuperado.
      for (const chave of CHAVES) {
        const existente = await tx.getFirstAsync(`SELECT id FROM ${chave} WHERE conta_id = ? AND loja_id = ? LIMIT 1`, p.contaId, lojaLocal(p));
        if (existente) throw new Error(ERRO_MIGRACAO);
      }
      for (const chave of ['produtos', 'caixas', 'vendas'] as const) await escreverFinanceiro(tx, chave, entrada[chave], p);
      for (const chave of CHAVES) {
        const destino = await lerFinanceiro(tx, chave, p);
        // Verifica payload completo, incluindo contagens, valores, IDs e vínculos.
        if (JSON.stringify(destino) !== JSON.stringify(entrada[chave])) throw new Error(ERRO_MIGRACAO);
      }
      // Guardar somente contagens/totais no marcador, nunca o conteúdo financeiro completo.
      const vendas = entrada.vendas as { vendas: { totalCentavos: number }[]; numeroBase: number };
      await tx.runAsync('INSERT INTO migracoes_legado VALUES (?, ?, ?, ?)', p.contaId, lojaLocal(p), 'financeiro_v1', JSON.stringify({
        produtos: (entrada.produtos as unknown[]).length, caixas: (entrada.caixas as unknown[]).length,
        vendas: vendas.vendas.length, totalCentavos: vendas.vendas.reduce((s, v) => s + v.totalCentavos, 0), numeroBase: vendas.numeroBase,
      }));
      if (!proprietario && !p.perfilId) await tx.runAsync('INSERT INTO estado_local VALUES (?, ?)', PROPRIETARIO_LEGADO, JSON.stringify(p));
    });
  }

  async obter<T>(chave: string): Promise<T | null> {
    if (!ehFinanceira(chave)) return this.legado.obter<T>(chave);
    return this.enfileirar(async () => {
      const p = await this.particao();
      if (!p) {
        // A origem permanece intacta até que exista uma identidade para atribuí-la.
        return null;
      }
      const db = await this.db();
      await this.migrar(db, p);
      let resultado: T | null = null;
      await db.withExclusiveTransactionAsync(async (tx) => { resultado = await lerFinanceiro(tx, chave, p) as T; });
      return resultado;
    });
  }

  async gravar<T>(chave: string, valor: T): Promise<void> {
    if (chave === 'conta') return this.enfileirar(() => this.legado.gravar(chave, valor));
    if (!ehFinanceira(chave)) return this.legado.gravar(chave, valor);
    await this.transacao(async (tx, p) => {
      const e = vazioSync();
      (e.agregados as any)[chave] = await lerFinanceiro(tx, chave, p);
      if (this.sync) alterar(e, chave, valor, p, this.sync.novoId, this.sync.agora);
      await escreverFinanceiro(tx, chave, valor, p);
      for (const entrada of e.entradas) {
        const payload = JSON.stringify(entrada.mutacao);
        const existente = await tx.getFirstAsync<{ conta_id: string; loja_id: string; payload_json: string }>('SELECT conta_id, loja_id, payload_json FROM outbox WHERE id = ?', entrada.mutacao.id);
        if (existente) {
          if (existente.conta_id !== p.contaId || existente.loja_id !== lojaLocal(p) || existente.payload_json !== payload) throw new Error('ID de mutação já usado com conteúdo diferente. Preserve os dados para recuperação.');
        } else {
          await tx.runAsync('INSERT INTO outbox (conta_id, loja_id, id, payload_json) VALUES (?, ?, ?, ?)', p.contaId, lojaLocal(p), entrada.mutacao.id, payload);
        }
      }
    });
  }

  /** Operações compostas (checkout/outbox) usam o mesmo commit SQLite, sem transações aninhadas. */
  async transacao(tarefa: (tx: SqlExecutor, particao: ParticaoLocal) => Promise<void>): Promise<void> {
    await this.enfileirar(async () => {
      const p = await this.particao();
      if (!p) throw new Error('Entre na sua conta antes de gravar dados da loja.');
      const db = await this.db();
      await this.migrar(db, p);
      await db.withExclusiveTransactionAsync((tx) => tarefa(tx, p));
    });
  }

  async remover(chave: string): Promise<void> {
    if (!ehFinanceira(chave)) return this.legado.remover(chave);
    const vazios: Record<ChaveFinanceira, unknown> = { produtos: [], caixas: [], vendas: { vendas: [], numeroBase: 0 } };
    await this.gravar(chave, vazios[chave]);
  }

  async limpar(): Promise<void> {
    await this.enfileirar(async () => {
      const db = await this.db();
      await db.withExclusiveTransactionAsync(async (tx) => {
        for (const tabela of ['itens_venda', 'pagamentos_venda', 'vendas', 'caixas', 'produtos', 'rascunhos', 'outbox', 'migracoes_legado', 'estado_local']) await tx.execAsync(`DELETE FROM ${tabela}`);
      });
      await this.legado.limpar();
    });
  }
}
