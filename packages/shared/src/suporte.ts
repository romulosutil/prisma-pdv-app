import { z } from 'zod';

export const VERSAO_POLITICAS = '2026-12-08';
export const VERSOES_POLITICAS_ACEITAS = ['2026-11-02', '2026-11-21', VERSAO_POLITICAS] as const;
/** Nome do desenvolvedor exibido na Google Play Console e nas páginas legais exigidas pela loja. */
export const NOME_DESENVOLVEDOR = 'Rômulo Sutil';
/** Contato público de suporte, privacidade e exclusão de conta (contato comercial, pode aparecer em páginas e no app). */
export const EMAIL_CONTATO = 'contato@prumo.services';
/** Lista fechada: nunca aceitar dumps de estado, mensagens de erro ou credenciais como diagnóstico. */
export const ResumoSuporteSchema = z.object({
  versao: z.string().max(30), ambiente: z.enum(['demo', 'homologacao', 'producao']),
  plataforma: z.enum(['android', 'ios', 'web']),
  pendentes: z.number().int().nonnegative(), rejeitadas: z.number().int().nonnegative(),
  ultimaSincronizacaoEm: z.iso.datetime().nullable(),
}).strict();
export const SolicitarSuporteSchema = z.object({
  id: z.uuid(), tipo: z.enum(['suporte', 'exclusao']),
  mensagem: z.string().trim().min(10).max(2000),
  diagnostico: ResumoSuporteSchema.nullable().default(null),
  versaoPoliticas: z.enum(VERSOES_POLITICAS_ACEITAS),
}).strict();
export type SolicitarSuporte = z.infer<typeof SolicitarSuporteSchema>;
export const SolicitacaoSuporteSchema = SolicitarSuporteSchema.extend({
  estado: z.enum(['aberto', 'em_analise', 'concluido']), resposta: z.string().nullable(),
  criadoEm: z.iso.datetime(), atualizadoEm: z.iso.datetime(),
});
export type SolicitacaoSuporte = z.infer<typeof SolicitacaoSuporteSchema>;

export const POLITICAS = [
  { titulo: 'Suporte', texto: 'Envie uma solicitação no Prisma PDV e acompanhe a resposta pelo protocolo. O atendimento é feito pela equipe do desenvolvedor Rômulo Sutil, sem garantia de atendimento imediato. Se houver perda, duplicação ou acesso indevido, interrompa novas operações no aparelho afetado e preserve os registros. Não limpe os dados nem reinstale antes da revisão. Sem acesso à conta, solicite um código no seu e-mail e use a recuperação de acesso.' },
  { titulo: 'Privacidade', texto: 'O Prisma PDV, desenvolvido por Rômulo Sutil, usa nome, e-mail, documento da empresa, vínculos, identificação do aparelho e registros comerciais para autenticar, separar empresas, operar vendas e recuperar dados. O servidor recebe os registros sincronizados; pendências ficam no aparelho de origem. E-mails de acesso passam pelo serviço de entrega configurado. Consultas de catálogo enviam o código do produto à fonte externa, sem enviar vendas ou clientes. O resumo técnico é opcional e contém apenas versão, ambiente, plataforma, contagens de pendências e data da última sincronização. Não envie senha, código de acesso, cartão ou dados de clientes na mensagem.' },
  { titulo: 'Leitura de códigos de barras', texto: 'A câmera lê o código de barras no próprio aparelho. Para diagnosticar falhas e analisar o uso do leitor, a biblioteca Google ML Kit envia ao Google dados técnicos como o modelo do aparelho, a versão do Android e do app, identificadores de instalação, tempo de processamento, eventos de leitura e códigos de erro. Esses dados técnicos são enviados com criptografia em trânsito. Informação atualizada em 30/11/2026.' },
  { titulo: 'Assinatura pela Google Play', texto: 'Nas versões com assinatura habilitada, inclusive no teste de homologação, quando você compra ou restaura uma assinatura, o app envia ao servidor o identificador do produto e o token de compra fornecido pela Google Play. O servidor consulta a Google Play para validar a compra e liberar o acesso da sua conta. Para acompanhar renovações, cancelamentos e expiração, o Prisma PDV registra a referência do pedido, um resumo criptográfico do token, o estado da assinatura e as datas de vigência. Preço, período e teste grátis são os exibidos pela Google Play antes da compra, e a elegibilidade ao teste grátis é decidida pela Google Play. A assinatura é renovada automaticamente todo mês pela Google Play. O cancelamento é feito na Google Play e o acesso continua até o fim do período já pago. Pedidos de reembolso são feitos pela Google Play. Uma compra que não for confirmada no app é estornada pela Google Play. Informação atualizada em 08/12/2026.' },
  { titulo: 'Retenção e exclusão', texto: 'Dados comerciais confirmados são mantidos durante o uso da conta e até análise de um pedido de exclusão. O pedido não apaga dados, não cancela vínculos e não elimina histórico automaticamente. A equipe informa no protocolo ou por e-mail o escopo, o prazo de execução e eventual retenção necessária antes de executar a exclusão. Solicitações concluídas são removidas após 90 dias. Backups locais têm retenção configurada de sete cópias diárias; dados excluídos podem permanecer nessas cópias até sua rotação. Dados e pendências locais permanecem no aparelho até sua remoção autorizada. Arquivos que você compartilhar ficam sob seu controle e do destinatário.' },
  { titulo: 'Termos de uso', texto: 'O Prisma PDV registra vendas, estoque, caixa e cobranças da loja. Nos pagamentos manuais, confira o recebimento no banco ou na maquininha antes de concluir; nos meios integrados conectados pela própria loja, o recebimento vai diretamente para a conta do lojista no provedor escolhido, sem intermediação financeira do Prisma PDV ou do desenvolvedor Rômulo Sutil. O aplicativo não emite documento fiscal. Cada pessoa usa seu próprio acesso. Faça a conferência diária e acompanhe a sincronização. Uma instalação substituta recupera somente os registros confirmados pelo servidor; exportação não restaura automaticamente uma fila pendente. Planos pagos opcionais são contratados e gerenciados exclusivamente pela Google Play Store, que cobra, renova, cancela e reembolsa a assinatura; enquanto o acesso estiver em modo gratuito, não há contratação automática de assinatura.' },
] as const;

export const POLITICAS_PILOTO = POLITICAS;
