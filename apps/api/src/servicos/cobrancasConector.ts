import { randomBytes } from 'node:crypto';
import { and, asc, eq, inArray, isNotNull, isNull, lte, or, sql } from 'drizzle-orm';
import {
  ehProvedorConectorPix, PROVEDORES_CONECTOR_PIX, type CobrancaPix, type ConexaoProvedorPix, type EstadoCobrancaPix, type PagamentoVenda, type ProvedorConectorPix,
} from '@pdv/shared';
import type { SessaoAutenticada } from '../auth';
import type { Db } from '../db/conexao';
import { cobrancasPagamento, conexoesPagamento } from '../db/schema';
import { ErroApi } from '../erros';
import { ErroCifraPagamentos } from '../pagamentos/cifrador';
import { EXPIRACAO_PIX_MS } from '../pagamentos/mercadoPago';
import {
  ErroConector, type AvisoBruto, type CobrancaNoProvedor, type ConectorPix, type CtxChamada, type FalhaConector,
} from '../pagamentos/conectores/tipos';
import {
  ENCERRADAS, FINAIS, INTERVALO_PENDENTE_MS, LEASE_CRIACAO_MS, LOTE_CONCILIACAO, POR_LOJA_CONCILIACAO, SEM_PEDIDO, TRAVA_CONSULTA_MS,
  fimDaJanela, proximaConsulta, registrarEvento, registrarEventoAgrupado, type Decisao,
} from './cobrancasPix';
import {
  ambienteConector, conexaoAtivaConector, contextoChamada, desativarConexaoConector, gravarSegredoWebhook, lerCredencial, lerSegredoWebhook,
  limparCredencialRecusada, marcarCredencialRecusada, salvarConexaoConector, serializarConexaoConector, webhookPathConector,
  type AmbienteConector, type Conexao,
} from './conexoesConector';

/**
 * Motor genérico dos conectores Pix (Asaas, PicPay, PagBank), com as mesmas regras do Mercado Pago (`cobrancasPix.ts`):
 * - a confirmação vem SEMPRE da consulta ao provedor com a credencial do lojista; webhook é só gatilho e o corpo nunca decide nada;
 * - paga só com status `paga`, mesma referência e mesmo id no provedor, conta recebedora igual à da conexão e valor pago exato;
 * - transições monotônicas (nunca regride); cada escrita usa o estado lido como condição (concorrência otimista);
 * - chamadas externas ficam fora de transação; a criação usa arrendamento e chave de idempotência determinística.
 */

export { ambienteConector, type AmbienteConector } from './conexoesConector';

type Cobranca = typeof cobrancasPagamento.$inferSelect;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PUBLICO_ID = /^[A-Za-z0-9_-]{43}$/;

/** Falha como o motor a registra: as do conector mais `conexao_inativa` (credencial ausente, desconectada ou ilegível). */
export type FalhaConsultaConector = FalhaConector | 'conexao_inativa';

interface FalhaDescrita { tipo: FalhaConsultaConector; status: number | null; codigo: string | null; repetirEmMs: number | null }

function descreverFalha(erro: unknown): FalhaDescrita {
  if (erro instanceof ErroConector) return { tipo: erro.tipo, status: erro.status, codigo: erro.codigo, repetirEmMs: erro.repetirEmMs };
  if (erro instanceof ErroCifraPagamentos || (erro instanceof ErroApi && erro.codigo === 'conector_nao_conectado')) {
    return { tipo: 'conexao_inativa', status: null, codigo: null, repetirEmMs: null };
  }
  // Qualquer outra exceção do caminho externo conta como indisponibilidade; a mensagem não é gravada.
  return { tipo: 'indisponivel', status: null, codigo: null, repetirEmMs: null };
}

const iso = (d: Date | null): string | null => (d ? d.toISOString() : null);

export function serializarCobrancaConector(c: Cobranca): CobrancaPix {
  return {
    id: c.id,
    vendaId: c.vendaId,
    estado: c.estado,
    valorCentavos: c.valorCentavos,
    valorPagoCentavos: c.valorPagoCentavos,
    pix: c.estado === 'aguardando' && c.qrCode ? { qrCode: c.qrCode, qrCodeBase64: c.qrCodeBase64, ticketUrl: c.ticketUrl } : null,
    expiraEm: iso(c.expiraEm),
    pagaEm: iso(c.pagaEm),
    vinculadaEm: iso(c.vinculadaEm),
    alerta: c.alerta,
    criadaEm: c.criadoEm.toISOString(),
    atualizadaEm: c.atualizadoEm.toISOString(),
    provedor: c.provedor,
    meio: c.meio,
  };
}

function conectorDe(amb: Pick<AmbienteConector, 'registro'>, provedor: string): ConectorPix {
  const c = amb.registro.obter(provedor);
  if (!c) throw new ErroApi(404, 'provedor_desconhecido', 'Provedor de pagamento desconhecido ou desativado neste servidor.');
  return c;
}

const semConexao = () => new ErroApi(409, 'conector_nao_conectado', 'Conecte o provedor de pagamento da loja antes de cobrar.');
const credencialRecusada = () => new ErroApi(409, 'conector_credencial_recusada', 'O provedor recusou a credencial da loja. O dono precisa conectar de novo.');

async function lerCobranca(db: Db, id: string): Promise<Cobranca> {
  const [c] = await db.select().from(cobrancasPagamento).where(eq(cobrancasPagamento.id, id));
  if (!c) throw new Error('Cobrança desapareceu.');
  return c;
}

async function cobrancaDaLoja(db: Db, lojaId: string, id: string): Promise<Cobranca> {
  const [c] = await db.select().from(cobrancasPagamento)
    .where(and(eq(cobrancasPagamento.id, id), eq(cobrancasPagamento.lojaId, lojaId), inArray(cobrancasPagamento.provedor, [...PROVEDORES_CONECTOR_PIX])));
  if (!c) throw new ErroApi(404, 'cobranca_nao_encontrada', 'Cobrança não encontrada.');
  return c;
}

