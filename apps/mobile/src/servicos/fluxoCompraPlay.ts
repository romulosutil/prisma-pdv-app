import type { AssinaturaServico } from './assinatura';
import { classificarFalhaCompraPlay, type FalhaCompraPlay } from './erroCompraPlay';
import { iniciarAssinaturaPlay, restaurarComprasPlay } from './playBilling';
import type { ResultadoReconciliacaoPlay } from './reconciliacaoPlay';

type ServicoPlay = Pick<AssinaturaServico, 'confirmarCompraGooglePlay' | 'restaurarCompraGooglePlay' | 'marcarCompraPendentePlay'>;

export type ResultadoFluxoPlay = { ativada: true } | { ativada: false; falha: FalhaCompraPlay };

export const MENSAGEM_SEM_COMPRA_NA_PLAY = 'Nenhuma assinatura ativa foi encontrada na sua conta Google Play.';

/**
 * Restaura a assinatura da Play neste aparelho. Compra só pendente vira falha `pendente` (e liga o
 * aviso persistente); nunca lança.
 */
export async function restaurarPelaPlay(
  servico: ServicoPlay,
  opcoes: { packageName: string; sku: string },
): Promise<ResultadoFluxoPlay> {
  try {
    const compra = await restaurarComprasPlay(opcoes);
    if (!compra) return { ativada: false, falha: { tipo: 'desconhecida', mensagem: MENSAGEM_SEM_COMPRA_NA_PLAY, tom: 'info' } };
    await servico.restaurarCompraGooglePlay(compra);
    return { ativada: true };
  } catch (erro) {
    const falha = classificarFalhaCompraPlay(erro);
    if (falha.tipo === 'pendente') servico.marcarCompraPendentePlay(true);
    return { ativada: false, falha };
  }
}

/**
 * Compra o Pro pela Google Play e confirma no servidor. Nunca lança: devolve a falha classificada.
 * Pendente liga o aviso persistente; já assinada restaura sozinha; sem conexão após a compra feita
 * deixa a confirmação para o reconciliador (a Play guarda a compra).
 */
export async function assinarPelaPlay(
  servico: ServicoPlay,
  opcoes: { packageName: string; sku: string; contaId?: string; basePlanId?: string; codigoCupom?: string },
): Promise<ResultadoFluxoPlay> {
  try {
    const compra = await iniciarAssinaturaPlay({
      packageName: opcoes.packageName,
      sku: opcoes.sku,
      ...(opcoes.contaId ? { contaId: opcoes.contaId } : {}),
      ...(opcoes.basePlanId ? { basePlanId: opcoes.basePlanId } : {}),
    });
    await servico.confirmarCompraGooglePlay(opcoes.codigoCupom ? { ...compra, codigoCupom: opcoes.codigoCupom } : compra);
    return { ativada: true };
  } catch (erro) {
    const falha = classificarFalhaCompraPlay(erro);
    if (falha.tipo === 'pendente') servico.marcarCompraPendentePlay(true);
    if (falha.tipo === 'ja_assinada') return restaurarPelaPlay(servico, { packageName: opcoes.packageName, sku: opcoes.sku });
    return { ativada: false, falha };
  }
}

export interface RespostaVerificacaoPlay {
  /** O Pro foi liberado agora. */
  ativada: boolean;
  mensagem: string;
  tom: 'sucesso' | 'info' | 'erro';
}

/** Texto e tom para o resultado do reconciliador depois do botão "Verificar pagamento". */
export function respostaDaVerificacaoPlay(resultado: ResultadoReconciliacaoPlay): RespostaVerificacaoPlay {
  switch (resultado) {
    case 'confirmada':
      return { ativada: true, mensagem: 'Pagamento confirmado. Plano Pro liberado.', tom: 'sucesso' };
    case 'pendente':
      return {
        ativada: false,
        mensagem: 'O pagamento ainda está pendente na Google Play. O Pro é liberado assim que a Google confirmar.',
        tom: 'info',
      };
    case 'sem_conexao':
      return { ativada: false, mensagem: 'Sem conexão para confirmar agora. Tentaremos de novo quando houver internet.', tom: 'info' };
    case 'indisponivel':
      return {
        ativada: false,
        mensagem: 'A Google Play não respondeu. Confira se a Play Store está instalada, atualizada e conectada à sua conta Google, e tente de novo.',
        tom: 'erro',
      };
    case 'recusada':
      return { ativada: false, mensagem: 'Não foi possível confirmar esta compra. Se houve cobrança, fale com o suporte em Ajustes › Suporte e privacidade e informe o ID do pedido (GPA…) do recibo da Google Play. Compra não confirmada é devolvida pela Google Play em até 3 dias.', tom: 'erro' };
    default:
      return { ativada: false, mensagem: 'Nenhum pagamento pendente foi encontrado na Google Play.', tom: 'info' };
  }
}
