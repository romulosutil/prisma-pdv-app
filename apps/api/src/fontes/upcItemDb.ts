import type { DadosEan, FonteEan, ResultadoFonte } from './fonte';
import { userAgentDasFontes } from './fonte';

type Buscar = typeof fetch;

const URL_GRATUITA = 'https://api.upcitemdb.com/prod/trial/lookup';
const URL_PAGA = 'https://api.upcitemdb.com/prod/v1/lookup';
/** Depois de "rápido demais" (rajada), a fonte descansa este tempo. */
const PAUSA_TOO_FAST_MS = 60_000;

export interface OpcoesUpcItemDb {
  buscar?: Buscar;
  /** Relógio injetável: o disjuntor depende dele (meia-noite UTC e pausa de 60 s). */
  agora?: () => Date;
  /** Chave do plano pago; por padrão, lê `PDV_UPCITEMDB_KEY` a cada consulta. Sem chave, usa o plano gratuito (~100/dia por IP). */
  chave?: () => string | undefined;
}

function texto(valor: unknown): string | null {
  if (typeof valor !== 'string') return null;
  const limpo = valor.replace(/\s+/g, ' ').trim();
  return limpo === '' ? null : limpo;
}

/** Próxima meia-noite UTC depois de `t` (ms), quando a cota diária do UPCitemdb zera. */
function proximaMeiaNoiteUtc(t: number): number {
  const d = new Date(t);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1);
}

/** Lê o `code` do corpo de erro sem nunca lançar. */
async function codigoDoErro(res: Response): Promise<string | null> {
  try {
    const corpo = (await res.json()) as { code?: unknown } | null;
    return texto(corpo?.code);
  } catch {
    return null;
  }
}

/**
 * UPCitemdb: base mundial de códigos de barras (UPC/EAN), leitura por `lookup`. Sem chave, usa o plano
 * gratuito (limite pequeno por IP e por rajada), por isso há um disjuntor em memória: esgotada a cota do dia
 * ou levado um "too fast", a fonte falha de imediato em vez de martelar a API. Não guarda imagem (fotos de terceiros).
 * `consultar` lança em falha; o serviço não grava cache negativo nesses casos.
 */
export function criarUpcItemDb({ buscar = fetch, agora = () => new Date(), chave = () => process.env.PDV_UPCITEMDB_KEY }: OpcoesUpcItemDb = {}): FonteEan {
  let bloqueadoAte = 0;
  let motivo = '';

  return {
    id: 'upcitemdb',
    async consultar(ean, sinal): Promise<ResultadoFonte> {
      if (agora().getTime() < bloqueadoAte) throw new Error(`UPCitemdb indisponível: ${motivo}`);

      const chaveUsada = chave()?.trim();
      const cabecalhos: Record<string, string> = { 'User-Agent': userAgentDasFontes(), Accept: 'application/json' };
      if (chaveUsada) {
        cabecalhos.user_key = chaveUsada;
        cabecalhos.key_type = '3scale';
      }
      const url = `${chaveUsada ? URL_PAGA : URL_GRATUITA}?upc=${encodeURIComponent(ean)}`;
      const res = await buscar(url, { signal: sinal, headers: cabecalhos });

      if (res.status === 404) return null;
      if (res.status === 429) {
        const t = agora().getTime();
        if ((await codigoDoErro(res)) === 'EXCEED_LIMIT') {
          bloqueadoAte = proximaMeiaNoiteUtc(t);
          motivo = 'cota diária esgotada';
        } else {
          bloqueadoAte = t + PAUSA_TOO_FAST_MS;
          motivo = 'rajada de consultas (pausa de 60 s)';
        }
        throw new Error(`UPCitemdb respondeu HTTP 429: ${motivo}`);
      }
      if (res.status !== 200) throw new Error(`UPCitemdb respondeu HTTP ${res.status}`);

      const corpo = (await res.json()) as { code?: unknown; items?: unknown } | null;
      const item = Array.isArray(corpo?.items) ? (corpo.items[0] as Record<string, unknown> | undefined) : undefined;
      const nome = texto(item?.title);
      if (!item || !nome) return null;

      const dados: DadosEan = {
        nome,
        marca: texto(item.brand),
        conteudo: texto(item.size),
        // Não re-hospeda foto de terceiros.
        imagemUrl: null,
        categoriaFonte: texto(item.category),
      };
      return dados;
    },
  };
}
