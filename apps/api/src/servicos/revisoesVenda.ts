import { and, desc, eq } from 'drizzle-orm';
import {
  MutacaoSchema,
  type DecidirRevisaoVendaReq,
  type EstadoRevisaoVenda,
  type Relogio,
  type RevisaoVenda,
  type SolicitarRevisaoVendaReq,
} from '@pdv/shared';
import { autorizacaoAtual, revalidarSessaoSync, type SessaoAutenticada } from '../auth';
import type { Db } from '../db/conexao';
import { contas, mutacoesAplicadas, revisoesVenda, vendas } from '../db/schema';
import { ErroApi } from '../erros';
import { aplicarVendaRevisada, foraDaJanelaOffline, hashMutacao, travarSync } from './sync';

type LinhaRevisao = typeof revisoesVenda.$inferSelect;

function serializar(r: LinhaRevisao): RevisaoVenda {
  // A mutação foi validada pelo contrato ao entrar e o trigger impede alterá-la depois.
  const mutacao = MutacaoSchema.parse(r.mutacao);
  if (mutacao.entidade !== 'venda' || mutacao.operacao !== 'upsert') throw new Error('Revisão de venda com mutação de outro tipo.');
  return {
    id: r.id,
    vendaId: r.vendaId,
    lojaId: r.lojaId,
    aparelhoId: r.aparelhoId,
    operadorId: r.operadorId,
    vendaCriadaEm: r.vendaCriadaEm.toISOString(),
    totalCentavos: r.totalCentavos,
    estado: r.estado,
    observacao: r.observacao,
    solicitadaEm: r.solicitadaEm.toISOString(),
    decididaEm: r.decididaEm?.toISOString() ?? null,
    decididaPor: r.decididaPor,
    justificativa: r.justificativa,
    venda: mutacao.dados,
  };
}

async function buscar(tx: Db, lojaId: string, id: string): Promise<LinhaRevisao | undefined> {
  const [linha] = await tx.select().from(revisoesVenda).where(and(eq(revisoesVenda.lojaId, lojaId), eq(revisoesVenda.id, id)));
  return linha;
}

/**
 * Registra, por escolha explícita do usuário no aparelho de origem, o pedido de revisão de uma venda
 * rejeitada por estar fora da janela offline. Não aplica nada: a venda só entra com o aceite do dono.
 */
export function solicitarRevisaoVenda(
  db: Db, sessaoId: string, sessao: SessaoAutenticada, req: SolicitarRevisaoVendaReq, relogio: Relogio,
): Promise<{ criada: boolean; revisao: RevisaoVenda }> {
  return db.transaction(async (tx) => {
    const { agora } = await travarSync(tx, sessaoId, sessao, relogio);
    const m = req.mutacao;
    if (m.entidade !== 'venda' || m.operacao !== 'upsert') {
      throw new ErroApi(400, 'mutacao_invalida', 'Só uma venda nova pode ser enviada para revisão.');
    }
    const v = m.dados;
    if (v.lojaId !== sessao.lojaId) throw new ErroApi(403, 'loja_invalida', 'A venda não é desta loja.');
    if (v.aparelhoId !== sessao.aparelhoId || v.operadorId !== sessao.operadorId) {
      throw new ErroApi(403, 'origem_invalida', 'Só o aparelho e o operador que fizeram a venda pedem a revisão.');
    }
    const { permissoes } = await autorizacaoAtual(tx, sessao.operadorId);
    if (!permissoes.includes('vender')) throw new ErroApi(403, 'permissao_negada', 'Seu vínculo não permite vender.');

    const hash = hashMutacao(m);
    const existente = await buscar(tx, sessao.lojaId, m.id);
    if (existente) {
      if (existente.hash !== hash) {
        throw new ErroApi(409, 'revisao_divergente', 'Já existe uma revisão para esta operação com outro conteúdo.');
      }
      return { criada: false, revisao: serializar(existente) };
    }

    const [ack] = await tx.select({ id: mutacoesAplicadas.id }).from(mutacoesAplicadas)
      .where(and(eq(mutacoesAplicadas.lojaId, sessao.lojaId), eq(mutacoesAplicadas.id, m.id)));
    const [salva] = await tx.select({ id: vendas.id }).from(vendas).where(and(eq(vendas.lojaId, sessao.lojaId), eq(vendas.id, v.id)));
    if (ack || salva) throw new ErroApi(409, 'venda_ja_confirmada', 'Esta venda já está confirmada no servidor.');
    if (!foraDaJanelaOffline(v.criadaEm, agora)) {
      throw new ErroApi(409, 'revisao_desnecessaria', 'A venda está dentro do prazo: basta sincronizar.');
    }

    const [criada] = await tx.insert(revisoesVenda).values({
      id: m.id,
      lojaId: sessao.lojaId,
      contaId: sessao.contaId,
      vendaId: v.id,
      aparelhoId: v.aparelhoId,
      operadorId: v.operadorId,
      vendaCriadaEm: new Date(v.criadaEm),
      totalCentavos: v.totalCentavos,
      mutacao: m,
      hash,
      observacao: req.observacao ? req.observacao : null,
      estado: 'pendente',
      solicitadaEm: agora,
      solicitadaPorSessao: sessaoId,
    }).returning();
    return { criada: true, revisao: serializar(criada!) };
  }, { isolationLevel: 'read committed' });
}

