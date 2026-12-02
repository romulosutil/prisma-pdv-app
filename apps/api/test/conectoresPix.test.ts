import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { randomBytes } from 'node:crypto';
import { asc, eq } from 'drizzle-orm';
import { gerarId, type PagamentoVenda } from '@pdv/shared';
import type { Conexao } from '../src/db/conexao';
import * as schema from '../src/db/schema';
import type { ConfigPagamentos } from '../src/deps';
import { ErroApi } from '../src/erros';
import { criarCifradorPagamentos } from '../src/pagamentos/cifrador';
import { criarRegistro } from '../src/pagamentos/conectores/registro';
import { ErroConector } from '../src/pagamentos/conectores/tipos';
import { vincularCobrancas } from '../src/servicos/cobrancasPix';
import * as motor from '../src/servicos/cobrancasConector';
import { abrirBanco, contaEmTeste, criarAmbiente, NUMEROS, type Ambiente } from './ajuda';
import { ConectorPixSimulado } from './conectorPixSimulado';
import { AGORA_CONTRATO, CONTA_CONTRATO, ENTRADA_CONTRATO, ID_PROVEDOR_CONTRATO, contratoConectorPix, type CenarioContrato } from './contratoConectorPix';
import { ProvedorMercadoPagoSimulado } from './provedorMercadoPagoSimulado';

// Credenciais fictícias.
const CHAVE_A = 'chave-simulada-loja-a-0001';
const CHAVE_B = 'chave-simulada-loja-b-0002';
const CHAVE_CIFRA = randomBytes(32).toString('base64');

type Conta = Awaited<ReturnType<typeof contaEmTeste>>;

let banco: Conexao;
let amb: Ambiente;
let sim: ConectorPixSimulado;
let config: ConfigPagamentos;
let eng: motor.AmbienteConector;

beforeAll(async () => { banco = await abrirBanco(); });
afterAll(async () => { await banco.fechar(); });
beforeEach(async () => {
  sim = new ConectorPixSimulado('asaas');
  sim.contas.set(CHAVE_A, 'conta-a').set(CHAVE_B, 'conta-b');
  config = {
    cifrador: criarCifradorPagamentos(CHAVE_CIFRA), mercadoPago: new ProvedorMercadoPagoSimulado(), pagadorEmail: 'pagador@exemplo.com.br',
    conectoresPix: [sim], urlPublicaApi: 'https://api.exemplo.com.br',
  };
  amb = await criarAmbiente(banco, undefined, [], undefined, { pagamentos: config });
  eng = motor.ambienteConector({ db: amb.db, relogio: amb.relogio, pagamentos: config });
});
afterEach(async () => { await amb.fechar(); });

const sessao = (c: Conta) => ({ contaId: c.contaId, lojaId: c.lojaId, operadorId: c.operadorId, aparelhoId: c.aparelhoId });
const avancarMs = (ms: number) => amb.relogio.definir(new Date(amb.relogio.agora().getTime() + ms));

async function lojaConectada(chave = CHAVE_A): Promise<Conta> {
  // Cada loja usa um cartão: o teste grátis é único por cartão.
  const c = await contaEmTeste(amb, 'pro', chave === CHAVE_A ? NUMEROS.aprova : NUMEROS.outroAprova);
  await motor.conectar(eng, sessao(c), 'asaas', { chave });
  return c;
}

async function cobrar(c: Conta, dados: { vendaId?: string; pagamentoId?: string; valorCentavos?: number } = {}) {
  const pedido = { vendaId: dados.vendaId ?? gerarId(), pagamentoId: dados.pagamentoId ?? gerarId(), valorCentavos: dados.valorCentavos ?? 700 };
  return { ...(await motor.criar(eng, sessao(c), 'asaas', pedido)), pedido };
}

const linha = async (id: string) => (await amb.db.select().from(schema.cobrancasPagamento).where(eq(schema.cobrancasPagamento.id, id)))[0]!;
const eventos = async (id: string) => amb.db.select().from(schema.eventosCobrancaPagamento)
  .where(eq(schema.eventosCobrancaPagamento.cobrancaId, id)).orderBy(asc(schema.eventosCobrancaPagamento.criadoEm));
const conexaoDe = async (c: Conta) => (await amb.db.select().from(schema.conexoesPagamento).where(eq(schema.conexoesPagamento.lojaId, c.lojaId)))[0]!;
const acompanhar = async (c: Conta, id: string) => { avancarMs(3000); return motor.acompanhar(eng, c.lojaId, id); };
/** Só o aviso reconsulta cobranças já finais (estorno/contestação depois da confirmação). */
const avisar = async (c: Conta, id: string) => {
  avancarMs(3000);
  const publico = (await conexaoDe(c)).publicoId;
  return motor.receberAviso(eng, 'asaas', publico, sim.aviso(id, sim.webhooks.find((w) => w.url.endsWith(publico))!.segredo));
};

/** Cobrança já confirmada pelo provedor e aplicada pelo motor. */
async function cobrancaPaga(c: Conta, valorCentavos = 700) {
  const r = await cobrar(c, { valorCentavos });
  sim.pagar(r.pedido.pagamentoId);
  const atual = await acompanhar(c, r.pedido.pagamentoId);
  expect(atual.estado).toBe('paga');
  return r.pedido;
}

