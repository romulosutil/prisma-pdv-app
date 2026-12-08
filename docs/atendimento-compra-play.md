# Atendimento: compra pela Google Play não refletida no acesso (P0-05-F)

Roteiro para quem atende o cliente que diz ter pago o Pro pela Google Play e não tem o plano liberado no app, e para os casos próximos (pendente, conta errada, cupom, reembolso, cancelamento). Regras de mapeamento em [google-play-licenca.md](google-play-licenca.md). Responsável, acesso ao banco e registro do atendimento seguem [operacao-backup-suporte.md](operacao-backup-suporte.md).

**Princípio:** o atendente nunca libera o Pro manualmente nem altera `assinaturas`/`assinaturas_play` no banco. Acesso pago só vem do estado oficial da Play, lido pela API (P0-05-C). O que o atendimento faz: orientar o autoatendimento, conferir o pedido no Console e o vínculo no banco, e, quando a compra não tem como ser vinculada, resolver pela Play (estorno ou reembolso) para o cliente comprar de novo na conta certa.

## 1. O que pedir ao cliente

| Dado | Onde o cliente encontra | Para quê |
| --- | --- | --- |
| E-mail da conta Prisma | Ajustes › Conta, abaixo de "Usuários neste aparelho". Se o cliente abriu protocolo em Ajustes › Suporte e privacidade, o protocolo já traz a conta da sessão | Localizar `contas` e `assinaturas` |
| ID do pedido da Play (`GPA.xxxx-xxxx-xxxx-xxxxx`) | E-mail de recibo do Google ou Play Store › Pagamentos e assinaturas › Orçamento e histórico. O app não exibe esse ID | Localizar o pedido no Console e em `assinaturas_play.order_id` |
| Data aproximada e valor cobrado | Mesmo recibo | Distinguir R$ 49,90 (`mensal`) de R$ 24,95 (`mensal-vitalicio50`) |
| Se usou cupom e qual | Cliente | Casos de cupom (seção 4, caso D) |
| Se entrou em outra conta Prisma no mesmo aparelho | Cliente | Casos de conta errada (caso C) |

Canais de entrada: formulário em Ajustes › Suporte e privacidade (protocolo vinculado à conta; o resumo técnico opcional traz versão do app e estado da sincronização, sem dados da compra) e o e-mail contato@prumo.services. A mensagem do app para compra não confirmada orienta o cliente a informar o ID do pedido.

Não pedir: dados do cartão, senha da conta Google, print com token, código de acesso. Não copiar o ID do pedido nem o e-mail para logs ou para o repositório; só para o registro restrito de atendimento.

## 2. Autoatendimento (orientar primeiro)

1. Abrir o app **com internet**, na **mesma conta Prisma** usada na compra. A cada abertura e volta ao app, ele confirma sozinho as compras da Play que ficaram sem confirmação (reconciliação do P0-05-B).
2. Se aparecer o aviso de pagamento pendente (em Planos, Ajustes › Assinatura ou no bloqueio): aguardar a aprovação do meio de pagamento na Play e tocar **Verificar pagamento**. O botão só aparece enquanto há compra pendente.
3. Em Ajustes › Assinatura (ou na tela de bloqueio), tocar **Restaurar compra**. Funciona com a mesma conta Google que fez a compra. Em Planos, tocar assinar de novo também restaura: a Play responde "já assinado" e o app restaura sem nova cobrança.
4. Se a mensagem for "foi feita por outra conta do aplicativo", sair e entrar na conta Prisma usada na compra.

Se o problema continuar, seguir a seção 3.

## 3. Conferência pelo atendente

### 3.1 Play Console (titular ou pessoa autorizada)

Play Console › Gerenciamento de pedidos › buscar o ID do pedido. Anotar:

