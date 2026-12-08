import type { OpcoesRelatorio, ComandoGestao, FiltrosRelatorio, Relatorio, FiadoRes, EstoqueResSchema, LojaSchema } from '@pdv/shared';
import type { z } from 'zod';
import type { PerfilResSchema, AparelhosResSchema } from '@pdv/shared';
import { ErroDeDominio, mensagemDeArmazenamento } from '../dados/erros';
import { descreverBloqueioAceite } from './motivosSync';
import type {
  AssinaturaRes,
  Caixa,
  CobrancaPix,
  ResultadoEstornoCobranca,
  ConectarInfinitePayReq,
  ConectarMercadoPagoReq,
  ConexaoInfinitePay,
  ConexaoProvedorPix,
  ConexoesProvedorPix,
  ProvedorConectorPix,
  ConectarAsaasReq,
  ConectarPicPayReq,
  ConectarPagBankReq,
  ConexaoMercadoPago,
  ConfiguracaoCobrancaRes,
  ConfirmarCompraPlayReq,
  ConvidarReq,
  AlterarVinculoReq,
  CriarAssinaturaReq,
  CriarCobrancaPixReq,
  CriarContaReq,
  InicioOAuthMercadoPago,
  IniciarRecuperacaoReq,
  ConfirmarRecuperacaoReq,
  RecuperacaoAparelho,
  LoginReq,
  PainelCaixas,
  ReservarCaixaReqSchema,
  OperacaoCaixaReqSchema,
  AutorizarTransferenciaReqSchema,
  TrocarAparelhoCaixaReqSchema,
  Plano,
  PlanoId,
  RestaurarCompraPlayReq,
  Sessao,
  SyncPushReq,
  SyncPushRes,
  SyncPullRes,
  Vinculo,
  SolicitarRevisaoVendaReq,
  DecidirRevisaoVendaReq,
  EstadoRevisaoVenda,
  RevisaoVenda,
} from '@pdv/shared';

export type CodigoErroBackend =
  | 'rede'
  | 'cartao_recusado'
  | 'token_invalido'
  | 'valor_invalido'
  | 'cupom_invalido'
  | 'cupom_play_divergente'
  | 'nao_autorizado'
  | 'limite_autenticacao'
  | 'nao_encontrado'
  | 'conflito'
  | 'email_ja_cadastrado' | 'documento_ja_cadastrado' | 'codigo_invalido' | 'cadastro_codigo_necessario'
  | 'limite_aparelhos' | 'aparelho_em_uso' | 'aparelho_revogado'
  | 'aparelho_ja_autorizado' | 'recuperacao_desnecessaria' | 'recuperacao_desatualizada'
  | 'recuperacao_indisponivel'
  | 'resposta_invalida'
  | 'permissao_negada' | 'limite_operadores' | 'vinculo_existente' | 'convite_pendente' | 'vinculo_desligado' | 'aceitar_convite' | 'selecionar_vinculo'
  | 'revisao_divergente' | 'venda_ja_confirmada' | 'revisao_desnecessaria' | 'revisao_ja_decidida' | 'revisao_nao_encontrada'
  | 'aceite_bloqueado' | 'origem_invalida'
  | 'desconhecido';

export class ErroBackend extends Error {
  constructor(
    readonly codigo: CodigoErroBackend,
    mensagem: string,
    readonly status?: number,
    /** Código complementar do servidor (ex.: `motivo` de `aceite_bloqueado`). */
    readonly detalhe?: string,
  ) {
    super(mensagem);
    this.name = 'ErroBackend';
  }
}

