import { mensagemDeErro } from './backend';

export const MENSAGEM_OFERTA_CUPOM_INDISPONIVEL =
  'O desconto do cupom não está disponível na Google Play agora. Tente de novo mais tarde ou remova o cupom.';

/** Mensagem pt-BR para falhas da compra pela Google Play (ponte nativa ou servidor). */
export function mensagemErroCompraPlay(erro: unknown): string {
  if (typeof erro === 'object' && erro !== null && (erro as { code?: unknown }).code === 'oferta_cupom_indisponivel') {
    return MENSAGEM_OFERTA_CUPOM_INDISPONIVEL;
  }
  if (erro instanceof Error && erro.name !== 'ErroBackend') return erro.message;
  return mensagemDeErro(erro);
}
