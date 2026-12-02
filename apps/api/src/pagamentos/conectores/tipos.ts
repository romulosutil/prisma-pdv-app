import type { z } from 'zod';
import type { ProvedorConectorPix } from '@pdv/shared';

/**
 * Interface dos conectores Pix do lojista (Asaas, PicPay, PagBank). Um conector só fala HTTP com o provedor:
 * estado, idempotência, valores e contas são decididos pelo motor (`servicos/cobrancasConector.ts`).
 * Regras para quem implementa:
 * - nunca registrar nem devolver credencial em mensagem de erro;
 * - `referenciaExterna` da cobrança é sempre o `cobrancaId` enviado; `valorCentavos` em centavos inteiros;
 * - `contaRecebedoraId` é a conta dona da credencial usada (preencher mesmo quando a API não a devolve);
 * - toda falha vira `ErroConector`.
 */
export type ProvedorConector = ProvedorConectorPix;

export type StatusNormalizado = 'pendente' | 'paga' | 'expirada' | 'cancelada' | 'estornada' | 'contestada' | 'falhou' | 'desconhecido';

export interface CobrancaNoProvedor {
  idProvedor: string;
  /** Deve ser igual a `cobranca.id`. */
  referenciaExterna: string | null;
  status: StatusNormalizado;
  statusBruto: string;
  detalheBruto: string | null;
  valorCentavos: number | null;
  valorPagoCentavos: number | null;
  pix: { qrCode: string; qrCodeBase64: string | null; ticketUrl: string | null } | null;
  expiraEm: Date | null;
  contaRecebedoraId: string | null;
}

/** Cache de tokens de acesso de curta duração (ex.: OAuth do PicPay). Só memória: nunca vai ao banco. */
export interface CacheTokens {
  obter(chave: string, agora: Date): string | null;
  guardar(chave: string, token: string, expiraEm: Date): void;
}

export function criarCacheTokens(): CacheTokens {
  const itens = new Map<string, { token: string; expiraEm: number }>();
  return {
    obter(chave, agora) {
      const item = itens.get(chave);
      if (!item) return null;
      if (item.expiraEm <= agora.getTime()) {
        itens.delete(chave);
        return null;
      }
      return item.token;
    },
    guardar(chave, token, expiraEm) {
      itens.set(chave, { token, expiraEm: expiraEm.getTime() });
    },
  };
}

export interface CtxChamada {
  fetch: typeof fetch;
  agora: () => Date;
  timeoutMs: number;
  cacheTokens: CacheTokens;
}

export interface EntradaCobranca {
  cobrancaId: string;
  chaveIdempotencia: string;
  valorCentavos: number;
  expiraEm: Date;
  descricao?: string;
  urlAviso: string | null;
}

export type FalhaConector =
  | 'credencial_invalida'
  | 'acesso_negado'
  | 'nao_encontrado'
  | 'limite'
  | 'indisponivel'
  | 'invalido'
  | 'nao_cancelavel'
  | 'idempotencia_conflito'
  | 'resposta_invalida';

export class ErroConector extends Error {
  constructor(
    readonly tipo: FalhaConector,
    readonly status: number | null = null,
    readonly codigo: string | null = null,
    readonly repetirEmMs: number | null = null,
  ) {
    super(tipo);
    this.name = 'ErroConector';
  }
}

export interface AvisoBruto {
  cabecalhos: Record<string, string | undefined>;
  corpoBruto: string;
  corpo: unknown;
  consulta: Record<string, unknown>;
}

export interface ConectorPix<C = unknown, R = unknown> {
  readonly provedor: ProvedorConector;
  /** Schema do corpo de `PUT /pagamentos/conexoes/:provedor` (vem de `@pdv/shared`). */
  readonly schemaConexao: z.ZodType<R>;
  readonly capacidades: {
    cancelar: boolean;
    estornar: boolean;
    webhook: 'automatico' | 'manual' | 'nenhum';
    expiracaoMaximaMs: number;
  };
  /** Campos omitidos na requisição mantêm os atuais. */
  montarCredencial(req: R, atual: C | null): C;
  validarCredencial(cred: C, ctx: CtxChamada): Promise<{ contaProvedorId: string; ambiente: 'producao' | 'sandbox'; rotulo: string | null }>;
  registrarWebhook?(cred: C, url: string, segredo: string, ctx: CtxChamada): Promise<void>;
  criarCobranca(cred: C, e: EntradaCobranca, ctx: CtxChamada): Promise<CobrancaNoProvedor>;
  consultarCobranca(cred: C, ref: { idProvedor: string | null; referenciaExterna: string }, ctx: CtxChamada): Promise<CobrancaNoProvedor | null>;
  cancelarCobranca(cred: C, idProvedor: string, ctx: CtxChamada): Promise<CobrancaNoProvedor>;
  estornarCobranca?(
    cred: C,
    idProvedor: string,
    e: { valorCentavos: number; chaveIdempotencia: string },
    ctx: CtxChamada,
  ): Promise<{ estornoId: string; status: 'pendente' | 'concluido' | 'recusado' }>;
  autenticarAviso(a: AvisoBruto, segredo: string | null, cred: C): 'valido' | 'invalido' | 'nao_verificavel';
  extrairReferencia(a: AvisoBruto): { idProvedor?: string; referenciaExterna?: string } | null;
}
