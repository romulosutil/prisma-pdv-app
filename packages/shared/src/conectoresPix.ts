import { z } from 'zod';

/**
 * Conectores Pix do lojista (Asaas, PicPay, PagBank). Mercado Pago e InfinitePay têm contratos próprios em `contrato.ts`.
 * A credencial é do próprio lojista e nunca volta em resposta alguma.
 */
export const PROVEDORES_CONECTOR_PIX = ['asaas', 'picpay', 'pagbank'] as const;
export const ProvedorConectorPixSchema = z.enum(PROVEDORES_CONECTOR_PIX);
export type ProvedorConectorPix = z.infer<typeof ProvedorConectorPixSchema>;

export const ehProvedorConectorPix = (p: unknown): p is ProvedorConectorPix =>
  typeof p === 'string' && (PROVEDORES_CONECTOR_PIX as readonly string[]).includes(p);

export const AmbienteConectorPixSchema = z.enum(['producao', 'sandbox']);
export type AmbienteConectorPix = z.infer<typeof AmbienteConectorPixSchema>;

/** O cifrador aceita até 2048 bytes: cada campo de credencial fica em no máximo 400 caracteres. */
const SegredoSchema = z.string().trim().min(8).max(400).regex(/^\S+$/);
const DataIsoSchema = z.iso.datetime();

/** O ambiente vem do prefixo da chave: `$aact_prod_...` (produção) ou `$aact_hmlg_...` (sandbox). */
export const ConectarAsaasReqSchema = z.object({
  apiKey: SegredoSchema.regex(/^\$aact_(?:prod|hmlg)_\S+$/, 'Chave de API do Asaas inválida.'),
}).strict();
export type ConectarAsaasReq = z.infer<typeof ConectarAsaasReqSchema>;

/** CPF (11) ou CNPJ (14) só com dígitos e dígitos verificadores corretos; sequências repetidas (000..., 111...) são recusadas. */
export function documentoValido(documento: string, tipo?: 'CPF' | 'CNPJ'): boolean {
  if (!/^(\d{11}|\d{14})$/.test(documento)) return false;
  if (tipo && (tipo === 'CPF') !== (documento.length === 11)) return false;
  if (/^(\d)\1+$/.test(documento)) return false;
  const d = [...documento].map(Number);
  const digito = (pesos: number[]) => {
    const r = pesos.reduce((soma, peso, i) => soma + d[i]! * peso, 0) % 11;
    return r < 2 ? 0 : 11 - r;
  };
  if (d.length === 11) {
    return digito([10, 9, 8, 7, 6, 5, 4, 3, 2]) === d[9] && digito([11, 10, 9, 8, 7, 6, 5, 4, 3, 2]) === d[10];
  }
  return digito([5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]) === d[12] && digito([6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]) === d[13];
}

/**
 * Dados do próprio lojista usados como comprador "de balcão" nas cobranças do PicPay (o provedor exige o cliente em
 * toda cobrança Pix e o PDV não coleta os dados do cliente final). Nunca são dados inventados.
 */
export const CompradorPicPaySchema = z.object({
  nome: z.string().trim().min(2).max(100),
  email: z.email().max(100),
  /** CPF (11) ou CNPJ (14), só dígitos. */
  documento: z.string().regex(/^(\d{11}|\d{14})$/),
  tipoDocumento: z.enum(['CPF', 'CNPJ']),
}).strict().superRefine((c, ctx) => {
  if (!documentoValido(c.documento, c.tipoDocumento)) ctx.addIssue({ code: 'custom', path: ['documento'], message: 'CPF ou CNPJ inválido.' });
});
export type CompradorPicPay = z.infer<typeof CompradorPicPaySchema>;

/** `clientSecret` e `comprador` omitidos mantêm os atuais (só ao reconectar). A cobrança Pix exige `comprador` já configurado. */
export const ConectarPicPayReqSchema = z.object({
  clientId: z.string().trim().min(3).max(200).regex(/^\S+$/),
  clientSecret: SegredoSchema.optional(),
  ambiente: AmbienteConectorPixSchema,
  comprador: CompradorPicPaySchema.optional(),
}).strict();
export type ConectarPicPayReq = z.infer<typeof ConectarPicPayReqSchema>;

export const ConectarPagBankReqSchema = z.object({
  token: SegredoSchema,
  ambiente: AmbienteConectorPixSchema,
}).strict();
export type ConectarPagBankReq = z.infer<typeof ConectarPagBankReqSchema>;

export const SCHEMAS_CONEXAO_PIX = {
  asaas: ConectarAsaasReqSchema,
  picpay: ConectarPicPayReqSchema,
  pagbank: ConectarPagBankReqSchema,
} as const satisfies Record<ProvedorConectorPix, z.ZodType>;

/** Estado de uma conexão de conector. `contaRotulo` é sempre mascarado; nada de credencial. */
export const ConexaoProvedorPixSchema = z.object({
  provedor: ProvedorConectorPixSchema,
  conectada: z.boolean(),
  ambiente: AmbienteConectorPixSchema.nullable(),
  contaRotulo: z.string().nullable(),
  webhook: z.object({
    /** `automatico`: o PDV registra o aviso no provedor; `manual`: o lojista cola a URL no painel; `nenhum`: só conciliação. */
    modo: z.enum(['automatico', 'manual', 'nenhum']),
    /** Caminho a juntar ao endereço público da API. */
    path: z.string().nullable(),
    /** Endereço completo (API pública + caminho); `null` quando a URL pública da API não está configurada. */
    url: z.string().nullable().optional(),
    configurado: z.boolean(),
  }).strict(),
  /** O provedor recusou a credencial: o dono precisa conectar de novo. */
  credencialRecusadaDesde: DataIsoSchema.nullable(),
  capacidades: z.object({ cancelar: z.boolean(), estornar: z.boolean() }).strict(),
  /** Só PicPay: os dados do comprador de balcão já estão guardados no servidor (nunca voltam em claro). */
  compradorConfigurado: z.boolean().optional(),
  conectadaEm: DataIsoSchema.nullable(),
  atualizadaEm: DataIsoSchema.nullable(),
}).strict();
export type ConexaoProvedorPix = z.infer<typeof ConexaoProvedorPixSchema>;

export const ConexoesProvedorPixSchema = z.array(ConexaoProvedorPixSchema);
export type ConexoesProvedorPix = z.infer<typeof ConexoesProvedorPixSchema>;