/**
 * Executa `usar` com a credencial da conexão ATIVA da loja. 401 do provedor marca a conexão como recusada
 * (o dono precisa conectar de novo); 403 nunca marca.
 */
async function comCredencial<T>(amb: AmbienteConector, lojaId: string, conector: ConectorPix, usar: (cred: unknown, conexao: Conexao, ctx: CtxChamada) => Promise<T>): Promise<T> {
  const conexao = await conexaoAtivaConector(amb.db, lojaId, conector.provedor);
  if (!conexao?.tokenEnvelope) throw semConexao();
  const cred = lerCredencial(amb, conexao);
  try {
    const resultado = await usar(cred, conexao, contextoChamada(amb));
    if (conexao.reautorizarDesde) await limparCredencialRecusada(amb, conexao);
    return resultado;
  } catch (erro) {
    if (erro instanceof ErroConector && erro.tipo === 'credencial_invalida') await marcarCredencialRecusada(amb, conexao);
    throw erro;
  }
}

// ---------- Conexão ----------

/** PicPay: a credencial guardada já traz o comprador de balcão? (só o booleano sai da API) */
function compradorGuardado(amb: AmbienteConector, c: Awaited<ReturnType<typeof conexaoAtivaConector>>): boolean {
  if (!c) return false;
  try {
    const cred = lerCredencial(amb, c) as { comprador?: unknown } | null;
    return Boolean(cred && typeof cred === 'object' && cred.comprador);
  } catch {
    return false;
  }
}

export async function estado(amb: AmbienteConector, lojaId: string, provedor: string): Promise<ConexaoProvedorPix> {
  const conector = conectorDe(amb, provedor);
  const ativa = await conexaoAtivaConector(amb.db, lojaId, conector.provedor);
  return serializarConexaoConector(conector, ativa, amb.urlPublicaApi, conector.provedor === 'picpay' && compradorGuardado(amb, ativa));
}

/** Estado de todos os conectores habilitados neste servidor. */
export async function estados(amb: AmbienteConector, lojaId: string): Promise<ConexaoProvedorPix[]> {
  const lista: ConexaoProvedorPix[] = [];
  for (const provedor of amb.registro.provedores()) lista.push(await estado(amb, lojaId, provedor));
  return lista;
}

/**
 * Conecta ou troca a credencial: valida no provedor (recusa explícita → 400; indisponibilidade → 502) e, nos conectores
 * de webhook automático, registra o aviso com um segredo aleatório do PDV. Reconectar a mesma conta mantém URL e segredo;
 * falha ao registrar o webhook não impede a conexão (a conciliação cobre) e fica visível em `webhook.configurado`.
 */
export async function conectar(amb: AmbienteConector, sessao: SessaoAutenticada, provedor: string, req: unknown): Promise<{ conexao: ConexaoProvedorPix; criada: boolean }> {
  const conector = conectorDe(amb, provedor);
  const analisada = conector.schemaConexao.safeParse(req);
  if (!analisada.success) throw new ErroApi(400, 'requisicao_invalida', 'Dados da conexão inválidos.');
  const ativa = await conexaoAtivaConector(amb.db, sessao.lojaId, conector.provedor);
  let atual: unknown = null;
  if (ativa?.tokenEnvelope) {
    try { atual = lerCredencial(amb, ativa); } catch { atual = null; }
  }
  let cred: unknown;
  try {
    cred = conector.montarCredencial(analisada.data, atual);
  } catch {
    throw new ErroApi(400, 'requisicao_invalida', 'Informe todos os campos da credencial.');
  }
  const ctx = contextoChamada(amb);
  let identidade;
  try {
    identidade = await conector.validarCredencial(cred, ctx);
  } catch (erro) {
    if (erro instanceof ErroConector && (erro.tipo === 'credencial_invalida' || erro.tipo === 'acesso_negado')) {
      throw new ErroApi(400, 'credencial_invalida', 'O provedor recusou esta credencial. Confira os dados informados.');
    }
    throw new ErroApi(502, 'provedor_indisponivel', 'Não foi possível validar a credencial agora. Tente de novo.');
  }
  const agora = amb.relogio.agora();
  const salva = await salvarConexaoConector(amb, sessao, conector.provedor,
    { credencial: cred, contaProvedorId: identidade.contaProvedorId, ambiente: identidade.ambiente, rotulo: identidade.rotulo }, agora);
  let final = salva.conexao;
  if (conector.capacidades.webhook === 'automatico' && conector.registrarWebhook && amb.urlPublicaApi) {
    const segredoAtual = lerSegredoWebhook(amb, salva.conexao);
    if (!segredoAtual || salva.contaMudou) {
      const segredo = segredoAtual ?? randomBytes(32).toString('base64url');
      try {
        await conector.registrarWebhook(cred, urlAviso(amb, conector.provedor, salva.conexao.publicoId), segredo, ctx);
        final = (await gravarSegredoWebhook(amb, salva.conexao, segredo)) ?? final;
      } catch {
        // Outra conta sem webhook registrado não pode manter o segredo da anterior como se estivesse configurada.
        if (segredoAtual) final = (await gravarSegredoWebhook(amb, salva.conexao, null)) ?? final;
      }
    }
  }
  return { conexao: serializarConexaoConector(conector, final, amb.urlPublicaApi, conector.provedor === 'picpay' && compradorGuardado(amb, final)), criada: salva.criada };
}

export async function desconectar(amb: AmbienteConector, lojaId: string, provedor: string): Promise<void> {
  if (!ehProvedorConectorPix(provedor)) throw new ErroApi(404, 'provedor_desconhecido', 'Provedor de pagamento desconhecido.');
  await desativarConexaoConector(amb, lojaId, provedor);
}

