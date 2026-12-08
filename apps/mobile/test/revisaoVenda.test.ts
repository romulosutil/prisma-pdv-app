// P0-02-F: cliente HTTP e regras do serviço para a revisão, pelo dono, de venda fora da janela offline.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CONFIRMACAO_ACEITE_EXCEPCIONAL, type Mutacao, type RevisaoVenda, type Sessao, type SyncPullRes, type SyncPushReq, type SyncPushRes, type Venda } from '@pdv/shared';
import type { EntradaSync, RepositorioSync } from '../src/dados/syncTipos';
import { ErroBackend, mensagemDeErro, type Backend } from '../src/servicos/backend';
import { BackendHttp } from '../src/servicos/backendHttp';
import { descreverMotivoSync } from '../src/servicos/motivosSync';
import { SincronizacaoServico } from '../src/servicos/sincronizacao';

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const agora = '2026-10-30T12:00:00.000Z';
const antiga = '2026-10-21T15:30:00.000Z';
const sessao: Sessao = { token: 'token', contaId: id(1), lojaId: id(2), operadorId: id(3), aparelhoId: id(4) };
const venda: Venda = {
  id: id(50), lojaId: sessao.lojaId, aparelhoId: sessao.aparelhoId, operadorId: sessao.operadorId,
  itens: [{ id: id(51), produtoId: null, descricao: 'Pão', precoUnitarioCentavos: 100, quantidadeMilesimos: 2000, totalCentavos: 200 }],
  pagamentos: [{ id: id(52), meio: 'dinheiro', provedor: null, valorCentavos: 200, trocoCentavos: 300 }],
  totalCentavos: 200, status: 'concluida', criadaEm: antiga,
};
const mutacaoVenda = (n: number, dados: Venda = { ...venda, id: id(n + 500) }): Mutacao => ({ id: id(n), criadaEm: antiga, entidade: 'venda', operacao: 'upsert', dados });
const entrada = (mutacao: Mutacao, motivo: string | null = 'venda_fora_da_janela_offline', bloqueada = true): EntradaSync => ({ mutacao, tentativas: 1, proximaTentativaEm: null, motivo, bloqueada });
const vizinho = (): EntradaSync => ({ mutacao: { id: id(10), entidade: 'produto', operacao: 'delete', dados: { id: id(110) }, criadaEm: agora }, tentativas: 0, proximaTentativaEm: null, motivo: null, bloqueada: false });
const revisao = (m: Mutacao, estado: RevisaoVenda['estado'] = 'pendente', extra: Partial<RevisaoVenda> = {}): RevisaoVenda => ({
  id: m.id, vendaId: (m.dados as Venda).id, lojaId: sessao.lojaId, aparelhoId: sessao.aparelhoId, operadorId: sessao.operadorId, vendaCriadaEm: antiga, totalCentavos: 200,
  estado, observacao: null, solicitadaEm: agora, decididaEm: estado === 'pendente' ? null : agora, decididaPor: estado === 'pendente' ? null : sessao.operadorId,
  justificativa: estado === 'pendente' ? null : 'Conferido com o caderno', venda: (m.dados as Venda), ...extra,
});

const resposta = (corpo: unknown, status = 200) => new Response(JSON.stringify(corpo), { status, headers: { 'Content-Type': 'application/json' } });

afterEach(() => { vi.unstubAllGlobals(); });