describe('conexão', () => {
  it('valida no provedor, grava a credencial cifrada e registra o webhook com um segredo do PDV', async () => {
    const c = await contaEmTeste(amb, 'pro');
    const { conexao, criada } = await motor.conectar(eng, sessao(c), 'asaas', { chave: CHAVE_A });
    expect(criada).toBe(true);
    const linhaConexao = await conexaoDe(c);
    expect(conexao).toMatchObject({
      provedor: 'asaas', conectada: true, ambiente: 'sandbox', credencialRecusadaDesde: null, capacidades: { cancelar: true, estornar: true },
      webhook: { modo: 'automatico', path: `/webhooks/pdv-pix/asaas/${linhaConexao.publicoId}`, configurado: true },
    });
    expect(conexao.contaRotulo).toBe('Lo***-a');
    expect(sim.webhooks).toHaveLength(1);
    expect(sim.webhooks[0]!.url).toBe(`https://api.exemplo.com.br/webhooks/pdv-pix/asaas/${linhaConexao.publicoId}`);
    expect(sim.webhooks[0]!.segredo.length).toBeGreaterThanOrEqual(32);
    expect(linhaConexao).toMatchObject({ modo: 'token', ativa: true, provedor: 'asaas', contaProvedorId: 'conta-a', liveMode: false });
    // Nada em claro no banco nem na resposta.
    const guardado = JSON.stringify(linhaConexao);
    expect(guardado).not.toContain(CHAVE_A);
    expect(guardado).not.toContain(sim.webhooks[0]!.segredo);
    expect(JSON.stringify(conexao)).not.toContain(CHAVE_A);
    expect(await motor.estado(eng, c.lojaId, 'asaas')).toEqual(conexao);
  });

  it('recusa credencial inválida (400) e indisponibilidade na validação (502) sem gravar nada', async () => {
    const c = await contaEmTeste(amb, 'pro');
    await expect(motor.conectar(eng, sessao(c), 'asaas', { chave: 'chave-simulada-desconhecida' })).rejects.toMatchObject({ status: 400, codigo: 'credencial_invalida' });
    sim.falharProxima('validar', new ErroConector('indisponivel'));
    await expect(motor.conectar(eng, sessao(c), 'asaas', { chave: CHAVE_A })).rejects.toMatchObject({ status: 502, codigo: 'provedor_indisponivel' });
    await expect(motor.conectar(eng, sessao(c), 'asaas', { chave: 'curta', extra: true })).rejects.toMatchObject({ status: 400, codigo: 'requisicao_invalida' });
    expect(await amb.db.select().from(schema.conexoesPagamento)).toHaveLength(0);
    expect((await motor.estado(eng, c.lojaId, 'asaas')).conectada).toBe(false);
  });

  it('provedor desconhecido ou não habilitado neste servidor → 404', async () => {
    const c = await contaEmTeste(amb, 'pro');
    for (const provedor of ['efi', 'picpay', 'mercadopago']) {
      await expect(motor.conectar(eng, sessao(c), provedor, { chave: CHAVE_A }), provedor).rejects.toMatchObject({ status: 404, codigo: 'provedor_desconhecido' });
      await expect(motor.estado(eng, c.lojaId, provedor), provedor).rejects.toMatchObject({ status: 404 });
    }
    await expect(motor.desconectar(eng, c.lojaId, 'efi')).rejects.toMatchObject({ status: 404 });
    expect(await motor.estados(eng, c.lojaId)).toHaveLength(1);
  });

  it('reconexão da mesma conta mantém a conexão, a URL e o segredo do webhook; campos omitidos mantêm os atuais', async () => {
    const c = await lojaConectada();
    const antes = await conexaoDe(c);
    const segredo = sim.ultimoSegredo;
    const { conexao, criada } = await motor.conectar(eng, sessao(c), 'asaas', {});
    expect(criada).toBe(false);
    const depois = await conexaoDe(c);
    expect(depois.id).toBe(antes.id);
    expect(depois.publicoId).toBe(antes.publicoId);
    expect(sim.webhooks).toHaveLength(1);
    expect(conexao.webhook.configurado).toBe(true);
    expect(conexao.webhook.path).toBe(`/webhooks/pdv-pix/asaas/${antes.publicoId}`);
    // Mesmo segredo: o aviso autenticado com ele continua valendo.
    const r = await cobrar(c);
    avancarMs(3000);
    expect(await motor.receberAviso(eng, 'asaas', antes.publicoId, sim.aviso(r.pedido.pagamentoId, segredo))).toBe('consultado');
  });

  it('falha ao registrar o webhook não impede a conexão e aparece como não configurado', async () => {
    sim.falharRegistroWebhook = true;
    const c = await contaEmTeste(amb, 'pro');
    const { conexao } = await motor.conectar(eng, sessao(c), 'asaas', { chave: CHAVE_A });
    expect(conexao.conectada).toBe(true);
    expect(conexao.webhook.configurado).toBe(false);
    expect((await conexaoDe(c)).segredoWebhookEnvelope).toBeNull();
  });

  it('desconectar apaga a credencial e o segredo e mantém o histórico das cobranças', async () => {
    const c = await lojaConectada();
    const { pedido } = await cobrar(c);
    await motor.desconectar(eng, c.lojaId, 'asaas');
    const l = await conexaoDe(c);
    expect(l).toMatchObject({ ativa: false, tokenEnvelope: null, segredoWebhookEnvelope: null });
    expect((await motor.estado(eng, c.lojaId, 'asaas')).conectada).toBe(false);
    expect((await linha(pedido.pagamentoId)).estado).toBe('aguardando');
    await expect(cobrar(c)).rejects.toMatchObject({ status: 409, codigo: 'conector_nao_conectado' });
  });

  it('sem PDV_PAGAMENTOS_CHAVE o motor responde 503', async () => {
    expect(() => motor.ambienteConector({ db: amb.db, relogio: amb.relogio, pagamentos: { ...config, cifrador: null } })).toThrow(ErroApi);
    expect(() => motor.ambienteConector({ db: amb.db, relogio: amb.relogio })).toThrow(expect.objectContaining({ status: 503, codigo: 'pagamentos_indisponiveis' }));
  });

  it('o registro recusa conector duplicado', () => {
    expect(() => criarRegistro([sim, new ConectorPixSimulado('asaas')])).toThrow(/duplicado/);
    expect(criarRegistro([sim, new ConectorPixSimulado('picpay')]).provedores()).toEqual(['asaas', 'picpay']);
  });
});

