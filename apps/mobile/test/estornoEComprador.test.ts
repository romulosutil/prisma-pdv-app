import type { ResultadoEstornoCobranca } from '@pdv/shared';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BackendHttp } from '../src/servicos/backendHttp';
import { mensagemDeErro } from '../src/servicos/backend';
import { enderecoWebhook, faltaCompradorPicPay, montarReqConexao } from '../src/util/conectoresPix';
import { agregarEstorno, estornoDoResultado, executarEstornos, mensagemDoEstorno, planejarEstornos } from '../src/util/estornoVenda';

vi.mock('@/tema', () => ({ cores: new Proxy({}, { get: (_alvo, nome) => String(nome) }) }));

const resposta = (status: number, body?: unknown) => new Response(body === undefined ? null : JSON.stringify(body), { status });
const ID = '11111111-1111-4111-8111-111111111111';
const ID2 = '22222222-2222-4222-8222-222222222222';
const agora = '2026-12-02T12:00:00.000Z';
const PICPAY = { clientId: 'cid-1', clientSecret: 'secret-123' };
const BASE = { compradorNome: 'Maria Souza', compradorEmail: 'maria@exemplo.com.br', compradorDocumento: '52998224725' };
const cobranca = { id: ID, vendaId: ID2, estado: 'estornada', valorCentavos: 700, valorPagoCentavos: 700, pix: null, expiraEm: null, pagaEm: agora, vinculadaEm: agora, alerta: null, criadaEm: agora, atualizadaEm: agora } as never;

afterEach(() => vi.unstubAllGlobals());

describe('comprador do PicPay no formulário', () => {
  it('monta o comprador com CPF ou CNPJ derivado do tamanho', () => {
    const cpf = montarReqConexao('picpay', { ...PICPAY, ...BASE, compradorDocumento: '529.982.247-25' }, 'producao', false);
    expect(cpf).toEqual({ req: { ...PICPAY, ambiente: 'producao', comprador: { nome: 'Maria Souza', email: 'maria@exemplo.com.br', documento: '52998224725', tipoDocumento: 'CPF' } } });
    const cnpj = montarReqConexao('picpay', { ...PICPAY, ...BASE, compradorDocumento: '11.222.333/0001-81' }, 'producao', false);
    expect(cnpj).toMatchObject({ req: { comprador: { documento: '11222333000181', tipoDocumento: 'CNPJ' } } });
  });

  it('recusa documento inválido, e-mail inválido e dados incompletos', () => {
    expect(montarReqConexao('picpay', { ...PICPAY, ...BASE, compradorDocumento: '11111111111' }, 'producao', false)).toHaveProperty('erro');
    expect(montarReqConexao('picpay', { ...PICPAY, ...BASE, compradorDocumento: '123' }, 'producao', false)).toHaveProperty('erro');
    expect(montarReqConexao('picpay', { ...PICPAY, ...BASE, compradorEmail: 'nao-e-email' }, 'producao', false)).toHaveProperty('erro');
    expect(montarReqConexao('picpay', { ...PICPAY, compradorNome: 'Maria' }, 'producao', true, true)).toHaveProperty('erro');
  });

  it('é obrigatório na primeira conexão e opcional ao reconectar só se o servidor já o guarda', () => {
    expect(montarReqConexao('picpay', PICPAY, 'producao', false)).toHaveProperty('erro');
    expect(montarReqConexao('picpay', PICPAY, 'producao', true, false)).toHaveProperty('erro');
    expect(montarReqConexao('picpay', PICPAY, 'producao', true, true)).toEqual({ req: { ...PICPAY, ambiente: 'producao' } });
    expect(montarReqConexao('asaas', { apiKey: '$aact_prod_abcdefgh' }, 'producao', false)).toHaveProperty('req');
  });

  it('avisa quando o PicPay está conectado sem comprador', () => {
    expect(faltaCompradorPicPay({ provedor: 'picpay', conectada: true } as never)).toBe(true);
    expect(faltaCompradorPicPay({ provedor: 'picpay', conectada: true, compradorConfigurado: true } as never)).toBe(false);
    expect(faltaCompradorPicPay({ provedor: 'picpay', conectada: false } as never)).toBe(false);
    expect(faltaCompradorPicPay({ provedor: 'asaas', conectada: true } as never)).toBe(false);
    expect(faltaCompradorPicPay(undefined)).toBe(false);
  });

  it('mostra o endereço completo do aviso quando existe, senão o caminho', () => {
    expect(enderecoWebhook({ webhook: { modo: 'manual', path: '/p', url: 'https://api.x/p', configurado: false } })).toEqual({ texto: 'https://api.x/p', completo: true });
    expect(enderecoWebhook({ webhook: { modo: 'manual', path: '/p', url: null, configurado: false } })).toEqual({ texto: '/p', completo: false });
    expect(enderecoWebhook({ webhook: { modo: 'nenhum', path: null, configurado: false } })).toBeNull();
  });

  it('mostra a mensagem do servidor quando o comprador não está configurado', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(resposta(409, { erro: 'picpay_comprador_nao_configurado', mensagem: 'Informe nome, e-mail e CPF/CNPJ do lojista na conexão do PicPay para gerar cobranças.' })));
    const erro = await new BackendHttp('https://api.example', () => 't')
      .criarCobrancaIntegrada({ vendaId: ID, pagamentoId: ID2, valorCentavos: 700, provedor: 'picpay', meio: 'pix' }).catch((e) => e);
    expect(mensagemDeErro(erro)).toContain('CPF/CNPJ do lojista');
  });
});

