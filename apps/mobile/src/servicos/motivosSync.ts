import { ROTULOS_MOTIVO_REVISAO_VENDA } from '@pdv/shared';

const CONFLITO_TURNO = ['caixa_fechada', 'caixa_desatualizado', 'fechamento_inconsistente', 'caixa_imutavel', 'movimento_imutavel'];

/** Texto, para quem opera o caixa, do motivo estável com que o servidor recusou uma operação do push. */
export function descreverMotivoSync(motivo: string | null): string {
  if (motivo === 'venda_fora_da_janela_offline') return `${ROTULOS_MOTIVO_REVISAO_VENDA.venda_fora_da_janela_offline} A data e o conteúdo foram preservados.`;
  if (motivo === 'venda_em_revisao') return `${ROTULOS_MOTIVO_REVISAO_VENDA.venda_em_revisao} A venda continua guardada neste aparelho, sem alteração.`;
  if (motivo === 'venda_recusada_na_revisao') return `${ROTULOS_MOTIVO_REVISAO_VENDA.venda_recusada_na_revisao} Ela não entra no caixa, mas continua guardada neste aparelho e pode ser exportada.`;
  if (motivo === 'recurso_plano' || motivo === 'limite_plano') return 'O recurso ou limite do plano precisa ser revisto antes do envio.';
  if (motivo === 'origem_invalida' || motivo === 'permissao_negada') return 'A origem ou permissão desta operação precisa de revisão.';
  if (motivo && CONFLITO_TURNO.includes(motivo)) return 'Conflito de turno: o registro local foi preservado. Confira o histórico confirmado com o responsável; correções exigem motivo e autoria. O turno não será reaberto nem sobrescrito.';
  return 'O registro está preservado neste aparelho e precisa de revisão antes de ser confirmado.';
}

const MOTIVOS_ACEITE: Record<string, string> = {
  assinatura_suspensa: 'a assinatura não permitia vender na data da venda',
  caixa_invalido: 'o turno de caixa da venda não confere (outro aparelho, operador ou horário fora do turno)',
  venda_inconsistente: 'os valores da venda não fecham (itens, pagamentos ou troco)',
  origem_invalida: 'o aparelho ou o operador da venda não confere',
  permissao_negada: 'o operador da venda não tem permissão para vender',
  loja_invalida: 'a venda não é desta loja',
  venda_imutavel: 'já existe uma venda com este identificador e conteúdo diferente',
  pagamento_indisponivel: 'um pagamento usa um meio ou provedor indisponível nesta loja',
  pagamento_nao_confirmado: 'um pagamento por Pix não está confirmado para esta venda',
  cancelamento_invalido: 'o cancelamento registrado na venda não é válido',
  cliente_invalido: 'o cliente do fiado não foi encontrado nesta loja',
  estoque_fora_do_limite: 'a baixa de estoque ultrapassa o limite permitido',
  recurso_plano: 'o plano atual não inclui um recurso usado na venda',
  limite_plano: 'o plano atual atingiu um limite',
  nao_encontrado: 'um registro ligado à venda não foi encontrado',
};

/** Motivo de `aceite_bloqueado`: outra validação do servidor recusou a venda; a revisão segue pendente. */
export function descreverBloqueioAceite(motivo: string | undefined): string {
  const causa = (motivo && MOTIVOS_ACEITE[motivo]) || (motivo ? `outra validação recusou a venda (${motivo})` : 'outra validação recusou a venda');
  return `A venda não pôde ser aceita: ${causa}. Nada foi gravado e a revisão continua pendente.`;
}
