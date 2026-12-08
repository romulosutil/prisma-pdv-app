import { afterEach, describe, expect, it, vi } from 'vitest';
import { BackendHttp } from '../src/servicos/backendHttp';
import { SimuladorProvedores } from '../src/servicos/provedoresPagamento';
import { ehProvedorPix, rotuloDaParcela } from '../src/telas/pagar/rotulos';
import { atalhosDePixAutomatico, provedorDoPixAutomatico, provedorPixDaRota } from '../src/telas/pagar/selecaoProvedorPix';
import { CONECTORES_PIX, montarReqConexao, rotuloWebhook, situacaoDoConector } from '../src/util/conectoresPix';
import { PROVEDORES } from '../src/util/provedores';

vi.mock('@/tema', () => ({ cores: new Proxy({}, { get: (_alvo, nome) => String(nome) }) }));

const resposta = (status: number, body?: unknown) => new Response(body === undefined ? null : JSON.stringify(body), { status });
const agora = '2026-12-02T12:00:00.000Z';
const conexao = (provedor: string, extra: object = {}) => ({
  provedor,
  conectada: true,
  ambiente: 'producao',
  contaRotulo: 'Loja ••1234',
  webhook: { modo: 'manual', path: `/webhooks/${provedor}/abc`, configurado: false },
  credencialRecusadaDesde: null,
  capacidades: { cancelar: true, estornar: false },
  conectadaEm: agora,
  atualizadaEm: agora,
  ...extra,
});
const info = (id: string) => PROVEDORES.find((p) => p.id === id)!;
const TITULAR = { compradorNome: ' Maria Souza ', compradorEmail: 'maria@exemplo.com.br', compradorDocumento: '529.982.247-25' };
const COMPRADOR = { nome: 'Maria Souza', email: 'maria@exemplo.com.br', documento: '52998224725', tipoDocumento: 'CPF' };
const CHAVE_ASAAS = '$aact_hmlg_000000segredo';

afterEach(() => vi.unstubAllGlobals());

describe('cliente HTTP dos conectores Pix', () => {
  it('lista as conexões', async () => {
    const buscar = vi.fn().mockResolvedValue(resposta(200, [conexao('picpay')]));
    vi.stubGlobal('fetch', buscar);
    const lista = await new BackendHttp('https://api.example', () => 't').listarConexoesPix();
    expect(lista[0]!.provedor).toBe('picpay');
    expect(buscar.mock.calls[0]![0]).toBe('https://api.example/pagamentos/conexoes');
    expect(buscar.mock.calls[0]![1].method).toBe('GET');
  });

  it('conecta enviando a credencial só no corpo do PUT e sem devolvê-la', async () => {
    const buscar = vi.fn().mockResolvedValue(resposta(200, conexao('asaas')));
    vi.stubGlobal('fetch', buscar);
    const res = await new BackendHttp('https://api.example', () => 't').conectarProvedorPix('asaas', { apiKey: CHAVE_ASAAS });
    const [url, req] = buscar.mock.calls[0]!;
    expect(url).toBe('https://api.example/pagamentos/conexoes/asaas');
    expect(req.method).toBe('PUT');
    expect(JSON.parse(req.body)).toEqual({ apiKey: CHAVE_ASAAS });
    expect(url).not.toContain('segredo');
    expect(JSON.stringify(res)).not.toContain('segredo');
  });

  it('valida o corpo pelo schema do provedor antes de enviar', async () => {
    const buscar = vi.fn();
    vi.stubGlobal('fetch', buscar);
    const backend = new BackendHttp('https://api.example', () => 't');
    await expect(backend.conectarProvedorPix('asaas', { apiKey: 'chave-errada-123' })).rejects.toThrow();
    await expect(backend.conectarProvedorPix('pagbank', { token: 'tok-12345678', ambiente: 'producao', extra: 1 } as never)).rejects.toThrow();
    expect(buscar).not.toHaveBeenCalled();
  });

  it('desconecta com DELETE e aceita 204', async () => {
    const buscar = vi.fn().mockResolvedValue(resposta(204));
    vi.stubGlobal('fetch', buscar);
    await expect(new BackendHttp('https://api.example', () => 't').desconectarProvedorPix('pagbank')).resolves.toBeUndefined();
    expect(buscar.mock.calls[0]![0]).toBe('https://api.example/pagamentos/conexoes/pagbank');
    expect(buscar.mock.calls[0]![1].method).toBe('DELETE');
  });

  it('cria a cobrança Pix pelo conector', async () => {
    const buscar = vi.fn().mockResolvedValue(resposta(500, { erro: 'x' }));
    vi.stubGlobal('fetch', buscar);
    const id = '123e4567-e89b-42d3-a456-426614174000';
    await new BackendHttp('https://api.example', () => 't')
      .criarCobrancaIntegrada({ vendaId: id, pagamentoId: id, valorCentavos: 1500, provedor: 'picpay', meio: 'pix' })
      .catch(() => undefined);
    expect(JSON.parse(buscar.mock.calls[0]![1].body)).toMatchObject({ provedor: 'picpay', meio: 'pix', valorCentavos: 1500 });
  });
});