const urlAviso = (amb: Pick<AmbienteConector, 'urlPublicaApi'>, provedor: ProvedorConectorPix, publicoId: string): string =>
  `${(amb.urlPublicaApi ?? '').replace(/\/+$/, '')}${webhookPathConector(provedor, publicoId)}`;

// ---------- Máquina de estados ----------

/** Ordem de "idade" do status normalizado: uma resposta mais antiga não apaga o que já foi visto. */
function idadeStatus(status: string | null): number {
  if (status === 'estornada' || status === 'contestada') return 3;
  if (status === 'paga') return 2;
  if (status === 'expirada' || status === 'cancelada' || status === 'falhou') return 1;
  return 0;
}

/**
 * Próximo estado a partir do que o provedor informa. Nunca regride (mesmas regras do Mercado Pago):
 * criando/erro_provedor/aguardando → paga | divergente | expirada | cancelada;
 * expirada/cancelada → paga_tardia | divergente; paga/paga_tardia/divergente são finais.
 * `contaEsperada` é a conta da conexão ativa; o prazo de expiração é do PDV (o QR do provedor pode durar muito mais).
 */
export function decidirTransicaoConector(
  c: Pick<Cobranca, 'id' | 'estado' | 'alerta' | 'valorCentavos' | 'valorPagoCentavos' | 'pedidoProvedorId' | 'expiraEm'>,
  p: CobrancaNoProvedor,
  contaEsperada: string | null,
  agora: Date,
): Decisao {
  const manter = (motivo: string | null = null, alerta = c.alerta): Decisao => ({ estado: c.estado, alerta, valorPagoCentavos: c.valorPagoCentavos, motivo });
  const divergente = (motivo: string): Decisao => ({ estado: 'divergente', alerta: c.alerta, valorPagoCentavos: p.valorPagoCentavos, motivo });
  const posPagamento = p.status === 'estornada' || p.status === 'contestada';
  const alertaNovo = posPagamento ? `${p.status}/${p.statusBruto}` : c.alerta;
  if (FINAIS.includes(c.estado)) return manter(posPagamento ? 'estorno_ou_contestacao' : null, alertaNovo);
  // Estorno/contestação sem nunca termos visto a confirmação: só alerta o dono; não confirma nada.
  if (posPagamento) return manter('estorno_sem_confirmacao', alertaNovo);

  if (p.status === 'paga') {
    const mesmoId = c.pedidoProvedorId !== null && p.idProvedor.toLowerCase() === c.pedidoProvedorId.toLowerCase();
    if (!mesmoId || p.referenciaExterna !== c.id) return divergente('referencia_divergente');
    if (contaEsperada !== null && p.contaRecebedoraId !== contaEsperada) return divergente('conta_divergente');
    if (p.valorPagoCentavos === null) return manter('valor_pago_ausente');
    if (p.valorPagoCentavos !== c.valorCentavos || (p.valorCentavos !== null && p.valorCentavos !== c.valorCentavos)) return divergente('valor_divergente');
    const tardia = ENCERRADAS.includes(c.estado);
    return { estado: tardia ? 'paga_tardia' : 'paga', alerta: c.alerta, valorPagoCentavos: p.valorPagoCentavos, motivo: tardia ? 'pagamento_tardio' : null };
  }
  if (p.status === 'expirada' || p.status === 'cancelada' || p.status === 'falhou') {
    if (ENCERRADAS.includes(c.estado)) return manter();
    return { estado: p.status === 'expirada' ? 'expirada' : 'cancelada', alerta: c.alerta, valorPagoCentavos: c.valorPagoCentavos, motivo: null };
  }
  if (p.status === 'pendente') {
    if (c.estado === 'aguardando' && c.expiraEm && agora.getTime() >= c.expiraEm.getTime()) {
      return { estado: 'expirada', alerta: c.alerta, valorPagoCentavos: c.valorPagoCentavos, motivo: 'expirada_local' };
    }
    return manter();
  }
  return manter('status_desconhecido');
}

const detalheGravado = (p: CobrancaNoProvedor): string => (p.detalheBruto ? `${p.statusBruto}/${p.detalheBruto}` : p.statusBruto);

/** Aplica a resposta do provedor com a condição "estado e alerta iguais aos lidos"; em corrida, relê e decide de novo. */
async function aplicarResultado(amb: Pick<AmbienteConector, 'db' | 'relogio'>, inicial: Cobranca, p: CobrancaNoProvedor, origem: string, contaEsperada: string | null): Promise<Cobranca> {
  let c = inicial;
  for (let tentativa = 0; tentativa < 5; tentativa++) {
    const agora = amb.relogio.agora();
    const d = decidirTransicaoConector(c, p, contaEsperada, agora);
    const alerta = d.alerta ?? c.alerta;
    const mudou = d.estado !== c.estado || alerta !== c.alerta || d.valorPagoCentavos !== c.valorPagoCentavos;
    const confirmou = (d.estado === 'paga' || d.estado === 'paga_tardia') && c.pagaEm === null;
    const statusNovo = idadeStatus(p.status) >= idadeStatus(c.statusProvedor);
    const [nova] = await amb.db.update(cobrancasPagamento).set({
      estado: d.estado,
      alerta,
      valorPagoCentavos: d.valorPagoCentavos,
      ...(statusNovo ? { statusProvedor: p.status, detalheProvedor: detalheGravado(p) } : {}),
      consultadoEm: agora,
      proximaConsultaEm: proximaConsulta({ ...c, estado: d.estado }, agora),
      falhasConsulta: 0,
      ...(confirmou ? { pagaEm: agora } : {}),
      ...(mudou ? { atualizadoEm: agora } : {}),
    }).where(and(eq(cobrancasPagamento.id, c.id), eq(cobrancasPagamento.estado, c.estado),
      c.alerta === null ? isNull(cobrancasPagamento.alerta) : eq(cobrancasPagamento.alerta, c.alerta))).returning();
    if (nova) {
      if (mudou) {
        await registrarEvento(amb.db, nova, 'transicao', {
          origem, de: c.estado, para: d.estado, status: p.status, statusBruto: p.statusBruto, valorPagoCentavos: p.valorPagoCentavos, motivo: d.motivo, alerta,
        }, agora);
      } else if (d.motivo) {
        await registrarEventoAgrupado(amb.db, nova, 'observacao', `${d.motivo}:${p.status}`, { origem, status: p.status, statusBruto: p.statusBruto, motivo: d.motivo }, agora);
      }
      return nova;
    }
    c = await lerCobranca(amb.db, c.id);
  }
  throw new ErroApi(409, 'conflito_cobranca', 'A cobrança mudou durante a atualização. Tente novamente.');
}

