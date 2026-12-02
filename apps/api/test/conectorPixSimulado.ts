import { timingSafeEqual } from 'node:crypto';
import { z } from 'zod';
import {
  ErroConector, type AvisoBruto, type CobrancaNoProvedor, type ConectorPix, type CtxChamada, type EntradaCobranca, type ProvedorConector, type StatusNormalizado,
} from '../src/pagamentos/conectores/tipos';

/**
 * Conector Pix em memória para os testes do motor (sem rede). Imita o que o motor espera de um provedor real:
 * idempotência por chave (mesmo corpo → mesma cobrança; outro valor → conflito), cobrança visível só para a conta que a criou,
 * cancelamento só de cobrança pendente, estorno idempotente, aviso autenticado por segredo. Status, valores e contas são
 * programáveis, e as falhas (429, 401, timeout) podem ocorrer antes ou depois de a cobrança ser criada.
 */

export interface CredencialSimulada { chave: string; comprador?: { nome: string } }
export interface ReqSimulada { chave?: string; comprador?: { nome: string } }

export type OperacaoSimulada = 'validar' | 'criar' | 'consultar' | 'cancelar' | 'estornar' | 'webhook';

export interface CobrancaSimulada {
  idProvedor: string;
  /** O que o provedor guardou como referência; ajustável para simular divergência. */
  referenciaExterna: string | null;
  /** Referência/valor/conta que o provedor REPORTA nas consultas (por padrão, os verdadeiros). */
  valorCentavos: number | null;
  valorPagoCentavos: number | null;
  contaRecebedoraId: string | null;
  status: StatusNormalizado;
  expiraEm: Date;
  /** Conta dona da credencial que criou a cobrança. */
  contaDona: string;
  chaveIdempotencia: string | null;
  valorOriginal: number;
  estornos: { chave: string; valorCentavos: number }[];
}

export class ConectorPixSimulado implements ConectorPix<CredencialSimulada, ReqSimulada> {
  readonly schemaConexao = z.object({ chave: z.string().trim().min(8).max(400).optional(), comprador: z.object({ nome: z.string() }).optional() }).strict();
  readonly capacidades: ConectorPix['capacidades'] = { cancelar: true, estornar: true, webhook: 'automatico', expiracaoMaximaMs: 24 * 60 * 60_000 };
  /** Credencial válida → conta dona. */
  readonly contas = new Map<string, string>();
  readonly cobrancas = new Map<string, CobrancaSimulada>();
  readonly chamadas: { operacao: OperacaoSimulada; idProvedor?: string; referenciaExterna?: string; chave?: string }[] = [];
  readonly webhooks: { url: string; segredo: string; chave: string }[] = [];
  /** `nao_verificavel` simula provedores sem autenticação de aviso (como o PicPay). */
  modoAviso: 'segredo' | 'nao_verificavel' = 'segredo';
  /** Espera artificial na criação, para os testes de concorrência. */
  atrasoCriacaoMs = 0;
  falharRegistroWebhook = false;
  private readonly falhas: { operacao: OperacaoSimulada; erro: ErroConector; depoisDeCriar: boolean }[] = [];
  private contador = 0;

  constructor(readonly provedor: ProvedorConector = 'asaas') {}

  /** A próxima chamada da operação falha. Em `criar`, `depoisDeCriar` simula resposta perdida (o provedor criou e não respondeu). */
  falharProxima(operacao: OperacaoSimulada, erro: ErroConector, opcoes: { depoisDeCriar?: boolean } = {}): void {
    this.falhas.push({ operacao, erro, depoisDeCriar: opcoes.depoisDeCriar === true });
  }

  /** Cria uma cobrança diretamente (fixture de contrato e cenários de aviso). */
  semear(dados: { idProvedor?: string; referenciaExterna: string | null; valorCentavos: number; contaDona: string; status?: StatusNormalizado; expiraEm?: Date }): CobrancaSimulada {
    const idProvedor = dados.idProvedor ?? `SIM-${++this.contador}`;
    const c: CobrancaSimulada = {
      idProvedor, referenciaExterna: dados.referenciaExterna, valorCentavos: dados.valorCentavos, valorPagoCentavos: null, contaRecebedoraId: dados.contaDona,
      status: dados.status ?? 'pendente', expiraEm: dados.expiraEm ?? new Date('2030-01-01T00:00:00.000Z'), contaDona: dados.contaDona,
      chaveIdempotencia: null, valorOriginal: dados.valorCentavos, estornos: [],
    };
    this.cobrancas.set(idProvedor, c);
    return c;
  }

