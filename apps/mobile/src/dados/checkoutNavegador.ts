import type { Armazenamento } from './armazenamento';
import { montarVenda } from './carrinho';
import type { PersistenciaCheckout, RegistroCheckout } from './checkoutTipos';
import { AuditoriaRecebimentoDesfeitoSchema, MOTIVO_PARCELA_INTEGRADA, montarAuditoria, normalizarMotivo, parcelaDesfazivel, type AuditoriaRecebimentoDesfeito, type PedidoDesfazerRecebimento } from './recebimentoDesfeito';
import type { VendasRepo } from './vendas';

export interface IdentidadeDoOperador { contaId: string; lojaId: string; operadorId: string }

/** Adaptador demonstrativo explícito. Não oferece atomicidade multi-chave do SQLite Android. */
export class CheckoutNavegador implements PersistenciaCheckout {
  constructor(
    private readonly armazenamento: Armazenamento,
    private readonly vendas: VendasRepo,
    private readonly particao: () => string,
    private readonly operador: () => IdentidadeDoOperador,
  ) {}
  private chave() { return `checkout-demo:${this.particao()}`; }
  private chaveAuditoria() { return `auditoria-recebimentos-demo:${this.particao()}`; }
  carregar() { return this.armazenamento.obter<RegistroCheckout>(this.chave()); }
  async salvar(registro: RegistroCheckout | null) {
    if (registro) await this.armazenamento.gravar(this.chave(), registro);
    else await this.armazenamento.remover(this.chave());
  }
  async concluir() {
    const r = await this.carregar();
    if (!r) throw new Error('Checkout não encontrado.');
    const venda = await this.vendas.registrar({ ...montarVenda(r.estado.itens, r.estado.parcelas), caixaId: r.caixaId }, r.vendaId, r.criadaEm);
    await this.salvar({ ...r, estado: { ...r.estado, concluidaId: venda.id } });
    return venda;
  }

  async listarRecebimentosDesfeitos(): Promise<AuditoriaRecebimentoDesfeito[]> {
    const lista = (await this.armazenamento.obter<unknown[]>(this.chaveAuditoria())) ?? [];
    return lista.map((item) => AuditoriaRecebimentoDesfeitoSchema.parse(item));
  }

  /** A auditoria é gravada primeiro; se a gravação do rascunho falhar, ela é retirada (sem atomicidade real no navegador). */
  async desfazerRecebimento(pedido: PedidoDesfazerRecebimento): Promise<RegistroCheckout> {
    normalizarMotivo(pedido.motivo, pedido.motivoTexto);
    const registro = await this.carregar();
    if (!registro) throw new Error('Checkout não encontrado.');
    if (registro.estado.concluidaId) throw new Error('Esta venda já foi concluída. Não há recebimento a desfazer.');
    const parcela = registro.estado.parcelas[pedido.indice];
    if (!parcela) throw new Error('Recebimento não encontrado.');
    if (!parcelaDesfazivel(parcela)) throw new Error(MOTIVO_PARCELA_INTEGRADA);
    const auditoria = montarAuditoria({ ...this.operador(), vendaId: registro.vendaId }, parcela, pedido);
    const novo: RegistroCheckout = { ...registro, estado: { ...registro.estado, parcelas: registro.estado.parcelas.filter((_, i) => i !== pedido.indice) } };
    const anteriores = await this.listarRecebimentosDesfeitos();
    await this.armazenamento.gravar(this.chaveAuditoria(), [...anteriores, auditoria]);
    try {
      await this.armazenamento.gravar(this.chave(), novo);
    } catch (erro) {
      try { await this.armazenamento.gravar(this.chaveAuditoria(), anteriores); } catch { /* preserva o erro original */ }
      throw erro;
    }
    return novo;
  }
}