/**
 * Consulta a cobrança no provedor e aplica. Falha não altera o estado: soma uma falha seguida, adia a próxima
 * conferência (recuo exponencial, `Retry-After`) e atualiza um único evento enquanto a falha se repetir.
 * Ao expirar pelo prazo do PDV, pede (sem insistir) o cancelamento no provedor para o QR deixar de valer.
 */
export async function consultarNoProvedor(amb: AmbienteConector, c: Cobranca, origem: string): Promise<{ cobranca: Cobranca; falha: FalhaConsultaConector | null }> {
  if (!c.pedidoProvedorId) return { cobranca: c, falha: null };
  try {
    const conector = conectorDe(amb, c.provedor);
    const { p, conta } = await comCredencial(amb, c.lojaId, conector, async (cred, conexao, ctx) => ({
      p: await conector.consultarCobranca(cred, { idProvedor: c.pedidoProvedorId, referenciaExterna: c.id }, ctx),
      conta: conexao.contaProvedorId,
    }));
    if (!p) throw new ErroConector('nao_encontrado');
    let cobranca = await aplicarResultado(amb, c, p, origem, conta);
    if (c.estado === 'aguardando' && cobranca.estado === 'expirada' && p.status === 'pendente' && conector.capacidades.cancelar) {
      cobranca = await encerrarNoProvedor(amb, conector, cobranca);
    }
    return { cobranca, falha: null };
  } catch (erro) {
    if (erro instanceof ErroApi && erro.status === 409 && erro.codigo === 'conflito_cobranca') throw erro;
    const falha = descreverFalha(erro);
    const agora = amb.relogio.agora();
    const atual = await lerCobranca(amb.db, c.id);
    const falhas = atual.falhasConsulta + 1;
    const [salva] = await amb.db.update(cobrancasPagamento)
      .set({ falhasConsulta: falhas, proximaConsultaEm: proximaConsulta(atual, agora, falhas, falha.repetirEmMs) })
      .where(and(eq(cobrancasPagamento.id, c.id), eq(cobrancasPagamento.estado, atual.estado))).returning();
    await registrarEventoAgrupado(amb.db, c, 'falha_consulta', `${falha.tipo}:${falha.status ?? ''}:${falha.codigo ?? ''}`, {
      origem, tipo: falha.tipo, status: falha.status, codigo: falha.codigo,
    }, agora);
    return { cobranca: salva ?? atual, falha: falha.tipo };
  }
}

/** Melhor esforço depois da expiração local: o resultado (inclusive "já foi paga") passa pelas mesmas regras. */
async function encerrarNoProvedor(amb: AmbienteConector, conector: ConectorPix, c: Cobranca): Promise<Cobranca> {
  try {
    const { p, conta } = await comCredencial(amb, c.lojaId, conector, async (cred, conexao, ctx) => {
      try {
        return { p: await conector.cancelarCobranca(cred, c.pedidoProvedorId!, ctx), conta: conexao.contaProvedorId };
      } catch (erro) {
        if (!(erro instanceof ErroConector) || !['nao_cancelavel', 'idempotencia_conflito'].includes(erro.tipo)) throw erro;
        return { p: await conector.consultarCobranca(cred, { idProvedor: c.pedidoProvedorId, referenciaExterna: c.id }, ctx), conta: conexao.contaProvedorId };
      }
    });
    return p ? await aplicarResultado(amb, await lerCobranca(amb.db, c.id), p, 'expiracao', conta) : c;
  } catch (erro) {
    if (erro instanceof ErroApi && erro.codigo === 'conflito_cobranca') throw erro;
    await registrarEvento(amb.db, c, 'falha_cancelamento', { origem: 'expiracao', ...descreverFalha(erro) }, amb.relogio.agora());
    return lerCobranca(amb.db, c.id);
  }
}

// ---------- Criação ----------

