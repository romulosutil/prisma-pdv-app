import { timingSafeEqual } from 'node:crypto';
import { eq, or } from 'drizzle-orm';
import type { FastifyInstance } from 'fastify';
import {
  atualizarCartao,
  AssinaturaResSchema,
  avaliar,
  calcularProrata,
  cancelar,
  ConfiguracaoCobrancaResSchema,
  ConfirmarCompraPlayReqSchema,
  CriarAssinaturaReqSchema,
  AtualizarCartaoReqSchema,
  RestaurarCompraPlayReqSchema,
  TrocarPlanoReqSchema,
  gerarId,
  iniciarTeste,
  licencaDe,
  PLANOS,
  PLANOS_DISPONIVEIS,
  encontrarCupom,
  valorMensalAssinatura,
  reativar,
  registrarCobrancaAprovada,
  serializarAssinatura,
  serializarLicenca,
  temAcesso,
  trocarPlano,
  type Assinatura,
  type AssinaturaRes,
  type ResultadoVerificacao,
} from '@pdv/shared';
import { contas, testesUsados } from '../db/schema';
import type { Deps } from '../deps';
import { autorizacaoAtual, exigirDono } from '../auth';
import { ErroApi } from '../erros';
import { ErroGooglePlay } from '../pagamentos/googlePlayBilling';
import { carregarAssinatura, registrarEvento, salvarAssinatura } from '../servicos/assinatura';
import {
  ambienteGooglePlay,
  ativarPlanoGratuito,
  configuracaoCobrancaAtual,
  confirmarCompraGooglePlay,
  ehClienteRefPlay,
  processarRtdnGooglePlay,
} from '../servicos/assinaturaPlay';
import { chaveAvulsa, cobrarFatura, descricaoDaFatura, type TipoFatura } from '../servicos/cobranca';

type CartaoVerificado = Extract<ResultadoVerificacao, { ok: true }>;

function tokensIguais(esperado: string, recebido: string | undefined): boolean {
  if (!recebido) return false;
  const a = Buffer.from(esperado, 'utf8');
  const b = Buffer.from(recebido, 'utf8');
  return a.length === b.length && timingSafeEqual(a, b);
}

function resposta(a: Assinatura, agora: Date): AssinaturaRes {
  return AssinaturaResSchema.parse({
    assinatura: serializarAssinatura(avaliar(a, agora)),
    licenca: serializarLicenca(licencaDe(a, agora)),
  });
}

export function rotasPlanos(app: FastifyInstance): void {
  app.get('/planos', async () => PLANOS_DISPONIVEIS.map((id) => PLANOS[id]));
}

export function rotasAssinaturaPublicas(app: FastifyInstance, deps: Deps): void {
  const producao = process.env.NODE_ENV === 'production';

  app.get('/assinatura/configuracao', async () =>
    ConfiguracaoCobrancaResSchema.parse(configuracaoCobrancaAtual({
      cobrancaDesativada: deps.cobrancaDesativada,
      billingProvider: deps.billingProvider,
      googlePlayPackageName: deps.googlePlay?.packageName,
      googlePlaySkuPro: deps.googlePlay?.skuProMensal,
    })));

  app.post('/webhooks/pdv-google-play', { logLevel: 'warn' }, async (request, reply) => {
    const tokenEsperado = deps.googlePlay?.webhookToken?.trim() || null;
    if (!tokenEsperado && producao) {
      throw new ErroApi(503, 'webhook_nao_configurado', 'Webhook da Google Play não configurado neste servidor.');
    }
    if (tokenEsperado) {
      const consulta = request.query as { token?: unknown } | undefined;
      const auth = request.headers.authorization;
      const bearer = typeof auth === 'string' && auth.startsWith('Bearer ') ? auth.slice(7).trim() : undefined;
      const recebido = typeof consulta?.token === 'string' ? consulta.token : bearer;
      if (!tokensIguais(tokenEsperado, recebido)) {
        throw new ErroApi(401, 'token_webhook_invalido', 'Autorização do webhook inválida.');
      }
    }
    try {
      const resultado = await processarRtdnGooglePlay(ambienteGooglePlay(deps), request.body);
      return reply.status(200).send({ recebido: true, ...resultado });
    } catch (erro) {
      if (erro instanceof ErroGooglePlay) {
        if (erro.tipo === 'nao_configurado') {
          throw new ErroApi(503, 'google_play_nao_configurado', 'Integração com a Google Play não configurada neste servidor.');
        }
        throw new ErroApi(502, 'google_play_indisponivel', 'Não foi possível consultar a Google Play agora.');
      }
      throw erro;
    }
  });
}

