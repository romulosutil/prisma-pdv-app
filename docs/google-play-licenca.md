# Google Play: mapeamento de assinatura e licença (P0-05-A)

Especificação da tarefa P0-05-A de [plano-implementacao-producao.md](plano-implementacao-producao.md): como plano, produto e período da Google Play viram a assinatura e a licença internas, e como teste grátis, upgrade, downgrade, cancelamento, carência e política comercial funcionam no canal real. A oferta atual é a assinatura única Pro com cupom ([assinatura-unica-e-cupons.md](assinatura-unica-e-cupons.md)); a configuração dos planos base no Console está em [play-console-cupons.md](play-console-cupons.md). O documento [produto-planos-e-cobranca.md](produto-planos-e-cobranca.md) é histórico. O mapeamento das seções 1 a 3 está implementado em `packages/shared/src/googlePlay.ts` (`resolverProdutoPlay`, `aplicarCompraPlay`) e é usado pela confirmação de compra e pela RTDN em `apps/api/src/servicos/assinaturaPlay.ts` (CP 541). Compra no Android, homologação, RTDN autenticado e separação do job de cobranças continuam nas tarefas P0-05-B a F.

## 1. Catálogo

| Item na Play | Valor | Equivale a (interno) |
| --- | --- | --- |
| Produto (assinatura) | `prisma_pro_mensal` | plano `pro` |
| Plano base `mensal` | R$ 49,90/mês, preço cheio | `pro`, sem cupom |
| Plano base `mensal-vitalicio50` | R$ 24,95/mês | `pro`, cupom `VITALICIO50` (50%, vitalício) |
| Período de cobrança | mensal (P1M) nos dois planos base | ciclo de 1 mês |
| Oferta `teste-gratis-7d` | 7 dias grátis, aquisição de novo cliente, em cada plano base | `em_teste` |
| Free | não é produto da Play | ativado pela API, sem compra |

Fonte no código: `packages/shared/src/googlePlay.ts` (`PLAY_PRODUTO_PRO`, `PLAY_BASE_PLAN_PADRAO`, `PLANOS_BASE_PLAY`, `resolverProdutoPlay`, `aplicarCompraPlay`).

Regras de validação (antes de confirmar/acknowledge a compra):

| Situação | Resposta da API | Efeito |
| --- | --- | --- |
| Produto diferente de `prisma_pro_mensal` | 409 `produto_play_desconhecido` | Não confirma; a Play estorna em 3 dias |
| Plano base fora do catálogo | 409 `plano_base_play_desconhecido` | Idem |
| `basePlanId` ausente na resposta do Google | tratado como `mensal` | Preço cheio |
| `planoId` enviado pelo app diverge do mapeado | 409 `plano_play_divergente` | Não confirma |
| Plano base de cupom sem o cupom correspondente | 409 `cupom_play_divergente` (já existe) | Não confirma; estorno em 3 dias |

O que vale é o que a Play informa, nunca o que o app declara.

## 2. Período

| Campo interno | Origem |
| --- | --- |
| `periodoAtualFim` | `expiryTime` do Google |
| `periodoAtualInicio` | `max(startTime, expiryTime - 1 mês)`, ou seja, o início do ciclo vigente |
| `testeTerminaEm` (no teste grátis) | `expiryTime` |

Assim o início não fica preso à primeira compra depois de várias renovações.

## 2a. Vínculo da compra à conta (P0-05-C, CP 545)

O app envia o `contaId` à Play na compra (`setObfuscatedAccountId`); a Play o devolve em `externalAccountIdentifiers.obfuscatedExternalAccountId`. Estado, produto e período sempre vêm da Android Publisher API; o cliente só informa o token.

| Situação | Resultado |
| --- | --- |
| Identificador da compra igual à conta da sessão | Confirma normalmente |
| Identificador de outra conta | 409 `compra_de_outra_conta`, sem acknowledge |
| Identificador ausente (compra antiga ou sem conta no app) | Vale só a unicidade do token |
| Token já vinculado a outra conta | 409 `token_em_outra_conta` |
| `linkedPurchaseToken` (renovação/retomada) pertence a outra conta | 409 `token_em_outra_conta` |
| RTDN de token sem vínculo, com identificador de conta existente | Vincula pelo mesmo caminho da confirmação (evento `play_vinculada_por_rtdn`), inclusive acknowledge; recusas de negócio respondem 200 com o motivo; Play indisponível responde 502 para reentrega |

