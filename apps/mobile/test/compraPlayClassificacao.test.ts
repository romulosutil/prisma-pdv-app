import { createRequire } from 'node:module';
import { describe, expect, it, vi } from 'vitest';

const rnMock = vi.hoisted(() => ({
  Platform: { OS: 'android' as string },
  NativeModules: {} as Record<string, unknown>,
  Linking: { openURL: vi.fn() },
}));
vi.mock('react-native', () => rnMock);

import { ErroBackend } from '@/servicos/backend';
import {
  classificarFalhaCompraPlay,
  ErroCompraPlay,
  mensagemErroCompraPlay,
  MENSAGEM_COMPRA_CANCELADA,
  MENSAGEM_COMPRA_PENDENTE,
  MENSAGEM_COMPRA_SEM_CONEXAO,
  MENSAGEM_PLAY_INDISPONIVEL,
} from '@/servicos/erroCompraPlay';
import {
  iniciarAssinaturaPlay,
  reqConfirmacaoDaCompra,
  restaurarComprasPlay,
  type CompraPlayNativa,
  type PontePlayBillingNativa,
} from '@/servicos/playBilling';

const require = createRequire(import.meta.url);
const plugin = require('../config/withPdvPlayBilling.js');
const kotlin: string = plugin.PDV_PLAY_BILLING_MODULE_KT;

const nativo = (code: string, message = 'x') => Object.assign(new Error(message), { code });
const comprada: CompraPlayNativa = { purchaseToken: 'tok-comprada-0001', productId: 'prisma_pro_mensal', packageName: 'br.com.pdv.mobile', estado: 'comprada', reconhecida: false };
const pendente: CompraPlayNativa = { ...comprada, purchaseToken: 'tok-pendente-0001', estado: 'pendente' };

function ponte(sobrescrita: Partial<PontePlayBillingNativa>): PontePlayBillingNativa {
  return { comprarAssinatura: vi.fn(), consultarComprasAssinatura: vi.fn().mockResolvedValue([]), ...sobrescrita };
}

