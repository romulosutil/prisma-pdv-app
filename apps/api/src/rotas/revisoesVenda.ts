import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import {
  DecidirRevisaoVendaReqSchema,
  EstadoRevisaoVendaSchema,
  ListaRevisoesVendaResSchema,
  RevisaoVendaSchema,
  SolicitarRevisaoVendaReqSchema,
} from '@pdv/shared';
import type { Deps } from '../deps';
import { ErroApi } from '../erros';
import { decidirRevisaoVenda, listarRevisoesVenda, solicitarRevisaoVenda } from '../servicos/revisoesVenda';

const ListaQuerySchema = z.object({ estado: EstadoRevisaoVendaSchema.optional() });
const IdParamsSchema = z.object({ id: z.uuid() });

/**
 * Revisão autenticada de venda rejeitada por estar fora da janela offline. Só o dono da conta decide;
 * não há aceitação automática nem rota administrativa.
 */
export function rotasRevisoesVenda(app: FastifyInstance, { db, relogio }: Deps): void {
  app.post('/sync/revisoes', async (request, reply) => {
    const req = SolicitarRevisaoVendaReqSchema.parse(request.body);
    if (req.aparelhoId !== request.sessao.aparelhoId) {
      throw new ErroApi(403, 'aparelho_invalido', 'O aparelho informado não é o da sessão.');
    }
    const { criada, revisao } = await solicitarRevisaoVenda(db, request.sessaoId, request.sessao, req, relogio);
    return reply.status(criada ? 201 : 200).send(RevisaoVendaSchema.parse(revisao));
  });

  app.get('/sync/revisoes', async (request) => {
    const { estado } = ListaQuerySchema.parse(request.query);
    const revisoes = await listarRevisoesVenda(db, request.sessaoId, request.sessao, estado, relogio);
    return ListaRevisoesVendaResSchema.parse({ revisoes });
  });

  app.post('/sync/revisoes/:id/decisao', async (request) => {
    const { id } = IdParamsSchema.parse(request.params);
    const req = DecidirRevisaoVendaReqSchema.parse(request.body);
    return RevisaoVendaSchema.parse(await decidirRevisaoVenda(db, request.sessaoId, request.sessao, id, req, relogio));
  });
}
