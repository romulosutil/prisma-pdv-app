// Processo filho do teste checkoutQuedaProcesso: faz parte da venda e morre de forma abrupta, sem fechar o banco.
// Uso: tsx test/fixtures/checkoutFilho.ts <caminho-do-banco> <rascunho-parcial | concluida>
import { writeSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { montar } from './montarCheckout';

async function principal(): Promise<void> {
  const [caminho, cenario] = process.argv.slice(2);
  if (!caminho || (cenario !== 'rascunho-parcial' && cenario !== 'concluida')) throw new Error('Uso: checkoutFilho.ts <banco> <rascunho-parcial|concluida>');
  const raw = new DatabaseSync(caminho);
  const carrinho = montar(raw, 100);
  await carrinho.adicionarAvulso(2500, 'Avulso');
  await carrinho.adicionarParcela({ meio: 'pix', valorCentavos: 1000 });
  if (cenario === 'concluida') {
    await carrinho.adicionarParcela({ meio: 'dinheiro', valorCentavos: 1500 });
    await carrinho.concluir();
  }
  writeSync(1, 'ANTES_DA_QUEDA\n');
  // Queda do processo: sem fechar o banco, sem navegar, sem finalizar nada.
  process.kill(process.pid, 'SIGKILL');
  await new Promise((r) => setTimeout(r, 10_000));
  process.exit(3); // só se o SIGKILL não for entregue
}

principal().catch((erro) => { console.error(erro); process.exit(2); });
