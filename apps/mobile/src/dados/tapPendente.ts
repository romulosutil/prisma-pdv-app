import type { MetodoTap } from '@/util/infiniteTap';
import type { Armazenamento } from './armazenamento';

/** Tentativa de cobrança no InfiniteTap aguardando o retorno do deeplink (sobrevive à recriação do app). */
export interface TapPendente {
  pedidoId: string;
  valorCentavos: number;
  metodo: MetodoTap;
  parcelas: number;
  criadoEm: string;
}

const CHAVE = 'tap_pendente';
/** Retornos mais antigos que isso são descartados como obsoletos. */
export const VALIDADE_TAP_MS = 6 * 60 * 60 * 1000;

let memoria: TapPendente | null = null;

function valido(v: unknown): v is TapPendente {
  const t = v as Partial<TapPendente> | null;
  return !!t && typeof t.pedidoId === 'string' && t.pedidoId.length > 0 && Number.isInteger(t.valorCentavos)
    && (t.metodo === 'credit' || t.metodo === 'debit') && Number.isInteger(t.parcelas) && typeof t.criadoEm === 'string';
}

export async function salvarTapPendente(armazenamento: Armazenamento, tentativa: TapPendente): Promise<void> {
  memoria = tentativa;
  await armazenamento.gravar(CHAVE, tentativa);
}

export async function lerTapPendente(armazenamento: Armazenamento, agora: number = Date.now()): Promise<TapPendente | null> {
  let atual = memoria;
  if (!atual) {
    try {
      const salvo = await armazenamento.obter<TapPendente>(CHAVE);
      atual = valido(salvo) ? salvo : null;
    } catch {
      atual = null;
    }
  }
  if (!atual) return null;
  const idade = agora - Date.parse(atual.criadoEm);
  if (!Number.isFinite(idade) || idade > VALIDADE_TAP_MS) {
    await limparTapPendente(armazenamento);
    return null;
  }
  memoria = atual;
  return atual;
}

export async function limparTapPendente(armazenamento: Armazenamento): Promise<void> {
  memoria = null;
  await armazenamento.remover(CHAVE);
}

/** Só para testes. */
export function esquecerMemoriaTapPendente(): void {
  memoria = null;
}
