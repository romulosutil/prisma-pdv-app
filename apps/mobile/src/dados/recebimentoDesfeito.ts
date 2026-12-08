import { pagamentoManualDisponivel } from '@pdv/shared';
import { z } from 'zod';
import type { PagamentoNovaVenda } from './vendas';

/** Motivos oferecidos ao operador ao desfazer um recebimento. */
export const MOTIVOS_DESFAZER_RECEBIMENTO = [
  { id: 'engano', rotulo: 'Registrado por engano' },
  { id: 'valor_errado', rotulo: 'Valor errado' },
  { id: 'cliente_desistiu', rotulo: 'Cliente desistiu da compra' },
  { id: 'outro', rotulo: 'Outro' },
] as const;

export type MotivoDesfazerRecebimento = (typeof MOTIVOS_DESFAZER_RECEBIMENTO)[number]['id'];

export const TEXTO_MOTIVO_MINIMO = 3;
export const TEXTO_MOTIVO_MAXIMO = 120;

export const rotuloDoMotivo = (id: MotivoDesfazerRecebimento): string => MOTIVOS_DESFAZER_RECEBIMENTO.find((m) => m.id === id)?.rotulo ?? id;

/**
 * Só o que o operador confirmou à mão pode ser desfeito. Confirmação por provedor/integração (Pix integrado,
 * Tap no aparelho) já existe do lado do provedor: a venda deve ser concluída e estornada por ele.
 */
export function parcelaDesfazivel(p: Pick<PagamentoNovaVenda, 'meio' | 'provedor' | 'confirmacao'> & { valorCentavos?: number }): boolean {
  if (p.confirmacao === 'integrado' || p.confirmacao === 'aparelho') return false;
  return pagamentoManualDisponivel(p);
}

export const MOTIVO_PARCELA_INTEGRADA =
  'Este recebimento foi confirmado pelo provedor e não pode ser desfeito aqui. Conclua a venda e cancele ou estorne pelo provedor.';

/** Valida o motivo escolhido; "Outro" exige texto de 3 a 120 caracteres. Os demais motivos descartam o texto. */
export function normalizarMotivo(motivo: string, texto?: string | null): { motivo: MotivoDesfazerRecebimento; motivoTexto: string | null } {
  const conhecido = MOTIVOS_DESFAZER_RECEBIMENTO.find((m) => m.id === motivo);
  if (!conhecido) throw new RangeError('Escolha o motivo para desfazer o recebimento.');
  if (conhecido.id !== 'outro') return { motivo: conhecido.id, motivoTexto: null };
  const limpo = (texto ?? '').trim();
  if (limpo.length < TEXTO_MOTIVO_MINIMO || limpo.length > TEXTO_MOTIVO_MAXIMO) {
    throw new RangeError(`Descreva o motivo com ${TEXTO_MOTIVO_MINIMO} a ${TEXTO_MOTIVO_MAXIMO} caracteres.`);
  }
  return { motivo: 'outro', motivoTexto: limpo };
}

/** O que o app envia à persistência; `id` e `em` vêm do relógio e do gerador de IDs do domínio. */
export interface PedidoDesfazerRecebimento {
  /** Posição da parcela na lista do rascunho. */
  indice: number;
  motivo: MotivoDesfazerRecebimento;
  motivoTexto?: string | null;
  id: string;
  em: string;
}

/** Registro local imutável de um recebimento removido do rascunho. Ainda não é enviado ao servidor. */
export const AuditoriaRecebimentoDesfeitoSchema = z.object({
  id: z.string().min(1),
  contaId: z.string().min(1),
  lojaId: z.string().min(1),
  vendaId: z.string().min(1),
  meio: z.string().min(1),
  valorCentavos: z.number().int().positive(),
  trocoCentavos: z.number().int().nonnegative(),
  provedor: z.string().nullable(),
  confirmacao: z.string().nullable(),
  identificadorExterno: z.string().nullable(),
  operadorId: z.string().min(1),
  motivo: z.enum(['engano', 'valor_errado', 'cliente_desistiu', 'outro']),
  motivoTexto: z.string().nullable(),
  em: z.iso.datetime(),
});
export type AuditoriaRecebimentoDesfeito = z.infer<typeof AuditoriaRecebimentoDesfeitoSchema>;

export function montarAuditoria(
  base: { contaId: string; lojaId: string; operadorId: string; vendaId: string },
  parcela: PagamentoNovaVenda,
  pedido: PedidoDesfazerRecebimento,
): AuditoriaRecebimentoDesfeito {
  const { motivo, motivoTexto } = normalizarMotivo(pedido.motivo, pedido.motivoTexto);
  return AuditoriaRecebimentoDesfeitoSchema.parse({
    id: pedido.id,
    ...base,
    meio: parcela.meio,
    valorCentavos: parcela.valorCentavos,
    trocoCentavos: parcela.trocoCentavos ?? 0,
    provedor: parcela.provedor ?? null,
    confirmacao: parcela.confirmacao ?? null,
    identificadorExterno: parcela.identificadorExterno ?? null,
    motivo,
    motivoTexto,
    em: pedido.em,
  });
}
