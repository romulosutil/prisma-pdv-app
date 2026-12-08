// P0-02-F: Caixa → Sincronização (pedido de revisão) e tela do dono para decidir a revisão.
import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CONFIRMACAO_ACEITE_EXCEPCIONAL, type Mutacao, type RevisaoVenda, type Venda } from '@pdv/shared';
import type { EntradaSync } from '../src/dados/syncTipos';

const m = vi.hoisted(() => ({
  push: vi.fn(), toast: vi.fn(), listarPendencias: vi.fn(), listarRevisoes: vi.fn(), pedirRevisao: vi.fn(), sincronizar: vi.fn(),
  listarRevisoesVenda: vi.fn(), decidir: vi.fn(), equipe: vi.fn(), aparelhos: vi.fn(), obter: vi.fn(),
  papel: 'operador' as string | undefined, situacao: 'ocioso', modo: 'http', rejeitadas: 0,
}));
vi.mock('expo-router', () => ({ useRouter: () => ({ push: m.push, replace: vi.fn() }) }));
vi.mock('react-native', async () => { const R = await import('react'); return { Pressable: 'pressable', View: (p: any) => R.createElement('view', p, p.children), StyleSheet: { create: (s: any) => s } }; });
vi.mock('@/tema', () => ({ cores: { ink2: 'ink', ink3: 'ink', surface: 's' }, raio: { md: 8 } }));
vi.mock('@/util/useVoltar', () => ({ useVoltar: () => vi.fn() }));
vi.mock('@/telas/caixa/exportarPendencias', () => ({ exportarPendencias: vi.fn() }));
vi.mock('@/telas/caixa/CabecalhoCaixa', () => ({ CabecalhoCaixa: () => null }));
vi.mock('@/telas/caixa/LinhaValor', () => ({ LinhaValor: () => null }));
vi.mock('@/componentes/Ilustra', () => ({ Ilustra: () => null }));
vi.mock('@/componentes/Toast', () => ({ useToast: () => ({ mostrar: m.toast }) }));
vi.mock('@/componentes/Botao', async () => { const R = await import('react'); return { Botao: (p: any) => R.createElement('botao', p) }; });
vi.mock('@/componentes/Campo', async () => { const R = await import('react'); return { Campo: (p: any) => R.createElement('campo', p) }; });
vi.mock('@/componentes/Interruptor', async () => { const R = await import('react'); return { Interruptor: (p: any) => R.createElement('interruptor', p) }; });
vi.mock('@/componentes/Confirmacao', async () => { const R = await import('react'); return { Confirmacao: (p: any) => R.createElement('confirmacao', p) }; });
vi.mock('@/componentes/Texto', async () => { const R = await import('react'); return { Texto: (p: any) => R.createElement('texto', p, p.children) }; });
vi.mock('@/componentes/TelaBase', async () => { const R = await import('react'); return { TelaBase: (p: any) => R.createElement('tela', null, p.children) }; });
vi.mock('@/componentes/CabecalhoTela', async () => { const R = await import('react'); return { CabecalhoTela: (p: any) => R.createElement('cabecalho', p) }; });

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const sessao = { token: 'tok' };
const identidade = () => ({ operadorId: id(3), aparelhoId: id(4), papel: m.papel });
const servico = { sincronizar: m.sincronizar, exportar: vi.fn(), retentarRejeitadas: vi.fn(), listarRevisoes: m.listarRevisoes, pedirRevisao: m.pedirRevisao };
const dados = {
  get backend() { return { modo: m.modo, listarRevisoesVenda: m.listarRevisoesVenda, decidirRevisaoVenda: m.decidir, listarEquipe: m.equipe, listarAparelhos: m.aparelhos }; },
  conta: { obter: () => ({ sessao, identidade: identidade() }) },
  armazenamentoDaLoja: { obter: m.obter }, listarPendenciasSync: m.listarPendencias, sincronizacao: servico,
  relogio: { agora: () => new Date('2026-10-30T12:00:00.000Z') },
};
vi.mock('@/dados/hooks', () => ({
  useDados: () => dados,
  useConta: () => ({ sessao, identidade: identidade() }),
  useSincronizacao: () => ({ situacao: m.situacao, pendentes: 0, rejeitadas: m.rejeitadas, ultimaSincronizacaoEm: null, mensagem: null, servico }),
  useProdutos: () => ({ produtos: [] }),
  useVendas: () => ({ vendas: [], numeroDe: () => 1 }),
}));
import { StatusSincronizacao } from '@/telas/caixa/StatusSincronizacao';
import { RevisoesVenda } from '@/telas/gestao/RevisoesVenda';
import { ErroBackend } from '@/servicos/backend';

