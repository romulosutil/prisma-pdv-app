# N2: Pix do Mercado Pago (servidor)

Versão de 18/11/2026 (America/Sao_Paulo). Só o servidor (`apps/api`) e o contrato (`packages/shared`). Telas do app ficam para depois da integração do pacote de design. Base: [pesquisa de pagamentos](pesquisa-pagamentos.md) e a sessão N2 de [prompts-sessoes-entrega.md](prompts-sessoes-entrega.md).

| Situação | Evidência |
|---|---|
| Construído | Rotas, máquina de estados, webhook, conciliação, sync, OAuth com PKCE e renovação; migrações `0013_light_annihilus.sql` e `0014_productive_elektra.sql`. |
| Validado localmente | Testes automatizados com o provedor simulado (PGlite; o CI repete em PostgreSQL). |
| Validado externamente | Em 27/11/2026, o modo token passou por HTTPS no sandbox da API hospedada, com QR, confirmação automática por consulta e venda sincronizada uma vez. [CP 208](checkpoints-roadmap.md#cp-208-pix-sandbox-ponta-a-ponta-homologacao-27112026). |
| OAuth em homologação | Em 28/11/2026, o Samsung confirmou o novo vínculo com `Prisma PDV OAuth Sandbox Isolado` antes de um único Pix de R$ 50,00. O app confirmou pagamento e sincronização de uma venda. O servidor confirmou `comQr=true` no evento de criação e a presença do QR no banco. A exibição do QR ficou sem captura. A aplicação anterior havia retornado `invalid_users_involved` com duas compradoras fictícias. [CP 248](checkpoints-roadmap.md#cp-248-pix-oauth-recusado-com-duas-compradoras-brasileiras-27112026) · [CP 304](checkpoints-roadmap.md#cp-304-novo-vinculo-oauth-confirmado-no-samsung-28112026) · [CP 306](checkpoints-roadmap.md#cp-306-venda-do-pix-oauth-sincronizada-no-samsung-28112026) · [CP 307](checkpoints-roadmap.md#cp-307-qr-pix-oauth-confirmado-no-servidor-28112026). |
| Aprovado pelo usuário | **Não.** |

## Diagnóstico do Pix com OAuth em 27/11/2026

O guia de Pix pede `payer.email` e trata a localização do pagador como opcional. O roteiro de compra de teste usa `APRO` com o token de teste exibido nas credenciais da aplicação. A referência de Orders orienta, para o erro `invalid_credentials`, usar uma conta de teste com credencial de produção. Os guias consultados deixam em aberto como combinar essas instruções para Pix com OAuth de outra conta vendedora fictícia, sem divisão do pagamento. [Envio de Pix](https://www.mercadopago.com.br/developers/pt/docs/checkout-api-orders/payment-integration/websites/pix) · [Compra de teste](https://www.mercadopago.com.br/developers/pt/docs/checkout-api-orders/integration-test/pix) · [Referência de criação](https://www.mercadopago.com.br/developers/pt/reference/online-payments/checkout-api/create-order/post) · [OAuth de vendedores e migração para Orders](https://www.mercadopago.com.br/developers/pt/docs/checkout-api-orders/resources/migrate-payments-to-orders)

### Verificações disponíveis sem chamado

- `/users/me` confirmou o mesmo vendedor brasileiro nas credenciais OAuth e de teste direto que passaram no CP 208. `GET /v1/payment_methods` devolveu 200 e dez meios em cada consulta, ambos sem `pix`, apesar de o token direto ter emitido QR anteriormente. A ausência no catálogo não distingue os dois ensaios. A documentação da Orders exige chave Pix cadastrada para receber, e esta consulta não comprova a configuração da chave. [Pré-requisitos da Orders](https://www.mercadopago.com.br/developers/pt/docs/checkout-api-orders/overview) · [Consulta de meios de pagamento](https://www.mercadopago.com.br/developers/pt/reference/online-payments/checkout-api/payment-methods/get) · [CP 251](checkpoints-roadmap.md#cp-251-pix-oauth-e-token-direto-confirmam-mesmo-vendedor-27112026)
- A Payments API documenta token OAuth por vendedor e Pix em `POST /v1/payments`. Uma tentativa isolada em homologação com a credencial OAuth, a compradora fictícia e a identificação ilustrativa do guia retornou HTTP 400, causa `2034` (`Invalid users involved`), sem QR. O guia de erros orienta a verificar o ambiente de todos os participantes e `sponsor_id` quando aplicável. [OAuth por vendedor](https://www.mercadopago.com.br/developers/pt/docs/checkout-api-payments/how-tos/integrate-marketplace) · [Pix na Payments API](https://www.mercadopago.com.br/developers/pt/docs/checkout-api-payments/integration-configuration/integrate-pix) · [CP 252](checkpoints-roadmap.md#cp-252-payments-api-recusou-pix-oauth-com-2034-27112026)
- O controle com token direto retornou HTTP 401 (`unauthorized`, causa `7`) na Payments API. As duas credenciais confirmaram o mesmo `test_user` em `/users/me`, com diferentes IDs de aplicação no formato do token. O token OAuth corresponde à aplicação da plataforma. O controle aprovado na Orders usou o ID associado ao token direto. O painel confirmou zero contas de perfil Marketplace e descreve esse perfil para testes de Split. [CP 253](checkpoints-roadmap.md#cp-253-controle-payments-e-aplicacoes-das-credenciais-27112026) · [CP 255](checkpoints-roadmap.md#cp-255-lista-marketplace-vazia-no-painel-27112026)
- A reautorização no Samsung com `test_token=true` emitiu credencial `TEST-` e `/users/me` confirmou o vendedor fictício. Uma tentativa de R$ 50,00 com a Payments API retornou HTTP 400, causa `2034`, sem pagamento ou QR. O ensaio ocorreu somente em homologação, que voltou à configuração anterior com vínculo conferido e `/saude` 200. [CP 257](checkpoints-roadmap.md#cp-257-payments-recusou-token-oauth-de-sandbox-com-2034-27112026) · [CP 258](checkpoints-roadmap.md#cp-258-homologacao-restaurada-apos-ensaio-payments-27112026)
- A Orders API aceitou a segunda compradora fictícia com o token direto, usando os dados do pedido recusado via OAuth. Gerou QR e aprovou automaticamente os R$ 50,00. Foi um controle no sandbox do provedor, sem venda no PDV. [CP 259](checkpoints-roadmap.md#cp-259-token-direto-aprovou-pix-com-a-mesma-compradora-27112026)
- A Orders API recusou o mesmo cenário OAuth de R$ 50,00 mesmo com `payer.first_name` omitido. A busca da order após a criação HTTP 402 voltou a apontar `invalid_users_involved`, sem QR. [CP 260](checkpoints-roadmap.md#cp-260-orders-recusou-oauth-sem-apro-27112026)
- A busca e a consulta por ID das três orders confirmaram o mesmo vendedor brasileiro. O `application_id` das duas recusas é o da aplicação OAuth e a aprovação por token direto tem outro ID. O retorno omitiu o patrocinador, a plataforma, o integrador e o e-mail do comprador. [CP 261](checkpoints-roadmap.md#cp-261-orders-confirmou-contextos-de-aplicacao-distintos-27112026)
- O FAQ autenticado orienta a revisar requisitos e credenciais e remete a cartões de teste. A causa exata de `invalid_users_involved` para Pix via Orders permanece aberta. O endpoint oficial do MCP respondeu HTTP 401 antes de listar ferramentas. O catálogo do MCP descreve busca documental, contas de teste e diagnóstico de entrega de webhooks. A avaliação de qualidade usa transação de produção. Não foi identificada uma ferramenta pública de auditoria de recusas Pix no sandbox. [FAQ de cobranças recusadas nos testes](https://www.mercadopago.com.br/developers/pt/support/38230) · [Conexão com o MCP](https://www.mercadopago.com.br/developers/pt/docs/mcp-server/connection) · [Ferramentas do MCP](https://www.mercadopago.com.br/developers/pt/docs/mcp-server/tools)
- O assistente oficial indicou `API Requests` e `Logs` no painel Orders, com consulta em Teste. A documentação confirma essas abas e a possibilidade de medição manual de qualidade com `order_id` de teste. A avaliação de qualidade pelo MCP segue documentada para produção. Nenhuma fonte consultada descreveu um verificador de elegibilidade Pix OAuth para o vendedor ou a regra interna da recusa. [Dados da integração](https://www.mercadopago.com.br/developers/pt/docs/your-integrations/application-details) · [Medição manual](https://www.mercadopago.com.br/developers/pt/docs/checkout-api-orders/integration-quality) · [CP 263](checkpoints-roadmap.md#cp-263-assistente-indicou-logs-da-orders-no-painel-27112026)
- Após a validação de acesso pelo usuário, o painel em Teste não mostrou a order falha. `Logs` não retornou resultado por ID da order ou HTTP 402 em 27–28/11. `Pagamentos de teste` não retornou pagamentos com falha no mesmo período. `API Requests` não retornou erros de `POST /v1/orders` em 27/11. A consulta HTTPS anterior à própria order continua sendo a evidência da recusa `invalid_users_involved`. [CP 262](checkpoints-roadmap.md#cp-262-referencias-do-pix-confirmadas-para-suporte-27112026) · [CP 265](checkpoints-roadmap.md#cp-265-painel-de-teste-sem-log-da-recusa-pix-oauth-27112026)
- A área de qualidade em Teste pede o preenchimento dos dados da aplicação antes de disponibilizar a medição. A consulta ao log do PDV no EasyPanel retornou erro. O código da API implantada na tentativa preserva o status HTTP e o primeiro código de erro do provedor no evento interno, sem registrar o `x-request-id` retornado pelo provedor. [CP 266](checkpoints-roadmap.md#cp-266-qualidade-da-integracao-pede-dados-da-aplicacao-27112026) · [CP 267](checkpoints-roadmap.md#cp-267-api-do-pdv-sem-rastreio-do-post-original-27112026)
- O ajuste local grava o `x-request-id` retornado pela Orders quando é um UUID, no evento interno de falha da criação. A regressão simulada confirma que a resposta ao app e o corpo bruto do erro ficam fora desse registro. Uma aplicação de sandbox vinculada a uma conta integradora fictícia distinta da vendedora ainda pode isolar o contexto do OAuth. O papel de integrador é documentado para marketplace e sua aplicação ao Pix sem split segue sem comprovação. [CP 268](checkpoints-roadmap.md#cp-268-rastreio-da-recusa-registrado-no-evento-interno-27112026) · [Contas de teste](https://www.mercadopago.com.br/developers/pt/docs/your-integrations/test/accounts)
- O painel retornou erro ao criar a conta fictícia Marketplace, inclusive com a sessão recém-validada, e a lista continuou vazia. O MCP documenta `create_test_user` com `profile=integrator` e `site_id=MLB`. A conexão OAuth com permissão de escrita permanece pendente. [CP 271](checkpoints-roadmap.md#cp-271-painel-repetiu-erro-com-conta-validada-27112026) · [CP 273](checkpoints-roadmap.md#cp-273-alternativa-mcp-depende-de-escopo-de-escrita-27112026) · [Ferramentas do MCP](https://www.mercadopago.com.br/developers/pt/docs/mcp-server/tools)
- O consentimento OAuth do MCP na conta autenticada incluía pagamentos, cancelamentos e devoluções e foi recusado. A autenticação por token de aplicação funcionou com o token confirmado de `pdv-api-homologacao`. A ferramenta `create_test_user` devolveu um erro de permissão para `MLB` e `integrator`. O painel seguiu sem conta Marketplace. [CP 274](checkpoints-roadmap.md#cp-274-consentimento-mcp-inclui-operacoes-financeiras-27112026) · [CP 278](checkpoints-roadmap.md#cp-278-mcp-aceitou-o-token-e-recusou-criacao-28112026)
- O CLI oficial de sandbox oferece apenas comprador e vendedor. O OAuth com escopo `write` funcionou em janela anônima com o vendedor fictício. O MCP recusou `create_test_user` para a integradora brasileira por falta de permissão. O ensaio com uma aplicação pertencente a uma conta fictícia separada ficou pendente. [CP 279](checkpoints-roadmap.md#cp-279-cli-de-teste-sem-perfil-integrador-28112026) · [CP 283](checkpoints-roadmap.md#cp-283-mcp-recusou-criacao-com-oauth-da-conta-ficticia-28112026)
- O vendedor fictício existente estava conectado no APK interno. O ensaio de R$ 50,00 sem integradora no Samsung ficou sem QR ou confirmação. A leitura posterior em homologação recuperou HTTP 402 (`failed`) no evento de criação e `invalid_users_involved` na transação da order existente. O detalhe coincide com os dois ensaios anteriores do CP 248. [CP 286](checkpoints-roadmap.md#cp-286-reteste-pix-oauth-no-samsung-sem-qr-28112026) · [CP 288](checkpoints-roadmap.md#cp-288-mesmo-erro-orders-confirmado-no-pix-do-samsung-28112026)
- Na leitura cruzada das duas orders existentes, as credenciais identificaram o mesmo vendedor `test_user` e cada uma recuperou apenas a própria order (HTTP 200), com HTTP 404 `order_not_found` para a outra. As respostas omitiram comprador e patrocinador. Isso confirma a separação de acesso observada entre os dois contextos, sem identificar a regra da recusa. [CP 289](checkpoints-roadmap.md#cp-289-leitura-cruzada-das-orders-de-teste-28112026)
- Para isolar a titularidade da aplicação OAuth em um ensaio diferente, o guia de Adobe Commerce documenta criar uma aplicação dentro de uma sessão fictícia. O painel voltou a exigir validação, e ainda não há aplicação alternativa confirmada. A referência do erro `2034` orienta conferir o ambiente dos participantes e o patrocinador quando aplicável. Nenhuma fonte consultada estabelece `sponsor.id` como requisito do Pix online sem split. [CP 290](checkpoints-roadmap.md#cp-290-ensaio-oauth-com-outra-aplicacao-de-teste-28112026) · [Aplicação em conta de teste](https://www.mercadopago.com.br/developers/pt/docs/adobe-commerce/create-application)
- Após a validação do usuário, a conta fictícia alternativa criou a aplicação `Prisma PDV OAuth Sandbox Isolado`. O Mercado Pago validou o par OAuth em teste e a API de homologação confirmou o novo cliente ativo. A loja ainda precisa renovar o vínculo do vendedor no Samsung antes de testar o Pix com a aplicação nova. [CP 293](checkpoints-roadmap.md#cp-293-aplicacao-oauth-isolada-criada-na-conta-ficticia-28112026) · [CP 297](checkpoints-roadmap.md#cp-297-cliente-oauth-isolado-ativo-samsung-desconectado-28112026)
- Para uso real, ainda é preciso definir como o PDV vai fornecer `payer.email` do comprador. A implementação atual usa `PDV_MP_PAYER_EMAIL` fora do sandbox e a interface não coleta o e-mail na venda. A decisão é independente da recusa das ordens de teste. [Campos do Pix na Orders](https://www.mercadopago.com.br/developers/pt/docs/checkout-api-orders/payment-integration/websites/pix) · [CP 250](checkpoints-roadmap.md#cp-250-caminhos-de-diagnostico-pix-sem-chamado-27112026)

### Mensagem preparada para o suporte técnico

**Assunto** — Pix via Orders recusa vendedor fictício autorizado por OAuth

Olá, equipe do Mercado Pago. Estamos homologando o Pix do Checkout Transparente via Orders na aplicação Prisma PDV Sandbox (`6176847304427710`). Cada lojista autoriza nossa aplicação via OAuth e recebe integralmente na própria conta.

Com o mesmo vendedor e a mesma compradora fictícios brasileiros, enviamos duas orders online automáticas de R$ 50,00 via Pix, com validade `PT30M` e `payer.first_name=APRO`. O resultado mudou conforme a credencial. Os horários abaixo vêm de `created_date` da Orders API.

- **OAuth recusado.** Order `ORDTST01M8FQV2SZYH842SAE6YRC5ED4`, `external_reference` `01a21f7d-88dd-701c-a1d1-f9a3da77fd42`, criada em `2026-11-28T00:10:51.088Z`. A criação retornou HTTP 402. A consulta confirmou `failed/invalid_users_involved`, sem QR, sob a aplicação `6176847304427710`.
- **Controle aprovado por token de teste do painel.** Order `ORDTST01M8FVXM0JWP4C56REP9ZZD18T`, `external_reference` `d6f56cfe-273d-4d09-99de-daff04c865d9`, criada em `2026-11-28T01:22:08.542Z`. A criação retornou HTTP 201 com QR e o sandbox avançou para `processed/accredited`, sob a aplicação `4049688234714275`.

A consulta das orders confirmou o mesmo vendedor. O OAuth também retornou `invalid_users_involved` com `payer.first_name` omitido. O token OAuth emitido com `test_token=true` foi recusado na Orders com `invalid_credentials` e na Payments API com erro `2034`.

Podem rastrear a order recusada e indicar qual participante ou configuração gerou `invalid_users_involved`? Qual é o procedimento de sandbox suportado para gerar e aprovar Pix pela Orders com o token OAuth de um vendedor fictício que recebe integralmente na própria conta?

O [atendimento técnico](https://www.mercadopago.com.br/developers/pt/support/center/tickets) está disponível na sessão autenticada. O relato acima aguarda autorização de envio. [CP 262](checkpoints-roadmap.md#cp-262-referencias-do-pix-confirmadas-para-suporte-27112026)

## Decisões

1. **OAuth é o caminho do lojista** (decisão do usuário, 18/11/2026): o dono toca em "Conectar Mercado Pago", entra na própria conta do Mercado Pago e autoriza a **aplicação da plataforma**. Nenhum lojista cria aplicação de desenvolvedor. O **modo token** (colar o Access Token da própria aplicação) continua como opção avançada e foi validado no sandbox hospedado. Tokens, refresh tokens, segredos e o `code_verifier` ficam cifrados (AES-256-GCM, chave `PDV_PAGAMENTOS_CHAVE`, AAD com loja, registro e campo). Nenhuma rota, página ou log os contém.
2. **Confirmação só pela consulta** `GET /v1/orders/{id}` com o token do lojista. O corpo do webhook nunca confirma nada e nada é casado por valor. Paga = `status: processed` + `status_detail: accredited` + mesma order + `external_reference` igual ao id do pagamento + `total_paid_amount` igual ao valor (centavos exatos) + `total_amount` igual ao valor.
3. **Uma cobrança por pagamento da venda.** O id da cobrança é o `pagamentoId` gerado no aparelho; `external_reference` = esse UUID (36 caracteres; o limite documentado é 64). `X-Idempotency-Key` = `pdv-pix-<pagamentoId>` (44 caracteres), sempre com o mesmo corpo, guardado na cobrança.
4. **Vencimento** `PT30M` no pagamento (mínimo documentado), sem `expiration_time` no nível da order.
5. **`payer.email`**: vem de `PDV_MP_PAYER_EMAIL`. Sem ele, a cobrança responde 503 `pagador_nao_configurado` em vez de inventar um endereço. **Pendente de decisão do usuário** (qual e-mail usar; o PDV não coleta o do cliente). O script de homologação usa o e-mail de exemplo da documentação, `test_payer@example.com`, só na conta de teste.
6. **Sem janela de `ts` no webhook.** A documentação não define tolerância e o Mercado Pago reenvia a cada 15 minutos; um aviso válido repetido só dispara uma consulta idempotente.
7. **Desconectar apaga a credencial** e mantém cobranças e eventos. Toda consulta, cancelamento e aviso usa a conexão **ativa da loja** (não a que criou a cobrança): enquanto a loja está desconectada, a cobrança fica pendente sem chamar o provedor; ao reconectar (nova URL de webhook), consulta, conciliação e avisos voltam a confirmá-la. É seguro porque a confirmação exige a mesma order e a mesma `external_reference`. Se o lojista reconectar com outra conta do Mercado Pago, as orders antigas respondem 404 e ficam pendentes até o fim da janela.

## OAuth (aplicação da plataforma)

**Fluxo:**
1. `POST /pagamentos/mercadopago/oauth/inicio` (só o dono) cria um `state` aleatório de 32 bytes (só o hash SHA-256 é gravado), ligado à loja, ao dono e a 10 minutos de validade, e um `code_verifier` de 64 caracteres (cifrado). Um novo início invalida os `state` pendentes da loja. Devolve `{ url }`: `https://auth.mercadopago.com/authorization?client_id&response_type=code&platform_id=mp&state&redirect_uri&code_challenge&code_challenge_method=S256` (sem escopo; o Mercado Pago concede `read write offline_access`; nada é acrescentado ao `redirect_uri`).
2. O Mercado Pago redireciona para `GET /pagamentos/mercadopago/oauth/retorno?code&state` (pública). O `state` é consumido de forma atômica antes de tudo, mesmo que algo falhe depois. Falham, com a mesma página genérica: `state` ausente, desconhecido, já usado, substituído ou vencido; quem iniciou não é mais o dono ativo da loja; retorno sem `code` válido (inclusive `error=`); troca recusada.
3. Troca em `POST https://api.mercadopago.com/oauth/token` (JSON): `client_id`, `client_secret`, `grant_type=authorization_code`, `code`, `redirect_uri`, `code_verifier` (com PKCE) e `test_token`. Grava access token, refresh token, `expires_in` (180 dias), `user_id` e `live_mode` na conexão da loja (`modo = oauth`). Se a loja já tinha conexão (token ou OAuth), a mesma linha é trocada, então as cobranças pendentes continuam confirmando, e as que vinham falhando voltam à fila na hora.
4. A página de retorno é HTML mínimo em português, sem recursos externos, sem token, `state`, `code` nem ids, com `Cache-Control: no-store`, `Referrer-Policy: no-referrer` e CSP `default-src 'none'`. Nada da query é refletido. A linha de acesso dessa rota não vai para o log (ela teria `code` e `state`).

**Renovação:** o refresh token gira a cada uso.
- O job (a cada hora, com `JOBS` ligado) renova quem vence em até 30 dias e apaga `state` com mais de 1 dia. O token vencido é renovado antes do uso.
- Só um **401** provoca uma renovação e uma nova tentativa, e nunca se o token foi renovado há menos de 5 min (evita girar o refresh em laço). Um **403** (`acesso_negado`) nunca renova: segue o recuo normal de falha da cobrança.
- Uma renovação por vez por conexão (trava curta); quem chega durante a renovação espera e usa o token novo. Toda gravação exige a mesma `versao_token` e a conexão ativa; desconectar e trocar a credencial incrementam a versão, então uma renovação em curso nunca grava tokens numa conexão desligada nem sobrescreve um refresh token mais novo.
- Falha passageira da renovação com o token ainda válido: o token atual continua em uso. A conexão recua (5 min, 10 min… até 12 h) e não ocupa a vez das outras no job.
- Renovação sem resposta gravada (timeout, queda do processo com a trava vencida): fica registrada (`refresh_sem_resposta_em`). Se a próxima renovação receber `invalid_grant`, o motivo gravado é `refresh_girado_sem_resposta` (o Mercado Pago pode ter girado o refresh sem que a resposta chegasse); senão, `refresh_recusado`. Por isso a antecedência de 30 dias continua: sobra tempo para pedir nova autorização antes do vencimento.
- `invalid_grant` na renovação: a conexão fica `reautorizacaoNecessaria: true` no `GET /pagamentos/mercadopago/conexao`. Cobranças pendentes não mudam de estado e não há novas chamadas ao provedor; criar cobrança responde 409 `mercadopago_reautorizar`. Ao autorizar de novo, tudo volta à fila.
- Não existe endpoint de revogação para integradores. O vendedor pode desfazer o vínculo no Mercado Pago (troca de senha e antifraude também apagam tokens); isso aparece como `invalid_grant` na próxima renovação.

**Webhook da plataforma:** `POST /webhooks/pdv-mercadopago`, assinado com `PDV_MP_WEBHOOK_SECRET` (mesmas regras de HMAC).
- A order é procurada em todas as lojas (índice em `lower(pedido_provedor_id)`) e confirmada pelo GET com o token **atual da loja dona da cobrança**.
- O `user_id` do corpo nunca decide; se diverge do usuário da conexão, só fica registrado (`usuario_divergente_no_aviso`).
- `mp-connect` (vínculo/desvínculo, payload não documentado): a assinatura não cobre o corpo nem a query além de `data.id`, então é só uma dica. Agenda uma conferência barata (`GET /users/me`) no próximo job, uma por conexão, sem mexer no vencimento nem nos tokens; só um 401 nessa conferência leva à renovação (e o `invalid_grant`, à nova autorização). Outros tópicos: 200 sem efeito.
- A conexão OAuth não usa a URL por conexão: lá ela responde 401, porque não há segredo próprio.

**Risco aceito no MVP (fixação de sessão):** quem tem uma URL de autorização gerada para a própria loja pode enviá-la a outra pessoa; se essa pessoa autorizar, a conta do Mercado Pago dela fica ligada à loja de quem enviou. O impacto se limita a cobranças Pix dessa loja que pagam **para a conta da vítima**. Nenhum dado, token ou dinheiro da vítima fica acessível a quem enviou. O `state` de uso único, ligado à loja e ao dono, impede que uma URL conecte outra loja. Mitigação futura (com as telas): mostrar ao dono a identidade da conta conectada (nome/e-mail do Mercado Pago, obtidos com o próprio token) e pedir confirmação no app antes de ativar a conexão.

**O que o dono da plataforma configura uma vez no painel de desenvolvedor do Mercado Pago:**
1. Criar a aplicação do produto (Checkout API / pagamentos online), com credenciais de teste e de produção.
2. Cadastrar a **Redirect URL** exatamente igual a `PDV_MP_REDIRECT_URI` (`https://<API>/pagamentos/mercadopago/oauth/retorno`).
3. Escolher PKCE: se ligado no painel, o Mercado Pago passa a exigir; deixar `PDV_MP_OAUTH_PKCE` igual (padrão ligado).
4. Em **Webhooks**, cadastrar `https://<API>/webhooks/pdv-mercadopago` nos modos Teste e Produção, evento **Order (Mercado Pago)** (e, se quiser, `mp-connect`), salvar e copiar a assinatura secreta para `PDV_MP_WEBHOOK_SECRET`.
5. Guardar `client_id` e `client_secret` em `PDV_MP_CLIENT_ID` e `PDV_MP_CLIENT_SECRET` no ambiente do `pdv-api`, nunca no repositório.

## Estados da cobrança

| Estado | Significado | Pode ir para |
|---|---|---|
| `criando` | Linha gravada; chamada ao provedor em curso (trava de 30 s) | `aguardando`, `erro_provedor`, `cancelada` |
| `erro_provedor` | Criação falhou; repetir o mesmo POST tenta de novo com a mesma chave | `aguardando`, `cancelada` |
| `aguardando` | Order criada, QR disponível | `paga`, `divergente`, `expirada`, `cancelada` |
| `expirada` | Provedor informou `canceled/expired` ou `failed/expired` | `paga_tardia`, `divergente` |
| `cancelada` | Venda abandonada (cancelamento confirmado pelo provedor, ou sem order criada) | `paga_tardia`, `divergente` |
| `paga` | Confirmada; **única** que pode entrar numa venda | final |
| `paga_tardia` | Paga depois de expirada/cancelada: aparece para o dono, nunca entra em venda; estorno manual no painel do Mercado Pago | final |
| `divergente` | Paga com valor ou referência diferente: aparece para o dono, nunca entra em venda | final |

- Toda escrita usa o estado lido como condição; numa corrida, relê e decide de novo. Aviso repetido ou fora de ordem nunca faz regredir.
- Estorno ou contestação vistos depois da confirmação (`refunded`, `charged_back`, `processed/partially_refunded`) viram `alerta` para o dono, sem desfazer a venda.
- Status desconhecido mantém o estado e fica registrado em `eventos_cobranca_pagamento`.

## Rotas

| Rota | Quem | O que faz |
|---|---|---|
| `GET /pagamentos/mercadopago/conexao` | dono | `{ conectada, modo, reautorizacaoNecessaria, webhookPath, temSegredoWebhook, conectadaEm, atualizadaEm }` (`webhookPath` só no modo token) |
| `POST /pagamentos/mercadopago/oauth/inicio` | dono | `{ url }` da tela de autorização. 503 `oauth_indisponivel` sem a configuração da plataforma. |
| `GET /pagamentos/mercadopago/oauth/retorno` | público (`state`) | Conclui o OAuth e devolve a página mínima (200 conectado; 400 falha genérica). |
| `POST /webhooks/pdv-mercadopago` | público (HMAC da plataforma) | Webhook das conexões OAuth. 503 sem `PDV_MP_WEBHOOK_SECRET`. |
| `PUT /pagamentos/mercadopago/conexao` | dono | Modo token (avançado): `{ accessToken, segredoWebhook? }`. Confere o token com `GET /users/me` (só a recusa 401/403 bloqueia). 201 na primeira vez; 200 na troca, mantendo a URL do webhook. |
| `DELETE /pagamentos/mercadopago/conexao` | dono | Desliga e apaga token, refresh token e segredo. 204. |
| `POST /pagamentos/cobrancas` | `vender` | `{ vendaId, pagamentoId, valorCentavos }`. 201 nova; 200 repetida; 409 `cobranca_conflitante` com outros dados ou outra loja; 409 `mercadopago_nao_conectado`. |
| `GET /pagamentos/cobrancas/:id` | `vender`, mesma loja | Estado; consulta o provedor no máximo a cada 3 s. QR só em `aguardando`. |
| `POST /pagamentos/cobrancas/:id/cancelar` | `vender`, mesma loja | Cancela a order (`POST /v1/orders/{id}/cancel`). `cannot_cancel_order`/`order_already_canceled` levam a uma consulta: se já foi paga, devolve `paga`. Falha do provedor → 502 e a cobrança continua pendente. |
| `GET /pagamentos/cobrancas?estado=` | dono | Até 200 cobranças da loja, sem QR. |
| `POST /webhooks/pdv-mercadopago/:conexaoPublicaId` | público (HMAC) | Assinatura inválida, ausente, conexão desconhecida ou sem segredo → 401. Order desconhecida → 200 sem efeito. Válido → consulta a order e responde 200. |

Sem `PDV_PAGAMENTOS_CHAVE`, todas respondem 503 `pagamentos_indisponiveis` e a API sobe normalmente (é o caso da produção hoje).

**Sync:** um pagamento `pix` + `mercadopago` só é aceito com cobrança desta loja, `paga`, sem alerta de estorno/contestação, com o mesmo `vendaId` e valor, troco 0 e ainda não vinculada; o vínculo (`vinculadaEm`) é gravado na mesma transação da venda. Sem cobrança nesta loja → `pagamento_indisponivel` (inclusive cobrança de outra loja). Cobrança existente que não cumpre as regras → `pagamento_nao_confirmado`. Qualquer outro provedor ou Tap continua `pagamento_indisponivel`; a confirmação manual (`provedor: null`) não mudou. O app precisa esperar `paga` antes de concluir a venda.

**Conciliação:** o job roda a cada 30 s (com `JOBS` ligado e chave presente) e confere as cobranças com `proxima_consulta_em` vencida, no máximo 5 por loja e 50 por passada, as mais atrasadas primeiro.

- Agenda: `aguardando` a cada 30 s até o vencimento + 5 min de carência; `expirada`/`cancelada` antes disso, a cada 10 min; depois do vencimento, intervalo igual ao tempo decorrido desde ele (de 1 min a 1 h). Parada definitiva 24 h após o vencimento: o estado fica como está, visível ao dono na lista.
- Falhas seguidas dobram o intervalo (60 s, 120 s, 240 s… até 1 h) e respeitam o `Retry-After`. Um 429 pula só a loja que o recebeu nesta passada; erro numa cobrança não interrompe as outras; o encerramento do serviço para a passada entre duas consultas.
- Falhas, avisos e observações repetidos atualizam um único evento (`repeticoes`, `ultimaEm`) em vez de criar uma linha por passada.
- Avisos do webhook usam o mesmo limite da consulta do app (uma consulta a cada 3 s por cobrança). Avisos em rajada só contam no evento.
- Toda escrita confere o estado e o alerta lidos: um alerta de estorno nunca volta a vazio e o status do provedor gravado nunca fica mais antigo que o já visto. Cobrança `paga` com alerta não entra em venda (`pagamento_nao_confirmado`).
- Duas primeiras conexões simultâneas: a segunda vira troca de credencial (sem erro 500).

## Variáveis de ambiente (só nomes)

- `PDV_PAGAMENTOS_CHAVE` — base64 de 32 bytes. Gerar com `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"` e guardar só no ambiente do serviço `pdv-api`. Trocar a chave torna as credenciais gravadas ilegíveis (o dono precisa conectar de novo).
- `PDV_MP_PAYER_EMAIL` — e-mail do pagador nas orders.
- `PDV_MP_CLIENT_ID`, `PDV_MP_CLIENT_SECRET`, `PDV_MP_REDIRECT_URI` — aplicação da plataforma (OAuth). Vão juntas; nenhuma = OAuth desligado (503 `oauth_indisponivel`), só parte delas ou formato inválido impede a partida. A redirect URI precisa ser https, sem query.
- `PDV_MP_WEBHOOK_SECRET` — assinatura secreta do webhook da aplicação da plataforma.
- `PDV_MP_OAUTH_PKCE` — `true` (padrão) ou `false`, igual à opção do painel.
- `PDV_MP_OAUTH_TEST_TOKEN` — `true` solicita credenciais de teste. No deploy hospedado, exige o sandbox e o callback exato da API de homologação. A troca e a renovação exigem a identificação do vendedor e recusam `live_mode=true`.
- `PDV_MP_OAUTH_TEST_SELLER_ID` — ID numérico da conta vendedora fictícia identificada no painel Teste. Quando configurado, restringe o OAuth de teste a esse vendedor. A troca e a renovação aceitam a ausência de `live_mode` somente para essa conta. Sem essa variável, o OAuth de teste exige `live_mode=false`.
- `PDV_MP_OAUTH_ORDERS_TEST_SELLER=true` — solicita o formato `APP_USR` que a Orders API orienta para contas fictícias quando retorna `invalid_credentials`. Exige sandbox, callback de homologação e o ID do vendedor fictício identificado no painel. A troca e a renovação conferem o mesmo vendedor em `/users/me` antes de gravar a credencial. O sandbox mantém o pagador fictício. [Referência de criação de order](https://www.mercadopago.com.br/developers/pt/reference/online-payments/checkout-api/create-order/post).
- `PDV_MP_OAUTH_ORDERS_TEST_BUYER_EMAIL` — e-mail da conta compradora fictícia brasileira, distinta do vendedor e conferida no painel. O modo OAuth Orders de teste exige essa opção para Pix. O ensaio com a credencial direta continua usando `test_payer@example.com`. [Contas de teste](https://www.mercadopago.com.br/developers/pt/docs/your-integrations/test/accounts).
- `MP_TESTE_ACCESS_TOKEN`, `PDV_HOMOLOG_PORTA` — só para o script de homologação, na máquina de quem roda.

### Sandbox na API de homologação

No painel **Integrações** do Mercado Pago, selecione o ambiente **Teste** da aplicação de Checkout Transparente antes de obter o Access Token. O prefixo do token pode coincidir com o de produção. [Credenciais do Mercado Pago](https://www.mercadopago.com.br/developers/pt/docs/checkout-api-orders/resources/credentials)

O serviço `pdv-api-homologacao` recebe `PDV_PAGAMENTOS_CHAVE` (base64 de 32 bytes), `PDV_API_PUBLIC_URL` (a URL HTTPS de homologação) e `PDV_MP_SANDBOX_TOKEN_SHA256` (a impressão SHA256 do Access Token de teste). A API guarda o token da conexão avançada cifrado e confere a impressão configurada em cada chamada. O candidato `c9549a8` também permite OAuth nesse ambiente quando as chaves da aplicação e `PDV_MP_OAUTH_TEST_TOKEN=true` forem configurados. A conta de teste que autorizou a conexão fornece a credencial para as chamadas OAuth. As operações do InfinitePay ficam desativadas no sandbox.

A cobrança usa o e-mail de exemplo e o nome `APRO` documentados para a Orders API. O teste deve observar `aguardando` com QR e depois `paga` pela consulta ao provedor. Só após a confirmação, enviar a venda ao `/sync/push` e conferi-la pelo `/sync/pull` com o mesmo pagamento e valor. [Fluxo Pix de teste do Mercado Pago](https://www.mercadopago.com.br/developers/pt/docs/checkout-api-orders/integration-test/pix)

O modo `--remoto` de `scripts/homologar-mercadopago-pix.mts` usa somente a origem HTTPS de homologação. Ele recebe pelo ambiente do processo o Access Token de teste e uma prova de cadastro da loja descartável, sem gravar esses dados na evidência. O roteiro usa R$ 50,00 de teste por padrão para seguir o exemplo oficial, verifica o QR, repete a criação com o mesmo identificador e confere nos endpoints de sync e cobrança uma única venda e seu vínculo.

### Débito e crédito no Mercado Pago Point

O servidor usa a conexão Mercado Pago de cada loja para consultar seus terminais em modo PDV. A criação da order exige terminal e meio (débito ou crédito), registra a conta recebedora conectada e preserva o pedido e a chave de idempotência em novas tentativas. Os dados do cartão são processados no Point. A consulta do servidor deve confirmar a order, a referência, o valor pago, o tipo de cartão e o terminal antes de o sync aceitar o pagamento. Um pedido de cancelamento recebido pelo terminal continua pendente até o provedor confirmar o resultado. [Processamento no Point](https://www.mercadopago.com.br/developers/pt/docs/mp-point/payment-processing)

O servidor libera as novas cobranças Point somente com a configuração de sandbox. Para validar externamente, usar a conta de teste e o terminal virtual oficial ou um terminal associado às credenciais de teste. Os testes locais não comprovam autorização do provedor nem operação em terminal físico. [Roteiro do terminal virtual](https://www.mercadopago.com.br/developers/pt/docs/mp-point/integration-test)

## Passo a passo do lojista no modo token (avançado)

1. No painel do Mercado Pago, em **Suas integrações**, abrir a aplicação (Checkout API) e copiar o **Access Token** (de teste ou de produção).
2. No PDV (tela a construir depois do pacote de design), o dono cola o token. A API devolve o `webhookPath`.
3. Em **Configurar notificações / Webhooks**, escolher o modo (Teste ou Produção), colar `https://<endereço da API>` + `webhookPath`, marcar o evento **Order (Mercado Pago)** e salvar.
4. Revelar a **assinatura secreta** gerada e colá-la no PDV (`segredoWebhook`). Sem ela os avisos são recusados e a confirmação depende só da consulta do app e da conciliação.
5. Opcional: usar **Simular notificação** com o id de uma order real; uma order desconhecida recebe 200 sem efeito.
6. A conta precisa ter chave Pix cadastrada para receber Pix.

## Simulado e pendente

- **Simulado (testes automatizados, sem rede):** OAuth (URL e PKCE, `state` de uso único/vencido/ausente/desconhecido/substituído, `error=`, troca recusada, dono rebaixado, isolamento de loja, PKCE desligado, tokens cifrados, página sem segredos, troca de conexão token→OAuth com pendência, renovação pelo job com refresh girado, 401 → renovação e nova tentativa, `invalid_grant` → reautorização e retomada, renovações simultâneas, desconexão durante a renovação, 403 sem renovação, 401 logo após renovar, 401 na criação com a mesma chave, falha passageira mantendo o token, refresh sem resposta, recuo do job, limpeza de `state`, `state` de outra loja, log sem `code`/`state`, webhook da plataforma com o token da loja certa, segredo errado, `mp-connect`), reconexão sem cobrança órfã, recuo e parada da conciliação, limite por loja, 429 por loja, evento único para falhas repetidas, alerta preservado em corrida, rajada de avisos, conexões simultâneas, corrida entre webhook/consulta/conciliação/cancelamento, criação idempotente, falha 5xx e timeout com a order criada, isolamento entre lojas, conexão só do dono, credencial cifrada, webhook válido/inválido/ausente/sem segredo, avisos duplicados e fora de ordem, valor a mais e a menos, pagamento tardio após expiração e após cancelamento, cancelar order já paga, conciliação sem webhook e com 429, limite de 3 s na consulta, sync aceito e recusado, Pix manual inalterado, HMAC.
- **Validado externamente em homologação:** fluxo com `MP_TESTE_ACCESS_TOKEN` e API hospedada, no modo `--remoto`. Evidência em `builds/n2-mercadopago-pix-homologacao.json`. [CP 208](checkpoints-roadmap.md#cp-208-pix-sandbox-ponta-a-ponta-homologacao-27112026)
- **Pendente de validação externa:**
  - repetir com `PDV_MP_CLIENT_ID`/`SECRET`/`REDIRECT_URI`, vendedor de teste e callback HTTPS registrado para o OAuth;
  - se `APRO` aprova sozinho com o token OAuth de um vendedor de teste (o script relata `tempo_esgotado` como resultado próprio);
  - se as orders criadas com o token OAuth de cada vendedor geram aviso na URL da aplicação da plataforma (a documentação sugere uma URL para vários vendedores); a conciliação cobre a falta do aviso;
  - formato do aviso `mp-connect` (não documentado) e quando o access token antigo deixa de valer após a renovação;
  - nomes exatos dos parâmetros de erro no retorno do OAuth (tratados como falha genérica);
  - se `GET /v1/orders/{id}` aceita a credencial de teste (uma nota da documentação cita `401 invalid_credentials`; o script relata esse caso como `credencial_de_teste_recusada`);
  - tempo da aprovação automática com `APRO`;
  - se `GET /users/me` responde para tokens de aplicações Orders (só a recusa 401/403 bloqueia a conexão);
  - se `total_paid_amount` sempre vem preenchido no Pix pago (sem ele a cobrança fica `aguardando` e registra `valor_pago_ausente`);
  - se o reenvio da mesma `X-Idempotency-Key` com o mesmo corpo devolve a mesma order (a documentação só cita o 409 para corpo diferente);
  - assinatura de um aviso real e do "Simular notificação" (sem vetor oficial na documentação; o teste usa HMAC calculado de forma independente);
  - Pix de produção com valor real: só com autorização do usuário.
  - Corrida real de duas primeiras conexões: o PGlite serializa as transações, então o teste local não reproduz a violação do índice; o caminho é coberto pelo classificador do erro 23505 e roda de verdade só no PostgreSQL do CI.
- **Fora deste lote:** telas (QR e conexão), estorno por API, Point, InfinitePay, alertas por e-mail.

## Documentação consultada (18/11/2026)

- Pix pela Orders API: https://www.mercadopago.com.br/developers/pt/docs/checkout-api-orders/payment-integration/pix
- Criar order: https://www.mercadopago.com.br/developers/pt/reference/online-payments/checkout-api/create-order/post
- Obter order: https://www.mercadopago.com.br/developers/pt/reference/online-payments/checkout-api/get-order/get
- Cancelar order: https://www.mercadopago.com.br/developers/pt/reference/online-payments/checkout-api/cancel-order/post
- Status da order: https://www.mercadopago.com.br/developers/pt/docs/checkout-api-orders/payment-management/status/order-status
- Notificações (webhook, HMAC, manifesto): https://www.mercadopago.com.br/developers/pt/docs/checkout-api-orders/notifications e https://www.mercadopago.com.mx/developers/pt/docs/checkout-api-orders/notifications.md
- Teste do Pix (`APRO`): https://www.mercadopago.com.br/developers/pt/docs/checkout-api-orders/integration-test/pix
- OAuth (autorização, PKCE, troca e renovação; detalhes conferidos pelo pesquisador da sessão): https://www.mercadopago.com.br/developers/pt/docs/security/oauth/creation e https://www.mercadopago.com.br/developers/pt/docs/security/oauth
