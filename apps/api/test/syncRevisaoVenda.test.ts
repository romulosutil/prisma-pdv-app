import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { and, eq, sql } from 'drizzle-orm';
import {
  CONFIRMACAO_ACEITE_EXCEPCIONAL,
  gerarId,
  ListaRevisoesVendaResSchema,
  RevisaoVendaSchema,
  SyncPullResSchema,
  type Mutacao,
  type Sessao,
  type Venda,
} from '@pdv/shared';
import type { Conexao } from '../src/db/conexao';
import * as schema from '../src/db/schema';
import {
  abrirBanco,
  avancarEProcessar,
  chamar,
  contaEmTeste,
  criarAmbiente,
  enviar,
  INICIO,
  mutacao,
  NUMEROS,
  produto,
  venda,
  type Ambiente,
} from './ajuda';

let banco: Conexao;
let amb: Ambiente;
beforeAll(async () => { banco = await abrirBanco(); });
afterAll(async () => { await banco.fechar(); });
beforeEach(async () => { amb = await criarAmbiente(banco); });
afterEach(async () => { await amb.fechar(); });

type Origem = Pick<Sessao, 'token' | 'contaId' | 'lojaId' | 'operadorId' | 'aparelhoId'>;

const JUSTIFICATIVA = 'Conferido com o caderno de vendas do dia';
const aceitar = { decisao: 'aceitar', justificativa: JUSTIFICATIVA, confirmacao: CONFIRMACAO_ACEITE_EXCEPCIONAL };
const recusar = { decisao: 'recusar', justificativa: 'Venda lançada em duplicidade no caderno' };

async function convidar(dono: Origem, email: string, papel: 'operador' | 'gerente') {
  const r = await chamar(amb, 'POST', '/equipe/convites', { token: dono.token, corpo: { email, nome: email.split('@')[0], papel } });
  expect(r.status, JSON.stringify(r.corpo)).toBe(201);
  const codigo = await chamar(amb, 'POST', '/auth/codigo', { corpo: { email } });
  expect(codigo.status).toBe(200);
  const login = await chamar<Sessao>(amb, 'POST', '/auth/login', {
    corpo: { email, codigo: codigo.corpo.codigo, aparelhoId: gerarId(), aparelhoNome: 'Aparelho pessoal', operadorId: r.corpo.operadorId, aceitarConvite: true },
  });
  expect(login.status, JSON.stringify(login.corpo)).toBe(200);
  return login.corpo;
}

const empurrar = async (origem: Origem, ...mutacoes: Mutacao[]) => {
  const res = await enviar(amb, origem, mutacoes);
  expect(res.status).toBe(200);
  return res.corpo as { aceitas: string[]; rejeitadas: { id: string; motivo: string }[] };
};
const solicitar = (origem: Origem, m: Mutacao, extra: Record<string, unknown> = {}) =>
  chamar(amb, 'POST', '/sync/revisoes', { token: origem.token, corpo: { aparelhoId: origem.aparelhoId, mutacao: m, ...extra } });
const decidir = (quem: Origem, id: string, corpo: unknown) =>
  chamar(amb, 'POST', `/sync/revisoes/${id}/decisao`, { token: quem.token, corpo });
async function listar(quem: Origem, estado?: string) {
  const res = await chamar(amb, 'GET', `/sync/revisoes${estado ? `?estado=${estado}` : ''}`, { token: quem.token });
  expect(res.status).toBe(200);
  return ListaRevisoesVendaResSchema.parse(res.corpo).revisoes;
}

/** Tudo o que uma venda aceita grava: nada pode mudar num reenvio nem numa rejeição. */
async function contagens() {
  const db = amb.db;
  return {
    vendas: await db.$count(schema.vendas),
    itens: await db.$count(schema.itensVenda),
    pagamentos: await db.$count(schema.pagamentosVenda),
    mudancas: await db.$count(schema.mudancas),
    acks: await db.$count(schema.mutacoesAplicadas),
    movimentosEstoque: await db.$count(schema.movimentosEstoque),
    estoques: (await db.select({ id: schema.produtos.id, estoque: schema.produtos.estoque }).from(schema.produtos)).map((p) => `${p.id}:${p.estoque}`).sort(),
  };
}