const venda = (n: number): Venda => ({
  id: id(500 + n), lojaId: id(2), aparelhoId: id(4), operadorId: id(3),
  itens: [{ id: id(600 + n), produtoId: null, descricao: 'Pão francês', precoUnitarioCentavos: 100, quantidadeMilesimos: 2000, totalCentavos: 200 }],
  pagamentos: [{ id: id(700 + n), meio: 'dinheiro', provedor: null, valorCentavos: 500, trocoCentavos: 300 }],
  totalCentavos: 200, status: 'concluida', criadaEm: '2026-10-21T15:30:00.000Z',
});
const mutacao = (n: number): Mutacao => ({ id: id(n), criadaEm: '2026-10-21T15:30:00.000Z', entidade: 'venda', operacao: 'upsert', dados: venda(n) });
const entrada = (n: number, motivo: string): EntradaSync => ({ mutacao: mutacao(n), tentativas: 1, proximaTentativaEm: null, motivo, bloqueada: true });
const revisao = (n: number, estado: RevisaoVenda['estado'], extra: Partial<RevisaoVenda> = {}): RevisaoVenda => ({
  id: id(n), vendaId: id(500 + n), lojaId: id(2), aparelhoId: id(4), operadorId: id(3), vendaCriadaEm: '2026-10-21T15:30:00.000Z', totalCentavos: 200, estado,
  observacao: null, solicitadaEm: '2026-10-29T12:00:00.000Z', decididaEm: estado === 'pendente' ? null : '2026-10-30T10:00:00.000Z', decididaPor: estado === 'pendente' ? null : id(9),
  justificativa: estado === 'pendente' ? null : 'Venda lançada em duplicidade', venda: venda(n), ...extra,
});

