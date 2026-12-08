import { DatabaseSync } from 'node:sqlite';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { totalDoCarrinho, valorRestante } from '../src/dados/carrinho';
import { montar } from './fixtures/montarCheckout';

// P0-01-D: prova com o processo realmente encerrado (SIGKILL), não só com o banco fechado no mesmo processo.
const aqui = dirname(fileURLToPath(import.meta.url));
const raizMobile = resolve(aqui, '..');
const raizRepo = resolve(raizMobile, '..', '..');
const tsx = join(raizRepo, 'node_modules', 'tsx', 'dist', 'cli.mjs');
const VENDA_ID = '00000000-0000-4000-8000-000000000005';
const n = (raw: DatabaseSync, tabela: string) => (raw.prepare(`SELECT COUNT(*) AS n FROM ${tabela}`).get() as { n: number }).n;

function rodarFilho(banco: string, cenario: 'rascunho-parcial' | 'concluida') {
  const r = spawnSync(process.execPath, [tsx, join(aqui, 'fixtures', 'checkoutFilho.ts'), banco, cenario], {
    cwd: raizMobile, timeout: 30_000, stdio: ['ignore', 'pipe', 'pipe'], encoding: 'utf8', windowsHide: true,
  });
  // O filho morreu sem terminar normalmente: sem erro de execução, sem saída 0 e sem a mensagem de erro do script.
  expect(r.error, `${r.error} | ${r.stderr}`).toBeUndefined();
  expect(r.status === 0, `filho saiu normalmente: ${r.stderr}`).toBe(false);
  expect(r.status === 3, `SIGKILL não foi entregue`).toBe(false);
  expect(r.status === 2, `filho falhou antes da queda: ${r.stderr}`).toBe(false);
  // Chegou ao ponto da queda (marcador síncrono) e morreu por sinal; no Windows o SIGKILL do Node aparece como status 1 sem sinal.
  expect(r.stdout).toContain('ANTES_DA_QUEDA');
  expect(r.signal === 'SIGKILL' || r.status === 137 || (process.platform === 'win32' && r.status === 1), `status=${r.status} signal=${r.signal}`).toBe(true);
  return r;
}

let dir = ''; let banco = '';
beforeEach(() => { dir = mkdtempSync(join(tmpdir(), 'queda-checkout-')); banco = join(dir, 'db.sqlite'); });
afterEach(() => { rmSync(dir, { recursive: true, force: true }); });

// Subir um processo filho com tsx leva segundos sob carga: o limite padrão de 5 s é curto.
describe('checkout após queda real do processo', { timeout: 60_000 }, () => {
  it('A: retoma o rascunho com a parcela recebida e conclui com o mesmo ID', async () => {
    rodarFilho(banco, 'rascunho-parcial');
    const raw = new DatabaseSync(banco);
    try {
      const carrinho = montar(raw, 200);
      await carrinho.carregar();
      expect(carrinho.vendaIdAtual()).toBe(VENDA_ID);
      expect(carrinho.obter().itens).toHaveLength(1);
      expect(totalDoCarrinho(carrinho.obter().itens)).toBe(2500);
      expect(carrinho.obter().parcelas).toEqual([{ meio: 'pix', valorCentavos: 1000 }]);
      expect(valorRestante(totalDoCarrinho(carrinho.obter().itens), carrinho.obter().parcelas)).toBe(1500);
      expect(carrinho.vendaRecuperadaId()).toBeNull();
      await carrinho.adicionarParcela({ meio: 'dinheiro', valorCentavos: 1500 });
      const venda = await carrinho.concluir();
      expect(venda.id).toBe(VENDA_ID);
      expect(n(raw, 'vendas')).toBe(1);
      expect(n(raw, 'outbox')).toBe(1);
    } finally { raw.close(); }
  });

  it('B: venda concluída antes da queda existe uma única vez e o app avisa ao reabrir', async () => {
    rodarFilho(banco, 'concluida');
    let raw = new DatabaseSync(banco);
    try {
      expect(n(raw, 'vendas')).toBe(1);
      expect((raw.prepare('SELECT id FROM vendas').get() as { id: string }).id).toBe(VENDA_ID);
      expect(n(raw, 'outbox')).toBe(1);
      let carrinho = montar(raw, 200);
      await carrinho.carregar();
      expect(carrinho.obter().itens).toEqual([]);
      expect(carrinho.obter().concluidaId).toBeNull();
      expect(carrinho.vendaRecuperadaId()).toBe(VENDA_ID);
      expect(n(raw, 'vendas')).toBe(1); expect(n(raw, 'outbox')).toBe(1); expect(n(raw, 'rascunhos')).toBe(0);
      // Segundo reinício: nada é duplicado e não há novo aviso (o rascunho já foi descartado).
      raw.close(); raw = new DatabaseSync(banco);
      carrinho = montar(raw, 300);
      await carrinho.carregar();
      expect(carrinho.obter().itens).toEqual([]);
      expect(carrinho.vendaRecuperadaId()).toBeNull();
      expect(n(raw, 'vendas')).toBe(1); expect(n(raw, 'outbox')).toBe(1);
    } finally { raw.close(); }
  });
});