describe('criação', () => {
  it('cria a cobrança no provedor com a chave determinística e devolve o QR', async () => {
    const c = await lojaConectada();
    const { cobranca, criada, pedido } = await cobrar(c);
    expect(criada).toBe(true);
    expect(cobranca).toMatchObject({ id: pedido.pagamentoId, estado: 'aguardando', valorCentavos: 700, provedor: 'asaas', meio: 'pix', valorPagoCentavos: null, alerta: null });
    expect(cobranca.pix?.qrCode).toContain('SIM-');
    const l = await linha(pedido.pagamentoId);
    expect(l).toMatchObject({ chaveIdempotencia: `pdv-asaas-${pedido.pagamentoId}`, provedor: 'asaas', statusProvedor: 'pendente' });
    expect(l.pedidoProvedorId).toBe(sim.achar(pedido.pagamentoId).idProvedor);
    expect(l.proximaConsultaEm).not.toBeNull();
    expect(sim.chamadas.find((x) => x.operacao === 'criar')!.chave).toBe(`pdv-asaas-${pedido.pagamentoId}`);
    // O prazo é do PDV: 30 min, mesmo que o provedor aceite mais.
    expect(cobranca.expiraEm).toBe(new Date(amb.relogio.agora().getTime() + 30 * 60_000).toISOString());
  });

  it('criação repetida devolve a mesma cobrança sem chamar o provedor de novo', async () => {
    const c = await lojaConectada();
    const primeira = await cobrar(c);
    const segunda = await motor.criar(eng, sessao(c), 'asaas', primeira.pedido);
    expect(segunda.criada).toBe(false);
    expect(segunda.cobranca.id).toBe(primeira.cobranca.id);
    expect(segunda.cobranca.pix?.qrCode).toBe(primeira.cobranca.pix?.qrCode);
    expect(sim.chamadasDe('criar')).toBe(1);
    expect(sim.cobrancas.size).toBe(1);
    // Mesmos ids com outros dados: conflito.
    await expect(motor.criar(eng, sessao(c), 'asaas', { ...primeira.pedido, valorCentavos: 701 })).rejects.toMatchObject({ status: 409, codigo: 'cobranca_conflitante' });
    await expect(motor.criar(eng, sessao(c), 'asaas', { ...primeira.pedido, vendaId: gerarId() })).rejects.toMatchObject({ status: 409, codigo: 'cobranca_conflitante' });
  });

  it('só Pix, sem maquininha, e só com a loja conectada e a credencial aceita', async () => {
    const c = await contaEmTeste(amb, 'pro');
    const base = { vendaId: gerarId(), pagamentoId: gerarId(), valorCentavos: 700 };
    await expect(motor.criar(eng, sessao(c), 'asaas', base)).rejects.toMatchObject({ status: 409, codigo: 'conector_nao_conectado' });
    await motor.conectar(eng, sessao(c), 'asaas', { chave: CHAVE_A });
    await expect(motor.criar(eng, sessao(c), 'asaas', { ...base, meio: 'cartao_credito' })).rejects.toMatchObject({ status: 400, codigo: 'meio_nao_suportado' });
    await expect(motor.criar(eng, sessao(c), 'asaas', { ...base, terminalPointId: 'PAX-1' })).rejects.toMatchObject({ status: 400, codigo: 'meio_nao_suportado' });
    await expect(motor.criar(eng, sessao(c), 'efi', base)).rejects.toMatchObject({ status: 404 });
    expect(await amb.db.select().from(schema.cobrancasPagamento)).toHaveLength(0);
  });

  it('arrendamento: duas criações simultâneas chamam o provedor uma única vez', async () => {
    const c = await lojaConectada();
    sim.atrasoCriacaoMs = 60;
    const pedido = { vendaId: gerarId(), pagamentoId: gerarId(), valorCentavos: 700 };
    const [a, b] = await Promise.all([motor.criar(eng, sessao(c), 'asaas', pedido), motor.criar(eng, sessao(c), 'asaas', pedido)]);
    expect([a.cobranca.estado, b.cobranca.estado].sort()).toEqual(['aguardando', 'criando']);
    expect(sim.chamadasDe('criar')).toBe(1);
    expect(sim.cobrancas.size).toBe(1);
    expect((await linha(pedido.pagamentoId)).estado).toBe('aguardando');
  });

  it('resposta perdida: o provedor criou e a resposta não chegou; a nova tentativa recupera pela referência sem duplicar', async () => {
    const c = await lojaConectada();
    sim.falharProxima('criar', new ErroConector('indisponivel'), { depoisDeCriar: true });
    const primeira = await cobrar(c);
    expect(primeira.cobranca.estado).toBe('erro_provedor');
    expect(primeira.cobranca.pix).toBeNull();
    expect(sim.cobrancas.size).toBe(1);
    const segunda = await motor.criar(eng, sessao(c), 'asaas', primeira.pedido);
    expect(segunda.cobranca.estado).toBe('aguardando');
    expect(segunda.cobranca.pix?.qrCode).toBeTruthy();
    expect(sim.cobrancas.size).toBe(1);
    expect(sim.chamadasDe('criar')).toBe(1);
    expect((await linha(primeira.pedido.pagamentoId)).pedidoProvedorId).toBe(sim.achar(primeira.pedido.pagamentoId).idProvedor);
    const tipos = (await eventos(primeira.pedido.pagamentoId)).map((e) => e.tipo);
    expect(tipos).toContain('falha_criacao');
    expect(tipos).toContain('pedido_criado');
  });

  it('falha antes de criar: erro_provedor e nova tentativa cria normalmente', async () => {
    const c = await lojaConectada();
    sim.falharProxima('criar', new ErroConector('limite', 429, null, 60_000));
    const primeira = await cobrar(c);
    expect(primeira.cobranca.estado).toBe('erro_provedor');
    expect(sim.cobrancas.size).toBe(0);
    expect((await linha(primeira.pedido.pagamentoId)).ultimoErro).toBe('limite');
    const segunda = await motor.criar(eng, sessao(c), 'asaas', primeira.pedido);
    expect(segunda.cobranca.estado).toBe('aguardando');
    expect(sim.cobrancas.size).toBe(1);
  });

  it('conector sem comprador configurado: 409 picpay_comprador_nao_configurado e a nova tentativa funciona depois', async () => {
    const c = await lojaConectada();
    sim.falharProxima('criar', new ErroConector('invalido', null, 'comprador_nao_configurado'));
    const pedido = { vendaId: gerarId(), pagamentoId: gerarId(), valorCentavos: 700 };
    await expect(motor.criar(eng, sessao(c), 'asaas', pedido)).rejects.toMatchObject({ status: 409, codigo: 'picpay_comprador_nao_configurado' });
    expect((await linha(pedido.pagamentoId)).estado).toBe('erro_provedor');
    expect((await linha(pedido.pagamentoId)).ultimoErro).toBe('invalido:comprador_nao_configurado');
    expect((await motor.criar(eng, sessao(c), 'asaas', pedido)).cobranca.estado).toBe('aguardando');
  });

  it('o corpo da cobrança vai sempre igual: prazo fixado na primeira tentativa', async () => {
    const c = await lojaConectada();
    sim.falharProxima('criar', new ErroConector('indisponivel'));
    const primeira = await cobrar(c);
    const expira = (await linha(primeira.pedido.pagamentoId)).expiraEm!.getTime();
    avancarMs(20_000);
    await motor.criar(eng, sessao(c), 'asaas', primeira.pedido);
    expect(sim.achar(primeira.pedido.pagamentoId).expiraEm.getTime()).toBe(expira);
  });
});

