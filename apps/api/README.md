# @pdv/api

API do PDV: Fastify 5 + TypeScript + Drizzle ORM (dialeto Postgres). O domínio (planos, assinatura, licença, billing mock, contrato zod) vem de `@pdv/shared`.

Homologação em 03/11/2026: R1–R5 no candidato `a987c31`, PostgreSQL 17/CI e fluxo HTTP financeiro aprovados. Cobrança desativada por padrão; simulador somente por escolha explícita em desenvolvimento/teste e proibido em produção. Respostas fornecem `x-pdv-agora` para novas operações do app conectado. Android físico e demais pendências constam no [roadmap](../../docs/roadmap-app-completo.md).

## API

### Como rodar

```
npm run dev -w @pdv/api        # tsx watch, porta 3333 (PORT), banco PGlite em apps/api/.data
npm run start -w @pdv/api      # sem watch
npm run test -w @pdv/api       # vitest: PGlite em memória, RelogioFalso, MockBillingProvider
npm run typecheck -w @pdv/api
npm run db:generate -w @pdv/api  # gera a migração em drizzle/ depois de mudar src/db/schema.ts
```

As migrações em `drizzle/` são aplicadas na inicialização.

| Variável | Efeito |
|---|---|
| `PORT` | Porta HTTP (padrão 3333). |
| `DATABASE_URL` | Postgres (postgres.js). Sem ela, usa PGlite em `.data/pglite`. Obrigatória com `NODE_ENV=production`. |
| `NODE_ENV=production` | Não registra `/dev/*`, desliga o CORS e não devolve o código de login na resposta. |
| `BILLING_PROVIDER` | **Obrigatória em produção**, sem padrão implícito (ausente impede a partida). Fora de produção o padrão é `disabled`. `mock` é recusado em produção. `disabled` concede acesso gratuito sem cobrança. `google_play` ativa a assinatura Free + Pro pela Google Play Billing sem novo binário e, em produção, exige a credencial da conta de serviço (`PDV_PLAY_SERVICE_ACCOUNT_JSON` ou o par `PDV_PLAY_SERVICE_ACCOUNT_EMAIL` + `PDV_PLAY_PRIVATE_KEY`, com chave privada válida e e-mail bem formado), `PDV_PLAY_WEBHOOK_TOKEN` e `PDV_PAGAMENTOS_CHAVE`. Em produção, todos os problemas são listados de uma vez (só os nomes das variáveis, nunca os valores). |
| `JOBS=off` | Não agenda o job de cobrança (que roda a cada hora) nem a conciliação de pagamentos. |
| `PDV_API_PUBLIC_URL` | **Obrigatória em produção** (https). Origem HTTPS pública desta API (usada como `redirect_url` no Checkout Integrado da InfinitePay). |
| `PDV_PAGAMENTOS_CHAVE` | Base64 de 32 bytes (AES-256-GCM) que cifra as credenciais de pagamento de cada loja e o token de compra da Google Play. Ausente: a API sobe (exceto em produção com `BILLING_PROVIDER=google_play`, onde é obrigatória), as rotas de pagamento respondem 503 `pagamentos_indisponiveis` e a reconciliação horária das assinaturas Play não roda. Formato inválido impede a partida. Trocar a chave impede decifrar o que já foi guardado. |
| `PDV_MP_CLIENT_ID`, `PDV_MP_CLIENT_SECRET`, `PDV_MP_REDIRECT_URI` | Aplicação da plataforma para o OAuth do Mercado Pago. Juntas ou nenhuma; sem elas, as rotas de OAuth respondem 503 `oauth_indisponivel` e o modo token continua. |
| `PDV_MP_WEBHOOK_SECRET` | Assinatura secreta do webhook da aplicação da plataforma (`POST /webhooks/pdv-mercadopago`). |
| `PDV_MP_OAUTH_PKCE`, `PDV_MP_OAUTH_TEST_TOKEN` | PKCE (padrão `true`, igual ao painel) e credenciais de teste na troca (só fora de produção). |
| `PDV_MP_PAYER_EMAIL` | E-mail enviado como `payer.email` nas orders Pix (o PDV não coleta e-mail do cliente). Ausente: a cobrança responde 503 `pagador_nao_configurado`. |
| `PDV_MP_SANDBOX_TOKEN_SHA256` | SHA256 do Access Token obtido em **Credenciais de teste**. Exige a URL pública de homologação e `PDV_PAGAMENTOS_CHAVE`. Nesse modo, somente o token correspondente é aceito, o pedido usa o pagador de teste documentado e as chamadas de OAuth e InfinitePay ficam desativadas. |
| `PDV_PLAY_PACKAGE_NAME`, `PDV_PLAY_SKU_PRO` | Pacote Android (padrão `br.com.pdv.mobile`) e SKU do plano Pro (padrão `prisma_pro_mensal`) na Google Play. |
| `PDV_PLAY_WEBHOOK_TOKEN` | Token compartilhado para autenticar notificações Pub/Sub RTDN em `POST /webhooks/pdv-google-play` (query `token` ou `Authorization: Bearer`). Obrigatório em produção com `BILLING_PROVIDER=google_play` (ausente impede a partida). Não pode conter espaços em branco. |
| `PDV_PLAY_SERVICE_ACCOUNT_JSON` | JSON da conta de serviço Google Play Developer API (`client_email` e `private_key`). Alternativamente, informar `PDV_PLAY_SERVICE_ACCOUNT_EMAIL` e `PDV_PLAY_PRIVATE_KEY` separados. Definir só uma das duas, ou o JSON junto com o par, impede a partida em qualquer ambiente. |
| `PDV_PLAY_REVIEW_EMAIL`, `PDV_PLAY_REVIEW_CODE` | Opcionais e definidos juntos: e-mail e PIN numérico fixo de 6 dígitos para conta dedicada de revisão da Google Play (sem envio SMTP e sem limite de aparelhos em `/auth/login`). |