describe('formulário de conexão', () => {
  it('monta o corpo de cada provedor com o ambiente só onde existe', () => {
    expect(montarReqConexao('asaas', { apiKey: ' $aact_prod_abcdefgh ' }, 'sandbox', false)).toEqual({ req: { apiKey: '$aact_prod_abcdefgh' } });
    expect(montarReqConexao('pagbank', { token: 'abcdefgh1234' }, 'sandbox', false)).toEqual({ req: { token: 'abcdefgh1234', ambiente: 'sandbox' } });
    expect(montarReqConexao('picpay', { clientId: 'cid-1', clientSecret: 'secret-123', ...TITULAR }, 'producao', false)).toEqual({
      req: { clientId: 'cid-1', clientSecret: 'secret-123', ambiente: 'producao', comprador: COMPRADOR },
    });
  });

  it('exige credencial, mas deixa o secret do PicPay em branco ao reconectar', () => {
    expect(montarReqConexao('asaas', {}, 'producao', false)).toHaveProperty('erro');
    expect(montarReqConexao('asaas', { apiKey: 'invalida-123' }, 'producao', false)).toHaveProperty('erro');
    expect(montarReqConexao('picpay', { clientId: 'cid-1' }, 'producao', false)).toHaveProperty('erro');
    expect(montarReqConexao('picpay', { clientId: 'cid-1' }, 'sandbox', true, true)).toEqual({ req: { clientId: 'cid-1', ambiente: 'sandbox' } });
  });

  it('a mensagem de erro não repete a credencial digitada', () => {
    const r = montarReqConexao('asaas', { apiKey: 'segredo-curto' }, 'producao', false);
    expect(JSON.stringify(r)).not.toContain('segredo-curto');
  });

  it('descreve webhook e situação', () => {
    expect(rotuloWebhook({ webhook: { modo: 'manual', path: '/x', configurado: false } })).toMatch(/registrar/);
    expect(rotuloWebhook({ webhook: { modo: 'automatico', path: null, configurado: true } })).toMatch(/ativo/);
    expect(rotuloWebhook({ webhook: { modo: 'nenhum', path: null, configurado: false } })).toMatch(/consulta/);
    expect(situacaoDoConector(undefined)).toBe('desconectado');
    expect(situacaoDoConector(conexao('asaas') as never)).toBe('conectado');
    expect(situacaoDoConector(conexao('asaas', { credencialRecusadaDesde: agora }) as never)).toBe('reconectar');
    expect(CONECTORES_PIX.map((c) => c.provedor)).toEqual(['asaas', 'picpay', 'pagbank']);
  });
});

describe('Pix automático por provedor conectado', () => {
  it('só oferece Mercado Pago e conectores, e só em homologação', () => {
    for (const id of ['mercadopago', 'asaas', 'picpay', 'pagbank']) {
      expect(provedorDoPixAutomatico(info(id), true, 'homologacao')).toBe(info(id));
      expect(provedorDoPixAutomatico(info(id), true, 'producao')).toBeNull();
      expect(provedorDoPixAutomatico(info(id), true, undefined)).toBeNull();
      expect(provedorDoPixAutomatico(info(id), false, 'homologacao')).toBeNull();
    }
    expect(provedorDoPixAutomatico(info('infinitepay'), true, 'homologacao')).toBeNull();
    expect(provedorDoPixAutomatico(undefined, true, 'homologacao')).toBeNull();
  });

  it('esconde atalhos de conector fora de homologação sem mexer nos integrados', () => {
    const todos = PROVEDORES.filter((p) => ['infinitepay', 'asaas'].includes(p.id));
    expect(atalhosDePixAutomatico(todos, 'producao').map((p) => p.id)).toEqual(['infinitepay']);
    expect(atalhosDePixAutomatico(todos, 'homologacao').map((p) => p.id)).toEqual(['infinitepay', 'asaas']);
  });

  it('a rota do Pix automático aplica plano, conexão, ambiente e nunca cai no simulador em release conectado', () => {
    const conectados = PROVEDORES.filter((p) => ['mercadopago', 'asaas'].includes(p.id));
    const base = { comProvedor: true, conectados, ambiente: 'producao', servidor: true };
    expect(provedorPixDaRota('mercadopago', base)).toBe('mercadopago');
    expect(provedorPixDaRota('asaas', base)).toBeNull();
    expect(provedorPixDaRota('asaas', { ...base, ambiente: 'homologacao' })).toBe('asaas');
    expect(provedorPixDaRota('picpay', { ...base, ambiente: 'homologacao' })).toBeNull();
    expect(provedorPixDaRota('mercadopago', { ...base, comProvedor: false })).toBeNull();
    expect(provedorPixDaRota('stone', base)).toBeNull();
    expect(provedorPixDaRota(undefined, base)).toBeNull();
    for (const ambiente of ['producao', 'homologacao']) expect(provedorPixDaRota('mercadopago', { ...base, ambiente, servidor: false })).toBeNull();
    for (const ambiente of ['demo', undefined]) expect(provedorPixDaRota('mercadopago', { ...base, ambiente, servidor: false })).toBe('mercadopago');
  });

  it('reconhece e rotula os provedores novos', () => {
    expect(ehProvedorPix('pagbank')).toBe(true);
    expect(ehProvedorPix('stone')).toBe(false);
    expect(rotuloDaParcela({ meio: 'pix', provedor: 'picpay' })).toBe('Pix · PicPay');
  });

  it('o simulador do modo demo aceita os provedores novos', () => {
    const cobranca = new SimuladorProvedores().criarCobrancaPix({ provedor: 'asaas', valorCentavos: 1000, nomeRecebedor: 'Loja' });
    expect(cobranca.provedor).toBe('asaas');
    expect(cobranca.copiaECola).toContain('br.gov.bcb.pix');
  });
});
