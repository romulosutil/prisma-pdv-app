import { ehProvedorConectorPix } from '@pdv/shared';
import type { InfoProvedor } from '@/util/provedores';

/** O Pix automático pelo servidor só aparece nos builds de homologação (mesmo gate do Mercado Pago). */
export const ambientePermitePixAutomatico = (ambiente: string | undefined): boolean => ambiente === 'homologacao';

/** Mercado Pago e os conectores (Asaas, PicPay, PagBank) geram Pix dinâmico pelo servidor sob o gate de ambiente. */
const sujeitoAoGate = (id: InfoProvedor['id']): boolean => id === 'mercadopago' || ehProvedorConectorPix(id);

/** Provedor do botão "Pix automático" do checkout, ou null quando o gate, o plano ou a conexão não permitem. */
export function provedorDoPixAutomatico(
  padrao: InfoProvedor | undefined,
  comProvedor: boolean,
  ambiente: string | undefined,
): InfoProvedor | null {
  if (!padrao || !comProvedor || !ambientePermitePixAutomatico(ambiente) || !sujeitoAoGate(padrao.id)) return null;
  return padrao;
}

/** Atalhos de Pix automático na tela do Pix manual: conectores só passam pelo gate de ambiente. */
export function atalhosDePixAutomatico(conectados: readonly InfoProvedor[], ambiente: string | undefined): InfoProvedor[] {
  return conectados.filter((p) => !ehProvedorConectorPix(p.id) || ambientePermitePixAutomatico(ambiente));
}