Fora de produção o relógio do servidor anda em tempo real e pode ser avançado por `POST /dev/relogio/avancar`.

### Rotas

Erros: `{ "erro": "codigo_estavel", "mensagem": "Texto em português" }`. Rotas marcadas com (auth) pedem `Authorization: Bearer <token>`.

| Rota | O que faz |
|---|---|
| `GET /saude` | `{ status: "ok" }` |
| `GET /planos` | Catálogo `PLANOS`, em ordem. |
| `POST /contas` | Cria conta + loja + operador dono + aparelho + sessão. 409 `email_ja_cadastrado`, `documento_ja_cadastrado`, `aparelho_em_uso`. |
| `POST /auth/codigo` | `{ email }`: gera código de 6 dígitos (10 min). Fora de produção responde `{ codigo }` e loga; em produção, 204. |
| `POST /auth/vinculos` | E-mail pessoal + código: lista somente vínculos ativos/convites válidos da pessoa. Não cria sessão nem consome o código. |
| `POST /auth/login` | E-mail + código + aparelho e `operadorId` selecionado; convite exige `aceitarConvite: true`. 401 `codigo_invalido` (5 erros bloqueiam o código); 409 `limite_aparelhos`, `selecionar_vinculo`, `aceitar_convite`. |
| `GET /conta` (auth) | Identidade pessoal e papel/permissões no vínculo da sessão. |
| `GET /equipe` (auth, dono) | Usuários e convites da loja atual. |
| `POST /equipe/convites` (auth, dono) | Nome, e-mail pessoal, papel gerente/operador e permissões opcionais; convite de sete dias, sem envio automático de mensagem. |
| `PUT /equipe/:id` (auth, dono) | Altera estado, papel ou permissões; revoga sessões do vínculo e conserva histórico. |
| `POST /auth/logout` (auth) | Revoga a sessão atual. |
| `GET /assinatura` (auth) | Assinatura + licença. Conta sem assinatura vem como `sem_assinatura`. |
| `POST /assinatura` (auth) | Plano + token do cartão; inicia o teste. 402 `cartao_recusado`; 409 `teste_ja_usado` (um por CPF/CNPJ e por cartão), `assinatura_existente`, `gerenciado_pela_google_play` (quando `BILLING_PROVIDER=google_play`). |
| `POST /assinatura/trocar-plano` (auth) | Upgrade cobra a prorata e vale na hora; downgrade fica agendado. 402 `pagamento_recusado`; 409 `gerenciado_pela_google_play` no modo Google Play. |
| `PUT /assinatura/cartao` (auth) | Verifica e troca o cartão; inadimplente ou suspensa cobra na hora e reativa. 409 `gerenciado_pela_google_play` no modo Google Play. |
| `POST /assinatura/cancelar` (auth) | Cancela; o acesso vai até o fim do teste ou do período pago. 409 `gerenciado_pela_google_play` no modo Google Play. |
| `POST /assinatura/reativar` (auth) | `{ planoId }`: reassina. Fora do teste e do período pago, cobra antes de liberar. 409 `gerenciado_pela_google_play` no modo Google Play. |
| `GET /assinatura/configuracao` | Público: informa se o modo gratuito está ativo, o canal (`disabled` / `google_play`), `planoPadrao`, `packageName` e `skuProMensal`. |
| `POST /assinatura/google-play/confirmar` (auth, dono) | Valida `purchaseToken` na Google Play (`subscriptionsv2`), confirma (`acknowledge` em até 3 dias) e ativa a licença Pro. |
| `POST /assinatura/google-play/restaurar` (auth, dono) | Restaura assinatura ativa existente na conta Google Play do aparelho para a loja atual. |
| `POST /assinatura/gratuito` (auth, dono) | Coloca a conta no plano `Free` quando `BILLING_PROVIDER=google_play` (ou retorna o acesso liberado no modo gratuito). |
| `POST /webhooks/pdv-google-play` | Público (autenticado por `PDV_PLAY_WEBHOOK_TOKEN`; exige o token em produção com `503 webhook_nao_configurado`): recebe RTDN do Google Cloud Pub/Sub, ordena por `eventTimeMillis` e reconcilia estado da assinatura. |
| `POST /sync/push` (auth) | Mutações da outbox, idempotente pelo `id`. Rejeições: `limite_plano`, `assinatura_suspensa` (venda nova), `venda_imutavel`, `caixa_fechada`, `loja_invalida`, `nao_encontrado`, `exclusao_nao_permitida`, `venda_fora_da_janela_offline`, `venda_em_revisao` (revisão pendente para a mesma mutação), `venda_recusada_na_revisao`. O push nunca aceita venda fora da janela, nem com revisão pendente. |
| `GET /sync/pull?desde=<cursor>` (auth) | Até 500 mudanças depois do cursor. Repetir com o cursor devolvido enquanto vierem 500. |
| `POST /sync/revisoes` (auth) | `{ aparelhoId, mutacao, observacao? }`: o aparelho e o operador de origem pedem revisão de venda nova fora da janela offline. Só registra `pendente` (201; 200 se já existe com o mesmo conteúdo). 409 `revisao_divergente`, `venda_ja_confirmada`, `revisao_desnecessaria`; 403 `aparelho_invalido`, `loja_invalida`, `origem_invalida`, `permissao_negada`; 400 `mutacao_invalida`. |
| `GET /sync/revisoes?estado=` (auth) | Dono: todas as revisões da loja; demais papéis: só as próprias. Mais recentes primeiro. |
| `POST /sync/revisoes/:id/decisao` (auth, dono) | `{ decisao: 'aceitar', justificativa, confirmacao }` ou `{ decisao: 'recusar', justificativa }`. Aceitar aplica a venda guardada pelo caminho do push, dispensando só a janela offline, e grava venda, ACK e decisão juntos; 409 `aceite_bloqueado` (com `motivo`) mantém a revisão pendente. 403 `permissao_negada`, 404 `revisao_nao_encontrada`, 409 `revisao_ja_decidida`. Decisão registrada é imutável (trigger no banco). |
| `POST /dev/relogio/avancar` | `{ dias }`. Só fora de produção. |
| `POST /dev/jobs/cobranca` | Roda o job de cobrança agora e devolve o resumo. Só fora de produção. |
| `POST /dev/jobs/conciliacao-pix` | Roda a conciliação do Pix agora. Só fora de produção. |
| `POST /dev/jobs/renovacao-oauth` | Renova agora os tokens OAuth que vencem em até 30 dias. Só fora de produção. |
| `POST /pagamentos/mercadopago/oauth/inicio` (auth, dono) | `{ url }` da autorização no Mercado Pago (`state` de uso único, PKCE S256). |
| `GET /pagamentos/mercadopago/oauth/retorno` | Público: conclui o OAuth e devolve uma página mínima, sem segredos. |
| `POST /webhooks/pdv-mercadopago` | Público, assinado com `PDV_MP_WEBHOOK_SECRET`: avisos das conexões OAuth; confirma pela consulta com o token da loja dona da cobrança. |
| `GET/PUT/DELETE /pagamentos/mercadopago/conexao` (auth, dono) | Estado, conexão/troca (`{ accessToken, segredoWebhook? }`, cifrados; nunca devolvidos) e desligamento (apaga a credencial, mantém o histórico). Devolve o `webhookPath`. |
| `GET /pagamentos/mercadopago/point/terminais` (auth, `vender`) | Lista terminais em modo PDV da conta Mercado Pago conectada à loja da sessão. Disponível no modo de sandbox. |
| `GET/PUT/DELETE /pagamentos/infinitepay/conexao` (auth, dono) | Estado, conexão/troca (`{ handle }`) e desligamento da InfinitePay Checkout Integrado da loja. Devolve o `webhookPath`. |
| `POST /pagamentos/cobrancas` (auth, `vender`) | `{ vendaId, pagamentoId, valorCentavos, provedor?, meio?, terminalPointId? }`. Cria Pix Mercado Pago, Checkout InfinitePay ou envia débito/crédito a um terminal Point no sandbox. O Point exige `terminalPointId`. Repetir `pagamentoId` com os mesmos dados é idempotente. |
| `GET /pagamentos/cobrancas/:id` (auth, `vender`) | Estado e QR/link; consulta o provedor no máximo a cada 3 s. |
| `POST /pagamentos/cobrancas/:id/cancelar` (auth, `vender`) | Venda abandonada: cancela a cobrança; se já foi paga, devolve `paga`. |
| `GET /pagamentos/cobrancas?estado=` (auth, dono) | Lista para o dono (ex.: `divergente`, `paga_tardia`). |
| `POST /webhooks/pdv-mercadopago/:conexaoPublicaId` | Público, autenticado pelo `x-signature` (HMAC). Só dispara a consulta da order. |
| `POST /webhooks/pdv-infinitepay/:conexaoPublicaId` | Público: recebe aviso da InfinitePay e sempre confirma o pagamento via `POST /payment_check` no servidor antes de liberar. |