describe('estorno pelo dono', () => {
  it('chama POST /estornar com o corpo vazio (total) ou o valor', async () => {
    const buscar = vi.fn().mockImplementation(async () => resposta(200, { status: 'concluido', estornoId: 'e1', cobranca }));
    vi.stubGlobal('fetch', buscar);
    const http = new BackendHttp('https://api.example', () => 't');
    expect((await http.estornarCobranca(ID)).status).toBe('concluido');
    expect(buscar.mock.calls[0]![0]).toBe(`https://api.example/pagamentos/cobrancas/${ID}/estornar`);
    expect(buscar.mock.calls[0]![1].method).toBe('POST');
    expect(JSON.parse(buscar.mock.calls[0]![1].body)).toEqual({});
    await http.estornarCobranca(ID, { valorCentavos: 300 });
    expect(JSON.parse(buscar.mock.calls[1]![1].body)).toEqual({ valorCentavos: 300 });
    expect(() => http.estornarCobranca('nao-uuid')).toThrow();
    expect(() => http.estornarCobranca(ID, { valorCentavos: -1 })).toThrow();
  });

  it('traz a mensagem do servidor nos conflitos de estorno', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(resposta(409, { erro: 'estorno_indisponivel_infinitepay', mensagem: 'A InfinitePay não tem API de estorno. Faça o estorno no aplicativo da InfinitePay.' })));
    const erro = await new BackendHttp('https://api.example', () => 't').estornarCobranca(ID).catch((e) => e);
    expect(mensagemDeErro(erro)).toContain('aplicativo da InfinitePay');
  });

  it('planeja o estorno por pagamento: API para Pix integrado, manual para o resto, nada para dinheiro', () => {
    const acoes = planejarEstornos([
      { id: 'a', meio: 'pix', provedor: 'picpay', valorCentavos: 500, confirmacao: 'integrado' },
      { id: 'b', meio: 'pix', provedor: 'infinitepay', valorCentavos: 300, confirmacao: 'integrado' },
      { id: 'c', meio: 'dinheiro', provedor: null, valorCentavos: 200 },
      { id: 'd', meio: 'cartao_debito', provedor: 'mercadopago', valorCentavos: 100, confirmacao: 'aparelho' },
      { id: 'e', meio: 'pix', provedor: null, valorCentavos: 100, confirmacao: 'manual' },
      { id: 'f', meio: 'pix', provedor: 'asaas', valorCentavos: 100, confirmacao: 'manual' },
    ]);
    expect(acoes.map((a) => [a.pagamentoId, a.tipo])).toEqual([['a', 'api'], ['b', 'manual'], ['d', 'manual'], ['e', 'manual'], ['f', 'manual']]);
    expect(acoes[0]!.provedorNome).toBe('PicPay');
  });

  it('mapeia o status do provedor para cancelamento.estorno', () => {
    expect(estornoDoResultado('concluido')).toBe('concluido');
    expect(estornoDoResultado('parcial')).toBe('solicitado');
    expect(estornoDoResultado('pendente')).toBe('solicitado');
    expect(estornoDoResultado('recusado')).toBe('recusado');
    expect(agregarEstorno([], true)).toBe('manual');
    expect(agregarEstorno([], false)).toBe('nao_realizado');
    expect(agregarEstorno(['concluido'], false)).toBe('concluido');
    expect(agregarEstorno(['concluido'], true)).toBe('manual');
    expect(agregarEstorno(['concluido', 'solicitado'], false)).toBe('solicitado');
    expect(agregarEstorno(['concluido', 'recusado'], false)).toBe('recusado');
    expect(mensagemDoEstorno('manual')).toContain('Estorne no app do provedor');
  });

  it('executa só os estornos por API e não cancela quando nenhum foi aceito', async () => {
    const acoes = planejarEstornos([
      { id: 'a', meio: 'pix', provedor: 'asaas', valorCentavos: 500, confirmacao: 'integrado' },
      { id: 'b', meio: 'pix', provedor: 'infinitepay', valorCentavos: 300, confirmacao: 'integrado' },
    ]);
    const ok = vi.fn().mockResolvedValue({ status: 'pendente', cobranca } as ResultadoEstornoCobranca);
    const r = await executarEstornos(acoes, ok);
    expect(ok).toHaveBeenCalledTimes(1);
    expect(ok).toHaveBeenCalledWith('a');
    expect(r).toMatchObject({ estorno: 'solicitado', abortar: false });
    const falha = await executarEstornos(acoes, vi.fn().mockRejectedValue(new Error('rede')));
    expect(falha).toMatchObject({ abortar: true, estorno: 'recusado' });
    const recusado = await executarEstornos(acoes, vi.fn().mockResolvedValue({ status: 'recusado', cobranca }));
    expect(recusado).toMatchObject({ abortar: false, estorno: 'recusado' });
    const soManual = await executarEstornos(acoes.filter((a) => a.tipo === 'manual'), ok);
    expect(soManual).toMatchObject({ estorno: 'manual', abortar: false });
  });
});
