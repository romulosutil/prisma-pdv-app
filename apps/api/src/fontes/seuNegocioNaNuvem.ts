import type { DadosEan, FonteEan, ResultadoFonte } from './fonte';
import { userAgentDasFontes } from './fonte';

type Buscar = typeof fetch;

const URL_BASE = 'https://api-produtos.seunegocionanuvem.com.br/api/tributacao';

/** Palavras curtas que ficam em minúsculas no meio do nome ("Alcool em Gel"). */
const PALAVRAS_MINUSCULAS = new Set(['de', 'da', 'do', 'das', 'dos', 'e', 'em', 'com', 'sem', 'para', 'p/', 'c/', 'a', 'o', 'no', 'na', 'por']);
/** Número colado à unidade ("500G", "1,5L"): a unidade vai em minúsculas ("500g", "1,5l"). */
const MEDIDA_COLADA = /^(\d+(?:[.,]\d+)?)(kg|g|mg|ml|l|un|cm|mm|m)$/i;
/** Medida no fim do nome ("... 500G", "... 1,5 L"). */
const MEDIDA_NO_FIM = /(\d+(?:[.,]\d+)?)\s*(kg|g|mg|ml|l|un)\s*$/i;

/**
 * A descrição fiscal vem em MAIÚSCULAS e sem acento ("ALCOOL EM GEL CRISTAL 500G"). Devolve uma forma de
 * exibição legível ("Alcool em Gel Cristal 500g"): inicial maiúscula em cada palavra, artigos e preposições
 * curtos em minúsculas e unidades coladas a número em minúsculas. Não tenta acentuar.
 */
export function formatarDescricaoFiscal(descricao: string): string {
  return descricao
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .map((palavra, i) => {
      const p = palavra.toLowerCase();
      if (MEDIDA_COLADA.test(p)) return p;
      if (i > 0 && PALAVRAS_MINUSCULAS.has(p)) return p;
      return p.charAt(0).toUpperCase() + p.slice(1);
    })
    .join(' ');
}

/** Medida do fim do nome ("ALCOOL EM GEL CRISTAL 500G" → "500 g"), ou `null`. */
export function extrairConteudo(descricao: string): string | null {
  const m = MEDIDA_NO_FIM.exec(descricao);
  if (!m) return null;
  const unidade = m[2]!.toLowerCase();
  return `${m[1]} ${unidade === 'l' ? 'L' : unidade}`;
}

function texto(valor: unknown): string | null {
  if (typeof valor !== 'string') return null;
  const limpo = valor.replace(/\s+/g, ' ').trim();
  return limpo === '' ? null : limpo;
}

/**
 * API brasileira gratuita "Seu Negócio na Nuvem" (consulta de tributação por EAN, sem chave): cobre itens
 * 789 regionais que as Open Facts e a UPCitemdb não conhecem. Só entrega a descrição fiscal, sem marca,
 * imagem nem categoria. 404 e descrição vazia são "não achei"; qualquer outra falha lança (sem cache negativo).
 */
export function criarSeuNegocioNaNuvem(buscar: Buscar = fetch): FonteEan {
  return {
    id: 'seu_negocio_na_nuvem',
    async consultar(ean, sinal): Promise<ResultadoFonte> {
      const res = await buscar(`${URL_BASE}/${encodeURIComponent(ean)}`, {
        signal: sinal,
        headers: { 'User-Agent': userAgentDasFontes(), Accept: 'application/json' },
      });
      if (res.status === 404) return null;
      if (res.status !== 200) throw new Error(`Seu Negócio na Nuvem respondeu HTTP ${res.status}`);

      const corpo = (await res.json()) as { data?: { descricao?: unknown } | null } | null;
      const descricao = texto(corpo?.data?.descricao);
      // Sem nome, o serviço não tem o que sugerir (às vezes só há o NCM).
      if (!descricao) return null;

      const dados: DadosEan = {
        nome: formatarDescricaoFiscal(descricao),
        marca: null,
        conteudo: extrairConteudo(descricao),
        imagemUrl: null,
        categoriaFonte: null,
      };
      return dados;
    },
  };
}
