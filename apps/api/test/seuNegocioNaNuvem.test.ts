import { describe, expect, it, vi } from 'vitest';
import { criarSeuNegocioNaNuvem, extrairConteudo, formatarDescricaoFiscal } from '../src/fontes/seuNegocioNaNuvem';

const EAN = '7897534800229';
const sinal = () => AbortSignal.timeout(1000);
const resposta = (corpo: unknown, status = 200) => new Response(JSON.stringify(corpo), { status });
const comoFetch = (f: unknown) => f as typeof fetch;

const ACHOU = {
  status: 200,
  message: 'Tributação encontrada com sucesso',
  data: { descricao: 'ALCOOL EM GEL CRISTAL 500G', referencia: null, medida: null, codigo_barras: EAN, ncm: null, cest: null },
};

describe('formatarDescricaoFiscal', () => {
  it('inicial maiúscula, preposições curtas em minúsculas e unidade colada em minúsculas', () => {
    expect(formatarDescricaoFiscal('ALCOOL EM GEL CRISTAL 500G')).toBe('Alcool em Gel Cristal 500g');
    expect(formatarDescricaoFiscal('  SABAO  EM PO OMO 1,5KG ')).toBe('Sabao em Po Omo 1,5kg');
    expect(formatarDescricaoFiscal('REFRIGERANTE COLA 2L')).toBe('Refrigerante Cola 2l');
    expect(formatarDescricaoFiscal('DE LEITE')).toBe('De Leite');
  });
});

describe('extrairConteudo', () => {
  it('lê a medida do fim do nome', () => {
    expect(extrairConteudo('ALCOOL EM GEL CRISTAL 500G')).toBe('500 g');
    expect(extrairConteudo('SUCO 1,5 L')).toBe('1,5 L');
    expect(extrairConteudo('AGUA 500ML')).toBe('500 ml');
    expect(extrairConteudo('ARROZ 5KG')).toBe('5 kg');
    expect(extrairConteudo('PRODUTO SEM MEDIDA')).toBeNull();
    expect(extrairConteudo('PRODUTO 500G EMBALAGEM')).toBeNull();
  });
});

describe('fonte Seu Negócio na Nuvem', () => {
  it('achou: nome legível, conteúdo, sem marca/imagem/categoria, com os cabeçalhos certos', async () => {
    const buscar = vi.fn(async (_url: string, _init: RequestInit) => resposta(ACHOU));
    const dados = await criarSeuNegocioNaNuvem(comoFetch(buscar)).consultar(EAN, sinal());
    expect(dados).toEqual({ nome: 'Alcool em Gel Cristal 500g', marca: null, conteudo: '500 g', imagemUrl: null, categoriaFonte: null });
    const [url, init] = buscar.mock.calls[0]!;
    expect(url).toBe(`https://api-produtos.seunegocionanuvem.com.br/api/tributacao/${EAN}`);
    expect(init.headers).toMatchObject({ Accept: 'application/json' });
    expect((init.headers as Record<string, string>)['User-Agent']).toBeTruthy();
  });

  it('descrição vazia (só NCM) e 404 são "não achei"', async () => {
    const semNome = criarSeuNegocioNaNuvem(comoFetch(async () => resposta({ status: 200, data: { descricao: '', ncm: '34022000' } })));
    expect(await semNome.consultar(EAN, sinal())).toBeNull();
    const nao = criarSeuNegocioNaNuvem(comoFetch(async () => resposta({ status: 404, error: 'Produto não encontrado na base de dados', codigo_barras: EAN }, 404)));
    expect(await nao.consultar(EAN, sinal())).toBeNull();
  });

  it('outro status, JSON inválido e erro de rede lançam (sem cache negativo)', async () => {
    await expect(criarSeuNegocioNaNuvem(comoFetch(async () => resposta({}, 500))).consultar(EAN, sinal())).rejects.toThrow('HTTP 500');
    await expect(criarSeuNegocioNaNuvem(comoFetch(async () => new Response('<html>', { status: 200 }))).consultar(EAN, sinal())).rejects.toThrow();
    await expect(
      criarSeuNegocioNaNuvem(
        comoFetch(async () => {
          throw new TypeError('fetch failed');
        }),
      ).consultar(EAN, sinal()),
    ).rejects.toThrow('fetch failed');
  });
});