/** Dono: todas as revisões da loja da sessão. Demais papéis: só as próprias. Mais recentes primeiro. */
export function listarRevisoesVenda(
  db: Db, sessaoId: string, sessao: SessaoAutenticada, estado: EstadoRevisaoVenda | undefined, relogio: Relogio,
): Promise<RevisaoVenda[]> {
  return db.transaction(async (tx) => {
    await tx.select({ id: contas.id }).from(contas).where(eq(contas.id, sessao.contaId)).for('update');
    const papel = await revalidarSessaoSync(tx, sessaoId, sessao, relogio.agora());
    const linhas = await tx.select().from(revisoesVenda).where(and(
      eq(revisoesVenda.lojaId, sessao.lojaId),
      papel === 'dono' ? undefined : eq(revisoesVenda.operadorId, sessao.operadorId),
      estado ? eq(revisoesVenda.estado, estado) : undefined,
    )).orderBy(desc(revisoesVenda.solicitadaEm), desc(revisoesVenda.id));
    return linhas.map(serializar);
  });
}

/**
 * Decisão do dono. Aceitar aplica a venda guardada (nunca a do corpo) pelo caminho do push, dispensando só
 * a janela offline; se outra validação recusar, nada é gravado e a revisão continua pendente. A venda, o ACK
 * da mutação e a decisão entram na mesma transação. Recusar é definitivo e não grava venda nem ACK.
 */
export function decidirRevisaoVenda(
  db: Db, sessaoId: string, sessao: SessaoAutenticada, id: string, req: DecidirRevisaoVendaReq, relogio: Relogio,
): Promise<RevisaoVenda> {
  return db.transaction(async (tx) => {
    const { agora, papel } = await travarSync(tx, sessaoId, sessao, relogio);
    if (papel !== 'dono') throw new ErroApi(403, 'permissao_negada', 'Somente o dono decide a revisão de uma venda.');
    const revisao = await buscar(tx, sessao.lojaId, id);
    if (!revisao) throw new ErroApi(404, 'revisao_nao_encontrada', 'Revisão não encontrada.');

    const estado = req.decisao === 'aceitar' ? 'aceita' : 'recusada';
    if (revisao.estado !== 'pendente') {
      if (revisao.estado === estado) return serializar(revisao);
      throw new ErroApi(409, 'revisao_ja_decidida', 'Esta revisão já foi decidida de outra forma.');
    }

    if (req.decisao === 'aceitar') {
      const { venda } = serializar(revisao);
      const { permissoes } = await autorizacaoAtual(tx, sessao.operadorId);
      const origem: SessaoAutenticada = { contaId: sessao.contaId, lojaId: revisao.lojaId, aparelhoId: revisao.aparelhoId, operadorId: revisao.operadorId };
      const motivo = await aplicarVendaRevisada(tx, origem, papel, permissoes, agora, venda);
      // Lançar desfaz a transação: nada da venda é gravado e a revisão continua pendente.
      if (motivo) throw new ErroApi(409, 'aceite_bloqueado', 'A venda não pôde ser aceita por outra validação.', { motivo });
      await tx.insert(mutacoesAplicadas)
        .values({ id: revisao.id, lojaId: revisao.lojaId, aparelhoId: revisao.aparelhoId, criadoEm: agora })
        .onConflictDoNothing();
    }

    const [decidida] = await tx.update(revisoesVenda).set({
      estado,
      decididaEm: agora,
      decididaPor: sessao.operadorId,
      decididaPorAparelho: sessao.aparelhoId,
      justificativa: req.justificativa,
    }).where(and(eq(revisoesVenda.lojaId, revisao.lojaId), eq(revisoesVenda.id, revisao.id), eq(revisoesVenda.estado, 'pendente'))).returning();
    if (!decidida) throw new ErroApi(409, 'revisao_ja_decidida', 'Esta revisão foi decidida em paralelo. Atualize a lista.');
    return serializar(decidida);
  }, { isolationLevel: 'read committed' });
}