describe('cliente HTTP da revisão', () => {
  it('envia a mutação intacta, lista por estado e decide com a confirmação literal', async () => {
    const m = mutacaoVenda(60);
    const fetch = vi.fn()
      .mockResolvedValueOnce(resposta(revisao(m), 201))
      .mockResolvedValueOnce(resposta({ revisoes: [revisao(m)] }))
      .mockResolvedValueOnce(resposta({ revisoes: [] }))
      .mockResolvedValueOnce(resposta(revisao(m, 'aceita')));
    vi.stubGlobal('fetch', fetch);
    const backend = new BackendHttp('http://api', () => 'outro');
    expect(await backend.solicitarRevisaoVenda({ aparelhoId: sessao.aparelhoId, mutacao: m, observacao: 'Feira sem sinal' }, 'capturado')).toEqual(revisao(m));
    expect(await backend.listarRevisoesVenda('pendente', 'capturado')).toEqual([revisao(m)]);
    expect(await backend.listarRevisoesVenda(undefined, 'capturado')).toEqual([]);
    await backend.decidirRevisaoVenda(m.id, { decisao: 'aceitar', justificativa: 'Conferido com o caderno', confirmacao: CONFIRMACAO_ACEITE_EXCEPCIONAL }, 'capturado');
    const [pedido, lista, todas, decisao] = fetch.mock.calls;
    expect(pedido![0]).toBe('http://api/sync/revisoes');
    expect(pedido![1]).toMatchObject({ method: 'POST', headers: { Authorization: 'Bearer capturado' } });
    expect(JSON.parse(pedido![1].body)).toEqual({ aparelhoId: sessao.aparelhoId, mutacao: m, observacao: 'Feira sem sinal' });
    expect(lista![0]).toBe('http://api/sync/revisoes?estado=pendente');
    expect(todas![0]).toBe('http://api/sync/revisoes');
    expect(decisao![0]).toBe(`http://api/sync/revisoes/${m.id}/decisao`);
    expect(JSON.parse(decisao![1].body)).toEqual({ decisao: 'aceitar', justificativa: 'Conferido com o caderno', confirmacao: 'Confirmo que esta venda aconteceu na data original' });
  });

  it('não envia decisão fora do contrato', async () => {
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    const backend = new BackendHttp('http://api', () => 'tok');
    await expect(backend.decidirRevisaoVenda(id(60), { decisao: 'aceitar', justificativa: 'curta', confirmacao: CONFIRMACAO_ACEITE_EXCEPCIONAL })).rejects.toThrow();
    await expect(backend.decidirRevisaoVenda(id(60), { decisao: 'aceitar', justificativa: 'Conferido com o caderno', confirmacao: 'Confirmo' } as never)).rejects.toThrow();
    await expect(backend.decidirRevisaoVenda('nao-e-uuid', { decisao: 'recusar', justificativa: 'Venda em duplicidade' })).rejects.toMatchObject({ codigo: 'valor_invalido' });
    expect(fetch).not.toHaveBeenCalled();
  });

  it('traduz os códigos da revisão e o motivo do aceite bloqueado', async () => {
    const fetch = vi.fn()
      .mockResolvedValueOnce(resposta({ erro: 'aceite_bloqueado', motivo: 'caixa_invalido', mensagem: 'A venda não pôde ser aceita por outra validação.' }, 409))
      .mockResolvedValueOnce(resposta({ erro: 'permissao_negada', mensagem: 'Somente o dono.' }, 403))
      .mockResolvedValueOnce(resposta({ erro: 'revisao_nao_encontrada', mensagem: 'Revisão não encontrada.' }, 404))
      .mockResolvedValueOnce(resposta({ erro: 'revisao_ja_decidida', mensagem: 'Já decidida.' }, 409))
      .mockResolvedValueOnce(resposta({ erro: 'revisao_divergente', mensagem: 'Outro conteúdo.' }, 409))
      .mockResolvedValueOnce(resposta({ erro: 'aparelho_invalido', mensagem: 'Outro aparelho.' }, 403));
    vi.stubGlobal('fetch', fetch);
    const backend = new BackendHttp('http://api', () => 'tok');
    const decidir = () => backend.decidirRevisaoVenda(id(60), { decisao: 'recusar', justificativa: 'Venda em duplicidade' });
    const bloqueado = await decidir().catch((e: unknown) => e);
    expect(bloqueado).toMatchObject({ codigo: 'aceite_bloqueado', status: 409, detalhe: 'caixa_invalido' });
    expect(mensagemDeErro(bloqueado)).toBe('A venda não pôde ser aceita: o turno de caixa da venda não confere (outro aparelho, operador ou horário fora do turno). Nada foi gravado e a revisão continua pendente.');
    await expect(decidir()).rejects.toMatchObject({ codigo: 'permissao_negada', status: 403 });
    await expect(decidir()).rejects.toMatchObject({ codigo: 'revisao_nao_encontrada', status: 404 });
    await expect(decidir()).rejects.toMatchObject({ codigo: 'revisao_ja_decidida' });
    const divergente = await backend.solicitarRevisaoVenda({ aparelhoId: sessao.aparelhoId, mutacao: mutacaoVenda(60) }).catch((e: unknown) => e);
    expect(divergente).toMatchObject({ codigo: 'revisao_divergente' });
    expect(mensagemDeErro(divergente)).toContain('outro conteúdo');
    await expect(backend.solicitarRevisaoVenda({ aparelhoId: sessao.aparelhoId, mutacao: mutacaoVenda(60) })).rejects.toMatchObject({ codigo: 'origem_invalida' });
    expect(mensagemDeErro(new ErroBackend('aceite_bloqueado', '', 409, 'motivo_novo'))).toContain('(motivo_novo)');
  });

  it('descreve os motivos da revisão em português', () => {
    expect(descreverMotivoSync('venda_fora_da_janela_offline')).toContain('precisa de revisão do dono');
    expect(descreverMotivoSync('venda_em_revisao')).toContain('aguardando a decisão do dono');
    expect(descreverMotivoSync('venda_recusada_na_revisao')).toContain('pode ser exportada');
  });
});

