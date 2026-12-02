import { randomBytes } from 'node:crypto';
import { and, eq, gt, inArray, isNotNull, sql } from 'drizzle-orm';
import { gerarId, type ConexaoProvedorPix, type ProvedorConectorPix, type Relogio } from '@pdv/shared';
import type { Db } from '../db/conexao';
import { cobrancasPagamento, conexoesPagamento } from '../db/schema';
import type { Deps } from '../deps';
import { ErroApi } from '../erros';
import { ErroCifraPagamentos, type CifradorPagamentos } from '../pagamentos/cifrador';
import { criarRegistro, type RegistroConectores } from '../pagamentos/conectores/registro';
import { criarCacheTokens, type CacheTokens, type ConectorPix, type CtxChamada } from '../pagamentos/conectores/tipos';
import { CONSULTA_MINIMA_MS } from './cobrancasPix';
import { violacaoUnica } from './conexoesMercadoPago';

/**
 * Conexão da loja com um conector Pix genérico (Asaas, PicPay, PagBank). Reaproveita `conexoes_pagamento` sem colunas novas:
 * - `tokenEnvelope`: a credencial do conector inteira, como um único JSON cifrado (`modo: 'token'`: o job de renovação OAuth ignora);
 * - `segredoWebhookEnvelope`: segredo aleatório do aviso, gerado e registrado pelo PDV (só em conectores com `registrarWebhook`);
 * - `contaProvedorId`: conta dona da credencial; `liveMode`: `true` = produção, `false` = sandbox; `handle`: rótulo da conta (mascarado ao serializar);
 * - `reautorizarDesde`: o provedor recusou a credencial (o dono precisa conectar de novo).
 * Credencial e segredo nunca saem daqui em claro, nem voltam em resposta.
 */

export type Conexao = typeof conexoesPagamento.$inferSelect;

export const TIMEOUT_CONECTOR_MS = 10_000;

export interface AmbienteConector {
  db: Db;
  relogio: Relogio;
  cifrador: CifradorPagamentos;
  registro: RegistroConectores;
  fetch: typeof fetch;
  timeoutMs: number;
  cacheTokens: CacheTokens;
  consultaMinimaMs: number;
  urlPublicaApi: string | null;
}

const SEM_CONECTORES: readonly ConectorPix[] = [];
/** Registro e cache de tokens vivem enquanto a lista de conectores da configuração viver (os tokens ficam só em memória). */
const memoria = new WeakMap<readonly ConectorPix[], { registro: RegistroConectores; cacheTokens: CacheTokens }>();

export function ambienteConector(deps: Pick<Deps, 'db' | 'relogio' | 'pagamentos'>): AmbienteConector {
  const p = deps.pagamentos;
  if (!p?.cifrador) throw new ErroApi(503, 'pagamentos_indisponiveis', 'Pagamentos integrados indisponíveis neste servidor. Use a confirmação manual.');
  const lista = p.conectoresPix ?? SEM_CONECTORES;
  let m = memoria.get(lista);
  if (!m) {
    m = { registro: criarRegistro(lista), cacheTokens: criarCacheTokens() };
    memoria.set(lista, m);
  }
  return {
    db: deps.db,
    relogio: deps.relogio,
    cifrador: p.cifrador,
    registro: m.registro,
    fetch: globalThis.fetch,
    timeoutMs: TIMEOUT_CONECTOR_MS,
    cacheTokens: m.cacheTokens,
    consultaMinimaMs: p.consultaMinimaMs ?? CONSULTA_MINIMA_MS,
    urlPublicaApi: p.urlPublicaApi ?? null,
  };
}

export const contextoChamada = (amb: Pick<AmbienteConector, 'fetch' | 'relogio' | 'timeoutMs' | 'cacheTokens'>): CtxChamada => ({
  fetch: amb.fetch,
  agora: () => amb.relogio.agora(),
  timeoutMs: amb.timeoutMs,
  cacheTokens: amb.cacheTokens,
});

export const webhookPathConector = (provedor: ProvedorConectorPix, publicoId: string): string => `/webhooks/pdv-pix/${provedor}/${publicoId}`;

/** "Mercadinho da Maria" → "Me***ia": o rótulo ajuda o dono a reconhecer a conta sem expô-la inteira. */
export function mascararRotulo(rotulo: string | null): string | null {
  const r = rotulo?.trim();
  if (!r) return null;
  return r.length <= 4 ? '***' : `${r.slice(0, 2)}***${r.slice(-2)}`;
}

export async function conexaoAtivaConector(db: Db, lojaId: string, provedor: ProvedorConectorPix): Promise<Conexao | undefined> {
  const [c] = await db.select().from(conexoesPagamento)
    .where(and(eq(conexoesPagamento.lojaId, lojaId), eq(conexoesPagamento.provedor, provedor), eq(conexoesPagamento.ativa, true)));
  return c;
}

