# Pesquisa de conectores de pagamento do lojista (02/12/2026)

Complementa [pesquisa-pagamentos.md](pesquisa-pagamentos.md) (17/11/2026), que cobriu Mercado Pago, InfinitePay e Stone. Fontes oficiais lidas em 02/12/2026; itens marcados **NÃO VERIFICADO** não foram lidos em página oficial e precisam de confirmação no sandbox antes da homologação. Nenhuma chamada real foi feita.

Princípio do produto (decisão de 18/11/2026): o lojista conecta a própria conta; o dinheiro cai na conta dele e o PDV não recebe nem intermedeia valores. Payload de webhook nunca é confiável sozinho: o servidor sempre consulta a cobrança no provedor antes de confirmar.

## Panorama de mercado

| Provedor | Autenticação para app de terceiro | Pix dinâmico | Aviso ao servidor | Estorno por API | Sandbox | Decisão |
|---|---|---|---|---|---|---|
| Mercado Pago | OAuth (Conectar) ou token | Orders API | HMAC | `/v1/orders/{id}/refund` | Sim | Já integrado; estorno nesta rodada |
| Asaas | Chave de API do lojista (`access_token`) | `POST /v3/payments` + `pixQrCode` | Token no header | `POST /v3/payments/{id}/refund` | Sim | **Conector nesta rodada** |
| PicPay | client_id/secret (client_credentials) | `POST /charge/pix` | Token no `Authorization` | `POST /charge/{id}/refund` | Staging | **Conector nesta rodada** |
| PagBank | Token Bearer (ou Connect OAuth) | `POST /orders` com `qr_codes` | SHA-256 `token-corpo` | `POST /charges/{id}/cancel` | Sim | **Conector nesta rodada** |
| Efí | client_id/secret + certificado .p12 (mTLS) | API Pix BCB `/v2/cob` | Webhook mTLS | `/v2/pix/{e2eid}/devolucao/{id}` | Sim | Backlog: exige upload de certificado |
| Cielo | client_id/secret + mTLS | API Pix BCB `/cob` | mTLS | `/pix/{e2eid}/devolucao/{id}` | Por solicitação | Backlog; LIO tem deeplink `lio://payment` |
| Getnet | client_id/secret + seller_id | QR dinâmico | Configurado pelo gerente de conta | Não encontrado | Sim | Backlog: webhook não é autosserviço |
| SumUp | Chave ou OAuth | APM `pix` / `qr_code_pix` sob consulta | Sem webhook documentado | Não capturado | Sim | Backlog: Pix depende de liberação |
| Stone | Partner Hub (programa de parceiros) | Não confirmado | Connect (pedido→POS) | Não documentado | Não | Manual identificado até aprovação no programa de parceiros |

## Asaas

- Base: prod `https://api.asaas.com/v3`, sandbox `https://api-sandbox.asaas.com/v3`. Header `access_token: <chave>`; `User-Agent` identificando o app é obrigatório para contas raiz criadas após 13/06/2024. https://docs.asaas.com/docs/authentication-2.md
- Cliente obrigatório: `POST /v3/customers` `{name, cpfCnpj}`. Padrão: um cliente genérico por loja, id `cus_...` reaproveitado. Aceitação de CPF genérico: **NÃO VERIFICADO** (usar o CNPJ/CPF do próprio lojista como cliente de balcão). https://docs.asaas.com/reference/create-new-customer.md
- Criar: `POST /v3/payments` `{customer, billingType:"PIX", value (reais), dueDate:"YYYY-MM-DD", externalReference}`. https://docs.asaas.com/reference/create-new-payment.md
- QR: `GET /v3/payments/{id}/pixQrCode` sem corpo → `{encodedImage, payload, expirationDate}`. O QR vale até 12 meses após `dueDate`: o PDV aplica o prazo da cobrança localmente e apaga a cobrança ao expirar. https://docs.asaas.com/reference/get-qr-code-for-pix-payments.md
- Consulta: `GET /v3/payments/{id}`. Mapeamento: `PENDING`→pendente; `RECEIVED`/`CONFIRMED`→paga; `OVERDUE`→expirada; `REFUNDED`→estornada; `REFUND_REQUESTED`/`REFUND_IN_PROGRESS`→paga com estorno em andamento; `deleted:true`→cancelada; `CHARGEBACK_*`→alerta.
- Cancelar não paga: `DELETE /v3/payments/{id}` → `{deleted:true}`. https://docs.asaas.com/reference/delete-payment.md
- Estorno: `POST /v3/payments/{id}/refund` `{value?, description?}` (sem `value` = total; parciais permitidos). https://docs.asaas.com/reference/refund-payment.md
- Webhook: `POST /v3/webhooks` `{name, url, email, enabled, interrupted:false, events[], sendType, authToken (32–255)}`; o Asaas envia o header `asaas-access-token` igual ao `authToken`. Limite de 10 webhooks por conta. Formato do evento `{id, event, payment:{...}}`: **NÃO VERIFICADO**. https://docs.asaas.com/reference/create-new-webhook.md
- Validar chave: `GET /v3/myAccount/commercialInfo/` (401 `invalid_access_token` se inválida). https://docs.asaas.com/reference/retrieve-business-data.md
- Limites: 25.000 req/12 h e 50 GET simultâneos; 429 sem retry imediato.