/** Chama o provedor sob uma trava curta; toda tentativa da mesma cobrança usa a mesma chave e o mesmo corpo. */
async function criarNoProvedor(amb: AmbienteConector, conector: ConectorPix, c: Cobranca): Promise<Cobranca> {
  const agora = amb.relogio.agora();
  const [travada] = await amb.db.update(cobrancasPagamento)
    .set({ leaseAte: new Date(agora.getTime() + LEASE_CRIACAO_MS), tentativas: sql`${cobrancasPagamento.tentativas} + 1` })
    .where(and(eq(cobrancasPagamento.id, c.id), inArray(cobrancasPagamento.estado, [...SEM_PEDIDO]),
      or(isNull(cobrancasPagamento.leaseAte), lte(cobrancasPagamento.leaseAte, agora))))
    .returning();
  // Outra requisição está criando agora: devolve o estado atual (`criando`); o app acompanha pela consulta.
  if (!travada) return lerCobranca(amb.db, c.id);
  try {
    const { pc, conta } = await comCredencial(amb, travada.lojaId, conector, async (cred, conexao, ctx) => {
      // Tentativa anterior sem resposta (erro, queda, trava vencida): o provedor pode já ter criado; consulta pela referência antes de recriar.
      if (travada.estado === 'erro_provedor' || travada.tentativas > 1) {
        const existente = await conector.consultarCobranca(cred, { idProvedor: null, referenciaExterna: travada.id }, ctx);
        if (existente) return { pc: existente, conta: conexao.contaProvedorId };
      }
      const criada = await conector.criarCobranca(cred, {
        cobrancaId: travada.id,
        chaveIdempotencia: travada.chaveIdempotencia,
        valorCentavos: travada.valorCentavos,
        expiraEm: travada.expiraEm ?? new Date(travada.criadoEm.getTime() + EXPIRACAO_PIX_MS),
        ...(travada.pedido.descricao ? { descricao: travada.pedido.descricao } : {}),
        urlAviso: amb.urlPublicaApi ? urlAviso(amb, conector.provedor, conexao.publicoId) : null,
      }, ctx);
      return { pc: criada, conta: conexao.contaProvedorId };
    });
    if (!pc.idProvedor || pc.idProvedor.length > 128 || (pc.referenciaExterna !== null && pc.referenciaExterna !== travada.id)) {
      throw new ErroConector('resposta_invalida');
    }
    const fim = amb.relogio.agora();
    const local = travada.expiraEm ?? new Date(travada.criadoEm.getTime() + EXPIRACAO_PIX_MS);
    const [salva] = await amb.db.update(cobrancasPagamento).set({
      estado: 'aguardando',
      pedidoProvedorId: pc.idProvedor,
      statusProvedor: pc.status,
      detalheProvedor: detalheGravado(pc),
      qrCode: pc.pix?.qrCode ?? null,
      qrCodeBase64: pc.pix?.qrCodeBase64 ?? null,
      ticketUrl: pc.pix?.ticketUrl ?? null,
      expiraEm: pc.expiraEm && pc.expiraEm < local ? pc.expiraEm : local,
      leaseAte: null,
      ultimoErro: null,
      consultadoEm: fim,
      proximaConsultaEm: new Date(fim.getTime() + INTERVALO_PENDENTE_MS),
      falhasConsulta: 0,
      atualizadoEm: fim,
    }).where(and(eq(cobrancasPagamento.id, travada.id), inArray(cobrancasPagamento.estado, [...SEM_PEDIDO]))).returning();
    if (!salva) return lerCobranca(amb.db, travada.id);
    await registrarEvento(amb.db, salva, 'pedido_criado', { tentativa: travada.tentativas, status: pc.status, statusBruto: pc.statusBruto, comQr: pc.pix !== null }, fim);
    // Se o provedor já devolver um estado final, aplica pelas mesmas regras.
    return aplicarResultado(amb, salva, pc, 'criacao', conta);
  } catch (erro) {
    if (erro instanceof ErroApi && erro.codigo === 'conflito_cobranca') throw erro;
    const falha = descreverFalha(erro);
    const fim = amb.relogio.agora();
    const [salva] = await amb.db.update(cobrancasPagamento)
      .set({ estado: 'erro_provedor', ultimoErro: falha.codigo ? `${falha.tipo}:${falha.codigo}` : falha.tipo, leaseAte: null, atualizadoEm: fim })
      .where(and(eq(cobrancasPagamento.id, travada.id), inArray(cobrancasPagamento.estado, [...SEM_PEDIDO]))).returning();
    await registrarEvento(amb.db, travada, 'falha_criacao', { tentativa: travada.tentativas, tipo: falha.tipo, status: falha.status, codigo: falha.codigo }, fim);
    // Falha de configuração (não do provedor): o dono precisa informar os dados do comprador ao conectar o PicPay.
    if (falha.tipo === 'invalido' && falha.codigo === 'comprador_nao_configurado') {
      throw new ErroApi(409, 'picpay_comprador_nao_configurado', 'Informe nome, e-mail e CPF/CNPJ do lojista na conexão do PicPay para gerar cobranças.');
    }
    return salva ?? lerCobranca(amb.db, travada.id);
  }
}