/**
 * Dono (plano Pro) com produto em estoque; a venda é feita no INICIO pela `origem` escolhida e o relógio
 * passa 8 dias (cobrança aprovada: conta ativa, sem bloqueio de assinatura para aquela data).
 */
async function vendaAntiga(origemDe: (dono: Origem) => Promise<Origem> = async (d) => d, sobrescrever: Partial<Venda> = {}) {
  const dono = await contaEmTeste(amb, 'pro');
  const p = produto(dono.lojaId, { estoque: 10_000 });
  expect((await empurrar(dono, mutacao('produto', p))).rejeitadas).toEqual([]);
  const origem = await origemDe(dono);
  const v = venda(origem, {
    itens: [{ id: gerarId(), produtoId: p.id, descricao: 'Arroz 5kg', precoUnitarioCentavos: 2590, quantidadeMilesimos: 2000, totalCentavos: 5180 }],
    pagamentos: [{ id: gerarId(), meio: 'dinheiro', provedor: null, valorCentavos: 5180, trocoCentavos: 820 }],
    totalCentavos: 5180,
    criadaEm: INICIO.toISOString(),
    ...sobrescrever,
  });
  const m = mutacao('venda', v);
  await avancarEProcessar(amb, 7);
  amb.relogio.avancarDias(1);
  return { dono, origem, p, v, m };
}