Limite: compra do plano base de cupom nunca é vinculada pela RTDN, porque o código do cupom só chega pelo app.

## 3. Estados da Play, status interno e acesso

A API sempre reconsulta o estado oficial (subscriptionsv2) ao receber uma notificação; o tipo da notificação (RTDN) é só informativo. "Acesso offline" usa `temAcesso` e `validaAteDe` de `packages/shared/src/licenca.ts`; `OFFLINE_MAX_DIAS = 7` continua valendo.

| `subscriptionState` | Status interno | RTDN típico | Acesso e licença |
| --- | --- | --- | --- |
| PENDING | inalterado | SUBSCRIPTION_PURCHASED (4), sem confirmação | Não libera. A confirmação responde 409 `compra_pendente`. |
| ACTIVE com fase de teste grátis | `em_teste` | PURCHASED (4), RESTARTED (7) | Acesso. `validaAte` = fim do período + 7 dias. |
| ACTIVE | `ativa` | PURCHASED (4), RENEWED (2), RECOVERED (1), RESTARTED (7) | Acesso. `validaAte` = fim do período + 7 dias. |
| IN_GRACE_PERIOD | `inadimplente` | IN_GRACE_PERIOD (6) | Acesso mantido até 7 dias após `inadimplenteDesde`; `validaAte` = `inadimplenteDesde` + 7 dias; depois `avaliar` suspende. Sem retentativa interna: quem tenta cobrar de novo é o Google. |
| ON_HOLD (suspensão de conta) | `suspensa` | ON_HOLD (5) | `temAcesso` falso, `validaAte` = agora. Sem novas vendas; vê, exporta e regulariza na Play. |
| PAUSED | `suspensa` | PAUSED (10) | Igual a ON_HOLD. |
| CANCELED | `cancelada`, `acessoAte` = `expiryTime` | CANCELED (3) | Acesso até o fim do período pago ou do teste; `validaAte` = `acessoAte`. |
| EXPIRED (fim após cancelamento, revogação ou reembolso) | `cancelada`, `acessoAte` = `min(expiryTime, agora)` | EXPIRED (13), REVOKED (12) | Sem acesso. O app oferece reassinar ou ativar o Free. |

Observações:

- EXPIRED antes ia para `suspensa`, o que confundia fim de assinatura com dívida. Agora é `cancelada` sem acesso.
- Voltar de CANCELED para ACTIVE (RESTARTED, 7) ou de ON_HOLD/IN_GRACE para ACTIVE (RECOVERED, 1) limpa `canceladaEm`, `inadimplenteDesde` e `acessoAte`.
- Reembolso ou revogação (Console ou Google) gera REVOKED (12), depois EXPIRED (13): sem acesso imediato.
- Notificações repetidas ou fora de ordem não mudam o resultado, porque o estado é sempre relido no Google (P0-05-D).

## 4. Teste grátis

- A elegibilidade na Play é decidida pelo Google: uma vez por conta Google e por produto, na oferta "novo cliente".
- A regra interna "um teste por CPF/CNPJ e fingerprint de cartão" vale só no canal de cartão. No canal Play não há como aplicá-la sem recusar uma compra já feita.
- Consequência: uma mesma pessoa pode obter outro teste usando outra conta Google. **Aceito pelo usuário em 08/12/2026 (CP 542):** no canal Play vale só a elegibilidade do Google.

## 5. Upgrade e downgrade

| Caminho | Como funciona na Play |
| --- | --- |
| Free para Pro | Nova compra na Play. |
| Pro para Free | Cancelar na central de assinaturas da Play. O acesso Pro segue até `acessoAte`; depois a conta escolhe o Free. |
| `mensal` para `mensal-vitalicio50` (ou o inverso) | Não suportado. O cupom só vale na contratação. |
| Planos legados (essencial, negócio) | Não são vendidos pela Play. |

A prorata interna (`calcularProrata`, `trocarPlano`) não se aplica ao canal Play.

## 6. Cancelamento e reembolso

- O cancelamento é feito na Play; o app leva o usuário à central de assinaturas.
- Reembolso ou revogação pelo Console ou pelo Google: REVOKED, depois EXPIRED, sem acesso imediato.
- O direito de arrependimento de 7 dias (CDC) é atendido pelo reembolso na Play. **Ponto para revisão jurídica.**