function montar(iniciais: EntradaSync[]) {
  const estado = { entradas: iniciais, cursor: '0', ultimaSincronizacaoEm: null as string | null };
  const repo: RepositorioSync = {
    preparar: vi.fn(async () => {}), estado: vi.fn(async () => estado),
    confirmar: vi.fn(async ids => { estado.entradas = estado.entradas.filter(e => !ids.includes(e.mutacao.id)); }),
    adiar: vi.fn(async () => {}),
    rejeitar: vi.fn(async (rejeitadas: readonly { id: string; motivo: string }[]) => { estado.entradas = estado.entradas.map(e => { const r = rejeitadas.find(x => x.id === e.mutacao.id); return r ? { ...e, bloqueada: true, motivo: r.motivo, tentativas: e.tentativas + 1 } : e; }); }),
    aplicarPagina: vi.fn(async (pagina: SyncPullRes) => { estado.cursor = pagina.cursor; }), finalizar: vi.fn(async em => { estado.ultimaSincronizacaoEm = em; }),
    retentarRejeitadas: vi.fn(async (ids?: readonly string[]) => { estado.entradas = estado.entradas.map(e => e.bloqueada && (!ids || ids.includes(e.mutacao.id)) ? { ...e, bloqueada: false, motivo: null, tentativas: 0 } : e); }),
    exportar: vi.fn(async () => JSON.stringify(estado)),
  };
  // Servidor simulado: venda fora da janela nunca é aceita no push; só a revisão aceita tem ACK.
  const revisoes = new Map<string, RevisaoVenda>();
  const enviar = vi.fn(async (req: SyncPushReq): Promise<SyncPushRes> => {
    const aceitas: string[] = [], rejeitadas: SyncPushRes['rejeitadas'] = [];
    for (const m of req.mutacoes) {
      if (m.entidade !== 'venda') { aceitas.push(m.id); continue; }
      const r = revisoes.get(m.id);
      if (r?.estado === 'aceita') aceitas.push(m.id);
      else rejeitadas.push({ id: m.id, motivo: r?.estado === 'pendente' ? 'venda_em_revisao' : r?.estado === 'recusada' ? 'venda_recusada_na_revisao' : 'venda_fora_da_janela_offline' });
    }
    return { aceitas, rejeitadas, cursor: '9' };
  });
  const solicitar = vi.fn(async (req: { mutacao: Mutacao; observacao?: string }) => { const r = revisao(req.mutacao, 'pendente', { observacao: req.observacao ?? null }); revisoes.set(r.id, r); return r; });
  const listar = vi.fn(async (estadoRevisao?: string) => [...revisoes.values()].filter(r => !estadoRevisao || r.estado === estadoRevisao));
  const backend = { modo: 'http', enviarMutacoes: enviar, receberMudancas: vi.fn(async () => ({ cursor: '9', mudancas: [] })), solicitarRevisaoVenda: solicitar, listarRevisoesVenda: listar } as unknown as Backend;
  const motor = new SincronizacaoServico({ repositorio: repo, backend, sessao: () => sessao, vinculo: () => 'loja', agora: () => new Date(agora), aplicarLocal: async tarefa => tarefa() });
  return { motor, repo, estado, enviar, solicitar, listar, revisoes, backend };
}