/** Credencial do conector (JSON decifrado). `ErroCifraPagamentos` se ausente, ilegível ou de outra conexão. */
export function lerCredencial(amb: Pick<AmbienteConector, 'cifrador'>, c: Conexao): unknown {
  if (!c.tokenEnvelope) throw new ErroCifraPagamentos();
  const texto = amb.cifrador.decifrar(c.tokenEnvelope, { lojaId: c.lojaId, conexaoId: c.id, campo: 'token' });
  try {
    return JSON.parse(texto);
  } catch {
    throw new ErroCifraPagamentos();
  }
}

export function lerSegredoWebhook(amb: Pick<AmbienteConector, 'cifrador'>, c: Conexao): string | null {
  if (!c.segredoWebhookEnvelope) return null;
  try {
    return amb.cifrador.decifrar(c.segredoWebhookEnvelope, { lojaId: c.lojaId, conexaoId: c.id, campo: 'segredo_webhook' });
  } catch {
    return null;
  }
}

export function ambienteDaConexao(c: Pick<Conexao, 'liveMode'>): 'producao' | 'sandbox' | null {
  return c.liveMode === null ? null : c.liveMode ? 'producao' : 'sandbox';
}

export function serializarConexaoConector(conector: ConectorPix, c: Conexao | undefined, urlPublicaApi: string | null, compradorConfigurado = false): ConexaoProvedorPix {
  const capacidades = { cancelar: conector.capacidades.cancelar, estornar: conector.capacidades.estornar && Boolean(conector.estornarCobranca) };
  const modo = conector.capacidades.webhook;
  if (!c) {
    return {
      provedor: conector.provedor, conectada: false, ambiente: null, contaRotulo: null,
      webhook: { modo, path: null, url: null, configurado: false }, credencialRecusadaDesde: null, capacidades,
      ...(conector.provedor === 'picpay' ? { compradorConfigurado: false } : {}), conectadaEm: null, atualizadaEm: null,
    };
  }
  // `configurado`: aviso automático registrado no provedor (ou enviado a cada cobrança); `manual` o PDV não consegue saber.
  const path = modo === 'nenhum' ? null : webhookPathConector(conector.provedor, c.publicoId);
  const url = path && urlPublicaApi ? `${urlPublicaApi.replace(/\/+$/, '')}${path}` : null;
  const configurado = modo === 'automatico' && (conector.registrarWebhook ? c.segredoWebhookEnvelope !== null : urlPublicaApi !== null);
  return {
    provedor: conector.provedor,
    conectada: true,
    ambiente: ambienteDaConexao(c),
    contaRotulo: mascararRotulo(c.handle),
    webhook: { modo, path, url, configurado },
    credencialRecusadaDesde: c.reautorizarDesde ? c.reautorizarDesde.toISOString() : null,
    capacidades,
    ...(conector.provedor === 'picpay' ? { compradorConfigurado } : {}),
    conectadaEm: c.criadoEm.toISOString(),
    atualizadaEm: c.atualizadoEm.toISOString(),
  };
}

export interface DadosConexao {
  credencial: unknown;
  contaProvedorId: string;
  ambiente: 'producao' | 'sandbox';
  rotulo: string | null;
}

type Dono = { contaId: string; lojaId: string; operadorId: string };

/**
 * Conecta ou troca a credencial da loja (mantém o id, a URL e o segredo de webhook da conexão ativa). Duas primeiras conexões
 * simultâneas: a segunda bate no índice único parcial e é refeita como troca. Pendências do provedor que vinham falhando voltam à conciliação.
 */
export async function salvarConexaoConector(amb: AmbienteConector, dono: Dono, provedor: ProvedorConectorPix, dados: DadosConexao, agora: Date): Promise<{ conexao: Conexao; criada: boolean; contaMudou: boolean }> {
  let resultado;
  try {
    resultado = await gravar(amb, dono, provedor, dados, agora);
  } catch (erro) {
    if (!violacaoUnica(erro)) throw erro;
    resultado = await gravar(amb, dono, provedor, dados, agora);
  }
  await amb.db.update(cobrancasPagamento).set({ proximaConsultaEm: agora, falhasConsulta: 0 })
    .where(and(eq(cobrancasPagamento.lojaId, dono.lojaId), eq(cobrancasPagamento.provedor, provedor),
      inArray(cobrancasPagamento.estado, ['aguardando', 'expirada', 'cancelada']),
      isNotNull(cobrancasPagamento.pedidoProvedorId), isNotNull(cobrancasPagamento.proximaConsultaEm), gt(cobrancasPagamento.falhasConsulta, 0)));
  return resultado;
}