describe('aviso (webhook) e consulta', () => {
  it('aviso autêntico de pagamento: reconsulta o provedor e confirma; aviso repetido não muda nada', async () => {
    const c = await lojaConectada();
    const { pedido } = await cobrar(c);
    const publico = (await conexaoDe(c)).publicoId;
    sim.pagar(pedido.pagamentoId);
    avancarMs(3000);
    expect(await motor.receberAviso(eng, 'asaas', publico, sim.aviso(pedido.pagamentoId, sim.ultimoSegredo))).toBe('consultado');
    const l = await linha(pedido.pagamentoId);
    expect(l).toMatchObject({ estado: 'paga', valorPagoCentavos: 700, statusProvedor: 'paga', alerta: null });
    expect(l.pagaEm).not.toBeNull();
    avancarMs(3000);
    await motor.receberAviso(eng, 'asaas', publico, sim.aviso(pedido.pagamentoId, sim.ultimoSegredo));
    expect((await linha(pedido.pagamentoId)).pagaEm).toEqual(l.pagaEm);
    expect((await eventos(pedido.pagamentoId)).filter((e) => e.tipo === 'transicao' && (e.dados as any).para === 'paga')).toHaveLength(1);
  });

  it('aviso "pago" forjado com o provedor ainda pendente continua aguardando', async () => {
    const c = await lojaConectada();
    const { pedido } = await cobrar(c);
    const publico = (await conexaoDe(c)).publicoId;
    avancarMs(3000);
    const forjado = sim.aviso(pedido.pagamentoId, sim.ultimoSegredo, { corpo: { id: sim.achar(pedido.pagamentoId).idProvedor, ref: pedido.pagamentoId, status: 'PAGA', valor: 700 } });
    expect(await motor.receberAviso(eng, 'asaas', publico, forjado)).toBe('consultado');
    expect(sim.chamadasDe('consultar')).toBe(1);
    expect(await linha(pedido.pagamentoId)).toMatchObject({ estado: 'aguardando', pagaEm: null, valorPagoCentavos: null });
  });

  it('assinatura inválida ou ausente → 401, sem consultar nem gravar nada; conexão e provedor desconhecidos → 404', async () => {
    const c = await lojaConectada();
    const { pedido } = await cobrar(c);
    const publico = (await conexaoDe(c)).publicoId;
    sim.pagar(pedido.pagamentoId);
    avancarMs(3000);
    const antes = await linha(pedido.pagamentoId);
    const eventosAntes = (await eventos(pedido.pagamentoId)).length;
    for (const segredo of ['segredo-errado-qualquer-00000000', null]) {
      await expect(motor.receberAviso(eng, 'asaas', publico, sim.aviso(pedido.pagamentoId, segredo))).rejects.toMatchObject({ status: 401, codigo: 'assinatura_invalida' });
    }
    expect(sim.chamadasDe('consultar')).toBe(0);
    expect(await linha(pedido.pagamentoId)).toEqual(antes);
    expect(await eventos(pedido.pagamentoId)).toHaveLength(eventosAntes);
    const aviso = sim.aviso(pedido.pagamentoId, sim.ultimoSegredo);
    await expect(motor.receberAviso(eng, 'asaas', 'a'.repeat(43), aviso)).rejects.toMatchObject({ status: 404 });
    await expect(motor.receberAviso(eng, 'asaas', 'curto', aviso)).rejects.toMatchObject({ status: 404 });
    await expect(motor.receberAviso(eng, 'picpay', publico, aviso)).rejects.toMatchObject({ status: 404 });
    // Conexão desligada: o webhook deixa de existir.
    await motor.desconectar(eng, c.lojaId, 'asaas');
    await expect(motor.receberAviso(eng, 'asaas', publico, aviso)).rejects.toMatchObject({ status: 404 });
  });

  it('aviso de cobrança desconhecida, referência ilegível ou de outra loja é ignorado', async () => {
    const a = await lojaConectada(CHAVE_A);
    const b = await lojaConectada(CHAVE_B);
    const { pedido: pedidoB } = await cobrar(b);
    const publicoA = (await conexaoDe(a)).publicoId;
    const segredoA = (sim.webhooks.find((w) => w.chave === CHAVE_A))!.segredo;
    avancarMs(3000);
    const aviso = (corpo: unknown) => ({ cabecalhos: { 'x-sim-token': segredoA }, corpoBruto: JSON.stringify(corpo), corpo, consulta: {} });
    expect(await motor.receberAviso(eng, 'asaas', publicoA, aviso({ ref: gerarId() }))).toBe('ignorado');
    expect(await motor.receberAviso(eng, 'asaas', publicoA, aviso({ ref: "'; drop table x; --" }))).toBe('ignorado');
    expect(await motor.receberAviso(eng, 'asaas', publicoA, aviso({}))).toBe('ignorado');
    expect(await motor.receberAviso(eng, 'asaas', publicoA, aviso(null))).toBe('ignorado');
    // Referência de uma cobrança da loja B pelo webhook da loja A: não é da loja A.
    expect(await motor.receberAviso(eng, 'asaas', publicoA, aviso({ ref: pedidoB.pagamentoId, id: sim.achar(pedidoB.pagamentoId).idProvedor }))).toBe('ignorado');
    expect(sim.chamadasDe('consultar')).toBe(0);
  });

  it('aviso de provedor sem autenticação é aceito, mas limitado pelo intervalo mínimo de consulta', async () => {
    sim.modoAviso = 'nao_verificavel';
    const c = await lojaConectada();
    const { pedido } = await cobrar(c);
    const publico = (await conexaoDe(c)).publicoId;
    avancarMs(3000);
    const aviso = sim.aviso(pedido.pagamentoId, null);
    expect(await motor.receberAviso(eng, 'asaas', publico, aviso)).toBe('consultado');
    for (let i = 0; i < 5; i++) expect(await motor.receberAviso(eng, 'asaas', publico, aviso)).toBe('ignorado');
    expect(sim.chamadasDe('consultar')).toBe(1);
    expect((await eventos(pedido.pagamentoId)).some((e) => e.tipo === 'aviso_recebido' && (e.dados as any).autenticacao === 'nao_verificavel')).toBe(true);
  });

  it('acompanhar consulta o provedor no máximo uma vez por intervalo mínimo', async () => {
    const c = await lojaConectada();
    const { pedido } = await cobrar(c);
    expect((await motor.acompanhar(eng, c.lojaId, pedido.pagamentoId)).estado).toBe('aguardando');
    expect(sim.chamadasDe('consultar')).toBe(0);
    await acompanhar(c, pedido.pagamentoId);
    await motor.acompanhar(eng, c.lojaId, pedido.pagamentoId);
    expect(sim.chamadasDe('consultar')).toBe(1);
    await acompanhar(c, pedido.pagamentoId);
    expect(sim.chamadasDe('consultar')).toBe(2);
    // Outra loja não enxerga a cobrança.
    const outra = await lojaConectada(CHAVE_B);
    await expect(motor.acompanhar(eng, outra.lojaId, pedido.pagamentoId)).rejects.toMatchObject({ status: 404, codigo: 'cobranca_nao_encontrada' });
  });

  it('429 na consulta não muda o estado: soma falha, adia a próxima conferência e agrupa o evento', async () => {
    const c = await lojaConectada();
    const { pedido } = await cobrar(c);
    sim.falharProxima('consultar', new ErroConector('limite', 429, null, 10 * 60_000));
    const r = await acompanhar(c, pedido.pagamentoId);
    expect(r.estado).toBe('aguardando');
    const l = await linha(pedido.pagamentoId);
    expect(l.falhasConsulta).toBe(1);
    expect(l.proximaConsultaEm!.getTime()).toBeGreaterThanOrEqual(amb.relogio.agora().getTime() + 10 * 60_000);
    sim.falharProxima('consultar', new ErroConector('limite', 429, null, 10 * 60_000));
    await acompanhar(c, pedido.pagamentoId);
    const falhas = (await eventos(pedido.pagamentoId)).filter((e) => e.tipo === 'falha_consulta');
    expect(falhas).toHaveLength(1);
    expect((falhas[0]!.dados as any).repeticoes).toBe(2);
    await acompanhar(c, pedido.pagamentoId);
    expect((await linha(pedido.pagamentoId)).falhasConsulta).toBe(0);
  });

  it('401 do provedor marca a credencial como recusada; novas cobranças são recusadas até reconectar', async () => {
    const c = await lojaConectada();
    const { pedido } = await cobrar(c);
    sim.contas.delete(CHAVE_A);
    const r = await acompanhar(c, pedido.pagamentoId);
    expect(r.estado).toBe('aguardando');
    const estado = await motor.estado(eng, c.lojaId, 'asaas');
    expect(estado.credencialRecusadaDesde).not.toBeNull();
    expect((await eventos(pedido.pagamentoId)).some((e) => e.tipo === 'falha_consulta' && (e.dados as any).tipo === 'credencial_invalida')).toBe(true);
    await expect(cobrar(c)).rejects.toMatchObject({ status: 409, codigo: 'conector_credencial_recusada' });
    sim.contas.set(CHAVE_A, 'conta-a');
    expect((await motor.conectar(eng, sessao(c), 'asaas', { chave: CHAVE_A })).conexao.credencialRecusadaDesde).toBeNull();
    expect((await cobrar(c)).cobranca.estado).toBe('aguardando');
  });
});