describe('serviço de revisão', () => {
  it('só pede revisão de venda bloqueada por estar fora da janela', async () => {
    const outras = [entrada(mutacaoVenda(20), 'caixa_invalido'), entrada(mutacaoVenda(21), 'venda_em_revisao'), entrada(mutacaoVenda(22), null, false), entrada({ id: id(23), entidade: 'produto', operacao: 'delete', dados: { id: id(123) }, criadaEm: antiga })];
    const t = montar(outras);
    for (const e of outras) await expect(t.motor.pedirRevisao(e.mutacao.id)).rejects.toMatchObject({ codigo: 'conflito' });
    await expect(t.motor.pedirRevisao(id(99))).rejects.toMatchObject({ codigo: 'conflito' });
    expect(t.solicitar).not.toHaveBeenCalled();
    expect(t.repo.retentarRejeitadas).not.toHaveBeenCalled();
  });

  it('envia a mutação intacta; o push segue rejeitando como em revisão sem travar o vizinho', async () => {
    const m = mutacaoVenda(30);
    const original = JSON.stringify(m);
    const t = montar([entrada(m), vizinho()]);
    const r = await t.motor.pedirRevisao(m.id, '  Sem sinal na feira  ');
    expect(r.id).toBe(m.id);
    expect(t.solicitar).toHaveBeenCalledWith({ aparelhoId: sessao.aparelhoId, mutacao: m, observacao: 'Sem sinal na feira' }, 'token');
    expect(JSON.stringify(t.solicitar.mock.calls[0]![0].mutacao)).toBe(original);
    expect(t.repo.retentarRejeitadas).toHaveBeenCalledWith([m.id]);
    expect(t.estado.entradas).toEqual([expect.objectContaining({ bloqueada: true, motivo: 'venda_em_revisao', mutacao: m })]);
    expect(JSON.stringify(t.estado.entradas[0]!.mutacao)).toBe(original);
    expect(t.repo.confirmar).toHaveBeenCalledWith([id(10)]);
    expect(t.motor.obter()).toMatchObject({ rejeitadas: 1, pendentes: 0 });
  });

  it('pendente ou recusada continuam bloqueadas; aceita é reenviada e sai só com o ACK', async () => {
    const pendente = mutacaoVenda(40), recusada = mutacaoVenda(41), aceita = mutacaoVenda(42);
    const t = montar([entrada(pendente, 'venda_em_revisao'), entrada(recusada, 'venda_recusada_na_revisao'), entrada(aceita, 'venda_em_revisao')]);
    t.revisoes.set(pendente.id, revisao(pendente)); t.revisoes.set(recusada.id, revisao(recusada, 'recusada')); t.revisoes.set(aceita.id, revisao(aceita, 'aceita'));
    await t.motor.sincronizar();
    expect(t.listar).toHaveBeenCalledWith('aceita', 'token');
    expect(t.repo.retentarRejeitadas).toHaveBeenCalledWith([aceita.id]);
    expect(t.enviar.mock.calls.flatMap(c => c[0].mutacoes.map(m => m.id))).toEqual([aceita.id]);
    expect(t.estado.entradas.map(e => [e.mutacao.id, e.bloqueada, e.motivo])).toEqual([[pendente.id, true, 'venda_em_revisao'], [recusada.id, true, 'venda_recusada_na_revisao']]);
    expect(t.repo.finalizar).not.toHaveBeenCalled();
  });

  it('não consulta revisões sem entrada em revisão e ignora falha da consulta que não é de rede', async () => {
    const t = montar([vizinho()]);
    await t.motor.sincronizar();
    expect(t.listar).not.toHaveBeenCalled();
    const m = mutacaoVenda(43);
    const u = montar([entrada(m, 'venda_em_revisao'), vizinho()]);
    u.listar.mockRejectedValueOnce(new ErroBackend('resposta_invalida', ''));
    await u.motor.sincronizar();
    expect(u.repo.confirmar).toHaveBeenCalledWith([id(10)]);
    expect(u.estado.entradas).toEqual([expect.objectContaining({ bloqueada: true, motivo: 'venda_em_revisao', mutacao: m })]);
    expect(u.motor.obter().situacao).toBe('ocioso');
  });

  it('fora do modo conectado não pede nem lista revisões', async () => {
    const m = mutacaoVenda(44);
    const t = montar([entrada(m)]);
    Object.assign(t.backend, { modo: 'demo' });
    await expect(t.motor.pedirRevisao(m.id)).rejects.toMatchObject({ codigo: 'conflito' });
    expect(await t.motor.listarRevisoes()).toEqual([]);
    expect(t.solicitar).not.toHaveBeenCalled();
    expect(t.listar).not.toHaveBeenCalled();
  });
});
