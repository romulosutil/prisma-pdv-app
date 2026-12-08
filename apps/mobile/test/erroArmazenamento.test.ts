import { DatabaseSync } from 'node:sqlite';
import type { Venda } from '@pdv/shared';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ArmazenamentoAsync } from '../src/dados/armazenamento';
import { ArmazenamentoEscopo } from '../src/dados/armazenamentoEscopo';
import { CaixaRepo } from '../src/dados/caixa';
import { CarrinhoDuravel } from '../src/dados/carrinhoDuravel';
import type { PersistenciaCheckout, RegistroCheckout } from '../src/dados/checkoutTipos';
import { ErroArmazenamento, ErroDeDominio, classificarErroArmazenamento, ehErroArmazenamento, mensagemDeFalhaLocal } from '../src/dados/erros';
import type { IdentidadeLocal } from '../src/dados/estadoConta';
import { conectarTransacoes } from '../src/dados/sqlite/conexao';
import type { SqlExecutor } from '../src/dados/sqlite/driver';
import { ErroBackend, mensagemDeErro } from '../src/servicos/backend';
import { ArmazenamentoMemoria, criarAmbiente } from './ambiente';

vi.mock('@react-native-async-storage/async-storage', () => ({
  default: { getItem: vi.fn(), setItem: vi.fn(), removeItem: vi.fn(), getAllKeys: vi.fn(), multiRemove: vi.fn() },
}));

beforeEach(() => { vi.mocked(AsyncStorage.getItem).mockReset(); vi.mocked(AsyncStorage.setItem).mockReset(); vi.mocked(AsyncStorage.removeItem).mockReset(); });

describe('classificarErroArmazenamento', () => {
  it.each([
    ['Expo SQLite', new Error('Call to function NativeStatement.run has been rejected. Caused by: Error code 13: database or disk is full')],
    ['node:sqlite', Object.assign(new Error('database or disk is full'), { code: 'ERR_SQLITE_ERROR', errcode: 13 })],
    ['SQLITE_FULL pelo código', Object.assign(new Error('falha'), { code: 'SQLITE_FULL' })],
    ['ENOSPC', Object.assign(new Error('write failed'), { code: 'ENOSPC' })],
    ['QuotaExceededError', Object.assign(new Error('The quota has been exceeded.'), { name: 'QuotaExceededError' })],
    ['no space left', new Error('No space left on device')],
  ])('%s vira disco_cheio', (_nome, erro) => {
    const r = classificarErroArmazenamento(erro, 'falha_escrita');
    expect(ehErroArmazenamento(r, 'disco_cheio')).toBe(true);
    expect((r as ErroArmazenamento).causa).toBe(erro);
  });

  it('erro nativo do SQLite genérico assume o tipo padrão', () => {
    const erro = new Error('Error code 5: database is locked');
    expect(ehErroArmazenamento(classificarErroArmazenamento(erro, 'falha_escrita'), 'falha_escrita')).toBe(true);
    expect(ehErroArmazenamento(classificarErroArmazenamento(erro, 'leitura_invalida'), 'leitura_invalida')).toBe(true);
  });

  it('erros de regra de negócio e do app passam inalterados', () => {
    const regra = new Error('Pagamento incompleto ou checkout sem itens.');
    expect(classificarErroArmazenamento(regra, 'falha_escrita')).toBe(regra);
    const dominio = new ErroDeDominio('sem_itens', 'Sem itens.');
    expect(classificarErroArmazenamento(dominio, 'falha_escrita')).toBe(dominio);
    const bloqueio = Object.assign(new Error('Aguarde a troca de conta.'), { name: 'ErroAlteracaoBloqueada' });
    expect(classificarErroArmazenamento(bloqueio, 'falha_escrita')).toBe(bloqueio);
    const backend = new ErroBackend('desconhecido', 'sqlite? não: servidor');
    expect(classificarErroArmazenamento(backend, 'falha_escrita')).toBe(backend);
    const ja = new ErroArmazenamento('leitura_invalida');
    expect(classificarErroArmazenamento(ja, 'falha_escrita')).toBe(ja);
  });
});

