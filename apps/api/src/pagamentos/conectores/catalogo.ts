import { criarConectorAsaas } from './asaas';
import { criarConectorPagBank } from './pagbank';
import { criarConectorPicPay } from './picpay';
import type { ConectorPix } from './tipos';

/**
 * Fábricas dos conectores Pix disponíveis neste servidor, por nome (o mesmo de `PDV_CONECTORES_PIX`).
 * Cada conector novo registra aqui a sua fábrica.
 */
export const FABRICAS_CONECTORES_PIX: Record<string, () => ConectorPix> = {
  asaas: () => criarConectorAsaas() as ConectorPix,
  picpay: () => criarConectorPicPay() as ConectorPix,
  pagbank: () => criarConectorPagBank() as ConectorPix,
};

/** Monta os conectores pedidos na configuração. Nome desconhecido interrompe a partida: nada é ligado pela metade. */
export function montarConectoresPix(nomes: readonly string[], fabricas: Record<string, () => ConectorPix> = FABRICAS_CONECTORES_PIX): ConectorPix[] {
  return nomes.map((nome) => {
    const fabrica = Object.hasOwn(fabricas, nome) ? fabricas[nome] : undefined;
    if (!fabrica) {
      throw new Error(`PDV_CONECTORES_PIX: conector Pix desconhecido "${nome}". Disponíveis: ${Object.keys(fabricas).join(', ') || 'nenhum'}.`);
    }
    return fabrica();
  });
}