describe('pedido de revisão', () => {
  it('venda de 8 dias é rejeitada; a revisão é registrada uma vez e o push continua rejeitando sem gravar nada', async () => {
    const { dono, v, m } = await vendaAntiga();
    expect(await empurrar(dono, m)).toEqual({ aceitas: [], rejeitadas: [{ id: m.id, motivo: 'venda_fora_da_janela_offline' }], cursor: expect.any(String) });
    const antes = await contagens();

    const criada = await solicitar(dono, m, { observacao: '  Sem internet na feira  ' });
    expect(criada.status, JSON.stringify(criada.corpo)).toBe(201);
    expect(RevisaoVendaSchema.parse(criada.corpo)).toEqual({
      id: m.id, vendaId: v.id, lojaId: dono.lojaId, aparelhoId: dono.aparelhoId, operadorId: dono.operadorId,
      vendaCriadaEm: v.criadaEm, totalCentavos: 5180, estado: 'pendente', observacao: 'Sem internet na feira',
      solicitadaEm: amb.relogio.agora().toISOString(), decididaEm: null, decididaPor: null, justificativa: null, venda: v,
    });

    const repetida = await solicitar(dono, m);
    expect(repetida.status).toBe(200);
    expect(repetida.corpo).toEqual(criada.corpo);

    // O push nunca aceita sozinho, nem com revisão pendente.
    expect((await empurrar(dono, m)).rejeitadas).toEqual([{ id: m.id, motivo: 'venda_em_revisao' }]);
    // Outra mutação com a mesma venda não herda a revisão.
    const outra = { ...m, id: gerarId() };
    expect((await empurrar(dono, outra)).rejeitadas).toEqual([{ id: outra.id, motivo: 'venda_fora_da_janela_offline' }]);
    expect(await contagens()).toEqual(antes);
    expect(await amb.db.$count(schema.revisoesVenda)).toBe(1);
  });

  it('mesmo ID com conteúdo diferente é recusado', async () => {
    const { dono, v, m } = await vendaAntiga();
    expect((await solicitar(dono, m)).status).toBe(201);
    const divergente = await solicitar(dono, { ...m, dados: { ...v, pagamentos: [{ ...v.pagamentos[0]!, valorCentavos: 5180, trocoCentavos: 0 }] } } as Mutacao);
    expect(divergente.status).toBe(409);
    expect(divergente.corpo.erro).toBe('revisao_divergente');
  });

  it('venda dentro da janela ou já confirmada não vira revisão', async () => {
    const dono = await contaEmTeste(amb, 'pro');
    const recente = mutacao('venda', venda(dono, { criadaEm: amb.relogio.agora().toISOString() }));
    const desnecessaria = await solicitar(dono, recente);
    expect(desnecessaria.status).toBe(409);
    expect(desnecessaria.corpo.erro).toBe('revisao_desnecessaria');

    expect((await empurrar(dono, recente)).aceitas).toEqual([recente.id]);
    amb.relogio.avancarDias(8);
    const confirmada = await solicitar(dono, recente);
    expect(confirmada.status).toBe(409);
    expect(confirmada.corpo.erro).toBe('venda_ja_confirmada');
    expect(await amb.db.$count(schema.revisoesVenda)).toBe(0);
  });

  it('só o aparelho e o operador de origem pedem, e só para venda nova da própria loja', async () => {
    const { dono, v, m } = await vendaAntiga();
    const outroAparelho = await chamar(amb, 'POST', '/sync/revisoes', { token: dono.token, corpo: { aparelhoId: gerarId(), mutacao: m } });
    expect([outroAparelho.status, outroAparelho.corpo.erro]).toEqual([403, 'aparelho_invalido']);

    const alheia = await solicitar(dono, mutacao('venda', { ...v, id: gerarId(), aparelhoId: gerarId() }));
    expect([alheia.status, alheia.corpo.erro]).toEqual([403, 'origem_invalida']);
    const outraLoja = await solicitar(dono, mutacao('venda', { ...v, id: gerarId(), lojaId: gerarId() }));
    expect([outraLoja.status, outraLoja.corpo.erro]).toEqual([403, 'loja_invalida']);
    const deProduto = await solicitar(dono, mutacao('produto', produto(dono.lojaId)));
    expect([deProduto.status, deProduto.corpo.erro]).toEqual([400, 'mutacao_invalida']);
    const longa = await solicitar(dono, m, { observacao: 'x'.repeat(501) });
    expect(longa.status).toBe(400);
    const semSessao = await chamar(amb, 'POST', '/sync/revisoes', { corpo: { aparelhoId: dono.aparelhoId, mutacao: m } });
    expect(semSessao.status).toBe(401);
    expect(await amb.db.$count(schema.revisoesVenda)).toBe(0);
  });
});

