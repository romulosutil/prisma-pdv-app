import { ehProvedorConectorPix } from '@pdv/shared';
import { cores } from '@/tema';
import type { ProvedorPix } from '@/dados/tipos';

export interface InfoProvedor {
  id: ProvedorPix;
  nome: string;
  legenda: string;
  /** Monograma no lugar do logo (o design system não usa logos reais). */
  monograma: string;
  fundo: string;
  cor: string;
}

export const PROVEDORES: readonly InfoProvedor[] = [
  { id: 'infinitepay', nome: 'InfinitePay', legenda: 'Pix na tela + InfiniteTap no celular', monograma: 'IP', fundo: cores.ink, cor: cores.bg },
  { id: 'mercadopago', nome: 'Mercado Pago', legenda: 'Pix na tela + Tap no celular', monograma: 'MP', fundo: cores.anilSoft, cor: cores.anil },
  { id: 'asaas', nome: 'Asaas', legenda: 'Pix automático na tela', monograma: 'AS', fundo: cores.surface, cor: cores.ink },
  { id: 'picpay', nome: 'PicPay', legenda: 'Pix automático na tela', monograma: 'PP', fundo: cores.surface, cor: cores.ink },
  { id: 'pagbank', nome: 'PagBank', legenda: 'Pix automático na tela', monograma: 'PB', fundo: cores.surface, cor: cores.ink },
];

/** Provedores que só geram Pix pelo servidor (sem aproximação). Mesma ordem de `PROVEDORES_CONECTOR_PIX`. */
export const PROVEDORES_CONECTOR: readonly InfoProvedor[] = PROVEDORES.filter((p) => ehProvedorConectorPix(p.id));