async function gravar(amb: AmbienteConector, dono: Dono, provedor: ProvedorConectorPix, dados: DadosConexao, agora: Date) {
  return amb.db.transaction(async (tx) => {
    const [atual] = await tx.select().from(conexoesPagamento)
      .where(and(eq(conexoesPagamento.lojaId, dono.lojaId), eq(conexoesPagamento.provedor, provedor), eq(conexoesPagamento.ativa, true))).for('update');
    const id = atual?.id ?? gerarId();
    let tokenEnvelope;
    try {
      tokenEnvelope = amb.cifrador.cifrar(JSON.stringify(dados.credencial), { lojaId: dono.lojaId, conexaoId: id, campo: 'token' });
    } catch (erro) {
      if (erro instanceof ErroCifraPagamentos) throw new ErroApi(400, 'credencial_invalida', 'A credencial informada é grande demais.');
      throw erro;
    }
    const comum = {
      modo: 'token' as const,
      tokenEnvelope,
      contaProvedorId: dados.contaProvedorId,
      liveMode: dados.ambiente === 'producao',
      handle: dados.rotulo,
      versaoToken: (atual?.versaoToken ?? 0) + 1,
      reautorizarDesde: null,
      reautorizarMotivo: null,
      renovandoAte: null,
      atualizadoEm: agora,
    };
    if (atual) {
      const [salva] = await tx.update(conexoesPagamento).set(comum).where(eq(conexoesPagamento.id, id)).returning();
      return { conexao: salva!, criada: false, contaMudou: atual.contaProvedorId !== dados.contaProvedorId };
    }
    const [salva] = await tx.insert(conexoesPagamento).values({
      id, contaId: dono.contaId, lojaId: dono.lojaId, provedor, publicoId: randomBytes(32).toString('base64url'),
      ativa: true, criadoPor: dono.operadorId, criadoEm: agora, ...comum,
    }).returning();
    return { conexao: salva!, criada: true, contaMudou: true };
  });
}

/** Grava (ou apaga, com `null`) o segredo do aviso depois que o provedor aceitou o registro do webhook. */
export async function gravarSegredoWebhook(amb: Pick<AmbienteConector, 'db' | 'cifrador'>, c: Conexao, segredo: string | null): Promise<Conexao | undefined> {
  const [salva] = await amb.db.update(conexoesPagamento)
    .set({ segredoWebhookEnvelope: segredo === null ? null : amb.cifrador.cifrar(segredo, { lojaId: c.lojaId, conexaoId: c.id, campo: 'segredo_webhook' }) })
    .where(and(eq(conexoesPagamento.id, c.id), eq(conexoesPagamento.versaoToken, c.versaoToken), eq(conexoesPagamento.ativa, true))).returning();
  return salva;
}

/** O provedor recusou a credencial (401): marca para o dono conectar de novo. Cobranças e eventos ficam no histórico. */
export async function marcarCredencialRecusada(amb: Pick<AmbienteConector, 'db' | 'relogio'>, c: Pick<Conexao, 'id' | 'versaoToken'>): Promise<void> {
  await amb.db.update(conexoesPagamento)
    .set({ reautorizarDesde: sql`coalesce(${conexoesPagamento.reautorizarDesde}, ${amb.relogio.agora().toISOString()}::timestamptz)`, reautorizarMotivo: 'credencial_recusada' })
    .where(and(eq(conexoesPagamento.id, c.id), eq(conexoesPagamento.versaoToken, c.versaoToken), eq(conexoesPagamento.ativa, true)));
}

export async function limparCredencialRecusada(amb: Pick<AmbienteConector, 'db'>, c: Pick<Conexao, 'id' | 'versaoToken'>): Promise<void> {
  await amb.db.update(conexoesPagamento).set({ reautorizarDesde: null, reautorizarMotivo: null })
    .where(and(eq(conexoesPagamento.id, c.id), eq(conexoesPagamento.versaoToken, c.versaoToken), eq(conexoesPagamento.ativa, true)));
}

/** Desliga e APAGA credencial e segredo; cobranças e eventos ficam no histórico. */
export async function desativarConexaoConector(amb: Pick<AmbienteConector, 'db' | 'relogio'>, lojaId: string, provedor: ProvedorConectorPix): Promise<void> {
  const agora = amb.relogio.agora();
  await amb.db.update(conexoesPagamento)
    .set({ ativa: false, tokenEnvelope: null, refreshTokenEnvelope: null, segredoWebhookEnvelope: null, renovandoAte: null,
      versaoToken: sql`${conexoesPagamento.versaoToken} + 1`, desativadaEm: agora, atualizadoEm: agora })
    .where(and(eq(conexoesPagamento.lojaId, lojaId), eq(conexoesPagamento.provedor, provedor), eq(conexoesPagamento.ativa, true)));
}
