import type { Assinatura } from './assinatura';
import type { EstadoAssinaturaPlay } from './contrato';
import { BASE_PLAN_PLAY_POR_CUPOM, encontrarCupom, type CupomAplicado } from './cupons';
import { adicionarMeses } from './datas';
import type { PlanoId } from './planos';

/** Produto (SKU) de assinatura do plano Pro na Google Play. */
export const PLAY_PRODUTO_PRO = 'prisma_pro_mensal';
/** Plano base de preço cheio. Também é o assumido quando a Play não informa offerDetails. */
export const PLAY_BASE_PLAN_PADRAO = 'mensal';

export interface PlanoBasePlay {
  planoId: PlanoId;
  periodoMeses: number;
  cupom: CupomAplicado | null;
}

/**
 * Catálogo dos planos base vendidos: plano base da Play -> plano interno, período de cobrança e
 * cupom cujo desconto o plano base cobra. Plano base fora daqui nunca vira licença.
 */
export const PLANOS_BASE_PLAY: Readonly<Record<string, PlanoBasePlay>> = (() => {
  const catalogo: Record<string, PlanoBasePlay> = {
    [PLAY_BASE_PLAN_PADRAO]: { planoId: 'pro', periodoMeses: 1, cupom: null },
  };
  for (const [codigo, basePlanId] of Object.entries(BASE_PLAN_PLAY_POR_CUPOM)) {
    catalogo[basePlanId] = { planoId: 'pro', periodoMeses: 1, cupom: encontrarCupom(codigo) };
  }
  return Object.freeze(catalogo);
})();

export type ProdutoPlayResolvido = {
  ok: true;
  planoId: PlanoId;
  periodoMeses: number;
  basePlanId: string;
  cupom: CupomAplicado | null;
};
export type ProdutoPlayRecusado = { ok: false; motivo: 'produto_desconhecido' | 'plano_base_desconhecido' };

/**
 * Traduz produto + plano base informados pela Google Play (nunca pelo cliente) para o plano
 * interno. `basePlanId` ausente equivale ao plano base padrão (compra sem offerDetails).
 */
export function resolverProdutoPlay(p: {
  productId: string | null | undefined;
  basePlanId: string | null | undefined;
  produtoEsperado?: string;
}): ProdutoPlayResolvido | ProdutoPlayRecusado {
  if (!p.productId || p.productId !== (p.produtoEsperado ?? PLAY_PRODUTO_PRO)) {
    return { ok: false, motivo: 'produto_desconhecido' };
  }
  const basePlanId = p.basePlanId ? p.basePlanId : PLAY_BASE_PLAN_PADRAO;
  const plano = Object.prototype.hasOwnProperty.call(PLANOS_BASE_PLAY, basePlanId) ? PLANOS_BASE_PLAY[basePlanId] : undefined;
  if (!plano) return { ok: false, motivo: 'plano_base_desconhecido' };
  return {
    ok: true,
    planoId: plano.planoId,
    periodoMeses: plano.periodoMeses,
    basePlanId,
    cupom: plano.cupom ? { ...plano.cupom } : null,
  };
}

/** Parte da compra consultada na Play que define a licença. */
export interface CompraPlayParaLicenca {
  subscriptionState: EstadoAssinaturaPlay;
  startTime: Date | null;
  expiryTime: Date;
  emTesteGratis: boolean;
}

/** Estados em que a compra vale como paga (e deve ser confirmada/acknowledged). */
export function estadoPlayLiberaCompra(estado: EstadoAssinaturaPlay): boolean {
  return estado === 'SUBSCRIPTION_STATE_ACTIVE' || estado === 'SUBSCRIPTION_STATE_IN_GRACE_PERIOD';
}

/**
 * Tabela oficial estado da Play -> assinatura interna.
 *
 * ACTIVE (+ teste grátis)  -> em_teste, termina em expiryTime
 * ACTIVE                   -> ativa
 * IN_GRACE_PERIOD          -> inadimplente; a nova cobrança é do Google, sem retentativa interna
 * ON_HOLD / PAUSED         -> suspensa (dívida em aberto ou pausa), sem acesso
 * CANCELED                 -> cancelada, com acesso até expiryTime
 * EXPIRED                  -> cancelada sem acesso (fim após cancelamento, revogação ou reembolso)
 * PENDING                  -> inalterada
 */
export function aplicarCompraPlay(
  atual: Assinatura,
  compra: CompraPlayParaLicenca,
  produto: ProdutoPlayResolvido,
  agora: Date,
): Assinatura {
  const fim = compra.expiryTime;
  const inicioDoCiclo = adicionarMeses(fim, -produto.periodoMeses);
  const inicioDaCompra = compra.startTime;
  const inicio = inicioDaCompra && inicioDaCompra.getTime() > inicioDoCiclo.getTime() ? inicioDaCompra : inicioDoCiclo;
  const base = {
    ...atual,
    planoId: produto.planoId,
    planoAgendado: null,
    cupom: produto.cupom,
    periodoAtualInicio: inicio,
    periodoAtualFim: fim,
  };

  switch (compra.subscriptionState) {
    case 'SUBSCRIPTION_STATE_ACTIVE':
      if (compra.emTesteGratis) {
        return {
          ...base,
          status: 'em_teste',
          testeTerminaEm: fim,
          periodoAtualInicio: inicioDaCompra ?? agora,
          acessoAte: null,
          inadimplenteDesde: null,
          tentativasFalhas: 0,
          proximaTentativaEm: null,
          canceladaEm: null,
        };
      }
      return {
        ...base,
        status: 'ativa',
        acessoAte: null,
        inadimplenteDesde: null,
        tentativasFalhas: 0,
        proximaTentativaEm: null,
        canceladaEm: null,
      };

    case 'SUBSCRIPTION_STATE_IN_GRACE_PERIOD':
      return {
        ...base,
        status: 'inadimplente',
        inadimplenteDesde: atual.inadimplenteDesde ?? agora,
        tentativasFalhas: Math.max(1, atual.tentativasFalhas),
        proximaTentativaEm: null,
        acessoAte: null,
      };

    case 'SUBSCRIPTION_STATE_ON_HOLD':
    case 'SUBSCRIPTION_STATE_PAUSED':
      return {
        ...base,
        status: 'suspensa',
        inadimplenteDesde: atual.inadimplenteDesde ?? agora,
        proximaTentativaEm: null,
        acessoAte: null,
      };

    case 'SUBSCRIPTION_STATE_CANCELED':
      return {
        ...base,
        status: 'cancelada',
        canceladaEm: atual.canceladaEm ?? agora,
        acessoAte: fim,
        proximaTentativaEm: null,
      };

    case 'SUBSCRIPTION_STATE_EXPIRED':
      return {
        ...base,
        status: 'cancelada',
        canceladaEm: atual.canceladaEm ?? agora,
        acessoAte: fim.getTime() < agora.getTime() ? fim : agora,
        proximaTentativaEm: null,
        inadimplenteDesde: null,
      };

    case 'SUBSCRIPTION_STATE_PENDING':
    default:
      return atual;
  }
}