describe('regras de confirmação', () => {
  it.each([
    ['valor pago diferente', 'valor_divergente', (ref: string) => sim.pagar(ref, { valorCentavos: 699 })],
    ['conta recebedora diferente', 'conta_divergente', (ref: string) => sim.pagar(ref, { contaRecebedoraId: 'conta-de-outro-lojista' })],
    ['conta recebedora ausente', 'conta_divergente', (ref: string) => sim.pagar(ref, { contaRecebedoraId: null })],
    ['referência de outra cobrança', 'referencia_divergente', (ref: string) => { sim.pagar(ref); sim.achar(ref).referenciaExterna = gerarId(); }],
    ['valor da cobrança no provedor diferente', 'valor_divergente', (ref: string) => { sim.pagar(ref); sim.achar(ref).valorCentavos = 800; }],
  ])('%s → divergente, final e sem confirmar', async (_nome, motivo, programar) => {
    const c = await lojaConectada();
    const { pedido } = await cobrar(c);
    const idProvedor = sim.achar(pedido.pagamentoId).idProvedor;
    programar(pedido.pagamentoId);
    const r = await acompanhar(c, pedido.pagamentoId);
    expect(r.estado).toBe('divergente');
    const l = await linha(pedido.pagamentoId);
    expect(l.pagaEm).toBeNull();
    expect(l.proximaConsultaEm).toBeNull();
    expect((await eventos(pedido.pagamentoId)).find((e) => e.tipo === 'transicao' && (e.dados as any).para === 'divergente')!.dados).toMatchObject({ motivo });
    // Final: um aviso posterior "correto" não desfaz.
    const noProvedor = sim.cobrancas.get(idProvedor)!;
    Object.assign(noProvedor, { status: 'paga', valorPagoCentavos: 700, valorCentavos: 700, referenciaExterna: pedido.pagamentoId, contaRecebedoraId: 'conta-a' });
    expect((await acompanhar(c, pedido.pagamentoId)).estado).toBe('divergente');
  });

  it('valor pago ausente fica aguardando (não confirma)', async () => {
    const c = await lojaConectada();
    const { pedido } = await cobrar(c);
    sim.pagar(pedido.pagamentoId);
    sim.achar(pedido.pagamentoId).valorPagoCentavos = null;
    expect((await acompanhar(c, pedido.pagamentoId)).estado).toBe('aguardando');
    expect((await eventos(pedido.pagamentoId)).some((e) => e.tipo === 'observacao')).toBe(true);
  });

  it('estorno depois da confirmação: continua paga, com alerta que nunca some', async () => {
    const c = await lojaConectada();
    const pedido = await cobrancaPaga(c);
    sim.definirStatus(pedido.pagamentoId, 'estornada');
    expect(await avisar(c, pedido.pagamentoId)).toBe('consultado');
    expect(await linha(pedido.pagamentoId)).toMatchObject({ estado: 'paga', alerta: 'estornada/ESTORNADA' });
    sim.definirStatus(pedido.pagamentoId, 'paga');
    await avisar(c, pedido.pagamentoId);
    expect((await linha(pedido.pagamentoId)).alerta).toBe('estornada/ESTORNADA');
  });

  it('estorno de cobrança nunca vista como paga só alerta, sem confirmar', async () => {
    const c = await lojaConectada();
    const { pedido } = await cobrar(c);
    sim.definirStatus(pedido.pagamentoId, 'contestada');
    const r = await acompanhar(c, pedido.pagamentoId);
    expect(r).toMatchObject({ estado: 'aguardando', alerta: 'contestada/CONTESTADA' });
    expect((await linha(pedido.pagamentoId)).pagaEm).toBeNull();
  });

  it('expira pelo prazo do PDV, cancela no provedor e aceita pagamento tardio como paga_tardia', async () => {
    const c = await lojaConectada();
    const { pedido } = await cobrar(c);
    avancarMs(31 * 60_000);
    const r = await motor.acompanhar(eng, c.lojaId, pedido.pagamentoId);
    expect(r.estado).toBe('expirada');
    expect(r.pix).toBeNull();
    expect(sim.achar(pedido.pagamentoId).status).toBe('cancelada');
    expect((await eventos(pedido.pagamentoId)).find((e) => e.tipo === 'transicao' && (e.dados as any).para === 'expirada')!.dados).toMatchObject({ motivo: 'expirada_local' });
    // O provedor recebeu o pagamento mesmo assim.
    sim.pagar(pedido.pagamentoId);
    avancarMs(11 * 60_000);
    const resumo = await motor.conciliarCobrancasConector(eng);
    expect(resumo).toMatchObject({ consultadas: 1, confirmadas: 1 });
    expect(await linha(pedido.pagamentoId)).toMatchObject({ estado: 'paga_tardia', valorPagoCentavos: 700 });
  });

  it('o provedor informa expirada/cancelada: encerra sem regredir e a conciliação continua atenta', async () => {
    const c = await lojaConectada();
    const { pedido } = await cobrar(c);
    sim.definirStatus(pedido.pagamentoId, 'expirada');
    expect((await acompanhar(c, pedido.pagamentoId)).estado).toBe('expirada');
    sim.definirStatus(pedido.pagamentoId, 'pendente');
    expect((await motor.acompanhar(eng, c.lojaId, pedido.pagamentoId)).estado).toBe('expirada');
    expect((await linha(pedido.pagamentoId)).proximaConsultaEm).not.toBeNull();
  });
});