### Sincronização

O cursor é uma sequência global (`mudancas.seq`): cada escrita sincronizável acrescenta uma linha por loja, e o pull lê só esse índice. Cada entidade aparece uma vez por página, no estado atual (produto excluído vira `operacao: "delete"`). O `cursor` do push é a posição atual do servidor; para ler as mudanças, o aparelho continua usando o cursor do seu último pull.

R1 autoriza o push por operação e filtra o pull no servidor: funcionário sem `conferir_caixas` recebe catálogo compartilhado e somente suas vendas/caixas. Gerente não ganha administração de equipe/aparelhos/cobrança. A migração `0008_mute_maddog.sql` preserva IDs e histórico do dono. [Fluxo, política, evidências e homologação pendente](../../docs/r1-equipe-permissoes.md).


### Gestão R4 (implementada e validada localmente)

| Rota protegida | Comportamento |
|---|---|
| `GET /estoque` | Projeção confirmada e histórico autorizado; negativo explícito. |
| `POST /estoque/movimentos` | Entrada/ajuste/devolução, ID estável, motivo e autoria; permissão de cadastro e recurso de estoque. |
| `POST /clientes` | Cadastro por loja, com ID idempotente. |
| `GET /fiado` | Clientes e títulos/eventos financeiros autorizados no servidor. |
| `POST /fiado/recebimentos` | Parcial/total, sem exceder saldo; dinheiro credita o turno receptor na mesma transação. |
| `POST /fiado/estornos` | Evento integral referenciado, sem alterar original; não executa estorno bancário. |
| `GET /lojas`, `POST /lojas` | Vínculos permitidos e cadastro de filial pelo dono, respeitando limite de plano. |
| `GET /relatorios/filtros` | Lojas, nomes e turnos permitidos; operador recebe somente o próprio vínculo/turnos. |
| `GET /relatorios` | Filtros `inicio`, `fim` (exclusivo), `lojaId` (ID ou `todas` para dono), `operadorId`, `caixaId`, `meio`; eventos e totais separados. |

