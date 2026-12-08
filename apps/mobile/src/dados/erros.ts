import type { ChaveLimite } from '@pdv/shared';

export type CodigoErroDominio =
  | 'limite_plano'
  | 'recurso_plano'
  | 'ean_duplicado'
  | 'produto_inexistente'
  | 'valor_invalido'
  | 'sem_itens'
  | 'pagamento_incompleto'
  | 'venda_inexistente'
  | 'caixa_ja_aberto'
  | 'caixa_fechado'
  | 'checkout_pendente'
  | 'sem_sessao';

/** Erro de regra de negócio dos repositórios. A tela decide a mensagem pelo `codigo`. */
export class ErroDeDominio extends Error {
  constructor(
    readonly codigo: CodigoErroDominio,
    mensagem: string,
    /** Para `limite_plano`: qual limite estourou. */
    readonly limite?: ChaveLimite,
  ) {
    super(mensagem);
    this.name = 'ErroDeDominio';
  }
}

export function ehErroDeDominio(erro: unknown, codigo?: CodigoErroDominio): erro is ErroDeDominio {
  return erro instanceof ErroDeDominio && (codigo === undefined || erro.codigo === codigo);
}

export type TipoErroArmazenamento = 'disco_cheio' | 'falha_escrita' | 'leitura_invalida';

/** Falha do armazenamento local (disco cheio, escrita recusada ou dado ilegível). Nada parcial fica gravado. */
export class ErroArmazenamento extends Error {
  constructor(
    readonly tipo: TipoErroArmazenamento,
    mensagem?: string,
    readonly causa?: unknown,
  ) {
    super(mensagem ?? MENSAGEM_PADRAO[tipo]);
    this.name = 'ErroArmazenamento';
  }
}

const MENSAGEM_PADRAO: Record<TipoErroArmazenamento, string> = {
  disco_cheio: 'Sem espaço no aparelho para gravar os dados.',
  falha_escrita: 'Falha ao gravar os dados no aparelho.',
  leitura_invalida: 'Os dados salvos no aparelho não puderam ser lidos.',
};

export function ehErroArmazenamento(erro: unknown, tipo?: TipoErroArmazenamento): erro is ErroArmazenamento {
  return erro instanceof ErroArmazenamento && (tipo === undefined || erro.tipo === tipo);
}

const REGEX_DISCO_CHEIO = /SQLITE_FULL|disk is full|database or disk is full|ENOSPC|QuotaExceeded|no space left|Error code 13\b/i;
const REGEX_NATIVO = /sqlite|SQLITE_|ERR_SQLITE|NativeStatement|NativeDatabase|AsyncStorage|Error code \d+|readonly database|database is locked/i;
// Detectados pelo nome para não criar import circular com armazenamentoEscopo e backend.
const NOMES_PROPRIOS = new Set(['ErroDeDominio', 'ErroAlteracaoBloqueada', 'ErroBackend', 'ErroArmazenamento']);

function textoDoErro(erro: unknown): string {
  if (erro === null || erro === undefined) return '';
  if (typeof erro === 'string') return erro;
  const e = erro as { name?: unknown; message?: unknown; code?: unknown; errcode?: unknown };
  return [e.name, e.message, e.code, e.errcode].filter((v) => typeof v === 'string' || typeof v === 'number').join(' ');
}

/**
 * Converte falha de I/O do armazenamento em `ErroArmazenamento`. Erros próprios do app (regra de negócio,
 * bloqueio de troca de conta, backend) e erros sem sinal de armazenamento passam inalterados.
 */
export function classificarErroArmazenamento(erro: unknown, padrao: 'falha_escrita' | 'leitura_invalida'): unknown {
  if (erro instanceof ErroArmazenamento || erro instanceof ErroDeDominio) return erro;
  if (erro instanceof Error && NOMES_PROPRIOS.has(erro.name)) return erro;
  const texto = textoDoErro(erro);
  if (REGEX_DISCO_CHEIO.test(texto)) return new ErroArmazenamento('disco_cheio', undefined, erro);
  if (REGEX_NATIVO.test(texto)) return new ErroArmazenamento(padrao, undefined, erro);
  return erro;
}

const MENSAGEM_AO_USUARIO: Record<TipoErroArmazenamento, string> = {
  disco_cheio: 'Sem espaço no aparelho. Nada foi salvo; libere espaço e tente de novo.',
  falha_escrita: 'Não foi possível salvar no aparelho. Nada foi alterado; tente de novo.',
  leitura_invalida: 'Os dados salvos no aparelho não puderam ser lidos. Nada foi apagado; reabra o app ou fale com o suporte.',
};

/** Texto pt-BR para o usuário quando o erro é de armazenamento; undefined nos demais casos. */
export function mensagemDeArmazenamento(erro: unknown): string | undefined {
  return erro instanceof ErroArmazenamento ? MENSAGEM_AO_USUARIO[erro.tipo] : undefined;
}

/**
 * Mensagem para falhas de gravação local: a de armazenamento (em português) quando for o caso;
 * nos demais erros mantém a mensagem do próprio erro e, sem ela, o texto padrão.
 */
export function mensagemDeFalhaLocal(erro: unknown, padrao: string): string {
  return mensagemDeArmazenamento(erro) ?? (erro instanceof Error ? erro.message : padrao);
}