const MENSAGENS: Record<CodigoErroBackend, string> = {
  email_ja_cadastrado: 'Este e-mail já tem acesso. Entre com seu código pessoal.',
  documento_ja_cadastrado: 'Já existe uma conta com este CPF/CNPJ. Entre na conta ou procure o suporte.',
  codigo_invalido: 'Código inválido ou expirado. Confira o código ou solicite outro.',
  cadastro_codigo_necessario: 'Confirme o código enviado ao e-mail para criar a conta.',
  rede: 'Sem conexão com o servidor. Confira a internet e tente de novo.',
  cartao_recusado: 'Não conseguimos aprovar este cartão. Confira os dados ou use outro cartão.',
  token_invalido: 'Não foi possível validar o cartão. Digite os dados de novo.',
  valor_invalido: 'Algum dado está inválido. Confira e tente de novo.',
  cupom_invalido: 'Cupom inválido. Confira o código e tente novamente.',
  cupom_play_divergente: 'O cupom não confere com o plano comprado na Google Play. Remova o cupom ou aplique-o de novo antes de assinar.',
  nao_autorizado: 'Sua sessão não é mais válida. Entre de novo.',
  limite_autenticacao: 'Muitas tentativas. Aguarde alguns minutos e tente novamente.',
  nao_encontrado: 'Não encontramos o que você pediu.',
  conflito: 'Essa ação não é possível agora. Confira a situação da assinatura.',
  limite_aparelhos: 'O limite de aparelhos foi atingido. Você pode substituir um aparelho com segurança.',
  aparelho_em_uso: 'Este aparelho já está vinculado a outra conta.',
  aparelho_revogado: 'Este aparelho foi revogado e não pode ser reativado.',
  aparelho_ja_autorizado: 'Este aparelho já está autorizado. Entre normalmente.',
  recuperacao_desnecessaria: 'Há uma vaga disponível. Entre normalmente.',
  recuperacao_desatualizada: 'Esta recuperação está desatualizada. Peça um novo código.',
  recuperacao_indisponivel: 'Recuperação de aparelho indisponível no modo demo.',
  resposta_invalida: 'O servidor respondeu algo inesperado. Tente de novo em instantes.',
  permissao_negada: 'Seu vínculo não permite esta operação. Fale com o dono da loja.',
  limite_operadores: 'O plano atual não permite mais usuários.',
  vinculo_existente: 'Esta pessoa já possui vínculo. Altere o acesso na lista da equipe.',
  convite_pendente: 'A pessoa precisa aceitar o convite com seu código pessoal.',
  vinculo_desligado: 'Envie um novo convite para retomar o acesso.',
  aceitar_convite: 'Confirme o aceite do convite para entrar nesta loja.',
  selecionar_vinculo: 'Escolha a empresa e a loja para entrar.',
  revisao_divergente: 'Já existe um pedido de revisão desta venda com outro conteúdo. Exporte as pendências e procure o atendimento.',
  venda_ja_confirmada: 'Esta venda já está confirmada no servidor. Sincronize para atualizar o aparelho.',
  revisao_desnecessaria: 'A venda está dentro do prazo. Basta sincronizar.',
  revisao_ja_decidida: 'Esta revisão já foi decidida. Atualize a lista.',
  revisao_nao_encontrada: 'Revisão não encontrada. Atualize a lista.',
  aceite_bloqueado: 'A venda não pôde ser aceita por outra validação. Nada foi gravado e a revisão continua pendente.',
  origem_invalida: 'Só o aparelho e o usuário que fizeram a venda podem pedir a revisão.',
  desconhecido: 'Algo deu errado. Tente de novo em instantes.',
};

/** Mensagem pt-BR para mostrar ao usuário; a do servidor só entra quando já vem pronta para ele. */
export function mensagemDeErro(erro: unknown): string {
  if (erro instanceof ErroBackend && erro.codigo === 'aceite_bloqueado') return descreverBloqueioAceite(erro.detalhe);
  if (erro instanceof ErroBackend) return erro.codigo === 'conflito' && erro.message ? erro.message : MENSAGENS[erro.codigo];
  const armazenamento = mensagemDeArmazenamento(erro);
  if (armazenamento) return armazenamento;
  // ErroAlteracaoBloqueada é detectado pelo nome para não importar armazenamentoEscopo (ciclo).
  if (erro instanceof ErroDeDominio || (erro instanceof Error && erro.name === 'ErroAlteracaoBloqueada')) return erro.message;
  return MENSAGENS.desconhecido;
}

/**
 * O que o app precisa do servidor. `BackendLocal` roda tudo no aparelho (modo demo);
 * `BackendHttp` fala com a API quando `EXPO_PUBLIC_API_URL` está definida.
 */
export type Perfil = z.infer<typeof PerfilResSchema>;
export type Aparelhos = z.infer<typeof AparelhosResSchema>;

/** Corpo de conexão de um provedor Pix (credencial do lojista; nunca volta em resposta). */
export type ReqConexaoPix = ConectarAsaasReq | ConectarPicPayReq | ConectarPagBankReq;

