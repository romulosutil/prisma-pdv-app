import { describe, expect, it } from 'vitest';
import {
  CobrancaPixSchema, ConectarAsaasReqSchema, ConectarPagBankReqSchema, ConectarPicPayReqSchema, ConexaoProvedorPixSchema, ConexoesProvedorPixSchema,
  CompradorPicPaySchema, CriarCobrancaPixReqSchema, documentoValido, ehProvedorConectorPix, PagamentoVendaSchema, PROVEDORES_CONECTOR_PIX, ProvedorPagamentoSchema, SCHEMAS_CONEXAO_PIX,
} from '../src';

const id = '00000000-0000-4000-8000-000000000001';
const agora = new Date().toISOString();
const cobranca = { vendaId: id, pagamentoId: id, valorCentavos: 700 };

describe('conectores Pix: conexão', () => {
  it('lista os provedores e tem um schema de conexão para cada um', () => {
    expect(PROVEDORES_CONECTOR_PIX).toEqual(['asaas', 'picpay', 'pagbank']);
    expect(Object.keys(SCHEMAS_CONEXAO_PIX).sort()).toEqual([...PROVEDORES_CONECTOR_PIX].sort());
    expect(ehProvedorConectorPix('asaas')).toBe(true);
    expect(ehProvedorConectorPix('mercadopago')).toBe(false);
    expect(ehProvedorConectorPix(undefined)).toBe(false);
  });

  it('Asaas: chave com prefixo de produção ou sandbox, sem espaços e sem campos extras', () => {
    expect(ConectarAsaasReqSchema.parse({ apiKey: ' $aact_prod_abcdef123456 ' })).toEqual({ apiKey: '$aact_prod_abcdef123456' });
    expect(ConectarAsaasReqSchema.safeParse({ apiKey: '$aact_hmlg_abcdef123456' }).success).toBe(true);
    expect(ConectarAsaasReqSchema.safeParse({ apiKey: 'aact_prod_abcdef123456' }).success).toBe(false);
    expect(ConectarAsaasReqSchema.safeParse({ apiKey: '$aact_xxxx_abcdef123456' }).success).toBe(false);
    expect(ConectarAsaasReqSchema.safeParse({ apiKey: '$aact_prod_abc def12345' }).success).toBe(false);
    expect(ConectarAsaasReqSchema.safeParse({ apiKey: `$aact_prod_${'a'.repeat(400)}` }).success).toBe(false);
    expect(ConectarAsaasReqSchema.safeParse({ apiKey: '$aact_prod_abcdef123456', ambiente: 'sandbox' }).success).toBe(false);
  });

  it('PicPay: segredo opcional (reconexão) e ambiente obrigatório', () => {
    expect(ConectarPicPayReqSchema.parse({ clientId: 'loja-123', clientSecret: 'segredo-simulado-1', ambiente: 'sandbox' }).ambiente).toBe('sandbox');
    expect(ConectarPicPayReqSchema.safeParse({ clientId: 'loja-123', ambiente: 'producao' }).success).toBe(true);
    expect(ConectarPicPayReqSchema.safeParse({ clientId: 'loja-123', clientSecret: 'segredo-simulado-1' }).success).toBe(false);
    expect(ConectarPicPayReqSchema.safeParse({ clientId: 'loja 123', ambiente: 'producao' }).success).toBe(false);
    expect(ConectarPicPayReqSchema.safeParse({ clientId: 'loja-123', ambiente: 'homologacao' }).success).toBe(false);
    expect(ConectarPicPayReqSchema.safeParse({ clientId: 'loja-123', ambiente: 'producao', extra: 1 }).success).toBe(false);
  });

  it('PagBank: token e ambiente obrigatórios', () => {
    expect(ConectarPagBankReqSchema.safeParse({ token: 'token-simulado-1', ambiente: 'producao' }).success).toBe(true);
    expect(ConectarPagBankReqSchema.safeParse({ token: 'token-simulado-1' }).success).toBe(false);
    expect(ConectarPagBankReqSchema.safeParse({ token: 'curto', ambiente: 'producao' }).success).toBe(false);
    expect(ConectarPagBankReqSchema.safeParse({ token: 'token com espaco', ambiente: 'producao' }).success).toBe(false);
  });

  it('estado da conexão: formato fechado, sem credencial', () => {
    const conexao = {
      provedor: 'asaas', conectada: true, ambiente: 'sandbox', contaRotulo: 'Lo***ja',
      webhook: { modo: 'automatico', path: '/webhooks/pdv-pix/asaas/x', configurado: true },
      credencialRecusadaDesde: null, capacidades: { cancelar: true, estornar: true }, conectadaEm: agora, atualizadaEm: agora,
    };
    expect(ConexaoProvedorPixSchema.parse(conexao)).toEqual(conexao);
    expect(ConexoesProvedorPixSchema.parse([conexao])).toHaveLength(1);
    expect(ConexaoProvedorPixSchema.safeParse({ ...conexao, apiKey: 'x' }).success).toBe(false);
    expect(ConexaoProvedorPixSchema.safeParse({ ...conexao, provedor: 'mercadopago' }).success).toBe(false);
    expect(Object.keys(ConexaoProvedorPixSchema.shape).sort()).toEqual(
      ['ambiente', 'atualizadaEm', 'capacidades', 'compradorConfigurado', 'conectada', 'conectadaEm', 'contaRotulo', 'credencialRecusadaDesde', 'provedor', 'webhook']);
    const novo = { ...conexao, provedor: 'picpay', compradorConfigurado: true, webhook: { ...conexao.webhook, url: 'https://api.x/webhooks/pdv-pix/picpay/x' } };
    expect(ConexaoProvedorPixSchema.parse(novo)).toEqual(novo);
    expect(ConexaoProvedorPixSchema.safeParse({ ...novo, compradorConfigurado: 'sim' }).success).toBe(false);
  });
});