describe('mensagens ao usuário', () => {
  it('mensagemDeErro cobre cada tipo de armazenamento', () => {
    expect(mensagemDeErro(new ErroArmazenamento('disco_cheio'))).toBe('Sem espaço no aparelho. Nada foi salvo; libere espaço e tente de novo.');
    expect(mensagemDeErro(new ErroArmazenamento('falha_escrita'))).toBe('Não foi possível salvar no aparelho. Nada foi alterado; tente de novo.');
    expect(mensagemDeErro(new ErroArmazenamento('leitura_invalida'))).toBe('Os dados salvos no aparelho não puderam ser lidos. Nada foi apagado; reabra o app ou fale com o suporte.');
  });
  it('mensagemDeErro devolve a mensagem de domínio e do bloqueio, e o genérico nos demais', () => {
    expect(mensagemDeErro(new ErroDeDominio('caixa_fechado', 'Abra o caixa.'))).toBe('Abra o caixa.');
    expect(mensagemDeErro(Object.assign(new Error('Aguarde a troca de conta.'), { name: 'ErroAlteracaoBloqueada' }))).toBe('Aguarde a troca de conta.');
    expect(mensagemDeErro(new Error('boom'))).toBe('Algo deu errado. Tente de novo em instantes.');
  });
  it('mensagemDeFalhaLocal prefere a de armazenamento e mantém o comportamento nos demais', () => {
    expect(mensagemDeFalhaLocal(new ErroArmazenamento('disco_cheio'), 'padrão')).toContain('Sem espaço no aparelho');
    expect(mensagemDeFalhaLocal(new Error('Texto da regra'), 'padrão')).toBe('Texto da regra');
    expect(mensagemDeFalhaLocal('x', 'padrão')).toBe('padrão');
  });
});

describe('transação SQLite', () => {
  it('COMMIT com disco cheio vira ErroArmazenamento e nada fica gravado', async () => {
    const raw = new DatabaseSync(':memory:');
    raw.exec('CREATE TABLE t (v TEXT)');
    const executor: SqlExecutor = {
      async execAsync(sql) {
        if (sql === 'COMMIT') throw new Error('Error code 13: database or disk is full');
        raw.exec(sql);
      },
      async runAsync(sql, ...params) { return raw.prepare(sql).run(...params); },
      async getFirstAsync<T>(sql: string, ...params: never[]) { return (raw.prepare(sql).get(...params) as T | undefined) ?? null; },
      async getAllAsync<T>(sql: string, ...params: never[]) { return raw.prepare(sql).all(...params) as T[]; },
    };
    const banco = conectarTransacoes(executor);
    const erro = await banco.withExclusiveTransactionAsync(async (tx) => { await tx.runAsync('INSERT INTO t (v) VALUES (?)', 'a'); }).catch((e: unknown) => e);
    expect(ehErroArmazenamento(erro, 'disco_cheio')).toBe(true);
    expect(raw.prepare('SELECT COUNT(*) AS n FROM t').get()).toEqual({ n: 0 });
    raw.close();
  });
  it('erro de regra dentro da transação segue inalterado', async () => {
    const raw = new DatabaseSync(':memory:');
    const executor: SqlExecutor = {
      async execAsync(sql) { raw.exec(sql); },
      async runAsync(sql, ...params) { return raw.prepare(sql).run(...params); },
      async getFirstAsync() { return null; },
      async getAllAsync() { return []; },
    };
    const regra = new Error('Regra do negócio.');
    await expect(conectarTransacoes(executor).withExclusiveTransactionAsync(async () => { throw regra; })).rejects.toBe(regra);
    raw.close();
  });
});

describe('ArmazenamentoAsync', () => {
  it('setItem com QuotaExceeded vira disco_cheio', async () => {
    vi.mocked(AsyncStorage.setItem).mockRejectedValueOnce(Object.assign(new Error('The quota has been exceeded.'), { name: 'QuotaExceededError' }));
    const erro = await new ArmazenamentoAsync().gravar('chave', { a: 1 }).catch((e: unknown) => e);
    expect(ehErroArmazenamento(erro, 'disco_cheio')).toBe(true);
  });
  it('falha desconhecida do AsyncStorage vira falha_escrita; remover também', async () => {
    vi.mocked(AsyncStorage.setItem).mockRejectedValueOnce(new Error('falha'));
    vi.mocked(AsyncStorage.removeItem).mockRejectedValueOnce(new Error('falha'));
    expect(ehErroArmazenamento(await new ArmazenamentoAsync().gravar('c', 1).catch((e: unknown) => e), 'falha_escrita')).toBe(true);
    expect(ehErroArmazenamento(await new ArmazenamentoAsync().remover('c').catch((e: unknown) => e), 'falha_escrita')).toBe(true);
  });
  it('getItem rejeitando vira leitura_invalida; JSON inválido e null raiz também, com o texto de antes', async () => {
    vi.mocked(AsyncStorage.getItem).mockRejectedValueOnce(new Error('falha'));
    expect(ehErroArmazenamento(await new ArmazenamentoAsync().obter('c').catch((e: unknown) => e), 'leitura_invalida')).toBe(true);
    vi.mocked(AsyncStorage.getItem).mockResolvedValueOnce('{quebrado');
    const json = await new ArmazenamentoAsync().obter('c').catch((e: unknown) => e);
    expect(ehErroArmazenamento(json, 'leitura_invalida')).toBe(true);
    expect((json as Error).message).toBe('Dados armazenados contêm JSON inválido.');
    vi.mocked(AsyncStorage.getItem).mockResolvedValueOnce('null');
    expect(ehErroArmazenamento(await new ArmazenamentoAsync().obter('c').catch((e: unknown) => e), 'leitura_invalida')).toBe(true);
  });
});