export interface Backend {
  pedirCodigoCadastro?(email: string, aparelhoId: string): Promise<{ desafioId: string }>;
  verificarCadastro?(req: Pick<CriarContaReq, 'email' | 'documento' | 'aparelhoId' | 'desafioCadastroId' | 'codigoCadastro'>): Promise<void>;
  solicitarSuporte?(req: import('@pdv/shared').SolicitarSuporte, token?: string): Promise<import('@pdv/shared').SolicitacaoSuporte>;
  listarSolicitacoesSuporte?(token?: string): Promise<import('@pdv/shared').SolicitacaoSuporte[]>;
  exportarDadosSuporte?(token?: string): Promise<Record<string, unknown>>;
  readonly modo: 'demo' | 'http';
  executarGestao?(comando: ComandoGestao, token?: string): Promise<unknown>;
  obterEstoque?(token?: string): Promise<z.infer<typeof EstoqueResSchema>>;
  obterFiado?(token?: string): Promise<FiadoRes>;
  listarLojas?(token?: string): Promise<z.infer<typeof LojaSchema>[]>;
  obterOpcoesRelatorio?(token?: string): Promise<OpcoesRelatorio>;
  obterRelatorio?(filtros: FiltrosRelatorio, token?: string): Promise<Relatorio>;
  reservarCaixa?(req: z.infer<typeof ReservarCaixaReqSchema>, token?: string): Promise<Caixa>;
  listarCaixas?(token?: string): Promise<PainelCaixas>;
  movimentarCaixa?(id: string, req: z.infer<typeof OperacaoCaixaReqSchema>, token?: string): Promise<Caixa>;
  autorizarTransferencia?(req: z.infer<typeof AutorizarTransferenciaReqSchema>, token?: string): Promise<{ id: string; expiraEm: string }>;
  executarTransferencia?(autorizacaoId: string, token?: string): Promise<{ id: string; caixa: Caixa }>;
  conferirCaixa?(id: string, eventoId: string, motivo: string, token?: string): Promise<{ id: string }>;
  trocarAparelhoCaixa?(id: string, req: z.infer<typeof TrocarAparelhoCaixaReqSchema>, token?: string): Promise<Caixa>;
  consultarVinculos?(email: string, codigo: string): Promise<Vinculo[]>;
  listarEquipe?(): Promise<Vinculo[]>;
  convidar?(req: ConvidarReq): Promise<Vinculo>;
  alterarVinculo?(id: string, req: AlterarVinculoReq): Promise<Vinculo>;
  enviarMutacoes?(req: SyncPushReq, token?: string): Promise<SyncPushRes>;
  receberMudancas?(desde: string, token?: string): Promise<SyncPullRes>;
  /** Aparelho de origem: envia a mutação rejeitada, intacta, para o dono revisar. Não aplica nada. */
  solicitarRevisaoVenda?(req: SolicitarRevisaoVendaReq, token?: string): Promise<RevisaoVenda>;
  /** Dono: todas as revisões da loja. Demais papéis: só as próprias. */
  listarRevisoesVenda?(estado?: EstadoRevisaoVenda, token?: string): Promise<RevisaoVenda[]>;
  /** Só o dono. O aceite grava a venda guardada na revisão; a recusa é definitiva. */
  decidirRevisaoVenda?(id: string, req: DecidirRevisaoVendaReq, token?: string): Promise<RevisaoVenda>;
  obterPerfil(token?: string): Promise<Perfil>;
  listarAparelhos(): Promise<Aparelhos>;
  revogarAparelho(id: string): Promise<void>;
  sair(token?: string): Promise<void>;
  criarConta(req: CriarContaReq): Promise<Sessao>;
  pedirCodigo(email: string): Promise<void>;
  entrar(req: LoginReq): Promise<Sessao>;
  iniciarRecuperacao(req: IniciarRecuperacaoReq): Promise<RecuperacaoAparelho>;
  confirmarRecuperacao(req: ConfirmarRecuperacaoReq): Promise<Sessao>;
  listarPlanos(): Promise<Plano[]>;
  /** `null` quando a conta ainda não tem assinatura. */
  obterAssinatura(): Promise<AssinaturaRes | null>;
  criarAssinatura(req: CriarAssinaturaReq): Promise<AssinaturaRes>;
  trocarPlano(planoId: PlanoId): Promise<AssinaturaRes>;
  cancelarAssinatura(): Promise<AssinaturaRes>;
  reativarAssinatura(planoId: PlanoId): Promise<AssinaturaRes>;
  atualizarCartao(tokenCartao: string): Promise<AssinaturaRes>;
  obterConfiguracaoCobranca?(): Promise<ConfiguracaoCobrancaRes>;
  confirmarCompraGooglePlay?(req: ConfirmarCompraPlayReq): Promise<AssinaturaRes>;
  restaurarCompraGooglePlay?(req: RestaurarCompraPlayReq): Promise<AssinaturaRes>;
  ativarPlanoGratuito?(): Promise<AssinaturaRes>;
  obterConexaoMercadoPago?(): Promise<ConexaoMercadoPago>;
  conectarMercadoPago?(req: ConectarMercadoPagoReq): Promise<ConexaoMercadoPago>;
  desconectarMercadoPago?(): Promise<void>;
  iniciarOAuthMercadoPago?(): Promise<InicioOAuthMercadoPago>;
  obterConexaoInfinitePay?(): Promise<ConexaoInfinitePay>;
  conectarInfinitePay?(req: ConectarInfinitePayReq): Promise<ConexaoInfinitePay>;
  desconectarInfinitePay?(): Promise<void>;
  listarConexoesPix?(): Promise<ConexoesProvedorPix>;
  conectarProvedorPix?(provedor: ProvedorConectorPix, req: ReqConexaoPix): Promise<ConexaoProvedorPix>;
  desconectarProvedorPix?(provedor: ProvedorConectorPix): Promise<void>;
  criarCobrancaIntegrada?(req: CriarCobrancaPixReq): Promise<CobrancaPix>;
  acompanharCobrancaIntegrada?(id: string): Promise<CobrancaPix>;
  cancelarCobrancaIntegrada?(id: string): Promise<CobrancaPix>;
  /** Só o dono. Sem `valorCentavos`, estorno total. */
  estornarCobranca?(id: string, req?: { valorCentavos?: number }): Promise<ResultadoEstornoCobranca>;
}
