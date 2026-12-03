import { afterEach, describe, expect, it, vi } from 'vitest';
import { criarUpcItemDb } from '../src/fontes/upcItemDb';

const EAN = '7702018325696';
const sinal = () => AbortSignal.timeout(1000);
const resposta = (corpo: unknown, status = 200) => new Response(JSON.stringify(corpo), { status });
const comoFetch = (f: unknown) => f as typeof fetch;

const GILLETTE = {
  code: 'OK',
  total: 1,
  items: [
    {
      ean: EAN,
      title: 'Gillette  Prestobarba 3 Fifa World Cup Brazil Special Edition Razorfree Shipping',
      brand: 'Gillette',
      size: '',
      category: 'Health & Beauty > Personal Care > Shaving & Grooming',
      images: ['https://i5.walmartimages.com/x.jpg'],
    },
  ],
};

describe('fonte UPCitemdb', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('achou: mapeia título, marca e categoria, sem imagem, no plano gratuito', async () => {
    const buscar = vi.fn(async (_url: string, _init: RequestInit) => resposta(GILLETTE));
    const dados = await criarUpcItemDb({ buscar: comoFetch(buscar), chave: () => undefined }).consultar(EAN, sinal());
    expect(dados).toEqual({
      nome: 'Gillette Prestobarba 3 Fifa World Cup Brazil Special Edition Razorfree Shipping',
      marca: 'Gillette',
      conteudo: null,
      imagemUrl: null,
      categoriaFonte: 'Health & Beauty > Personal Care > Shaving & Grooming',
    });
    const [url, init] = buscar.mock.calls[0]!;
    expect(url).toBe(`https://api.upcitemdb.com/prod/trial/lookup?upc=${EAN}`);
    const h = init.headers as Record<string, string>;
    expect(h.Accept).toBe('application/json');
    expect(h['User-Agent']).toBeTruthy();
    expect(h.user_key).toBeUndefined();
  });

  it('com PDV_UPCITEMDB_KEY usa o plano pago e os cabeçalhos da chave', async () => {
    vi.stubEnv('PDV_UPCITEMDB_KEY', 'segredo-de-teste');
    const buscar = vi.fn(async (_url: string, _init: RequestInit) => resposta(GILLETTE));
    await criarUpcItemDb({ buscar: comoFetch(buscar) }).consultar(EAN, sinal());
    const [url, init] = buscar.mock.calls[0]!;
    expect(url).toBe(`https://api.upcitemdb.com/prod/v1/lookup?upc=${EAN}`);
    expect(init.headers).toMatchObject({ user_key: 'segredo-de-teste', key_type: '3scale' });
  });

  it('lista vazia e 404 são "não achei"', async () => {
    const vazio = criarUpcItemDb({ buscar: comoFetch(async () => resposta({ code: 'OK', total: 0, items: [] })) });
    expect(await vazio.consultar(EAN, sinal())).toBeNull();
    const nao = criarUpcItemDb({ buscar: comoFetch(async () => resposta({ code: 'NOT_FOUND' }, 404)) });
    expect(await nao.consultar(EAN, sinal())).toBeNull();
  });

  it('HTTP inesperado lança (sem cache negativo)', async () => {
    const fonte = criarUpcItemDb({ buscar: comoFetch(async () => resposta({}, 500)) });
    await expect(fonte.consultar(EAN, sinal())).rejects.toThrow('HTTP 500');
  });

  it('TOO_FAST lança e pausa por 60 s, depois volta a consultar', async () => {
    let agora = new Date('2026-12-02T12:00:00Z');
    const buscar = vi.fn(async () => resposta({ code: 'TOO_FAST', message: 'rajada' }, 429));
    const fonte = criarUpcItemDb({ buscar: comoFetch(buscar), agora: () => agora });
    await expect(fonte.consultar(EAN, sinal())).rejects.toThrow('429');
    expect(buscar).toHaveBeenCalledTimes(1);

    agora = new Date(agora.getTime() + 30_000);
    await expect(fonte.consultar(EAN, sinal())).rejects.toThrow('indisponível');
    expect(buscar).toHaveBeenCalledTimes(1);

    agora = new Date(agora.getTime() + 31_000);
    await expect(fonte.consultar(EAN, sinal())).rejects.toThrow('429');
    expect(buscar).toHaveBeenCalledTimes(2);
  });

  it('EXCEED_LIMIT abre o disjuntor até a próxima meia-noite UTC', async () => {
    let agora = new Date('2026-12-02T20:00:00Z');
    const buscar = vi.fn(async () => resposta({ code: 'EXCEED_LIMIT', message: 'cota' }, 429));
    const fonte = criarUpcItemDb({ buscar: comoFetch(buscar), agora: () => agora });
    await expect(fonte.consultar(EAN, sinal())).rejects.toThrow('cota diária esgotada');
    expect(buscar).toHaveBeenCalledTimes(1);

    agora = new Date('2026-12-02T23:59:59Z');
    await expect(fonte.consultar(EAN, sinal())).rejects.toThrow('cota diária esgotada');
    expect(buscar).toHaveBeenCalledTimes(1);

    agora = new Date('2026-12-03T00:00:00Z');
    await expect(fonte.consultar(EAN, sinal())).rejects.toThrow('429');
    expect(buscar).toHaveBeenCalledTimes(2);
  });
});