describe('Ponte nativa: códigos de erro estáveis e compra pendente (Kotlin gerado)', () => {
  it('mapeia BillingResponseCode numa função única', () => {
    expect(kotlin).toContain('private fun codigoErroBilling(responseCode: Int): String');
    expect(kotlin).toMatch(/USER_CANCELED -> "E_BILLING_CANCELED"/);
    for (const c of ['SERVICE_UNAVAILABLE', 'SERVICE_DISCONNECTED', 'BILLING_UNAVAILABLE', 'NETWORK_ERROR']) {
      expect(kotlin).toContain(`BillingClient.BillingResponseCode.${c}`);
    }
    expect(kotlin).toMatch(/NETWORK_ERROR -> "E_BILLING_UNAVAILABLE"/);
    expect(kotlin).toMatch(/ITEM_ALREADY_OWNED -> "E_BILLING_ALREADY_OWNED"/);
    expect(kotlin).toMatch(/ITEM_UNAVAILABLE -> "E_PRODUCT_NOT_FOUND"/);
    expect(kotlin).toMatch(/else -> "E_BILLING_ERROR"/);
    expect(kotlin).not.toContain('SERVICE_TIMEOUT');
  });

  it('usa o mapeamento em conexão, consulta de produto, abertura do fluxo, compras e atualização', () => {
    const usos = kotlin.match(/codigoErroBilling\(/g) ?? [];
    // 1 definição + conexão + desconexão + 2 queryProductDetails + launchBillingFlow + queryPurchases + onPurchasesUpdated
    expect(usos.length).toBe(8);
    expect(kotlin).toContain('codigoErroBilling(launchResult.responseCode)');
    expect(kotlin).toContain('codigoErroBilling(BillingClient.BillingResponseCode.SERVICE_DISCONNECTED)');
    expect(kotlin).not.toContain('"E_BILLING_DISCONNECTED"');
    expect(kotlin).not.toContain('"E_BILLING_PENDING"');
  });

  it('devolve estado e reconhecimento e inclui compras pendentes na consulta', () => {
    expect(kotlin).toContain('Purchase.PurchaseState.PENDING -> "pendente"');
    expect(kotlin).toContain('Purchase.PurchaseState.PURCHASED -> "comprada"');
    expect(kotlin).toContain('putString("estado", estado)');
    expect(kotlin).toContain('putBoolean("reconhecida", compra.isAcknowledged)');
    expect(kotlin).toContain('val estado = estadoCompra(compra) ?: continue');
    expect(kotlin).not.toContain('if (compra.purchaseState != Purchase.PurchaseState.PURCHASED) continue');
  });

  it('mantém o escape de interpolação Kotlin dentro da template string', () => {
    expect(kotlin).toContain('(código ${billingResult.responseCode})');
    expect(kotlin).not.toContain('\\${');
  });
});

describe('classificarFalhaCompraPlay', () => {
  it.each([
    ['E_BILLING_CANCELED', 'cancelada', 'info', MENSAGEM_COMPRA_CANCELADA],
    ['E_BILLING_UNAVAILABLE', 'indisponivel', 'erro', MENSAGEM_PLAY_INDISPONIVEL],
    ['E_BILLING_DISCONNECTED', 'indisponivel', 'erro', MENSAGEM_PLAY_INDISPONIVEL],
    ['E_BILLING_ALREADY_OWNED', 'ja_assinada', 'info', undefined],
    ['oferta_cupom_indisponivel', 'oferta_cupom_indisponivel', 'erro', undefined],
    ['E_PRODUCT_NOT_FOUND', 'produto_indisponivel', 'erro', undefined],
    ['E_NO_OFFER', 'produto_indisponivel', 'erro', undefined],
    ['E_BILLING_BUSY', 'em_andamento', 'info', undefined],
    ['E_BILLING_PENDING', 'pendente', 'info', MENSAGEM_COMPRA_PENDENTE],
  ] as const)('%s vira %s (%s)', (code, tipo, tom, mensagem) => {
    const falha = classificarFalhaCompraPlay(nativo(code));
    expect(falha.tipo).toBe(tipo);
    expect(falha.tom).toBe(tom);
    expect(falha.mensagem.length).toBeGreaterThan(10);
    if (mensagem) expect(falha.mensagem).toBe(mensagem);
  });

  it('classifica erros do servidor e da rede', () => {
    expect(classificarFalhaCompraPlay(new ErroBackend('rede', ''))).toEqual({ tipo: 'sem_conexao', mensagem: MENSAGEM_COMPRA_SEM_CONEXAO, tom: 'info' });
    const recusa = classificarFalhaCompraPlay(new ErroBackend('conflito', 'Compra de outra conta.', 409));
    expect(recusa).toMatchObject({ tipo: 'recusada_servidor', tom: 'erro', mensagem: 'Compra de outra conta.' });
  });

  it('classifica a compra pendente tipada e o que não conhece', () => {
    expect(classificarFalhaCompraPlay(new ErroCompraPlay('pendente', pendente))).toMatchObject({ tipo: 'pendente', tom: 'info', mensagem: MENSAGEM_COMPRA_PENDENTE });
    expect(classificarFalhaCompraPlay(nativo('E_BILLING_ERROR', 'Falha qualquer.'))).toMatchObject({ tipo: 'desconhecida', tom: 'erro', mensagem: 'Falha qualquer.' });
    expect(classificarFalhaCompraPlay('texto solto')).toMatchObject({ tipo: 'desconhecida', tom: 'erro' });
  });

  it('mensagemErroCompraPlay segue compatível', () => {
    expect(mensagemErroCompraPlay(nativo('oferta_cupom_indisponivel'))).toContain('cupom');
    expect(mensagemErroCompraPlay(new Error('Falha local.'))).toBe('Falha local.');
    expect(mensagemErroCompraPlay(new ErroBackend('rede', ''))).toBe(MENSAGEM_COMPRA_SEM_CONEXAO);
  });
});

describe('iniciarAssinaturaPlay e restaurarComprasPlay com compra pendente', () => {
  const opcoes = { packageName: 'br.com.pdv.mobile', sku: 'prisma_pro_mensal' };

  it('compra comprada resolve com a compra', async () => {
    const p = ponte({ comprarAssinatura: vi.fn().mockResolvedValue(comprada) });
    await expect(iniciarAssinaturaPlay(opcoes, p)).resolves.toBe(comprada);
  });

  it('compra pendente lança ErroCompraPlay com a compra', async () => {
    const p = ponte({ comprarAssinatura: vi.fn().mockResolvedValue(pendente) });
    const erro = await iniciarAssinaturaPlay(opcoes, p).catch((e) => e);
    expect(erro).toBeInstanceOf(ErroCompraPlay);
    expect(erro).toMatchObject({ tipo: 'pendente', compra: pendente });
    expect(classificarFalhaCompraPlay(erro).tipo).toBe('pendente');
  });

  it('restauração prefere a comprada mesmo com pendente antes na lista', async () => {
    const p = ponte({ consultarComprasAssinatura: vi.fn().mockResolvedValue([pendente, comprada]) });
    await expect(restaurarComprasPlay(opcoes, p)).resolves.toBe(comprada);
  });

  it('restauração só com pendente lança o pendente; vazia devolve null', async () => {
    const soPendente = ponte({ consultarComprasAssinatura: vi.fn().mockResolvedValue([pendente]) });
    await expect(restaurarComprasPlay(opcoes, soPendente)).rejects.toMatchObject({ tipo: 'pendente', compra: pendente });
    await expect(restaurarComprasPlay(opcoes, ponte({}))).resolves.toBeNull();
  });

  it('pontes antigas sem estado contam como compradas', async () => {
    const antiga = { purchaseToken: 'tok-antigo-0001', productId: 'prisma_pro_mensal', packageName: 'br.com.pdv.mobile' };
    const p = ponte({ consultarComprasAssinatura: vi.fn().mockResolvedValue([antiga]) });
    await expect(restaurarComprasPlay(opcoes, p)).resolves.toBe(antiga);
  });

  it('reqConfirmacaoDaCompra remove campos que a API estrita não aceita', () => {
    expect(reqConfirmacaoDaCompra(comprada)).toEqual({ purchaseToken: 'tok-comprada-0001', productId: 'prisma_pro_mensal', packageName: 'br.com.pdv.mobile' });
  });
});
