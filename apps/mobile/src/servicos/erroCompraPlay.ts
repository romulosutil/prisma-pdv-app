import { ErroBackend, mensagemDeErro } from './backend';
import type { CompraPlayNativa } from './playBilling';

export const MENSAGEM_OFERTA_CUPOM_INDISPONIVEL =
  'O desconto do cupom não está disponível na Google Play agora. Tente de novo mais tarde ou remova o cupom.';

export const MENSAGEM_COMPRA_CANCELADA = 'Compra cancelada. Nada foi cobrado.';
export const MENSAGEM_COMPRA_PENDENTE =
  'Pagamento pendente na Google Play. O Pro é liberado assim que a Google confirmar. Não precisa comprar de novo.';
export const MENSAGEM_PLAY_INDISPONIVEL =
  'A Google Play não respondeu. Confira se a Play Store está instalada, atualizada e conectada à sua conta Google, e tente de novo.';
export const MENSAGEM_COMPRA_SEM_CONEXAO =
  'Compra feita na Google Play. Vamos confirmar seu acesso assim que houver conexão.';
export const MENSAGEM_JA_ASSINADA = 'Você já tem esta assinatura na Google Play. Vamos restaurar seu acesso.';
export const MENSAGEM_PRODUTO_INDISPONIVEL =
  'O plano Pro não está disponível na Google Play agora. Tente de novo mais tarde.';
export const MENSAGEM_COMPRA_EM_ANDAMENTO = 'Já existe uma compra em andamento na Google Play. Conclua ou feche essa tela e tente de novo.';

export type TipoFalhaCompraPlay =
  | 'cancelada'
  | 'pendente'
  | 'indisponivel'
  | 'ja_assinada'
  | 'oferta_cupom_indisponivel'
  | 'produto_indisponivel'
  | 'em_andamento'
  | 'sem_conexao'
  | 'recusada_servidor'
  | 'desconhecida';

export interface FalhaCompraPlay {
  tipo: TipoFalhaCompraPlay;
  mensagem: string;
  /** `info` para o que não é erro do usuário (cancelou, pagamento pendente, aguardando conexão). */
  tom: 'info' | 'erro';
}

/** Compra feita na Google Play que ainda não pode liberar o acesso (pagamento pendente). */
export class ErroCompraPlay extends Error {
  constructor(
    readonly tipo: 'pendente',
    readonly compra: CompraPlayNativa,
    mensagem: string = MENSAGEM_COMPRA_PENDENTE,
  ) {
    super(mensagem);
    this.name = 'ErroCompraPlay';
  }
}

function codigoDoErro(erro: unknown): string | null {
  if (typeof erro !== 'object' || erro === null) return null;
  const code = (erro as { code?: unknown }).code;
  return typeof code === 'string' ? code : null;
}

/**
 * Classifica uma falha da compra/restauração pela Google Play: erro da ponte nativa (`code`),
 * erro tipado do JS ou resposta do servidor. A mensagem já vem pronta para o usuário.
 */
export function classificarFalhaCompraPlay(erro: unknown): FalhaCompraPlay {
  if (erro instanceof ErroCompraPlay) return { tipo: erro.tipo, mensagem: erro.message, tom: 'info' };
  if (erro instanceof ErroBackend) {
    if (erro.codigo === 'rede') return { tipo: 'sem_conexao', mensagem: MENSAGEM_COMPRA_SEM_CONEXAO, tom: 'info' };
    return { tipo: 'recusada_servidor', mensagem: mensagemDeErro(erro), tom: 'erro' };
  }
  switch (codigoDoErro(erro)) {
    case 'E_BILLING_CANCELED':
      return { tipo: 'cancelada', mensagem: MENSAGEM_COMPRA_CANCELADA, tom: 'info' };
    case 'E_BILLING_PENDING':
      return { tipo: 'pendente', mensagem: MENSAGEM_COMPRA_PENDENTE, tom: 'info' };
    case 'E_BILLING_UNAVAILABLE':
    case 'E_BILLING_DISCONNECTED':
      return { tipo: 'indisponivel', mensagem: MENSAGEM_PLAY_INDISPONIVEL, tom: 'erro' };
    case 'E_BILLING_ALREADY_OWNED':
      return { tipo: 'ja_assinada', mensagem: MENSAGEM_JA_ASSINADA, tom: 'info' };
    case 'oferta_cupom_indisponivel':
      return { tipo: 'oferta_cupom_indisponivel', mensagem: MENSAGEM_OFERTA_CUPOM_INDISPONIVEL, tom: 'erro' };
    case 'E_PRODUCT_NOT_FOUND':
    case 'E_NO_OFFER':
      return { tipo: 'produto_indisponivel', mensagem: MENSAGEM_PRODUTO_INDISPONIVEL, tom: 'erro' };
    case 'E_BILLING_BUSY':
      return { tipo: 'em_andamento', mensagem: MENSAGEM_COMPRA_EM_ANDAMENTO, tom: 'info' };
    default:
      return { tipo: 'desconhecida', mensagem: mensagemTextoDoErro(erro), tom: 'erro' };
  }
}

function mensagemTextoDoErro(erro: unknown): string {
  if (erro instanceof Error && erro.name !== 'ErroBackend') return erro.message;
  return mensagemDeErro(erro);
}

/** Mensagem pt-BR para falhas da compra pela Google Play (ponte nativa ou servidor). */
export function mensagemErroCompraPlay(erro: unknown): string {
  return classificarFalhaCompraPlay(erro).mensagem;
}