let r: ReactTestRenderer;
(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
const elementos = (tipo: string) => r.root.findAll(n => n.type === (tipo as any));
const botoes = (rotulo: string) => elementos('botao').filter(n => n.props.rotulo === rotulo);
const botao = (rotulo: string) => botoes(rotulo)[0]!;
const texto = () => JSON.stringify(r.toJSON());
beforeEach(() => {
  vi.resetAllMocks();
  m.papel = 'operador'; m.situacao = 'ocioso'; m.modo = 'http'; m.rejeitadas = 0;
  m.listarPendencias.mockResolvedValue([]); m.listarRevisoes.mockResolvedValue([]); m.obter.mockResolvedValue(null);
  m.listarRevisoesVenda.mockResolvedValue([]); m.equipe.mockResolvedValue([]); m.aparelhos.mockResolvedValue([]);
});
afterEach(async () => { if (r) await act(async () => r.unmount()); });

describe('Caixa → Sincronização', () => {
  it('só oferece "Pedir revisão ao dono" para venda fora da janela e mostra o estado de cada revisão', async () => {
    m.rejeitadas = 4;
    m.listarPendencias.mockResolvedValue([entrada(1, 'venda_fora_da_janela_offline'), entrada(2, 'caixa_invalido'), entrada(3, 'venda_em_revisao'), entrada(4, 'venda_recusada_na_revisao')]);
    m.listarRevisoes.mockResolvedValue([revisao(3, 'pendente'), revisao(4, 'recusada')]);
    m.pedirRevisao.mockResolvedValue(revisao(1, 'pendente'));
    await act(async () => { r = create(React.createElement(StatusSincronizacao)); });
    expect(botoes('Pedir revisão ao dono')).toHaveLength(1);
    expect(texto()).toContain('Nada muda nela');
    expect(texto()).toContain('Aguardando a decisão do dono');
    expect(texto()).toContain('Recusada pelo dono');
    expect(texto()).toContain('Justificativa do dono: Venda lançada em duplicidade');
    expect(texto()).toContain('continua guardada neste aparelho, sem alteração, e pode ser exportada');
    expect(botoes('Exportar pendências para revisão')).toHaveLength(1);
    expect(elementos('botao').some(b => String(b.props.rotulo).startsWith('Revisões de vendas'))).toBe(false);
    await act(async () => elementos('campo').find(c => c.props.rotulo === 'Observação para o dono (opcional)')!.props.onChangeText('Feira sem sinal'));
    await act(async () => botao('Pedir revisão ao dono').props.onPress());
    expect(m.pedirRevisao).toHaveBeenCalledWith(id(1), 'Feira sem sinal');
    expect(botoes('Pedir revisão ao dono')).toHaveLength(0);
    expect(m.toast).toHaveBeenCalledWith('Pedido enviado ao dono. A venda continua guardada neste aparelho.');
  });

  it('erro do pedido aparece em português e a pendência continua oferecendo o pedido', async () => {
    m.rejeitadas = 1;
    m.listarPendencias.mockResolvedValue([entrada(1, 'venda_fora_da_janela_offline')]);
    m.pedirRevisao.mockRejectedValue(new ErroBackend('revisao_divergente', '', 409));
    await act(async () => { r = create(React.createElement(StatusSincronizacao)); });
    await act(async () => botao('Pedir revisão ao dono').props.onPress());
    expect(m.toast).toHaveBeenCalledWith(expect.stringContaining('outro conteúdo'), { tipo: 'erro' });
    expect(botoes('Pedir revisão ao dono')).toHaveLength(1);
  });

  it('no modo local não há pedido de revisão', async () => {
    m.situacao = 'local'; m.modo = 'demo'; m.rejeitadas = 1;
    m.listarPendencias.mockResolvedValue([entrada(1, 'venda_fora_da_janela_offline')]);
    await act(async () => { r = create(React.createElement(StatusSincronizacao)); });
    expect(botoes('Pedir revisão ao dono')).toHaveLength(0);
    expect(m.listarRevisoes).not.toHaveBeenCalled();
  });

  it('o dono vê o atalho com as revisões pendentes da loja', async () => {
    m.papel = 'dono';
    m.listarRevisoes.mockResolvedValue([revisao(5, 'pendente'), revisao(6, 'pendente'), revisao(7, 'aceita')]);
    await act(async () => { r = create(React.createElement(StatusSincronizacao)); });
    await act(async () => botao('Revisões de vendas (2 pendentes)').props.onPress());
    expect(m.push).toHaveBeenCalledWith('/gestao/revisoes');
  });
});

describe('Revisões de vendas (dono)', () => {
  it('quem não é dono não vê a tela nem consulta o servidor', async () => {
    m.papel = 'gerente';
    await act(async () => { r = create(React.createElement(RevisoesVenda)); });
    expect(texto()).toContain('Somente o dono da loja decide');
    expect(m.listarRevisoesVenda).not.toHaveBeenCalled();
    expect(botoes('Aceitar')).toHaveLength(0);
  });

  it('mostra a venda original e exige justificativa e confirmação literal para aceitar', async () => {
    m.papel = 'dono';
    m.listarRevisoesVenda.mockResolvedValue([revisao(1, 'pendente', { observacao: 'Sem sinal na feira' }), revisao(2, 'recusada')]);
    m.equipe.mockResolvedValue([{ operadorId: id(3), nome: 'Ana Caixa' }]);
    m.aparelhos.mockResolvedValue([{ id: id(4), nome: 'Moto G' }]);
    m.decidir.mockResolvedValue(revisao(1, 'aceita'));
    await act(async () => { r = create(React.createElement(RevisoesVenda)); });
    expect(m.listarRevisoesVenda).toHaveBeenCalledWith(undefined, 'tok');
    expect(texto()).toContain('Aguardando sua decisão (1)');
    expect(texto()).toContain('Decididas recentemente');
    const item = elementos('botao').find(b => String(b.props.rotulo).includes('Ana Caixa') && !String(b.props.rotulo).includes('Recusada'))!;
    await act(async () => item.props.onPress());
    const t = texto();
    expect(t).toContain('Data e hora originais: 21/10/2026, 12:30:00 (horário de Brasília)');
    expect(t).toContain('8 dias entre a venda e hoje: 1 dia além do prazo de 7 dias.');
    expect(t).toContain('2 × Pão francês');
    expect(t).toContain('Dinheiro · R$');
    expect(t).toContain('troco R$');
    expect(t).toContain('Operador: Ana Caixa');
    expect(t).toContain('Aparelho de origem: Moto G (este aparelho)');
    expect(t).toContain('Observação do operador: Sem sinal na feira');

    await act(async () => botao('Aceitar').props.onPress());
    expect(m.decidir).not.toHaveBeenCalled();
    expect(elementos('campo')[0]!.props.erro).toBe('Escreva a justificativa com 10 a 500 caracteres.');
    await act(async () => elementos('campo')[0]!.props.onChangeText('Conferido com o caderno do dia'));
    await act(async () => botao('Aceitar').props.onPress());
    expect(m.decidir).not.toHaveBeenCalled();
    expect(elementos('campo')[0]!.props.erro).toContain('confirmação');
    const confirmacao = elementos('interruptor')[0]!;
    expect(confirmacao.props.rotulo).toBe(CONFIRMACAO_ACEITE_EXCEPCIONAL);
    await act(async () => confirmacao.props.onChange(true));
    await act(async () => botao('Aceitar').props.onPress());
    expect(m.decidir).toHaveBeenCalledWith(id(1), { decisao: 'aceitar', justificativa: 'Conferido com o caderno do dia', confirmacao: 'Confirmo que esta venda aconteceu na data original' }, 'tok');
    expect(m.sincronizar).toHaveBeenCalledWith({ forcar: true });
    expect(texto()).toContain('Venda aceita.');
    expect(botoes('Aceitar')).toHaveLength(0);
  });

  it('recusa definitiva exige justificativa e confirmação na folha', async () => {
    m.papel = 'dono';
    m.listarRevisoesVenda.mockResolvedValue([revisao(1, 'pendente')]);
    m.decidir.mockResolvedValue(revisao(1, 'recusada'));
    await act(async () => { r = create(React.createElement(RevisoesVenda)); });
    await act(async () => elementos('botao').find(b => String(b.props.rotulo).includes('R$'))!.props.onPress());
    await act(async () => botao('Recusar definitivamente').props.onPress());
    expect(elementos('confirmacao')[0]!.props.visivel).toBe(false);
    await act(async () => elementos('campo')[0]!.props.onChangeText('Venda lançada em duplicidade'));
    await act(async () => botao('Recusar definitivamente').props.onPress());
    expect(m.decidir).not.toHaveBeenCalled();
    const folha = elementos('confirmacao')[0]!;
    expect(folha.props.visivel).toBe(true);
    expect(folha.props.texto).toContain('pode ser exportada');
    await act(async () => folha.props.onConfirmar());
    expect(m.decidir).toHaveBeenCalledWith(id(1), { decisao: 'recusar', justificativa: 'Venda lançada em duplicidade' }, 'tok');
    expect(m.sincronizar).not.toHaveBeenCalled();
  });

  it('aceite bloqueado por outra validação mostra o motivo em português', async () => {
    m.papel = 'dono';
    m.listarRevisoesVenda.mockResolvedValue([revisao(1, 'pendente')]);
    m.decidir.mockRejectedValue(new ErroBackend('aceite_bloqueado', '', 409, 'assinatura_suspensa'));
    await act(async () => { r = create(React.createElement(RevisoesVenda)); });
    await act(async () => elementos('botao').find(b => String(b.props.rotulo).includes('R$'))!.props.onPress());
    await act(async () => { elementos('campo')[0]!.props.onChangeText('Conferido com o caderno do dia'); elementos('interruptor')[0]!.props.onChange(true); });
    await act(async () => botao('Aceitar').props.onPress());
    expect(texto()).toContain('A venda não pôde ser aceita: a assinatura não permitia vender na data da venda. Nada foi gravado e a revisão continua pendente.');
    expect(botoes('Aceitar')).toHaveLength(1);
  });
});
