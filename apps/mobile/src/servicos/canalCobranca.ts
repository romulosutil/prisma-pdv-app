import type { ConfiguracaoCobrancaRes } from '@pdv/shared';

export type CanalCobranca = 'google_play' | 'proprio';

/**
 * Quem cobra a assinatura. A configuração do servidor manda; sem ela (carregando, sem rede), a API
 * real sem cartão cadastrado é tratada como Google Play, para o formulário de cartão nunca aparecer
 * por engano no fluxo da Play. Modo demo e cartão já cadastrado seguem o canal próprio.
 */
export function resolverCanalCobranca(entrada: {
  config: Pick<ConfiguracaoCobrancaRes, 'canal'> | null;
  modo: 'demo' | 'http' | undefined;
  /** `true` quando a assinatura atual não tem cartão (ou ainda não existe). */
  semCartao: boolean;
}): CanalCobranca {
  if (entrada.config) return entrada.config.canal === 'google_play' ? 'google_play' : 'proprio';
  return entrada.modo === 'http' && entrada.semCartao ? 'google_play' : 'proprio';
}