## 7. Carência e suspensão de conta no Play Console

| Configuração | Valor | Motivo |
| --- | --- | --- |
| Período de carência | **7 dias** | Igual a `CARENCIA_INADIMPLENCIA_DIAS` |
| Suspensão de conta (account hold) | padrão do Google | Vira `suspensa` |
| Pausa da assinatura | desativar, ou aceitar que PAUSED = `suspensa` | Evita estado sem regra comercial |

Configuração **não verificada**: conferir no Console, pelo titular da conta.

## 8. Licença offline

Inalterada. `OFFLINE_MAX_DIAS = 7`. A licença emitida segue as regras de `licenca.ts` para o status mapeado (coluna "Acesso" da seção 3). Vencida a janela, o app exige conexão antes de abrir nova venda, sem interromper venda já iniciada nem apagar dados.

## 9. Cobrança própria e assinatura Play (conferido no código)

Hoje o job de cobranças (`processarCobrancas`, em `apps/api/src/servicos/cobranca.ts`) seleciona toda assinatura `em_teste`, `ativa` ou `inadimplente`, sem distinguir o canal. Para uma assinatura Play:

- `confirmarCompraGooglePlay` grava `clienteRef = "play:<hash>"`. Ou seja, **não é "sem cartão"**: a trava `Assinatura com cobrança devida e sem cartão` não dispara.
- Se `cobrancaDevida` indicar valor devido (Play `ativa` com `periodoAtualFim` já passado, ou `em_teste` com `testeTerminaEm` já passado, antes de a notificação chegar), o job chama `billing.cobrar`. No `MockBillingProvider` o `clienteRef` `play:...` não é token válido e a cobrança é **recusada** (`token_invalido`).
- O job então grava uma fatura `recusada` e aplica `registrarCobrancaRecusada`: a assinatura vira `inadimplente` indevidamente, embora a Play tenha renovado ou esteja em dia.
- Em `IN_GRACE_PERIOD`, o mapeamento antigo definia `proximaTentativaEm` = agora + 1 dia, e o job tentava uma "retentativa" própria. Corrigido no CP 541: `aplicarCompraPlay` deixa `proximaTentativaEm` nulo em todos os estados.
- `inadimplenteDesde` registra quando a API soube da carência (confirmação ou RTDN), não o início exato da carência na Play. Com carência de 7 dias no Console, a suspensão local (`avaliar`) pode ocorrer um pouco depois da Play; a próxima RTDN (ON_HOLD) acerta o estado.
- Limite do risco: o job só é agendado quando `BILLING_PROVIDER=mock` (`iniciarApi.ts`), e produção recusa `mock` (`configuracao.ts`). Com `google_play` o job não roda hoje. O risco aparece em ambiente de homologação/dev com `mock`, e voltaria se um gateway próprio (Asaas) for habilitado junto com a Play.

**Corrigido no P0-05-E (CP 543).** A assinatura é da Play quando `assinaturas.cliente_ref` começa com `play:` (`ehClienteRefPlay`), o que vale por assinatura, mesmo com gateway mock:

| Ponto | Comportamento |
| --- | --- |
| Job de cobranças | Aplica `avaliar` (suspensão pela carência) e pula a assinatura: sem lembrete "cobraremos", sem fatura, sem chamada ao gateway. Conta em `gerenciadasPelaPlay`. |
| `trocar-plano`, `cartao`, `cancelar`, `reativar` | 409 `gerenciado_pela_google_play`. Cancelar e trocar são feitos na Play. |
| `POST /assinatura` (cartão) | Bloqueado durante o acesso Play; permitido depois que a assinatura Play terminou (`cancelada` sem acesso), reaproveitando a linha da conta. |
| `POST /assinatura/gratuito` | 409 enquanto a Play estiver em teste, ativa, em carência ou suspensa (a Play continuaria cobrando). Depois, ativa o Free e limpa o vínculo `play:`. |
| RTDN | Só altera a assinatura se o token for o vigente da conta; de token substituído (nova compra, cartão ou Free) atualiza apenas `assinaturas_play` e registra `play_rtdn_ignorada`. |
| Confirmar/restaurar compra Play | 409 `assinatura_cartao_ativa` se houver assinatura por cartão em teste, ativa, em carência ou suspensa: sem acknowledge, a Play estorna e não há cobrança dupla. |