describe('cancelamento e estorno', () => {
  it('cancela a cobrança pendente no provedor', async () => {
    const c = await lojaConectada();
    const { pedido } = await cobrar(c);
    const r = await motor.cancelar(eng, c.lojaId, pedido.pagamentoId);
    expect(r.estado).toBe('cancelada');
    expect(sim.achar(pedido.pagamentoId).status).toBe('cancelada');
    expect((await motor.cancelar(eng, c.lojaId, pedido.pagamentoId)).estado).toBe('cancelada');
    expect(sim.chamadasDe('cancelar')).toBe(1);
  });

  it('se o provedor já recebeu o pagamento, o cancelamento vira paga', async () => {
    const c = await lojaConectada();
    const { pedido } = await cobrar(c);
    sim.pagar(pedido.pagamentoId);
    expect((await motor.cancelar(eng, c.lojaId, pedido.pagamentoId)).estado).toBe('paga');
    expect((await eventos(pedido.pagamentoId)).some((e) => e.tipo === 'falha_cancelamento')).toBe(true);
  });

  it('provedor indisponível no cancelamento: 502 e a cobrança continua pendente', async () => {
    const c = await lojaConectada();
    const { pedido } = await cobrar(c);
    sim.falharProxima('cancelar', new ErroConector('indisponivel'));
    await expect(motor.cancelar(eng, c.lojaId, pedido.pagamentoId)).rejects.toMatchObject({ status: 502, codigo: 'provedor_indisponivel' });
    expect((await linha(pedido.pagamentoId)).estado).toBe('aguardando');
  });

  it('provedor sem cancelamento: cancela só no PDV e ainda detecta pagamento tardio', async () => {
    sim.capacidades.cancelar = false;
    const c = await lojaConectada();
    const { pedido } = await cobrar(c);
    expect((await motor.cancelar(eng, c.lojaId, pedido.pagamentoId)).estado).toBe('cancelada');
    expect(sim.chamadasDe('cancelar')).toBe(0);
    sim.pagar(pedido.pagamentoId);
    avancarMs(11 * 60_000);
    await motor.conciliarCobrancasConector(eng);
    expect((await linha(pedido.pagamentoId)).estado).toBe('paga_tardia');
  });

  it('cobrança sem resposta do provedor (erro_provedor) cancela localmente', async () => {
    const c = await lojaConectada();
    sim.falharProxima('criar', new ErroConector('indisponivel'));
    const { pedido, cobranca } = await cobrar(c);
    expect(cobranca.estado).toBe('erro_provedor');
    expect((await motor.cancelar(eng, c.lojaId, pedido.pagamentoId)).estado).toBe('cancelada');
  });

  it('estorna total e parcial, de forma idempotente, e só de cobrança paga', async () => {
    const c = await lojaConectada();
    const { pedido } = await cobrar(c);
    await expect(motor.estornar(eng, c.lojaId, pedido.pagamentoId)).rejects.toMatchObject({ status: 409, codigo: 'cobranca_nao_paga' });
    sim.pagar(pedido.pagamentoId);
    await acompanhar(c, pedido.pagamentoId);
    await expect(motor.estornar(eng, c.lojaId, pedido.pagamentoId, { valorCentavos: 701 })).rejects.toMatchObject({ status: 400, codigo: 'valor_invalido' });
    await expect(motor.estornar(eng, c.lojaId, pedido.pagamentoId, { valorCentavos: 0 })).rejects.toMatchObject({ status: 400, codigo: 'valor_invalido' });
    const parcial = await motor.estornar(eng, c.lojaId, pedido.pagamentoId, { valorCentavos: 200 });
    expect(parcial).toMatchObject({ status: 'concluido' });
    expect(parcial.cobranca.estado).toBe('paga');
    await motor.estornar(eng, c.lojaId, pedido.pagamentoId, { valorCentavos: 200 });
    expect(sim.achar(pedido.pagamentoId).estornos).toHaveLength(1);
    const total = await motor.estornar(eng, c.lojaId, pedido.pagamentoId);
    expect(total.cobranca).toMatchObject({ estado: 'paga', alerta: 'estornada/ESTORNADA' });
    expect((await eventos(pedido.pagamentoId)).filter((e) => e.tipo === 'estorno')).toHaveLength(3);
    // Outra loja não estorna.
    const outra = await lojaConectada(CHAVE_B);
    await expect(motor.estornar(eng, outra.lojaId, pedido.pagamentoId)).rejects.toMatchObject({ status: 404 });
  });

  it('estorno recusado ou indisponível vira erro claro; sem a capacidade, 409', async () => {
    const c = await lojaConectada();
    const pedido = await cobrancaPaga(c);
    sim.falharProxima('estornar', new ErroConector('invalido', 400));
    await expect(motor.estornar(eng, c.lojaId, pedido.pagamentoId)).rejects.toMatchObject({ status: 409, codigo: 'estorno_recusado' });
    sim.falharProxima('estornar', new ErroConector('indisponivel'));
    await expect(motor.estornar(eng, c.lojaId, pedido.pagamentoId)).rejects.toMatchObject({ status: 502 });
    sim.capacidades.estornar = false;
    await expect(motor.estornar(eng, c.lojaId, pedido.pagamentoId)).rejects.toMatchObject({ status: 409, codigo: 'estorno_indisponivel' });
  });
});

