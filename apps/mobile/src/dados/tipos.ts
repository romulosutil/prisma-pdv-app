import type { PagamentoVenda, ProvedorConectorPix, Produto } from '@pdv/shared';

export type MeioPagamento = PagamentoVenda['meio'];
export type ProvedorVenda = NonNullable<PagamentoVenda['provedor']>;
/** Provedores com maquininha/aproximação (InfiniteTap, Tap do Mercado Pago). */
export type ProvedorPagamento = 'infinitepay' | 'mercadopago';
/** Qualquer provedor que gera Pix dinâmico: os dois integrados e os conectores (Asaas, PicPay, PagBank). */
export type ProvedorPix = ProvedorPagamento | ProvedorConectorPix;
export type Unidade = Produto['unidade'];