  /** Procura por id do provedor ou pela referência (id da cobrança do PDV). */
  achar(ref: string): CobrancaSimulada {
    const c = this.cobrancas.get(ref) ?? [...this.cobrancas.values()].find((x) => x.referenciaExterna === ref);
    if (!c) throw new Error(`Cobrança simulada inexistente: ${ref}`);
    return c;
  }

  /** O lojista (ou o cliente) pagou: por padrão, o valor exato na conta dona. */
  pagar(ref: string, opcoes: { valorCentavos?: number; contaRecebedoraId?: string | null } = {}): void {
    const c = this.achar(ref);
    c.status = 'paga';
    c.valorPagoCentavos = opcoes.valorCentavos ?? c.valorOriginal;
    if (opcoes.contaRecebedoraId !== undefined) c.contaRecebedoraId = opcoes.contaRecebedoraId;
  }

  definirStatus(ref: string, status: StatusNormalizado): void {
    this.achar(ref).status = status;
  }

  chamadasDe(operacao: OperacaoSimulada): number {
    return this.chamadas.filter((c) => c.operacao === operacao).length;
  }

  private visao(c: CobrancaSimulada): CobrancaNoProvedor {
    return {
      idProvedor: c.idProvedor,
      referenciaExterna: c.referenciaExterna,
      status: c.status,
      statusBruto: c.status.toUpperCase(),
      detalheBruto: null,
      valorCentavos: c.valorCentavos,
      valorPagoCentavos: c.status === 'paga' || c.status === 'estornada' || c.status === 'contestada' ? c.valorPagoCentavos : null,
      pix: c.status === 'pendente' ? { qrCode: `00020126SIM${c.idProvedor}`, qrCodeBase64: null, ticketUrl: null } : null,
      expiraEm: c.expiraEm,
      contaRecebedoraId: c.contaRecebedoraId,
    };
  }

  private exigir(cred: CredencialSimulada, operacao: OperacaoSimulada, extra: { idProvedor?: string; referenciaExterna?: string; chave?: string } = {}): string {
    this.chamadas.push({ operacao, ...extra });
    const conta = this.contas.get(cred.chave);
    if (!conta) throw new ErroConector('credencial_invalida', 401, 'invalid_access_token');
    return conta;
  }

  private proximaFalha(operacao: OperacaoSimulada, depoisDeCriar: boolean): ErroConector | null {
    const i = this.falhas.findIndex((f) => f.operacao === operacao && f.depoisDeCriar === depoisDeCriar);
    return i < 0 ? null : this.falhas.splice(i, 1)[0]!.erro;
  }

  montarCredencial(req: ReqSimulada, atual: CredencialSimulada | null): CredencialSimulada {
    const chave = req.chave ?? atual?.chave;
    if (!chave) throw new Error('Chave ausente.');
    const comprador = req.comprador ?? atual?.comprador;
    return { chave, ...(comprador ? { comprador } : {}) };
  }

  async validarCredencial(cred: CredencialSimulada) {
    const conta = this.exigir(cred, 'validar');
    const falha = this.proximaFalha('validar', false);
    if (falha) throw falha;
    return { contaProvedorId: conta, ambiente: 'sandbox' as const, rotulo: `Loja Simulada ${conta}` };
  }

  async registrarWebhook(cred: CredencialSimulada, url: string, segredo: string): Promise<void> {
    if (this.falharRegistroWebhook) throw new ErroConector('indisponivel');
    this.webhooks.push({ url, segredo, chave: cred.chave });
  }

  async criarCobranca(cred: CredencialSimulada, e: EntradaCobranca, _ctx?: CtxChamada): Promise<CobrancaNoProvedor> {
    const conta = this.exigir(cred, 'criar', { chave: e.chaveIdempotencia, referenciaExterna: e.cobrancaId });
    const antes = this.proximaFalha('criar', false);
    if (antes) throw antes;
    if (this.atrasoCriacaoMs > 0) await new Promise((ok) => setTimeout(ok, this.atrasoCriacaoMs));
    const idExistente = [...this.cobrancas.values()].find((c) => c.chaveIdempotencia === e.chaveIdempotencia && c.contaDona === conta);
    if (idExistente && idExistente.valorOriginal !== e.valorCentavos) throw new ErroConector('idempotencia_conflito', 409);
    const c = idExistente ?? this.semear({ referenciaExterna: e.cobrancaId, valorCentavos: e.valorCentavos, contaDona: conta, expiraEm: e.expiraEm });
    c.chaveIdempotencia = e.chaveIdempotencia;
    const depois = this.proximaFalha('criar', true);
    if (depois) throw depois;
    return this.visao(c);
  }