## PicPay (API Pix v1.5.0)

- Token: `POST https://ecommerce-api.svcp.picpay.com/oauth2/token` `{grant_type:"client_credentials", client_id, client_secret}`; válido por 5 min (cachear). Staging `https://ecommerce-api.svcp.ppay.me`. Prefixo de caminho e sandbox: **NÃO VERIFICADO**. https://developers-business.picpay.com/pix/en/docs/authentication
- Criar: `POST /charge/pix` `{paymentSource:"GATEWAY", merchantChargeId (6–36, [A-Za-z0-9-]), customer{name,email,documentType,document}, transactions:[{paymentType:"PIX", amount (centavos)}], pix:{expiration (s)}}` → `transactions[].pix{qrCode, qrCodeBase64}`. Cliente obrigatório: usar os dados do lojista como cliente de balcão. https://developers-business.picpay.com/pix/en/docs/api/charge-pix
- Consulta: `GET /charge/{merchantChargeId}`. `PRE_AUTHORIZED`/`PENDING`→pendente; `PAID`→paga; transação `EXPIRED`→expirada; `CANCELED`→cancelada; `REFUNDED`/`PARTIALLY_REFUNDED`→estornada; `DENIED`/`ERROR`→falha. https://developers-business.picpay.com/pix/en/docs/api/find-charge
- Cancelar/estornar: `POST /charge/{merchantChargeId}/refund` `{amount}`. Não paga → cancela e expira o QR; paga → estorno total/parcial; após falha, aguardar 3 min. https://developers-business.picpay.com/pix/en/docs/api/charge-refund/
- Webhook: URL cadastrada no Painel do Lojista; o token exibido uma vez vem no header `Authorization`. Payload `{type:"PAYMENT", data:{status, merchantChargeId, ...}}`. https://developers-business.picpay.com/pix/en/docs/webhook
- Validar credencial: obter token.

## PagBank (Orders API)

- Base: sandbox `https://sandbox.api.pagseguro.com`, prod `https://api.pagseguro.com`. `Authorization: Bearer <token>`. Obtenção do token pelo lojista (iBanking): **NÃO VERIFICADO**. https://developer.pagbank.com.br/reference/consultar-pedido
- Criar: `POST /orders` `{reference_id, customer?, items?, qr_codes:[{amount:{value}, expiration_date}], notification_urls:[...]}` → `qr_codes[]{id, text, links[QRCODE.PNG, QRCODE.BASE64]}`. Obrigatoriedade de `customer`/`items`: **NÃO VERIFICADO**. https://developer.pagbank.com.br/reference/criar-pedido-pedido-com-qr-code
- Consulta: `GET /orders/{id}`; sem `charges` → pendente (expira por `expiration_date`); `PAID`→paga; `CANCELED`→estornada (total); `DECLINED`→falha. Enum Pix completo: **NÃO VERIFICADO**.
- Estorno: `POST /charges/{charge_id}/cancel` `{amount:{value}}`; parcial mantém `PAID` com `amount.summary.refunded`. Suporte a Pix: **NÃO VERIFICADO**. QR não pago não tem cancelamento: expira. https://developer.pagbank.com.br/reference/cancelar-pagamento
- Webhook: `notification_urls`; header `x-authenticity-token` = SHA-256 hex de `"{token}-{corpoBruto}"`. Relatos de ausência do header no sandbox: re-consultar o pedido sempre. https://developer.pagbank.com.br/reference/confirmar-autenticidade-da-notificacao
- Validar token: `GET /orders/ORDE_00000000-0000-0000-0000-000000000000` (404 = válido, 401 = inválido) — **NÃO VERIFICADO**.

## Stone

Stone Connect (pedido na nuvem → maquininha) exige o programa de parceiros, homologação e chaves do Partner Hub; não há sandbox público nem API de estorno documentada, e a API Pix do Stone OpenBank é de conta bancária, por convite. Sem a aprovação no programa, Stone permanece com confirmação manual identificada (maquininha + NSU). Próximo passo depende do usuário: cadastro em https://connect-stone.stone.com.br e no programa de parceiros.
