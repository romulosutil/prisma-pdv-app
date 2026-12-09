import { expect, it, vi, afterEach } from 'vitest';
import { createRequire } from 'node:module';
import { resolverAmbiente, verificarVariaveisPublicas } from '../config/ambiente';
import { Dados } from '@/dados/dados';
import { ArmazenamentoMemoria } from './ambiente';
import { gerarId } from '@pdv/shared';

const base = { desenvolvimento: false, ferramentasTeste: false };
const require = createRequire(import.meta.url);
const configurarExpo = require('../app.config.js');
const { expo } = require('../app.json');
const { build } = require('../eas.json');
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

it('exige escolha explícita em release e URL nos perfis conectados', () => {
  expect(() => resolverAmbiente(base)).toThrow('EXPO_PUBLIC_AMBIENTE');
  expect(() => resolverAmbiente({ ...base, desenvolvimento: true })).toThrow('EXPO_PUBLIC_AMBIENTE');
  for (const ambiente of ['homologacao', 'producao']) {
    for (const urlApi of [undefined, '', 'http://api.example.com', 'https://u:s@api.example.com', 'https://api.example.com/?token=segredo']) {
      expect(() => resolverAmbiente({ ...base, ambiente, urlApi })).toThrow();
    }
    expect(resolverAmbiente({ ...base, ambiente, urlApi: 'https://api.example.com/' })).toMatchObject({ modo: 'http', urlApi: 'https://api.example.com' });
  }
});

it('isola demo e impede ferramentas em produção', () => {
  expect(resolverAmbiente({ ...base, ambiente: 'demo' }).modo).toBe('demo');
  expect(() => resolverAmbiente({ ...base, ambiente: 'demo', urlApi: 'https://api.example.com' })).toThrow();
  for (const ambiente of ['homologacao', 'producao']) expect(() => resolverAmbiente({ ...base, ambiente, urlApi: 'https://api.example.com', ferramentasTeste: true })).toThrow();
});

it('usa o pacote da Play apenas no ensaio local contra a API de homologação', () => {
  const api = build.homologacao.env.EXPO_PUBLIC_API_URL;
  vi.stubEnv('EXPO_PUBLIC_AMBIENTE', 'homologacao');
  vi.stubEnv('EXPO_PUBLIC_API_URL', api);
  vi.stubEnv('EXPO_PUBLIC_FERRAMENTAS_TESTE', '0');
  vi.stubEnv('EAS_BUILD_PROFILE', undefined);
  vi.stubEnv('PDV_PLAY_BILLING_HOMOLOGACAO', undefined);
  expect(configurarExpo({ config: expo }).android.package).toBe('br.com.pdv.mobile.homologacao');

  vi.stubEnv('PDV_PLAY_BILLING_HOMOLOGACAO', '1');
  expect(configurarExpo({ config: expo })).toMatchObject({
    name: 'PDV Homologação Play',
    android: { package: expo.android.package },
    scheme: 'pdv-homologacao',
    extra: { ambiente: 'homologacao', apiUrl: api },
  });

  vi.stubEnv('EAS_BUILD_PROFILE', 'producao');
  expect(() => configurarExpo({ config: expo })).toThrow('teste local do Play Billing');
  vi.stubEnv('EAS_BUILD_PROFILE', undefined);
  vi.stubEnv('EXPO_PUBLIC_API_URL', build.producao.env.EXPO_PUBLIC_API_URL);
  expect(() => configurarExpo({ config: expo })).toThrow('API de homologação');
  vi.stubEnv('EXPO_PUBLIC_AMBIENTE', 'producao');
  expect(() => configurarExpo({ config: expo })).toThrow('API de homologação');
});

it('aceita somente as três variáveis públicas permitidas', () => {
  expect(() => verificarVariaveisPublicas({})).not.toThrow();
  expect(() => verificarVariaveisPublicas({
    EXPO_PUBLIC_AMBIENTE: 'homologacao',
    EXPO_PUBLIC_API_URL: 'https://api.example.com',
    EXPO_PUBLIC_FERRAMENTAS_TESTE: '0',
  })).not.toThrow();
});

it('aceita a raiz do projeto que o Expo CLI define no Metro do build de release', () => {
  expect(() => verificarVariaveisPublicas({
    EXPO_PUBLIC_AMBIENTE: 'homologacao',
    EXPO_PUBLIC_API_URL: 'https://api.example.com',
    EXPO_PUBLIC_PROJECT_ROOT: 'C:\\p\\apps\\mobile',
  })).not.toThrow();
  expect(() => verificarVariaveisPublicas({ EXPO_PUBLIC_PROJECT_ROOT: 'x', EXPO_PUBLIC_OUTRA: 'y' })).toThrow('EXPO_PUBLIC_OUTRA');
});

it('falha com o nome, sem o valor, quando há EXPO_PUBLIC_* extra definida', () => {
  const valorSecreto = 'sk_live_segredo_nao_pode_vazar';
  let erro: Error | undefined;
  try {
    verificarVariaveisPublicas({ EXPO_PUBLIC_AMBIENTE: 'demo', EXPO_PUBLIC_CHAVE_SECRETA: valorSecreto });
  } catch (e) {
    erro = e as Error;
  }
  expect(erro).toBeInstanceOf(Error);
  expect(erro?.message).toContain('EXPO_PUBLIC_CHAVE_SECRETA');
  expect(erro?.message).toContain('Variáveis públicas não permitidas');
  expect(erro?.message).not.toContain(valorSecreto);
  expect(erro?.message).not.toContain('EXPO_PUBLIC_AMBIENTE');
});

it('ignora EXPO_PUBLIC_* extra com valor undefined e variáveis sem o prefixo', () => {
  expect(() => verificarVariaveisPublicas({ EXPO_PUBLIC_EXTRA: undefined, OUTRO_SEGREDO: 'x', API_KEY: 'y' })).not.toThrow();
  expect(() => verificarVariaveisPublicas({ PUBLIC_EXTRA: 'x', EXPO_PRIVADO: 'y' })).not.toThrow();
});

it('falha de rede no cadastro conectado preserva HTTP e não cria conta ou semente demo', async () => {
  const cfg = resolverAmbiente({ ...base, ambiente: 'homologacao', urlApi: 'https://api.example.com' });
  const dados = new Dados(new ArmazenamentoMemoria(), gerarId, cfg.urlApi);
  await dados.iniciar();
  vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('offline'));
  await expect(dados.criarConta({ email: 'teste@example.com', documento: '12345678901', nomeResponsavel: 'Teste', nomeLoja: 'Homologação', tipoLoja: 'Mercado' })).rejects.toMatchObject({ codigo: 'rede' });
  expect(dados.backend.modo).toBe('http');
  expect(dados.conta.obter().identidade).toBeNull();
  expect(dados.produtos.listar()).toHaveLength(0);
  expect(dados.vendas.listar()).toHaveLength(0);
});
