import type { DatabaseSync } from 'node:sqlite';
import type { Armazenamento } from '../../src/dados/armazenamento';
import { CarrinhoDuravel } from '../../src/dados/carrinhoDuravel';
import { ArmazenamentoSqlite } from '../../src/dados/sqlite/armazenamentoSqlite';
import { CheckoutSqlite } from '../../src/dados/sqlite/checkoutSqlite';
import { sqliteBanco } from '../sqliteBanco';

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const sessaoDeTeste = { token: 'token', contaId: id(1), lojaId: id(2), aparelhoId: id(3), operadorId: id(4) };

/** Carrinho real sobre o CheckoutSqlite real, usado pelo pai e pelo filho. `primeiroId` separa os ids dos pagamentos de cada processo. */
export function montar(raw: DatabaseSync, primeiroId: number): CarrinhoDuravel {
  const legado: Armazenamento = { obter: async <T>(chave: string) => (chave === 'conta' ? { sessao: sessaoDeTeste } as T : null), gravar: async () => {}, remover: async () => {}, limpar: async () => {} };
  let proximo = primeiroId;
  const servico = new CheckoutSqlite(new ArmazenamentoSqlite(async () => sqliteBanco(raw), legado), () => id(proximo++));
  const carrinho = new CarrinhoDuravel();
  carrinho.configurar(servico, { novoId: () => id(5), agora: () => '2026-10-28T12:00:00.000Z', caixaId: () => null });
  return carrinho;
}