export async function criar(amb: AmbienteConector, sessao: SessaoAutenticada, provedor: string, req: {
  vendaId: string; pagamentoId: string; valorCentavos: number; meio?: 'pix' | 'cartao_credito' | 'cartao_debito'; descricao?: string; terminalPointId?: string;
}): Promise<{ cobranca: CobrancaPix; criada: boolean }> {
  const conector = conectorDe(amb, provedor);
  if ((req.meio ?? 'pix') !== 'pix' || req.terminalPointId) throw new ErroApi(400, 'meio_nao_suportado', 'Este provedor cobra apenas por Pix.');
  const conexao = await conexaoAtivaConector(amb.db, sessao.lojaId, conector.provedor);
  if (!conexao?.tokenEnvelope) throw semConexao();
  if (conexao.reautorizarDesde) throw credencialRecusada();
  const agora = amb.relogio.agora();
  const expiraEm = new Date(agora.getTime() + Math.min(EXPIRACAO_PIX_MS, conector.capacidades.expiracaoMaximaMs));
  const inseridas = await amb.db.insert(cobrancasPagamento).values({
    id: req.pagamentoId,
    contaId: sessao.contaId,
    lojaId: sessao.lojaId,
    conexaoId: conexao.id,
    vendaId: req.vendaId,
    operadorId: sessao.operadorId,
    aparelhoId: sessao.aparelhoId,
    provedor: conector.provedor,
    meio: 'pix',
    valorCentavos: req.valorCentavos,
    estado: 'criando',
    // Determinística: o reenvio do mesmo pagamento nunca cria uma segunda cobrança no provedor.
    chaveIdempotencia: `pdv-${conector.provedor}-${req.pagamentoId}`,
    // Fixado agora: toda nova tentativa reenvia o mesmo prazo.
    expiraEm,
    pedido: {
      valorCentavos: req.valorCentavos,
      referenciaExterna: req.pagamentoId,
      expiracao: expiraEm.toISOString(),
      pagadorEmail: '',
      pagadorPrimeiroNome: null,
      ...(req.descricao ? { descricao: req.descricao } : {}),
    },
    criadoEm: agora,
    atualizadoEm: agora,
  }).onConflictDoNothing().returning();
  const criada = inseridas.length === 1;
  const [atual] = await amb.db.select().from(cobrancasPagamento).where(eq(cobrancasPagamento.id, req.pagamentoId));
  if (!atual || atual.lojaId !== sessao.lojaId || atual.vendaId !== req.vendaId || atual.valorCentavos !== req.valorCentavos ||
      atual.provedor !== conector.provedor || atual.meio !== 'pix') {
    throw new ErroApi(409, 'cobranca_conflitante', 'Este pagamento já tem uma cobrança com outros dados.');
  }
  if (criada) await registrarEvento(amb.db, atual, 'criada', { valorCentavos: atual.valorCentavos }, agora);
  const final = SEM_PEDIDO.includes(atual.estado) ? await criarNoProvedor(amb, conector, atual) : atual;
  return { cobranca: serializarCobrancaConector(final), criada };
}

// ---------- Acompanhamento, cancelamento e estorno ----------

/** Consulta do app: volta ao provedor no máximo a cada `consultaMinimaMs` por cobrança. */
export async function acompanhar(amb: AmbienteConector, lojaId: string, id: string): Promise<CobrancaPix> {
  const c = await cobrancaDaLoja(amb.db, lojaId, id);
  if (c.estado !== 'aguardando' || !c.pedidoProvedorId) return serializarCobrancaConector(c);
  const agora = amb.relogio.agora();
  const limite = new Date(agora.getTime() - amb.consultaMinimaMs);
  const [travada] = await amb.db.update(cobrancasPagamento).set({ consultadoEm: agora })
    .where(and(eq(cobrancasPagamento.id, c.id), eq(cobrancasPagamento.estado, 'aguardando'),
      or(isNull(cobrancasPagamento.consultadoEm), lte(cobrancasPagamento.consultadoEm, limite))))
    .returning();
  if (!travada) return serializarCobrancaConector(c);
  return serializarCobrancaConector((await consultarNoProvedor(amb, travada, 'consulta_app')).cobranca);
}

/**
 * Venda abandonada. Provedor com cancelamento: pede o cancelamento da cobrança não paga; se ela já foi paga, vira `paga`
 * (e não cancelada). Sem cancelamento (ex.: QR que só expira): cancela só no PDV e a conciliação continua atenta a pagamento tardio.
 */
export async function cancelar(amb: AmbienteConector, lojaId: string, id: string): Promise<CobrancaPix> {
  const c = await cobrancaDaLoja(amb.db, lojaId, id);
  const conector = conectorDe(amb, c.provedor);
  if (FINAIS.includes(c.estado) || ENCERRADAS.includes(c.estado)) return serializarCobrancaConector(c);
  const agora = amb.relogio.agora();
  const cancelarLocal = async (estadosOrigem: EstadoCobrancaPix[], motivo: string, respeitarLease: boolean): Promise<Cobranca> => {
    const [salva] = await amb.db.update(cobrancasPagamento).set({ estado: 'cancelada', atualizadoEm: agora })
      .where(and(eq(cobrancasPagamento.id, c.id), inArray(cobrancasPagamento.estado, estadosOrigem),
        respeitarLease ? or(isNull(cobrancasPagamento.leaseAte), lte(cobrancasPagamento.leaseAte, agora)) : undefined))
      .returning();
    if (!salva) return lerCobranca(amb.db, c.id);
    await registrarEvento(amb.db, salva, 'transicao', { origem: 'cancelamento', de: c.estado, para: 'cancelada', motivo }, agora);
    return salva;
  };
  if (SEM_PEDIDO.includes(c.estado)) {
    if (c.leaseAte && c.leaseAte > agora) throw new ErroApi(409, 'cobranca_em_criacao', 'A cobrança ainda está sendo criada. Tente de novo em instantes.');
    return serializarCobrancaConector(await cancelarLocal([...SEM_PEDIDO], 'sem_cobranca_no_provedor', true));
  }
  if (!conector.capacidades.cancelar) return serializarCobrancaConector(await cancelarLocal(['aguardando'], 'provedor_sem_cancelamento', false));
  const idProvedor = c.pedidoProvedorId!;
  try {
    const { p, conta } = await comCredencial(amb, c.lojaId, conector, async (cred, conexao, ctx) => ({
      p: await conector.cancelarCobranca(cred, idProvedor, ctx), conta: conexao.contaProvedorId,
    }));
    return serializarCobrancaConector(await aplicarResultado(amb, c, p, 'cancelamento', conta));
  } catch (erro) {
    if (erro instanceof ErroApi) throw erro;
    const falha = descreverFalha(erro);
    await registrarEvento(amb.db, c, 'falha_cancelamento', { tipo: falha.tipo, status: falha.status, codigo: falha.codigo }, amb.relogio.agora());
    // Recusa do cancelamento: o estado verdadeiro vem da consulta (pode estar paga).
    if (['nao_cancelavel', 'idempotencia_conflito'].includes(falha.tipo)) {
      try {
        const { p, conta } = await comCredencial(amb, c.lojaId, conector, async (cred, conexao, ctx) => ({
          p: await conector.consultarCobranca(cred, { idProvedor, referenciaExterna: c.id }, ctx), conta: conexao.contaProvedorId,
        }));
        if (p) return serializarCobrancaConector(await aplicarResultado(amb, await lerCobranca(amb.db, c.id), p, 'cancelamento', conta));
      } catch { /* cai no 502 abaixo */ }
    }
    throw new ErroApi(502, 'provedor_indisponivel', 'O provedor não respondeu. A cobrança continua pendente; tente cancelar de novo.');
  }
}

