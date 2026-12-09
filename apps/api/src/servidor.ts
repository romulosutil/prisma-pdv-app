import cors from '@fastify/cors';
import { ErroTransicao } from '@pdv/shared';
import Fastify, { type FastifyInstance, type FastifyRequest } from 'fastify';
import { sql } from 'drizzle-orm';
import { z } from 'zod';
import { exigirSessao } from './auth';
import type { Deps } from './deps';
import { ErroApi } from './erros';
import { rotasAssinatura, rotasAssinaturaPublicas, rotasPlanos } from './rotas/assinatura';
import { rotasCatalogo } from './rotas/catalogo';
import { rotasConta, rotasContaProtegidas } from './rotas/conta';
import { rotasDev } from './rotas/dev';
import { rotasSync } from './rotas/sync';
import { rotasRevisoesVenda } from './rotas/revisoesVenda';
import { rotasRecuperacao } from './rotas/recuperacao';
import { rotasEquipe } from './rotas/equipe';
import { rotasGestao } from './rotas/gestao';
import { rotasCaixa } from './rotas/caixa';
import { rotasSuporte } from './rotas/suporte';
import { rotasCadastro } from './rotas/cadastro';
import { rotasPaginasPublicas } from './rotas/paginasPublicas';
import { rotasPagamentos, rotasWebhookPagamentos } from './rotas/pagamentos';
import { rotasConectoresPix, rotasWebhookConectoresPix } from './rotas/conectoresPix';
import { rotasOAuthMercadoPago, rotasOAuthMercadoPagoPublicas } from './rotas/oauthMercadoPago';

// Mensagens de validação do zod em português, inclusive nos schemas do @pdv/shared.
z.config(z.locales.pt());

export interface ConfigApp extends Deps {
  /** `true` em produção; os testes passam um destino para conferir o que vai para o log. */
  logger?: boolean | { level?: string; stream?: { write(linha: string): void } };
  /** Permite homologação local sem ferramentas de desenvolvimento. Nunca habilita /dev em produção. */
  habilitarRotasDev?: boolean;
}

/** Campos sensíveis nunca chegam ao log, mesmo que um serializador passe a incluí-los. */
export const CAMINHOS_LOG_REDIGIDOS = [
  'req.headers.authorization',
  'req.headers.cookie',
  'req.body.codigo',
  'req.body.codigoCadastro',
  'req.body.email',
  'req.body.senha',
  'res.headers["set-cookie"]',
];

/** Mantém o caminho e os nomes dos parâmetros da query; cada valor vira `[redigido]` (token de webhook, `code` e `state` do OAuth). */
export function redigirQueryDaUrl(url: string | undefined): string | undefined {
  if (!url) return url;
  const corte = url.indexOf('?');
  if (corte === -1) return url;
  const caminho = url.slice(0, corte);
  const resto = url.slice(corte + 1);
  const cerquilha = resto.indexOf('#');
  const query = cerquilha === -1 ? resto : resto.slice(0, cerquilha);
  if (!query) return caminho;
  const pares = query.split('&').filter((par) => par !== '').map((par) => {
    const igual = par.indexOf('=');
    return `${igual === -1 ? par : par.slice(0, igual)}=[redigido]`;
  });
  return `${caminho}?${pares.join('&')}`;
}

/** Mesmos campos do serializador padrão do Fastify, mas sem valores de query string. */
function serializarReq(req: Pick<FastifyRequest, 'method' | 'url' | 'headers' | 'host' | 'ip' | 'socket'>) {
  return {
    method: req.method,
    url: redigirQueryDaUrl(req.url),
    version: req.headers?.['accept-version'] as string | undefined,
    host: req.host,
    remoteAddress: req.ip,
    remotePort: req.socket ? req.socket.remotePort : undefined,
  };
}

function opcoesLogger(logger: ConfigApp['logger']) {
  if (!logger) return false;
  const base = logger === true ? {} : logger;
  return { ...base, redact: { paths: CAMINHOS_LOG_REDIGIDOS }, serializers: { req: serializarReq } };
}

function descreverErroZod(erro: z.ZodError): string {
  const primeiro = erro.issues[0];
  if (!primeiro) return 'Requisição inválida.';
  const campo = primeiro.path.join('.');
  return campo ? `Requisição inválida (${campo}): ${primeiro.message}` : `Requisição inválida: ${primeiro.message}`;
}