describe('conectores Pix: contratos de cobrança e venda', () => {
  it('amplia o provedor do pagamento e da cobrança sem mudar os existentes', () => {
    for (const p of ['infinitepay', 'mercadopago', 'stone', 'outro', 'asaas', 'picpay', 'pagbank']) expect(ProvedorPagamentoSchema.safeParse(p).success, p).toBe(true);
    expect(ProvedorPagamentoSchema.safeParse('efi').success).toBe(false);
    expect(PagamentoVendaSchema.safeParse({ id, meio: 'pix', provedor: 'pagbank', valorCentavos: 700, trocoCentavos: 0 }).success).toBe(true);
    const c = { id, vendaId: id, estado: 'aguardando', valorCentavos: 700, valorPagoCentavos: null, pix: null, expiraEm: agora, pagaEm: null, vinculadaEm: null, alerta: null, criadaEm: agora, atualizadaEm: agora };
    expect(CobrancaPixSchema.safeParse({ ...c, provedor: 'picpay', meio: 'pix' }).success).toBe(true);
    expect(CobrancaPixSchema.safeParse({ ...c, provedor: 'efi' }).success).toBe(false);
  });

  it('cobrança por conector: só Pix e sem maquininha', () => {
    for (const provedor of PROVEDORES_CONECTOR_PIX) {
      expect(CriarCobrancaPixReqSchema.safeParse({ ...cobranca, provedor }).success, provedor).toBe(true);
      expect(CriarCobrancaPixReqSchema.safeParse({ ...cobranca, provedor, meio: 'pix' }).success, provedor).toBe(true);
      expect(CriarCobrancaPixReqSchema.safeParse({ ...cobranca, provedor, meio: 'cartao_credito' }).success, provedor).toBe(false);
      expect(CriarCobrancaPixReqSchema.safeParse({ ...cobranca, provedor, meio: 'cartao_debito', terminalPointId: 'PAX-1' }).success, provedor).toBe(false);
      expect(CriarCobrancaPixReqSchema.safeParse({ ...cobranca, provedor, terminalPointId: 'PAX-1' }).success, provedor).toBe(false);
    }
    expect(CriarCobrancaPixReqSchema.safeParse({ ...cobranca, provedor: 'efi' }).success).toBe(false);
  });

  it('regras anteriores do Mercado Pago e da InfinitePay continuam iguais', () => {
    expect(CriarCobrancaPixReqSchema.safeParse(cobranca).success).toBe(true);
    expect(CriarCobrancaPixReqSchema.safeParse({ ...cobranca, meio: 'cartao_credito' }).success).toBe(false);
    expect(CriarCobrancaPixReqSchema.safeParse({ ...cobranca, provedor: 'mercadopago', meio: 'cartao_credito', terminalPointId: 'PAX-1' }).success).toBe(true);
    expect(CriarCobrancaPixReqSchema.safeParse({ ...cobranca, provedor: 'mercadopago', terminalPointId: 'PAX-1' }).success).toBe(false);
    expect(CriarCobrancaPixReqSchema.safeParse({ ...cobranca, provedor: 'infinitepay', terminalPointId: 'PAX-1' }).success).toBe(false);
    expect(CriarCobrancaPixReqSchema.safeParse({ ...cobranca, provedor: 'infinitepay', meio: 'cartao_credito' }).success).toBe(true);
  });
});

describe('PicPay: comprador (dados do lojista)', () => {
  const comprador = { nome: 'Loja do Lojista', email: 'lojista@exemplo.com.br', documento: '11144477735', tipoDocumento: 'CPF' as const };
  const base = { clientId: 'client-id-1', ambiente: 'sandbox' as const };

  it('valida dígitos verificadores de CPF e CNPJ e recusa sequências repetidas e tipo trocado', () => {
    expect(documentoValido('11144477735', 'CPF')).toBe(true);
    expect(documentoValido('11222333000181', 'CNPJ')).toBe(true);
    expect(documentoValido('11144477736')).toBe(false);
    expect(documentoValido('11222333000182')).toBe(false);
    expect(documentoValido('11111111111')).toBe(false);
    expect(documentoValido('11144477735', 'CNPJ')).toBe(false);
    expect(documentoValido('111.444.777-35')).toBe(false);
  });

  it('é opcional na conexão e, quando enviado, aceita só o formato documentado', () => {
    expect(ConectarPicPayReqSchema.parse(base)).toEqual(base);
    expect(ConectarPicPayReqSchema.parse({ ...base, comprador }).comprador).toEqual(comprador);
    expect(CompradorPicPaySchema.safeParse({ ...comprador, documento: '11144477736' }).success).toBe(false);
    expect(CompradorPicPaySchema.safeParse({ ...comprador, tipoDocumento: 'CNPJ' }).success).toBe(false);
    expect(CompradorPicPaySchema.safeParse({ ...comprador, email: 'x' }).success).toBe(false);
    expect(CompradorPicPaySchema.safeParse({ ...comprador, nome: ' ' }).success).toBe(false);
    expect(CompradorPicPaySchema.safeParse({ ...comprador, extra: 1 }).success).toBe(false);
  });
});