- estado do pedido (cobrado, pendente, cancelado, reembolsado);
- produto `prisma_pro_mensal` e plano base (`mensal` ou `mensal-vitalicio50`);
- se a assinatura está ativa, em teste grátis, em carência, suspensa, cancelada ou expirada.

### 3.2 Banco (console PostgreSQL autorizado, somente leitura)

Consultas parametrizadas, sem interpolar dados do cliente:

```sql
-- Conta e assinatura consolidada
select c.id as conta_id, a.plano_id, a.status, a.periodo_atual_fim, a.acesso_ate,
       a.inadimplente_desde, (a.cliente_ref like 'play:%') as canal_play, a.cupom is not null as com_cupom
from contas c join assinaturas a on a.conta_id = c.id
where c.email = $1;

-- Compras da Play conhecidas pela API (renovações acrescentam sufixo ..0, ..1 ao ID do pedido)
select id, conta_id, product_id, order_id, estado_play, acknowledged_em, em_teste_gratis,
       auto_renew_enabled, expira_em, ultima_notificacao_em, ultima_reconciliacao_em,
       purchase_token_cifrado is not null as token_guardado
from assinaturas_play
where order_id = $1 or order_id like $1 || '..%' or conta_id = $2
order by atualizado_em desc;

-- Últimos eventos da assinatura (tipos play_*)
select tipo, criado_em from eventos_cobranca
where conta_id = $1 and tipo like 'play_%'
order by criado_em desc limit 20;
```

Eventos úteis: `play_compra_validada` (confirmação pelo app), `play_vinculada_por_rtdn` (vínculo pela notificação da Play), `play_rtdn` e `play_reconciliada` (atualização de estado), `play_rtdn_ignorada`/`play_reconciliacao_ignorada` (token substituído). As recusas da confirmação (409) não geram evento: se não há linha em `assinaturas_play`, a compra nunca foi vinculada.

## 4. Diagnóstico e ação

| Caso | Como reconhecer | Ação |
| --- | --- | --- |
| **A. Pendente** | Console: pedido pendente. App: aviso "Pagamento pendente". Sem linha no banco | Nada a liberar. Aguardar a Play aprovar ou recusar; depois o cliente toca **Verificar pagamento**. Se recusado, nada foi cobrado. |
| **B. Cobrado, sem vínculo** | Console: cobrado. Banco: sem linha para o pedido; nenhuma linha da conta | A confirmação não chegou. Pedir o passo 2.1 e 2.3 na conta certa e na mesma conta Google. Se não resolver, ver a seção 5 (prazo de 3 dias). |
| **C. Vinculado a outra conta Prisma** | Banco: linha do pedido com `conta_id` diferente da conta do cliente; ou mensagem "outra conta do aplicativo"/"já está vinculada a outra conta" | A compra pertence à conta que a fez. Orientar a entrar nessa conta. Transferir a assinatura entre contas não é suportado: se o cliente comprou na conta errada, reembolsar pelo Console (com revogação) e o cliente compra de novo na conta certa. |
| **D. Cupom divergente** | Pedido no plano `mensal-vitalicio50`, sem linha no banco; mensagem "desconto de cupom, mas o cupom correspondente não foi informado" | A compra não foi confirmada e a Play estorna em até 3 dias. Orientar a comprar de novo aplicando o cupom `VITALICIO50` em Planos, depois do estorno. |
| **E. Assinatura por cartão ativa** | Mensagem de assinatura por cartão ativa; banco: `canal_play` falso e status `em_teste`/`ativa`/`inadimplente`/`suspensa` | A compra Play não foi confirmada para evitar cobrança dupla; a Play estorna em até 3 dias. Hoje o cartão só existe no ambiente de teste: tratar como incidente se acontecer em produção. |
| **F. Vinculado, mas o aparelho não mostra** | Banco: linha da conta com `estado_play` ativo e `assinaturas.status` `ativa`/`em_teste` | É a licença do aparelho. Abrir o app com internet (ou puxar para atualizar) e conferir a versão do app. Persistindo, abrir protocolo técnico com a versão e o horário. |
| **G. Carência ou suspensão** | `assinaturas.status` `inadimplente` ou `suspensa`; Console: em carência, suspensa ou pausada | O pagamento falhou na Play. O cliente regulariza em Play Store › Pagamentos e assinaturas › Assinaturas. O Pro volta sozinho quando a Play aprova. Em carência o app segue funcionando por até 7 dias; suspensa, não abre novas vendas, mas consulta e exporta. |
| **H. Expirada, cancelada ou reembolsada** | `assinaturas.status` `cancelada` com `acesso_ate` no passado; Console: expirada, cancelada ou reembolsada | Sem acesso Pro, por regra. O cliente pode assinar de novo pela Play ou ativar o Free. |