describe('CarrinhoDuravel: sucesso gravado não vira falha', () => {
  const id = '00000000-0000-4000-8000-000000000005';
  const contexto = { novoId: () => id, agora: () => '2026-10-28T12:00:00.000Z', caixaId: () => null };
  it('aposConcluir rejeitando não rejeita concluir; publica concluidaId e repete a mesma venda', async () => {
    const venda = { id } as Venda;
    let registro: RegistroCheckout | null = null;
    const fake: PersistenciaCheckout = {
      salvar: vi.fn(async (r) => { registro = structuredClone(r); }),
      carregar: vi.fn(async () => structuredClone(registro)),
      concluir: vi.fn(async () => venda),
    };
    const carrinho = new CarrinhoDuravel();
    carrinho.configurar(fake, { ...contexto, aposConcluir: async () => { throw new Error('releitura falhou'); } });
    await carrinho.adicionarAvulso(2500, 'Avulso');
    await carrinho.adicionarParcela({ meio: 'pix', valorCentavos: 2500 });
    expect(await carrinho.concluir()).toBe(venda);
    expect(carrinho.obter().concluidaId).toBe(id);
    expect(await carrinho.concluir()).toBe(venda);
  });
});

describe('CaixaRepo: abertura já gravada', () => {
  it('falha ao remover a intenção pendente não rejeita a abertura', async () => {
    const amb = criarAmbiente();
    const remover = vi.spyOn(amb.armazenamento, 'remover').mockRejectedValue(new ErroArmazenamento('falha_escrita'));
    const caixa = new CaixaRepo(amb, {
      sessao: () => ({ lojaId: 'loja', aparelhoId: 'aparelho', operadorId: 'operador' }),
      planoId: () => 'negocio',
      reservar: async (idAbertura, troco) => ({ id: idAbertura, lojaId: 'loja', aparelhoId: 'aparelho', operadorId: 'operador', abertura: { em: amb.relogio.agora().toISOString(), trocoInicialCentavos: troco }, fechamento: null, movimentos: [] }),
    });
    const aberto = await caixa.abrir(1000);
    expect(remover).toHaveBeenCalledWith('aberturaCaixaPendente');
    expect(caixa.atual()?.id).toBe(aberto.id);
    // A intenção restante não permite abrir outro caixa por cima.
    await expect(caixa.abrir(1000)).rejects.toSatisfy((e) => e instanceof ErroDeDominio && e.codigo === 'caixa_ja_aberto');
  });
});

describe('ArmazenamentoEscopo: marcador :migrada', () => {
  const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
  const A: IdentidadeLocal = { contaId: id(1), lojaId: id(2), aparelhoId: id(3), operadorId: id(4) };
  it('falha do marcador não rejeita a gravação e o legado não ressuscita', async () => {
    const base = new ArmazenamentoMemoria();
    await base.gravar('preferencias', { tema: 'legado' });
    const gravarOriginal = base.gravar.bind(base);
    let falharMarcador = false;
    base.gravar = async <T>(chave: string, valor: T) => {
      if (falharMarcador && chave.endsWith(':migrada')) throw new ErroArmazenamento('falha_escrita');
      return gravarOriginal(chave, valor);
    };
    const escopo = new ArmazenamentoEscopo(base, () => A, false);
    expect(await escopo.obter('preferencias')).toEqual({ tema: 'legado' });
    // Remove o marcador para forçar a gravação a tentar recriá-lo.
    for (const chave of [...base.dados.keys()]) if (chave.endsWith(':migrada')) base.dados.delete(chave);
    falharMarcador = true;
    await expect(escopo.gravar('preferencias', { tema: 'novo' })).resolves.toBeUndefined();
    expect(await escopo.obter('preferencias')).toEqual({ tema: 'novo' });
    // O valor particionado tem precedência: mesmo sem marcador, a remoção seguinte não traz o legado de volta.
    falharMarcador = false;
    await escopo.remover('preferencias');
    expect(await escopo.obter('preferencias')).toBeNull();
  });
  it('falha do próprio valor rejeita e nada muda', async () => {
    const base = new ArmazenamentoMemoria();
    const escopo = new ArmazenamentoEscopo(base, () => A, false);
    await escopo.gravar('preferencias', { tema: 'a' });
    base.gravar = async () => { throw new ErroArmazenamento('disco_cheio'); };
    await expect(escopo.gravar('preferencias', { tema: 'b' })).rejects.toSatisfy((e) => ehErroArmazenamento(e, 'disco_cheio'));
    expect(await escopo.obter('preferencias')).toEqual({ tema: 'a' });
  });
});
