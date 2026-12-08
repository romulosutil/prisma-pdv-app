import type { Venda } from '@pdv/shared';
import type { EstadoCarrinho } from './carrinho';
import type { AuditoriaRecebimentoDesfeito, PedidoDesfazerRecebimento } from './recebimentoDesfeito';

/** Identidade fixada na abertura, preservada ao retomar o checkout. */
export interface RegistroCheckout {
  vendaId: string;
  criadaEm: string;
  caixaId: string | null;
  estado: EstadoCarrinho;
}

export interface PersistenciaCheckout {
  carregar(): Promise<RegistroCheckout | null>;
  salvar(registro: RegistroCheckout | null): Promise<void>;
  /** Lê o rascunho confirmado em disco; venda, outbox e conclusão compartilham um commit. */
  concluir(): Promise<Venda>;
  /**
   * Remove uma parcela manual do rascunho e grava a auditoria imutável no mesmo commit.
   * Devolve o rascunho como ficou no disco. Falhando, nada muda.
   */
  desfazerRecebimento?(pedido: PedidoDesfazerRecebimento): Promise<RegistroCheckout>;
  /** Auditorias locais da conta/loja ativa, da mais antiga para a mais recente. */
  listarRecebimentosDesfeitos?(): Promise<AuditoriaRecebimentoDesfeito[]>;
}
