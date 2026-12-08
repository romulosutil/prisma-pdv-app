# Cupom vitalício na Google Play: configuração no Play Console

Decisão do usuário em 08/12/2026: o cupom também vale para quem assina pela Google Play ([CP 530](checkpoints-roadmap.md#cp-530-cupom-google-play)).

## Por que um plano base próprio

O código promocional nativo da Play não serve para um desconto vitalício:

- em assinaturas, ele só concede **teste grátis de 3 a 90 dias**;
- uma oferta com preço introdutório dura **no máximo 52 cobranças**, ou seja, um ano no plano mensal.

Por isso o desconto vitalício é vendido como um **plano base separado** do mesmo produto. O preço de um plano base vale enquanto a assinatura existir.

1. O usuário digita o cupom no app, que o confere no catálogo `packages/shared/src/cupons.ts`.
2. O app compra o plano base do cupom (`BASE_PLAN_PLAY_POR_CUPOM`) e informa o código ao confirmar.
3. A API lê o `basePlanId` da compra na Android Publisher API. Se o plano for de cupom e o código não corresponder, a API **não reconhece (acknowledge) a compra**, e a Play a reembolsa automaticamente em 3 dias.
4. A assinatura passa a mostrar o cupom só quando a Play de fato cobra o plano com desconto.

## Passo a passo (feito pelo titular da conta do Play Console)

Produto: `prisma_pro_mensal` (Monetizar › Produtos › Assinaturas).

1. **Adicionar plano base**
   - ID: `mensal-vitalicio50` (precisa ser exatamente este; é o valor de `BASE_PLAN_PLAY_POR_CUPOM.VITALICIO50`).
   - Tipo: renovação automática, período de cobrança **mensal**.
   - Preço no Brasil: **R$ 24,95**. Precisa ser igual a 50% de R$ 49,90, porque o app e os avisos calculam o valor com o cupom.
   - Para outros países, o preço convertido sugerido pela Play serve; o app hoje só é distribuído no Brasil.
   - Ativar o plano base.
2. **Adicionar a oferta de teste grátis nesse plano base**
   - ID sugerido: `teste-gratis-7d`. Fase: teste grátis de 7 dias.
   - Elegibilidade: **aquisição de novo cliente** ("nunca teve esta assinatura"), igual à oferta do plano `mensal`.
   - Ativar a oferta.
3. **Não destacar o plano com desconto na loja.** Não marcar o plano `mensal-vitalicio50` como compra em destaque nem criar link direto para ele. O app só o oferece depois de aceitar o cupom.
4. **Conferir** que o plano `mensal` continua ativo e com a oferta de teste existente. Compras sem cupom continuam nele.

Nada disso exige nova versão do app; a versão que traz o campo de cupom no fluxo da Play precisa estar publicada para o usuário ver o campo.

## Como validar (teste fechado, conta de testador de licença)

1. Instalar a versão com o campo de cupom.
2. Em Planos, aplicar `VITALICIO50`. O preço exibido deve ser R$ 24,95/mês, com 7 dias grátis.
3. Concluir a compra com o cartão de teste da Play. Em Ajustes › Assinatura deve aparecer "Cupom VITALICIO50: 50% de desconto vitalício".
4. Conferir no Play Console (Gerenciamento de pedidos) que o pedido saiu do plano base `mensal-vitalicio50`.
5. Repetir sem cupom em outra conta: o pedido deve sair do plano `mensal`, a R$ 49,90.

Se o plano base não estiver criado ou ativo, o app mostra que o desconto não está disponível agora e não conclui a compra.

## Limitações

- Um usuário com aparelho modificado pode tentar comprar o plano com desconto sem cupom. A API recusa o reconhecimento e a Play estorna, mas a cobrança aparece no extrato até o estorno.
- Se a confirmação falhar logo após a compra (sem rede, por exemplo) e o usuário só restaurar depois, a restauração não leva o código; a API recusa e a Play estorna. Melhoria possível: guardar o cupom pendente no aparelho e enviá-lo na restauração.
- O cupom é aplicado na contratação. Trocar de plano base depois (por exemplo, de `mensal` para `mensal-vitalicio50`) não está implementado.
- Cupons aplicados pelo caminho de cartão (demo) não passam para a Play: na Play vale só o que a Play cobra.