/** NODE_ENV é lido aqui, na criação: em produção as rotas /dev nem existem. */
export async function criarApp(config: ConfigApp): Promise<FastifyInstance> {
  const producao = process.env.NODE_ENV === 'production';
  if (producao && config.emissaoCodigo?.modo !== 'email') throw new Error('Configuração de emissão de código inválida.');
  const deps: Deps = {
    db: config.db,
    relogio: config.relogio,
    billing: config.billing,
    billingProvider: config.billingProvider,
    cobrancaDesativada: config.cobrancaDesativada,
    googlePlay: config.googlePlay,
    emissaoCodigo: config.emissaoCodigo ?? { modo: 'desenvolvimento' },
    fontesEan: config.fontesEan,
    orcamentoEanMs: config.orcamentoEanMs,
    timeoutPorFonteEanMs: config.timeoutPorFonteEanMs,
    cacheNegativoEanMs: config.cacheNegativoEanMs,
    revisorPlay: config.revisorPlay ?? null,
    pagamentos: config.pagamentos,
  };
  const app = Fastify({ logger: opcoesLogger(config.logger) });
  // Referência precisa para novas operações do aparelho; não depende do Date HTTP arredondado.
  app.addHook('onSend', async (_request, reply, payload) => {
    reply.header('x-pdv-agora', deps.relogio.agora().toISOString());
    return payload;
  });

  // Aceita POST com Content-Type JSON e corpo vazio (ex.: /assinatura/cancelar).
  // O texto bruto fica em `request.corpoBruto`: alguns provedores assinam o corpo exato (ex.: PagBank).
  app.decorateRequest('corpoBruto', '');
  app.addContentTypeParser('application/json', { parseAs: 'string' }, (request, corpo, feito) => {
    const texto = String(corpo);
    request.corpoBruto = texto;
    if (texto === '') return feito(null, undefined);
    try {
      feito(null, JSON.parse(texto));
    } catch {
      feito(new ErroApi(400, 'json_invalido', 'O corpo da requisição não é um JSON válido.'), undefined);
    }
  });

  app.setErrorHandler((erro, request, reply) => {
    if (erro instanceof ErroApi) return reply.status(erro.status).send({ ...erro.dados, erro: erro.codigo, mensagem: erro.message });
    if (erro instanceof z.ZodError) {
      return reply.status(400).send({ erro: 'requisicao_invalida', mensagem: descreverErroZod(erro) });
    }
    if (erro instanceof ErroTransicao) return reply.status(409).send({ erro: 'transicao_invalida', mensagem: erro.message });
    // Erros do próprio Fastify (corpo grande demais, tipo de conteúdo não suportado...).
    if (erro instanceof Error && 'statusCode' in erro && typeof erro.statusCode === 'number' && erro.statusCode < 500) {
      return reply.status(erro.statusCode).send({ erro: 'requisicao_invalida', mensagem: erro.message });
    }
    // Erros do driver podem carregar SQL/params, incluindo mensagens pessoais de suporte.
    // O request ID do logger permite correlacionar a falha sem divulgar esses dados.
    request.log.error({ codigo: 'erro_interno' }, 'Falha interna na API.');
    return reply.status(500).send({ erro: 'erro_interno', mensagem: 'Erro interno. Tente novamente em instantes.' });
  });
  app.setNotFoundHandler((_request, reply) =>
    reply.status(404).send({ erro: 'rota_nao_encontrada', mensagem: 'Rota não encontrada.' }),
  );

  if (!producao) {
    await app.register(cors, { origin: true, methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'], exposedHeaders: ['x-pdv-agora'] });
  }

  app.get('/saude', async () => {
    await deps.db.execute(sql`select 1`);
    return { status: 'ok' };
  });
  rotasPaginasPublicas(app);
  rotasPlanos(app);
  rotasAssinaturaPublicas(app, deps);
  rotasConta(app, deps);
  rotasCadastro(app, deps);
  rotasRecuperacao(app, deps);
  // Público: autenticado pela assinatura HMAC do Mercado Pago, não pela sessão.
  rotasWebhookPagamentos(app, deps);
  rotasWebhookConectoresPix(app, deps);
  // Público: retorno do OAuth (autenticado pelo `state` de uso único) e webhook da aplicação da plataforma.
  rotasOAuthMercadoPagoPublicas(app, deps);
  if (!producao && config.habilitarRotasDev !== false) rotasDev(app, deps);

  await app.register(async (privado) => {
    privado.decorateRequest('sessao');
    privado.addHook('onRequest', exigirSessao(deps.db, deps.relogio));
    rotasContaProtegidas(privado, deps);
    rotasEquipe(privado, deps);
    rotasCaixa(privado, deps);
    rotasGestao(privado, deps);
    rotasSuporte(privado, deps);
    rotasAssinatura(privado, deps);
    rotasSync(privado, deps);
    rotasRevisoesVenda(privado, deps);
    rotasCatalogo(privado, deps);
    rotasPagamentos(privado, deps);
    rotasConectoresPix(privado, deps);
    rotasOAuthMercadoPago(privado, deps);
  });

  return app;
}