describe('decisão do dono', () => {
  it('operador e gerente não decidem; cada um vê só as próprias; outra conta não vê nem decide', async () => {
    let gerente!: Origem;
    const { dono, origem: operador, m } = await vendaAntiga(async (d) => {
      gerente = await convidar(d, 'gerente@exemplo.com', 'gerente');
      return convidar(d, 'ana@exemplo.com', 'operador');
    });
    const outra = await contaEmTeste(amb, 'pro', NUMEROS.outroAprova);
    expect((await solicitar(operador, m)).status).toBe(201);

    for (const quem of [operador, gerente]) {
      const proibida = await decidir(quem, m.id, aceitar);
      expect([proibida.status, proibida.corpo.erro]).toEqual([403, 'permissao_negada']);
    }
    const alheia = await decidir(outra, m.id, aceitar);
    expect([alheia.status, alheia.corpo.erro]).toEqual([404, 'revisao_nao_encontrada']);
    const inexistente = await decidir(dono, gerarId(), aceitar);
    expect([inexistente.status, inexistente.corpo.erro]).toEqual([404, 'revisao_nao_encontrada']);

    expect((await listar(operador)).map((r) => r.id)).toEqual([m.id]);
    expect(await listar(gerente)).toEqual([]);
    expect(await listar(outra)).toEqual([]);
    expect((await listar(dono, 'pendente')).map((r) => r.id)).toEqual([m.id]);
    expect(await listar(dono, 'aceita')).toEqual([]);
    expect((await chamar(amb, 'GET', '/sync/revisoes?estado=outro', { token: dono.token })).status).toBe(400);
    expect(await amb.db.$count(schema.vendas)).toBe(0);
    expect((await listar(dono))[0]).toMatchObject({ estado: 'pendente', decididaEm: null });
  });

  it('aceitar exige a frase de confirmação e justificativa de 10 a 500 caracteres', async () => {
    const { dono, m } = await vendaAntiga();
    expect((await solicitar(dono, m)).status).toBe(201);
    for (const corpo of [
      { decisao: 'aceitar', justificativa: JUSTIFICATIVA },
      { ...aceitar, confirmacao: 'confirmo' },
      { ...aceitar, justificativa: '   curta   ' },
      { ...aceitar, justificativa: 'x'.repeat(501) },
      { ...recusar, confirmacao: CONFIRMACAO_ACEITE_EXCEPCIONAL },
      { decisao: 'talvez', justificativa: JUSTIFICATIVA },
    ]) {
      const res = await decidir(dono, m.id, corpo);
      expect(res.status, JSON.stringify(corpo)).toBe(400);
    }
    expect((await listar(dono))[0]!.estado).toBe('pendente');
  });

  it('aceite grava a venda da origem com a data original, um ACK e a auditoria; o reenvio não duplica nada', async () => {
    const { dono, origem: operador, p, v, m } = await vendaAntiga((d) => convidar(d, 'ana@exemplo.com', 'operador'));
    expect((await empurrar(operador, m)).rejeitadas).toEqual([{ id: m.id, motivo: 'venda_fora_da_janela_offline' }]);
    expect((await solicitar(operador, m)).status).toBe(201);
    const antes = await contagens();

    amb.relogio.avancarHoras(1);
    const decidiuEm = amb.relogio.agora().toISOString();
    // O corpo não carrega venda: só a guardada na revisão pode ser aplicada.
    const res = await decidir(dono, m.id, { ...aceitar, justificativa: `  ${JUSTIFICATIVA}  ` });
    expect(res.status, JSON.stringify(res.corpo)).toBe(200);
    expect(RevisaoVendaSchema.parse(res.corpo)).toMatchObject({
      id: m.id, estado: 'aceita', decididaEm: decidiuEm, decididaPor: dono.operadorId, justificativa: JUSTIFICATIVA,
      operadorId: operador.operadorId, aparelhoId: operador.aparelhoId,
    });
    const [linha] = await amb.db.select().from(schema.revisoesVenda).where(eq(schema.revisoesVenda.id, m.id));
    expect(linha).toMatchObject({ decididaPorAparelho: dono.aparelhoId, solicitadaPorSessao: expect.any(String), estado: 'aceita' });

    const depois = await contagens();
    expect(depois).toMatchObject({
      vendas: antes.vendas + 1, itens: antes.itens + 1, pagamentos: antes.pagamentos + 1, acks: antes.acks + 1,
      movimentosEstoque: antes.movimentosEstoque + 1, mudancas: antes.mudancas + 2, // venda + produto (baixa)
    });
    const [gravada] = await amb.db.select().from(schema.vendas).where(eq(schema.vendas.id, v.id));
    expect(gravada).toMatchObject({ criadoEm: INICIO, operadorId: operador.operadorId, aparelhoId: operador.aparelhoId, lojaId: dono.lojaId });
    const [prod] = await amb.db.select().from(schema.produtos).where(eq(schema.produtos.id, p.id));
    expect(prod!.estoque).toBe(8_000);
    expect(await amb.db.select().from(schema.mutacoesAplicadas).where(eq(schema.mutacoesAplicadas.id, m.id)))
      .toEqual([{ id: m.id, lojaId: dono.lojaId, aparelhoId: operador.aparelhoId, criadoEm: new Date(decidiuEm) }]);

    // Reenvio da mesma mutação pelo aparelho: caminho idempotente do ACK.
    expect((await empurrar(operador, m)).aceitas).toEqual([m.id]);
    expect(await contagens()).toEqual(depois);

    // O pull traz a venda com a data original.
    const pull = await chamar(amb, 'GET', '/sync/pull?desde=0', { token: operador.token });
    expect(SyncPullResSchema.parse(pull.corpo).mudancas).toContainEqual({ entidade: 'venda', operacao: 'upsert', dados: v });

    // Decisão repetida é idempotente; a oposta, recusada. Nada muda.
    amb.relogio.avancarHoras(1);
    const repetida = await decidir(dono, m.id, aceitar);
    expect([repetida.status, repetida.corpo]).toEqual([200, res.corpo]);
    const oposta = await decidir(dono, m.id, recusar);
    expect([oposta.status, oposta.corpo.erro]).toEqual([409, 'revisao_ja_decidida']);
    // O pedido repetido devolve a revisão já decidida.
    const pedido = await solicitar(operador, m);
    expect([pedido.status, pedido.corpo.estado]).toEqual([200, 'aceita']);
    expect(await contagens()).toEqual(depois);
    expect((await listar(dono, 'aceita')).map((r) => r.id)).toEqual([m.id]);
    expect(await listar(dono, 'pendente')).toEqual([]);
  });

  it('recusa é definitiva: o push passa a devolver venda_recusada_na_revisao e nada é gravado', async () => {
    const { dono, m } = await vendaAntiga();
    expect((await solicitar(dono, m)).status).toBe(201);
    const antes = await contagens();

    const res = await decidir(dono, m.id, recusar);
    expect(res.status).toBe(200);
    expect(res.corpo).toMatchObject({ estado: 'recusada', decididaPor: dono.operadorId, justificativa: recusar.justificativa, decididaEm: amb.relogio.agora().toISOString() });
    expect((await empurrar(dono, m)).rejeitadas).toEqual([{ id: m.id, motivo: 'venda_recusada_na_revisao' }]);
    expect((await decidir(dono, m.id, recusar)).status).toBe(200);
    const aceite = await decidir(dono, m.id, aceitar);
    expect([aceite.status, aceite.corpo.erro]).toEqual([409, 'revisao_ja_decidida']);
    expect(await contagens()).toEqual(antes);
  });

  it('aceite barrado por outra validação (caixa inválido) não grava nada e mantém a revisão pendente', async () => {
    const { dono, m } = await vendaAntiga(undefined, { caixaId: gerarId() });
    expect((await empurrar(dono, m)).rejeitadas).toEqual([{ id: m.id, motivo: 'caixa_invalido' }]);
    expect((await solicitar(dono, m)).status).toBe(201);
    const antes = await contagens();

    const res = await decidir(dono, m.id, aceitar);
    expect(res.status).toBe(409);
    expect(res.corpo).toMatchObject({ erro: 'aceite_bloqueado', motivo: 'caixa_invalido' });
    expect(await contagens()).toEqual(antes);
    expect((await listar(dono))[0]).toMatchObject({ estado: 'pendente', decididaEm: null, decididaPor: null, justificativa: null });
    // Recusar continua possível depois do bloqueio.
    expect((await decidir(dono, m.id, recusar)).corpo.estado).toBe('recusada');
  });

  it('aceite barrado pela assinatura: venda feita quando a conta já estava suspensa', async () => {
    const dono = await contaEmTeste(amb, 'pro', NUMEROS.recusaCobranca);
    await avancarEProcessar(amb, 7); // inadimplente
    await avancarEProcessar(amb, 8); // suspensa (carência vencida)
    const suspensa = mutacao('venda', venda(dono, { criadaEm: amb.relogio.agora().toISOString() }));
    amb.relogio.avancarDias(8);
    expect((await empurrar(dono, suspensa)).rejeitadas).toEqual([{ id: suspensa.id, motivo: 'assinatura_suspensa' }]);
    expect((await solicitar(dono, suspensa)).status).toBe(201);

    const res = await decidir(dono, suspensa.id, aceitar);
    expect(res.corpo).toMatchObject({ erro: 'aceite_bloqueado', motivo: 'assinatura_suspensa' });
    expect(res.status).toBe(409);
    expect(await amb.db.$count(schema.vendas)).toBe(0);
    expect(await amb.db.$count(schema.mutacoesAplicadas)).toBe(0);
  });
});