describe('conciliação', () => {
  it('só confere linhas de conectores habilitados; o Mercado Pago fica para o job dele', async () => {
    const c = await lojaConectada();
    const { pedido } = await cobrar(c);
    // Linha do Mercado Pago da mesma loja, vencida para conferência.
    const agora = amb.relogio.agora();
    const conexaoMp = gerarId();
    await amb.db.insert(schema.conexoesPagamento).values({
      id: conexaoMp, contaId: c.contaId, lojaId: c.lojaId, provedor: 'mercadopago', publicoId: 'm'.repeat(43), ativa: true, modo: 'token',
      criadoPor: c.operadorId, criadoEm: agora, atualizadoEm: agora,
    });
    const mpId = gerarId();
    await amb.db.insert(schema.cobrancasPagamento).values({
      id: mpId, contaId: c.contaId, lojaId: c.lojaId, conexaoId: conexaoMp, vendaId: gerarId(), operadorId: c.operadorId, aparelhoId: c.aparelhoId,
      provedor: 'mercadopago', meio: 'pix', valorCentavos: 700, estado: 'aguardando', chaveIdempotencia: `pdv-pix-${mpId}`,
      pedido: { valorCentavos: 700, referenciaExterna: mpId, expiracao: 'PT30M', pagadorEmail: 'a@b.com', pagadorPrimeiroNome: null },
      pedidoProvedorId: 'ORD-MP-1', proximaConsultaEm: new Date(agora.getTime() - 3600_000), criadoEm: agora, atualizadoEm: agora,
    });
    sim.pagar(pedido.pagamentoId);
    avancarMs(60_000);
    const resumo = await motor.conciliarCobrancasConector(eng);
    expect(resumo).toEqual({ consultadas: 1, confirmadas: 1, encerradas: 0, falhas: 0 });
    expect((await linha(pedido.pagamentoId)).estado).toBe('paga');
    const mp = await linha(mpId);
    expect(mp.consultadoEm).toBeNull();
    expect(mp.proximaConsultaEm).not.toBeNull();
    expect(mp.estado).toBe('aguardando');
    expect(sim.chamadasDe('consultar')).toBe(1);
  });

  it('sem conectores habilitados não consulta nada', async () => {
    const semConectores = { ...config, conectoresPix: [] };
    const e = motor.ambienteConector({ db: amb.db, relogio: amb.relogio, pagamentos: semConectores });
    expect(await motor.conciliarCobrancasConector(e)).toEqual({ consultadas: 0, confirmadas: 0, encerradas: 0, falhas: 0 });
  });

  it('um 429 pula só a loja que o recebeu; falha numa cobrança não interrompe as outras', async () => {
    const a = await lojaConectada(CHAVE_A);
    const b = await lojaConectada(CHAVE_B);
    const { pedido: pa1 } = await cobrar(a);
    const { pedido: pa2 } = await cobrar(a);
    const { pedido: pb } = await cobrar(b);
    sim.pagar(pb.pagamentoId);
    avancarMs(60_000);
    sim.falharProxima('consultar', new ErroConector('limite', 429, null, 60_000));
    const resumo = await motor.conciliarCobrancasConector(eng);
    // A primeira consulta (loja A) levou 429: a segunda cobrança da loja A foi pulada; a loja B foi conferida.
    expect(resumo.falhas).toBe(1);
    expect(resumo.confirmadas).toBe(1);
    expect((await linha(pb.pagamentoId)).estado).toBe('paga');
    expect([(await linha(pa1.pagamentoId)).falhasConsulta, (await linha(pa2.pagamentoId)).falhasConsulta].sort()).toEqual([0, 1]);
  });

  it('para a passada quando pedido e encerra a conferência 24 h depois do vencimento', async () => {
    const c = await lojaConectada();
    const { pedido } = await cobrar(c);
    avancarMs(60_000);
    expect(await motor.conciliarCobrancasConector(eng, { deveParar: () => true })).toMatchObject({ consultadas: 0 });
    avancarMs(26 * 60 * 60_000);
    await motor.conciliarCobrancasConector(eng);
    expect((await linha(pedido.pagamentoId)).proximaConsultaEm).toBeNull();
  });

  it('reconectar devolve à fila as cobranças que vinham falhando', async () => {
    const c = await lojaConectada();
    const { pedido } = await cobrar(c);
    sim.falharProxima('consultar', new ErroConector('indisponivel'));
    await acompanhar(c, pedido.pagamentoId);
    expect((await linha(pedido.pagamentoId)).falhasConsulta).toBe(1);
    await motor.conectar(eng, sessao(c), 'asaas', { chave: CHAVE_A });
    const l = await linha(pedido.pagamentoId);
    expect(l.falhasConsulta).toBe(0);
    expect(l.proximaConsultaEm!.getTime()).toBe(amb.relogio.agora().getTime());
  });
});