  async consultarCobranca(cred: CredencialSimulada, ref: { idProvedor: string | null; referenciaExterna: string }): Promise<CobrancaNoProvedor | null> {
    const conta = this.exigir(cred, 'consultar', { ...(ref.idProvedor ? { idProvedor: ref.idProvedor } : {}), referenciaExterna: ref.referenciaExterna });
    const falha = this.proximaFalha('consultar', false);
    if (falha) throw falha;
    const c = (ref.idProvedor ? this.cobrancas.get(ref.idProvedor) : undefined)
      ?? [...this.cobrancas.values()].find((x) => x.referenciaExterna === ref.referenciaExterna);
    return c && c.contaDona === conta ? this.visao(c) : null;
  }

  async cancelarCobranca(cred: CredencialSimulada, idProvedor: string): Promise<CobrancaNoProvedor> {
    const conta = this.exigir(cred, 'cancelar', { idProvedor });
    const falha = this.proximaFalha('cancelar', false);
    if (falha) throw falha;
    const c = this.cobrancas.get(idProvedor);
    if (!c || c.contaDona !== conta) throw new ErroConector('nao_encontrado', 404);
    if (c.status === 'pendente') c.status = 'cancelada';
    else if (c.status !== 'cancelada' && c.status !== 'expirada') throw new ErroConector('nao_cancelavel', 400);
    return this.visao(c);
  }

  async estornarCobranca(cred: CredencialSimulada, idProvedor: string, e: { valorCentavos: number; chaveIdempotencia: string }) {
    const conta = this.exigir(cred, 'estornar', { idProvedor, chave: e.chaveIdempotencia });
    const falha = this.proximaFalha('estornar', false);
    if (falha) throw falha;
    const c = this.cobrancas.get(idProvedor);
    if (!c || c.contaDona !== conta) throw new ErroConector('nao_encontrado', 404);
    if (c.status !== 'paga') throw new ErroConector('invalido', 400);
    if (!c.estornos.some((x) => x.chave === e.chaveIdempotencia)) {
      c.estornos.push({ chave: e.chaveIdempotencia, valorCentavos: e.valorCentavos });
      if (c.estornos.reduce((s, x) => s + x.valorCentavos, 0) >= (c.valorPagoCentavos ?? 0)) c.status = 'estornada';
    }
    return { estornoId: `EST-${c.idProvedor}-${e.valorCentavos}`, status: 'concluido' as const };
  }

  autenticarAviso(a: AvisoBruto, segredo: string | null): 'valido' | 'invalido' | 'nao_verificavel' {
    if (this.modoAviso === 'nao_verificavel') return 'nao_verificavel';
    const token = a.cabecalhos['x-sim-token'];
    if (!segredo || !token) return 'invalido';
    const a1 = Buffer.from(token);
    const a2 = Buffer.from(segredo);
    return a1.length === a2.length && timingSafeEqual(a1, a2) ? 'valido' : 'invalido';
  }

  extrairReferencia(a: AvisoBruto): { idProvedor?: string; referenciaExterna?: string } | null {
    const corpo = a.corpo as { id?: unknown; ref?: unknown } | null;
    if (!corpo || typeof corpo !== 'object') return null;
    return {
      ...(typeof corpo.id === 'string' ? { idProvedor: corpo.id } : {}),
      ...(typeof corpo.ref === 'string' ? { referenciaExterna: corpo.ref } : {}),
    };
  }

  /**
   * Aviso como o provedor o enviaria. O corpo afirma `paga` mesmo quando não é: o motor nunca confia nele.
   * `segredo: null` omite o cabeçalho de autenticação.
   */
  aviso(ref: string, segredo: string | null, extras: { corpo?: unknown } = {}): AvisoBruto {
    const c = this.achar(ref);
    const corpo = extras.corpo ?? { id: c.idProvedor, ref: c.referenciaExterna, status: 'PAGA' };
    return { cabecalhos: segredo ? { 'x-sim-token': segredo } : {}, corpoBruto: JSON.stringify(corpo), corpo, consulta: {} };
  }

  /** Segredo registrado no webhook da última conexão. */
  get ultimoSegredo(): string | null {
    return this.webhooks.at(-1)?.segredo ?? null;
  }
}