export function rotasAssinatura(app: FastifyInstance, deps: Deps): void {
  const { db, relogio, billing, cobrancaDesativada } = deps;
  const dono = { preHandler: exigirDono(db, relogio) };
  const gerenciadoPelaPlay = () =>
    new ErroApi(409, 'gerenciado_pela_google_play', 'A gestão da assinatura é feita diretamente pela Google Play Store.');
  const guardaCobranca = (permitirAposFimDaPlay: boolean) => [exigirDono(db, relogio), async (request: import('fastify').FastifyRequest) => {
    const agora = relogio.agora();
    const { assinatura, clienteRef } = await carregarAssinatura(db, request.sessao.contaId, agora);
    if (cobrancaDesativada || assinatura.status === 'liberada') {
      throw new ErroApi(409, 'cobranca_desativada', 'O acesso está liberado sem cobrança de assinatura.');
    }
    if (deps.billingProvider === 'google_play') throw gerenciadoPelaPlay();
    // Assinatura da Play (mesmo com o gateway mock): a Play cobra e cancela, nunca o gateway próprio.
    if (ehClienteRefPlay(clienteRef) && assinatura.status !== 'sem_assinatura') {
      const terminou = assinatura.status === 'cancelada' && !temAcesso(assinatura, agora);
      if (!(permitirAposFimDaPlay && terminou)) throw gerenciadoPelaPlay();
    }
  }];
  const permitirCobranca = guardaCobranca(false);
  const permitirNovaAssinatura = guardaCobranca(true);
  async function verificarCartao(token: string): Promise<CartaoVerificado> {
    const verificacao = await billing.verificarCartao(token);
    if (!verificacao.ok) {
      throw new ErroApi(402, 'cartao_recusado', 'O cartão foi recusado. Confira os dados ou use outro cartão.');
    }
    return verificacao;
  }

  const semCartao = () => new ErroApi(409, 'sem_cartao', 'Cadastre um cartão antes de continuar.');
  const pagamentoRecusado = () =>
    new ErroApi(402, 'pagamento_recusado', 'O pagamento foi recusado. Atualize o cartão e tente de novo.');

  app.get('/assinatura', async (request) => {
    const agora = relogio.agora();
    const { assinatura } = await carregarAssinatura(db, request.sessao.contaId, agora);
    const res = resposta(assinatura, agora);
    if ((await autorizacaoAtual(db, request.sessao.operadorId)).papel !== 'dono') {
      res.assinatura.cartao = null;
      res.assinatura.cupom = null;
    }
    return res;
  });

  app.post('/assinatura', { preHandler: permitirNovaAssinatura }, async (request, reply) => {
    const req = CriarAssinaturaReqSchema.parse(request.body);
    if (req.codigoCupom && !encontrarCupom(req.codigoCupom)) {
      throw new ErroApi(400, 'cupom_invalido', 'Cupom inválido. Confira o código e tente novamente.');
    }
    const { contaId } = request.sessao;
    const agora = relogio.agora();

    const { assinatura } = await carregarAssinatura(db, contaId, agora);
    if (assinatura.status !== 'sem_assinatura' && assinatura.status !== 'cancelada') {
      throw new ErroApi(409, 'assinatura_existente', 'Esta conta já tem uma assinatura.');
    }
    const cartao = await verificarCartao(req.tokenCartao);

    const nova = await db.transaction(async (tx) => {
      const [conta] = await tx.select({ documento: contas.documento }).from(contas).where(eq(contas.id, contaId));
      if (!conta) throw new Error(`Conta ${contaId} da sessão não existe`);
      const [usado] = await tx
        .select({ id: testesUsados.id })
        .from(testesUsados)
        .where(or(eq(testesUsados.documento, conta.documento), eq(testesUsados.fingerprint, cartao.fingerprint)));
      if (usado) {
        throw new ErroApi(
          409,
          'teste_ja_usado',
          'O teste grátis já foi usado neste CPF/CNPJ ou cartão. Para voltar, reative a assinatura.',
        );
      }
      await tx
        .insert(testesUsados)
        .values({ id: gerarId(), contaId, documento: conta.documento, fingerprint: cartao.fingerprint, criadoEm: agora });

      const teste = iniciarTeste({
        // Conta com assinatura encerrada (cancelada) reaproveita a linha: há um único registro por conta.
        id: assinatura.status === 'sem_assinatura' ? gerarId() : assinatura.id,
        contaId,
        planoId: req.planoId,
        ...(req.codigoCupom ? { codigoCupom: req.codigoCupom } : {}),
        cartao: { bandeira: cartao.bandeira, ultimos4: cartao.ultimos4, fingerprint: cartao.fingerprint },
        agora,
      });
      await salvarAssinatura(tx, teste, agora, cartao.clienteRef);
      await registrarEvento(tx, teste, 'teste_iniciado', { planoId: teste.planoId, testeTerminaEm: teste.testeTerminaEm }, agora);
      return teste;
    });

    return reply.status(201).send(resposta(nova, agora));
  });

  app.post('/assinatura/trocar-plano', { preHandler: permitirCobranca }, async (request) => {
    const { planoId } = TrocarPlanoReqSchema.parse(request.body);
    const agora = relogio.agora();
    const { assinatura, clienteRef } = await carregarAssinatura(db, request.sessao.contaId, agora);
    const atual = avaliar(assinatura, agora);

    // Valida a transição antes de cobrar qualquer coisa.
    const nova = trocarPlano(atual, planoId, agora);
    const prorata = calcularProrata(atual, planoId, agora);
    if (prorata > 0) {
      if (!clienteRef) throw semCartao();
      const aprovada = await cobrarFatura(
        db,
        billing,
        atual,
        {
          tipo: 'prorata',
          valorCentavos: prorata,
          chaveIdempotencia: await chaveAvulsa(db, atual.id, 'pro'),
          clienteRef,
          descricao: `Upgrade para ${PLANOS[planoId].nome}`,
        },
        agora,
      );
      if (!aprovada) throw pagamentoRecusado();
    }

    await salvarAssinatura(db, nova, agora);
    await registrarEvento(db, nova, 'plano_trocado', { de: atual.planoId, para: planoId, prorataCentavos: prorata }, agora);
    return resposta(nova, agora);
  });

  app.put('/assinatura/cartao', { preHandler: permitirCobranca }, async (request) => {
    const { tokenCartao } = AtualizarCartaoReqSchema.parse(request.body);
    const agora = relogio.agora();
    const { assinatura } = await carregarAssinatura(db, request.sessao.contaId, agora);
    const atual = avaliar(assinatura, agora);
    const cartao = await verificarCartao(tokenCartao);

    let nova = atualizarCartao(atual, {
      bandeira: cartao.bandeira,
      ultimos4: cartao.ultimos4,
      fingerprint: cartao.fingerprint,
    });
    // Com pagamento em atraso, o cartão novo já paga a assinatura: é o que reativa o acesso.
    if (atual.status === 'inadimplente' || atual.status === 'suspensa') {
      const aprovada = await cobrarFatura(
        db,
        billing,
        atual,
        {
          tipo: 'retentativa',
          valorCentavos: valorMensalAssinatura(atual),
          chaveIdempotencia: await chaveAvulsa(db, atual.id, 'cartao'),
          clienteRef: cartao.clienteRef,
          descricao: descricaoDaFatura(atual),
        },
        agora,
      );
      if (!aprovada) throw pagamentoRecusado();
      nova = registrarCobrancaAprovada(nova, agora);
    }

    await salvarAssinatura(db, nova, agora, cartao.clienteRef);
    await registrarEvento(db, nova, 'cartao_atualizado', { ultimos4: cartao.ultimos4 }, agora);
    return resposta(nova, agora);
  });

  app.post('/assinatura/cancelar', { preHandler: permitirCobranca }, async (request) => {
    const agora = relogio.agora();
    const { assinatura } = await carregarAssinatura(db, request.sessao.contaId, agora);
    const nova = cancelar(avaliar(assinatura, agora), agora);
    await salvarAssinatura(db, nova, agora);
    await registrarEvento(db, nova, 'cancelada', { acessoAte: nova.acessoAte }, agora);
    return resposta(nova, agora);
  });

  app.post('/assinatura/reativar', { preHandler: permitirCobranca }, async (request) => {
    const { planoId } = TrocarPlanoReqSchema.parse(request.body);
    const agora = relogio.agora();
    const { assinatura, clienteRef } = await carregarAssinatura(db, request.sessao.contaId, agora);
    const atual = avaliar(assinatura, agora);
    const nova = reativar(atual, { planoId, agora });

    // `reativar` não cobra: fora do teste e do período pago, o período novo precisa de pagamento antes.
    let tipo: TipoFatura = 'prorata';
    let valorCentavos = 0;
    if (agora >= atual.testeTerminaEm && agora >= atual.periodoAtualFim) {
      tipo = atual.periodoAtualFim.getTime() === atual.testeTerminaEm.getTime() ? 'primeira' : 'renovacao';
      valorCentavos = valorMensalAssinatura({ ...atual, planoId, planoAgendado: null });
    } else if (agora >= atual.testeTerminaEm) {
      valorCentavos = calcularProrata({ ...atual, status: 'ativa' }, planoId, agora);
    }
    if (valorCentavos > 0) {
      if (!clienteRef) throw semCartao();
      const aprovada = await cobrarFatura(
        db,
        billing,
        atual,
        {
          tipo,
          valorCentavos,
          chaveIdempotencia: await chaveAvulsa(db, atual.id, 'rea'),
          clienteRef,
          descricao: `Reativação ${PLANOS[planoId].nome}`,
        },
        agora,
      );
      if (!aprovada) throw pagamentoRecusado();
    }

    await salvarAssinatura(db, nova, agora);
    await registrarEvento(db, nova, 'reativada', { planoId, valorCentavos }, agora);
    return resposta(nova, agora);
  });

  app.post('/assinatura/google-play/confirmar', dono, async (request) => {
    const req = ConfirmarCompraPlayReqSchema.parse(request.body);
    return AssinaturaResSchema.parse(
      await confirmarCompraGooglePlay(ambienteGooglePlay(deps), request.sessao.contaId, req, { exigirComprado: true }),
    );
  });

  app.post('/assinatura/google-play/restaurar', dono, async (request) => {
    const req = RestaurarCompraPlayReqSchema.parse(request.body);
    return AssinaturaResSchema.parse(
      await confirmarCompraGooglePlay(ambienteGooglePlay(deps), request.sessao.contaId, req, { exigirComprado: true }),
    );
  });

  app.post('/assinatura/gratuito', dono, async (request) =>
    AssinaturaResSchema.parse(
      await ativarPlanoGratuito(db, request.sessao.contaId, relogio, Boolean(cobrancaDesativada)),
    ));
}