`Venda.fiado` conserva cliente, vencimento e valor original; soma de parcelas recebidas + fiado = total da venda. Venda confirmada baixa estoque uma vez. O saldo existente não é substituído pelo cadastro. Migração `0010_keen_arclight.sql` registra abertura legada sem reaplicar vendas antigas. Gestão usa a mesma ordem de travas e autorização transacional da sincronização. Histórico, limites de operação e roteiro de homologação: [R4](../../docs/r4-gestao-catalogo-fiado-lojas.md).

### Suporte R5 (validação local)

| Rota protegida | Comportamento |
|---|---|
| `POST /suporte/solicitacoes` | UUID idempotente, tipo `suporte`/`exclusao`, mensagem, resumo opcional com schema fechado e versão das políticas. Dez solicitações abertas por vínculo. Não apaga dados. |
| `GET /suporte/solicitacoes` | Cem protocolos pessoais mais recentes da conta/loja/operador da sessão; resposta manual da equipe. Dono não recebe mensagens dos funcionários. |
| `GET /suporte/exportacao` | Dados confirmados da loja atual conforme permissão, finanças próprias sem `conferir_caixas`, identidade pessoal e protocolos próprios. Sem credenciais/cartões/sessões; não é backup restaurável. |

Migração aditiva `0011_condemned_unus.sql`. Retenção de protocolos concluídos há mais de 90 dias no startup e diariamente com jobs ativos, com drain no shutdown. Abertos/em análise preservados. [Procedimento de atendimento, retenção, monitoramento, backup e retorno compatível](../../docs/operacao-backup-suporte.md). Implantação externa e responsável pelo atendimento ainda exigem registro de homologação.

### Pagamentos integrados, manuais e Google Play Billing (migrações `0013`–`0015`)

Credencial do próprio lojista, cifrada; confirmação sempre por consulta ao provedor (`GET /v1/orders/{id}` no Mercado Pago e `POST /payment_check` na InfinitePay); máquina de estados monotônica; venda com `pix`/`mercadopago` ou checkout `infinitepay` só é aceita no sync com a cobrança `paga`, sem alerta de estorno, da mesma loja, venda e valor (`pagamento_nao_confirmado` caso contrário). Pagamentos manuais identificados (`stone`, `outro` ou `confirmacao: 'manual'`) e `InfiniteTap` (`confirmacao: 'aparelho'` com `identificadorExterno`) gravam auditoria em `detalhes_pagamentos_venda`. Migrações aditivas `0013_light_annihilus.sql`, `0014_productive_elektra.sql` (OAuth: `estados_oauth_pagamento` e colunas de token em `conexoes_pagamento`) e `0015_remarkable_korvac.sql` (InfinitePay, `detalhes_pagamentos_venda` e `assinaturas_play` para Google Play Billing). Desenho, estados, configuração do webhook e pendências: [N2](../../docs/n2-pix-mercadopago.md).