/**
 * Estorno de cobrança paga (total ou parcial) pelo provedor, só nos conectores com `estornar`. A chave de idempotência
 * inclui o valor: repetir o mesmo pedido não estorna duas vezes. O estado verdadeiro volta da consulta seguinte (alerta de estorno).
 */
export async function estornar(amb: AmbienteConector, lojaId: string, id: string, req: { valorCentavos?: number } = {}): Promise<{ estornoId: string; status: 'pendente' | 'concluido' | 'recusado'; cobranca: CobrancaPix }> {
  const c = await cobrancaDaLoja(amb.db, lojaId, id);
  const conector = conectorDe(amb, c.provedor);
  if (!conector.capacidades.estornar || !conector.estornarCobranca) throw new ErroApi(409, 'estorno_indisponivel', 'Este provedor não permite estorno pelo PDV. Estorne no painel do provedor.');
  if ((c.estado !== 'paga' && c.estado !== 'paga_tardia') || !c.pedidoProvedorId) throw new ErroApi(409, 'cobranca_nao_paga', 'Só uma cobrança paga pode ser estornada.');
  const pago = c.valorPagoCentavos ?? c.valorCentavos;
  const valorCentavos = req.valorCentavos ?? pago;
  if (!Number.isSafeInteger(valorCentavos) || valorCentavos <= 0 || valorCentavos > pago) throw new ErroApi(400, 'valor_invalido', 'Valor de estorno inválido.');
  const idProvedor = c.pedidoProvedorId;
  const estornar = conector.estornarCobranca.bind(conector);
  let resultado;
  try {
    resultado = await comCredencial(amb, c.lojaId, conector, (cred, _conexao, ctx) =>
      estornar(cred, idProvedor, { valorCentavos, chaveIdempotencia: `pdv-${c.provedor}-estorno-${c.id}-${valorCentavos}` }, ctx));
  } catch (erro) {
    if (erro instanceof ErroApi) throw erro;
    const falha = descreverFalha(erro);
    await registrarEvento(amb.db, c, 'falha_estorno', { valorCentavos, tipo: falha.tipo, status: falha.status, codigo: falha.codigo }, amb.relogio.agora());
    if (falha.tipo === 'credencial_invalida') throw credencialRecusada();
    if (falha.tipo === 'invalido' || falha.tipo === 'nao_cancelavel' || falha.tipo === 'acesso_negado') throw new ErroApi(409, 'estorno_recusado', 'O provedor recusou o estorno. Confira no painel do provedor.');
    throw new ErroApi(502, 'provedor_indisponivel', 'O provedor não respondeu. Confira no painel antes de tentar de novo.');
  }
  await registrarEvento(amb.db, c, 'estorno', { valorCentavos, estornoId: resultado.estornoId, status: resultado.status }, amb.relogio.agora());
  const { cobranca } = await consultarNoProvedor(amb, await lerCobranca(amb.db, c.id), 'estorno');
  return { estornoId: resultado.estornoId, status: resultado.status, cobranca: serializarCobrancaConector(cobranca) };
}

// ---------- Webhook ----------

/**
 * Aviso de um conector. Não confia no corpo: autentica quando o provedor permite (segredo/assinatura) e SEMPRE consulta a cobrança.
 * Provedor ou conexão desconhecidos → 404; autenticação `invalido` → 401 (nada é gravado); `nao_verificavel` é aceito,
 * limitado pelo mesmo intervalo mínimo de consulta. Cobrança desconhecida → ignorado.
 */
export async function receberAviso(amb: AmbienteConector, provedor: string, publicoId: string, aviso: AvisoBruto): Promise<'ignorado' | 'consultado'> {
  const conector = amb.registro.obter(provedor);
  if (!conector || !PUBLICO_ID.test(publicoId)) throw new ErroApi(404, 'webhook_desconhecido', 'Webhook desconhecido.');
  const [conexao] = await amb.db.select().from(conexoesPagamento)
    .where(and(eq(conexoesPagamento.publicoId, publicoId), eq(conexoesPagamento.provedor, conector.provedor), eq(conexoesPagamento.ativa, true)));
  if (!conexao?.tokenEnvelope) throw new ErroApi(404, 'webhook_desconhecido', 'Webhook desconhecido.');
  let autenticacao: 'valido' | 'invalido' | 'nao_verificavel';
  try {
    autenticacao = conector.autenticarAviso(aviso, lerSegredoWebhook(amb, conexao), lerCredencial(amb, conexao));
  } catch {
    autenticacao = 'invalido';
  }
  if (autenticacao === 'invalido') throw new ErroApi(401, 'assinatura_invalida', 'Autenticação do aviso inválida.');
  let ref: ReturnType<ConectorPix['extrairReferencia']> = null;
  try { ref = conector.extrairReferencia(aviso); } catch { ref = null; }
  const cp = cobrancasPagamento;
  const filtros = [];
  if (ref?.idProvedor && ref.idProvedor.length <= 128) filtros.push(eq(cp.pedidoProvedorId, ref.idProvedor));
  if (ref?.referenciaExterna && UUID.test(ref.referenciaExterna)) filtros.push(eq(cp.id, ref.referenciaExterna.toLowerCase()));
  if (filtros.length === 0) return 'ignorado';
  const [c] = await amb.db.select().from(cp).where(and(eq(cp.lojaId, conexao.lojaId), eq(cp.provedor, conector.provedor), or(...filtros))).limit(1);
  if (!c) return 'ignorado';
  const agora = amb.relogio.agora();
  await registrarEventoAgrupado(amb.db, c, 'aviso_recebido', `aviso:${autenticacao}`, { autenticacao }, agora);
  // O mesmo limite da consulta do app: uma consulta a cada `consultaMinimaMs` por cobrança.
  const [travada] = await amb.db.update(cp).set({ consultadoEm: agora })
    .where(and(eq(cp.id, c.id), or(isNull(cp.consultadoEm), lte(cp.consultadoEm, new Date(agora.getTime() - amb.consultaMinimaMs)))))
    .returning();
  if (!travada) return 'ignorado';
  await consultarNoProvedor(amb, travada, 'webhook');
  return 'consultado';
}