**Reconciliação ativa (P0-05-D, CP 544).** O token de compra é guardado cifrado (`assinaturas_play.purchase_token_cifrado`, AES-256-GCM com `PDV_PAGAMENTOS_CHAVE`; AAD = conta + linha + `purchase_token`). A cada hora, com `BILLING_PROVIDER=google_play`, credencial da Play e a chave configuradas, a API reconsulta na Play as linhas do token vigente (não Free) que estejam com período vencido, em carência, suspensas, pausadas, pendentes ou sem acknowledge, no máximo uma vez a cada 6 horas por linha e 50 por passada. A RTDN e a reconciliação usam o mesmo núcleo (`sincronizarCompraPlay`). Token recusado pela Play (404/410) sai do lote de vez. Uma conta Free nunca é alterada por um token Play, mesmo com vínculo `play:` antigo.

Limites conhecidos: sem `PDV_PAGAMENTOS_CHAVE` o token não é guardado e não há reconciliação; compras anteriores ao CP 544 só passam a ter o token na próxima confirmação ou RTDN; uma revogação com RTDN perdida e período ainda vigente só é percebida quando o período vence; trocar a chave impede decifrar os tokens já guardados.

## 10. Textos no canal Play (P0-05-F, CP 549)

Regra: no canal `google_play` os textos dizem quem faz cada coisa. O app não cobra, não tenta de novo, não troca plano e não cancela; a Google Play faz tudo isso. O canal vem de `apps/mobile/src/servicos/canalCobranca.ts`. Os textos do canal de cartão (demonstração) não mudam.

| Assunto | Texto no canal Play | Onde |
| --- | --- | --- |
| Preço e período | Preço e teste grátis da oferta da Play (`formattedPrice`, fase gratuita), "com renovação automática". Sem oferta carregada, só como "valor de referência", e o valor final aparece na Play Store antes da compra | Planos, Ajustes › Assinatura, cupom |
| Quem cobra | "A assinatura Pro é cobrada e renovada pela Google Play"; renovação e fim do teste atribuídos à Google Play, sem "cobraremos" | Planos, Ajustes › Assinatura, aviso do Início |
| Carência | "A Google Play está tentando cobrar de novo", com a data-limite de 7 dias | Ajustes › Assinatura, aviso do Início |
| Cancelamento | Na Google Play; o Pro continua até o fim do período pago; reativar também pela Play | Ajustes › Assinatura, aviso do Início, políticas |
| Reembolso | Pedido pela Google Play; compra não confirmada é estornada pela Play em até 3 dias. Sem prazo de arrependimento até a revisão jurídica | Ajustes › Assinatura, políticas, erro de confirmação |
| Teste grátis | Elegibilidade decidida pela Google Play | Políticas |
| Compra não confirmada | Orienta Ajustes › Suporte e privacidade com o ID do pedido (GPA…) do recibo | Erro de confirmação |
| Oferta | Só Free e Pro; nenhum texto cita planos legados | Folha de upgrade |

Atendimento para compra não refletida no acesso: [atendimento-compra-play.md](atendimento-compra-play.md). Homologação dos textos e do ciclo com contas de teste: matriz P05F de [roteiro-piloto-android.md](roteiro-piloto-android.md).

## Pendências

| Pendência | Responsável | Observação |
| --- | --- | --- |
| Revisar juridicamente o direito de arrependimento de 7 dias via reembolso na Play (seção 6) | Usuário / jurídico | |
| Conferir no Console: carência de 7 dias, account hold padrão, pausa desativada (seção 7) | Titular da conta Play | Não verificado |
| P0-05-B: homologar compra e restauração no Android | Homologação | Implementado localmente no CP 548; falta a matriz P05B-01 a 09 |
| P0-05-C: homologar o vínculo exclusivo com a Play real | Homologação | Concluído localmente no CP 545 (seção 2a) |
| P0-05-D: homologar RTDN e reconciliação com a Play real | Homologação | Concluído localmente no CP 544 (webhook autenticado por token, idempotência, ordem, reconciliação); exige `PDV_PAGAMENTOS_CHAVE` em produção |
| P0-05-F: textos, testes com contas de teste da Play e fluxo de atendimento para compra não refletida no acesso | Homologação | Textos (seção 10) e atendimento ([atendimento-compra-play.md](atendimento-compra-play.md)) feitos localmente no CP 549; falta a matriz P05F-01 a 10 com contas de teste de licença |
