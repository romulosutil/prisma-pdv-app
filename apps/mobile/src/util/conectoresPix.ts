import {
  SCHEMAS_CONEXAO_PIX,
  documentoValido,
  type AmbienteConectorPix,
  type ConexaoProvedorPix,
  type ProvedorConectorPix,
} from '@pdv/shared';
import type { ReqConexaoPix } from '@/servicos/backend';

export interface CampoConector {
  chave: 'apiKey' | 'clientId' | 'clientSecret' | 'token' | 'compradorNome' | 'compradorEmail' | 'compradorDocumento';
  rotulo: string;
  /** Credencial: entrada oculta e limpa depois de enviada. */
  segredo: boolean;
  /** Pode ficar vazio ao reconectar (mantém o valor guardado no servidor). */
  opcionalAoReconectar?: boolean;
  /** Dado do comprador de balcão (PicPay): vai no objeto `comprador`, não na raiz do corpo. */
  comprador?: boolean;
  teclado?: 'email-address' | 'numeric';
  ajuda?: string;
}

export interface InfoConector {
  provedor: ProvedorConectorPix;
  nome: string;
  /** Onde o lojista encontra a credencial. */
  comoObter: string;
  campos: readonly CampoConector[];
  /** O lojista escolhe produção ou testes (o Asaas deduz isso do prefixo da chave). */
  seletorAmbiente: boolean;
}

export const CONECTORES_PIX: readonly InfoConector[] = [
  {
    provedor: 'asaas',
    nome: 'Asaas',
    comoObter: 'No Asaas, abra Integrações e gere uma Chave de API. Cole aqui a chave inteira, que começa com $aact_.',
    campos: [{ chave: 'apiKey', rotulo: 'Chave de API do Asaas', segredo: true }],
    seletorAmbiente: false,
  },
  {
    provedor: 'picpay',
    nome: 'PicPay',
    comoObter: 'No painel PicPay Lojista, abra Integrações e crie as credenciais da API. Copie o Client ID e o Client Secret.',
    campos: [
      { chave: 'clientId', rotulo: 'Client ID', segredo: false },
      { chave: 'clientSecret', rotulo: 'Client Secret', segredo: true, opcionalAoReconectar: true },
      { chave: 'compradorNome', rotulo: 'Nome do titular', segredo: false, comprador: true, ajuda: 'Nome, e-mail e CPF/CNPJ do titular são usados como comprador de balcão no PicPay.' },
      { chave: 'compradorEmail', rotulo: 'E-mail do titular', segredo: false, comprador: true, teclado: 'email-address' },
      { chave: 'compradorDocumento', rotulo: 'CPF ou CNPJ do titular', segredo: false, comprador: true, teclado: 'numeric' },
    ],
    seletorAmbiente: true,
  },
  {
    provedor: 'pagbank',
    nome: 'PagBank',
    comoObter: 'No PagBank, abra Venda online e Integrações e gere um Token de API. Cole o token completo.',
    campos: [{ chave: 'token', rotulo: 'Token do PagBank', segredo: true }],
    seletorAmbiente: true,
  },
];

export type ValoresConector = Partial<Record<CampoConector['chave'], string>>;

export type ResultadoReq = { req: ReqConexaoPix } | { erro: string };

/** Só dígitos; o tipo vem do tamanho (11 = CPF, 14 = CNPJ). */
export const tipoDocumentoPorTamanho = (digitos: string): 'CPF' | 'CNPJ' | null =>
  digitos.length === 11 ? 'CPF' : digitos.length === 14 ? 'CNPJ' : null;

/**
 * Monta o corpo do PUT validando com o schema do contrato. As credenciais saem só daqui, para a API.
 * `compradorConfigurado`: o servidor já guarda o comprador do PicPay, então os campos podem ficar vazios ao reconectar.
 */
export function montarReqConexao(
  provedor: ProvedorConectorPix,
  valores: ValoresConector,
  ambiente: AmbienteConectorPix,
  reconectando: boolean,
  compradorConfigurado = false,
): ResultadoReq {
  const info = CONECTORES_PIX.find((c) => c.provedor === provedor)!;
  const bruto: Record<string, unknown> = {};
  for (const campo of info.campos) {
    if (campo.comprador) continue;
    const v = (valores[campo.chave] ?? '').trim();
    if (v) bruto[campo.chave] = v;
    else if (!(campo.opcionalAoReconectar && reconectando)) return { erro: `Preencha o campo ${campo.rotulo}.` };
  }
  if (info.campos.some((c) => c.comprador)) {
    const nome = (valores.compradorNome ?? '').trim();
    const email = (valores.compradorEmail ?? '').trim();
    const documento = (valores.compradorDocumento ?? '').replace(/\D/g, '');
    const vazio = !nome && !email && !(valores.compradorDocumento ?? '').trim();
    if (vazio) {
      if (!(reconectando && compradorConfigurado)) return { erro: 'Informe nome, e-mail e CPF/CNPJ do titular para gerar cobranças no PicPay.' };
    } else {
      if (!nome || !email || !documento) return { erro: 'Preencha nome, e-mail e CPF/CNPJ do titular.' };
      const tipo = tipoDocumentoPorTamanho(documento);
      if (!tipo || !documentoValido(documento, tipo)) return { erro: 'CPF ou CNPJ do titular inválido.' };
      bruto.comprador = { nome, email, documento, tipoDocumento: tipo };
    }
  }
  if (info.seletorAmbiente) bruto.ambiente = ambiente;
  const lido = SCHEMAS_CONEXAO_PIX[provedor].safeParse(bruto);
  if (!lido.success) {
    const comprador = lido.error.issues.some((i) => i.path[0] === 'comprador');
    return { erro: comprador ? 'Confira o nome, o e-mail e o CPF/CNPJ do titular.' : `Confira os dados do ${info.nome}: a credencial parece incompleta ou inválida.` };
  }
  return { req: lido.data as ReqConexaoPix };
}

/** PicPay conectado sem comprador de balcão: as cobranças falham até o dono informar os dados do titular. */
export const faltaCompradorPicPay = (conexao: ConexaoProvedorPix | undefined): boolean =>
  Boolean(conexao?.conectada && conexao.provedor === 'picpay' && !conexao.compradorConfigurado);

/** Endereço completo do aviso quando a API o informa; senão o caminho, que o lojista junta ao endereço da API. */
export function enderecoWebhook(conexao: Pick<ConexaoProvedorPix, 'webhook'>): { texto: string; completo: boolean } | null {
  const { url, path } = conexao.webhook;
  if (url) return { texto: url, completo: true };
  return path ? { texto: path, completo: false } : null;
}

/** Linha de status do aviso de pagamento (webhook) de uma conexão. */
export function rotuloWebhook(conexao: Pick<ConexaoProvedorPix, 'webhook'>): string {
  const { modo, configurado } = conexao.webhook;
  if (modo === 'nenhum') return 'Confirmação por consulta ao provedor';
  if (modo === 'automatico') return configurado ? 'Aviso de pagamento ativo' : 'Aviso de pagamento ainda não registrado';
  return configurado ? 'Aviso de pagamento recebido' : 'Falta registrar o aviso (webhook) no painel';
}

export type SituacaoConector = 'conectado' | 'reconectar' | 'desconectado';

export const situacaoDoConector = (conexao: ConexaoProvedorPix | undefined): SituacaoConector =>
  !conexao?.conectada ? 'desconectado' : conexao.credencialRecusadaDesde ? 'reconectar' : 'conectado';
