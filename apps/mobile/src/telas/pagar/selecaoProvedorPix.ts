import { ehProvedorConectorPix } from '@pdv/shared';
import type { ProvedorPix } from '@/dados/tipos';
import type { InfoProvedor } from '@/util/provedores';
import { ehProvedorPix } from './rotulos';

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

/** Builds de homologação e produção falam com a API real: o simulador de cobrança do demo não vale ali. */
const ambienteConectado = (ambiente: string | undefined): boolean => ambiente === 'homologacao' || ambiente === 'producao';

/**
 * Provedor que `/pagar/pix?provedor=` pode abrir, ou null para cair no Pix manual. Aplica à rota as mesmas
 * regras dos botões (plano com integração, provedor conectado, gate de ambiente) e, em release conectado,
 * exige a cobrança pelo servidor: acesso direto pela URL nunca abre o simulador.
 */
export function provedorPixDaRota(
  valor: unknown,
  contexto: { comProvedor: boolean; conectados: readonly InfoProvedor[]; ambiente: string | undefined; servidor: boolean },
): ProvedorPix | null {
  if (!ehProvedorPix(valor) || !contexto.comProvedor) return null;
  if (!contexto.servidor && ambienteConectado(contexto.ambiente)) return null;
  return atalhosDePixAutomatico(contexto.conectados, contexto.ambiente).some((p) => p.id === valor) ? valor : null;
}