describe('auditoria imutável no banco', () => {
  const mensagem = async (p: Promise<unknown>): Promise<string> => {
    try { await p; } catch (erro) {
      const e = erro as { message?: string; cause?: { message?: string } };
      return `${e.message ?? ''} ${e.cause?.message ?? ''}`;
    }
    return 'sem erro';
  };

  it('revisão decidida não muda, nenhuma é excluída e a pendente só recebe a decisão', async () => {
    const { dono, m } = await vendaAntiga();
    const outra = await vendaAntigaDaMesmaConta(dono);
    expect((await solicitar(dono, m)).status).toBe(201);
    expect((await solicitar(dono, outra)).status).toBe(201);
    expect((await decidir(dono, m.id, recusar)).status).toBe(200);
    const doId = (id: string) => and(eq(schema.revisoesVenda.lojaId, dono.lojaId), eq(schema.revisoesVenda.id, id));

    expect(await mensagem(amb.db.update(schema.revisoesVenda).set({ justificativa: 'Trocando a justificativa' }).where(doId(m.id)))).toMatch(/ja decidida/);
    expect(await mensagem(amb.db.execute(sql`update revisoes_venda set estado = 'pendente', decidida_em = null, decidida_por = null, decidida_por_aparelho = null, justificativa = null where id = ${m.id}`))).toMatch(/ja decidida/);
    expect(await mensagem(amb.db.delete(schema.revisoesVenda).where(doId(m.id)))).toMatch(/nao pode ser excluido/);
    expect(await mensagem(amb.db.delete(schema.revisoesVenda).where(doId(outra.id)))).toMatch(/nao pode ser excluido/);
    expect(await mensagem(amb.db.update(schema.revisoesVenda).set({ totalCentavos: 1 }).where(doId(outra.id)))).toMatch(/somente a decisao/);
    expect(await mensagem(amb.db.update(schema.revisoesVenda).set({ estado: 'aceita' }).where(doId(outra.id)))).toMatch(/revisoes_venda_decisao_check/);

    // A exceção da remoção autorizada vale só para a conta marcada na própria transação.
    expect(await mensagem(amb.db.transaction(async (tx) => {
      await tx.execute(sql`select set_config('pdv.remocao_conta_autorizada', ${gerarId()}, true)`);
      await tx.delete(schema.revisoesVenda).where(doId(m.id));
    }))).toMatch(/nao pode ser excluido/);
    expect(await amb.db.$count(schema.revisoesVenda)).toBe(2);
    const [decidida] = await amb.db.select().from(schema.revisoesVenda).where(doId(m.id));
    expect(decidida).toMatchObject({ estado: 'recusada', justificativa: recusar.justificativa });

    await amb.db.transaction(async (tx) => {
      await tx.execute(sql`select set_config('pdv.remocao_conta_autorizada', ${dono.contaId}, true)`);
      await tx.delete(schema.revisoesVenda).where(eq(schema.revisoesVenda.contaId, dono.contaId));
    });
    expect(await amb.db.$count(schema.revisoesVenda)).toBe(0);
  });
});

/** Segunda venda antiga da mesma origem (a venda do cenário já tem 8 dias). */
async function vendaAntigaDaMesmaConta(dono: Origem): Promise<Mutacao> {
  return mutacao('venda', venda(dono, { criadaEm: new Date(INICIO.getTime() + 3_600_000).toISOString() }));
}