// ---------- Conciliação (job) ----------

export interface ResumoConciliacaoConector {
  consultadas: number;
  confirmadas: number;
  encerradas: number;
  falhas: number;
}

/**
 * Aviso perdido, expiração e pagamento tardio dos conectores: confere as cobranças com `proximaConsultaEm` vencida, só dos
 * provedores habilitados (as do Mercado Pago/InfinitePay seguem nos jobs delas). No máximo 5 por loja e 50 por passada;
 * um 429 pula só a loja que o recebeu; erro numa cobrança não interrompe as outras; `deveParar` encerra a passada entre duas consultas.
 */
export async function conciliarCobrancasConector(amb: AmbienteConector, opcoes: { deveParar?: () => boolean } = {}): Promise<ResumoConciliacaoConector> {
  const resumo: ResumoConciliacaoConector = { consultadas: 0, confirmadas: 0, encerradas: 0, falhas: 0 };
  const provedores = amb.registro.provedores();
  if (provedores.length === 0) return resumo;
  const agora = amb.relogio.agora();
  const cp = cobrancasPagamento;
  const candidatas = amb.db.select({
    id: cp.id,
    proxima: cp.proximaConsultaEm,
    ordem: sql<number>`row_number() over (partition by ${cp.lojaId} order by ${cp.proximaConsultaEm} asc, ${cp.id} asc)`.as('ordem'),
  }).from(cp)
    .where(and(
      inArray(cp.provedor, provedores),
      inArray(cp.estado, ['aguardando', ...ENCERRADAS]),
      isNotNull(cp.pedidoProvedorId),
      lte(cp.proximaConsultaEm, agora),
    ))
    .as('candidatas');
  const fila = await amb.db.select({ id: candidatas.id }).from(candidatas)
    .where(lte(candidatas.ordem, POR_LOJA_CONCILIACAO)).orderBy(asc(candidatas.proxima), asc(candidatas.id)).limit(LOTE_CONCILIACAO);
  const lojasEmEspera = new Set<string>();
  for (const { id } of fila) {
    if (opcoes.deveParar?.()) break;
    try {
      const [c] = await amb.db.select().from(cp).where(eq(cp.id, id));
      if (!c || !c.proximaConsultaEm || lojasEmEspera.has(c.lojaId)) continue;
      const instante = amb.relogio.agora();
      if (instante.getTime() >= fimDaJanela(c)) {
        // Fim da janela de 24 h: para de conferir; o estado fica como está, visível ao dono.
        await amb.db.update(cp).set({ proximaConsultaEm: null }).where(and(eq(cp.id, c.id), eq(cp.proximaConsultaEm, c.proximaConsultaEm)));
        continue;
      }
      const [travada] = await amb.db.update(cp)
        .set({ consultadoEm: instante, proximaConsultaEm: new Date(instante.getTime() + TRAVA_CONSULTA_MS) })
        .where(and(eq(cp.id, c.id), eq(cp.estado, c.estado), eq(cp.proximaConsultaEm, c.proximaConsultaEm)))
        .returning();
      if (!travada) continue;
      resumo.consultadas += 1;
      const { cobranca, falha } = await consultarNoProvedor(amb, travada, 'conciliacao');
      if (falha) {
        resumo.falhas += 1;
        if (falha === 'limite') lojasEmEspera.add(c.lojaId);
        continue;
      }
      if (cobranca.estado !== travada.estado) {
        if (cobranca.estado === 'paga' || cobranca.estado === 'paga_tardia') resumo.confirmadas += 1;
        else resumo.encerradas += 1;
      }
    } catch {
      resumo.falhas += 1;
    }
  }
  return resumo;
}

// ---------- Sincronização da venda ----------

/**
 * Pix de um conector na venda: só com cobrança desta loja, `paga`, do mesmo provedor, venda, meio e valor, sem troco e
 * ainda não usada, sem alerta de estorno/contestação. Sem cobrança nesta loja → `pagamento_indisponivel` (nada se revela de outras lojas).
 * Chamada dentro da transação do push; trava a linha até o vínculo (o vínculo é `vincularCobrancas`, de `cobrancasPix.ts`).
 */
export async function validarPagamentoConector(tx: Db, lojaId: string, vendaId: string, p: PagamentoVenda): Promise<string | null> {
  const [c] = await tx.select().from(cobrancasPagamento)
    .where(and(eq(cobrancasPagamento.id, p.id), eq(cobrancasPagamento.lojaId, lojaId))).for('update');
  if (!c || c.meio !== p.meio) return 'pagamento_indisponivel';
  if (c.estado !== 'paga' || c.vendaId !== vendaId || c.valorCentavos !== p.valorCentavos || p.trocoCentavos !== 0 ||
      c.vinculadaEm !== null || c.alerta !== null || c.provedor !== p.provedor || !ehProvedorConectorPix(c.provedor)) return 'pagamento_nao_confirmado';
  return null;
}