describe('sincronização da venda', () => {
  const pagamento = (id: string, extras: Partial<PagamentoVenda> = {}): PagamentoVenda =>
    ({ id, meio: 'pix', provedor: 'asaas', valorCentavos: 700, trocoCentavos: 0, ...extras });
  const validar = (loja: string, venda: string, p: PagamentoVenda) =>
    amb.db.transaction((tx) => motor.validarPagamentoConector(tx as never, loja, venda, p));

  it('só aceita cobrança paga, da mesma loja, venda, provedor, meio e valor, sem troco e ainda não usada', async () => {
    const c = await lojaConectada();
    const { pedido } = await cobrar(c);
    // Ainda aguardando.
    expect(await validar(c.lojaId, pedido.vendaId, pagamento(pedido.pagamentoId))).toBe('pagamento_nao_confirmado');
    sim.pagar(pedido.pagamentoId);
    await acompanhar(c, pedido.pagamentoId);
    expect(await validar(c.lojaId, pedido.vendaId, pagamento(pedido.pagamentoId))).toBeNull();
    expect(await validar(c.lojaId, gerarId(), pagamento(pedido.pagamentoId))).toBe('pagamento_nao_confirmado');
    expect(await validar(c.lojaId, pedido.vendaId, pagamento(pedido.pagamentoId, { valorCentavos: 701 }))).toBe('pagamento_nao_confirmado');
    expect(await validar(c.lojaId, pedido.vendaId, pagamento(pedido.pagamentoId, { trocoCentavos: 100 }))).toBe('pagamento_nao_confirmado');
    expect(await validar(c.lojaId, pedido.vendaId, pagamento(pedido.pagamentoId, { provedor: 'picpay' }))).toBe('pagamento_nao_confirmado');
    expect(await validar(c.lojaId, pedido.vendaId, pagamento(pedido.pagamentoId, { provedor: 'mercadopago' }))).toBe('pagamento_nao_confirmado');
    expect(await validar(c.lojaId, pedido.vendaId, pagamento(pedido.pagamentoId, { meio: 'dinheiro' }))).toBe('pagamento_indisponivel');
    expect(await validar(c.lojaId, pedido.vendaId, pagamento(gerarId()))).toBe('pagamento_indisponivel');
    const outra = await lojaConectada(CHAVE_B);
    expect(await validar(outra.lojaId, pedido.vendaId, pagamento(pedido.pagamentoId))).toBe('pagamento_indisponivel');
    // Usada em uma venda: não vale de novo.
    await amb.db.transaction((tx) => vincularCobrancas(tx as never, c.lojaId, pedido.vendaId, [pedido.pagamentoId], amb.relogio.agora()));
    expect(await validar(c.lojaId, pedido.vendaId, pagamento(pedido.pagamentoId))).toBe('pagamento_nao_confirmado');
  });

  it('cobrança paga com alerta de estorno ou divergente não vale', async () => {
    const c = await lojaConectada();
    const paga = await cobrancaPaga(c);
    sim.definirStatus(paga.pagamentoId, 'estornada');
    await avisar(c, paga.pagamentoId);
    expect(await validar(c.lojaId, paga.vendaId, pagamento(paga.pagamentoId))).toBe('pagamento_nao_confirmado');
    const { pedido } = await cobrar(c);
    sim.pagar(pedido.pagamentoId, { valorCentavos: 600 });
    await acompanhar(c, pedido.pagamentoId);
    expect(await validar(c.lojaId, pedido.vendaId, pagamento(pedido.pagamentoId))).toBe('pagamento_nao_confirmado');
  });
});

describe('segredos', () => {
  it('nenhum evento, estado ou cobrança carrega a credencial ou o segredo do webhook', async () => {
    const c = await lojaConectada();
    const { pedido, cobranca } = await cobrar(c);
    sim.falharProxima('consultar', new ErroConector('indisponivel'));
    await acompanhar(c, pedido.pagamentoId);
    sim.pagar(pedido.pagamentoId);
    await acompanhar(c, pedido.pagamentoId);
    const tudo = JSON.stringify([await eventos(pedido.pagamentoId), await linha(pedido.pagamentoId), cobranca, await motor.estado(eng, c.lojaId, 'asaas')]);
    expect(tudo).not.toContain(CHAVE_A);
    expect(tudo).not.toContain(sim.ultimoSegredo!);
  });
});

const CHAVE_CONTRATO = 'chave-simulada-contrato-0001';

contratoConectorPix({
  nome: 'conector simulado',
  reqConexao: { chave: CHAVE_CONTRATO },
  segredos: [CHAVE_CONTRATO],
  preparar(cenario: CenarioContrato) {
    const s = new ConectorPixSimulado('asaas');
    s.contas.set(CHAVE_CONTRATO, CONTA_CONTRATO);
    const semear = () => s.semear({
      idProvedor: ID_PROVEDOR_CONTRATO, referenciaExterna: ENTRADA_CONTRATO.cobrancaId, valorCentavos: ENTRADA_CONTRATO.valorCentavos, contaDona: CONTA_CONTRATO,
    });
    switch (cenario) {
      case 'consultar_pendente': case 'cancelar_ok': semear(); break;
      case 'consultar_paga': case 'cancelar_paga': case 'estornar_ok': semear(); s.pagar(ID_PROVEDOR_CONTRATO); break;
      case 'credencial_invalida': s.contas.clear(); break;
      case 'limite': semear(); s.falharProxima('consultar', new ErroConector('limite', 429, null, 60_000)); break;
      case 'indisponivel': semear(); s.falharProxima('consultar', new ErroConector('indisponivel')); break;
      case 'json_invalido': semear(); s.falharProxima('consultar', new ErroConector('resposta_invalida', 200)); break;
      default: break;
    }
    return { conector: s, fetch: (async () => { throw new Error('O conector simulado não usa a rede.'); }) as unknown as typeof fetch };
  },
  aviso: {
    valido: { aviso: { cabecalhos: { 'x-sim-token': 'segredo-do-aviso-0001' }, corpoBruto: '{}', corpo: {}, consulta: {} }, segredo: 'segredo-do-aviso-0001', esperado: 'valido' },
    invalido: { aviso: { cabecalhos: { 'x-sim-token': 'outro-segredo-0000001' }, corpoBruto: '{}', corpo: {}, consulta: {} }, segredo: 'segredo-do-aviso-0001' },
    referencia: {
      aviso: { cabecalhos: {}, corpoBruto: '{}', corpo: { id: ID_PROVEDOR_CONTRATO, ref: ENTRADA_CONTRATO.cobrancaId }, consulta: {} },
      esperada: { idProvedor: ID_PROVEDOR_CONTRATO, referenciaExterna: ENTRADA_CONTRATO.cobrancaId },
    },
  },
});

void AGORA_CONTRATO;
