import { and, eq } from 'drizzle-orm';
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { ConexaoProvedorPixSchema, ConexoesProvedorPixSchema } from '@pdv/shared';
import { exigirDono } from '../auth';
import { cobrancasPagamento } from '../db/schema';
import type { Deps } from '../deps';
import { ErroApi } from '../erros';
import type { AvisoBruto } from '../pagamentos/conectores/tipos';
import * as motor from '../servicos/cobrancasConector';
import { ambientePix, estornarCobrancaPix } from '../servicos/cobrancasPix';

const ProvedorParamsSchema = z.object({ provedor: z.string().max(32) });
const CobrancaParamsSchema = z.object({ id: z.uuid() });
const EstornoReqSchema = z.object({ valorCentavos: z.number().int().positive().optional() }).strict();

/** Rotas autenticadas dos conectores Pix (Asaas, PicPay, PagBank): conexão do lojista e estorno. Só o dono. */
export function rotasConectoresPix(app: FastifyInstance, deps: Deps): void {
  const dono = { preHandler: exigirDono(deps.db, deps.relogio) };

  app.get('/pagamentos/conexoes', dono, async (r) =>
    ConexoesProvedorPixSchema.parse(await motor.estados(motor.ambienteConector(deps), r.sessao.lojaId)));

  app.put('/pagamentos/conexoes/:provedor', dono, async (r, reply) => {
    const { provedor } = ProvedorParamsSchema.parse(r.params);
    const { conexao, criada } = await motor.conectar(motor.ambienteConector(deps), r.sessao, provedor, r.body ?? {});
    return reply.status(criada ? 201 : 200).send(ConexaoProvedorPixSchema.parse(conexao));
  });

  app.delete('/pagamentos/conexoes/:provedor', dono, async (r, reply) => {
    const { provedor } = ProvedorParamsSchema.parse(r.params);
    await motor.desconectar(motor.ambienteConector(deps), r.sessao.lojaId, provedor);
    return reply.status(204).send();
  });

  app.post('/pagamentos/cobrancas/:id/estornar', dono, async (r) => {
    const { id } = CobrancaParamsSchema.parse(r.params);
    const req = EstornoReqSchema.parse(r.body ?? {});
    const amb = motor.ambienteConector(deps);
    const [c] = await amb.db.select().from(cobrancasPagamento)
      .where(and(eq(cobrancasPagamento.id, id), eq(cobrancasPagamento.lojaId, r.sessao.lojaId)));
    if (!c) throw new ErroApi(404, 'cobranca_nao_encontrada', 'Cobrança não encontrada.');
    if (c.provedor === 'mercadopago') return estornarCobrancaPix(ambientePix(deps), r.sessao.lojaId, id, req);
    if (c.provedor === 'infinitepay') throw new ErroApi(409, 'estorno_indisponivel_infinitepay', 'A InfinitePay não tem API de estorno. Faça o estorno no aplicativo da InfinitePay.');
    if (!amb.registro.obter(c.provedor)) throw new ErroApi(409, 'estorno_indisponivel', 'Este provedor não permite estorno pelo PDV. Estorne no painel do provedor.');
    return motor.estornar(amb, r.sessao.lojaId, id, req);
  });
}

const cabecalhos = (h: Record<string, string | string[] | undefined>): Record<string, string | undefined> =>
  Object.fromEntries(Object.entries(h).map(([k, v]) => [k, Array.isArray(v) ? v.join(', ') : v]));

/** Webhook público dos conectores: autenticado pelo conector (segredo/assinatura) e sempre reconsultado no provedor. */
export function rotasWebhookConectoresPix(app: FastifyInstance, deps: Deps): void {
  app.post('/webhooks/pdv-pix/:provedor/:conexaoPublicaId', async (r, reply) => {
    const { provedor, conexaoPublicaId } = z.object({ provedor: z.string().max(32), conexaoPublicaId: z.string().max(64) }).parse(r.params);
    const aviso: AvisoBruto = {
      cabecalhos: cabecalhos(r.headers),
      corpoBruto: r.corpoBruto,
      corpo: r.body ?? null,
      consulta: (r.query ?? {}) as Record<string, unknown>,
    };
    const resultado = await motor.receberAviso(motor.ambienteConector(deps), provedor, conexaoPublicaId, aviso);
    return reply.status(200).send({ recebido: true, resultado });
  });
}
