import type { Centavos } from './dinheiro';

export interface CupomAplicado {
  codigo: string;
  percentualDesconto: number;
  duracao: 'vitalicio';
}

/** Catálogo confiável. Novos cupons são cadastrados aqui até existir gestão comercial. */
export const CUPONS: readonly CupomAplicado[] = [
  { codigo: 'VITALICIO50', percentualDesconto: 50, duracao: 'vitalicio' },
];

/**
 * Plano base da Google Play que cobra o preço com desconto de cada cupom.
 * O código promocional nativo da Play só concede teste grátis (3 a 90 dias) e o desconto de uma
 * oferta dura no máximo 52 cobranças; desconto vitalício exige um plano base próprio, com preço
 * igual a aplicarDesconto(preço do Pro). O app só compra esse plano depois de aceitar o cupom e o
 * servidor só reconhece a compra quando o cupom informado corresponde ao plano base comprado.
 * Configuração no Play Console: docs/play-console-cupons.md.
 */
export const BASE_PLAN_PLAY_POR_CUPOM: Readonly<Record<string, string>> = {
  VITALICIO50: 'mensal-vitalicio50',
};

export function encontrarCupom(codigo: string): CupomAplicado | null {
  const normalizado = codigo.trim().toUpperCase();
  const cupom = CUPONS.find((item) => item.codigo === normalizado);
  return cupom ? { ...cupom } : null;
}

export function aplicarDesconto(valor: Centavos, cupom?: CupomAplicado | null): Centavos {
  return cupom ? Math.round(valor * (100 - cupom.percentualDesconto) / 100) : valor;
}

/** Plano base da Play com o desconto do cupom, ou null se o cupom não for vendido pela Play. */
export function basePlanPlayDoCupom(codigo: string): string | null {
  const cupom = encontrarCupom(codigo);
  return cupom ? BASE_PLAN_PLAY_POR_CUPOM[cupom.codigo] ?? null : null;
}

/** Cupom cujo desconto o plano base da Play cobra, ou null para planos base de preço cheio. */
export function cupomDoBasePlanPlay(basePlanId: string | null | undefined): CupomAplicado | null {
  if (!basePlanId) return null;
  const codigo = Object.keys(BASE_PLAN_PLAY_POR_CUPOM).find((c) => BASE_PLAN_PLAY_POR_CUPOM[c] === basePlanId);
  return codigo ? encontrarCupom(codigo) : null;
}