## 5. Prazo de 3 dias e estorno automático

A Play estorna sozinha a compra que a API não confirma (acknowledge) em 3 dias. Por isso, no caso B:

- Dentro do prazo: a reconciliação do app, o **Restaurar compra** ou a notificação da Play (RTDN, quando a compra traz o identificador da conta) ainda vinculam a compra. Repetir o autoatendimento com internet e na conta certa.
- Depois do prazo: o pedido aparece reembolsado no Console. O cliente compra de novo. Não há o que vincular.
- O atendente não confirma a compra por fora da API.

## 6. Cancelamento, reembolso e arrependimento

- **Cancelar:** sempre na Google Play (Play Store › Pagamentos e assinaturas › Assinaturas › Prisma PDV › Cancelar). O app leva a essa tela em Ajustes › Assinatura. O Pro continua até o fim do período já pago ou do teste. O atendimento não cancela pelo app nem pelo banco.
- **Reembolso:** pelo Play Console (Gerenciamento de pedidos › Reembolsar), marcando a revogação do acesso quando o reembolso for total. A API recebe REVOKED e EXPIRED e encerra o Pro sem ação manual.
- **Arrependimento de 7 dias (CDC):** atendido por reembolso integral na Play quando pedido em até 7 dias da primeira cobrança. **Pendente de revisão jurídica** ([google-play-licenca.md](google-play-licenca.md), seção 6). Até a revisão, consultar o responsável pelo produto antes de negar um pedido.
- **Cobrado depois de cancelar:** conferir no Console a data do cancelamento e a do pedido. Cobrança após cancelamento efetivo é reembolsada pelo Console e registrada como incidente.

## 7. Registro e escalonamento

- Registrar no controle restrito: executor, instante, ID do protocolo (se houver), caso (A a H), ação e decisão. Sem token, sem dados de cartão.
- Escalar como incidente ([operacao-backup-suporte.md](operacao-backup-suporte.md), "Incidente"): cobrança dupla (Play e cartão), Pro liberado sem pedido correspondente, pedido cobrado e vinculado a uma conta que o cliente não reconhece, ou falha de reconciliação repetida com a Play disponível.
- Sinais técnicos para o responsável pela API: linhas com `acknowledged_em` nulo e `estado_play` comprado; `token_guardado` falso em compras novas (falta `PDV_PAGAMENTOS_CHAVE`); `ultima_notificacao_em` muito antiga em assinaturas ativas (RTDN parada).

## 8. Limitações conhecidas

- Compras sem o identificador da conta (antigas, ou feitas sem `contaId` no app) só são vinculadas pela confirmação do app ou pelo **Restaurar compra**; a RTDN não as vincula.
- A RTDN nunca vincula compra do plano de cupom, porque o código do cupom só chega pelo app.
- O cupom guardado para a reconfirmação se perde se o app for encerrado entre a compra e a falha da confirmação; nesse caso, o servidor recusa e a Play estorna (caso D).
- Nenhum destes passos foi executado com a Play real; o roteiro P05F do [roteiro-piloto-android.md](roteiro-piloto-android.md) cobre a homologação.
