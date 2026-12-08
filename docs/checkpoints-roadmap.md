# Checkpoints do roadmap do PDV

Registro obrigatório a cada avanço coerente, inclusive parcial. O [roadmap](roadmap-app-completo.md) acompanha as tarefas; este histórico registra o que foi entregue e a evidência correspondente. Os [checkpoints anteriores](fases-e-checkpoints.md) e os relatórios de cada etapa permanecem preservados.

Cada novo checkpoint deve conter identificador único, data em America/Sao_Paulo, etapa, estado, resultado construído, arquivos/artefato/versão/commit quando disponíveis, validações executadas e resultados, limitações e próximo passo. Anexar novos registros ao final, sem sobrescrever o histórico. Uma aprovação humana só é registrada quando o usuário a conceder.

## CP 20261101 001 Regra de acompanhamento

- **Data:** 01/11/2026, America/Sao_Paulo.
- **Etapa:** acompanhamento de R0 a R7.
- **Estado:** regra de acompanhamento construída e validada documentalmente.
- **Construído:** instruções persistentes em `AGENTS.md`, histórico de checkpoints e obrigação de atualizar o roadmap a cada entrega ou avanço parcial.
- **Arquivos:** `AGENTS.md`, `docs/checkpoints-roadmap.md`, `docs/roadmap-app-completo.md` e `docs/plano-implementacao-producao.md`.
- **Versão/commit:** alterações documentais no checkout, ainda sem commit próprio.
- **Validações:** `git diff --check` aprovado; referências locais do histórico, roadmap e plano de produção conferidas, sem links ausentes. Instruções do `AGENTS.md` relidas e conferidas. Alteração documental, sem necessidade de testes de aplicação.
- **Estado funcional preservado:** R0 continua em homologação conforme o [relatório próprio](r0-api-apk-conectado.md). O APK conectado 0.1.5 e as evidências HTTP já estão registrados nesse relatório; este checkpoint não conclui R0.
- **Pendências:** homologação física Android, restauração do backup e demais cenários/limites externos descritos em R0.
- **Próximo passo:** seguir as pendências de R0 no escopo autorizado e registrar o próximo avanço antes de encerrar a entrega ou iniciar outro lote.

<a id="cp-20261101-002-restauracao-real-do-backup-r0"></a>

## CP 20261101 002 Restauração real do backup R0

- **Data:** 01/11/2026, 21h40, America/Sao_Paulo.
- **Etapa:** R0 — backup e recuperação do servidor.
- **Estado:** teste de restauração construído e validado externamente; subentrega concluída. R0 permanece em homologação. Não há novo aceite humano registrado.
- **Construído:** backup real do PostgreSQL de homologação, restauração em serviço novo e previamente vazio e roteiro SQL reutilizável para conferir todas as tabelas, estrutura, sequências, valores e integridade. Destino `aladdin/pdv-postgres-restauracao-r0` desativado ao final, sem porta pública e com volume preservado.
- **Arquivo restaurado:** `aladdin/pdv-postgres-homologacao/2026-11-02T00:34:21.633Z.sql.gz`, 11,2 kB, Local Disk; backup e restauração com logs de sucesso no EasyPanel. Produção não foi sobrescrita.
- **Arquivos/artefatos:** `scripts/verificar-restauracao.sql`, [relatório da restauração](r0-restauracao-backup.md), [relatório de R0](r0-api-apk-conectado.md), roadmap e documentação de deploy. Evidências locais ignoradas em `builds/r0-backup-{origem,destino-vazio,restaurado,restauracao-log}.png` e `builds/r0-backup-restauracao.json`.
- **Versão/commit:** API `bc786bc86abac934754ee1dd35d8524f9c04c9c1`; APK 0.1.5/versionCode 6 preservado. Roteiro e documentação no checkout, sem novo commit.
- **Validações externas:** destino inicialmente com zero tabelas; após restauração, 24 tabelas, 38 registros e oito migrações iguais à origem; checksum consolidado `c44d5eac7b0bfb6ce4b6317d5cb21e25`. Colunas, índices, restrições e três sequências iguais. Produto, caixa, venda de R$ 7,00 e IDs/autoria preservados. Zero divergências de caixa, itens, pagamentos e restrições não validadas. Produção e homologação continuaram com `/saude` 200.
- **Validação local:** revisão do roteiro SQL efetivamente executado, evidências e referências documentais; `git diff --check` aprovado. Não houve mudança no runtime do app nem necessidade de reconstruir o APK.
- **Limitações/pendências:** backup ainda somente na VPS; cópia externa, alertas e Android físico não foram concluídos. O teste não recupera pendências exclusivas de aparelho perdido nem comprova retenção por sete dias.
- **Próximo passo:** homologar o APK exato no Android e concluir cópia externa/alertas no escopo autorizado. O [CP 001](#cp-20261101-001-regra-de-acompanhamento) permanece como histórico; sua pendência de restauração foi atendida por este checkpoint.

## CP 20261101 003 Foco no MVP e backlog operacional

- **Data:** 01/11/2026, 21h58, America/Sao_Paulo.
- **Etapa:** R0 — revisão de escopo operacional do MVP.
- **Estado:** repriorização explicitamente decidida pelo usuário e registrada; cópia externa e alertas adiados, sem implementação nesta rodada.
- **Decisão:** após pedir a configuração, o usuário orientou focar no MVP e deixar o backup externo para depois da validação do produto. Em esclarecimento, confirmou o mesmo adiamento para os alertas de indisponibilidade da API. Esses itens deixam de bloquear o MVP e permanecem abertos no [backlog do roadmap](roadmap-app-completo.md#backlog-apos-validacao-do-produto).
- **Construído:** backlog separado, retirada desses bloqueios da lista ativa de R0, relatórios alinhados com a decisão e regra persistente de nomes `pdv-` para serviços do PDV. Serviços de outros produtos permanecem fora dessa regra.
- **Arquivos:** `AGENTS.md`, `docs/roadmap-app-completo.md`, `docs/checkpoints-roadmap.md`, `docs/r0-api-apk-conectado.md`, `docs/r0-restauracao-backup.md` e `docs/deploy-easypanel.md`.
- **Inspeção externa:** EasyPanel retornou apenas o provedor Local Disk e nenhum canal de notificações. Não houve criação de serviço, destino, agendamento ou canal; nenhum alerta foi enviado. Os serviços existentes do PDV já têm prefixo `pdv-`.
- **Versão/commit:** APK 0.1.5/versionCode 6 e API `bc786bc86abac934754ee1dd35d8524f9c04c9c1` preservados; alterações documentais no checkout, sem novo commit.
- **Validações:** coerência entre roadmap, evidências de R0 e decisão do usuário; links locais e `git diff --check` aprovados. Sem mudanças no runtime, sem reconstrução de APK e sem testes de aplicação adicionais.
- **Preservado:** backups locais, healthchecks e teste de restauração aprovado no [CP 002](#cp-20261101-002-restauracao-real-do-backup-r0). O adiamento não excluiu recursos ou dados e não transforma os itens do backlog em entregas concluídas.
- **Limitações/pendências:** cópia fora da VPS e alertas continuam não implementados. R0 ainda exige homologação física Android e as verificações funcionais descritas no relatório; esta decisão não as conclui.
- **Próximo passo:** validar o APK conectado no Android e avançar nas funcionalidades do MVP; retomar a frente operacional após validar o produto e escolher destino/contato.

<a id="cp-20261101-004-base-de-identidade-e-equipe-r1"></a>

## CP 20261101 004 Base de identidade e equipe R1

- **Data:** 01/11/2026, 22h12, America/Sao_Paulo.
- **Etapa:** R1, segunda entrega funcional solicitada pelo usuário (vários usuários, convites e papéis).
- **Estado:** avanço parcial construído e validado inicialmente em ambiente local; regressão e integração mobile em andamento. Sem validação externa, Android físico ou aceite humano.
- **Construído:** identidade `usuarios`, operador como vínculo com empresa/loja, papéis dono/gerente/operador, política explícita de permissões; convites de sete dias, aceite por código pessoal, seleção entre vínculos, suspensão/desligamento e revogação de sessões em mudanças de acesso. Administração da equipe permanece exclusiva do dono. Convites não enviam mensagens externas automaticamente; o destinatário solicita seu código no login.
- **Isolamento:** push autorizado por operação e autoria; pull filtra registros financeiros na consulta SQL antes da paginação; gerente confere somente sua loja. Dados de cartão/cupom da assinatura não são entregues a funcionários. OTP e fila de e-mail passam a identificar o destinatário pessoal, conservando os limites e o uso único.
- **Arquivos:** `packages/shared/src/equipe.ts`, contrato compartilhado, schema/serviços/rotas da API, migração `0008_mute_maddog.sql` e metadados Drizzle; testes `equipe.test.ts` e `migracaoEquipe.test.ts`. Alterações sem commit próprio; artefatos anteriores preservados.
- **Validações iniciais:** tipos da API aprovados; cinco testes novos de equipe aprovados no último lote dedicado; teste de migração aprovado, comparando caixas/vendas antes/depois, identidade do dono e revogação de sessão legada sem identidade. Regressão completa em execução: fixtures/regras anteriores exigiram ajustes para a nova identidade e para venda por operador; problemas de rede SMTP e teste persistente também estão sendo investigados.
- **Limitações/pendências:** app ainda usa o fluxo de sessão única nesta fronteira; concluir telas, perfis protegidos, partições locais e validação integrada. Intervenções em caixas de terceiros, reserva de turno e movimentos completos pertencem a R2; nova permissão não implementa essas operações. Não marcar R1 completa nem publicar APK com base somente nesta evidência.
- **Próximo passo:** integrar equipe/seleção de vínculos no mobile, preservar pendências por perfil e concluir regressão, corrigindo os resultados encontrados.

<a id="cp-20261101-005-equipe-e-perfis-no-mobile-r1"></a>

## CP 20261101 005 Equipe e perfis no mobile R1

- **Data:** 01/11/2026, 22h23, America/Sao_Paulo.
- **Etapa:** R1 — continuação do [CP 004](#cp-20261101-004-base-de-identidade-e-equipe-r1).
- **Estado:** avanço parcial construído e validado localmente; revisão final/regressão em andamento. Sem implantação externa, novo APK, Android físico ou aprovação humana.
- **Construído:** telas de equipe com convite, suspensão, desligamento, retomada, papel e permissões; login lista empresas/lojas comprovadas por OTP e exige aceite explícito do convite. Tela de usuários alterna perfis autorizados com revalidação HTTP. Perfis pausados têm credencial em cofre separado; a credencial ativa não fica duplicada entre o perfil e a sessão atual.
- **Persistência:** rascunhos/parcelas, caixas, vendas, filas/cursor e preferências separados por perfil no SQLite e no navegador; dono conserva a partição legada. Chave Pix e cache de catálogo usam o escopo da loja. O catálogo de produtos é compartilhado no servidor, com cache por perfil. IDs reais permanecem no contrato; chaves locais de partição não mudam a autoria. Alternância bloqueada com cobrança parcial em andamento; rascunho sem recebimentos e outbox permanecem duráveis ao pausar um perfil novo.
- **Arquivos:** `apps/mobile/app/ajustes/{equipe,usuarios}.tsx`, login, ajustes, guarda de navegação; `dados.ts`, armazenamento de sessão/perfis/partições, adapters SQLite/navegador, repositórios e cliente HTTP. Teste `equipeApiIntegracao.test.ts`. Sem commit próprio; alterações anteriores preservadas.
- **Validações locais:** dois cenários integrados novos aprovados com API Fastify, PostgreSQL embarcado, SQLite real e cofre de teste: dois operadores, venda, rascunho, outbox, reinício, consulta pelo dono, suspensão, bloqueio de alternância durante cobrança e logout. Regressão de acesso/recuperação mobile: 31 aprovados; API de gratuidade/rotas protegidas/recuperação: 68 aprovados. SMTP e persistência: 57 aprovados fora do sandbox após falhas por restrições do ambiente; sincronização HTTP real: cinco aprovados fora do sandbox. Tipos dos três workspaces aprovados antes do último lote de testes novos; repetir ao final.
- **Correções em relação ao CP 004:** resposta idempotente da recuperação inclui a mesma identidade/política da primeira confirmação; fixtures de limpeza incluem `usuarios`; testes de autorização distinguem permissão de catálogo da administração exclusiva do dono. Não há relaxamento da autenticação para fazer os testes passarem.
- **Limitações/pendências:** alternância offline ainda não está habilitada; homologar PostgreSQL independente, SMTP externo e Android físico. Revisar saída offline e completar regressão/contratos antes de concluir a entrega local. Reserva/intervenção em turno e movimentos completos continuam em R2.
- **Próximo passo:** concluir revisão de permissões e revogações, testes de contrato/interface e regressão final; registrar o resultado e o roteiro de homologação.

<a id="cp-20261101-006-revogacao-e-validacao-de-perfis-r1"></a>

## CP 20261101 006 Revogação e validação de perfis R1

- **Data:** 01/11/2026, 22h31, America/Sao_Paulo.
- **Etapa:** R1 — revisão do [CP 005](#cp-20261101-005-equipe-e-perfis-no-mobile-r1).
- **Estado:** implementação local ampliada e validada por cenários; regressão final pendente. Sem implantação, APK novo, validação externa ou aprovação humana.
- **Correções construídas:** o aparelho é compartilhado pelos perfis na mesma instalação/loja, enquanto o operador mantém a autoria e a partição financeira. Logout bloqueia o uso local antes da chamada HTTP; sem rede, uma fila protegida no cofre retém a credencial exclusivamente para tentar a revogação, sem disponibilizá-la para retomar perfil ou sincronizar negócio. A fila é repetida ao abrir/retomar o app. Limpeza do cofre inclui perfis pausados e referências pendentes mesmo com falha de exclusão.
- **Autorização:** retomada de vínculo suspenso revalida o limite vigente do plano; login/recuperação reavaliam a expiração do OTP após esperar a trava da empresa. Permissões negadas têm mensagens próprias no mobile. Convites pendentes podem ser renovados. Gerente consulta a loja permitida e pode cancelar venda com autoria explícita; não movimenta caixa alheio usando o contrato atual.
- **Arquivos:** serviços/rotas de autenticação e equipe; `dados.ts`, instalação, cliente HTTP, cofre, navegação/telas; testes `equipe.test.ts` (API e shared), `equipeApiIntegracao.test.ts`, `equipeTela.test.ts`, `sessaoSegura.test.ts`. Sem commit próprio.
- **Validações:** oito testes de equipe da API aprovados, incluindo duas lojas da mesma empresa, duas empresas, autoria no cancelamento, sangria protegida e OTP de funcionários sem cancelamento cruzado pelo dono. Quatro cenários de integração mobile aprovados: SQLite/cofre, navegador, suspensão/cobrança e logout offline/reconexão. Dois testes da tela de login aprovados: escolha de vínculo e consentimento explícito, inclusive convite único. Shared: 169 aprovados. Cofre e integração SQLite anteriores aprovados; repetir a suíte final após os últimos ajustes.
- **Limitações:** cofre nativo está representado por adapter de teste; não equivale a teste SecureStore em Android físico. Navegador continua sendo ambiente de desenvolvimento e usa o adapter web existente. Revogação remota exige conexão; enquanto offline, bloqueio local é imediato, mas a confirmação do servidor fica pendente e explícita. A política de alternar perfis offline permanece em R3.
- **Próximo passo:** executar tipos e regressão final sem a restrição de rede dos testes locais; produzir relatório de R1 e roteiro de homologação externa/Android.

<a id="cp-20261101-007-entrega-local-de-r1"></a>

## CP 20261101 007 Entrega local de R1

- **Data:** 01/11/2026, 22h40, America/Sao_Paulo.
- **Etapa:** R1 — segunda entrega funcional do roadmap; continuação dos [CP 004](#cp-20261101-004-base-de-identidade-e-equipe-r1), [CP 005](#cp-20261101-005-equipe-e-perfis-no-mobile-r1) e [CP 006](#cp-20261101-006-revogacao-e-validacao-de-perfis-r1).
- **Estado:** implementação construída e validada localmente. Homologação externa e física pendentes; sem implantação, novo APK ou aceite humano.
- **Entregue:** identidade pessoal e múltiplos vínculos; migração do dono preservando IDs/histórico; convites com aceite por OTP; dono/gerente/operador e permissões configuráveis; suspensão/desligamento/retomada; telas de equipe, seleção de loja e usuários; perfis pausados protegidos e dados/filas separados; autorização por operação e filtro financeiro no servidor. Logout interrompe o uso local e repete revogação protegida ao reconectar. O aparelho é compartilhado pelos perfis da mesma instalação/loja. [Política, arquivos, evidências e roteiro](r1-equipe-permissoes.md).
- **Revisão final:** preservada a entrada de equipe para sessões legadas do dono que ainda não serializam papel, sempre com a guarda do servidor; emissão de novo OTP invalida também a recuperação da empresa própria quando o usuário tem vínculo em outra empresa. Nenhuma permissão é decidida somente pelo papel enviado pelo cliente.
- **Arquivos/versão:** contrato/política shared; schema, migração `0008_mute_maddog.sql`, metadados e autenticação/equipe/sync da API; telas, dados, cofre e adapters SQLite/navegador do mobile; testes e relatório de R1. Base `bc786bc`; alterações desta entrega sem commit próprio, preservando alterações de outros trabalhos. APK 0.1.5/versionCode 6 de R0 e os serviços remotos permanecem inalterados.
- **Validações locais:** tipos dos três workspaces aprovados. Suíte completa API: **39 arquivos, 506 testes aprovados**; mobile: **55 arquivos, 510 testes aprovados**; shared: **15 arquivos, 169 testes aprovados**. Total **1.185 testes**. Últimos ajustes: 56 testes API de equipe/recuperação/limites e 24 mobile de integração/interface/fluxo repetidos, todos aprovados. Migração compara caixas/vendas completos antes/depois; cenários de equipe incluem duas pessoas, duas empresas, múltiplas lojas, cancelamento com autoria, saídas protegidas, envio pessoal de códigos e ausência de mistura de filas/rascunhos.
- **Compilação:** export Android/Hermes aprovado, 1.900 módulos; bundle `builds/r1-bundle/_expo/static/js/android/entry-97b9affa85455a2dd5518399faf86384.hbc`, **5.062.470 bytes**, SHA256 `55f6c37ffe3ad8651d9b575bc6831dbe175ac912b97af3e55c36fdc41d8fb620`. Marcadores das novas telas, perfis, fila de logout e host de homologação conferidos. `builds/r1-export.log` e `builds/r1-validacao-local.json` guardam evidências locais ignoradas. O bundle não é APK nem evidência de execução em aparelho.
- **Restrições do ambiente:** falhas iniciais de SMTP/HTTP/persistência e gravação Hermes decorreram do sandbox; cenários afetados e compilação passaram fora dessa restrição. Não houve relaxamento de TLS ou autenticação para contorná-las.
- **Documentação:** tarefas de implementação de R1 marcadas no roadmap com limite explícito de validação local e dois itens de homologação abertos. Relatório e auditoria de autorização atualizados; checkpoints anteriores preservados. `git diff --check` aprovado; referências documentais conferidas ao encerrar.
- **Limitações/pendências:** PostgreSQL independente/concorrência externa, SMTP externo com funcionários e SecureStore/Android físico ainda não homologados. A migração ainda não foi aplicada aos serviços remotos e o APK existente não contém R1. Alternância offline, reserva de turno, retiradas completas, transferências e intervenção de gerente em caixa alheio permanecem em R2/R3 conforme o roadmap. Navegador mantém o adapter de desenvolvimento existente.
- **Próximo passo:** implantar R1 em homologação, gerar um APK conectado dessa versão e executar o roteiro com dono e dois usuários no Android. Registrar resultados externos, físicos e aceite humano separadamente antes de declarar R1 homologada.

<a id="cp-20261101-008-isolamento-do-diagnostico-e-validacao-final-r1"></a>

## CP 20261101 008 Isolamento do diagnóstico e validação final R1

- **Data:** 01/11/2026, 22h44, America/Sao_Paulo.
- **Etapa:** R1 — correção complementar ao [CP 007](#cp-20261101-007-entrega-local-de-r1).
- **Estado:** entrega construída e validada localmente; homologação externa/Android e aceite humano continuam pendentes.
- **Correção:** a conferência final encontrou que o diagnóstico de testes mantinha eventos globais no aparelho. Eventos novos recebem partição empresa/loja/operador; exportação, contagem e limpeza usam somente o perfil atual. Registros legados sem autoria permanecem armazenados, sem exportação atribuída. Limpar o diagnóstico de Bruno não apaga nem revela eventos de Ana. O código continua sem coleta quando ferramentas de teste estão desligadas.
- **Arquivos:** `apps/mobile/src/diagnostico/{registro,captura}.ts`, `apps/mobile/test/diagnostico.test.ts`, relatório de R1, roadmap e histórico. Alterações sem commit próprio, sobre base `bc786bc`.
- **Validações finais:** diagnóstico: 31 aprovados, incluindo cenário novo de dois perfis e legado. Suíte mobile completa repetida: **55 arquivos, 511 testes aprovados**. Tipos dos três workspaces aprovados. API **506** e shared **169** aprovados conforme CP 007, sem mudança nesses runtimes nesta correção; total final **1.186 testes**.
- **Bundle final:** Android/Hermes recompilado com sucesso; `builds/r1-bundle/_expo/static/js/android/entry-0433d1ebb09d22ecd404b7549ce58a54.hbc`, **5.063.403 bytes**, SHA256 `3367406b7c1923651ea0c9fb977c6da438ecd7b8373430fe5823d0e6054ca323`. Substitui o export local do CP 007. Evidência `builds/r1-validacao-local.json` atualizada, preservando os metadados do bundle anterior; marcadores de equipe, aceite, perfis, logout e host conferidos. Log em `builds/r1-export.log`.
- **Revisão documental:** roadmap e relatório atualizados com os totais finais; referências locais e `git diff --check` aprovados. O histórico anterior permanece intacto.
- **Limitações preservadas:** nenhum deploy, APK novo, Android físico, PostgreSQL independente ou SMTP externo de funcionários foi homologado nesta entrega. Diagnóstico é recurso da versão de testes; o export Hermes não comprova execução física. Não há aceite humano registrado.
- **Próximo passo:** implantar em homologação, gerar o APK conectado à API de R1 e seguir o [roteiro com dono e dois usuários](r1-equipe-permissoes.md#validação-e-próximos-ambientes).
<a id="cp-20261102-009-base-do-caixa-individual-r2"></a>

## CP 20261102 009 Base do caixa individual R2

- **Data:** 02/11/2026, 00h50, America/Sao_Paulo.
- **Etapa:** R2, terceira entrega funcional solicitada pelo usuário; continuação sobre R1 local do CP 008.
- **Estado:** avanço parcial construído; validação inicial local da API. Sem implantação externa, APK novo, Android físico ou aprovação humana.
- **Construído:** contrato v2 para movimentos com autor, responsável, aparelho, destino/categoria, aprovador e referências; retirada, devolução e correções como novos eventos; reserva online por operador/loja com lock e índice único; fechamento imutável e confirmação antes da próxima reserva; transferência atômica com autorização prévia do destinatário de cinco minutos; painel filtrado e conferência auditada; troca explícita de aparelho preservando a origem histórica.
- **Mobile em revisão:** seleção por operador, abertura conectada, fechamento offline, retirada, destinação final, telas de turnos/transferência/conferência e comandos online duráveis. A escrita local e a outbox financeira existentes foram reaproveitadas. Respostas perdidas conservam o identificador de comando por perfil.
- **Arquivos:** `packages/shared/src/{contrato,caixa}.ts`; `apps/api/src/rotas/caixa.ts`, schema, sync, migração `0009_demonic_magdalene.sql` e metadados; repositório/serviços/hooks e telas de caixa mobile; `apps/api/test/caixaUsuario.test.ts`. Alterações sem commit próprio; trabalhos anteriores preservados.
- **Validação inicial:** quatro cenários API aprovados (Ana R$ 250/Bruno R$ 100, reserva/reenvio, fechamento imutável, permissões/autoria, intervenção, transferência e troca de aparelho/conferência). Tipos API e shared aprovados no primeiro ciclo; mobile ainda exige regeneração dos tipos de rotas da nova tela e revisão final. Fixtures iniciais corrigidas para usar tokens próprios, sem compartilhar o token do dono.
- **Limitações/pendências:** concluir cenários SQLite/rede interrompida, migração histórica, regressão completa, tipos e bundle; revisar concorrência e comandos pendentes. Validação PostgreSQL independente e Android físico permanecem abertas. Turnos legados não ganham autoria adicional inventada; migração preserva totais. A compatibilidade com uploads legados será explicitada no relatório final.
- **Próximo passo:** concluir a validação integrada, corrigir os resultados encontrados e atualizar os itens do roadmap somente com evidência suficiente.

<a id="cp-20261102-010-integracao-e-revisao-do-caixa-r2"></a>

## CP 20261102 010 Integração e revisão do caixa R2

- **Data:** 02/11/2026, 07h29, America/Sao_Paulo, após retomada da conversa para a conferência solicitada.
- **Etapa:** R2 — revisão do CP 009; conferência solicitada pelo usuário antes de marcar as evoluções.
- **Estado:** implementação integrada em revisão final local. Sem deploy, APK novo, homologação externa/Android ou aprovação humana.
- **Avanços:** SQLite confirma venda/outbox e movimentos; fechamento offline fica pendente e vendas de mais de um lote são enviadas antes do fechamento. Comandos online retêm sua chave diante de resposta perdida e bloqueiam novas operações financeiras até a confirmação. Abertura também retém intenção por perfil; retomada explícita conserva o aparelho de origem. Tela de turnos permite intervenções, devolução, correção referenciada, transferência com consentimento e conferência com motivo. Resumo principal usa somente o operador atual; dono/gerente consultam o painel autorizado.
- **Correções da revisão:** cancelamento comercial conserva numerário até devolução; intervenções em caixa alheio usam exclusivamente a rota auditada; replay de fechamento compara eventos por ID, sem tratar ordenação de leitura como mudança financeira; uploads legados mantêm compatibilidade histórica sem poder criar outro turno ativo do mesmo responsável. Metadados novos ficam nulos no legado, sem inventar autoria.
- **Evidências locais nesta fronteira:** 31 testes API de origem/caixa/recursos aprovados antes da ampliação final; sete cenários integrados mobile aprovados na primeira rodada, incluindo perdas de resposta e mais de 100 vendas. Shared: 170 testes aprovados. Teste de migração R2 aprovado, preservando os registros anteriores e duas aberturas legadas já existentes. Tipos dos três workspaces e export Hermes passaram numa rodada intermediária; repetir ao final com os últimos ajustes e o host documentado.
- **Resultados ainda em revisão:** a primeira regressão global sofreu competição entre muitos workers e restrições de SMTP/HTTP do sandbox. Rodada limitada a dois workers executou API/mobile; falhas restantes identificaram fixtures antigas de abertura em outro aparelho, metadados novos e a expectativa antiga de cancelar dinheiro sem devolução. Fixtures e regras foram corrigidas; a regressão final está sendo repetida sem declarar conclusão antecipada.
- **Arquivos:** implementação do CP 009, `apps/mobile/src/telas/caixa/TurnosCaixa.tsx`, comandos em `dados.ts`, testes `caixaTelas.test.ts`, integração de equipe/sync e `migracaoCaixaUsuario.test.ts`. Sem commit próprio; alterações anteriores preservadas.
- **Limitações/pendências:** regressão final e bundle rastreável; homologar migração/concorrência em PostgreSQL independente, rede real e Android físico. Transferir aparelho pressupõe sincronização e interrupção do anterior, com confirmação explícita. Conflitos entre intervenção remota e fechamento offline ficam preservados como pendência, sem sobrescrever eventos; a recuperação ampla continua em R3.
- **Próximo passo:** consolidar resultados finais, atualizar o checklist R2 com os limites da validação e registrar o relatório/roteiro de homologação.

<a id="cp-20261102-011-entrega-local-e-conferencia-do-roadmap-r2"></a>

## CP 20261102 011 Entrega local e conferência do roadmap R2

- **Data:** 02/11/2026, 07h34, America/Sao_Paulo.
- **Etapa:** R2, terceira entrega funcional — conclusão local dos CPs 009 e 010, com conferência solicitada pelo usuário.
- **Estado:** implementação construída e validada localmente. Homologação externa, APK/Android físico e aceite humano pendentes. Não houve alteração nos serviços externos nem no APK 0.1.5 de R0.
- **Resultado conferido:** turno por operador/loja, origem e aparelho atual, reserva online exclusiva, entrada/sangria/retirada, autoria e autorização por operação, eventos imutáveis e correções referenciadas, fechamento offline pendente com destinação, transferências atômicas com consentimento dos dois responsáveis, visão autorizada/conferência e preservação do histórico legado. [Relatório, política, arquivos e limitações](r2-caixa-por-usuario.md).
- **Regressão final:** API **41 arquivos/514 testes**, mobile **56 arquivos/518 testes**, shared **16 arquivos/170 testes**, todos aprovados; total **1.202 testes**. Tipos dos três workspaces aprovados; mobile novamente aprovado após a última correção. Lote dedicado de interface/transporte: 12 aprovados. `git diff --check` aprovado. Evidências locais ignoradas: `builds/r2-api-tests.json`, `builds/r2-mobile-tests.json`, `builds/r2-validacao-local.json`.
- **Casos comprovados:** Ana R$ 250/Bruno R$ 100 com autoria separada; duas reservas concorrentes com apenas uma confirmada; índice único; transferência idempotente, expiração e rollback integral quando o crédito falha; intervenção e correção sem editar o original; leitura antiga sem apagar eventos; troca explícita e bloqueio do aparelho anterior; conferência sem alterar fechamento; migração com totais/IDs preservados e metadados desconhecidos nulos. SQLite/API comprovaram fechamento offline, bloqueio de nova reserva, reinício/resposta perdida, retenção da chave e envio de 103 vendas antes do fechamento.
- **Bundle Android/Hermes final:** 1.909 módulos; `builds/r2-bundle/_expo/static/js/android/entry-e21a15c48c972974544dbe2ff644af7c.hbc`, **5.120.460 bytes**, SHA256 `aec327087a0a95595b8d7020874f6f2110ce7ed994ba56b14101fafd7d743557`. Host `aladdin-pdv-api-homologacao.jicnzg.easypanel.host` e marcadores de turnos/retirada/comando pendente conferidos. Log `builds/r2-export.log`. Esta é evidência de compilação; não é APK nem execução física.
- **Arquivos/versão:** contrato e cálculo shared, schema/migração `0009_demonic_magdalene.sql`/metadados, rotas e sync API, repositório/serviços/hooks/telas e testes mobile/API/shared; roadmap e relatório R2. Base `bc786bc`, sem commit próprio e preservando o trabalho anterior.
- **Roadmap:** nove itens de implementação R2 marcados como construídos/validados localmente, com dois itens de homologação abertos. Resumo geral atualizado para R1/R2 locais e R3–R7 planejadas. R0 e demais etapas não foram indevidamente concluídas; histórico de checkpoints preservado.
- **Limitações explícitas:** PGlite/SQLite/HTTP local não substituem PostgreSQL independente, SMTP externo nem Android físico. O painel desconhece pendências de aparelhos offline até a conexão. Retomada pressupõe sincronizar e parar o aparelho anterior; conflitos de intervenção versus fechamento offline preservam registros e bloqueiam a próxima reserva, com resolução assistida ainda em R3. Compatibilidade v1 serve às pendências antigas; o app conectado atualizado reserva via v2. Não há aprovação humana registrada.
- **Próximo passo:** implantar R1/R2 em homologação com backup preservado, gerar APK conectado e executar o roteiro físico com dono e dois operadores, registrando resultados externos/físicos e aceite separadamente. A recuperação ampla continua em R3.


<a id="cp-20261102-012-autorizacao-offline-e-revalidacao-r3"></a>

## CP 20261102 012 Autorização offline e revalidação R3

- **Data:** 02/11/2026, 07h43, America/Sao_Paulo.
- **Etapa:** R3, quarta entrega funcional solicitada; continuação do CP 011.
- **Estado:** avanço parcial construído e validado inicialmente em ambiente local. Sem deploy, APK, Android físico ou aceite humano.
- **Construído:** autorização offline de sete dias por empresa/loja/operador/aparelho; retomada por falha de rede sem renovar o prazo; watermark durável para detectar retrocesso do relógio; revalidação de identidade/permissões antes do push; preservação de cobranças iniciadas; acesso às telas de alternância e sync quando um perfil requer reautenticação. Última sincronização completa não avança enquanto houver rejeições.
- **Arquivos:** `apps/mobile/src/dados/acessoOffline.ts`, `dados.ts`, `armazenamentoEscopo.ts`, `hooks.tsx`, `src/servicos/sincronizacao.ts` e `src/nucleo/fluxo.ts`. Alterações sem commit próprio; trabalho anterior preservado.
- **Validações:** tipos mobile aprovados; 12 testes integrados de equipe/sync aprovados, com SQLite real e API/PGlite. A rodada restrita falhou por acesso ao HTTP local; a mesma rodada com acesso a localhost passou. Sem alteração de TLS/autenticação.
- **Pendências:** ampliar cenários offline/relógio/revogação/concorrência, mostrar estado de cada perfil e conflitos, revisar isolamento de perfis de dono/legado, repetir regressão e bundle. Itens do checklist R3 ainda abertos. Validações externas/físicas não foram executadas.
- **Próximo passo:** concluir isolamento e interface de recuperação; executar cenários adversos e registrar a evidência final separando construção, testes locais e homologação.

<a id="cp-20261102-013-isolamento-e-cenarios-adversos-r3"></a>

## CP 20261102 013 Isolamento e cenários adversos R3

- **Data:** 02/11/2026, 07h51, America/Sao_Paulo.
- **Etapa:** R3, continuação do CP 012.
- **Estado:** implementação integrada, com validação dirigida local; regressão e compilação finais pendentes. Sem deploy/APK/Android físico ou aceite humano.
- **Construído:** resumo de sincronização e prazo offline por perfil ativo/pausado; entrada direta na alternância a partir da reautenticação; bloqueio de alternância/login durante confirmação; conflitos de fechamento explícitos e acesso ao histórico confirmado; redução de permissões remove caches financeiros alheios sem gerar deletes no servidor, mantém a outbox original e reinicia o cursor. Aumento de permissão também reinicia o pull. Exportação confere o contexto antes de retornar o arquivo.
- **Evidência local dirigida:** 27 testes aprovados em equipe/API+SQLite/navegador, motor de sync e autorização offline. Cenários novos: Ana/Bruno offline com reinício, reconexão inversa e ACK perdido; revogação do perfil ativo sem afetar o dono; vencimento em sete dias com recebimento parcial preservado; bloqueio durante push; intervenção remota versus fechamento offline; redução/promoção de gerente com cache limpo e pendência preservada; dois operadores/aparelhos e restauração em instalação adicional contendo somente o confirmado.
- **Correções encontradas nos testes:** invalidação pelo callback HTTP não pode deixar o motor preso em sincronização; mudança de papel revoga sessões e exige nova autenticação; limpeza de pai/filhos SQLite usa constraints diferidas dentro do mesmo commit; a comparação da última sincronização preserva o instante anterior em caso de rejeição, sem apagá-lo nem anunciá-lo como uma nova confirmação.
- **Arquivos:** `dados.ts`, `acessoOffline.ts`, adapters/contrato/aplicação de sync, `vendas.ts`, hooks, fluxo e telas de acesso/usuários/sync; testes `acessoOffline.test.ts` e `equipeApiIntegracao.test.ts`. Base `bc786bc`, sem commit próprio e com alterações anteriores preservadas. O modelo vigente permite um único dono, imutável pela administração de equipe; a partição legada do dono foi preservada, e os demais operadores têm partições próprias.
- **Limites:** a origem do aparelho perdido é desconhecida até que ele reconecte; o servidor não inventa pendências que não recebeu. Prazo e watermark locais detectam vencimento/retrocesso observado, mas não substituem relógio confiável em hardware. Turno em conflito continua bloqueado para conferência; não há aceite excepcional automático nem edição do fechamento original.
- **Próximo passo:** regressão completa/API/mobile/shared, tipos, bundle Android e relatório final com roteiro físico/external separado.

<a id="cp-20261102-014-revisao-da-regressao-e-responsividade-r3"></a>

## CP 20261102 014 Revisão da regressão e responsividade R3

- **Data:** 02/11/2026, 07h55, America/Sao_Paulo.
- **Etapa:** R3; revisão do CP 013 durante a regressão completa.
- **Estado:** correções locais concluídas, regressão final em preparação. Sem mudanças externas, APK, aparelho físico ou aceite humano.
- **Construído/corrigido:** revalidação HTTP aguarda a rede sem bloquear escritas offline do perfil ativo; somente a aplicação local dos resultados segura a fila de acesso. A alternância continua bloqueada durante a confirmação. Teste com resposta HTTP retida comprovou que o rascunho continua gravável e é preservado após a resposta.
- **Regressão inicial:** mobile 522/529 aprovados; sete falhas eram fixtures de autenticação anterior sem a nova autorização offline e expectativa antiga de enfileirar login durante commit. Fixtures agora indicam explicitamente a autorização simulada; a expectativa foi atualizada para recusar a alternância e permitir retry após o commit. Nenhuma exceção de produção foi criada para os testes. API 513/514 aprovados: um timeout de cinco segundos no teste de fila de e-mail durante execução concorrente, sem alteração no runtime da API nesta etapa; repetir isoladamente. Shared 170 aprovados; tipos dos três workspaces aprovados nessa rodada.
- **Validação dirigida posterior:** 82 testes em cinco arquivos mobile aprovados, incluindo as fixtures corrigidas, equipe/API/SQLite/navegador, recuperação, prazo offline e motor de sync. Teste adicional de roteamento permite consultar sync/alternar usuários quando um perfil requer reautenticação; sua regressão está na próxima rodada.
- **Arquivos:** `dados.ts`, testes de aparelhos/recuperação/equipe/fluxo, adapters e documentação do CP 013. Sem commit próprio, base `bc786bc`.
- **Limitações/pendências:** repetir regressão completa mobile e API com menor competição, conferir bundle/artefatos e relatório. Homologação em PostgreSQL independente e Android físico continua aberta.
- **Próximo passo:** consolidar a última regressão, marcar somente a implementação validada localmente e registrar a entrega com roteiro de homologação.

<a id="cp-20261102-015-entrega-local-de-sincronizacao-offline-e-recuperacao-r3"></a>

## CP 20261102 015 Entrega local de sincronização offline e recuperação R3

- **Data:** 02/11/2026, 08h01, America/Sao_Paulo.
- **Etapa:** R3, quarta entrega funcional — conclusão local dos CPs 012, 013 e 014.
- **Estado:** construída e validada localmente. Homologação externa, APK novo, Android físico e aprovação humana continuam pendentes. Nenhum serviço remoto foi alterado; o APK 0.1.5 de R0 foi preservado.
- **Entregue:** autorização offline de sete dias por empresa/loja/usuário/aparelho, retomada offline sem renovar prazo, bloqueio por vencimento/retrocesso observado do relógio, filas/rascunhos/turnos originais e sessões próprias, pausa durável, bloqueio de alternância durante confirmação/cobrança, revalidação de identidade/permissões antes do envio e invalidação isolada. Recebimento iniciado pode concluir sem autorizar novas operações. Revalidação lenta não bloqueia a escrita offline.
- **Recuperação e permissões:** redução de permissão financeira remove o cache alheio sem gerar delete remoto e preserva a outbox original; mudança de visibilidade reinicia o cursor para reaplicar a leitura autorizada. Resumo de pendentes/rejeitados/última sincronização/prazo por perfil, inclusive pausados, e caminho de alternância a partir da reautenticação. Conflito de fechamento explícito, exportação dos originais e encaminhamento à conferência/correção auditada; sem reabertura ou sobrescrita silenciosa. A data de sincronização completa não avança com rejeições.
- **Validação final local:** API **41 arquivos/514 testes**, mobile **57 arquivos/531 testes**, shared **16 arquivos/170 testes**, todos aprovados; **1.215 testes**. Tipos dos três workspaces aprovados. A primeira API concorrente teve um timeout na fila de e-mail; a regressão completa isolada passou sem alterar o runtime/teste da API. Mobile repetido após ajustes das fixtures e da responsividade. `git diff --check` aprovado.
- **Cenários comprovados:** Ana e Bruno alternam offline, reiniciam com filas/rascunhos preservados e reconectam em ordem inversa; ACK perdido repete o ID sem duplicar; revogação de um perfil preserva sua fila e não bloqueia os demais; vencimento durante parcela conserva recebimento; promoção/redução de gerente recompõe o cache autorizado; dois aparelhos de operadores diferentes e uma instalação adicional recuperam somente o confirmado, recebendo a pendência original somente se a origem reconectar. Regressões preservadas de 503 mudanças paginadas, venda antiga rejeitada, relógio divergente, transações/commit com falha e turnos imutáveis.
- **Compilação:** Android/Hermes, **1.910 módulos**; `builds/r3-bundle/_expo/static/js/android/entry-60c1bce1fcc88babc9ad0be1c719b365.hbc`, **5.141.844 bytes**, SHA256 `e1f6fc27060b561ed49f28dfeead369bf5b492b55f95cc2204a2a1f9fc942ed9`. Host `aladdin-pdv-api-homologacao.jicnzg.easypanel.host` e marcadores de autorização/resumo/conflito conferidos. Export com ferramentas de teste; não é APK nem execução física. Log em `builds/r3-export.log`.
- **Arquivos/evidências:** `apps/mobile/src/dados/{acessoOffline,dados,armazenamentoEscopo,vendas,hooks,syncTipos,syncAplicacao,syncNavegador}.ts[x]`, `sqlite/syncSqlite.ts`, serviço de sincronização, fluxo e telas de entrada/usuários/sync; testes de autorização offline, equipe/integração, aparelhos, recuperação e fluxo; [relatório R3](r3-sincronizacao-offline-recuperacao.md), procedimento de revisão, roadmap e este histórico. Evidências locais ignoradas em `builds/r3-{api,mobile,shared}-tests.json` e `builds/r3-validacao-local.json`. Base `bc786bc`; sem commit próprio e com alterações anteriores preservadas. Nenhuma migração/serviço novo nesta etapa.
- **Roadmap:** oito itens de implementação/teste R3 marcados com limite explícito de validação automatizada local; duas pendências de homologação externa/física abertas. R0–R2 não foram declaradas homologadas, R4–R7 continuam planejadas, e backlog de backup externo/alertas foi preservado.
- **Limitações:** PGlite/SQLite/HTTP local não substituem PostgreSQL independente, SecureStore nativo ou Android físico. Perfis legados sem registro de autorização exigem revalidação online antes de operar offline. Prazo local usa o relógio do aparelho; revogação remota é conhecida ao reconectar. O substituto desconhece quantidade e conteúdo nunca enviados pela origem perdida. Pendência de fechamento incompatível continua bloqueada para revisão, sem aceite excepcional automático ou descarte. Não há aceite humano registrado.
- **Próximo passo:** implantar R1–R3 em homologação, gerar APK conectado e executar o roteiro físico com dono e dois operadores, dois aparelhos, rede intermitente, disco cheio, SecureStore, reinício, conflito e recuperação; registrar evidência externa/física e aceite humano separadamente.


<a id="cp-20261102-016-base-transacional-de-gestao-r4"></a>

## CP 20261102 016 Base transacional de gestão R4

- **Data:** 02/11/2026, 08h43, America/Sao_Paulo.
- **Etapa:** R4, quinta entrega funcional solicitada; continuação do CP 015.
- **Estado:** avanço parcial construído e validado inicialmente em ambiente local. Sem deploy, APK, Android físico ou aceite humano. Alterações anteriores preservadas; sem commit próprio.
- **Construído:** contrato de gestão, migração `0010_keen_arclight.sql`, movimentos de estoque com abertura legada sem inventar autoria, baixa de venda transacional e saldo negativo explícito; cadastro não sobrescreve saldo existente. Devolução física referenciada e limitada à quantidade vendida. Clientes por loja, venda parcialmente fiada, recebimentos/estornos imutáveis e idempotentes com caixa receptor e rollback conjunto. Cadastro de lojas com novo vínculo do dono, limite de plano e relatórios por evento, loja, usuário, turno, período e meio, separando dívida, recebimento e gaveta; CSV compartilha o snapshot.
- **Arquivos:** `packages/shared/src/gestao.ts`, contratos/cálculo de caixa, schema/migração, `apps/api/src/rotas/gestao.ts`, serviços `estoque.ts`, `sync.ts` e `valoresVenda.ts`, registro de rotas e `apps/api/test/gestao.test.ts`.
- **Validações:** tipos da API aprovados; seis cenários API/PGlite aprovados, incluindo vendas e recebimentos concorrentes, replay, saldo negativo, devolução limitada, cancelamento de dívida, isolamento, limites, filtros e falha forçada na baixa/gaveta com rollback. Duas falhas iniciais eram fixtures (método inexistente do relógio e cartão já usado no teste grátis); corrigidas sem exceções no runtime.
- **Limitações/pendências:** interface e transporte mobile, comandos duráveis de gestão e revisão de cancelamentos/relatórios, testes de migração e integração SQLite, catálogo real e oferta ainda pendentes. Regressão completa e bundle não executados nesta fronteira. PostgreSQL independente e Android físico continuam abertos. Nenhum item R4 marcado concluído antecipadamente.
- **Próximo passo:** conectar as telas de estoque, clientes/fiado, relatórios e lojas; validar recuperação de respostas perdidas, mudança de perfil e persistência antes da regressão final.


<a id="cp-20261102-017-telas-comandos-duraveis-e-lojas-r4"></a>

## CP 20261102 017 Telas, comandos duráveis e lojas R4

- **Data:** 02/11/2026, 08h55, America/Sao_Paulo.
- **Etapa:** R4, continuação do CP 016; entrega parcial de integração mobile.
- **Estado:** construída e validada por cenários dirigidos locais. Sem deploy, APK, Android físico ou aceite humano.
- **Construído:** telas conectadas de estoque/movimentos, clientes/fiado, relatórios/CSV e lojas, acessíveis nos Ajustes; transporte validado por schema, comandos de gestão duráveis por perfil com retomada explícita e bloqueio financeiro até confirmação. Cadastro conectado deixa o saldo existente para a trilha de movimentos; fiado conserva a venda e a parcela de crédito no SQLite/navegador e na outbox. Histórico distingue venda com fiado e recebimento; total vendido inclui crédito concedido sem inflar a gaveta. Cadastro de filial cria vínculo do dono e a seleção usa o fluxo pessoal de OTP/perfis existente, com aparelho/estoque/Pix próprios da loja.
- **Oferta:** integração de pagamentos saiu dos recursos oferecidos, mantendo o identificador legível em contratos antigos. Pro descreve estoque, fiado, equipe, até três lojas e pagamentos manuais. Preços, política de gratuidade e credenciais não foram alterados.
- **Validações:** quatro cenários mobile/API/PGlite aprovados, com SQLite real e navegador: venda fiada offline, reinício, ACK perdido, baixa única/negativa, relatório sem dupla contagem; recebimento com resposta perdida, chave conservada após reinício e fechamento bloqueado até reaplicar o crédito; filial isolada, login por vínculo e pendência que permanece no perfil original. Tipos mobile passaram após geração das novas rotas; alterações finais de apresentação/datas ainda aguardam nova rodada.
- **Arquivos:** `src/telas/gestao/*`, rotas `app/gestao/*`/`app/ajustes/lojas.tsx`, backend/contratos, `dados.ts`, repositórios, formulários, histórico e `gestaoIntegracao.test.ts`; sem commit próprio, preservando alterações anteriores.
- **Limitações/pendências:** ampliar testes de migração, contratos/CSV, concorrência adversa e interface; finalizar filtros legíveis, validar catálogo externo com produtos reais, repetir regressão/tipos/bundle e documentar limites de homologação. Recebimentos e ajustes são online; vendas podem ficar pendentes offline. Saldos exibidos são confirmados, sem promessa de reserva global. Checklists R4 seguem abertos até consolidação da evidência.
- **Próximo passo:** revisão integrada, homologação técnica do catálogo possível neste ambiente e regressão completa; registrar amostra de campo/4G e Android físico separadamente.


<a id="cp-20261102-018-revisao-adversa-catalogo-e-regressao-r4"></a>

## CP 20261102 018 Revisão adversa, catálogo e regressão R4

- **Data:** 02/11/2026, 09h06, America/Sao_Paulo.
- **Etapa:** R4, revisão dos CPs 016 e 017.
- **Estado:** revisão integrada local; regressão final e bundle em preparação. Sem deploy, APK, Android físico ou aceite humano.
- **Correções:** produtos são aplicados antes das vendas no lote; produto desconhecido gera rejeição explícita e pode ser reenviado após cadastro, sem omitir a baixa. Unidade de estoque controlado é imutável; crédito da venda também permanece imutável no SQLite. Recebimento forjado pelo push do caixa é recusado. Relatório compara instantes numéricos, inclusive ISO com precisões distintas, mantém centavos negativos numéricos no CSV e neutraliza fórmulas em texto. Filtros de tela usam datas civis de Brasília, nomes de usuários/lojas e turnos, incluindo usuários sem turno; dono pode filtrar uma filial ou consolidar a empresa. Resultado exportado permanece o snapshot exibido mesmo após editar os controles.
- **Validação dirigida:** nove testes API de gestão aprovados; migração R4 e os cenários antigos de venda/pagamento passaram na rodada dirigida (45/46 antes de corrigir uma fixture de fechamento sem os metadados v2; os nove de gestão passaram após a correção). Nove testes mobile de telas/datas/integração aprovados; shared 172 aprovados. Tipos dos três workspaces aprovados antes do último ajuste de filtros.
- **Regressão inicial:** mobile 531/536 aprovados; cinco falhas no arquivo HTTP real passaram integralmente ao repetir com acesso a localhost, sem mudança no runtime. API 498/521 aprovados; 17 falhas de SMTP/acesso ao diretório temporário são compatíveis com as restrições do sandbox, e seis falhas eram fixtures antigas do novo campo nulo `fiado` e da política anterior de sobrescrever saldo no cadastro. Fixtures atualizadas para a política de movimentos; repetir toda a API com acesso local, sem alterar TLS/autenticação.
- **Catálogo externo:** `scripts/homologar-catalogo.mts` consultou três produtos públicos por HTTPS no Open Food Facts: Nutella 933 ms, Coca-Cola Original 236 ms e Coca Cola LT 350ml 231 ms. Segunda leitura pelo catálogo próprio: 1–2 ms, sem nova chamada externa. PGlite temporário; três leituras externas, nenhum dado enviado ao catálogo. Rede restrita primeiro demonstrou retorno manual por falha; a repetição com rede autorizada obteve os três nomes. Evidência em `builds/r4-catalogo-externo.json`.
- **Limites:** três produtos públicos não comprovam amostra de 100 itens físicos/cobertura de mercadinho, nem p95 em 4G. Não foi contratada fonte adicional. PostgreSQL independente, Android/SecureStore/exportação físicos e avaliação humana continuam abertos. Backups e serviços externos preservados.
- **Próximo passo:** executar regressão final com localhost, tipos, bundle rastreável, consolidar o relatório e marcar somente os itens comprovados.


<a id="cp-20261102-019-regressao-local-e-autoria-dos-relatorios-r4"></a>

## CP 20261102 019 Regressão local e autoria dos relatórios R4

- **Data:** 02/11/2026, 09h12, America/Sao_Paulo.
- **Etapa:** R4, consolidação da revisão do CP 018 antes da compilação final.
- **Estado:** implementação local e regressão aprovadas; bundle e relatório final pendentes. Sem deploy, APK, Android físico ou aceite humano.
- **Resultado:** API 43 arquivos/524 testes, mobile 60 arquivos/540 testes e shared 17 arquivos/172 testes aprovados (1.236). Tipos dos três workspaces e `git diff --check` aprovados. A execução com localhost resolveu as falhas ambientais de SMTP/HTTP e banco temporário sem mudar segurança, autenticação ou tempo limite dos testes.
- **Última revisão:** cancelamento/intervenção mantém o responsável financeiro no filtro e o autor em campo separado. Corrigido o caso em que o cancelamento do dono ficava ausente do relatório do operador original. Dez testes dirigidos de gestão aprovados depois desse ajuste, incluindo a nova evidência de autoria e as opções de filtro restritas ao operador. O teste adicional ainda não está contado nos 524 da regressão global.
- **Evidências:** `builds/r4-{api,mobile,shared}-tests.json`; contratos e CSV compartilhados, `apps/api/test/gestao.test.ts`, migração R4, integrações e telas mobile; [relatório R4](r4-gestao-catalogo-fiado-lojas.md). Sem commit próprio, base `bc786bc`; trabalhos anteriores preservados.
- **Limites/pendências:** catálogo de três produtos HTTPS é fumaça técnica, não amostra física de 100 itens nem p95 em 4G. Homologação em PostgreSQL independente, Android físico/compartilhamento/SecureStore e aceite humano continuam abertos. Relatório de eventos não inventa data/autor de cancelamentos legados sem evento detalhado.
- **Próximo passo:** compilar e conferir o bundle Android conectado, repetir as verificações afetadas pelo último ajuste e consolidar checklist/roteiro final com pendências explícitas.


<a id="cp-20261102-020-entrega-local-de-gestao-r4"></a>

## CP 20261102 020 Entrega local de gestão R4

- **Data:** 02/11/2026, 09h18, America/Sao_Paulo.
- **Etapa:** R4, quinta entrega funcional — consolidação dos CPs 016 a 019.
- **Estado:** implementação construída e validada localmente. Homologação de campo/externa, APK conectado, Android físico e aprovação humana pendentes. Nenhum serviço externo foi alterado e o APK 0.1.5 de R0 permanece preservado. Sem commit próprio; base `bc786bc`; trabalhos anteriores preservados.
- **Entregue:** estoque por movimentos identificados e baixa transacional, abertura legada sem reaplicar vendas/inventar autoria, reenvio idempotente, saldo negativo explícito, devolução física referenciada/limitada, ajuste assinado com motivo e edição de catálogo sem substituir saldo. Clientes/fiado com crédito original imutável, vencimento/saldo/histórico, recebimento parcial/total e estorno referenciado; dinheiro vinculado ao turno receptor, sem criar nova venda. Comandos duráveis por perfil, retomada após resposta perdida/reinício e proteção contra confirmação simultânea de uma venda fiada.
- **Relatórios/lojas:** filtros autorizados por período civil de Brasília, usuário, turno, meio, loja e consolidado da empresa pelo dono; categorias de venda, cancelamento, crédito, recebimento, devolução, suprimento, sangria, retirada, transferência, correção e diferença separadas. Responsável financeiro e autor da intervenção/cancelamento separados. CSV exporta o mesmo snapshot e filtros, com neutralização de fórmulas e centavos numéricos. Filiais com vínculo próprio do dono, limites transacionais, seleção pessoal por OTP e perfis/estoque/Pix/filas/caixas isolados. Oferta mantém pagamentos manuais e deixa de oferecer integração ainda não entregue.
- **Validação final:** API **43 arquivos/525 testes**, mobile **60 arquivos/540 testes**, shared **17 arquivos/172 testes**, todos aprovados — **1.237 testes**. Tipos dos três workspaces e `git diff --check` aprovados. Depois da regressão, oito dirigidos mobile comprovaram também confirmação simultânea/retomada e telas; dois dirigidos shared conferiram contrato/CSV com autoria. HTTP/SMTP local e banco temporário executados com acesso local, sem reduzir TLS/autenticação nem acrescentar exceções de runtime.
- **Cenários comprovados:** venda offline/reinício/ACK perdido em SQLite e navegador; saldo negativo após duas vendas e reenvio sem dupla baixa; lote com venda antes do cadastro e rejeição recuperável de produto desconhecido; rollback forçado de venda/estoque e recebimento/gaveta; recebimentos concorrentes sem ultrapassar saldo; recebimento em turno próprio, fechamento bloqueado até reaplicar confirmação; dívida imutável, estorno único, cancelamento somente após zerar recebimentos; negação de caixa/cliente/loja indevidos; migração preservando saldo positivo/negativo/nulo e registros antigos; filial e perfis isolados; relatório de outro período/turno receptor e cancelamento pelo dono no filtro do responsável original; CSV preservado após editar controles.
- **Catálogo externo:** três leituras HTTPS reais no Open Food Facts: Nutella 933 ms, Coca-Cola Original 236 ms e Coca Cola LT 350ml 231 ms; segunda leitura pelo catálogo próprio 1–2 ms, sem novas chamadas externas. Falha de rede preserva cadastro manual. Evidência técnica restrita, não valida a amostra física de 100 itens ou o p95 em 4G; item de homologação mantido aberto e nenhuma fonte adicional contratada.
- **Compilação:** Android/Hermes, **1.921 módulos**; `builds/r4-bundle/_expo/static/js/android/entry-7fdb718ae0f392e837bf1b0e5c342ca8.hbc`, **5.213.210 bytes**, SHA256 `aa9503fff5db36853533a32831a450a5ae08a08b62023a0092d4f33441d40c3b`. Host de homologação e marcadores de gestão/fiado/relatórios conferidos. Ferramentas de teste habilitadas; export não é APK nem execução física. Primeiro Hermes foi impedido de escrever no temporário do sandbox; a repetição com temporário dentro do workspace passou.
- **Arquivos/evidências:** contrato `packages/shared/src/gestao.ts`, contratos/cálculo/planos; schema e migração `0010_keen_arclight.sql`/snapshot/journal; `apps/api/src/servicos/estoque.ts`, sync/valores e `rotas/gestao.ts`; transporte/dados/repositórios e telas `apps/mobile/src/telas/gestao/*`, rotas `app/gestao/*` e `app/ajustes/lojas.tsx`, formulário/histórico/resumo de caixa. Testes de gestão, migração, integração/telas/datas e regressões; script `scripts/homologar-catalogo.mts`, [relatório R4](r4-gestao-catalogo-fiado-lojas.md), READMEs e roadmap. Artefatos locais ignorados em `builds/r4-*`; documentação versionável.
- **Roadmap:** sete itens de implementação R4 marcados com limite explícito de validação local; catálogo de campo/4G permanece parcial e dois itens externos/físicos foram acrescentados. R0–R3 não foram declaradas homologadas, R5–R7 permanecem planejadas. Backups locais, healthchecks e backlog de cópia externa/alertas preservados.
- **Limitações:** PGlite/SQLite/testes de tela e HTTPS público não substituem PostgreSQL independente, SecureStore/compartilhamento nativos, inventário físico ou Android real. Recebimentos/ajustes/clientes novos exigem rede; fiado offline usa cliente previamente carregado/selecionado. Saldos consideram somente operações confirmadas; não há reserva global offline. Estorno Pix/cartão é registro manual após devolução externa. Cancelamento comercial não repõe mercadoria nem devolve automaticamente a entrada. Histórico de cancelamento legado sem evento permanece legível sem data/autor inventados. Consultas de gestão leem o histórico confirmado e não constituem homologação de volume em produção. Não há aceite humano registrado.
- **Próximo passo:** implantar R1–R4 em homologação com backup preservado, validar concorrência em PostgreSQL independente, gerar APK conectado e executar o roteiro físico da gestão e das filiais; medir amostra de 100 produtos e p95 em 4G e registrar o aceite humano separadamente.

<a id="cp-20261102-021-suporte-e-privacidade-do-piloto-r5"></a>

## CP 20261102 021 Suporte e privacidade do piloto R5

- **Data:** 02/11/2026, 23h22, America/Sao_Paulo.
- **Etapa:** R5, sexta entrega solicitada; continuação do CP 020. Avanço parcial construído e validado localmente, sem deploy, APK novo, Android físico ou aceite humano.
- **Construído:** suporte autenticado pessoal, protocolo idempotente e fila durável por operador, consulta de respostas, pedido de análise de exclusão sem remoção automática, resumo técnico opcional com campos fechados, políticas versionadas acessíveis sem sessão/licença e exportação de dados confirmados autorizados por loja/operador. Limite de dez protocolos abertos e limpeza de concluídos há mais de 90 dias no startup/job diário/consulta. Arquivo nativo de exportação removido do cache após compartilhamento.
- **Arquivos:** contrato shared `suporte.ts`, tabela e migração aditiva `0011_condemned_unus.sql`/snapshot/journal; rotas e retenção API; serviço durável, tela/rota mobile, guarda de fluxo, ajustes/onboarding e particionamento pessoal. Base `bc786bc`; alterações anteriores preservadas; sem commit próprio.
- **Validação:** quatro testes API/PGlite e quatro mobile aprovados: concorrência/replay, isolamento, suspensão, exportação sem credenciais, pedido de exclusão sem perda, retenção, resposta perdida/reinício, falha de disco e mudança de perfil. Primeiras rodadas detectaram fixtures incorretas e serialização estrita de campos internos; corrigidas. Tipos finais/regressão ainda em execução. Logs `builds/r5-{api,mobile}-dirigidos.log`.
- **Limites:** suporte só funcionará conectado após deploy da migração/API. Atendimento manual exige operador responsável e execução do procedimento. Sem exclusão automática comercial, promessa de prazo ou homologação jurídica das políticas. ADB inicial falhou ao iniciar daemon no sandbox; não há evidência física. Auditoria npm externa bloqueada pela revisão automática por divulgação de metadados; autorização específica solicitada. Backup externo/alertas continuam no backlog; serviços e backups existentes preservados.
- **Roadmap:** R5 em implementação, checklist físico/externo permanece aberto. [Relatório](r5-piloto-backup-suporte.md).
- **Próximo passo:** concluir tipos/regressão, preparar artefato conectado sem ferramentas/simuladores e procedimentos verificáveis de piloto, backup, monitoramento e retorno compatível; registrar PostgreSQL e Android físico separadamente.

<a id="cp-20261102-022-isolamento-do-release-e-preparo-operacional-r5"></a>

## CP 20261102 022 Isolamento do release e preparo operacional R5

- **Data:** 02/11/2026, 23h31, America/Sao_Paulo.
- **Etapa:** R5, continuação do CP 021. Avanço parcial; sem deploy, APK novo, Android físico ou aceite humano.
- **Construído:** versão planejada 0.1.6/versionCode 7; configuração Metro separa implementações de release conectado das demos de backend, semente, catálogo, gateway/tokenização, formulário de cartão, relógio e diagnóstico. Ramos de zerar dados e simular scanner eliminados; offsets legados do relógio são ignorados. Gate verifica host, recursos de suporte, strings proibidas e grafo do source map. Script de APK copia/verifica fontes, inclui Metro e recusa usar assinatura de teste para produção.
- **Validação:** export Android/Hermes conectado aprovado e gate estático PASS, 4.250.432 bytes/1.882 fontes, SHA256 fa74e6e590da6add7c4d7cb760885788efbf4c915d86c336aad17ec575f6b52c. Dois cenários de isolamento/relógio aprovados. Tipos da fronteira de suporte aprovados; regressão completa atual em execução. Arquivos ignorados builds/r5-bundle*, r5-export.log e r5-release-testes.log. Não é APK nem execução física.
- **Operação:** ferramentas de comparação de snapshots R5, SQL agregado, HTTP sem sessão e inventário físico sem instalação acrescentadas; testes dessas ferramentas aguardam a regressão. Inventário ADB com permissão fora do sandbox retornou zero aparelhos em 23h27. Não há celular disponível nesta sessão.
- **Evidência externa:** conector confirmou agendamentos locais de produção/homologação ativos com sete cópias, bancos sem porta externa e destino R0 desativado. Homologação continua no commit R0 bc786bc; produção observada em 73fb42f0be54ba8a6a3649e614def16aee05955e, não implantado nesta tarefa. Configuração não comprova execução recente, worker saudável ou restauração atual. Não houve mutação externa; recursos de outros produtos preservados.
- **Limitações:** auditoria npm aguarda autorização específica após recusa automática; sem PostgreSQL independente ou restauração R5. Novo app requer API R1–R5 compatível antes de uso operacional. Backlog externo/alertas preservado.
- **Próximo passo:** concluir regressão em banco dedicado, testes operacionais e tipos, compilar APK interno rastreável se o ambiente permitir e consolidar roteiro físico/atendimento/retorno compatível. [Relatório](r5-piloto-backup-suporte.md).

<a id="cp-20261102-023-regressao-parcial-auditoria-e-roteiros-r5"></a>

## CP 20261102 023 Regressão parcial, auditoria e roteiros R5

- **Data:** 02/11/2026, 23h41, America/Sao_Paulo.
- **Etapa:** R5, continuação do CP 022. Avanço local/inspeção externa, sem deploy, APK final, Android físico ou aceite humano.
- **Construído:** roteiro físico F01–F19 vinculado ao APK/SHA/API e procedimento de suporte, acesso restrito a diagnóstico, retenção, exclusão sob análise, inspeção manual de jobs/e-mail/backup, restauração isolada e retorno compatível. Scripts recusam snapshots incompletos, tabela faltante, integridade divergente e simuladores no bundle; integridade de fiado e troca autorizada de aparelho ajustadas sem reescrever o roteiro histórico R0. CI inclui testes dessas ferramentas.
- **Testes:** mobile 62 arquivos/546 testes e shared 17 arquivos/172 testes aprovados. Duas ferramentas operacionais aprovadas. API em rodada liberada: 530/531; única falha era fixture que tentava liberar o drain de e-mail antes de aguardar a parada do novo job. Fixture passou a esperar seu início; regressão final em execução. Rodada restrita anterior apresentou também falhas de SMTP/HTTP/temporário, resolvidas com acesso local sem alteração de segurança. Tipos dos três workspaces aprovados antes desse ajuste final; diff sem erros.
- **Auditoria autorizada:** usuário autorizou explicitamente a consulta npm após a recusa automática inicial. Auditoria global de dependências sem dev: 15 avisos, incluindo dependências de ferramentas Expo. Análise das 86 dependências de produção API/shared no lock e 1.882 fontes do bundle não encontrou caminho alcançável de biblioteca com advisory direto. Essa é análise de alcance JS; não é auditoria global limpa nem cobre binários/imagem/Gradle. Relatórios em builds/r5-audit-*.json. Nenhum downgrade automático ou override incompatível aplicado.
- **HTTP externo:** produção e homologação /saude 200 e /dev ausente; /suporte/solicitacoes e /suporte/exportacao retornam 404, logo verificador R5 registra FAIL de compatibilidade. APIs saudáveis não foram declaradas compatíveis com R5. Nenhuma configuração/mutação externa realizada.
- **Roadmap:** três entregas locais adicionais marcadas; os nove itens originais físicos/externos continuam abertos. Cópia externa e alertas mantidos no backlog. [Relatório](r5-piloto-backup-suporte.md), [matriz física](roteiro-piloto-android.md), [operação](operacao-backup-suporte.md). Sem commit próprio; trabalhos anteriores preservados.
- **Próximo passo:** concluir regressão API/tipos, compilar/verificar APK interno e consolidar resultados; depois implantar a versão compatível e homologar PostgreSQL independente/restauração/Android físico com responsável pelo atendimento e aceite humano.

<a id="cp-20261102-024-regressao-aprovada-e-isolamento-da-tela-r5"></a>

## CP 20261102 024 Regressão aprovada e isolamento da tela R5

- **Data:** 02/11/2026, 23h43, America/Sao_Paulo.
- **Etapa:** R5, continuação/correção do CP 023. Construção e validação local; APK interno em compilação. Sem deploy, Android físico, PostgreSQL independente ou aceite humano.
- **Resultado:** API 45 arquivos/531 testes, mobile 62 arquivos/546 testes, shared 17 arquivos/172 testes aprovados — 1.249 na regressão global. Três testes adicionais da tela de suporte e dois das ferramentas operacionais também aprovados (1.254 verificações no conjunto). Tipos dos três workspaces e diff check aprovados. Rodada final API com localhost/temporário permitidos, sem relaxar TLS/autenticação.
- **Revisão:** tela limpa mensagens/resumo ao mudar de acesso e descarta resposta HTTP atrasada de outro operador, inclusive na mesma partição legada de dono; falha ao ler pendência local não gera rejeição não tratada no finally. Exclusão aparece como análise, diagnóstico vem desligado e compartilhamento não ocorre automaticamente. Job de retenção drena no shutdown e protege o logger; fixtures de startup atualizadas para aguardar esse drain.
- **Artefato em andamento:** compilação interna 0.1.6/versionCode 7 autorizada e iniciada na cópia curta C:/p, com inventário de fontes e verificação de assinatura/bundle. O export do CP 022 é evidência daquele instante; o APK final deve usar os fontes revisados e terá seu próprio hash. Não registrar APK concluído antes da verificação.
- **Arquivos/evidências:** builds/r5-{api,mobile,shared}-tests.json, r5-api-regressao-final.log, r5-suporte-tela.log, r5-operacao-tests.log e r5-tipos.log; src/telas/suporte/Suporte.tsx, test/suporteTela.test.ts e fixtures/jobs API. Sem commit próprio, base bc786bc, alterações anteriores preservadas.
- **Pendências:** APIs remotas continuam sem rotas R5; suporte conectado depende de deploy/migração. Sem aparelho no ADB. Nova restauração PostgreSQL, amostra/4G, turno físico, responsável pelo atendimento, política formal e retorno externo continuam abertos. Backups locais/healthchecks e backlog externo/alertas preservados.
- **Próximo passo:** concluir e inspecionar APK, consolidar manifesto/relatório/roadmap e registrar os limites da homologação externa/física.

<a id="cp-20261102-025-apk-interno-e-entrega-local-r5"></a>

## CP 20261102 025 APK interno e entrega local R5

- **Data:** 02/11/2026, 23h55, America/Sao_Paulo.
- **Etapa:** R5, sexta entrega solicitada; consolidação dos CPs 021–024. Implementação e APK interno construídos/validados localmente. Etapa completa continua em homologação externa/física, sem aceite humano.
- **Entregue:** suporte pessoal autenticado e durável com protocolo idempotente, limite de abertos, resumo técnico opcional/schema fechado, exportação autorizada, pedido de análise de exclusão sem apagar dados, políticas sem sessão/licença e retenção de concluídos há mais de 90 dias. Revisão final retira SQL/params dos erros internos para proteger mensagens pessoais. Roteiros de atendimento/incidente/monitoramento manual/retorno compatível, matriz física F01–F19 e ferramentas de restauração/inventário/release acrescentados. Serviços usam nomes pdv-; nenhum serviço remoto foi criado/alterado.
- **Regressão:** API 45 arquivos/531 testes, mobile 62 arquivos/546 testes, shared 17 arquivos/172 testes aprovados (1.249 globais). Revisão final: 56 testes API dirigidos aprovados, com um caso novo de log sem dados pessoais; três casos novos da tela e dois das ferramentas operacionais aprovados. Total distinto 1.255, sem somar reexecuções. Tipos dos três workspaces, diff e sintaxe de PowerShell/CLIs JS aprovados. PostgreSQL de regressão foi PGlite local, com SQLite real no mobile; não há comprovação em PostgreSQL independente.
- **APK:** builds/pdv-homologacao-0.1.6.apk, 74.688.295 bytes, versão 0.1.6/versionCode 7, pacote br.com.pdv.mobile.homologacao, minSdk 24/target 36, ARM32/ARM64. Gradle SUCCESS em 6m45s, 657 tarefas; daemon encerrado. Assinatura APK v2 válida Android Debug, certificado SHA256 fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c. Uso interno, não assinatura de distribuição. APK SHA256 e6170b3b7e5fd2e40efdcff8d832fc5167baed3482c403bfadbeb9f757bcb2ff.
- **Bundle exato do APK:** 4.251.352 bytes, SHA256 c067903946342ce792b09bf1c03ab4c56eefc26b33b98008747cd574cc2329a2; host de homologação/recursos de suporte presentes e simuladores/ferramentas ausentes. Source map do build, 1.882 fontes, gate PASS. Metadados, assinatura, manifesto e verificações em builds/pdv-homologacao-0.1.6-*. Inventário 291 arquivos: origem atual sem divergências; prebuild alterou somente o script android do package.json na cópia C:/p. Locks diferem por seis dependências exclusivas da API; versões/integridade de todos os pacotes comuns iguais. APK anterior preservado.
- **Dependências:** consulta npm autorizada pelo usuário; 15 avisos globais, sem advisory direto alcançável encontrado nas 86 dependências API/shared e nas 1.882 fontes JS do APK. Não é auditoria global limpa, não cobre Gradle/binários/imagem e não elimina o saneamento das ferramentas. Sem alterações de versões/override de dependências.
- **Evidências externas e limites:** APIs saudáveis (/saude 200; /dev 404), mas suporte/exportação R5 ainda 404; verificador de compatibilidade FAIL e manifesto registra rotaSuportePresente=false. Homologação permanece no commit R0 bc786bc; produção observada em 73fb42f0be54ba8a6a3649e614def16aee05955e, não implantado nesta tarefa. Agendamentos locais ativos com sete cópias e PostgreSQL sem porta externa, destino R0 desativado/volume mantido. Não comprova execução recente ou restauração atual. ADB sem aparelhos; sem Android físico, OTP externo novo, SecureStore/compartilhamento nativos, amostra/4G, retorno compatível externo, CI remoto novo ou responsável/escala de atendimento definidos.
- **Roadmap/documentação:** três itens locais marcados; os nove itens originais físicos/externos permanecem abertos. [Relatório final R5](r5-piloto-backup-suporte.md), [roteiro físico](roteiro-piloto-android.md), [operação](operacao-backup-suporte.md), READMEs e revisão de pendências atualizados. Resumo sanitizado builds/r5-validacao-local.json. Sem commit próprio, base local bc786bc, alterações anteriores preservadas. Cópia externa e alertas continuam no backlog autorizado, sem bloquear MVP; backups/healthchecks existentes preservados.
- **Próximo passo:** implantar a versão compatível R1–R5 em homologação com backup preservado, executar PostgreSQL dedicado/CI e restauração isolada atual; conectar pelo menos dois celulares e instalação substituta, designar atendimento e executar F01–F19 com este APK/SHA. Registrar evidência externa/física e aceite humano separadamente. Não iniciar operação comercial com o APK antes dessa homologação.

<a id="cp-20261103-026-revisao-de-prontidao-para-r6"></a>

## CP 20261103 026 Revisão de prontidão para R6

- **Data:** 03/11/2026, 00h02, America/Sao_Paulo.
- **Etapa/estado:** auditoria das pendências R0–R5 e do critério de entrada em R6, complementando o CP 025. Homologação acumulada ainda aberta; R6 planejada, sem critério de entrada atendido. Não há aceite humano registrado.
- **Construído:** quadro por etapa e ordem de fechamento no início do roadmap, com distinção entre implementação local, homologação externa, Android e aceite. R6 passa a exibir explicitamente a dependência não satisfeita. O APK cumulativo evita interpretar os itens antigos como obrigação de gerar um artefato por etapa. Nenhum checkbox funcional foi promovido a concluído.
- **Evidências revistas:** relatórios R0–R5, restauração R0, CPs recentes até 025, matriz F01–F19, operação/suporte, revisão de conflitos, workflow CI e artefatos/manifesto locais. Os 19 cenários físicos permanecem PENDENTE; não foram executados nesta revisão. Os 1.255 casos distintos são o resultado histórico do CP 025, não uma nova execução.
- **Validação externa somente de leitura:** painel confirmou o commit configurado de homologação `bc786bc86abac934754ee1dd35d8524f9c04c9c1` e implantação automática desativada. Em 02/11/2026, 23h59min56s, verificador HTTPS retornou FAIL de compatibilidade: saúde 200, rota de teste 404, suporte/solicitações e suporte/exportação 404, esperados 401. A tentativa inicial no sandbox falhou em DNS; repetição com rede permitida concluiu. JSON sanitizado em `builds/pre-r6-http-homologacao.json`. Não houve consulta de mensagens pessoais, envio de e-mail ou mutação externa.
- **Validação local:** SHA256 recalculado do APK 0.1.6 igual a `e6170b3b7e5fd2e40efdcff8d832fc5167baed3482c403bfadbeb9f757bcb2ff`; inventário de 291 fontes conferido por SHA256, zero divergências. Conferidos 49 links locais nos dois documentos, nenhum destino ausente; âncoras da revisão/checkpoint presentes. `git diff --check` aprovado nas alterações rastreadas; documentos novos conferidos diretamente. Sem alteração de aplicação e sem repetição das suítes.
- **Pendências materiais:** API compatível/migrações, PostgreSQL independente e CI da versão candidata; ciclo físico financeiro/isolamento/offline, restauração do schema atual e instalação substituta; resolução operacional de conflitos que mantêm reserva bloqueada e tratamento comercial de vendas fora da janela offline; catálogo/4G, atendimento, políticas e verificações operacionais existentes. Ausência de evidência não foi registrada como defeito observado. Duração/amostra de piloto estável ainda precisam ser definidas e registradas.
- **Arquivos/versão:** `docs/roadmap-app-completo.md`, `docs/checkpoints-roadmap.md` e JSON local ignorado. Base local `bc786bc`, candidato Android 0.1.6/versionCode 7; sem commit próprio. Alterações de outros trabalhos, backups, healthchecks e serviços preservados. Cópia externa e alertas seguem no backlog e não bloqueiam MVP.
- **Próximo passo:** fixar uma versão rastreável R1–R5, validá-la em PostgreSQL dedicado/CI e preparar implantação em homologação com backup preservado; depois executar os roteiros físicos e registrar aceite separadamente. Não avançar a R6 com o piloto ainda sem evidência de estabilidade.

<a id="cp-20261103-027-candidato-real-sem-fallbacks-simulados"></a>

## CP 20261103 027 Candidato real sem fallbacks simulados

- **Data:** 03/11/2026, 00h21, America/Sao_Paulo.
- **Etapa/autorização:** R0–R5, continuação do CP 026. Usuário autorizou preparar/validar a versão conectada e homologação para testar no próprio celular com produto real, removendo mocks possíveis. Sem avanço de R6 ou aceite físico presumido.
- **Construído:** candidato 0.1.7/versionCode 8; scanner usa só câmera/digitação, sem imagem, EANs ou botões de leitura simulada. Catálogo demo e atraso artificial movidos integralmente para módulo excluído pelo Metro conectado; substituto recusa consulta sem API. Nenhum ambiente assume demo silenciosamente, nem no desenvolvimento; perfis conectados recusam ferramentas de teste. API/fábrica assumem billing disabled, simulador exige configuração explícita e continua proibido em produção. Build de homologação passa a interromper se suporte remoto for incompatível.
- **Preservado:** testes e demo legada ficam explicitamente separados; gateway/tokenização, semente, backend local, relógio artificial e diagnóstico já eram substituídos no grafo conectado. Pagamentos reais continuam manuais e acesso sem cobrança; não se implementou provedor R6/R7 nem apagou dados de demo/contas.
- **Validações:** tipos dos três workspaces aprovados. Mobile 550 casos distintos aprovados no conjunto: 545 na rodada restrita e os cinco HTTP/localhost aprovados na repetição permitida; falhas da primeira rodada não foram tratadas como sucesso. Testes API dirigidos de configuração/bootstrap: 25 aprovados. Uma regressão inicial de logging da demo foi corrigida preservando o comportamento no módulo excluído do APK. `git diff --check` aprovado; logs/JSON em `builds/piloto-real-*`. Sem PostgreSQL independente, APK novo ou teste físico neste registro.
- **Externo:** painel confirmou somente leitura em `pdv-api-homologacao`: commit R0, auto deploy desativado, runtime production, SMTP e jobs ativos, billing disabled. Solicitado backup `pdv-pre-piloto-real-20261103` no agendamento existente e banco `pdv_homologacao`; retorno sem erro não comprova arquivo final/restauração. Produção preservada.
- **Arquivos/versão:** `apps/mobile/app.json`, `config/ambiente.js`, scanner/ferramentas/catálogo/release e testes, `apps/api/src/{billing,configuracao}.ts`, testes de configuração/bootstrap, `scripts/build-android.ps1`, README e roadmap. Base local `bc786bc`, ainda sem novo commit; conjunto anterior R1–R5 preservado para versão rastreável.
- **Próximo passo:** publicar candidato em branch exclusiva, executar workflow de validação com PostgreSQL dedicado e imagem, comprovar backup e implantar apenas a homologação; gerar/verificar APK 0.1.7 e roteiro de um produto. Registrar separadamente restauração, OTP externo e resultado físico do usuário.

<a id="cp-20261103-028-snapshot-backup-e-correcao-das-fixtures-postgresql"></a>

## CP 20261103 028 Snapshot, backup e correção das fixtures PostgreSQL

- **Data:** 03/11/2026, 00h28, America/Sao_Paulo.
- **Etapa/estado:** R0–R5, continuação do CP 027; validação externa parcial, antes do deploy. Android físico e aceite permanecem pendentes.
- **Versão rastreável:** conjunto cumulativo publicado em `codex/pdv-homologacao-real`, commit `43efe1108addbce77b0f1e46c4656f2d23792e34` (190 arquivos, incluindo entregas anteriores preservadas). Main e branch de produção não foram promovidas. Fonte/auto deploy da homologação ainda não alterados.
- **Backup comprovado:** painel de `pdv-postgres-homologacao` mostrou `pdv-pre-piloto-real-20261103`, arquivo `aladdin/pdv-postgres-homologacao/2026-11-03T03:20:33.050Z.sql.gz`, 11,2 kB, Success em 03/11/2026 00h20min33s local. Preserva schema anterior R0; não comprova restauração R5. Consulta pelo navegador porque o conector não expõe arquivo/log do backup; nenhuma restauração ou exclusão foi acionada. Idioma alterado acidentalmente durante navegação foi imediatamente restabelecido em PT.
- **CI externo:** [execução 41571846646](https://github.com/romulosutil/prisma-pdv-app/actions/runs/41571846646), workflow_dispatch, confirmou tipos, ferramentas operacionais e shared. API em PostgreSQL 17/pdv_test dedicado: 586/591 aprovados, cinco falhas; mobile/imagem não chegaram a executar. Esse CI está FAIL e não autoriza implantação.
- **Correção:** duas expectativas ainda exigiam mock por padrão; duas comparações de venda não incluíam `fiado`; corrida de mudança de papel presumiu que operador não pode vender. O cenário agora revoga explicitamente `vender` com lista vazia durante o lock, mantendo ACK anterior, rejeição da venda nova e snapshot sem alteração. Não houve mudança de regra de autorização ou código runtime para satisfazer o teste.
- **Validação local posterior:** quatro arquivos/23 testes API dirigidos aprovados em PGlite, HTTP local permitido; casos exclusivos PostgreSQL exigem repetição externa. `git diff --check` aprovado. Logs `builds/piloto-real-ci-falha.log` e `piloto-real-api-correcao-fixtures.log`; script HTTP técnico em `builds/homologar-piloto-real.mts` preparado, ainda não executado contra o serviço.
- **Arquivos:** quatro testes API (`acessoLiberado`, `dev`, `syncOrigem`, `syncSessao`), roadmap e este histórico. Correção ainda sem commit no instante do registro; candidato app 0.1.7/versionCode 8. Mocks dos testes continuam explícitos; nenhum seed foi inserido em conta do usuário.
- **Próximo passo:** publicar as fixtures corrigidas, repetir workflow completo; somente após PASS implantar homologação com o backup preservado. Validar HTTP autenticado em contas técnicas isoladas, sem enviar e-mail, e produzir o APK para teste físico do usuário. Produção, backups locais e backlog externo/alertas preservados.

<a id="cp-20261103-029-ci-postgresql-e-bundle-conectado-aprovados"></a>

## CP 20261103 029 CI PostgreSQL e bundle conectado aprovados

- **Data:** 03/11/2026, 00h34, America/Sao_Paulo.
- **Etapa/estado:** R0–R5, continuação do CP 028. Validação externa do candidato aprovada; deploy de homologação/APK/físico ainda não realizados neste registro.
- **Versão:** `9fa944aaf4a4f30f4d5e42eab30092caa8e865b7`, branch exclusiva `codex/pdv-homologacao-real`; correções do CP 028 publicadas. Fontes runtime do app/API iguais ao snapshot 43efe11; somente fixtures/documentação mudaram nesse commit.
- **CI:** [41572485129](https://github.com/romulosutil/prisma-pdv-app/actions/runs/41572485129), workflow_dispatch, status completed/success. API 45 arquivos/591 testes em PostgreSQL 17 dedicado `pdv_test`, mobile 63 arquivos/550 testes incluindo SQLite, shared 17 arquivos/172 testes, duas ferramentas operacionais, tipos dos três workspaces, build Docker e isolamento da imagem aprovados. Total de casos das três suítes: 1.313, mais duas ferramentas. Primeiro CI FAIL preservado no CP 028; não foi omitido ou promovido a sucesso. Job Deploy validated main foi skipped, sem promoção da produção.
- **Bundle conectado:** export Android/Hermes 0.1.7 aprovado, 4.249.060 bytes, SHA256 `b6a3f857e81f8651c86ca8bbdf9ecd893f6ff605d7c70d1295ec456388c7fa9a`, 1.882 fontes, gate PASS; scanner real presente e implementações demo excluídas conforme verificador. Export não é APK nem execução física. Evidências `builds/piloto-real-{ci-aprovado.log,export.log,bundle-verificacao.json}` e diretório `piloto-real-bundle`.
- **Físico:** ADB consultado em 00h33 retornou zero aparelhos autorizados; não houve instalação ou coleta de dados pessoais. Roteiro do primeiro produto real acrescentado à matriz física, com câmera/cadastro manual, preço próprio, pagamento manual, sync/reinício/offline e contagem de caixa; todos os resultados físicos continuam pendentes.
- **Roadmap:** item de regressão dedicada/CI em R5 concluído com a evidência externa correspondente. Outros itens físicos/operacionais continuam abertos. Sem alteração de aplicação depois do CI; mudanças documentais locais em roadmap/checkpoints/roteiro.
- **Limites/próximo passo:** backup pré-deploy comprovado no CP 028; agora atualizar somente fonte/identificação de catálogo da homologação e implantar o SHA aprovado. Revalidar rotas e fluxo autenticado, gerar APK exato 0.1.7 com assinatura/hash/inventário. Restauração do schema atual, OTP externo novo, testes físicos e aceite humano continuam separados. Produção observada antes da mudança em `73fb42f0be54ba8a6a3649e614def16aee05955e`, preservada; backup externo/alertas permanecem no backlog.

<a id="cp-20261103-030-api-implantada-e-divergencia-real-de-relogio"></a>

## CP 20261103 030 API implantada e divergência real de relógio

- **Data:** 03/11/2026, 00h40, America/Sao_Paulo.
- **Etapa/estado:** R0–R5, continuação do CP 029. API externa compatível implantada; fluxo financeiro externo ainda FAIL, APK novo não liberado.
- **Implantado:** somente `aladdin/pdv-api-homologacao`, fonte na branch exclusiva `codex/pdv-homologacao-real`, commit aprovado `9fa944aaf4a4f30f4d5e42eab30092caa8e865b7`. Backup pré-deploy preservado. Em 00h36min46s, verificador HTTPS PASS: saúde 200, rota de teste 404, duas rotas suporte 401 sem sessão. Ambiente production/SMTP/jobs/billing disabled preservado; produção não promovida.
- **Revisão automática:** atualização opcional de `OFF_USER_AGENT` recusada por substituir o ambiente completo e retransmitir senha SMTP/URL do banco/chaves de e-mail sem autorização específica desse payload. Não houve alternativa indireta, repetição ou mudança dessas variáveis; deploy prosseguiu com ambiente existente. Identificação operacional do catálogo segue pendente, sem impedir a consulta real observada.
- **Smoke autenticado:** em contas técnicas isoladas e com destinatários `example.invalid`, sem solicitar/enviar e-mail, comprovados quatro grupos: duas contas vazias/liberadas/sem cartão, equipe/lojas/suporte, uma reserva vencedora entre duas simultâneas com replay estável e EAN `7894900010015` retornado pelo Open Food Facts real. Nenhum dado foi inserido na conta do usuário. Sessões técnicas encerradas ao final; registros técnicos preservados, sem apagar dados.
- **Falha encontrada:** venda logo após abertura rejeitada `caixa_invalido`. Às 00h38, cabeçalho Date do servidor estava aproximadamente 26 segundos à frente do computador; a API exige venda não anterior à abertura real. Dois resultados FAIL e o payload original permanecem em evidências locais; IDs/datas não foram alterados para obter aceite. Não se tratou consulta externa/smoke parcial como piloto financeiro aprovado.
- **Evidências/arquivos:** `builds/piloto-real-http-homologacao.json`, `piloto-real-http-autenticado{,-tentativa1}.json`, log e script HTTP técnico; roadmap/checkpoints/roteiro locais atualizados. CI anterior continua válido para seu SHA, mas não comprova esse cenário de relógio. Sem APK novo, Android físico, OTP externo novo, restauração atual ou aceite.
- **Próximo passo:** acrescentar referência de hora informada pela API e sincronização do relógio conectado para novas operações, preservando imutabilidade e a detecção de retrocesso offline. Testar ordem de respostas, persistência/reinício e venda imediata após reserva; repetir CI/deploy e o smoke antes de compilar/liberar o APK 0.1.7.

<a id="cp-20261103-031-hora-real-da-api-no-app-conectado"></a>

## CP 20261103 031 Hora real da API no app conectado

- **Data:** 03/11/2026, 00h47, America/Sao_Paulo.
- **Etapa/estado:** correção R3/R5 após a falha externa do CP 030. Implementada e validada localmente; CI/deploy novos e APK ainda pendentes.
- **Construído:** API envia `x-pdv-agora` no onSend com precisão de milissegundos. BackendHttp captura instante de recepção antes de consumir corpo e só fornece hora após status/contrato válidos; resposta de erro, corpo inválido ou header inválido não são fonte de tempo. Release conectado persiste referência real servidor/aparelho em chave própria, preserva deslocamento ao reiniciar e ignora o relógio artificial da demo. Amostra antiga não substitui nova; flutuação de latência até cinco segundos não causa retrocesso aparente, e diferença maior retorna à fonte real em vez de perpetuar salto do aparelho. Retrocesso offline continua detectável. A demo mantém seu relógio explícito separado pelo Metro.
- **Imutabilidade:** ajuste afeta apenas a geração de instantes futuros, sem percorrer, modificar, retaggear ou descartar vendas/filas existentes. Não se removeu a validação de caixa anterior/fechado na API para obter PASS. Gate do release exige marcador da hora precisa; verificador HTTP e script de APK exigem API com essa referência antes de liberar o artefato.
- **Validações:** tipos dos três workspaces aprovados; quatro arquivos/56 testes mobile dirigidos aprovados, incluindo seis casos novos de referência HTTP real, persistência/reinício, respostas antigas, latência, salto grande, falha de disco e recusa de resposta inválida. API `dev.test.ts`: cinco testes aprovados, incluindo referência precisa. Duas ferramentas operacionais aprovadas. `git diff --check` aprovado; logs `builds/piloto-real-relogio-*`. Testes usam tempos/HTTP controlados explicitamente e não constituem homologação externa da correção.
- **Retificação do CP 030:** as duas tentativas FAIL e seus resultados foram preservados; a primeira não registrou motivo detalhado, e a segunda registrou ID/rejeição. O roteiro não guardou o payload completo dessas vendas técnicas rejeitadas, portanto a frase anterior sobre payload preservado era excessiva. Nada foi alterado/reaplicado sob outro ID para fazer essas vendas passarem; os registros aceitos das contas técnicas continuam no servidor. O novo roteiro deve guardar o payload técnico antes de enviar e usar o mesmo relógio conectado do app para uma nova execução independente.
- **Arquivos/versão:** `apps/api/src/servidor.ts` e teste; `apps/mobile/src/{servicos/backendHttp,dados/dados,dados/relogio,release/relogio}.ts`, `releaseConectado.test.ts`; três verificadores/build e teste operacional; roadmap/checkpoints/roteiro. App segue candidato 0.1.7/versionCode 8, ainda sem artefato novo; base publicada 9fa944a, correção ainda sem commit neste registro.
- **Próximo passo:** publicar correção, repetir CI completo/PostgreSQL/SQLite, atualizar somente homologação e repetir smoke com BackendHttp/relógio real do release. Somente após o fluxo financeiro externo passar, compilar/verificar APK para o teste de produto real no celular do usuário. Produção e credenciais preservadas; autorização opcional de ambiente recusada continua sem execução.

<a id="cp-20261103-032-ci-da-hora-real-e-backup-r5-aprovados"></a>

## CP 20261103 032 CI da hora real e backup R5 aprovados

- **Data:** 03/11/2026, 00h53, America/Sao_Paulo.
- **Etapa/estado:** R3/R5, continuação do CP 031. Correção validada externamente no CI, antes da segunda implantação. Sem APK novo/Android físico/aceite.
- **Versão:** `a987c31c757891d911c7e201e97fbce60eaacc2c`, branch exclusiva `codex/pdv-homologacao-real`, app candidato 0.1.7/versionCode 8. Fonte da homologação conferida antes da implantação, ainda no 9fa944a e auto deploy false.
- **CI final da correção:** [41574379311](https://github.com/romulosutil/prisma-pdv-app/actions/runs/41574379311), completed/success no SHA a987c31: API 45 arquivos/592 testes em PostgreSQL 17 dedicado, mobile 63 arquivos/556 testes incluindo SQLite, shared 17 arquivos/172 testes, duas ferramentas, tipos, imagem Docker e isolamento aprovados. São 1.320 casos nas três suítes, além das duas ferramentas. Deploy validated main skipped, sem promoção da produção.
- **Backup atual:** painel confirmou `pdv-schema-r5-pre-hora-real-20261103`, arquivo `aladdin/pdv-postgres-homologacao/2026-11-03T03:49:40.967Z.sql.gz`, 17 kB, Success às 03:49:41 UTC informadas pelo servidor. Contém schema R5 e contas técnicas; não representa restauração/reconciliação validada. Backup anterior e agendamento existentes preservados.
- **Export da correção:** Android/Hermes conectado, 4.252.956 bytes, SHA256 `f4def92ec5aad3348fee4bddae21d3d7d4102df7a27a9a43276fef0cea863159`, 1.882 fontes; gate PASS, incluindo referência `x-pdv-agora`. Evidências `builds/piloto-real-ci-relogio-aprovado.log`, `piloto-real-bundle-relogio-verificacao.json` e export. Não é APK nem execução física.
- **Roteiro HTTP:** atualizado para usar a classe real de relógio do release com BackendHttp, guardar nova mutação técnica antes do envio e manter as tentativas rejeitadas anteriores separadas. Ainda não executado contra a API corrigida; nenhum ID/payload antigo será alterado para obter aprovação.
- **Roadmap:** item de regressão dedicada/CI novamente concluído para o SHA atual. Outras homologações e operação comercial continuam abertas.
- **Próximo passo:** implantar a987c31 somente em homologação com ambiente intacto, exigir header de hora precisa/rotas compatíveis e repetir fluxo financeiro HTTP; se aprovado, compilar/verificar o APK 0.1.7 para o usuário testar o produto real no celular.

<a id="cp-20261103-033-fluxo-financeiro-externo-aprovado"></a>

## CP 20261103 033 Fluxo financeiro externo aprovado

- **Data:** 03/11/2026, 00h54, America/Sao_Paulo.
- **Etapa/estado:** R0–R5, continuação do CP 032. Construção e validação externa HTTP aprovadas; APK em preparação e Android físico/aceite ainda pendentes.
- **Implantação:** correção `a987c31c757891d911c7e201e97fbce60eaacc2c` aplicada somente em `pdv-api-homologacao`, preservando ambiente, credenciais, banco/volumes e backups. CI do SHA aprovado no CP 032. Produção não promovida.
- **HTTP:** `verificar-operacao.mjs` PASS em 00h53min57s: saúde/banco 200 com referência precisa `x-pdv-agora`, desenvolvimento 404 e duas rotas suporte 401 sem sessão. Evidência `builds/piloto-real-http-hora.json`.
- **Smoke autenticado real:** sete grupos PASS com BackendHttp e relógio do release, em duas contas técnicas `example.invalid`, sem e-mail enviado ou acesso à conta do usuário: cadastro vazio/liberado/sem cartão; contratos equipe/lojas/suporte; uma reserva entre duas concorrentes e replay da abertura; EAN 7894900010015 via Open Food Facts; produto/venda/estoque/reenvio sem duplicação; entrada/sangria/retirada idempotentes com R$ 17,50 e isolamento entre empresas; fechamento/relatório/exportação autenticada. Venda R$ 7,00 e estoque de duas para uma unidade; preço/quantidade são dados do roteiro técnico, sem cobrança bancária.
- **Relógio:** diferença observada de 25.916 ms; hora de geração da venda 03:54:32.986 UTC, abertura 03:54:32.809 UTC informada pelo servidor. Venda criada uma vez já após receber referência precisa; enviada e reenviada com o mesmo ID/payload. Tentativas técnicas rejeitadas anteriores não foram editadas/reaplicadas. Nova mutação guardada antes do envio em `builds/piloto-real-venda-original.json`; resultados/log/script em `piloto-real-http-autenticado.*` e `homologar-piloto-real.mts`. Sessões técnicas encerradas, sem excluir os registros dessas contas.
- **Limites:** smoke não comprova OTP externo novo, uso de dois operadores da mesma loja no celular, SecureStore, câmera física, atualização/offline nativos, restauração R5 ou aceite humano. Credencial/identificação externa opcional continua intacta após recusa do CP 030. Backups/healthchecks e backlog externo/alertas preservados.
- **Próximo passo:** compilar APK interno 0.1.7/versionCode 8 com estes fontes e API, verificar assinatura/manifesto/bundle/inventário e fornecer o roteiro curto do produto real ao usuário; registrar resultado físico somente quando executado por ele.

<a id="cp-20261103-034-apk-real-017-pronto-para-teste-no-celular"></a>

## CP 20261103 034 APK real 0.1.7 pronto para teste no celular

- **Data:** 03/11/2026, 01h06, America/Sao_Paulo.
- **Etapa/estado:** R0–R5, entrega solicitada após CP 026 e continuação dos CPs 027–033. Candidato conectado construído e validado localmente/por CI/HTTP externo; teste físico e aceite pelo usuário ainda pendentes. R6 não iniciada.
- **Artefato:** `builds/pdv-homologacao-0.1.7.apk`, 74.689.899 bytes, SHA256 `5d9d543544c1b679ceb1de2c4234137e3bc061f297ba929898fa187d35df8429`; PDV Homologação, pacote `br.com.pdv.mobile.homologacao`, versão 0.1.7/versionCode 8, minSdk 24/target 36, ARM32/ARM64. Gradle SUCCESS em 6m35s, 657 tarefas (629 executadas/28 atualizadas); daemon exclusivo em IDLE conferido e encerrado após build. APKs anteriores preservados.
- **Assinatura/inventário:** APK Signature Scheme v2 válida, Android Debug, certificado SHA256 `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c`, igual ao interno 0.1.6. Uso de homologação, sem assinatura de distribuição. Manifesto/metadados/hash conferidos; 291 fontes atuais por SHA256, zero divergências. Manifesto vincula API a987c31, CI e mantém Android/aceite pendentes.
- **Bundle exato embarcado:** 4.252.956 bytes, SHA256 `4a886e07c3131359a2c9a9a64cb0a4a8174ce2750d22b1e3cb98b7b85bed205c`, 1.882 fontes, gate PASS (host/hora precisa/suporte e ausência de simuladores/fontes demo). Export independente do CP 032 tem hash próprio; não foi apresentado como o bundle exato do APK.
- **Comportamento entregue:** câmera/digitação reais, sem imagem ou leitura simulada; ambiente sempre explícito e ferramentas recusadas no conectado. Backend/semente/catálogo/atraso/tokenização/gateway/relógio/diagnóstico de demonstração fora do grafo; testes e demo legada separados. API assume billing disabled e proíbe mock em produção. Novas operações usam hora precisa autenticada da API, persistida entre reinícios, sem reescrever pendências antigas.
- **Validações externas:** CI [41574379311](https://github.com/romulosutil/prisma-pdv-app/actions/runs/41574379311) no commit `a987c31c757891d911c7e201e97fbce60eaacc2c`: 592 API/PostgreSQL 17 dedicado, 556 mobile/SQLite, 172 shared, duas ferramentas, tipos e imagem/isolamento aprovados. HTTPS e sete grupos de smoke financeiro reais PASS conforme CP 033. Fonte/commit da API de homologação reconferidos após build, auto deploy false. Backup pré-deploy e backup schema R5 têm arquivo/log Success conforme CPs 028/032; não se declarou restauração atual aprovada.
- **Produção/autorizações:** todas as mutações desta tarefa miraram exclusivamente homologação. Produção foi observada inicialmente em 73fb42f e, na conferência final, em `1cd184f79430baa5f58151b299a7fd2b6238bd6c`, fonte `codex/pdv-deploy` e auto deploy false; mudança não atribuída a esta tarefa, sem revertê-la ou modificar seu ambiente. Atualização opcional do User-Agent recusada pela revisão automática no CP 030 não foi executada por outro caminho; variáveis/credenciais preservadas.
- **Físico e limites:** ADB final retornou zero aparelhos autorizados, sem instalação. Roteiro de um produto real disponível; F01–F19, OTP externo novo, SecureStore/câmera/compartilhamento nativos, restauração R5/aparelho substituto, catálogo 100 itens/4G, operação/suporte e aceite humano continuam pendentes conforme os itens específicos. Conflitos antigos de turno e vendas fora da janela não ganham aceite excepcional por esta entrega. Backup externo/alertas seguem no backlog autorizado.
- **Arquivos/evidências:** `builds/pdv-homologacao-0.1.7-*`, `piloto-real-*.log/json`, `piloto-real-adb.json`; relatório R5, roteiro, README/API, deploy, roadmap e checkpoints atualizados. Runtime rastreável a987c31, alterações documentais finais sem commit próprio no instante deste registro. Os relatórios históricos foram preservados e o quadro inicial do roadmap consolidado para refletir a situação atual.
- **Validação documental final:** `git diff --check` aprovado; 78 links locais conferidos nos seis documentos alterados, nenhum destino ausente. Âncoras do roteiro, relatório e CP 034 presentes. Manifesto e SHA256 recalculado do APK conferem; nenhuma alteração de fonte runtime depois do CI/build.
- **Próximo passo:** usuário instala/atualiza PDV Homologação, cadastra a embalagem real e executa o roteiro curto (preço próprio, venda manual, sync, reinício/offline e fechamento). Registrar os resultados observados no aparelho antes de marcar qualquer cenário físico ou declarar piloto estável; depois concluir os demais itens R0–R5 e revisar a entrada em R6.

<a id="cp-20261103-035-captura-de-erros-e-perguntas-do-piloto"></a>

## CP 20261103 035 Captura de erros e perguntas do piloto

- **Data:** 03/11/2026, 01h26, America/Sao_Paulo.
- **Etapa/estado:** R5, esclarecimento do alcance do diagnóstico e preparação da coleta de respostas após CP 034. Entrega documental; Android físico e aceite humano continuam pendentes.
- **Construído:** roteiro atualizado com oito perguntas sobre acesso, câmera/cadastro, venda/valores, persistência, offline/reconexão, fechamento, usabilidade e adequação à loja; formato mínimo de relato de falha com horário, aparelho, passos e resultado esperado/observado. Roadmap vinculado ao esclarecimento, sem encerrar checkboxes físicos.
- **Conferido localmente:** `apps/mobile/config/isolamentoRelease.js`, `src/release/registro.ts` e `app/_layout.tsx` confirmam que o conectado exclui a captura automática de diagnóstico da demo. Tela/serviço de suporte confirmam envio manual com resumo opcional restrito. `apps/api/src/iniciarApi.ts` habilita logger; `servidor.ts` registra indicação sanitizada de erro interno com correlação do logger. Manifesto/verificação estática do APK 0.1.7/versionCode 8 conferidos; runtime continua a987c31, artefato e hash do CP 034 preservados.
- **Validações:** revisão cruzada entre fontes, manifesto, verificação do bundle e documentação do CP 034; conferência de whitespace e links novos registrada após edição. Nenhuma suíte de aplicação repetida para mudança apenas documental, nenhuma implantação, instalação, consulta de logs remotos ou captura de sessão realizada.
- **Limites:** logs da API não cobrem câmera/interface/offline; retenção e disponibilidade remotas não verificadas nesta revisão. Resumo manual não equivale a stack de travamento. Não se afirmou captura integral ou envio automático de falhas no celular. Não há resultados do questionário nem aprovação do usuário neste registro.
- **Arquivos:** `docs/roteiro-piloto-android.md`, `docs/roadmap-app-completo.md` e este histórico; alterações documentais sem commit próprio.
- **Próximo passo:** usuário executa o roteiro curto e responde às perguntas, incluindo falhas e trechos não testados; registrar evidências físicas somente após o relato/execução, investigar defeitos e repetir cenários afetados antes de declarar piloto estável.

<a id="cp-20261103-036-primeiro-relato-fisico-017-e-correcao-em-andamento"></a>

## CP 20261103 036 Primeiro relato físico 0.1.7 e correção em andamento

- **Data:** 03/11/2026, 10h16, America/Sao_Paulo.
- **Etapa/estado:** R0–R5, primeiro retorno humano após CP 035, teste físico interrompido e piloto não aprovado. Samsung S25 Ultra/Android 17 informados pelo usuário; versão 0.1.7 declarada no contexto, sem inventário ADB/novo SHA coletado do aparelho.
- **Evidência do usuário:** acesso seguiu sem código para onboarding/dashboard; cadastro sem nome sugerido; botão de abertura de caixa não localizado; app “piscando”. Execução parou no passo 4. CPF já cadastrado relatado, sem armazenar seu valor. Venda, sincronização, offline e fechamento do roteiro não foram executados. Não inferir sucesso ou falha dos cenários restantes.
- **Solicitação/autorização:** preparar diagnóstico para acompanhar o próximo uso e limpar a base de dados de homologação para novo cadastro. Escopo restrito ao PDV de homologação; produção e backups existentes preservados. Nenhuma limpeza realizada neste registro.
- **Investigação local:** `/contas` emite sessão no cadastro novo sem OTP; login existente exige código. Dashboard tem atalho fixo “Fechar caixa”; botão “Abrir caixa” existe na aba Caixa. Revalidação/aplicação periódica de sync acionam `conta.transicao`, que exibe overlay integral; isso é uma causa encontrada em código compatível com piscadas, ainda sem confirmação física. Ausência de sugestão pode ter causas distintas; não declarada defeito de catálogo sem diagnóstico.
- **Arquivos/validação:** relato adicionado ao roteiro e quadro do roadmap; fontes e evidências do CP 034 consultados. Revisão local de código, sem testes de correção, nova implantação/APK ou consulta de dados pessoais. Candidato anterior a987c31/0.1.7 preservado.
- **Pendências/próximo passo:** separar bloqueio de escrita de transição visual, dar acesso claro à abertura, informar estado da consulta do catálogo e instrumentar diagnóstico de homologação sem credenciais; comprovar backup/destino antes da limpeza autorizada, validar regressões e gerar o próximo APK rastreável. Android físico e aceite humano da correção permanecem abertos.

<a id="cp-20261103-037-diagnostico-018-e-correcao-local-do-fluxo"></a>

## CP 20261103 037 Diagnóstico 0.1.8 e correção local do fluxo

- **Data:** 03/11/2026, 10h37, America/Sao_Paulo.
- **Etapa/estado:** R5, avanço parcial após CP 036. Construído e validado localmente; APK 0.1.8/versionCode 9 ainda em preparação, sem homologação física/aceite ou limpeza confirmada.
- **Construído:** diagnóstico exclusivo da homologação, indicador visível e tela acessível antes/depois do login, buffer de 500 eventos persistido em chave própria; copiar/exportar por ação do usuário. Registra rotas normalizadas, ações conhecidas, códigos/status HTTP e duração, resultados de catálogo, estados da sincronização, transições e falhas JS/console sem mensagem livre. Eventos de outro perfil não são exportados. Sem gravação de tela, envio remoto automático, CPF, e-mail, OTP, token, corpos HTTP ou nomes pessoais; captura de falha nativa não prometida. Produção substitui o registrador por no-op e remove a interface/captura.
- **Correções:** sincronização/revalidação continuam serializadas e com trava de escrita, mas não exibem overlay integral de troca de usuário. Dashboard mostra “Abrir caixa” quando fechado e acesso ao fechamento quando aberto. Cadastro explica que nova conta abre sessão e que login existente usa OTP; não se implementou verificação de e-mail no cadastro nem se apresentou acesso sem código como OTP validado. Ausência de sugestão agora explica cobertura/indisponibilidade do catálogo, com causas técnicas registradas; produto do usuário ainda sem EAN/diagnóstico, portanto causa específica não determinada.
- **Validações locais:** tipos mobile aprovados. Suíte mobile completa: 555/560 casos passaram no sandbox; cinco de HTTP localhost falharam com rede restrita e passaram integralmente fora dela (`pdv-018-sync-http-testes.log`), sem mudar fixtures ou enfraquecer regras financeiras. Regressão adicional após ajuste de isolamento: quatro arquivos/32 casos aprovados, incluindo dois casos de UI da dashboard, privacidade/persistência/disco cheio/isolamento e ciclos reais API/SQLite sem transição visual. Duas ferramentas operacionais aprovadas, incluindo recusa de telemetria de homologação no grafo de produção. Logs em `builds/pdv-018-*.log`; primeira falha de expectativa da contagem de substituições preservada no resultado da execução, corrigida para refletir o isolamento adicional de produção.
- **Limpeza/externo:** inspeção do painel confirmou `DATABASE_URL` no serviço dedicado `aladdin_pdv-postgres-homologacao/pdv_homologacao`. Solicitado backup imediato `pdv-pre-reset-debug-018-20261103` no agendamento existente (chamada aceita, conclusão/arquivo ainda não conferidos). Conector não oferece SQL. CUA expirou e o controle nativo foi interrompido pela ferramenta por não verificar com segurança a URL do navegador; nenhuma ação destrutiva de UI ocorreu. HTTPS direto do domínio administrativo pgWeb retornou 404; nenhuma interface de banco foi habilitada e nenhuma porta foi exposta. Sem limpeza executada, sem alegar CPF liberado. SQL transacional com trava por nome de banco e confirmação de backup preparado em `scripts/limpar-homologacao-piloto.sql`, não executado.
- **Arquivos:** mobile `telemetria/*`, rota/layout/dashboard/cadastro, dados/hooks, instrumentação HTTP/catálogo/toast/botão, `app.json`, isolamento/gate e testes; SQL de limpeza e documentação. Base git a987c31 com alterações locais, sem commit próprio; API runtime/banco de produção intactos.
- **Limites/próximo passo:** compilar/verificar assinatura, manifesto, bundle e fontes da 0.1.8 e export de produção sem diagnóstico. Concluir limpeza somente via acesso administrativo verificável e após backup confirmado; dados locais do celular continuam preservados. Repetir teste físico com diagnóstico, sem declarar correção da piscada aprovada no Samsung ou piloto estável antes disso.

<a id="cp-20261103-038-apk-018-com-diagnostico-gerado"></a>

## CP 20261103 038 APK 0.1.8 com diagnóstico gerado

- **Data:** 03/11/2026, 10h48, America/Sao_Paulo.
- **Etapa/estado:** R5, continuação do CP 037. APK construído/verificado; regressão final e inspeção do export de produção em conclusão. Sem instalação ou aceite humano; limpeza de banco pendente.
- **Artefato:** `builds/pdv-homologacao-0.1.8.apk`, 74.711.651 bytes, SHA256 `339620752c4a8f25d2d1c2a2ac6814ae424a3695719551fa1921b3f16f1fd02e`, pacote `br.com.pdv.mobile.homologacao`, versionCode 9, minSdk 24/target 36. Gradle SUCCESS em 8m28s, 657 tarefas, 629 executadas/28 atualizadas. APK anterior preservado.
- **Assinatura/fontes:** v2 válida, certificado interno SHA256 `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c`, igual à 0.1.7. Inventário de 297 fontes/configurações conferido contra workspace após build: zero divergências. Base a987c31 com alterações locais da 0.1.8, sem novo commit/CI remoto atribuído.
- **Bundle exato:** 4.274.708 bytes, SHA256 `cb5eb396922001a3dbac7443e7c072203cc2564851decebe13303031d03c2548`, 1.889 fontes, gate PASS. Exige marcador e módulos do diagnóstico no APK de homologação, preservando a recusa dos simuladores/dados demo e do diagnóstico legado. Build de produção deve recusar o novo diagnóstico; export próprio ainda pendente neste registro.
- **API externa:** serviço de homologação reconferido no painel em a987c31, branch exclusiva, auto deploy false. Build confirmou saúde/hora precisa e suporte 401 sem sessão. Não houve implantação ou alteração do ambiente remoto nesta rodada.
- **Relato físico complementar:** usuário confirmou que a piscada deixa toda a tela branca e retorna, em todas as telas; adicionado ao roteiro. Compatível com o overlay global encontrado, mas não é prova de causa única nem de correção no Samsung. Os testes da 0.1.7 continuam interrompidos e a 0.1.8 ainda sem execução física.
- **Banco/limites:** backup solicitado no CP 037, sem nova confirmação de arquivo/conclusão. Consulta de logs do banco via conector retornou HTTP 400 e não constituiu evidência de backup. Limpeza não executada, CPF não declarado livre. Acesso SQL/SSH existente foi solicitado ao usuário, sem pedir senhas ou tokens. Produção, dados locais e backups anteriores preservados.
- **Próximo passo:** finalizar regressão/exclusão do diagnóstico em produção e registro de evidências; disponibilizar APK para reteste visual/coleta. Concluir limpeza somente após acesso administrativo verificável e backup confirmado, antes de prometer novo cadastro limpo.

<a id="cp-20261103-039-entrega-018-validada-localmente-e-limpeza-pendente"></a>

## CP 20261103 039 Entrega 0.1.8 validada localmente e limpeza pendente

- **Data:** 03/11/2026, 10h54, America/Sao_Paulo.
- **Etapa/estado:** R5, conclusão das verificações do artefato do CP 038, com pendência explícita da limpeza solicitada. Construído/validado localmente; sem novo CI remoto, execução física da 0.1.8 ou aceite humano.
- **Resultado:** APK 0.1.8/versionCode 9 disponível, 74.711.651 bytes, SHA256 `339620752c4a8f25d2d1c2a2ac6814ae424a3695719551fa1921b3f16f1fd02e`, assinatura interna v2 igual à 0.1.7. 297 fontes/configurações conferidos, zero divergências. Manifesto enriquecido com base/API a987c31, alterações locais, diagnóstico local/manual e pendências. APK e evidências anteriores preservados.
- **Regressão final:** 65 arquivos/562 testes mobile PASS, incluindo HTTP localhost, integração API/SQLite, novo acesso direto ao caixa, separação entre trava/overlay, privacidade/persistência/isolamento/disco cheio do diagnóstico. Tipos mobile PASS; duas ferramentas operacionais PASS. Logs `pdv-018-mobile-testes-final.log`, `pdv-018-typecheck.log` e `pdv-018-ferramentas-final.log`. Falhas anteriores de sandbox e expectativa do mapa não foram tratadas como PASS; repetição final completa confirmou o resultado sem enfraquecer contratos.
- **Produção isolada:** export Android/Hermes de produção com 4.255.852 bytes, SHA256 `ee1b9750ebf8a4bed59c2f2e46aac2c2c94854f97aaf26d98f75ced281ec331d`, 1.884 fontes, zero módulos de telemetria; gate PASS, sem marcador/diagnóstico de homologação. Primeira tentativa restrita falhou por permission denied ao escrever index.hbc temporário; repetição autorizada fora do sandbox passou, sem mudar runtime. Arquivos `pdv-018-producao-{export-final.log,verificacao.json}` e diretório de export. Isso não é APK nem publicação/implantação em produção.
- **Recursos de build:** daemon Gradle 37956/9.4.1 conferido IDLE, último diretório C:/p/apps/mobile/android, processo java do Gradle verificado e encerrado para liberar memória; nenhum processo de outro projeto foi interrompido.
- **Limpeza ainda pendente:** backup `pdv-pre-reset-debug-018-20261103` solicitado, sem confirmação de arquivo/conclusão. Conector sem SQL; acesso administrativo pgWeb retorna 404; controle de navegador interrompido por não verificar sua URL com segurança. Nenhuma porta/interface extra foi habilitada, nenhuma credencial retransmitida e nenhum comando de exclusão executado. SQL protegido preparado em `scripts/limpar-homologacao-piloto.sql`, não executado. Não se declarou CPF livre nem base vazia. Acesso SQL/SSH existente solicitado ao usuário sem pedir segredos; dados do aparelho preservados.
- **Documentação/arquivos:** README, relatório R5, roteiro, roadmap e histórico atualizados. Nenhum commit criado apenas para checkpoint. Fontes runtime iguais ao inventário do APK; build novo não reutiliza CI da API como aprovação dos fontes mobile novos.
- **Conferência final:** `git diff --check` PASS, 94 links locais/âncoras conferidos nos cinco documentos, sem falhas após preservar âncoras dos candidatos anterior/atual (`pdv-018-docs-verificacao.json`). Hash/manifesto e 297 fontes reconferidos sem divergências depois dos exports. Executor pwsh 6316, identificado pelo comando `scripts/build-android.ps1`, permaneceu aberto após Gradle SUCCESS e geração de APK/hash/manifesto; encerrado somente após essas verificações. O encerramento do executor não é apresentado como sucesso de seu código de saída; as evidências válidas são o log Gradle, assinatura, gate, hash e inventário do artefato já concluído.
- **Limites/próximo passo:** usuário atualiza sem apagar dados e retesta a tela branca em várias telas/45s parado, copiando/exportando o diagnóstico logo após o comportamento. Compartilhamento/câmera/SecureStore/financeiro/offline físicos continuam sem aprovação. Concluir limpeza autorizada quando houver acesso administrativo verificável e backup comprovado; revisar evidência e pendências locais antes de qualquer reinício da instalação de teste. Depois repetir o ciclo financeiro e os demais cenários R0–R5, mantendo R6 fechada até piloto estável.

<a id="cp-20261103-040-auditoria-estatica-android-018-e-parecer-de-uat"></a>

## CP 20261103 040 Auditoria estática Android 0.1.8 e parecer de UAT

- **Data:** 03/11/2026, 11h27, America/Sao_Paulo.
- **Etapa/estado:** R0–R5, auditoria solicitada antes de testes manuais, complementando CP 039. Relatório construído e validações estáticas locais concluídas; correções propostas não aplicadas, sem novo teste externo/físico ou aprovação do usuário. R6 permanece sem critério de entrada.
- **Entrega:** [relatório técnico](auditoria-estatica-android-0.1.8.md) pelos cinco pilares: inventário de todas as entradas/wrappers encontrados no mobile e seus contêineres, tratamento de rede/exceções, build/ciclo de vida/compatibilidade Android, segurança/privacidade e fluxos de negócio. São 18 achados (5 P1 e 13 P2), cada um com caminho/linha, risco e snippet/recomendação; 24 cenários críticos UAT complementam F01–F19. Riscos de IME, desempenho e compartilhamento dependentes do aparelho foram distinguidos de contradições demonstráveis por leitura. Nenhuma conformidade WCAG ou ausência universal de defeitos foi certificada.
- **Achados prioritários:** leitura de pendência da gestão rejeita sem catch, inclusive no finally; chave Pix compara escopo da loja com escopo que inclui operador; pausa da câmera usa prop iOS sem interromper a captura Android; JSON é apagado após retorno do chooser sem garantia de consumo pelo destino; cadastro novo emite sessão sem comprovar posse do e-mail (não é bypass de OTP em conta existente). Outros achados incluem scanner manual sem scroll, buscas com campo fixo, IME/CTA sem garantia física, entrada de estoque rápido incompatível com regra de movimentos, navegação antes de persistir item, ROI apenas visual, listas sem virtualização, permissões herdadas e R8 desligado. Snippets são propostas não executadas.
- **Censo/rastreabilidade:** 326 arquivos de fontes próprios/23.461 linhas nas árvores mobile/API/shared inspecionadas por censo, 57 arquivos de rotas/layouts, busca AST identificando 26 arquivos com entradas/wrappers/scanner. Revisão manual das áreas que sustentam os achados; não apresentada como leitura manual de toda dependência. HEAD observado `559df39` (commit documental prévio), API/base runtime do manifesto `a987c31` e alterações locais pré-existentes preservados. Nenhum commit criado.
- **APK reconferido:** 0.1.8/versionCode 9, pacote `br.com.pdv.mobile.homologacao`, 74.711.651 bytes, SHA256 `339620752c4a8f25d2d1c2a2ac6814ae424a3695719551fa1921b3f16f1fd02e`; 297 hashes de fontes/configurações, zero divergências. Mapa com 1.889 módulos, telemetria de homologação presente e implementações demo pesquisadas ausentes. Assinatura v2 verificada novamente, certificado interno; manifesto sem `debuggable=true`, minSdk 24/target 36/compile 37, `adjustResize` existente. Zipalign com páginas de 16 KB PASS; 29/29 ELF ARM64 com alinhamento de pelo menos 16 KB. As 29 libs ARM32 foram distinguidas; alinhamento de 4 KB nesse ABI não foi classificado como defeito de ARM64. Nenhuma instalação/execução foi inferida desses checks.
- **Validações desta rodada:** typecheck dos três workspaces API/mobile/shared PASS, manifesto binário/regras reais de backup/assinatura extraídos e revisados, censo AST/hash e inspeção ELF concluídos. Testes anteriores de 562 mobile/65 arquivos e duas ferramentas foram consultados no log do CP 039, sem alegar reexecução ou que cobrem os defeitos recém-encontrados. Npm audit atualizado, profiler, heap dump, lint Android, CI remoto, HTTP de homologação e aparelho físico não executados nesta auditoria. `git diff --check` PASS (avisos preexistentes de LF/CRLF, sem erros); 78 links locais/âncoras nos três documentos conferidos, nenhuma falha; 18 achados/5 P1/13 P2 e 24 cenários contados automaticamente; whitespace e cercas Markdown aprovados em `builds/auditoria-018-documentos.json`.
- **Arquivos/evidências:** `docs/auditoria-estatica-android-0.1.8.md`, este checkpoint e roadmap; evidências locais ignoradas pelo Git em `builds/auditoria-estatica-018{.mjs,-evidencias.json}` e `builds/auditoria-018-{manifesto-apk.txt,backup-apk.txt,assinatura.txt,binario.json,typecheck.log}`. Fontes runtime/configuração/APK não alterados pela auditoria; sem deploy ou operação de banco.
- **Parecer:** artefato íntegro para inspeção e reteste técnico supervisionado em homologação com dados de teste; **não apto para piloto aberto com usuários reais ou operação comercial**. UAT controlado com usuários representativos/transações fictícias deve seguir correções P1 e P2 dos fluxos incluídos, novo APK e evidência física. R8 desativado/assinatura interna também impedem tratar o APK como distribuição definitiva.
- **Limites/autorizações:** limpeza de homologação, comprovação do backup pré-reset, restauração do schema atual e aceite continuam pendentes conforme CP 039. Nenhuma exclusão/limpeza ou mudança em produção, cofre, dados locais e backups. Cópia externa e alertas continuam no backlog autorizado, sem novo bloqueio de MVP por essa frente. A limitação de Auto Backup do aparelho foi distinguida de cópia externa do servidor e da política de recuperar somente o sincronizado.
- **Próximo passo:** corrigir H01/N01/C01/C03 e resolver o modelo S04 antes de ampliar para usuários/dados reais; tratar os demais cenários afetados, criar regressões de falha orientadas aos achados, repetir checks necessários e gerar novo APK rastreável. Depois executar o reteste visual no Samsung e ciclo financeiro/offline com dois operadores/dois aparelhos, concluir F01–F19/recuperação/atendimento e registrar aceite humano. A auditoria não modificou o APK 0.1.8 já existente.

<a id="cp-20261103-041-correcoes-mobile-da-auditoria-em-andamento"></a>

## CP 20261103 041 Correções mobile da auditoria em andamento

- **Data:** 03/11/2026, 11h38, America/Sao_Paulo.
- **Etapa/estado:** R5, primeiro lote da correção dos 18 achados autorizado pelo usuário após CP 040. Fontes mobile em construção para 0.1.9/versionCode 10; nenhum APK novo, deploy, teste físico ou aceite neste lote.
- **Construído:** catch de pendência da gestão inclusive no finally; chave Pix por loja sem confundir operador; desmontagem da câmera por pausa/modal/AppState; formulário manual no sheet; busca em cabeçalho rolável; KeyboardAvoidingView Android/corpo/CTA; catch nativo de acessibilidade/câmera/clipboard; mensagens locais de cadastro; 15 coleções paginadas em 25 itens; entrada de estoque existente direcionada à gestão; aguarda inclusão durável na busca; remove promessa falsa de ROI; aviso de recuperação somente do sincronizado. Exportações usam arquivos únicos, retenção de 1 h e limpeza posterior, sem apagar no retorno do chooser. R8/shrink e bloqueio de armazenamento/biometria preparados, ainda sem artefato nativo validado.
- **Validação:** quatro arquivos/24 casos PASS em builds/pdv-019-lote1-testes.log, incluindo erro de leitura na montagem/finally, 409 conhecidos, Pix dono/gerente/operador e troca de loja, lista com 1.000 clientes e última página. Typecheck intermediário anterior aos últimos ajustes aprovado; nova checagem do lote em conclusão, sem afirmar PASS antes do resultado. Regressão completa e testes adicionais de câmera/teclado/arquivos/fluxos ainda pendentes.
- **Arquivos:** componentes/telas/serviços mobile e testes, app.json 0.1.9/10; matriz em docs/correcoes-auditoria-0.1.9.md. Alterações anteriores preservadas, sem commit próprio. APK 0.1.8 e seu hash permanecem intactos.
- **Limites/próximo passo:** implementar S04 na API/UI/fila de e-mail com comprovação anterior à criação de empresa/sessão; validar migração/concorrência/expiração/rate limit, compatibilidade e implantação só de homologação. Depois concluir regressões, compilar/inspecionar novo APK com diagnóstico e mapping. Nenhum checkbox físico encerrado. Limpeza da base, recuperação atual e backups mantêm estado anterior; produção preservada.

<a id="cp-20261103-042-cadastro-verificado-e-regressoes-locais"></a>

## CP 20261103 042 Cadastro verificado e regressões locais

- **Data:** 03/11/2026, 11h54, America/Sao_Paulo.
- **Etapa/estado:** R5, continuação do CP 041; tratamento dos 18 achados construído nos fontes do candidato 0.1.9/10. Validação local concluída no escopo abaixo; CI PostgreSQL, implantação e APK R8 em preparação. Sem Android físico/aceite.
- **Cadastro S04:** desafio anterior à criação de empresa/usuário/aparelho/sessão, vinculado a e-mail/aparelho, TTL de 10 min, uso único, cinco tentativas persistidas e rate limit por e-mail/IP. Fila cifrada aceita desafio sem conta; migração aditiva 0012 adiciona finalidade/aparelho e permite conta nula na entrega. Login só aceita OTP da finalidade login. Modo email exige prova; bootstrap de produção recusa modo desenvolvimento. Fixture/demo local legado sem canal real foi preservado explicitamente, sem fallback em produção. UI solicita/confirma código, não persiste código em rascunho, e build conectado agora exige contrato de cadastro ativo na API. Sem e-mail real enviado nesta validação.
- **Demais correções:** matriz docs/correcoes-auditoria-0.1.9.md atualizada; 16 coleções com páginas de 25 itens; retenção de exportação de uma hora e limpeza restrita em próxima abertura/exportação, sem apagar no chooser; regressões adicionais de câmera, arquivos e venda durável. Flags R8/shrink e permissões serão comprovadas no artefato final. ROI foi resolvida retirando promessa de restrição geométrica e orientando apontar um código/conferir produto; não se prometeu filtro implementado.
- **Validação local:** API 46 arquivos/538 casos PGlite PASS (builds/pdv-019-api-completo.log); mobile completo 68 arquivos/575 casos PASS (pdv-019-mobile-completo-final.log), mais dois arquivos/três casos de busca/cadastro rápido PASS adicionados depois (pdv-019-fluxos-dirigidos.log); shared 17 arquivos/172 casos PASS; duas ferramentas PASS; tipos API/mobile/shared PASS em pdv-019-tipos-candidato.log. Casos de prova, expiração, tentativa, vínculo, concorrência e worker sem empresa foram exercitados. Cinco casos HTTP localhost passaram fora do sandbox, sem mudar regras financeiras.
- **Falhas preservadas:** primeira suíte mobile no sandbox teve cinco falhas de localhost e 570 PASS; fila PGlite em rodadas restritas teve timeouts de 5 s e passou na suíte completa fora da restrição; teste novo de scanner inicialmente não mockava fontes binárias, fixture corrigido e cinco casos de scanner/exportações aprovados. Nada foi apresentado como PASS antes da repetição válida. Contagens PGlite não incluem casos condicionais PostgreSQL do CI.
- **Backup externo à máquina de trabalho, no disco local do servidor:** criação solicitada pelo conector e conclusão lida no painel dedicado de homologação. Nome pdv-pre-cadastro-verificado-019-20261103, arquivo aladdin/pdv-postgres-homologacao/2026-11-03T14:48:18.870Z.sql.gz, 20,8 kB, Success às 14:48:20 UTC (11:48:20 São Paulo). Não equivale a cópia externa do servidor nem a restauração validada. Agendamento/retenção existentes preservados.
- **Ambiente/arquivos:** branch codex/pdv-homologacao-real; API ainda a987c31, auto deploy false, configuração preservada. API/schema/migração/fila/contratos e mobile/componentes/telas/testes/build script/matriz alterados. Alterações anteriores da 0.1.8 preservadas e necessárias ao diagnóstico. Sem commit só para checkpoint. Nenhum deploy, SQL de limpeza, porta adicional ou alteração de produção executados.
- **Próximo passo:** fixar fontes relevantes em commit da branch exclusiva, executar CI com PostgreSQL 17 e imagem; implantar somente a API de homologação com o backup comprovado e exigir rotas/contrato de cadastro, sem enviar e-mails a terceiros. Depois compilar novo APK com diagnóstico, R8/mapping, assinatura/manifesto/bundle/hash/inventário e concluir documentação do reteste. Teclado, TalkBack, câmera, destinatário de arquivos, SMTP novo e fluxo financeiro/offline físicos continuam para o usuário.

<a id="cp-20261103-043-ci-e-api-019-em-homologacao"></a>

## CP 20261103 043 CI e API 0.1.9 em homologação

- **Data:** 03/11/2026, 12h01, America/Sao_Paulo.
- **Etapa/estado:** R5, continuação do CP 042. Fontes fixados em df418233899256e33ba3d7c8e5c92fa164ac5185 na branch exclusiva codex/pdv-homologacao-real; CI remoto aprovado e API de homologação compatível implantada. APK R8 ainda não gerado; físico/aceite pendentes.
- **CI:** https://github.com/romulosutil/prisma-pdv-app/actions/runs/41658558931, completed/success no SHA df41823. Tipos, duas ferramentas, shared, API em PostgreSQL 17 dedicado, mobile completo com os novos arquivos, construção da imagem e isolamento PASS. Job Deploy validated main pulado; nenhuma promoção de produção. Logs/resultado em builds/pdv-019-ci-aprovado.log e pdv-019-ci-resultado.json; contagens detalhadas serão consolidadas na matriz da entrega.
- **Implantação autorizada:** deploy somente aladdin/pdv-api-homologacao, após backup comprovado no CP 042 e CI. API reporta commit df41823; ambiente e fonte comparados byte a byte com a configuração anterior e preservados, auto deploy false. Migração aditiva 0012 aplicada pelo startup normal. Não foram modificadas variáveis, credenciais, permissões, volumes, portas, retenção, banco de produção ou serviço pdv-api.
- **HTTPS externo:** saúde 200 com hora precisa; GET /auth/cadastro/configuracao retorna contrato 1 e verificacaoEmail true; POST /contas com campos válidos mas sem desafio/código é recusado com 400 cadastro_codigo_necessario. Nenhum e-mail enviado ou conta criada nesse smoke. Evidência builds/pdv-019-http-compatibilidade.json às 15:01:02 UTC (12:01:02 local). Fluxo completo de OTP no SMTP/Android real continua pendente; testes locais e CI validaram a lógica/fila em seus próprios ambientes.
- **Construído/arquivos:** matriz de correções e roteiro da 0.1.9 atualizados; F17 agora exige arquivo legível após chooser e limpeza posterior por TTL. README passa a refletir R8 reativado e o risco histórico do BarcodeAnalyzer que exige reteste real. Alterações documentais finais ainda locais; fontes runtime iguais ao commit do CI.
- **Próximo passo:** compilar 0.1.9/versionCode 10 com diagnóstico e R8, guardar mapping e conferir manifesto/permissões/assinatura/bundle/hash/fontes e alinhamentos; depois disponibilizar o candidato para reteste físico supervisionado, sem declarar scanner/teclado/SecureStore/compartilhamento homologados. Limpeza de homologação e restauração atual continuam fora desta implantação; dados e backups preservados.

<a id="cp-20261103-044-apk-019-otimizado-gerado"></a>

## CP 20261103 044 APK 0.1.9 otimizado gerado

- **Data:** 03/11/2026, 12h12, America/Sao_Paulo.
- **Etapa/estado:** R5, continuação do CP 043. APK 0.1.9/versionCode 10 construído com diagnóstico e R8; inspeção do export de produção e documentação final em conclusão. Nenhuma instalação ou homologação física/aceite inferida.
- **Artefato:** builds/pdv-homologacao-0.1.9.apk, 64.622.028 bytes, SHA256 5fe5118f97dee38c4f92710f9ab433d8f4e7d61cc0cd89d50945ff28ee8448f0, pacote br.com.pdv.mobile.homologacao. Build exit 0, Gradle SUCCESS em 8m44s, 656 tarefas (628 executadas/28 atualizadas), minifyReleaseWithR8 e redução de recursos executados. APKs anteriores preservados.
- **Conferência:** assinatura interna v2 aprovada; 299 fontes/configurações atuais por SHA256, zero divergências. Bundle exato 4.286.368 bytes, SHA256 e7accd84e11ed783784e8d012f367858588120dcb46a32dff741e88d8ee0cf96, 1.891 módulos, gate conectado PASS com diagnóstico de homologação e sem implementações demo pesquisadas. MinSdk 24/target 36/compile 37, ARM32/ARM64; zipalign 16 KB PASS e 29/29 libs ARM64 com alinhamento ELF de pelo menos 16 KB. ARM32 com 4 KB não confundido com falha ARM64.
- **R8/permissões:** mapping preservado em builds/pdv-homologacao-0.1.9-r8-mapping.txt (92.549.712 bytes), SHA256 53e375148581a15360d454c6b4f0d47751442c365217bc2db8f16120381e9cfa; Gradle properties true para minify/shrink. BarhopperV3, CommonComponentRegistrar e ExpoCameraView conservam nomes no mapping; não equivale a ler código real no aparelho. Manifesto final não declara READ/WRITE_EXTERNAL_STORAGE, USE_BIOMETRIC/USE_FINGERPRINT nem RECORD_AUDIO. Permanecem câmera/internet/vibração e permissões normais de rede/áudio/wake lock usadas pelas dependências; permissão interna signature preservada.
- **CI/API:** fonte runtime df41823, CI 41658558931 aprovado com 597 API/PostgreSQL 17, 578 mobile, 172 shared (1.347 casos), tipos, duas ferramentas e imagem/isolamento. API de homologação no mesmo SHA, configuração preservada; contrato/saúde/recusa de cadastro sem prova conferidos por HTTPS no CP 043. Produção não promovida.
- **Evidências:** builds/pdv-homologacao-0.1.9-*, auditoria-estatica-019-evidencias.json/coletor .mjs, pdv-019-manifesto-binario.txt e pdv-019-r8-alinhamento.json. Aviso de APIs Gradle depreciadas para Gradle 10 foi mantido; build usa 9.4.1, sem afirmar falha Android causada pelo aviso. Nenhuma mudança runtime depois do CI/build.
- **Próximo passo:** concluir export Android de produção sem telemetria, consolidar manifesto/matriz/roteiro/roadmap e conferir links/hash/fontes novamente. Entregar o candidato para reteste supervisionado no Samsung, especialmente leitura real com R8, teclado/fonte/TalkBack, arquivos recebidos e cadastro com e-mail externo. Limpeza da base, restauração atual, F01–F19 e aceite humano continuam abertos; dados locais e backups preservados.

<a id="cp-20261103-045-apk-019-pronto-para-reteste"></a>

## CP 20261103 045 APK 0.1.9 pronto para reteste

- **Data:** 03/11/2026, 12h20, America/Sao_Paulo.
- **Etapa/estado:** R5, entrega final das correções autorizadas após CP 040, sucedendo CP 041–044. Os 18 achados receberam tratamento nos fontes e validações automatizadas; candidato pronto para reteste supervisionado no celular. Sem novo teste Android físico ou aprovação humana/comercial. R6 não iniciada.
- **Artefato:** `builds/pdv-homologacao-0.1.9.apk`, 0.1.9/versionCode 10, pacote br.com.pdv.mobile.homologacao, 64.622.028 bytes, SHA256 `5fe5118f97dee38c4f92710f9ab433d8f4e7d61cc0cd89d50945ff28ee8448f0`. Assinatura v2 com mesmo certificado da 0.1.8; atualizar sem desinstalar/limpar dados. Diagnóstico local/manual exclusivo de homologação, sem envio automático. APKs anteriores preservados. README de entrega junto ao APK.
- **Rastreabilidade/validações:** runtime commit `df418233899256e33ba3d7c8e5c92fa164ac5185`; [CI 41658558931](https://github.com/romulosutil/prisma-pdv-app/actions/runs/41658558931) PASS: API 46 arquivos/597 casos PostgreSQL 17, mobile 70 arquivos/578 casos, shared 17 arquivos/172 casos, total 1.347, duas ferramentas, tipos, imagem/isolamento. Build release R8/shrink PASS, mapping 12.414 classes/9.519 renomeadas; manifesto/permissões, assinatura, bundle homologação/diagnóstico e ausência das implementações demo pesquisadas conferidos. Min24/target36/compile37, zipalign 16 KB e 29/29 libs ELF ARM64 alinhadas. As 299 fontes/configurações conferidas não divergem do artefato; nenhuma alteração runtime após CI/build. Detalhes e hashes no CP 044 e na matriz.
- **Export adicional:** export Android/Hermes de produção PASS, 4.269.596 bytes, SHA256 `c6ea3be37a1daf6af131809947d153c8a60f655754bcd416663233ea92bd4b82`, 1.888 módulos, sem diagnóstico de homologação; somente inspeção, sem gerar/publicar APK ou promover API em produção.
- **API e dados:** homologação implantada no mesmo commit, ambiente/fonte/credenciais e autoDeploy false preservados; HTTPS confirmou saúde/hora, contrato 1/verificação de e-mail ativa e HTTP 400 cadastro_codigo_necessario sem prova. Nenhum e-mail real enviado/conta criada pelo smoke. Backup local pré-migração comprovado no CP 042/043, sem alegar restauração. Base não foi limpa; sessões, dados locais, backups e produção preservados. Cópia externa e alertas permanecem no backlog autorizado, sem novo bloqueio de MVP.
- **Documentação:** roadmap, README, matriz dos 18 achados, roteiro de piloto e evidência R5 atualizados; seis documentos/112 links e âncoras, whitespace/cercas e git diff --check PASS, zero falhas, em `builds/pdv-019-documentos-verificacao.json`. Hash do APK reconferido e 299 fontes sem divergência. Evidências finais em `builds/pdv-019-conferencia-final.json`, `pdv-019-producao-verificacao.json` e manifesto/fontes/assinatura/mapping do APK; artefatos locais ignorados pelo Git. Ajustes documentais de fechamento sem novo commit exclusivo para checkpoint.
- **Limites explícitos:** S03 resolve o aviso/política de recuperar somente sincronizado, sem restaurar pendências nunca enviadas; N04 remove a falsa promessa da moldura, sem filtro geométrico de ROI. R8/MLKit exige código real no aparelho, especialmente pelo histórico BarcodeAnalyzer; CI não valida teclado/TalkBack, SecureStore, compartilhamento recebido, novo OTP externo ou desempenho físico. Restauração do schema atual, limpeza da base, F01–F19, atendimento e aceite humano continuam pendentes.
- **Próximo passo:** usuário instalar este APK exato no Samsung sem limpar dados e executar [roteiro de reteste 0.1.9](roteiro-piloto-android.md#reteste-das-correções-da-auditoria-na-019), registrando versão, passos e diagnóstico manual se houver falha. Priorizar scanner/pausa/retorno/permissão, IME/fonte/TalkBack, cadastro novo com e-mail, Pix por perfil, estoque/inclusão durável, arquivos recebidos e transações fictícias com sincronização/offline. Só o reteste físico e o aceite podem encerrar os itens correspondentes do piloto.

<a id="cp-20261103-046-instalacao-relatada-e-reteste-guiado"></a>

## CP 20261103 046 Instalação relatada e reteste guiado

- **Data:** 03/11/2026, 12h30, America/Sao_Paulo.
- **Etapa/estado:** R5, continuidade do CP 045. Usuário informou que instalou o candidato e pediu instruções. Instalação relatada pelo usuário; versão exibida, hash instalado, aparelho atual e comportamento ainda sem nova comprovação. Nenhum cenário F01–F19 marcado PASS e nenhum aceite inferido.
- **Orientação:** iniciar rodada curta de acesso pela sessão existente ou login por e-mail, observar dashboard por 45 s e navegação, ler embalagem/câmera real, digitação manual/teclado, pausar/retomar câmera e exportar diagnóstico. Conta já cadastrada deve usar Entrar; não criar duplicata ou limpar dados para contornar acesso. Relatar telas/horário/mensagens e dados técnicos, sem enviar código de acesso. Cadastro novo/OTP, ciclo financeiro e demais perfis serão conduzidos após confirmar esses pontos iniciais.
- **Arquivos/validação:** checkpoint e nota no roadmap; roteiro 0.1.9 existente consultado. Sem alteração runtime, build, deploy ou banco nesta orientação; APK e CI mantêm as evidências do CP 045. Verificação documental de links/diff repetida, sem substituir teste no celular.
- **Próximo passo:** receber o resultado da primeira rodada, registrar apenas observações efetivas e conduzir venda/caixa/offline com valores conhecidos se abertura/acesso/câmera estiverem utilizáveis. Se houver falha, coletar histórico manual e preservar app/filas. Piloto e aceite continuam pendentes.

<a id="cp-20261103-047-diagnostico-fisico-019-e-investigacao-do-login"></a>

## CP 20261103 047 Diagnóstico físico 0.1.9 e investigação do login

- **Data:** 03/11/2026, 12h40, America/Sao_Paulo.
- **Etapa/estado:** R5, retorno do CP 046. Recebido diagnóstico manual de 293 eventos (limite 500), versão informada pelo app 0.1.9/homologação, Samsung SM-S938B/Android 17; intervalo 12h28m40–12h36m04 local. Usuário confirmou leitura do código pela câmera, sem reconhecimento do produto, e relatou problema grave de compliance no login, ainda sem descrição do comportamento exato. Não inferir violação de autenticação ou conclusão jurídica apenas desse relato.
- **Evidência física recebida:** login POST /auth/vinculos e /auth/login 200 às 12h33m09–10; solicitação anterior de código 204 não comprova isoladamente entrega SMTP. Nova solicitação /auth/codigo 429 às 12h33m13, ainda na rota de entrada; dashboard só registrada às 12h33m19 após passagem por boas-vindas. Fontes permitem permanecer em /entrar autenticado para trocar perfil, e a tela não navega explicitamente após sucesso; investigar conclusão do login inclusive remontagem pelo escopo. Não há evidência suficiente de acesso sem prova, troca indevida de conta ou vazamento.
- **Catálogo/câmera:** consulta às 12h34m57 retornou 404/ausente em 986 ms, seguida de formulário manual; outra entrada às 12h35m52 falhou na normalização do EAN antes de consultar a API. O código não é incluído no histórico; não determinar motivo exato da invalidade ou cobertura do produto. Leitura física relatada pelo usuário; sucesso de identificação no catálogo não comprovado.
- **Outros resultados e limites:** três HTTP 409 (dois endpoints sanitizados como outro, um /contas), sem corpo/código de erro para atribuir a CPF/e-mail. Um /sync/push 200 e último estado ocioso/zero pendências/rejeições às 12h35m56; sem payload/IDs para comprovar cadastro específico ou integridade financeira. Sem evento erro/aviso_interface, o que não exclui falha nativa/visual. Uma transição bloqueante de primeiro plano durante login (~191 ms); as demais ativações bloqueantes registradas são de segundo plano, sem provar ausência visual de piscada. A rota /caixa/abrir foi acessada, sem reserva/venda/fechamento comprovados. Nenhum F01–F19 encerrado nem aceite inferido.
- **Validação/arquivos:** JSON válido, eventos ordenados, mesma execução, contagens e status conferidos por script local. Original preservado em builds/pdv-019-reteste-samsung-20261103.json, SHA256 3ba08609a44639b43628d42a3e76051673cbc6fdd272b18f9919cc3bd3b5f4f9; resumo derivado no mesmo prefixo com sufixo -resumo.json. Regressões locais API/PGlite: conta, limites de autenticação, cadastro verificado e equipe, quatro arquivos/44 casos PASS; mobile: recuperação/tela, fluxo de acesso e backend, três arquivos/29 casos PASS. Incluem recusa de código usado/expirado, cinco falhas, rate limit e acesso protegido; não comprovam comportamento físico nem conformidade integral. Logs builds/pdv-019-reteste-login-{api,mobile}.log. Artefatos locais ignorados pelo Git; checkpoint e roadmap versionáveis. git diff --check PASS (avisos LF/CRLF). Sem alteração runtime, build, deploy ou banco externo neste lote.
- **Próximo passo:** esclarecer o comportamento de login percebido e reproduzir/corrigir a permanência após acesso aceito com regressões de primeiro login, reautenticação, troca de perfil e recuperação; preservar provas e dados. Homologação física completa e aceite continuam pendentes.

<a id="cp-20261103-048-causas-do-cadastro-tardio-e-login"></a>

## CP 20261103 048 Causas do cadastro tardio e login

- **Data:** 03/11/2026, 12h50, America/Sao_Paulo.
- **Etapa/estado:** R5, esclarecimento do CP 047. Usuário informou que a trava de CPF/e-mail aparecia tarde e que, após escolher entrar em conta existente, viu erro e mesmo assim acessou. Relato de fluxo inconsistente, sem relato de dados de terceiro ou dispensa de OTP.
- **Diagnóstico:** primeira tela valida somente formato e avança para /loja; /auth/cadastro/codigo confere e-mail, enquanto CPF/CNPJ é conferido apenas em /contas após OTP. No histórico, dois 409 antes do desafio e um 409 em /contas são compatíveis com esse fluxo, sem código/corpo para atribuição definitiva. Login 200 às 12h33m10 antecede /auth/codigo 429 às 12h33m13: o erro posterior é de nova emissão, quando já existia sessão. Guarda permite /entrar para troca de perfil e não conclui a navegação no primeiro acesso; Stack remonta ao mudar escopo e perde o estado do formulário.
- **Avanço:** causas localizadas nos fontes; correção em preparação para conferir duplicidade já na primeira etapa, reutilizar o desafio sem guardar OTP no rascunho, oferecer caminho direto de login e encerrar a tela de entrada após acesso confirmado mesmo com remontagem. Manter conferência final no servidor para concorrência, prova de e-mail, rate limits e isolamento.
- **Validação/limites:** evidência recebida e 73 testes locais do CP 047 preservados; regressões específicas da correção ainda pendentes. JSON não contém textos exibidos, CPF/e-mail nem identidade da conta; não prometer diagnóstico desses campos. Sem build/deploy/banco externo/limpeza; APK 0.1.9 permanece intacto.
- **Próximo passo:** implementar e reproduzir cadastro duplicado antes da loja/envio de OTP, corrida entre emissão/criação e conclusão de login/reautenticação/recuperação; executar tipos e regressões relevantes e registrar resultado antes de gerar qualquer novo candidato.

<a id="cp-20261103-049-fluxo-de-acesso-corrigido-e-regressoes-dirigidas"></a>

## CP 20261103 049 Fluxo de acesso corrigido e regressões dirigidas

- **Data:** 03/11/2026, 13h05, America/Sao_Paulo.
- **Etapa/estado:** R5, construção local em continuidade ao CP 048. Duplicidade de e-mail conferida na primeira tela ao pedir OTP; CPF/CNPJ conferido ainda nessa tela, após comprovar e-mail, antes de pedir dados da loja. Essa ordem preserva a exigência de prova antes de consultar documento; não foi criado endpoint público de disponibilidade de CPF. /contas mantém prova/checagem final contra corrida entre verificação e criação. Nova rota /auth/cadastro/verificar é aditiva, com rate limit existente de confirmação, cinco tentativas, finalidade, validade e vínculo e-mail/aparelho.
- **Mobile:** código permanece apenas no formulário e temporariamente na memória privada de Dados para reapresentar a prova na criação final; não entra em rascunho, URL, logs ou disco. Cancelamento invalida resposta atrasada; mudança de dados exige nova confirmação. Fluxo confirmado segue à loja sem novo OTP; Já tenho conta oferece caminho direto nas duas telas. ContaRepo sinaliza conclusão bem-sucedida; hook acima do Stack navega após login/reautenticação/recuperação mesmo com remontagem. Flag específica mantém o formulário bloqueado até concluir licença, sem impedir a própria consulta de licença nem alterar o bloqueio de escrita/sync existente.
- **Diagnóstico/compatibilidade:** histórico futuro reconhece rotas e ações de cadastro e somente seis motivos fixos de recusa, sem mensagens livres/dados pessoais. Configuração da API anuncia verificacaoAntecipada; script de build exige essa capacidade para impedir gerar novo APK contra API antiga. A API externa e APK 0.1.9 continuam no candidato do CP 045, sem esta correção.
- **Validação parcial:** API/PGlite três arquivos/41 casos PASS, incluindo documento somente após prova, cinco erros, uso único e corrida na criação final. Mobile seis arquivos/46 casos PASS em builds/pdv-acesso-correcao-dirigidos-revalidacao.log; tipos API/mobile PASS em pdv-acesso-correcao-tipos-revalidacao.log. Caso adicional de troca entre contas e gate de capacidade adicionados depois dessa rodada, ainda em validação. Primeira rodada da nova abordagem teve timeout em teste de licença e erro de tipo Promise<unknown>; corrigidos com flag separada de finalização (preservando a consulta) e tipo void explícito, sem alegar PASS anterior à repetição. Logs intermediários preservados.
- **Arquivos:** rotas/testes cadastro API; telas criar-conta/loja, dados/conta/hooks, useConclusaoLogin, backend, telemetria e testes mobile; scripts/build-android.ps1, checkpoint e roadmap. Fontes locais diferem do APK existente; sem bump/build/deploy/commit ou operação em banco externo. Alterações documentais e SQL de outros trabalhos preservados.
- **Próximo passo:** suíte mobile completa pela alteração de finalização, repetir API/gate/tipos afetados e revisar diff. Registrar resultado final e depois preparar candidato/CI/API de homologação antes de reteste no Samsung; nenhum aceite físico inferido.

<a id="cp-20261103-050-correcao-local-do-acesso-validada"></a>

## CP 20261103 050 Correção local do acesso validada

- **Data:** 03/11/2026, 13h10, America/Sao_Paulo.
- **Etapa/estado:** R5, entrega local do ajuste iniciado nos CPs 048–049 após diagnóstico e esclarecimento do usuário. Corrigidos nos fontes o conflito tardio do cadastro e a tela de entrada que permanecia utilizável após autenticar. Sem novo APK, implantação, PostgreSQL externo ou aceite físico; R6 não iniciada.
- **Resultado para o usuário:** e-mail existente é recusado na primeira tela ao solicitar código; OTP e CPF/CNPJ são conferidos nessa mesma tela antes da loja. Consulta de documento exige prova válida vinculada a e-mail/aparelho. Dados livres seguem para loja e criação sem nova emissão de OTP; Já tenho conta oferece entrada direta. Criação final repete prova/duplicidade, preservando a corrida entre conferência e gravação. A prova temporária fica somente na memória privada, não no rascunho/URL/disco; cancelamento descarta resultado atrasado, mudança de dados exige conferência e a validade original da emissão não é prolongada pela verificação.
- **Login:** sinal de conclusão em memória observado fora do Stack remontado; primeiro acesso, reautenticação do mesmo perfil, troca entre contas e recuperação concluída navegam para o app. Flag própria bloqueia formulário/retorno durante finalização, inclusive enquanto carrega licença. Código recusado ou falha local de recuperação não emitem conclusão. A trava de escrita/sync e a capacidade de consultar licença continuam com as regras anteriores. O JSON original confirma login 200 antes da nova emissão 429, sem conter motivos dos antigos 409 ou textos exibidos; não atribuir e-mail/CPF específico retrospectivamente.
- **Diagnóstico/compatibilidade:** rotas de cadastro, ações e seis motivos técnicos fixos reconhecidos, sem textos pessoais, códigos, mensagens livres ou corpos HTTP. API anuncia verificacaoAntecipada e script de build exige esse campo. Rota de verificação é aditiva; fluxo do APK 0.1.9 continua compatível com a API nova. O novo fluxo exige a API nova antes de gerar o próximo APK; não usar equivalência das 299 fontes históricas para os fontes locais atuais.
- **Validação local:** mobile completo: 71 arquivos/592 casos, 587 PASS no sandbox e cinco falhas em syncIntegracao/localhost; os mesmos cinco passaram fora da restrição de rede em pdv-acesso-correcao-sync-http.log. Nenhuma regra de permissão/offline foi afrouxada para fazer o teste passar. Depois foi acrescentado um caso de validade original do OTP; três arquivos/27 casos afetados passaram em pdv-acesso-correcao-expiracao-final.log, total consolidado de 593 casos mobile distintos. API/PGlite: três arquivos/41 casos PASS em pdv-acesso-correcao-api-verificacao.log. Tipos API/mobile PASS em pdv-acesso-correcao-tipos-entrega.log; duas ferramentas PASS em pdv-acesso-correcao-ferramentas.log; sintaxe PowerShell do build aprovada. Regressões incluem prova/limites/consumo, conflitos antes da loja, concorrência na criação final, cancelamento/expiração, persistência sem OTP e conclusão do acesso com Dados real e remontagem. Falhas intermediárias e correções preservadas no CP 049 e logs, sem confundir teste isolado/PGlite com PostgreSQL remoto ou Android físico.
- **Arquivos/evidências:** rotas/testes cadastro API; telas criar-conta/loja e layout, ContaRepo/Dados/hooks, novo useConclusaoLogin, backend/telemetria e testes mobile (incluindo cadastroInicialTela.test.ts); scripts/build-android.ps1. Roadmap, matriz, roteiro e relatório R5 atualizados. Logs/artefatos em builds/pdv-acesso-correcao-*. Nenhum commit criado só para checkpoint; alterações anteriores de README/documentos e SQL de limpeza preservadas.
- **Fechamento documental:** git diff --check PASS; cinco documentos/115 links locais e âncoras, cercas Markdown e existência de destinos conferidos, zero falhas. Resumo em builds/pdv-acesso-correcao-validacao.json; sem acrescentar dados pessoais ou segredos à evidência.
- **Artefato/ambiente preservados:** SHA256 do APK 0.1.9 reconferido como 5fe5118f97dee38c4f92710f9ab433d8f4e7d61cc0cd89d50945ff28ee8448f0. Não houve envio de e-mail real, escrita em aplicação externa, deploy, alteração de credenciais ou limpeza de base/aparelho nesta rodada. API externa permanece na última versão registrada df41823; sem nova consulta remota nesta entrega. Produção/backups e pendências de restauração/limpeza mantidos.
- **Próximo passo:** fixar candidato com novo versionamento, executar CI com PostgreSQL e implantar API compatível somente em homologação antes de compilar/inspecionar novo APK; depois executar o roteiro específico de acesso no Samsung e continuar F01–F19. O app instalado continua na 0.1.9 com os defeitos relatados até receber atualização. Não concluir piloto, conformidade integral ou aceite humano pelos testes locais.


<a id="cp-20261103-051-candidato-0110-e-ci-disparado"></a>

## CP 20261103 051 Candidato 0.1.10 e CI disparado

- **Data:** 03/11/2026, 14h55, America/Sao_Paulo.
- **Etapa:** R5, continuidade autorizada do CP 050. Versionamento 0.1.10/11; fontes fixados no commit e350da7 na branch codex/pdv-homologacao-real, enviados ao repositório privado existente. CI 41688629339 disparado manualmente; produção/main não promovidas.
- **Backup:** pré-atualização solicitado pelo conector e conclusão lida no painel: pdv-pre-acesso-0110-20261103, arquivo aladdin/pdv-postgres-homologacao/2026-11-03T17:52:49.257Z.sql.gz, 22,1 kB, Success em 03/11 às 14h52m50 local. Disco local do servidor; não equivale a cópia externa nem restauração. Retenção/agendamento preservados.
- **Limites:** primeiro envio foi recusado pela revisão automática por destino não verificado. Leitura confirmou repositório privado romulosutil/prisma-pdv-app, permissão ADMIN, branch remota df41823 e owner/repo/ref idênticos ao serviço de homologação; nova avaliação aprovou o envio. Sem contornar o bloqueio. SQL de limpeza local preservado e não incluído no commit.
- **Próximo passo:** aguardar CI PostgreSQL/imagem; só após PASS atualizar pdv-api-homologacao preservando ambiente/fonte, conferir HTTPS e compilar/inspecionar o APK. Nenhum deploy ou APK novo concluído neste checkpoint.


<a id="cp-20261103-052-ajuste-de-tipos-no-ci-limpo"></a>

## CP 20261103 052 Ajuste de tipos no CI limpo

- **Data:** 03/11/2026, 14h56, America/Sao_Paulo.
- **Resultado:** CI 41688629339 falhou no typecheck mobile TS2493: useSegments inferiu tupla de um elemento na instalação limpa. Hook agora declara a interface de segmentos como readonly string[], preservando a comparação de rota. Regressão dirigida da tela e tipos locais repetidos; logs pdv-0110-hook-{regressao,tipos}.log.
- **Estado/próximo passo:** correção mínima para executar novo CI completo no novo SHA; backup do CP 051 preservado. Sem deploy/APK novo; não alegar CI aprovado enquanto o novo run não concluir.


<a id="cp-20261103-053-ci-aprovado-e-api-0110-atualizada"></a>

## CP 20261103 053 CI aprovado e API 0.1.10 atualizada

- **Data:** 03/11/2026, 15h03, America/Sao_Paulo.
- **Etapa/resultado:** R5; CI 41688960912 completed/success no SHA 84dd0dcd9825e7e1c3d04f7bfe08261a34739e79. Tipos, ferramentas, shared, API PostgreSQL 17, mobile, imagem/isolamento aprovados. Deploy de main pulado; produção não promovida. Evidências pdv-0110-ci-aprovado.{json,log}.
- **Homologação:** somente aladdin/pdv-api-homologacao implantada após backup CP 051. Serviço reporta mesmo SHA; ambiente e fonte comparados com inspeção anterior e preservados, autoDeploy false. Sem alteração de banco/schema, credenciais, portas, volumes ou dados.
- **HTTPS externo:** saúde 200 com referência de hora; cadastro configuração contrato 1/verificacaoEmail true/verificacaoAntecipada true; POST /auth/cadastro/verificar sem prova recusado com 400 cadastro_codigo_necessario. Smoke não enviou e-mail nem criou conta. Evidência builds/pdv-0110-http.json. OTP externo/Android físico continuam pendentes.
- **Próximo passo:** compilar 0.1.10/11 com diagnóstico/R8, preservar mapping, conferir assinatura/manifesto/bundle/fontes/alinhamentos e entregar para reteste. Build iniciado, sem declarar conclusão neste checkpoint; dados/backups/APKs anteriores preservados.


<a id="cp-20261103-054-apk-0110-entregue-para-reteste"></a>

## CP 20261103 054 APK 0.1.10 entregue para reteste

- **Data:** 03/11/2026, 15h13, America/Sao_Paulo.
- **Etapa/resultado:** R5; sequência dos CPs 051–053. CI 41688960912 aprovado no commit 84dd0dcd9825e7e1c3d04f7bfe08261a34739e79: 602 casos API/PostgreSQL 17, 593 mobile, 172 shared, total 1.367, tipos, duas ferramentas e imagem/isolamento. Primeira execução falhou e foi corrigida conforme CP 052; não foi promovida a produção.
- **API externa:** somente aladdin/pdv-api-homologacao atualizada no mesmo SHA após backup comprovado no CP 051. Ambiente/fonte comparados e preservados; autoDeploy false. Saúde/hora 200, contrato 1/verificacaoEmail e verificacaoAntecipada true, verificação sem prova recusada com 400 cadastro_codigo_necessario por HTTPS. Nenhum e-mail real/conta criada pelo smoke. Sem mudanças de schema, dados, credenciais, portas ou volumes; produção preservada.
- **Artefato:** builds/pdv-homologacao-0.1.10.apk, versão 0.1.10/versionCode 11, pacote br.com.pdv.mobile.homologacao, 64,628,444 bytes; SHA256 4e32a8cd6f372b9bac7c622d30848c3773a8c4283bb8ac0dd598bb781be6ffdb. Certificado interno idêntico ao da 0.1.9, assinatura v2 aprovada; atualizar sem desinstalar nem limpar dados. APK 0.1.9 e anteriores preservados; hash 0.1.9 reconferido.
- **Build/inspeção:** Gradle BUILD SUCCESSFUL em 8m38s, 656 tarefas (628 executadas/28 atualizadas); R8/minify/shrink ativos, mapping preservado com SHA256 53e375148581a15360d454c6b4f0d47751442c365217bc2db8f16120381e9cfa. Bundle exato 4.292.788 bytes, SHA256 bdbee1dcf3f924055f699a8908de519fcbb55915a19f30eb12b40da3854afd26, 1.892 módulos, gate conectado/diagnóstico PASS; novo hook e endpoint de verificação presentes. 300 fontes/configurações por SHA256, zero divergências; zipalign 16 KB e 29/29 libs ELF ARM64 alinhadas. Manifesto/pacote/versão conferidos; sem RECORD_AUDIO, armazenamento externo ou biometria. Assinatura interna não equivale a distribuição de produção.
- **Evidências:** builds/pdv-homologacao-0.1.10-*; pdv-0110-conferencia-final.json, auditoria-estatica-0110-evidencias.json, pdv-0110-zipalign.log, pdv-0110-manifesto-binario.txt, pdv-0110-ci-aprovado.{json,log}, pdv-0110-ci-contagens.json e pdv-0110-http.json. README de entrega junto ao APK. Documentação/roadmap atualizados; nenhum commit criado apenas para fechamento documental. SQL de limpeza de outro trabalho preservado e não executado.
- **Limites:** inspeção estática/CI/HTTPS não substituem Android físico, recebimento SMTP, scanner real com R8, teclado/TalkBack, SecureStore e arquivos recebidos. Novo OTP/cadastro e entrada corrigida exigem reteste no Samsung. Diagnóstico manual local exclusivo de homologação, sem envio automático ou dados pessoais; não comprova conformidade integral. Limpeza/recuperação/backup restaurado/F01–F19/aceite humano continuam abertos. Cópia externa e alertas permanecem no backlog autorizado.
- **Conferência de fechamento:** seis documentos/128 links e âncoras, cercas/whitespace e git diff --check PASS; 300 fontes sem divergência e hash do APK reconferido. Resultado em builds/pdv-0110-documentos-verificacao.json, zero falhas. Somente documentos alterados após o commit de runtime aprovado; SQL de outro trabalho continua intocado.
- **Próximo passo:** instalar este APK por atualização, testar e-mail existente e CPF/CNPJ após OTP ainda na primeira tela; entrar em conta existente e conferir avanço automático sem novo pedido de código. Exportar diagnóstico se falhar; então continuar ciclo financeiro/offline conforme roteiro. Nenhum checkbox físico/comercial encerrado.

<a id="cp-20261103-055-instalacao-0110-relatada-e-guia-de-acesso"></a>

## CP 20261103 055 Instalação 0.1.10 relatada e guia de acesso

- **Data:** 03/11/2026, 15h23, America/Sao_Paulo.
- **Etapa/estado:** R5, continuidade do CP 054. Usuário informou instalação da 0.1.10 e solicitou acompanhamento passo a passo de cadastro/login. Instalação relatada; ainda sem comprovação nova da versão exibida ou dos comportamentos físicos. Nenhum cenário aprovado por antecipação.
- **Orientação inicial:** abrir PDV Homologação com internet e identificar tela atual (início autenticado, boas-vindas ou entrada), preservando sessão e dados. Não orientar logout/limpeza antes de conhecer pendências e estado do aparelho. Conduzir uma etapa por resposta: e-mail duplicado antes da loja, entrada existente com OTP e avanço automático; depois CPF duplicado com outro e-mail próprio/OTP e cadastro novo quando houver dados de teste apropriados. Não solicitar CPF, e-mail completo ou código no chat.
- **Validação/arquivos:** roadmap e roteiro de reteste consultados; checkpoint e nota do roadmap atualizados. Sem alteração de runtime, novo build, deploy, envio de e-mail ou operação em banco nesta orientação. Evidências técnicas do CP 054 preservadas.
- **Próximo passo:** receber a tela atual e conduzir o primeiro cenário com esperado/observado e diagnóstico em caso de falha. Só registrar PASS nos passos efetivamente observados; F01–F19 e aceite continuam pendentes.


<a id="cp-20261103-056-limpeza-local-relatada-e-primeiro-login"></a>

## CP 20261103 056 Limpeza local relatada e primeiro login

- **Data:** 03/11/2026, 15h24, America/Sao_Paulo.
- **Etapa/estado:** R5, atualização do CP 055. Usuário relatou que já limpou os dados do app antes da orientação e está no login. Não foi ação executada pelo agente nem limpeza do banco de homologação. O teste agora parte de armazenamento local reiniciado, sem equivalência a atualização com sessão preservada. Não presumir recuperação de dados nunca sincronizados nem inexistência de pendências anteriores.
- **Orientação:** usar e-mail da conta existente, solicitar código uma vez e informar somente no app; tocar Entrar uma vez e observar avanço automático para a loja. Em escolha de loja ou oferta de substituir aparelho, relatar a tela antes de confirmar substituição. Em erro, registrar texto/horário e exportar diagnóstico; não insistir no reenvio. Cadastro duplicado será conduzido após confirmar entrada.
- **Validação/limites:** apenas relato da limpeza e da tela atual; código recebido, autenticação, navegação e dados restaurados ainda não observados. Roadmap/roteiro consultados; registro documental e diff conferidos. Sem runtime/build/deploy, envio de mensagem/e-mail pelo agente ou operação em banco.
- **Próximo passo:** receber resultado de chegada do código e navegação após login; nenhum PASS físico ou aceite antecipado.


<a id="cp-20261103-057-login-0110-aprovado-por-relato"></a>

## CP 20261103 057 Login 0.1.10 aprovado por relato

- **Data:** 03/11/2026, 15h26, America/Sao_Paulo.
- **Etapa/resultado:** R5, continuidade do CP 056. Usuário confirmou recebimento do código e entrada direta na loja, sem erro e sem nova solicitação de código. PASS do cenário dirigido de primeiro login após limpeza local, por relato de execução física; sem diagnóstico novo recebido ou observação direta do agente. Não equivale a aceite do piloto, atualização com sessão preservada ou validação completa de SMTP/autenticação.
- **Próxima orientação:** fechar o app pelos recentes e reabrir sem sair da conta ou limpar dados; conferir retomada da loja e ausência de novo OTP. Verificar persistência antes de preparar cadastro duplicado. Fontes mostram que logout preserva identidade local e exige reautenticação; não orientar logout como garantia de voltar ao cadastro nem nova limpeza para contornar fluxo.
- **Documentação/validação:** roteiro e roadmap atualizados com o resultado específico; demais casos de cadastro, reautenticação, troca de perfis e recuperação seguem pendentes. Diff documental conferido. Nenhuma alteração de runtime, build, deploy, sessão ou banco pelo agente.
- **Próximo passo:** receber resultado da reabertura e conduzir cadastro em estado inicial apropriado, preservando evidência/filas. Nenhum F01–F19 ou aceite geral encerrado.


<a id="cp-20261103-058-sessao-retomada-e-preparacao-do-cadastro"></a>

## CP 20261103 058 Sessão retomada e preparação do cadastro

- **Data:** 03/11/2026, 15h29, America/Sao_Paulo.
- **Etapa/resultado:** R5, continuidade do CP 057. Usuário fechou pelos recentes e reabriu a 0.1.10; informou entrada direta na loja sem novo código. PASS dirigido da retomada da sessão por relato físico, sem inferir encerramento forçado/reinício do aparelho/atualização ou homologação integral do SecureStore.
- **Limitação do roteiro:** fontes confirmam que identidade local faz o guarda redirecionar cadastro para loja ou reautenticação; logout preserva essa identidade e não libera cadastro. Usuário só dispõe deste celular. Não orientar tentativa de logout ou limpeza como se fossem caminho normal garantido; definir estado inicial de teste preservando evidências. Cadastro duplicado/novo continuam não executados.
- **Orientação imediata:** conferir em Ajustes > Usuários neste aparelho as contagens de aguardando envio e para revisão; preservar sessão e dados, não tocar Sair. Receber contagens antes de definir preparação adicional para cadastro em instalação sem identidade. Não solicitar valores pessoais/OTP no chat.
- **Arquivos/validação:** roadmap/roteiro e fontes de navegação/perfis consultados; checkpoint e notas documentais atualizados; diff conferido. Sem modificação runtime/build/deploy, exclusão local/remota ou envio de e-mail pelo agente.
- **Próximo passo:** receber contagens e definir preparação adequada para cadastro com um único aparelho, mantendo a execução do cadastro e aceite pendentes.


<a id="cp-20261103-059-fila-zerada-comprovada-na-tela"></a>

## CP 20261103 059 Fila zerada comprovada na tela

- **Data:** 03/11/2026, 15h33, America/Sao_Paulo.
- **Etapa/evidência:** R5, continuidade do CP 058. Captura anexada pelo usuário mostra perfil em uso, 0 aguardando envio, 0 para revisão e última sincronização completa em 03/11/2026 às 15h31m44. Evidência visual dessas contagens naquele instante; não prova integridade de todos os registros nem preservação de preferências e outros dados exclusivamente locais. Não transcrever nome/e-mail exibidos na imagem para a documentação.
- **Próximo passo guiado:** abrir Diagnóstico do teste ativo, Copiar histórico do teste e colar nesta conversa para preservar e conferir versão/eventos da rodada de login antes de definir preparação adicional do cadastro no único celular disponível. Nenhuma orientação de limpeza ou logout executada nesta etapa; contagem zero não foi tratada como autorização para apagar dados.
- **Validação/arquivos:** roteiro e implementação da exportação consultados; checkpoint e roadmap atualizados, diff conferido. Nenhum runtime/build/deploy, escrita no banco ou envio de mensagem externa pelo agente. Cadastro continua não executado e sem aceite; login/reabertura mantêm evidência por relato dos CPs 057–058.


<a id="cp-20261103-060-diagnostico-completo-0110-preservado"></a>

## CP 20261103 060 Diagnóstico completo 0.1.10 preservado

- **Data:** 03/11/2026, 15h38, America/Sao_Paulo.
- **Etapa/evidência:** R5, continuidade do CP 059. Primeira colagem veio truncada em 65.536 caracteres, sem JSON completo; 408 eventos completos puderam ser lidos, sem inventar fechamento ou eventos restantes. Usuário então forneceu o arquivo exportado completo: 107.322 bytes, 456 eventos ordenados (limite 500), app 0.1.10/homologação, Samsung SM-S938B/Android 17, gerado às 15h36m42 local, persistenciaPendente false. Execuções anteriores persistidas aparecem no mesmo histórico, conforme contrato; não exigir ID único.
- **Login/retomada:** emissão /auth/codigo 204 às 15h25m04; vínculos e login 200, login às 15h25m34.310 e navegação para início às 15h25m34.712 (~402 ms depois). Uma emissão e um login no arquivo; reabertura registrada às 15h28m01 no início sem novo OTP, consistente com relatos CPs 057–058. Último sync às 15h36m40 ocioso/zero pendências e zero rejeições. Evidência não certifica todos os dados do servidor nem outros fluxos.
- **Achados adicionais:** uma falha de rede status 0 em /sync/pull às 15h30m34 após background, com recuperação posterior. Quatro avisos de interface tipo erro às 15h27m37/15h30m59/15h34m07/15h36m39, próximos de GET /assinatura 200 e atualização em segundo plano; texto não registrado por privacidade e causa ainda não comprovada. Não declarar a rodada inteira livre de falhas nem atribuir os avisos ao login, que já havia concluído. Sem eventos de erro JS neste arquivo.
- **Preservação/validação:** JSON completo validado e copiado para builds/pdv-0110-reteste-samsung-completo-20261103.json, SHA256 8ff33b4a14e7591fcd4525d8879a7ce23536a6feef9e3cd75837c23183d19bf9; resumo derivado em pdv-0110-reteste-samsung-completo-resumo.json. Colagem incompleta preservada separadamente e rotulada, sem tratá-la como histórico integral. Artefatos locais ignorados pelo Git; sem registrar dados pessoais/códigos. Roadmap e checkpoint atualizados, diff conferido. Nenhum build/deploy/limpeza ou ação remota.
- **Próximo passo:** para executar cadastro no único celular, obter autorização explícita antes de orientar reinício dos dados locais do PDV Homologação. Informar que sessão/preferências/arquivos locais são apagados, enquanto contas e dados sincronizados no servidor permanecem. Histórico já preservado e fila zero observada não substituem essa autorização. Depois conduzir primeiro e-mail duplicado antes da etapa da loja; cadastro e aceite ainda pendentes. Avisos de interface permanecem para investigação própria.


<a id="cp-20261103-061-reinicio-local-autorizado-para-cadastro"></a>

## CP 20261103 061 Reinício local autorizado para cadastro

- **Data:** 03/11/2026, 15h41, America/Sao_Paulo.
- **Autorização/escopo:** usuário autorizou explicitamente limpar os dados locais do PDV Homologação e pediu orientação para limpeza e teste de cadastro. Autorização restrita ao armazenamento local desse aplicativo no único celular; não inclui banco remoto, produção, outros aplicativos, backups ou exclusão do diagnóstico exportado em Downloads/cópia de evidência. Substitui a espera por autorização do CP 060.
- **Preparação comprovada:** histórico completo preservado e fila final ociosa/zero pendências/rejeições no CP 060; captura anterior também mostra zero. Login/reabertura aprovados nos cenários dirigidos por relato/evidência. Limpeza remove sessão/preferências/histórico local, preservando conta e dados já sincronizados no servidor; sem promessa de recuperar dados exclusivos do aparelho.
- **Orientação:** informações do aplicativo PDV Homologação > Armazenamento > Limpar dados > confirmação Android; abrir novamente e escolher Começar. Na primeira tela, preencher nome, e-mail da conta existente e CPF/CNPJ válido, apenas no app; tocar Continuar e enviar código uma vez. Esperado: mensagem de e-mail já cadastrado na primeira tela, antes de loja/OTP/criação. Parar e relatar a mensagem antes de entrar de novo, para permitir prosseguir ao teste de CPF com outro e-mail próprio.
- **Estado/validação:** orientação documentada; execução da limpeza e resultado do cadastro ainda não relatados. Roadmap/roteiro/fontes e rótulos consultados; diff conferido. Nenhuma limpeza, alteração runtime/build/deploy ou operação remota executada pelo agente.
- **Próximo passo:** receber resultado de e-mail duplicado e registrar somente observação efetiva. Depois conduzir CPF duplicado após OTP e cadastro novo conforme dados de teste disponíveis. Quatro avisos de interface do CP 060 seguem em aberto; nenhum aceite geral inferido.


<a id="cp-20261103-062-cadastro-novo-concluido-por-relato"></a>

## CP 20261103 062 Cadastro novo concluído por relato

- **Data:** 03/11/2026, 15h44, America/Sao_Paulo.
- **Etapa/resultado:** R5, retorno do CP 061. Usuário informou uso de e-mail e CPF temporários e conclusão bem-sucedida do onboarding. Registrar cadastro novo concluído por relato físico na rodada da 0.1.10, sem presumir que executou o teste de dados duplicados. Não registrar identificadores pessoais/temporários nem códigos. Limpeza autorizada anteriormente; sua execução não foi confirmada separadamente.
- **Limites da evidência:** relato não detalha recebimento/confirmação do OTP antes da loja, ausência de segundo OTP, tela final ou integridade dos dados da conta nova. Novo diagnóstico ainda não recebido. E-mail duplicado e CPF/CNPJ duplicado permanecem pendentes; não converter sucesso de cadastro novo em aprovação dessas recusas ou aceite geral.
- **Próximo passo guiado:** confirmar se o código foi recebido/validado ainda na primeira tela antes do nome da loja; exportar histórico como arquivo JSON e anexar, preservando sessão atual até guardar evidência. Não orientar nova limpeza antes dessa preservação. Depois retomar testes de duplicidade, usando dados de teste controlados sem expor credenciais no chat. Quatro avisos de interface da rodada anterior continuam em investigação.
- **Arquivos/validação:** roadmap e roteiro atualizados; diff conferido. Sem alteração runtime/build/deploy ou ações em contas/e-mail/banco pelo agente.


<a id="cp-20261103-063-bloqueio-de-cadastro-e-dados-novos-relatados"></a>

## CP 20261103 063 Bloqueio de cadastro e dados novos relatados

- **Data:** 03/11/2026, 15h47, America/Sao_Paulo.
- **Etapa/resultado:** R5, esclarecimento do CP 062. Usuário afirmou que funcionou tudo, houve bloqueio ao tentar criar uma conta e conseguiu criar com dados novos. Atualiza o estado anterior: tentativa recusada também foi executada por relato; não continuar descrevendo toda recusa como não executada. Cadastro novo continua com sucesso geral relatado.
- **Precisão pendente:** relato não separa se o bloqueio foi por e-mail repetido, CPF/CNPJ repetido ou ambos, nem fornece a mensagem/ordem individual de cada recusa. Manter essas duas evidências separadas até esclarecer; não presumir teste independente de ambos. Novo JSON desta rodada não recebido; não exigir repetição de exportação nesta resposta.
- **Escopo de aprovação:** funcionamento do fluxo testado confirmado verbalmente; não equivale a aceite comercial geral, integridade financeira, todos os perfis/recuperação, tratamento dos quatro avisos de interface ou encerramento de F01–F19. Login e retomada da sessão já registrados nos CPs 057–060.
- **Arquivos/validação:** roadmap e roteiro atualizados com a correção do relato; diff conferido. Nenhum runtime/build/deploy/limpeza/envio de e-mail ou operação de banco pelo agente.
- **Próximo passo:** confirmar qual dado repetido causou bloqueio; registrar os casos correspondentes e depois prosseguir ao teste de produto/câmera e operação, mantendo os cenários ainda não observados abertos.


<a id="cp-20261103-064-recusa-por-email-e-segunda-tentativa"></a>

## CP 20261103 064 Recusa por e-mail e segunda tentativa

- **Data:** 03/11/2026, 15h49, America/Sao_Paulo.
- **Etapa/evidência:** R5, esclarecimento do CP 063. Usuário atribuiu a primeira recusa ao e-mail e informou novo bloqueio ao tentar novamente. Registrar recusa por e-mail no fluxo de cadastro por relato; CPF/CNPJ duplicado não comprovado. Cadastro com dados novos, login e retomada mantêm resultados anteriores.
- **Distinção técnica:** /auth/cadastro/codigo verifica limites antes de consultar e-mail existente. Primeira requisição pode retornar 409 email_ja_cadastrado; repetição em menos de 60 s pode retornar 429 limite_autenticacao, sem eliminar a verificação de duplicidade. Essa sequência é hipótese compatível com os fontes; não atribuir status/motivo definitivo sem mensagem ou diagnóstico da rodada. Não chamar a segunda recusa automaticamente de defeito ou de teste de CPF.
- **Próximo passo guiado:** pedir apenas o texto lembrado da segunda mensagem, distinguindo Este e-mail já tem acesso de Muitas tentativas; não induzir novas tentativas agora. CPF duplicado e ordem exata da recusa seguem pendentes.
- **Arquivos/validação:** roadmap/roteiro e fontes de cadastro/limites/mensagens consultados; checkpoint e notas atualizados, diff conferido. Nenhuma modificação runtime/build/deploy ou ação no servidor pelo agente; sem aceite geral inferido.


<a id="cp-20261103-065-limite-confirmado-e-teste-de-cpf-duplicado"></a>

## CP 20261103 065 Limite confirmado e teste de CPF duplicado

- **Data:** 03/11/2026, 15h55, America/Sao_Paulo.
- **Etapa/evidência:** R5, esclarecimento do CP 064. Usuário confirmou mensagem Muitas tentativas, aguarde alguns minutos na segunda tentativa. Registrar limite de tentativas exibido por relato, distinto da recusa anterior atribuída ao e-mail. Sem novo JSON/status HTTP dessa rodada; não inventar código de status ou tempo exato.
- **Próximo cenário:** CPF/CNPJ duplicado com outro e-mail acessível ainda não cadastrado e exatamente o documento da conta de teste criada com sucesso. Confirmar OTP na primeira tela; esperado conflito do documento antes da etapa da loja/criação. Teste ainda não executado/validado.
- **Preparação:** se já estiver na primeira tela de cadastro, mantê-la e preencher os dados do cenário. Se estiver dentro da loja, preservar o diagnóstico atual por exportação e verificar zero pendências/rejeições antes de reiniciar somente dados locais do PDV Homologação, dentro da autorização vigente do CP 061. Não pedir nova autorização para o mesmo escopo já autorizado. Se houver pendências ou limite novamente, interromper tentativas e relatar. Não apagar arquivo exportado, dados remotos, produção, backups ou outros aplicativos.
- **Validação/arquivos:** roadmap/roteiro e rótulos do formulário consultados; checkpoint e notas atualizados; diff conferido. Nenhuma limpeza/runtime/build/deploy/ação no servidor executada pelo agente. Cadastro novo/login/retomada mantêm as evidências anteriores, sem aceite geral inferido.
- **Próximo passo:** receber mensagem e momento da recusa do documento; só então concluir o cenário correspondente e prosseguir ao produto/câmera/venda.


<a id="cp-20261103-066-cpf-repetido-aceito-relatado-em-investigacao"></a>

## CP 20261103 066 CPF repetido aceito relatado em investigação

- **Data:** 03/11/2026, 15h59, America/Sao_Paulo.
- **Etapa/incidente:** R5, retorno do CP 065. Usuário relatou criação de nova conta com e-mail novo e CPF repetido, sem recusa. Cenário de duplicidade de documento marcado FAIL por relato físico, causa em investigação; não avançar a rodada guiada para vendas enquanto esclarecer. Não presumir dois registros com CPF canônico idêntico no servidor antes de obter evidência.
- **Inspeção:** fontes consultados têm comparação do documento na verificação antecipada e criação final; schema/migração 0000 declaram contas_documento_unique. Client envia documento normalizado e Dados o vincula à prova local. Inspeção externa do serviço confirmou SHA 84dd0dc/ref exclusiva/autoDeploy false. Nenhuma alteração de configuração ou banco realizada. Constraint declarada no código não é prova de constraint ativa no banco externo.
- **Limites/próximo passo:** conector não expôs consulta SQL somente leitura na descoberta; não criar serviço, porta ou ferramenta administrativa para contornar. Acrescentar reprodução integrada mobile/API local, verificar comparação de documento normalizado e criação final; pedir JSON exportado desta nova rodada, preservando instalação, conta e arquivos. Diagnóstico antigo dos CPs 059–060 não representa esta tentativa; não solicitar CPF/OTP no chat nem modificar runtime sem causa reproduzida.
- **Arquivos/estado:** checkpoint e roadmap atualizados, alterações anteriores preservadas. Sem limpeza, build, deploy, novo cadastro remoto ou envio de e-mail pelo agente. Evidências da reprodução ainda pendentes neste registro. Aceite do piloto permanece aberto; recusas de e-mail/cadastro novo/login anteriores mantêm o escopo de seus relatos.


<a id="cp-20261103-067-reproducao-integrada-de-cpf-e-evidencia-real-pendente"></a>

## CP 20261103 067 Reprodução integrada de CPF e evidência real pendente

- **Data:** 03/11/2026, 16h01, America/Sao_Paulo.
- **Etapa/resultado:** R5, investigação do CP 066. Novo teste integrado executa Dados + BackendHttp + API + PGlite com migrações e fila de e-mail de fixture cifrada: cria primeira conta com CPF válido normalizado de entrada com máscara, tenta outro e-mail com o mesmo CPF, recebe 409 documento_ja_cadastrado na conferência antecipada e também na criação final direta. Banco local mantém exatamente uma conta e uma sessão. Não há envio SMTP real ou operação em homologação nesse teste.
- **Validação:** dois arquivos/sete casos PASS (integração nova + tela inicial) em builds/pdv-cpf-duplicado-integracao.log; tipos mobile PASS em pdv-cpf-duplicado-tipos.log. Novo arquivo apps/mobile/test/cpfDuplicadoIntegracao.test.ts ainda local, sem commit/CI/deploy. Código runtime e APK não alterados. Teste de UI existente usa mock de Dados e não foi apresentado como execução nativa completa.
- **Interpretação:** falha relatada no aparelho permanece aberta; sucesso local não a invalida nem comprova schema/dados externos. Constraint declarada e comparação nos fontes não bastam para atribuir causa à tentativa real. Inspeção remota confirmou a versão de API entregue, sem SQL de leitura disponível no conector; não foram criados acessos administrativos, portas ou recursos.
- **Próximo passo necessário:** receber arquivo JSON exportado desta tentativa, mantendo app/conta/dados. Conferir chamadas de verificação e criação e eventual 201; não usar o diagnóstico antigo de login como se fosse a rodada de cadastro. Não pedir CPF completo/OTP no chat, não apagar contas/dados e não produzir correção especulativa. Depois correlacionar a persistência real por método de leitura autorizado disponível e corrigir a causa comprovada.
- **Documentação:** roadmap e roteiro atualizados; diff conferido. CPF duplicado continua FAIL por relato, aceite/ciclo financeiro não liberados por estes testes. Quatro avisos de interface anteriores mantêm investigação própria.


<a id="cp-20261103-068-json-mostra-emissao-de-codigo-sem-criacao"></a>

## CP 20261103 068 JSON mostra emissão de código sem criação

- **Data:** 03/11/2026, 16h07, America/Sao_Paulo.
- **Etapa/evidência:** R5, investigação do relato CPs 066–067. Novo JSON completo recebido: 15.150 bytes, 65 eventos ordenados (limite 500), app 0.1.10/homologação, Samsung SM-S938B/Android 17, gerado às 16h05m36 local, persistenciaPendente false. Preservado em builds/pdv-0110-cpf-relatado-diagnostico.json, SHA256 e620e36aeeb708cb23a24f114a23da6a24ea3852c71ec2ece645f03f90912a9e; resumo em pdv-0110-cpf-relatado-resumo.json.
- **Sequência comprovada:** às 15h46m59, /auth/cadastro/codigo 409 email_ja_cadastrado; às 15h47m06, mesmo endpoint 429 limite_autenticacao. Nova abertura de /criar-conta às 15h55m56 e emissão 200 às 15h57m49. Só essas três requisições HTTP no arquivo: não há /auth/cadastro/verificar, POST /contas, rota /loja ou criação 201. Sync final às 16h05m25 sem_sessao, zero pendências/rejeições. Sem erro JS/aviso_interface nesta execução.
- **Interpretação:** arquivo comprova recusa por e-mail e limite anteriormente relatados, mas não comprova criação de conta nem aceitação de CPF repetido. A emissão do OTP aceita e-mail novo sem criar conta; comparação do CPF ocorre após confirmação do código, antes da loja. Relato de CPF duplicado criado permanece histórico, com causa não comprovada; cenário atual inconclusivo até completar verificação. Não afirmar que nenhuma conta tenha sido criada em outra rodada/execução ausente deste arquivo, nem atribuir culpa ao usuário.
- **Orientação:** voltar ao formulário, manter exatamente o CPF/CNPJ da conta existente e e-mail novo, preencher o código recebido e tocar Confirmar e continuar uma vez. Se o código expirar (10 min da emissão), solicitar outro e enviar uma vez antes de confirmar. Esperado conflito de CPF ainda na primeira tela; parar e informar mensagem/tela. Código nunca deve ser enviado no chat. Nenhuma nova limpeza solicitada.
- **Validação/arquivos:** JSON e ordem temporal validados por script; fontes/roteiro consultados, roadmap e roteiro atualizados, diff conferido. Sem alteração runtime/build/deploy, credenciais ou dados remotos; nenhuma correção especulativa. Novo teste integrado do CP 067 preservado localmente.
- **Próximo passo:** receber resultado da confirmação OTP e recusa/avanço, exportar novo JSON se chegar à loja ou criar conta com documento repetido. Cadastro físico duplicado permanece não aprovado, assim como aceite geral.


<a id="cp-20261103-069-testes-automatizados-de-acesso-iniciados"></a>

## CP 20261103 069 Testes automatizados de acesso iniciados

- **Data:** 03/11/2026, 16h10, America/Sao_Paulo.
- **Escopo:** usuário pediu execução dos testes pelo agente. Rodadas dirigidas de API e mobile iniciadas em ambientes isolados/fixtures; sem uso de e-mail temporário do usuário, OTP real, contas remotas, produção ou limpeza do telefone.
- **Android:** consulta ADB inicialmente falhou no sandbox; repetida fora da restrição, retornou lista vazia. Nenhum Samsung conectado detectado; não afirmar automação física. Nenhum comando de instalação/input/limpeza foi emitido ao aparelho.
- **Próximo passo:** concluir suítes dirigidas e reforçar cobertura do formulário com Dados/BackendHttp/API reais em fixture, incluindo CPF repetido após código. Registrar resultados, limites e pendências físicas antes de encerrar. Sem mudança runtime/deploy.


<a id="cp-20261103-070-96-casos-de-acesso-automatizados-aprovados"></a>

## CP 20261103 070 96 casos de acesso automatizados aprovados

- **Data:** 03/11/2026, 16h11, America/Sao_Paulo.
- **Etapa/resultado:** R5, execução solicitada no CP 069 concluída localmente: quatro arquivos/49 casos API, seis arquivos/45 casos mobile e mais dois casos novos de formulário integrado à API, total 96 casos PASS. Tipos API/mobile PASS. Não inclui novo CI remoto/PostgreSQL dedicado nem execução nativa do Samsung.
- **Cobertura:** e-mail existente, limite de repetição, OTP inválido/expirado/uso único/cinco erros, cadastro novo/prova antes da sessão, conflito de CPF antecipado/final, corrida na criação, login/reautenticação/troca de perfil/recuperação e finalização após remontagem, conforme as suítes dirigidas executadas. Cadastro com CPF normalizado e outro e-mail recusado na conferência após OTP; banco de teste permaneceu com uma conta e uma sessão.
- **Nova integração do formulário:** apps/mobile/test/cadastroFormularioApiIntegracao.test.ts usa telas criar-conta/loja e contexto reais, Dados/BackendHttp reais, API via app.inject e PGlite com migrações e entrega cifrada de fixture. OTP lido pelo próprio teste na fila de fixture; sem SMTP real. Primeiro caso insere conta original, preenche formulário com outro e-mail/CPF com máscara, confirma OTP e exige erro junto ao CPF, sem navegação ou sessão nova. Segundo caso exige zero contas antes do OTP e antes da confirmação da loja, e uma conta/sessão apenas após criar. Componentes nativos e navegação Expo são substituídos por renderizador/observações de teste; não apresentar como E2E Android.
- **Correção de fixture:** primeira execução dos dois casos novos falhou porque a consulta de teste procurava e-mail diretamente na tabela cifrada de entregas, que não tem tal coluna. Fixture corrigida para buscar por codigos_login e vínculo codigoId; repetição dos dois casos PASS. Falha preservada em pdv-acesso-formulario-api-integrado.log; nenhum runtime foi alterado por ela.
- **Evidências:** builds/pdv-acesso-automatizado-api.log (49), pdv-acesso-automatizado-mobile.log (45), pdv-acesso-formulario-api-integrado-final.log (2), pdv-acesso-automatizado-tipos.log. Resumo em pdv-acesso-automatizado-resumo.json. Novos testes deste lote e do CP 067 ainda locais; sem novo commit/deploy/APK, sem escrita em banco externo ou contas/e-mails do usuário. Diff conferido; alterações anteriores preservadas.
- **Limites/próximo passo:** ADB fora do sandbox retornou zero aparelhos, conforme CP 069; sem automação física ou nova instalação/limpeza no telefone. Nos cenários locais executados, nenhuma conta duplicada foi criada e nenhuma correção runtime foi necessária. JSON real do CP 068 termina antes de confirmar OTP/criar conta; não comprova duplicidade. Para automação física, será necessária conexão ADB autorizada ou ambiente Android apropriado; não requisitar OTP no chat. Piloto financeiro, avisos de interface anteriores e aceite geral continuam abertos.


<a id="cp-20261103-071-preparacao-de-emulador-android"></a>

## CP 20261103 071 Preparação de emulador Android

- **Data:** 03/11/2026, 16h15, America/Sao_Paulo.
- **Escopo:** usuário solicitou teste emulando. Consultados roadmap/CP 070 e ambiente Android. SDK tinha ferramentas de build/ADB, mas não emulator.exe nem AVD/imagens instalados; testes anteriores por renderizador não são tratados como emulação Android.
- **Ambiente:** checagem fora do sandbox mostrou Intel i5-11400F, aproximadamente 32 GB RAM/156 GB livres e HypervisorPresent true. Consulta de recurso opcional do Windows requer elevação administrativa e não foi alterada. Nenhum dado do Samsung/produção tocado.
- **Avanço/próximo passo:** instalação do pacote oficial emulator solicitada ao SDK Manager existente; aguardar resultado e verificar aceleração antes de baixar imagem/gerar AVD pdv-. Aceitação de nova licença, alteração de recurso de segurança/Windows ou reinício do computador não foram autorizados por inferência. Sem APK instalado/Android emulado executando neste checkpoint. Logs em builds/pdv-emulador-*.


<a id="cp-20261103-072-emulador-instalado-e-boot-em-diagnostico"></a>

## CP 20261103 072 Emulador instalado e boot em diagnóstico

- **Data:** 03/11/2026, 16h22, America/Sao_Paulo.
- **Avanço:** pacote oficial Android Emulator 37.2.13 e imagem Google APIs Android 15/API 35 x86_64 instalados pelo SDK Manager existente, sem novo aceite de licença solicitado. AVD pdv-acesso-api35 criado em builds/pdv-avds com perfil Pixel 7. -accel-check retornou WHPX instalado/utilizável (exit 0). Nenhum recurso do Windows alterado, nenhuma conta Google adicionada.
- **Boot:** duas inicializações (gráficos SwiftShader e auto) chegam a Windows Hypervisor Platform accelerator is operational, mas ADB permanece offline e ainda não há janela Android controlável. Primeira instância exclusiva interrompida após verificar PID e launcher; sem tocar outro processo/aparelho. Ainda não houve instalação do APK nem teste Android emulado.
- **Limites/próximo passo:** investigar boot com alternativa de aceleração somente do processo do AVD; não desativar proteções do Windows ou reiniciar o computador por inferência. Logs pdv-emulador-runtime* e instalação em builds/. Samsung e dados de homologação/produção preservados. Android 15 não equivale ao Android 17 do Samsung.

<a id="cp-20261103-073-android-emulado-iniciado-e-apk-instalado"></a>

## CP 20261103 073 Android emulado iniciado e APK instalado

- **Data:** 03/11/2026, 21h03, America/Sao_Paulo.
- **Avanço:** tentativas adicionais da 37.2.13, incluindo sem aceleração/sem GPU e CLI oficial, não concluíram boot. AVD exclusivo pdv-acesso-api35-curto criado em C:/p/pdv-avd. Versão oficial anterior 36.2.12 extraída em builds/pdv-emulador-36.2.12 sem substituir o SDK; SHA256 do ZIP conferido com arquivo oficial: b0cf63f996d41eb75b0154938ff4a2e0140eab2625b9784cdc9d03ffbb1900df. Essa versão iniciou com WHPX/SwiftShader e Vulkan desativado somente no processo.
- **Validado:** emulator-5586 device, sys.boot_completed=1 e ABI x86_64,arm64-v8a. Instalação do APK entregue pdv-homologacao-0.1.10.apk via ADB retornou Success. Nenhum dado de telefone físico limpo/alterado, nenhuma conta criada ou teste de cadastro/login concluído ainda.
- **Interface/limites:** captura da janela Windows não prosseguiu por timeout de aprovação do Computer Use; não é evidência de tela do aplicativo. Ferramentas oficiais Android CLI de layout/input/screen disponíveis para teste nativo no AVD. Intervalo de espera não conta como execução contínua de teste. Logs de boot em builds/pdv-emulador-36.2.12-boot.log e tentativas anteriores preservados.
- **Próximo passo:** iniciar o app no AVD, observar telas e executar cenários de acesso autorizados, distinguindo API real de fixtures e dados sintéticos. Android 15 emulado não equivale ao Samsung/Android 17; aceite físico continua pendente. Sem mudança de runtime, deploy ou proteções do Windows.

<a id="cp-20261103-074-variante-nativa-para-emulador-em-compilacao"></a>

## CP 20261103 074 Variante nativa para emulador em compilação

- **Data:** 03/11/2026, 21h05, America/Sao_Paulo.
- **Resultado do APK ARM:** atividade iniciou, porém processo encerrou antes da primeira tela com couldn't find DSO to load: libreactnative.so. Log em builds/pdv-emulador-crash-inicial.log; layout capturado era launcher Android, não tela do PDV. Tradução arm64 do AVD não foi suficiente para esse carregamento; não concluir falha do Samsung ou de cadastro a partir dessa incompatibilidade.
- **Construído/em andamento:** scripts/build-android.ps1 recebeu opção -Emulador, selecionando x86_64 e sufixo -emulador em todos os artefatos. Padrão ARM preservado. Compilação release com R8/mesmos fontes e API HTTPS de homologação iniciada; prebuild PASS, Gradle em execução. APK entregue anteriormente preservado, sem mudança na lógica do produto ou deploy.
- **Próximo passo/limites:** concluir build, verificar assinatura/metadados/bundle e ausência de divergência de fontes; instalar variante x86_64 no AVD e executar cenários. Nenhum cadastro/login emulado validado até aqui; nenhum e-mail/conta remoto utilizado.

<a id="cp-20261103-075-release-x86-64-abriu-no-android"></a>

## CP 20261103 075 Release x86_64 abriu no Android

- **Data:** 03/11/2026, 21h13, America/Sao_Paulo.
- **Construído/validado:** variante 0.1.10/11 x86_64, R8 e assinatura v2 com mesmo certificado interno; Gradle SUCCESS em 8m15s, 644 tarefas. APK builds/pdv-homologacao-0.1.10-emulador.apk, SHA256 8ad1dce84f1a949fa3331a1bc899c33dcae63976564bb2f3da5851e860c9f35f. Inspeção release PASS, 1.892 fontes no mapa. Inventários de 300 arquivos originais/emulador sem diferenças; bundle Hermes idêntico, SHA256 bdbee1dcf3f924055f699a8908de519fcbb55915a19f30eb12b40da3854afd26. APK ARM original reconferido/preservado.
- **Android emulado:** instalação com ABI x86_64 retornou Success; atividade iniciou e layout nativo confirmou PDV Homologação/boas-vindas/Começar/Já tenho conta. Screenshot builds/pdv-emulador-boas-vindas.png. Ferramentas oficiais Android CLI layout/input/screen usadas, sem controle da janela Windows. Incompatibilidade ARM do CP 074 resolvida para o ambiente de testes, sem mudança na lógica do app.
- **Reprodução:** opção -Emulador documentada no README; AST PowerShell PASS e build real aprovado. Scripts/evidências usam sufixos separados. Variante aponta API HTTPS real de homologação e não contém ferramenta de simulação de acesso. Nenhum OTP desativado ou usuário de produção alterado.
- **Próximo passo/limites:** executar cenários nativos com fixture sintética e aliases de e-mail para códigos reais. Capturas textuais serão sanitizadas para não persistir OTP. Até este ponto apenas abertura validada; cadastro/login completos e aceite físico pendentes.

<a id="cp-20261103-076-quatro-cenarios-nativos-e-otp-pendente"></a>

## CP 20261103 076 Quatro cenários nativos e OTP pendente

- **Data:** 03/11/2026, 21h18, America/Sao_Paulo.
- **Validado no Android emulado/API real:** quatro cenários PASS: cadastro vazio exige nome/e-mail/documento; e-mail malformado e CPF com dígitos repetidos recusados no formulário; dados sintéticos válidos solicitam OTP e permanecem na primeira etapa; código inválido de seis dígitos é recusado sem abrir a loja. Asserções textuais conferidas e resumo em builds/pdv-emulador-acesso-resultados.json, com layouts sanitizados correspondentes. Abertura/compilação têm evidência separada CP 075.
- **E-mail:** mensagem real entregue ao alias de teste do Gmail do usuário. Busca/leitura limitada a esse destinatário recém-usado; conector retorna explicitamente [one-time authentication code withheld], sem expor OTP ao agente. Não buscar o código por outro caminho nem alterar a autenticação para contornar essa proteção. Nenhum código verdadeiro registrado em arquivo/checkpoint/chat.
- **Entrada necessária:** campo do código deixado vazio no AVD pdv-acesso-api35-curto/emulator-5586; solicitada ao usuário digitação direta do OTP e Confirmar e continuar, sem enviar código no chat. Android/AVD permanece aberto aguardando essa entrada. Não avançar por inferência ou contar envio de OTP como criação de conta.
- **Pendências:** confirmação válida e criação da conta sintética, recusa de e-mail existente/limite, CPF repetido com outro e-mail após OTP, login e retomada. Sem sessão/conta nova comprovada na última observação; fluxo físico e aceite geral permanecem abertos. Não houve deploy, alteração do Samsung ou lógica do app.
- **Ferramentas/checagens:** Android CLI oficial para interações nativas; wrapper local lê saída CP1252 em memória e sanitiza e-mails/CPF/códigos antes de gravar. Saídas iniciais com acentos corrompidos preservadas; decodificação corrigida para as observações posteriores, sem atribuir isso ao app. git diff --check PASS; apenas o AVD exclusivo atual permanece em execução. Script de build/README alterados e validados no CP 075, ainda sem commit/CI novo. Próximo passo depende da confirmação direta do usuário no AVD.

<a id="cp-20261103-077-cadastro-e-retomada-emulados-aprovados"></a>

## CP 20261103 077 Cadastro e retomada emulados aprovados

- **Data:** 03/11/2026, 21h20, America/Sao_Paulo.
- **Entrada recebida/validada:** usuário informou pronto após digitar OTP diretamente no AVD. Layout posterior confirmou etapa 2/Como se chama sua loja, sem solicitar outro código. Nenhum OTP lido/registrado pelo agente.
- **Execução nativa/API real:** nome sintético de loja preenchido; Criar minha conta abriu pagamentos (homologação liberada), seguido de câmera/Agora não e dashboard Online, QA/PDV Emulador 20261103, zero vendas/valores. Nova conta sintética criada na homologação por essa ação; nenhuma venda, assinatura paga ou operação financeira executada. Após force-stop e abertura fria, mesma dashboard/loja retornou sem OTP. Layouts builds/pdv-emulador-apos-confirmacao-usuario-layout.json, conta-criada, camera-onboarding, dashboard-nova-conta e retomada-apos-cadastro preservados.
- **Resultado/limites:** confirmação válida, criação/onboarding e retomada após cadastro PASS no AVD API 35, complementando quatro casos do CP 076. Não equivale a login com uma nova solicitação de código nem encerra CPF/e-mail repetidos ou relato físico.
- **Próximo lote:** reset somente do pacote de teste no AVD identificado como emulador, após preservar evidências, para simular instalação nova e tentar e-mail existente/limite e outro e-mail com o mesmo CPF sintético. Conta remota de teste permanece; Samsung/produção e dados de outros apps preservados. Será necessária outra confirmação OTP direta do usuário para o CPF repetido e depois para login.

<a id="cp-20261103-078-email-repetido-e-limite-emulados-aprovados"></a>

## CP 20261103 078 E-mail repetido e limite emulados aprovados

- **Data:** 03/11/2026, 21h22, America/Sao_Paulo.
- **Executado:** screenshot/dashboard anterior preservado; ro.kernel.qemu=1 conferido antes de pm clear exclusivamente br.com.pdv.mobile.homologacao no emulator-5586. Conta remota sintética preservada. Boas-vindas reapareceu, simulando nova instalação, sem tocar telefone/produção.
- **Resultado nativo/API real:** cadastro com e-mail da conta recém-criada recusado ainda na primeira tela: Este e-mail já tem acesso. Entre com seu código pessoal. Repetição imediata mostrou Muitas tentativas. Aguarde alguns minutos e tente novamente. Layouts builds/pdv-emulador-email-repetido-layout.json e limite-tentativas-email preservados/sanitizados. Asserções do lote anterior e deste elevam resumo a nove cenários emulados PASS.
- **CPF repetido em andamento:** alterado somente e-mail para segundo alias livre da fixture, mantendo nome/CPF sintético da conta anterior. Código solicitado, primeira etapa preservada e campo de OTP visível. Usuário solicitado a digitar diretamente novo código do alias com cpf e confirmar. Emitir OTP não constitui aprovação do documento nem criação de outra conta.
- **Pendências/próximo passo:** conferir resultado após OTP válido, esperado erro de documento antes da etapa da loja; depois testar Já tenho conta/login/retomada com novo código pessoal. Nenhum desses cenários posteriores concluído neste registro; nenhum código verdadeiro capturado ou bypass de autenticação.

<a id="cp-20261103-079-cpf-repetido-bloqueado-no-android-emulado"></a>

## CP 20261103 079 CPF repetido bloqueado no Android emulado

- **Data:** 03/11/2026, 21h23, America/Sao_Paulo.
- **Entrada/resultado:** usuário confirmou novo OTP diretamente no AVD. Observação posterior manteve o formulário inicial, com erro junto ao documento: Já existe uma conta com este CPF/CNPJ. Entre na conta ou procure o suporte. Nome e CPF foram mantidos da fixture recém-cadastrada; apenas e-mail trocado para alias distinto. Não abriu etapa da loja ou dashboard.
- **Evidência:** builds/pdv-emulador-cpf-repetido-apos-otp-layout.json sanitizado. Cenário de duplicidade de documento após prova válida PASS em Android API 35/release x86_64/API real de homologação. Não criado outro cadastro pelo agente nesta tentativa; não afirmar contagem global de banco sem consulta própria. Não reproduziu o comportamento de CPF ignorado relatado anteriormente, cujo diagnóstico CP 068 terminava antes de verificar OTP.
- **Limites/próximo passo:** relato histórico físico preservado, sem encerrar aceite Samsung nem inferir a causa daquele relato. Próximo lote testa Já tenho conta sem autenticar automaticamente, código inválido/válido no login e retomada. Código verdadeiro permanece fora dos registros.

<a id="cp-20261103-080-rodada-emulada-concluida-com-achado-de-mensagem"></a>

## CP 20261103 080 Rodada emulada concluída com achado de mensagem

- **Data:** 03/11/2026, 21h25, America/Sao_Paulo.
- **Escopo concluído:** teste dirigido de cadastro/login na variante release x86_64 0.1.10/11, Android API 35, API HTTPS real de homologação, com três confirmações OTP digitadas diretamente pelo usuário. Uma conta sintética criada; conta/loja permanecem para testes. Nenhuma operação financeira executada. Variante tem mesmos 300 fontes/bundle Hermes do APK ARM do Samsung (CP 075), mas é outro binário/ABI e não constitui aceite físico.
- **Resultados:** 14 verificações funcionais PASS no resumo builds/pdv-emulador-acesso-resultados.json: obrigatoriedade; e-mail/CPF inválidos; emissão OTP sem avançar; OTP inválido no cadastro; OTP válido antes da loja; criação/onboarding; retomada após cadastro; e-mail repetido; limite imediato; CPF repetido após OTP de outro e-mail; Já tenho conta sem login automático; recusa de OTP inválido no login; login válido diretamente à dashboard; retomada após login. São verificações de fluxos no mesmo AVD, não 14 instalações independentes ou uma suíte financeira completa.
- **Login final:** após recusa do CPF, Já tenho conta abriu Entrar na sua conta, sem autenticar. Código pessoal solicitado para a conta original; código inválido manteve login. Usuário digitou código verdadeiro; layout confirmou dashboard Online/mesma loja, sem pedir novo OTP. Force-stop e abertura fria retornaram à mesma dashboard. Evidências login-valido-apos-usuario, retomada-apos-login, ja-tenho-conta-sem-login-automatico e login-otp-invalido, além de screenshot builds/pdv-emulador-login-final.png.
- **Achado FAIL de mensagem:** OTP inválido no login exibiu Sua sessão não é mais válida. Entre de novo., em vez de indicar código inválido/expirado. A recusa funcional PASS não aprova esse texto. Fonte confirma causa: API emitir 401/codigo_invalido em servicos/codigoLogin.ts, enquanto BackendHttp ignora corpo de todo 401 e converte status em nao_autorizado (linhas 49, 218, 272), usando mensagem de sessão de backend.ts. Não houve autenticação com código inválido na observação. Nenhuma correção runtime implementada nesta rodada; não afirmar que a mensagem esteja corrigida no APK entregue.
- **Checagens/preservação:** AST do script e build release real PASS, assinatura/gate de bundle PASS; hashes original/emulador reconferidos. APK ARM original permanece 4e32a8cd6f372b9bac7c622d30848c3773a8c4283bb8ac0dd598bb781be6ffdb; x86_64 8ad1dce84f1a949fa3331a1bc899c33dcae63976564bb2f3da5851e860c9f35f. Sem novo CI, commit, deploy, mudança de proteções do Windows ou operação no Samsung/produção. Script de build/README e documentação locais alterados, trabalhos anteriores preservados. AVD permanece aberto na dashboard para inspeção; somente fixture sintética nesse app.
- **Limites/próximo passo:** comportamento de CPF ignorado não reproduzido no cenário nativo/servidor real (CP 079); relato físico anterior mantido, sem conclusão retroativa. Corrigir mensagem nas rotas públicas de login preservando tratamento seguro de sessões protegidas, validar regressão e novo reteste antes de entregar APK posterior. Expiração longa, recuperação/troca de perfis, scanner, ciclo financeiro/offline e aceite físico continuam fora desta rodada. Roadmap/roteiro atualizados; não encerrar R5/R6 por esses resultados.

<a id="cp-20261103-081-mensagem-de-codigo-invalido-corrigida-localmente"></a>

## CP 20261103 081 Mensagem de código inválido corrigida localmente

- **Data:** 03/11/2026, 21h31, America/Sao_Paulo.
- **Solicitação/etapa:** usuário autorizou corrigir mensagem do CP 080 e pediu indicação da próxima fase. Correção de acesso R5 construída e validada localmente; piloto e aceite geral permanecem abertos.
- **Construído:** apps/mobile/src/servicos/backendHttp.ts classifica 401 das provas públicas /auth/vinculos e /auth/login como codigo_invalido, exibindo a mensagem fixa existente Código inválido ou expirado. Confira o código ou solicite outro. Opção explícita somente nessas duas chamadas; nenhum corpo 401 lido nem mensagem livre do servidor exibida. Rotas protegidas mantêm invalidação da credencial correspondente e mensagem de sessão vencida. Outras rotas públicas, recuperação, limites 429 e rede preservam tratamento anterior. Sem mudança na API, prova de código, autorização ou schema.
- **Testes de regressão:** backendAcesso.test.ts cobre as duas provas, ausência de Authorization/callback e corpo 401 que lançaria erro se lido, além de sessão protegida e outra rota pública. acessoApiIntegracao.test.ts usa BackendHttp/Dados/API/PGlite/SQLite reais em fixture local: código incorreto e expirado geram os dois 401 reais, mensagem correta e preservam sessão anterior. Sem SMTP/contas remotas ou códigos reais.
- **Resultados:** primeiro lote: cinco arquivos/60 testes PASS (backendAcesso, acessoApiIntegracao, acessoMobile, backendRecuperacao, backendSync). Segundo: acessoApiIntegracao e recuperacaoTela, 21 PASS; quatro casos integrados repetidos. Total de seis arquivos/77 casos únicos aprovados. Tipos mobile e git diff --check PASS. Primeira checagem de tipos apontou chamada de método opcional na nova fixture; presença conhecida do BackendHttp explicitada no teste e nova checagem PASS, sem alteração runtime adicional. Logs em builds/pdv-codigo-login-correcao-{testes,integracao-tela,tipos,tipos-final}.log; resumo pdv-codigo-login-correcao-resumo.json.
- **Estado da entrega/limites:** fontes locais corrigidos, sem novo commit, CI, APK ou deploy nesta rodada. APKs 0.1.10 já entregues/emulados continuam com o texto anterior; resultado Android do CP 080 continua histórico dessa versão. Não declarar novo PASS nativo da mensagem ou atualização instalada. Alterações de outros trabalhos preservadas.
- **Próxima fase prática:** preparar novo APK rastreável com a correção e retestar mensagem; seguir piloto funcional no Samsung: cadastrar produto real e conferir leitura/nome/preço/estoque, abrir caixa, vender em dinheiro/Pix manual/cartão manual, sincronizar e conferir histórico/estoque/saldo, fechar/reabrir, vender offline em turno reservado, reconectar sem duplicar e fechar caixa conferindo diferença. Continuar depois cenários multioperador/isolamento, recuperação e restauração conforme matriz. R6 (pagamentos reais integrados) exige piloto estável/R3 homologada e ainda não está liberada. Backups externos/alertas mantidos no backlog autorizado.

<a id="cp-20261103-082-roadmap-reconciliado-com-evidencias"></a>

## CP 20261103 082 Roadmap reconciliado com evidências

- **Data:** 03/11/2026, 21h40, America/Sao_Paulo.
- **Solicitação/achado:** usuário apontou vários checkboxes desmarcados no roadmap. Revisão encontrou itens que juntavam entrega já comprovada e homologação ainda pendente, além de textos históricos apresentados como estado atual (API/APK só em R0, ausência de PostgreSQL independente, correções tratadas como snippets não aplicados). Resposta anterior sobre a próxima fase resumia o teste imediato, sem explicar todas as pendências de R5.
- **Atualizado:** docs/roadmap-app-completo.md recebeu estado consolidado no início, regra explícita de marcação, quadro atual de acesso/R5, atualização do modelo de identidades/gerente e distinção do histórico incremental. Checkboxes compostos separados em implementação/implantação/artefato comprovados e validação externa/física restante. Não usar a nova quantidade de caixas como percentual de progresso: a granularidade mudou, sem construção de recursos neste lote.
- **Concluído no checklist com evidência existente:** separação dos bancos e contas sem semente; OTP real/cadastro/login/duplicidades/limite/retomada no alcance dos CPs 057–080; migrações/API R1–R4, PostgreSQL 17 no CI e APK cumulativo entregues; reserva/movimentos/reenvio por HTTP externo; 18 tratamentos da auditoria com CI/APK; exclusão de simuladores do release; implementação/documentação de suporte/políticas; correção local da mensagem/77 testes; política vigente de acesso gratuito. Bases: CPs 025, 032–034, 045, 054, 057–058 e 075–081, matriz da auditoria e relatórios/artefatos correspondentes. Os registros antigos foram preservados e contextualizados.
- **Mantido aberto:** isolamento completo de credenciais SMTP; expiração/reenvio/recuperação físicos; histórico/retorno/restauração do schema atual; concorrência e isolamento multiusuário completos; amostra de catálogo/4G; novo APK e reteste da mensagem; scanner, acessibilidade, SecureStore/exportação nativos; ciclo financeiro/offline e F01–F19, atendimento, dependências/operacional e aceite. R6, integração/distribuição de R7 e backlog de backup externo/alertas conservam escopo próprio. Um item de gratuidade já implementado em R7 foi marcado, sem ativar cobrança ou antecipar distribuição.
- **Validações/limites:** conferidas evidências locais de HTTP externo, auditoria/APK, rodada emulada e correção local; revisados requisitos originais para manter suas partes pendentes nas divisões. Snapshot anterior do checklist em builds/pdv-roadmap-checklist-antes-revisao.json. Nenhum teste de produto, CI, deploy, APK ou operação de banco/aparelho executado nesta revisão documental; estados de validação herdados dos checkpoints citados. Alterações runtime/testes de outros lotes preservadas.
- **Checagem final:** 80 referências de checkpoint conferidas, sem anchors ou destinos locais ausentes; git diff --check PASS. Resultado em builds/pdv-roadmap-reconciliacao.json. A primeira checagem de anchors considerava apenas IDs explícitos; ajustada para reconhecer também o título automático válido do CP 003, sem alterar seu histórico.
- **Próximo passo:** incluir a correção local no próximo APK/retestar e executar o piloto funcional de produto, venda, caixa, sincronização/offline e fechamento. Depois completar multioperador, recuperação/restauração e operação/aceite da matriz. A fase atual é R5; a entrada em R6 continua condicionada ao piloto estável. Conferência final de links/checklists/diff registrada na evidência de revisão, sem inferir novos PASS físicos.

<a id="cp-20261103-083-ciclo-emulado-produto-persistido-e-crash-nativo"></a>

## CP 20261103 083 Ciclo emulado: produto persistido e crash nativo

- **Data:** 03/11/2026, America/Sao_Paulo (rodada iniciada após CP 082).
- **Escopo:** ciclo de venda/caixa/offline solicitado no Android Emulator; reutilizada sessão sintética dos CPs 077–080, AVD API 35/emulator-5586, qemu=1, release x86_64 0.1.10/11, hash do CP 075. API real de homologação; sem mudança em produção/Samsung ou limpeza de dados.
- **Validado parcialmente:** catálogo inicialmente vazio; produto sintético Produto QA Ciclo, sem EAN, R$10 e estoque 20 un criado por interface nativa. Após reabrir, lista contém exatamente um produto com esses valores. Evidência builds/pdv-emulador-ciclo-lista-apos-retomada-layout.json. Nenhuma venda concluída neste lote.
- **FAIL nativo:** após salvar/retornar à lista, aplicativo encerrou. Buffer crash registra em 04/11 01:08 UTC (03/11 22:08 em São Paulo) IllegalStateException/addViewAt, child already has a parent, ReactClippingViewManager/Fabric. Evidência builds/pdv-ciclo-crash-salvar-produto.log; falha histórica ARM anterior no buffer é distinta. Persistência aprovada não aprova navegação. Hipótese de clipping da FlatList durante transição vazio→primeiro item em investigação; ainda sem correção/reteste comprovados.
- **Ferramenta construída:** scripts/pdv-emulador-ui.py usa layout/input oficiais Android CLI e ADB, rótulos exatos, guarda qemu e snapshots sanitizados; sem credenciais, acesso ao banco ou bypass de autenticação. Uso local iniciado, ainda sem roteiro financeiro completo.
- **Próximo passo:** corrigir/retestar o crash em novo APK rastreável, incluindo correção CP 081; executar abertura, pagamentos manuais, movimentos, persistência/offline/reconexão e fechamento. Emulação não preenche matriz física nem aceite humano; demais pendências R0–R5 preservadas.

<a id="cp-20261103-084-apk-0111-emulador-e-primeira-venda"></a>

## CP 20261103 084 APK 0.1.11 emulador e primeira venda

- **Data:** 03/11/2026, 22h16, America/Sao_Paulo.
- **Construído:** ListaProdutos.tsx explicita removeClippedSubviews=false, evitando destacar filhos nativos durante atualização da lista/transição Android. Tratamento direcionado ao stack ReactClippingViewManager/Fabric do CP 083; eficácia nativa ainda pendente neste instante. app.json avança a 0.1.11/versionCode 12; correção de login CP 081 incluída, fontes anteriores preservados.
- **Artefato:** builds/pdv-homologacao-0.1.11-emulador.apk, x86_64/release/R8, SHA256 e7fcd26bce85b31e8d1ab83efe77b28ba5679739fd7ce60487237a533baba6f7. Gradle SUCCESS em 5m21s, assinatura/host/contratos públicos/mapa de 1.892 fontes e gate release aprovados. Manifesto, mapping, inventário e logs com mesmo prefixo. Nenhum APK ARM novo, CI ou deploy; API permanece compatível em homologação.
- **Validado no APK anterior 0.1.10:** reserva online de turno com R$100; unidade do produto de R$10 adicionada pela busca; recebido R$20/troco R$10; venda concluída e recibo com uma unidade/total R$10/recebido R$20/troco R$10. Layouts builds/pdv-ciclo-{abertura-0110,dinheiro-troco,venda-dinheiro-concluida,recibo-dinheiro-0110}-layout.json. Valores sintéticos, sem transação bancária. Abertura e primeira venda aconteceram antes da atualização; não atribuir à versão nova.
- **Validação local:** tipos mobile PASS; sete arquivos/76 casos PASS. Cinco integrações HTTP localhost falharam no sandbox (sem vínculo/dados recebidos); repetição fora da restrição iniciada, resultado ainda pendente. Logs builds/pdv-ciclo-{tipos,regressoes,integracao-liberada}.log. Não tratar falhas iniciais como PASS ou corrigir autorização para acomodá-las.
- **Ferramenta:** driver nativo ajustado para ações de acessibilidade; toques por coordenadas em busca eram interceptados pela área manuscrita do Gboard. Isso é interferência da automação/teclado, distinta do crash registrado. Bytecode Python e diff conferidos.
- **Próximo passo:** instalar 0.1.11 com -r sem limpar dados; conferir sessão/produto/venda/turno, reproduzir lista vazia→item, completar Pix/cartão manuais/movimentos/offline/reinício/reenvio/fechamento e reconciliar com consulta online do servidor. Piloto físico e aceite mantidos pendentes.

<a id="cp-20261103-085-atualizacao-e-correcao-nativa-validadas"></a>

## CP 20261103 085 Atualização e correção nativa validadas

- **Data:** 03/11/2026, 22h19, America/Sao_Paulo.
- **Android/API real:** atualização adb install -r --abi x86_64 retornou Success; pacote instalado conferido 0.1.11/12, hash CP 084. Sessão retomada sem OTP; turno aberto/R$100, venda única/R$10 e produto/R$10/estoque19 preservados. Layouts builds/pdv-ciclo-atualizacao-0111-layout.json e regressão correspondente.
- **Reteste do FAIL CP 083:** lista filtrada para QA Regressao mostrou Nenhum produto encontrado; cadastro nativo do produto com esse nome/R$1 e retorno ao mesmo filtro passaram, agora com primeiro resultado. Sem fechamento do app, screenshot/layout builds/pdv-ciclo-regressao-primeiro-item.*. Buffer crash consultado desde instalação não contém novo erro, em builds/pdv-ciclo-crash-apos-0111.log. Valida o cenário dirigido na variante corrigida; não comprova ausência de todo crash nem reteste Samsung. Produto auxiliar sem estoque, sem venda.
- **Sync:** após atualização, indicação transitória offline observada; Sincronizar agora concluiu Dados confirmados no servidor, dois produtos/uma venda, zero aguardando e zero revisão. Evidência builds/pdv-ciclo-sync-apos-atualizacao-layout.json. Não houve limpeza de fila ou mudança de identidade.
- **Regressões:** cinco casos de syncIntegracao.test.ts passaram com HTTP localhost liberado, completando 81 casos dirigidos em oito arquivos; tipos mobile PASS. Evidência builds/pdv-ciclo-integracao-liberada.log complementa os 76 PASS no sandbox do CP 084, sem apagar as cinco falhas iniciais.
- **Próximo passo:** pagamentos Pix/cartão manuais e movimentos conhecidos; venda dividida, encerramento forçado, venda/fechamento offline, reinício e reconexão; conferir IDs/totais/estoque e relatório confirmado. Mensagem de login incluída, reteste nativo específico ainda pendente. Sem aceite físico/usuário ou avanço à R6.

<a id="cp-20261103-086-pagamentos-manuais-e-movimentos-emulados"></a>

## CP 20261103 086 Pagamentos manuais e movimentos emulados

- **Data:** 03/11/2026, 22h29, America/Sao_Paulo.
- **Android/API real:** na 0.1.11/12 x86_64 do CP 084, mais duas vendas sintéticas de uma unidade/R$10: Pix manual e cartão de crédito manual. Avisos de ausência de processamento/confirmacão bancária conferidos antes da conclusão; chave Pix de exemplo sem conta bancária usada somente para gerar QR de teste. Não houve transferência Pix/cartão real. Primeira venda em dinheiro permanece do CP 084.
- **Totais observados:** três vendas/R$30; dinheiro10, Pix10, cartão10; troco inicial100 e esperado110. Entrada50 (origem Tesouraria QA/motivo Reforco QA) levou esperado a160; sangria8 (Cofre QA/Sangria QA), a152; retirada2 (Despesa QA/Retirada QA), a150. Uma ocorrência de cada movimento na tela. Layouts builds/pdv-ciclo-{venda-pix-concluida,cartao-manual-aviso,venda-cartao-concluida,gaveta-tres-vendas,apos-entrada,apos-sangria,movimentos-conferidos}-layout.json.
- **Confirmação:** Sincronizar agora concluiu dois produtos/três vendas, zero aguardando/zero revisão. Evidência builds/pdv-ciclo-sync-antes-offline-layout.json. Horário de sincronização é exibido no fuso UTC do AVD; checkpoints e horário comercial usam São Paulo.
- **Regressão completa:** 73 arquivos/600 casos mobile aprovados no conjunto. Primeira execução: 578 PASS e dois beforeAll/PGlite excederam 10s (22 não executados); repetição somente das duas suítes com maxWorkers=1 passou 22/22. Logs builds/pdv-ciclo-mobile-{completo,repeticao}.log; não soma duplicatas dos 81 testes dirigidos. Tipos já aprovados no CP 084. Sem alteração em API/runtime após o build.
- **Limites de automação:** interrupções por seleção de aba/rótulo, controles fora da área visível e toques durante transição foram reobservadas antes de retomar; nenhuma repetição de recebimento assumida. Snapshots e ações posteriores distinguem PASS financeiro dos lotes de automação interrompidos, em builds/pdv-ciclo-execucoes.jsonl. A confirmação da retirada foi repetida apenas após observar formulário/valor2 e esperado152, sem evento salvo; saldo150 então conferido.
- **Próximo passo:** desligar conectividade somente do AVD, testar parcela parcial/force-stop, duas vendas offline, reinício do Android, fechamento pendente e reconexão/reenvio; comparar estoque, referências e relatório do servidor. Multioperador/físico/aceite permanecem fora deste PASS dirigido.

<a id="cp-20261103-087-parcela-sobrevive-a-force-stop-offline"></a>

## CP 20261103 087 Parcela sobrevive a force-stop offline

- **Data:** 03/11/2026, 22h33, America/Sao_Paulo.
- **Conectividade comprovada:** somente emulator-5586/qemu1 colocado em modo avião; Wi-Fi desligado, Active default network: none. Prova builds/pdv-ciclo-rede-offline.json, snapshots com Airplane mode e Sem conexão com o servidor. Windows/API não foram desconectados; nenhuma simulação de backend ou troca de relógio.
- **Parcela durável:** quarta venda de uma unidade/R$10 iniciada offline; divisão recebeu R$5 em dinheiro, mostrando Pago5/Falta5 e uma parcela. Force-stop do pacote e abertura fria sem rede preservaram sessão/turno. Dashboard ainda mostra três vendas/R$30 (venda parcial não concluída); Vender retoma diretamente a cobrança com Já recebido5 de10/Falta5, sem cobrar novamente a primeira parcela. Evidências builds/pdv-ciclo-{parcela-offline-salva,retomada-offline-carregada,parcela-retomada}-layout.json e pdv-emulador-ciclo-retomada-carrinho-parcial-layout.json.
- **Limites:** snapshot imediato após launch capturou apenas barra do sistema durante bootstrap; observação posterior carregou normalmente. Roteiro foi ajustado para o destino real: Vender já encaminha à cobrança parcial, em vez de exibir outro botão Cobrar10. Não houve nova parcela por essas correções de automação. Conclusão dos R$5 restantes e quinta venda offline estão em execução, ainda não aprovadas neste checkpoint.
- **Artefato adicional:** compilação ARM 0.1.11/12 com mesmos fontes iniciada para disponibilizar atualização interna após validação; em andamento, sem instalar no Samsung, CI ou deploy novo.
- **Próximo passo:** concluir duas vendas offline, reiniciar Android mantendo rede desligada, fechar contado170/esperado175, conferir bloqueio de reserva pendente e reconectar/repetir sync sem duplicar. Valores futuros são expectativas do roteiro, não resultados observados. Matriz física/aceite preservados.

<a id="cp-20261103-088-venda-dividida-offline-e-interrupcao-do-avd"></a>

## CP 20261103 088 Venda dividida offline e interrupção do AVD

- **Data:** 03/11/2026, 22h36, America/Sao_Paulo.
- **PASS adicional:** depois do CP 087, cobrança retomada confirmou primeira parcela5; divisão mostrou Pago5/Falta5. Pix manual dos R$5 restantes concluiu a quarta venda/R$10, mostrando Dividido em2. Evidência builds/pdv-ciclo-dividida-offline-concluida-layout.json. Nenhuma conexão bancária; rede do AVD continuava indisponível.
- **Interrupção externa ao app em investigação:** antes de concluir a quinta venda, Android CLI recebeu erro de transporte ADB closed e adb devices deixou de listar o AVD; consulta de processos não encontrou qemu/emulator. Não atribuir ao app nem à compilação concorrente sem prova. Não contar a quinta venda ou recuperação como PASS por esse erro.
- **Retomada construída:** mesmo AVD pdv-acesso-api35-curto/C:/p/pdv-avd reaberto com binário oficial 36.2.12 já usado no CP 073, WHPX/SwiftShader/Vulkan desligado somente no processo. Sem wipe-data, sem snapshot anterior, sem desinstalação/limpeza/reset de sessão ou filas. Boot completo em andamento; ADB já identifica emulator-5586 offline (estado de transporte, distinto da falta de rede do Android). Logs builds/pdv-ciclo-avd-retomada{,-erros}.log.
- **Pendências/próximo passo:** observar dados e rede após boot, conferir as quatro vendas/parcelas preservadas, completar a quinta/R$20 apenas se ausente, depois fechar/reconectar/reconciliar. Caso a quinta já exista, não repetir. APK ARM ainda compilando, físico/aceite continuam pendentes. O encerramento de processo do AVD não substitui o teste planejado de reboot limpo do Android.

<a id="cp-20261103-089-cinco-vendas-preservadas-sem-rede"></a>

## CP 20261103 089 Cinco vendas preservadas sem rede

- **Data:** 03/11/2026, 22h40, America/Sao_Paulo.
- **Recuperação do AVD:** boot completo em 94,8s; modo avião1 e nenhuma rede padrão preservados. Abertura durante boot retornou Activity does not exist antes da varredura de pacotes, sem reinstalação; pacote reapareceu ao concluir boot. Consulta de layout iniciada antes do boot ficou presa e foi encerrada somente no processo Android CLI correspondente; tela de bloqueio padrão do AVD dispensada. App abriu mesma sessão/loja/turno, quatro vendas/R$40: dinheiro15/Pix15/cartão10. Evidências builds/pdv-emulador-ciclo-boot-completo-observado-layout.json e pdv-ciclo-apos-reinicio-avd-offline-layout.json. Nenhuma consulta/transmissão de credenciais.
- **Quinta venda:** checkout vazio observado antes de iniciar; quinta venda offline de duas unidades/R$20 em dinheiro concluída uma vez. Dashboard sem rede mostra cinco vendas/R$60, dinheiro35/Pix15/cartão10. Evidências builds/pdv-ciclo-{venda-offline-vinte-concluida,cinco-vendas-offline}-layout.json e screenshot da conclusão. Venda dividida anterior continua única. Zero confirmações novas do servidor foram inferidas durante modo avião.
- **Próximo passo:** reboot normal do Android e nova conferência dos cinco registros ainda offline; fechamento contado170/esperado175, bloqueio de nova reserva pendente e reconexão. Comparar referências/estoque/relatório online e repetir sync. APK ARM em finalização/R8; causa do encerramento anterior do processo do AVD continua não comprovada, sem classificá-la como crash do app. Físico/aceite preservados.

<a id="cp-20261103-090-reboot-offline-e-apk-arm-0111"></a>

## CP 20261103 090 Reboot offline e APK ARM 0.1.11

- **Data:** 03/11/2026, 22h42, America/Sao_Paulo.
- **Reboot normal PASS:** adb reboot do AVD, boot_completed1 e abertura sem limpeza/OTP; modo avião1/nenhuma rede padrão mantidos. Cinco vendas/R$60 e meios35/15/10 preservados. Caixa mostra esperado175 = troco100 + dinheiro35 + entrada50 − sangria8 − retirada2. Histórico antes do envio contém referências 000001–000005, com dividida000004 e dinheiro20 na000005, uma ocorrência cada. Evidências builds/pdv-ciclo-{reboot-normal-offline,gaveta-offline-175,referencias-antes-sync}-layout.json.
- **APK ARM construído:** builds/pdv-homologacao-0.1.11.apk, 0.1.11/12 ARM64/ARM32/R8, SHA256 2df561ee3c7c6717aab82304e1dc4ff2ab5b9858b47aeb7e551e23bf648fe0c3. Gradle SUCCESS8m1s; gate release/assinatura/manifesto/mapa aprovados. Mesmo certificado interno da0.1.10 (SHA256 fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c). Sem instalação no Samsung/produção, CI ou deploy novos.
- **Comparação:** 300 arquivos nos inventários ARM/emulador sem divergência; bundle Hermes idêntico, SHA256 2b0ef95648b5699f3044fb5d9846abb69f57b468da966e3ac3b1d3817b2cad37. Resultado builds/pdv-ciclo-artefatos-comparados.json. Mesmos fontes/JS não tornam a execução x86_64 um teste das bibliotecas ARM ou scanner físico.
- **Próximo passo:** fechar offline com contado170/troco preservado20 (recolhido150), conferir diferença−5 e alerta de confirmação pendente, reabrir app ainda offline e reconectar. Depois comparar referências, estoque14, caixa e relatório confirmados/repetir sync. Mensagem de login inválido no APK novo ainda precisa do reteste nativo específico. Nenhum aceite humano/físico inferido.

<a id="cp-20261103-091-fechamento-offline-duravel-e-fila-preservada"></a>

## CP 20261103 091 Fechamento offline durável e fila preservada

- **Data:** 03/11/2026, 22h44, America/Sao_Paulo.
- **Fechamento nativo PASS:** sem rede, contado170/esperado175 mostrou Falta5; troco preservado20 preenchido e confirmação explicou que o servidor precisa confirmar antes de outro turno. Fechamento salvo, caixa fechado, cinco vendas/R$60 e alerta Fechamento salvo neste aparelho e pendente de confirmação. Force-stop/abertura fria mantiveram fechamento, diferença e alerta sem novo OTP. Layouts builds/pdv-ciclo-fechamento-offline-{contagem,confirmacao,salvo,retomado}-layout.json.
- **Fila preservada:** tela de sincronização ainda offline, dois produtos/cinco vendas, três aguardando confirmação e zero revisão, última confirmação anterior à desconexão (01:29:42 UTC no AVD). São duas vendas concluídas offline e fechamento ainda não confirmados; não houve limpeza/reclassificação da fila. Evidência builds/pdv-ciclo-fila-fechamento-offline-layout.json e screenshot.
- **Limites:** aviso/instrução de impedimento de nova reserva conferidos; não foi efetuada nova abertura nem concorrência remota nesta etapa. Recolhido150/troco20 e aceite do fechamento ainda exigem conferência no painel confirmado após reconexão. Nenhuma afirmação de ACK do servidor para esses três registros neste checkpoint.
- **Próximo passo:** reconectar somente o AVD, sincronizar e repetir sem duplicar; comparar referências000001–000005, estoque14, fechamento175/170/−5 e destinação150/20 no servidor. Depois retestar texto público de código inválido sem invalidar a sessão atual e consolidar documentação/artefatos. Emulação não conclui a matriz física.

<a id="cp-20261103-092-reconexao-sem-duplicacao-e-caixa-confirmado"></a>

## CP 20261103 092 Reconexão sem duplicação e caixa confirmado

- **Data:** 03/11/2026, 22h50, America/Sao_Paulo.
- **Rede/ACK:** modo avião desativado, Wi-Fi/dados restaurados somente no AVD; rede padrão100 confirmada. Envio e segunda sincronização forçada concluíram Dados confirmados no servidor, cinco vendas/dois produtos, zero aguardando e zero revisão. Evidências builds/pdv-ciclo-sync-{reconexao,repetida}-layout.json, asserções das linhas0/0 no registro de execução. Os três pendentes do CP091 foram confirmados, sem limpeza manual.
- **Integridade:** referências000001–000005, meios, horários e valores idênticos antes/depois do envio repetido; cinco únicas, total60. Comparação programática PASS em builds/pdv-ciclo-referencias-comparadas.json. Produto principal passou de estoque20 a14 (seis unidades vendidas), uma baixa por quantidade, sem baixa adicional pelo reenvio. Evidência builds/pdv-ciclo-estoque-apos-sync-layout.json.
- **Caixa remoto:** consulta Atualizar do servidor no painel real mostra turno01a1a41b-e7d2-7fc0-8fd6-c190998de9f2 (mesmo UUID vinculado à venda000005 antes do envio), Encerrado, esperado175/contado170/diferença−5. Seleção detalhada confirma entrada50/sangria8/retirada2 com três eventos distintos e autoria/responsável originais; recolhido150 e troco20. Evidências builds/pdv-ciclo-{painel-caixa-confirmado,turno-confirmado-movimentos,turno-confirmado-destinacao}-layout.json. Resumo local sem alerta de fechamento pendente, histórico preservado.
- **Artefato instalado:** SHA256 do base.apk instalado no Android reconferido igual ao candidato emulado e7fcd26b…aba6f7, pacote/0.1.11/12/Android15/API35/x86_64/qemu1 em builds/pdv-ciclo-inventario-instalado.json. Não ler armazenamento privado/SecureStore nem extrair tokens.
- **Próximo passo:** terminar conferência de totais do relatório HTTP já aberto (movimentos e diferença−5 observados), retestar texto de login inválido via e-mail sintético não cadastrado (sem gerar/ler OTP) mantendo sessão financeira, e consolidar roteiro/roadmap/entrega. Nenhum novo turno aberto, transferência/multioperador, falha de disco, restauração ou teste físico inferidos.

<a id="cp-20261103-093-ciclo-emulado-concluido-e-entrega-0111"></a>

## CP 20261103 093 Ciclo emulado concluído e entrega 0.1.11

- **Data:** 03/11/2026, 22h58, America/Sao_Paulo.
- **Resultado do objetivo solicitado:** ciclo dirigido de venda, caixa e offline concluído em Android Emulator/API real de homologação, um operador/loja sintéticos. Cinco vendas/R$60, dinheiro35/Pix manual15/cartão manual10; entrada50/sangria8/retirada2; parcela5 retomada após force-stop; duas vendas concluídas sem rede; reboot normal; fechamento offline175/170/−5 preservado após force-stop; reconexão e sync repetido0/0 sem duplicação. Produto20→14 unidades. Não houve pagamento bancário, acesso a SQLite privado/SecureStore, mudança de relógio, limpeza de filas, produção ou instalação no Samsung.
- **Conferência independente:** painel HTTP confirma o UUID original do turno, três movimentos com autoria/eventos distintos, esperado175/contado170/diferença−5 e recolhido150/troco20. Relatório HTTP03/11 confirma vendas60/recebimentos60/entrada50/sangria8/retirada2/diferença−5. Referências comerciais000001–000005, meios/valores/horários e quantidade idênticos antes/depois da reconexão. Quatorze asserções programáticas sobre snapshots/API/artefatos PASS em builds/pdv-ciclo-resumo.json; não são catorze instalações ou todos os cenários físicos.
- **Correções entregues:** ListaProdutos.tsx desativa removeClippedSubviews na FlatList, corrigindo o crash Fabric/addViewAt observado no CP083 e retestado no CP085; app.json avança0.1.11/12. Correção pública de login do CP081 incluída e retestada nativamente: endereço aleatório example.invalid não cadastrado (solicitação mascarada sem geração/envio de OTP) e código fictício recusados com Código inválido ou expirado. Confira o código ou solicite outro. Perfil anterior ativo/0 pendências preservado e dashboard online60/5 retomada. Evidências builds/pdv-ciclo-{login-codigo-invalido-corrigido,perfil-preservado-apos-401,dashboard-final}-layout.json. Não testa expiração longa/OTP válido de outro usuário nesta rodada.
- **Artefatos verificados:** ARM64/ARM32 builds/pdv-homologacao-0.1.11.apk, SHA256 2df561ee3c7c6717aab82304e1dc4ff2ab5b9858b47aeb7e551e23bf648fe0c3; x86_64 builds/pdv-homologacao-0.1.11-emulador.apk, SHA256 e7fcd26bce85b31e8d1ab83efe77b28ba5679739fd7ce60487237a533baba6f7. Release/R8, mesmo certificado interno da0.1.10, 300 fontes idênticos entre APKs e checkout, bundle Hermes idêntico. SHA do APK efetivamente instalado reconferido. Gates de release/assinatura/manifesto/mapping PASS, builds5m21s/8m1s. ARM não executado em aparelho físico; assinatura não é de distribuição comercial.
- **Regressões locais:**600 casos mobile únicos/73 arquivos PASS no conjunto;578 no lote completo e22 em repetição isolada das duas suítes com timeout inicial PGlite.81 dirigidos são subconjunto, não somados novamente; cinco integrações localhost passaram fora da restrição de rede do sandbox. Tipos mobile/AST Python/diff e inventário de fontes PASS. Logs detalhados e limitações no [relatório do ciclo](ciclo-venda-caixa-offline-emulador.md). Sem novo commit/CI/deploy; API84dd0dc preservada. Alterações anteriores de outros trabalhos mantidas.
- **Persistência final:** depois do401 público, nova abertura fria manteve sessão online/cinco vendas60, caixa fechado/falta5 e Dados confirmados no servidor/0 aguardando/0 revisão. Layouts builds/pdv-ciclo-{resumo-final,sync-final}-layout.json e screenshot pdv-ciclo-resumo-final.png. Emulador permanece aberto, rede restaurada, fixture preservada; nenhuma pendência deixada artificialmente offline. Buffer crash final pós-reboot sem novo FATAL observado; reinício dos buffers não prova ausência geral de falhas.
- **Documentação:** roadmap marca somente os dois itens emulados/artefato correspondentes; novo relatório, README e roteiro físico atualizados. Checagem final de 150 links locais/anchors PASS, diff sem erros e alterações runtime limitadas conferidas. Histórico CP083–092 preserva crash real, falhas de automação e interrupção do processo do AVD/recuperação sem limpeza; causa dessa interrupção continua não comprovada e distinta do crash corrigido. Dados de teste continuam na homologação, sem exclusão implícita.
- **Limites/próximo passo:** atualizar Samsung para0.1.11 sem limpar dados, repetir ciclo físico/scanner e completar multioperador/concorrência/recuperação/restauração/operacional de F01–F19, registrando aceite humano separadamente. Não houve nova reserva concorrente, disco cheio, exportação aberta no destino ou extração de UUIDs internos de todas as vendas; referências visíveis e UUID do turno foram comparados. R5 física continua aberta, R6 não liberada; backup externo/alertas seguem backlog autorizado. Objetivo desta rodada emulada atendido, sem declarar conclusão de todo o roadmap.

<a id="cp-20261104-094-inicio-do-reteste-guiado-no-samsung-0111"></a>

## CP 20261104 094 Início do reteste guiado no Samsung 0.1.11

- **Data:** 04/11/2026, America/Sao_Paulo.
- **Solicitação:** usuário pediu acompanhamento passo a passo do ciclo de venda, caixa e offline na 0.1.11 do Samsung. Consultados roadmap, CP093, relatório emulado e roteiro físico antes da orientação. Resultado emulado permanece evidência separada.
- **Orientação inicial:** atualizar somente PDV Homologação com o APK ARM do CP093, sem desinstalar/limpar dados; manter internet ligada, confirmar versão0.1.11 e identificar tela inicial ou login. Usar conta de teste; se houver pedido de OTP, digitar somente no celular, sem compartilhar código. Nenhuma operação financeira solicitada ainda.
- **Estado físico:** instalação/versão, sessão, caixa e filas do Samsung ainda não confirmados nesta rodada. Nenhum PASS físico, aceite, mudança de banco, instalação remota ou execução no aparelho atribuídos ao pedido de iniciar o reteste.
- **Próximo passo:** receber confirmação da versão/tela; conferir sincronização e caixa existentes antes de definir valores iniciais. Depois conduzir produto/scanner, abertura, pagamentos manuais, movimentos, persistência/offline/reconexão e fechamento, registrando resultados por etapa. Não apagar histórico ou filas para obter estado inicial vazio.

<a id="cp-20261104-095-versao-0111-e-abertura-direta-relatadas-no-samsung"></a>

## CP 20261104 095 Versão 0.1.11 e abertura direta relatadas no Samsung

- **Data:** 04/11/2026, 00h30, America/Sao_Paulo.
- **Evidência física por relato:** usuário confirmou que o app abriu diretamente no início e que a versão exibida é0.1.11. PASS dirigido desses dois pontos, complementando CP094; sem solicitação de novo OTP nesse caminho relatado. Não houve inspeção remota, captura ou conferência do hash do APK instalado nesta resposta.
- **Limites:** não inferir preservação de todos os registros na atualização, cadastro/login novo, caixa fechado, fila vazia, ausência geral de falhas ou aceite físico do ciclo. Nenhuma operação financeira realizada/relatada nesta etapa.
- **Próximo passo guiado:** com internet ligada, Caixa → Sincronização → Sincronizar agora; coletar estado final e contagens Aguardando confirmação/Preservados para revisão. Em Resumo, identificar caixa aberto/fechado, total e número de vendas de hoje e, se aberto, esperado na gaveta. Manter os dados/turno existentes até conferir o estado inicial; não abrir/fechar caixa ainda. Depois definir produto e valores do teste.

<a id="cp-20261104-096-fila-zerada-e-caixa-fechado-relatados-no-samsung"></a>

## CP 20261104 096 Fila zerada e caixa fechado relatados no Samsung

- **Data:** 04/11/2026, 00h33, America/Sao_Paulo.
- **Evidência física por relato:** usuário informou Aguardando confirmação0/Preservados para revisão0, caixa fechado e vendidoR$0,00 na0.1.11. Estado inicial financeiro registrado; nenhuma abertura/venda/fechamento novo relatado. Texto literal da mensagem de sincronização e quantidade de vendas do dia não informados; não inferir confirmação HTTP nova nem histórico vazio a partir de valor zero.
- **Próximo passo guiado:** cadastrar produto novo e dedicado ao teste em Produtos → Novo produto: nome Teste Samsung04/11, sem código de barras, Unidade(un), preçoR$10,00 e estoque inicial20 se o campo estiver disponível. Salvar e conferir retorno à lista, preço/estoque e eventual fechamento/piscada do app. Não alterar estoque/preço de produto existente. Se estoque não estiver disponível, coletar essa informação antes de definir sua validação.
- **Limites:** cadastro acima é manual; não comprova scanner físico ou catálogo. Produto ainda não criado/validado por relato nesta etapa; caixa permanece fechado. Resultado emulado do CP093 separado; sem limpeza, inspeção remota, mudança de banco/API ou aceite global. Após confirmar produto, orientar abertura online com troco conhecido e seguir vendas/movimentos/offline/fechamento.

<a id="cp-20261104-097-produto-manual-salvo-no-samsung-sem-interrupcao"></a>

## CP 20261104 097 Produto manual salvo no Samsung sem interrupção

- **Data:** 04/11/2026, 00h35, America/Sao_Paulo.
- **Evidência física por relato:** usuário confirmou salvamento do produto orientado no CP096, exibido na lista por R$10,00/estoque20 unidades, sem fechar nem piscar, e pediu abertura do caixa. PASS dirigido do cadastro manual/retorno à lista nesse caminho na0.1.11. Sem captura, hash instalado ou confirmação remota de estoque consultados nesta resposta; ausência nesse caminho não comprova estabilidade visual geral.
- **Estado conhecido:** fila0/0, caixa fechado e vendidoR$0,00 eram o estado anterior do CP096; não inferir nova contagem da fila após criar produto. Nenhuma venda/abertura relatada ainda. Scanner/catálogo não executados pelo cadastro manual.
- **Próximo passo guiado:** em PDV Homologação com internet ligada, Início → Abrir caixa (ou Caixa → Resumo → Abrir caixa); informar troco inicial de teste R$100,00, conferir o visor e tocar Abrir caixa uma vez, aguardando conclusão. Verificar estado aberto, troco100 e esperado100; vendido do dia deve permanecer0 na ausência de outras operações. Abertura e esses valores são expectativas ainda não confirmadas.
- **Limites/continuação:** não concluir F01/F05 ou aceite físico amplo; sem operação remota, limpeza ou mudança de código/API. Após relato da abertura, orientar primeira venda de uma unidade/R$10 em dinheiro com recebido20/troco10, acompanhando o mesmo produto/turno.

<a id="cp-20261104-098-caixa-aberto-com-troco100-relatado-no-samsung"></a>

## CP 20261104 098 Caixa aberto com troco100 relatado no Samsung

- **Data:** 04/11/2026, 00h49, America/Sao_Paulo.
- **Evidência física por relato:** usuário confirmou caixa aberto, troco inicialR$100,00, esperado na gavetaR$100,00 e vendido hojeR$0,00, após orientação de abertura online do CP097. PASS dirigido da abertura/valores exibidos na0.1.11 do Samsung; sem inspeção HTTP, UUID do turno, captura ou nova leitura de filas nesta resposta.
- **Próximo passo guiado:** primeira venda de teste no PDV Homologação: Vender → Buscar produto ou código → Teste Samsung04/11; selecionar uma unidade, conferir totalR$10,00; Cobrar → Dinheiro; informar recebidoR$20,00, conferir trocoR$10,00 e tocar Confirmar recebimento uma vez. Aguardar Venda concluída e relatar total/troco. Produto manual sem EAN, sem comprovação de scanner.
- **Expectativas posteriores, ainda não validadas:** primeira vendaR$10 em dinheiro deve acrescentar10 à gaveta (esperado110), não os20 recebidos antes do troco; após sincronização, estoque do produto20→19. Confirmar conclusão antes de orientar nova venda e depois conferir fila/histórico/saldo/estoque.
- **Limites:** nenhuma venda concluída relatada nesta etapa; não encerrar F05/F11 ou aceite geral. Sem alteração de código/API, limpeza ou operação direta no telefone. Manter o mesmo turno/produto de teste e histórico preservado.

<a id="cp-20261104-099-primeira-venda-confirmada-no-reteste-samsung"></a>

## CP 20261104 099 Primeira venda confirmada no reteste Samsung

- **Data:** 04/11/2026, 00h52, America/Sao_Paulo.
- **Evidência física por relato:** usuário respondeu perfeito à pergunta se a venda foi concluída porR$10,00 com trocoR$10,00, após orientação de uma unidade do Teste Samsung04/11, recebido20 em dinheiro. Registrada confirmação contextual desse caminho de venda/troco; sem screenshot, referência/UUID ou consulta independente ao servidor.
- **Ainda não confirmado:** saldo pós-venda, baixa de estoque, unicidade no histórico e ACK/fila depois da venda. Caixa aberto100 e produto20 eram os estados anteriores; esperado110/estoque19 são expectativas, não resultados novos. Sem aprovação global do piloto ou dos cenários F05/F11.
- **Próximo passo guiado:** sair da confirmação por Nova venda e Fechar(X) se necessário; Caixa → Sincronização → Sincronizar agora; conferir Dados confirmados no servidor/0 aguardando/0 revisão. Em Vendas, uma ocorrência da nova venda do produto por10; em Resumo, vendido10/esperado110; em Produtos, estoque19 após sync. Aguardar relato antes de outro recebimento ou movimento; não repetir a venda para tentar corrigir divergência.
- **Limites:** teste físico acompanhado por relato, distinto do emulador/HTTP; nenhum acesso remoto, alteração de código/API, limpeza ou operação financeira adicional executados pelo agente.

<a id="cp-20261104-100-primeira-venda-conferida-e-pix-manual-orientado"></a>

## CP 20261104 100 Primeira venda conferida e Pix manual orientado

- **Data:** 04/11/2026, America/Sao_Paulo.
- **Evidência física por relato:** usuário confirmou sincronização0/0, uma única venda de R$10,00, esperado na gavetaR$110,00 e estoque19 unidades. PASS dirigido da conferência pós-primeira venda, complementando CP099. Sem consulta independente do agente ao servidor/UUID ou captura; não equivale a validação de todo o histórico/isolamento.
- **Próximo passo guiado:** segunda venda de uma unidade do mesmo Teste Samsung04/11/R$10,00; Cobrar → Pix, conferir QR/valor e aviso de confirmação manual. Se pedir chave, usar e-mail fictício teste@example.invalid apenas na homologação e Salvar e gerar QR; se já houver chave, não substituir. Registro de teste sem transferência bancária; tocar Recebi o Pix uma vez e aguardar Venda concluída/Pix.
- **Expectativas posteriores:** total vendido20, dinheiro10/Pix10, gaveta ainda110; estoque18 após sincronização e duas vendas únicas. Ainda não validados: Pix/QR/conclusão/estoque18/total20; aguardar relato antes da próxima operação. Não confundir confirmação manual do operador em teste com confirmação bancária do app.
- **Limites:** scanner, cartão, movimentos, offline/reconexão e fechamento físicos continuam pendentes. Nenhuma alteração de código/API, limpeza, execução remota ou aceite amplo nesta entrega; roadmap/roteiro atualizados sem encerrar F05/F06 integralmente.

<a id="cp-20261110-101-google-play-planos-e-integracoes-definidos"></a>

## CP 20261110 101 Google Play, planos e integrações definidos

- **Data:** 10/11/2026, America/Sao_Paulo.
- **Decisão do usuário:** publicação na Google Play com planos pagos; R7 passa a ser obrigatória para a entrega. Integrações com Stone, InfinitePay e Mercado Pago desejadas, podendo ser simples, desde que automatizadas e com fluxo; o usuário propôs webhook aguardando transação de valor igual. Nenhum provedor foi escolhido, contratado ou testado.
- **Google Play (documentação oficial, 10/11):** Play Billing exigido para assinatura de software em nuvem, produtividade empresarial e gestão financeira; bens físicos ficam fora. A mesma página admite app somente de consumo, sem compra nem link de pagamento dentro dele. Faturamento alternativo não confirmado para o Brasil. Taxa de 15% em assinaturas pela regra de demais mercados, a confirmar no Console. Target API 36 exigida; conta pessoal criada após 13/11/2023 exige 12 testadores por 14 dias. Exigência de forma de pagamento no teste grátis e dispensa de teste fechado para organização não confirmadas.
- **Mercado Pago:** Pix por `POST /v1/orders` com `external_reference` obrigatório e idempotência, conferido na página oficial; OAuth por lojista, webhook assinado e Point por API relatados na documentação. Cartão por aproximação no celular para terceiros, aprovação prévia e estorno de Pix não confirmados.
- **InfinitePay:** Checkout Integrado com `order_nsu`, webhook `paid` e `payment_check`, conferido na página oficial; cartão fica sempre ligado no link, sem opção somente Pix, e o Pix só aparece na tela do comprador. O PDV pode exibir o link como QR, hipótese de fluxo não testada. InfiniteTap por deeplink cobra no app da InfinitePay no mesmo aparelho e retorna somente ao aparelho. Sem sandbox, sem API de estorno; parceria para software house não confirmada.
- **Stone:** SDK Android com pinpad Bluetooth D180C ou POS Smart, Connect com pedido enviado à maquininha e webhook relatados; programa de parceiros com aprovação comercial. Parte da documentação retornou 403 ou página vazia; OAuth por lojista, Pix com identificador e Tap to Pay não confirmados.
- **Webhook por valor igual:** aviso de toda transação da conta, inclusive maquininha sem integração, não confirmado nos três provedores; os avisos documentados são ligados a cobranças criadas pela integração. Ausência na documentação pública não prova inexistência; depende de resposta dos provedores ou teste com conta real.
- **Conferido no repositório:** `apps/api/src/billing.ts` aceita somente `disabled` e `mock`; `scripts/build-android.ps1` executa `assembleRelease`, sem AAB; APK 0.1.11 com compile 37, target 36 e sem permissões `BILLING` ou `NFC`.
- **Evidência:** pesquisa documental por agentes e conferência direta das páginas de pagamentos da Play, Checkout InfinitePay e Pix Mercado Pago. Não houve chamada a API de provedor, compra, build, teste, implantação, alteração de runtime ou mudança em produção.
- **Roadmap:** decisão e novos itens de R7 registrados, nenhum checkbox marcado. R6 continua condicionada a R3 homologada e piloto estável.
- **Próximo passo:** usuário decidir entre compra por Play Billing e venda fora do app; consultar Mercado Pago, InfinitePay e Stone sobre avisos por conta e parceria; retomar o ciclo físico, que depende de segundo celular para o bloco multioperador.

<a id="cp-20261110-102-assinatura-por-play-billing-decidida"></a>

## CP 20261110 102 Assinatura por Play Billing decidida

- **Data:** 10/11/2026, America/Sao_Paulo.
- **Decisão do usuário:** a assinatura será vendida dentro do app por Google Play Billing, resolvendo a escolha aberta no CP 101 e mantendo a decisão de 24/10/2026. A venda fora do app com app somente de consumo fica descartada para o Android.
- **Consequências para R7:** criar `GooglePlayBillingProvider`, validar e confirmar a compra no servidor, tratar notificações e retirar o formulário de cartão da assinatura no build da Play. Teste de 7 dias passa a ser oferta da Play; exigência de forma de pagamento nessa oferta segue não confirmada. Taxa de 15% a confirmar no Console.
- **Validação:** decisão e documentação apenas. Sem implementação, build, teste, compra, configuração no Console, implantação ou alteração de runtime.
- **Roadmap:** item de R7 reescrito como implementação e mantido aberto; nenhum checkbox marcado. Pelo roadmap, R7 depende de piloto estável.
- **Limites:** papel do Asaas em site e Desktop continua a confirmar. Escolha da maquininha pelo lojista discutida, ainda não registrada como decisão.
- **Próximo passo:** retomar o ciclo físico e o bloco multioperador do piloto; confirmar tipo e data da conta de desenvolvedor para saber se o teste fechado se aplica.

<a id="cp-20261110-103-escolha-da-maquininha-pelo-lojista-decidida"></a>

## CP 20261110 103 Escolha da maquininha pelo lojista decidida

- **Data:** 10/11/2026, America/Sao_Paulo.
- **Decisão do usuário:** o lojista escolhe e conecta o próprio provedor de pagamento. O produto mantém um único fluxo de venda, com um conector por provedor. Atualiza o limite registrado no CP 102.
- **Alcance conhecido, somente documental (CP 101):** Mercado Pago com Pix e Point por API; InfinitePay com aproximação no celular por deeplink e link de pagamento, sem integração confirmada com maquininha física; Stone dependente de aprovação no programa de parceiros. Automação varia por provedor e não há paridade prometida. Marca não integrada, falha ou ausência de internet mantém a confirmação manual identificada.
- **Validação:** decisão e documentação apenas. Sem contrato, credencial, chamada a provedor, implementação, teste ou implantação.
- **Roadmap:** novo item aberto em R6; nenhum checkbox marcado. R6 continua condicionada a R3 homologada e piloto estável, começando por uma integração completa.
- **Próximo passo:** consultar Mercado Pago, InfinitePay e Stone sobre aprovação para software house e avisos por conta; retomar o ciclo físico e o bloco multioperador do piloto.

<a id="cp-20261110-104-prompts-por-sessao-ate-a-entrega"></a>

## CP 20261110 104 Prompts por sessão até a entrega

- **Data:** 10/11/2026, America/Sao_Paulo.
- **Construído:** [docs/prompts-sessoes-entrega.md](prompts-sessoes-entrega.md), com 23 blocos sequenciais e dois opcionais, cobrindo os 40 passos combinados com o usuário, com tipo de execução, pré-requisitos e critério de pronto.
- **Achado:** `scripts/limpar-homologacao-piloto.sql` exige o backup de 03/11, anterior aos testes no Samsung dos CPs 094–100; executá-lo apagaria também a conta em uso. O bloco 2 exige backup novo, atualização da guarda e confirmação do usuário. O script não foi alterado nem executado.
- **Validação:** arquivos citados conferidos no repositório e cenários F01–F19 mapeados pelo roteiro físico. Nenhuma sessão foi iniciada e os prompts não foram executados.
- **Roadmap:** apontamento acrescentado, nenhum checkbox marcado.
- **Próximo passo:** usuário iniciar o bloco 1. Bloco 6 depende de segundo celular.

<a id="cp-20261110-105-versao-0111-rastreavel-e-ci-nao-iniciado"></a>

## CP 20261110 105 Versão 0.1.11 rastreável e CI não iniciado por cobrança

- **Data:** 10/11/2026, 00h25, America/Sao_Paulo.
- **Etapa:** R5, bloco 1 de [prompts por sessão](prompts-sessoes-entrega.md). Sem PR, deploy ou alteração de produção/homologação.
- **Commits na branch `codex/pdv-homologacao-real`, enviados:** 44443d2 (lista de produtos), 0d95607 (mensagem de login), 46f7149 (testes de cadastro/CPF), e63cf92 (0.1.11/12), 1a5c34c (variante de emulador e driver), 06579d2 (SQL de limpeza), ed4833e (docs até o CP 104). SHA de referência dos fontes: `ed4833e54062906709da2a28674fee5ff6262d07`. Este checkpoint vem em commit posterior somente de documentação.
- **Revisão:** sem segredos nos arquivos alterados; `builds/` ignorado e sem arquivo versionado. O SQL de limpeza entrou no repositório pela primeira vez (ficara fora no CP 051), não foi executado nem alterado; a guarda continua a ser atualizada no bloco 2.
- **CI: não validou a 0.1.11.** Run [42748951965](https://github.com/romulosutil/prisma-pdv-app/actions/runs/42748951965), `workflow_dispatch` em ed4833e, como no CP 051: `failure` em cerca de 5 s, com o job "Types, tests and container" sem iniciar. Anotação do GitHub: pagamentos recentes da conta falharam ou o limite de gastos precisa ser aumentado. Não é reprovação de código. Deploy pulado.
- **Testes locais, evidência distinta do CI:** no checkout, tipos mobile e 600 casos/73 arquivos PASS. Em clone limpo de ed4833e com Node 24 e `npm ci`, removido ao final: tipos de todos os workspaces, 2 ferramentas, 172 shared e 600 mobile com um worker PASS (`builds/pdv-0111-ci-local.log`). **Não executados:** API com PostgreSQL 17 e imagem Docker, por falta de Docker/PostgreSQL local. `apps/api`, `packages` e manifestos npm não mudaram desde 84dd0dc, aprovado no CI 41688960912.
- **APK:** o `builds/pdv-homologacao-0.1.11.apk` de 03/11 corresponde aos fontes commitados, sem nova versão. 300/300 fontes registrados no build iguais byte a byte ao checkout limpo em ed4833e, sem arquivo novo ou ausente. Bundle extraído do APK com SHA256 `2b0ef95648b5699f3044fb5d9846abb69f57b468da966e3ac3b1d3817b2cad37`, igual à verificação do build; 258/258 módulos próprios do source map iguais aos blobs de ed4833e, e o único item restante é o módulo virtual de rotas do Metro. As duas correções constam no mapa. Manifesto: 0.1.11/12.
- **Valem para os testes físicos:** fontes `ed4833e` e APK ARM `builds/pdv-homologacao-0.1.11.apk`, SHA256 `2df561ee3c7c6717aab82304e1dc4ff2ab5b9858b47aeb7e551e23bf648fe0c3`, atualizando sem desinstalar. API de homologação segue em 84dd0dc, sem mudança de API nestes commits. O APK `-emulador` serve somente ao AVD.
- **Limites:** o hash do APK instalado no Samsung não foi conferido (a versão 0.1.11 é por relato no CP 095). Nenhum teste físico, aceite ou checkbox de roadmap concluído nesta sessão.
- **Próximo passo:** usuário regularizar a cobrança do GitHub Actions; depois disparar o CI na ponta da branch, cuja diferença para ed4833e é só documentação, e registrar o resultado. Com ele aprovado, seguir para o bloco 2.

<a id="cp-20261110-106-ci-da-0111-aprovado"></a>

## CP 20261110 106 CI da 0.1.11 aprovado

- **Data:** 10/11/2026, 06h54, America/Sao_Paulo.
- **Etapa:** R5, conclusão do bloco 1. Continua o [CP 105](#cp-20261110-105-versao-0111-rastreavel-e-ci-nao-iniciado), cujo CI não iniciou. Usuário informou a regularização da cobrança do GitHub Actions.
- **CI:** run [42793943319](https://github.com/romulosutil/prisma-pdv-app/actions/runs/42793943319), `workflow_dispatch`, `completed/success` no SHA `4eb9ec6f3ec07947f8f245c960871ea3eef134f3`. Tipos, 2 ferramentas, 172 shared, 602 API/PostgreSQL 17, 600 mobile (1.374 casos em vitest), imagem e isolamento aprovados. Deploy de main pulado; produção não promovida.
- **Equivalência com o APK:** 4eb9ec6 difere de ed4833e somente em `docs/checkpoints-roadmap.md` e `docs/roadmap-app-completo.md`. A conferência do CP 105 entre APK e fontes continua válida.
- **Valem para os testes físicos:** fontes ed4833e, com CI aprovado em 4eb9ec6, e APK ARM `builds/pdv-homologacao-0.1.11.apk`, SHA256 `2df561ee3c7c6717aab82304e1dc4ff2ab5b9858b47aeb7e551e23bf648fe0c3`. API de homologação segue em 84dd0dc, sem mudança de API desde então.
- **Limites:** CI não comprova Android físico nem aceite. O hash instalado no Samsung segue não conferido. Nenhum checkbox de roadmap marcado, sem deploy ou alteração de dados.
- **Próximo passo:** bloco 2, limpar a homologação, que exige acesso SQL administrativo e confirmação do usuário. Se a limpeza não for feita, o bloco 4 retoma da venda em Pix manual do CP 100.

<a id="cp-20261110-107-base-de-homologacao-limpa"></a>

## CP 20261110 107 Base de homologação limpa

- **Data:** 10/11/2026, 07h07, America/Sao_Paulo.
- **Etapa:** R5, bloco 2 de [prompts por sessão](prompts-sessoes-entrega.md). Resolve a limpeza pendente desde o [CP 039](#cp-20261103-039-entrega-018-validada-localmente-e-limpeza-pendente). Limpeza confirmada pelo usuário nesta sessão, depois de ver contagens, perda e efeito no aparelho. Produção não foi aberta nem alterada.
- **Acesso verificado:** console Bash do serviço `aladdin/pdv-postgres-homologacao` no painel EasyPanel e `psql` com o usuário configurado no contêiner, sem exibir credenciais. Conexão retornou banco e usuário `pdv_homologacao`, PostgreSQL 17.11, sem réplica, com a sessão em somente leitura nas consultas prévias.
- **Antes da limpeza:** 29 tabelas em `public` mais migrações. 12 contas, 12 usuários, 12 lojas, 12 operadores, 17 aparelhos, 17 sessões, 9 produtos, 6 caixas (4 abertos), 8 vendas (R$ 84,00), 8 itens, 9 pagamentos, 6 movimentos de caixa, 13 de estoque, 12 assinaturas, 12 eventos de cobrança, 15 códigos, 15 entregas, 22 limites de autenticação, 40 mudanças, 25 mutações, 1 EAN e 2 confirmações; zero em auditoria de caixa, clientes, fiado, faturas, recuperações, suporte e testes usados. Contagem repetida antes do TRUNCATE, sem diferença.
- **Backup:** `pdv-pre-limpeza-bloco2-20261110`, arquivo `aladdin/pdv-postgres-homologacao/2026-11-10T10:02:41.046Z.sql.gz`, 30,4 kB, sucesso às 10h02min42s UTC pelo log do painel. **Não restaurado.** Os sete backups anteriores continuam listados.
- **Configuração alterada:** a retenção do agendamento de backup da homologação passou de 7 para 10, autorizada pelo usuário, para que o backup novo não eliminasse o arquivo mais antigo. Valor conferido ao reabrir.
- **Guarda:** `scripts/limpar-homologacao-piloto.sql` passou a exigir o backup novo e manteve a recusa a outro banco. Sem a confirmação, recusou com saída 3; em `template1`, recusou por destino, também com saída 3. O SQL executado foi o do script, sem os comentários e sem o acento em uma mensagem de erro; o arquivo temporário foi removido do contêiner.
- **Execução:** transação concluída com COMMIT e saída 0.
- **Depois da limpeza:** 29 tabelas de `public` com zero linhas e `drizzle.__drizzle_migrations` com 13. API `/saude` 200 com `{"status":"ok"}` por HTTPS. Evidência externa por console e HTTP.
- **Observação:** o log de backups não mostra execução automática entre 03/11 e 10/11, com o agendamento diário ativo às 02h15 UTC. Não foi determinado se o agendamento falha ou se o log omite essas execuções. Continua aberto o item de execução e retenção efetivas.
- **Limites:** o celular não foi tocado e não houve teste físico. A conta com 1 venda de R$ 10,00 e último acesso em 04/11 foi identificada como a do Samsung e a conta com 5 vendas como a do emulador por compatibilidade com os CPs, sem conferência direta. Script e documentos sem commit, pois o bloco não autoriza.
- **Roadmap:** pendência de limpeza removida do resumo de R5; nenhum checkbox marcado.
- **Próximo passo:** antes de usar o app, limpar os dados do PDV Homologação no Samsung, pois a conta local não existe mais no servidor. O bloco 4 começa por cadastro e produto novos, e os resultados físicos dos CPs 094–100 precisam ser refeitos na base nova.

<a id="cp-20261110-108-inventario-e-proposta-de-isolamento-do-email"></a>

## CP 20261110 108 Inventário e proposta de isolamento do e-mail

- **Data:** 10/11/2026, 07h14, America/Sao_Paulo.
- **Etapa:** R0, bloco 3 de [prompts por sessão](prompts-sessoes-entrega.md), avanço parcial. Sem alteração de ambiente, deploy, commit ou código. Aguarda decisão do usuário.
- **Leitura da configuração:** `lerConfiguracaoEntregaCodigo` em `apps/api/src/email/configuracaoEntrega.ts` e `lerConfiguracaoSmtp` em `apps/api/src/email/smtp.ts`, chamadas por `apps/api/src/iniciarApi.ts`. O domínio de `SMTP_FROM` entra em cada entrega da fila, e `validarPendenciasEntrega` recusa a inicialização se houver entrega não expirada de outro domínio.
- **Por ambiente, conforme documentos e código. O painel não foi aberto, para não expor valores:**
  - Desenvolvimento: modo `desenvolvimento` por padrão, sem envio, e recusa variáveis `SMTP_`. Nenhum arquivo `.env*` existe no checkout. O launcher `apps/api/src/homologacaoEmail.ts` exige o remetente `acesso@prumo.services`, portanto depende do domínio de produção se for usado.
  - Homologação (`pdv-api-homologacao`): chave de cifra própria, mas mesmo remetente e mesma credencial Resend do serviço original, segundo `docs/r0-api-apk-conectado.md`.
  - Produção (`pdv-api`): `acesso@prumo.services`, com a credencial transferida do arquivo local em 30/10, segundo `docs/deploy-easypanel.md`.
- **Achado:** na documentação do Resend consultada hoje, cota e limite de requisições são por time, não por chave. Chave nova no mesmo time isola a credencial, mas não a cota. Plano gratuito: 100 e-mails/dia, 3.000/mês e 3 domínios.
- **Não confirmado:** a documentação não diz se um subdomínio pode ser verificado em outro time enquanto o domínio pai está em um time diferente, nem se o segundo time fica no plano gratuito.
- **Proposta enviada ao usuário:** time Resend separado `pdv-homologacao`, chave `pdv-api-homologacao`, remetente `acesso@homologacao.prumo.services`. Produção mantém o remetente e ganha chave nova `pdv-api-producao` restrita ao domínio, com a chave antiga revogada só depois da troca. Desenvolvimento segue sem credencial.
- **Verificações:** `apps/api`, `packages` e Dockerfile sem diferença entre 84dd0dc e 06a2278, então um novo deploy da branch recompila a mesma API. Por DNS público (1.1.1.1), `homologacao.prumo.services`, `send.homologacao` e `resend._domainkey.homologacao` estão sem registro.
- **Limites:** nenhum envio feito e nenhuma credencial criada. Item de R0 continua aberto, sem checkbox marcado.
- **Próximo passo:** usuário decidir a proposta e criar time, domínio e chave. Depois, inserir as variáveis no painel, conferir que a fila está sem entregas ativas, implantar só a homologação e comprovar o envio real por HTTPS.

<a id="cp-20261110-109-resend-mantido-sem-mudanca"></a>

## CP 20261110 109 Resend mantido sem mudança

- **Data:** 10/11/2026, 07h18, America/Sao_Paulo.
- **Etapa:** R0, encerramento do bloco 3 de [prompts por sessão](prompts-sessoes-entrega.md). Continua o [CP 108](#cp-20261110-108-inventario-e-proposta-de-isolamento-do-email), cuja proposta não foi adotada.
- **Decisão do usuário nesta sessão:** não mexer no Resend para fazer a separação e seguir sem colocar o assunto em pauta. Não há time, domínio, chave ou remetente novos, nem ajuste no launcher local.
- **Executado:** somente registro em documentos. Nenhum ambiente, deploy, código, commit, envio de e-mail ou passo de produção.
- **Estado que permanece:** homologação e produção compartilham credencial, remetente e cota do Resend, conforme documentado no CP 108. Os critérios de pronto do bloco 3 não foram cumpridos, por decisão do usuário.
- **Roadmap:** item de isolamento de credenciais de R0 segue sem `[x]`, com a decisão anotada.
- **Próximo passo:** bloco 4, ciclo e acesso no Samsung, começando por cadastro e produto novos.

<a id="cp-20261110-110-bloco-4-iniciado-em-base-limpa"></a>

## CP 20261110 110 Bloco 4 iniciado em base limpa

- **Data:** 10/11/2026, 07h39, America/Sao_Paulo.
- **Etapa:** R0/R5, início do bloco 4 de [prompts por sessão](prompts-sessoes-entrega.md). Como a base foi limpa no [CP 107](#cp-20261110-107-base-de-homologacao-limpa), o ciclo começa por cadastro e produto novos, sem retomar a venda em Pix do [CP 100](#cp-20261104-100-primeira-venda-conferida-e-pix-manual-orientado).
- **Conferido localmente:** `builds/pdv-homologacao-0.1.11.apk` com SHA256 `2df561ee3c7c6717aab82304e1dc4ff2ab5b9858b47aeb7e551e23bf648fe0c3`, igual ao definido no [CP 106](#cp-20261110-106-ci-da-0111-aprovado). Evidência HTTP: `/saude` da homologação 200 com `{"status":"ok"}`. Nenhum aparelho listado pelo ADB, portanto o hash instalado no Samsung segue não conferido.
- **Orientado ao usuário, ainda sem relato:** conferir a versão nas informações do app, limpar os dados do PDV Homologação no Android e reabrir o app. Alvo: somente os dados locais da conta apagada no servidor.
- **Limites:** nenhum teste físico executado nesta entrega, nenhum checkbox marcado, sem alteração de código, API ou dados do servidor.
- **Próximo passo:** receber o relato da limpeza local e seguir para o cadastro novo.

<a id="cp-20261110-111-dados-locais-limpos-e-cadastro-orientado"></a>

## CP 20261110 111 Dados locais limpos e cadastro orientado

- **Data:** 10/11/2026, 08h21, America/Sao_Paulo.
- **Etapa:** R0/R5, bloco 4. Continua o [CP 110](#cp-20261110-110-bloco-4-iniciado-em-base-limpa).
- **Evidência física por relato:** depois da limpeza orientada, o app abriu na tela com "Começar" e "Já tenho conta", sem entrar na conta antiga. PASS dirigido apenas desse estado inicial. A versão exibida no Android não foi informada no relato e segue a confirmar.
- **Orientado, ainda sem relato:** cadastro novo com e-mail próprio e CPF/CNPJ válido, com o código digitado somente no aparelho.
- **Limites:** sem conferência independente, nenhum cenário de R0 concluído, nenhum checkbox marcado. Sem alteração de código, API ou dados do servidor.
- **Próximo passo:** receber o relato da confirmação do código e concluir a criação da loja.

<a id="cp-20261110-112-email-confirmado-e-achado-na-tela-da-loja"></a>

## CP 20261110 112 E-mail confirmado e achado na tela da loja

- **Data:** 10/11/2026, 08h26, America/Sao_Paulo.
- **Etapa:** R0/R5, bloco 4. Continua o [CP 111](#cp-20261110-111-dados-locais-limpos-e-cadastro-orientado).
- **Evidência física por relato:** e-mail real recebido, código digitado no aparelho e abertura da tela "Como se chama sua loja?". Usuário informou que a versão do app é a certa, sem citar o número; a versão orientada era 0.1.11. Usuário relatou o toque em Criar minha conta, cujo resultado ainda não foi informado.
- **Achado de usabilidade, relatado pelo usuário:** a tela da loja, já depois do e-mail confirmado, mostra "Seu e-mail foi confirmado na etapa anterior..." e o botão "Já tenho conta", que não faz sentido nesse ponto do cadastro novo. No código, `apps/mobile/app/(onboarding)/loja.tsx:86` chama `cancelarCadastro` e vai para o login, descartando o cadastro em andamento. Não bloqueia o fluxo. Não corrigido nesta rodada, porque mudança de runtime exige nova versão rastreável e invalidaria o APK em teste.
- **Limites:** sem conferência independente no servidor. Nenhum checkbox marcado, sem alteração de código, API ou dados do servidor.
- **Próximo passo:** receber qual tela abriu depois de Criar minha conta e seguir para produto novo.

<a id="cp-20261110-113-cadastro-novo-concluido-no-samsung"></a>

## CP 20261110 113 Cadastro novo concluído no Samsung

- **Data:** 10/11/2026, 08h28, America/Sao_Paulo.
- **Etapa:** R0/R5, bloco 4. Continua o [CP 112](#cp-20261110-112-email-confirmado-e-achado-na-tela-da-loja).
- **Evidência física por relato:** depois de Criar minha conta, pagamentos e permissão da câmera, o usuário confirmou a abertura do início da loja conforme o resultado orientado: com Abrir caixa e Vender, sem cartão, sem outro código e sem dados antigos. PASS dirigido do cadastro novo na base limpa.
- **Limites:** sem conferência independente no servidor, pois a leitura da conta exige sessão do usuário. Permissão de câmera foi só concedida; negar e conceder depois fica no bloco 5 (F01). Nenhum checkbox marcado.
- **Próximo passo:** cadastrar produto manual novo, abrir o caixa e seguir para as vendas.

<a id="cp-20261110-114-produto-manual-salvo-na-segunda-tentativa"></a>

## CP 20261110 114 Produto manual salvo na segunda tentativa

- **Data:** 10/11/2026, 08h32, America/Sao_Paulo.
- **Etapa:** R0/R5, bloco 4. Continua o [CP 113](#cp-20261110-113-cadastro-novo-concluido-no-samsung).
- **Evidência física por relato:** na primeira tentativa de salvar o produto manual, o usuário tem "quase certeza" de que a tela foi minimizada. Ele excluiu o produto e o cadastrou de novo; a segunda tentativa funcionou e o app está na tela esperada, com o produto criado. Valores, estoque e contagem na lista não foram relatados.
- **Classificação:** anomalia **não reproduzida e não explicada**. Pode ser o app indo ao fundo ou um encerramento, o que o relato não distingue. Não registrar PASS integral do cadastro de produto nem FAIL comprovado. O defeito corrigido na 0.1.11 era um encerramento ao salvar o primeiro produto e voltar à lista (CP 083), então o caso precisa de repetição e de evidência.
- **Evidência pendente:** nenhum aparelho está listado pelo ADB, então os logs do Android não puderam ser lidos pelo agente. A alternativa sem acesso ao armazenamento privado é o histórico do teste exportado pelo próprio app, que o roteiro descreve sem dados pessoais. Não foi exportado até agora. A exclusão e o novo cadastro deixam rastro no servidor, que não foi conferido.
- **Limites:** sem conferência independente, nenhum checkbox marcado, sem alteração de código, API ou dados do servidor.
- **Próximo passo:** abrir o caixa. Se o produto voltar a sair da tela em outra operação, exportar o histórico logo após a falha.

<a id="cp-20261110-115-crash-nativo-ao-salvar-o-primeiro-produto-no-samsung"></a>

## CP 20261110 115 Crash nativo ao salvar o primeiro produto no Samsung

- **Data:** 10/11/2026, 08h34, America/Sao_Paulo.
- **Etapa:** R0/R5, bloco 4. **Corrige a classificação do [CP 114](#cp-20261110-114-produto-manual-salvo-na-segunda-tentativa):** a anomalia relatada deixou de ser inexplicada.
- **Aparelho e APK (ADB, depois de o usuário ligar a depuração):** Samsung SM-S938B, Android 17, serial só como hash (`17c81f8d683a`, SHA256 truncado). Pacote `br.com.pdv.mobile.homologacao` 0.1.11/versionCode 12. `base.apk` instalado puxado pelo ADB: SHA256 `2df561ee3c7c6717aab82304e1dc4ff2ab5b9858b47aeb7e551e23bf648fe0c3`, **igual** ao APK ARM do [CP 106](#cp-20261110-106-ci-da-0111-aprovado). Resolve o limite "hash instalado não conferido" dos CPs 105 e 106. Última atualização do pacote registrada às 08h21 (limpeza de dados); sem acesso ao armazenamento privado.
- **Evidência técnica do Android (não é relato):** `dumpsys activity exit-info` registra para o processo 12487 `APP CRASH(EXCEPTION)` às 08h30m40s. O buffer de crash do logcat traz `FATAL EXCEPTION: main`, `IllegalStateException: addViewAt: failed to insert view [2228] into parent [2232] at index 0`, causada por "The specified child already has a parent" em `ReactClippingViewManager.addView`. É a mesma assinatura do [CP 083](#cp-20261103-083-ciclo-emulado-produto-persistido-e-crash-nativo), cuja correção (`removeClippedSubviews={false}` em `ListaProdutos.tsx`) passou no emulador no [CP 085](#cp-20261103-085-atualizacao-e-correcao-nativa-validadas). A hora coincide com a primeira tentativa de salvar o primeiro produto, relatada pelo usuário como "tela minimizada". Excerto sanitizado, sem texto livre, dados do usuário ou stack de JavaScript.
- **Resultado:** **FAIL de cadastro do primeiro produto na 0.1.11 em Android físico**, uma ocorrência. A correção do CP 083 não cobre este caso no Samsung, ainda que tenha passado no AVD. A segunda tentativa funcionou, mas não se sabe se o produto da primeira tentativa chegou a ser gravado antes do crash (o usuário o excluiu e recadastrou). Critério de F01–F18 e de R0 afetados: não marcar nenhum PASS do fluxo de produto.
- **Outras saídas do processo no histórico do Android (contexto, não são defeitos):** encerramento por limpeza de dados às 08h21 (esperado), mortes do sistema por memória em 03, 04 e 08/11, remoção da tarefa e `SIGNALED` em 06/11. Não analisadas aqui.
- **Em investigação:** trabalhador somente leitura mapeando as telas e listas envolvidas e a menor correção. Sem edição de código. Corrigir exige nova versão rastreável, e commit exige autorização que este bloco não dá.
- **Limites:** nenhuma outra operação financeira foi afetada, pois o caixa ainda não foi aberto. Sem conferência no servidor. Nenhum checkbox marcado.
- **Próximo passo:** continuar o ciclo na 0.1.11 com o aparelho ligado ao ADB, conferindo o buffer de crash depois de cada etapa, enquanto a causa é investigada. A decisão sobre gerar a 0.1.12 e repetir os cenários afetados fica com o usuário.

<a id="cp-20261110-116-caixa-aberto-relatado-no-samsung-sem-nova-queda"></a>

## CP 20261110 116 Caixa aberto relatado no Samsung, sem nova queda

- **Data:** 10/11/2026, 08h36, America/Sao_Paulo.
- **Etapa:** R0/R5, bloco 4. Continua o [CP 115](#cp-20261110-115-crash-nativo-ao-salvar-o-primeiro-produto-no-samsung).
- **Evidência física por relato:** usuário respondeu "Funciona" à abertura do caixa com troco de teste 100. A resposta não trouxe os valores da tela (troco, esperado, vendido hoje), nem o preço e o estoque do produto. Registrado como abertura concluída por relato, sem conferir números.
- **Evidência técnica do Android:** `exit-info` e buffer de crash consultados às 08h36 pelo ADB. O único `FATAL EXCEPTION` do pacote hoje continua sendo o das 08h30m40s do CP 115. Nenhuma queda na abertura do caixa.
- **Limites:** sem conferência no servidor. Nenhum checkbox marcado.
- **Próximo passo:** venda em Pix manual de uma unidade, esperando vendido 10, gaveta 100 e estoque 19 após a sincronização.

<a id="cp-20261110-117-hipoteses-para-o-crash-do-primeiro-produto"></a>

## CP 20261110 117 Hipóteses para o crash do primeiro produto

- **Data:** 10/11/2026, 08h39, America/Sao_Paulo.
- **Etapa:** R0/R5, bloco 4. Continua o [CP 115](#cp-20261110-115-crash-nativo-ao-salvar-o-primeiro-produto-no-samsung).
- **Método:** leitura do código por trabalhador, sem edição, sem rede e sem reprodução. Nada abaixo está confirmado em execução. A causa **não foi comprovada**.
- **Fatos lidos no código:** ao salvar, `FormularioProduto.tsx` mostra o aviso, volta e libera o botão em poucos quadros, enquanto a lista passa de vazia para um item. `useVoltar.ts` faz `router.replace` e `router.back()` em sequência quando a pilha tem uma rota só. Nenhum `initialRouteName` em `app/`. `removeClippedSubviews={false}` existe só em `ListaProdutos`; `ListaVendas.tsx` e `TelaBusca.tsx` usam FlatList sem o prop. Reteste do emulador no CP 085 usou lista **filtrada** com catálogo já não vazio, enquanto o Samsung teve catálogo realmente vazio, conta nova e câmera recém-autorizada. Em 04/11 o mesmo Samsung salvou o primeiro produto na 0.1.11 sem queda (CP 097), logo o defeito é intermitente.
- **Hipóteses, em ordem, todas inferência:** (1) corrida de montagem do Fabric na transição de saída, com mudança do botão, aviso e lista no mesmo ciclo; (2) lista montada de novo durante a saída, por `useVoltar` e pilha sem `index`; (3) o reteste do emulador mediu outro cenário; (4) outras FlatList expostas; (5) remontagem da pilha por troca de escopo, baixa.
- **Menor correção sugerida, não aplicada:** `return` após o `replace` em `useVoltar.ts`; `initialRouteName: 'index'` no layout de produtos; adiar aviso e `setSalvando(false)` até depois da volta; `removeClippedSubviews={false}` nas outras duas listas. Exige nova versão, validação no Samsung com catálogo vazio e repetição dos cenários afetados.
- **Reprodução proposta no emulador, não executada:** conta nova sem produtos, três rotas de cadastro, 20 a 30 repetições com animações ligadas, lendo `adb logcat -b crash`.
- **Limites:** nenhum código, commit, build ou dado alterado. Nenhum checkbox marcado.
- **Próximo passo:** usuário decidir se corrige agora (0.1.12) ou termina o ciclo na 0.1.11 e corrige depois.

<a id="cp-20261110-118-pix-manual-relatado-e-dois-achados-de-fluxo"></a>

## CP 20261110 118 Pix manual relatado e dois achados de fluxo

- **Data:** 10/11/2026, 08h42, America/Sao_Paulo.
- **Etapa:** R0/R5, bloco 4, ponto 1. Continua o [CP 117](#cp-20261110-117-hipoteses-para-o-crash-do-primeiro-produto).
- **Evidência física por relato:** venda em Pix manual de teste, sem transferência bancária, concluída com tela de confirmação; usuário avalia que "parece funcionar". Não foram informados vendido hoje, gaveta, estoque nem contagem de sincronização. Registrado como conclusão por relato, sem valores conferidos. **Sem queda:** `exit-info` e buffer de crash às 08h41 só trazem a queda das 08h30m40s do CP 115.
- **Achado 1, saída da tela de sucesso (confirmado no código):** em `TelaSucesso.tsx` o único botão de saída é "Nova venda" e o botão voltar do Android executa a mesma ação. "Ver recibo" só expande o recibo. Não há atalho para o caixa ou o início, e `GuardaCobranca.tsx` mantém a cobrança fechada até "Nova venda". O usuário só vê o caixa depois de abrir uma nova venda e sair dela. Falha de usabilidade, sem perda de dado. Não corrigido.
- **Achado 2, chave Pix (decisão de produto do usuário, não implementada):** a chave é pedida na primeira cobrança em Pix, no meio da venda, e fica só no aparelho (`PixEstatico`, `chavePix.ts`). A tela de pagamentos do cadastro (`pagamentos.tsx`) apenas lista "Pix · Pela sua chave, com confirmação manual" como sempre ativo, sem coletar a chave. O usuário quer que a chave, ou a escolha de onde o lojista recebe, venha no cadastro, ao menos como confirmação manual, e que o ideal seja integração com o destino do dinheiro, citando Mercado Pago, InfinitePay, Nubank, Stone e PicPay. Alinha-se à escolha de provedor pelo lojista do [CP 103](#cp-20261110-103-escolha-da-maquininha-pelo-lojista-decidida). Mercado Pago, InfinitePay e Stone têm levantamento documental no [CP 101](#cp-20261110-101-google-play-planos-e-integracoes-definidos); Nubank e PicPay **não foram pesquisados** e não há afirmação sobre integração com eles. Fica registrado para R6 e para o desenho do cadastro, sem alterar código.
- **Teste:** a chave fictícia foi digitada apenas na homologação, por exigência do fluxo atual.
- **Limites:** sem conferência no servidor. Nenhum checkbox marcado, sem alteração de código, API ou dados.
- **Próximo passo:** conferir os valores do caixa, sincronizar e fazer a venda em cartão manual.

<a id="cp-20261110-119-pix-manual-com-fila-zerada-e-estoque-19"></a>

## CP 20261110 119 Pix manual com fila zerada e estoque 19

- **Data:** 10/11/2026, 08h45, America/Sao_Paulo.
- **Etapa:** R0/R5, bloco 4, ponto 1. Continua o [CP 118](#cp-20261110-118-pix-manual-relatado-e-dois-achados-de-fluxo).
- **Evidência física por relato:** sincronização com 0 aguardando e 0 para revisão, e estoque do produto em 19 unidades depois da venda em Pix manual de uma unidade. Bate com a baixa esperada de 20 para 19. Vendido hoje, esperado na gaveta e quantidade de vendas **não foram conferidos**: o usuário não os encontrou na tela do caixa.
- **Onde ficam esses valores (código lido):** "Vendido hoje" e a quantidade de vendas estão no início (`app/(tabs)/index.tsx:71-75`). Na aba Caixa o total grande vem sem esse rótulo, com "N venda(s) hoje" embaixo, e o "Esperado na gaveta" fica no cartão "Conferir gaveta", abaixo da lista de meios (`ResumoCaixa.tsx:83-120`), exigindo rolagem. Achado menor de usabilidade: o total da aba Caixa não diz "Vendido hoje".
- **Limites:** sem conferência no servidor. Nenhum checkbox marcado, sem alteração de código ou dados. Pix manual segue como PASS por relato, parcial.
- **Próximo passo:** conferir vendido 10, uma venda e gaveta 100 nas duas telas e seguir para o cartão manual.

<a id="cp-20261110-120-pix-manual-conferido-no-samsung"></a>

## CP 20261110 120 Pix manual conferido no Samsung

- **Data:** 10/11/2026, 08h47, America/Sao_Paulo.
- **Etapa:** R0/R5, bloco 4, ponto 1. Continua o [CP 119](#cp-20261110-119-pix-manual-com-fila-zerada-e-estoque-19).
- **Evidência física por relato:** venda em Pix manual de uma unidade a R$ 10,00 conferida: vendido hoje R$ 10,00, 1 venda, esperado na gaveta R$ 100,00 (Pix não entra no dinheiro), aba Caixa conferida, fila 0/0 e estoque 19. **PASS por relato do ponto "venda em Pix manual"**, com o limite de que a chave Pix foi fictícia e o recebimento é só um registro de teste. O fluxo do primeiro produto continua com o FAIL do CP 115.
- **Evidência técnica:** sem queda nova no buffer de crash às 08h47.
- **Limites:** sem conferência no servidor (exige sessão do usuário) e sem UUID da venda. Nenhum checkbox marcado.
- **Próximo passo:** venda em cartão manual de uma unidade, esperando vendido 20, cartão 10, gaveta 100 e estoque 18.

<a id="cp-20261110-121-cartao-manual-relatado-no-samsung"></a>

## CP 20261110 121 Cartão manual relatado no Samsung

- **Data:** 10/11/2026, 08h48, America/Sao_Paulo.
- **Etapa:** R0/R5, bloco 4, ponto 1. Continua o [CP 120](#cp-20261110-120-pix-manual-conferido-no-samsung).
- **Evidência física por relato:** usuário respondeu "Perfeito, tudo funciona" à venda de uma unidade em cartão de crédito manual, sem discriminar os valores. Os números esperados (vendido 20, 2 vendas, cartão 10, gaveta 100, estoque 18) e o texto do aviso de confirmação manual **não foram relatados um a um**. Registrado como **PASS por relato genérico**, de força menor que o do Pix no CP 120.
- **Evidência técnica:** sem queda nova no buffer de crash às 08h48.
- **Limites:** sem conferência no servidor. Nenhum checkbox marcado.
- **Próximo passo:** pagamento dividido de uma unidade, dinheiro 5 e Pix manual 5, esperando vendido 30, 3 vendas, gaveta 105 e estoque 17.

<a id="cp-20261110-122-pagamento-dividido-relatado-no-samsung"></a>

## CP 20261110 122 Pagamento dividido relatado no Samsung

- **Data:** 10/11/2026, 08h58, America/Sao_Paulo.
- **Etapa:** R0/R5, bloco 4, ponto 1. Continua o [CP 121](#cp-20261110-121-cartao-manual-relatado-no-samsung).
- **Evidência física por relato:** usuário respondeu "Tudo correto" à venda dividida em dinheiro 5 e Pix manual 5 e à conferência dos valores previstos: vendido 30, 3 vendas, gaveta 105 e estoque 17. Os números não foram discriminados, então é **PASS por relato genérico**. Com os CPs 120 e 121 fecha o ponto 1 do bloco 4 (Pix manual, cartão manual e dividido) no nível de relato, sem conferência no servidor.
- **Evidência técnica:** sem queda nova no buffer de crash às 08h58. Único `FATAL EXCEPTION` do pacote hoje segue o das 08h30m40s do CP 115.
- **Limites:** sem conferência no servidor nem UUID das vendas. A conferência independente exige sessão do usuário. O defeito do primeiro produto (CP 115) continua aberto. Nenhum checkbox marcado.
- **Próximo passo:** suprimento 50, sangria 8 e retirada 2, esperando gaveta 145 ao final.

<a id="cp-20261110-123-entrada-de-50-relatada-e-achados-de-redacao-e-descoberta"></a>

## CP 20261110 123 Entrada de 50 relatada e achados de redação e descoberta

- **Data:** 10/11/2026, 09h07, America/Sao_Paulo.
- **Etapa:** R0/R5, bloco 4, ponto 2. Continua o [CP 122](#cp-20261110-122-pagamento-dividido-relatado-no-samsung).
- **Correção de orientação:** o botão na aba Caixa se chama **Entrada** (`ROTULOS_MOVIMENTO` em `packages/shared/src/caixa.ts:4`), não "Suprimento" como orientado antes. A confirmação, segundo o usuário, diz "Registrar suprimento", e o resumo da gaveta usa "Suprimentos". Os três nomes para a mesma coisa são o achado 1.
- **Evidência física por relato:** entrada de R$ 50 registrada, "entrou caixa", "tudo correto". Valor do esperado na gaveta (previsto 155) não foi discriminado. **PASS por relato do ponto "entrada"**, com força menor que a de uma conferência numérica.
- **Achados de usabilidade do usuário, nenhum corrigido:**
  1. **Redação inconsistente.** "Entrada", "Suprimento", "Suprimentos" e "Registrar suprimento" designam o mesmo movimento. Usuário pediu revisão geral da escrita da interface (UX writing).
  2. **Campo Categoria.** Em `MovimentoDeCaixa.tsx:50,120` é texto livre já preenchido com valores técnicos (`reforco_troco`, `cofre_deposito`, `despesa`). Usuário sugere escondê-lo. A regra de domínio exige categoria preenchida no modo conectado (`dados/caixa.ts:139`), então esconder é viável **desde que o padrão seja mantido**.
  3. **Descoberta.** Os botões Entrada, Sangria e Retirada ficam abaixo do cartão Conferir gaveta e de Fechar caixa (`ResumoCaixa.tsx:123-146`), fora da primeira tela. O usuário só os encontrou após orientação e teme que o operador não perceba que precisa rolar.
- **Lista acumulada de usabilidade para a próxima versão:** estes três, mais o botão "Já tenho conta" na loja ([CP 112](#cp-20261110-112-email-confirmado-e-achado-na-tela-da-loja)), a saída da tela de sucesso e a chave Pix no cadastro ([CP 118](#cp-20261110-118-pix-manual-relatado-e-dois-achados-de-fluxo)) e o rótulo "Vendido hoje" da aba Caixa ([CP 119](#cp-20261110-119-pix-manual-com-fila-zerada-e-estoque-19)).
- **Evidência técnica:** sem queda nova no buffer de crash às 09h07.
- **Limites:** sem conferência no servidor. Nenhum checkbox marcado, sem alteração de código ou dados.
- **Próximo passo:** sangria de R$ 8, esperando gaveta 147.

<a id="cp-20261110-124-erro-na-sangria-e-dois-registros"></a>

## CP 20261110 124 Erro na sangria e dois registros

- **Data:** 10/11/2026, 09h13, America/Sao_Paulo.
- **Etapa:** R0/R5, bloco 4, ponto 2. Continua o [CP 123](#cp-20261110-123-entrada-de-50-relatada-e-achados-de-redacao-e-descoberta).
- **Evidência física por relato:** ao registrar a sangria de R$ 8, o app mostrou um erro, mas a sangria constava registrada. O usuário repetiu a operação e a segunda funcionou "corretamente". Agora a aba Caixa mostra **duas sangrias e esperado na gaveta R$ 139,00**, e não as 147,00 previstas para uma só. O texto do erro **não foi guardado**, e o horário de cada sangria não foi informado. O usuário prefere que o texto saia do histórico do teste exportado no final.
- **Classificação:** **achado aberto, causa não determinada.** Hipótese, sem prova: o erro foi exibido depois de a gravação local já ter ocorrido, e o operador repetiu a operação por não saber que ela tinha entrado. Se confirmada, é um aviso de falha para uma operação que gravou, e leva a lançamento financeiro duplicado pelo operador. Não há prova de duplicação feita pelo sistema. Duas hipóteses a separar com o histórico: erro de validação que não gravou, ou erro depois da gravação. O relato diz que a primeira constava registrada.
- **Regra de conduta:** a segunda sangria não será apagada, corrigida nem compensada. O estado real do caixa passa a ser esperado R$ 139,00, e os cenários seguintes usam esse valor. Sem repetir operação financeira para contornar divergência.
- **Evidência técnica:** sem queda nova no buffer de crash às 09h13. Erro de mensagem não é queda e não aparece no log do sistema.
- **Evidência a obter:** exportar o histórico do teste (Diagnóstico do teste ativo, Exportar histórico) ao final, com limite de 500 eventos, e comparar horários e status HTTP/sync das duas sangrias. Conferir também no relatório do servidor se constam uma ou duas sangrias, e se houve reenvio da primeira.
- **Limites:** sem conferência no servidor. Nenhum checkbox marcado, sem alteração de código ou dados.
- **Próximo passo:** retirada de R$ 2, esperando gaveta 137, sem repetir nada em caso de erro.

<a id="cp-20261110-125-retirada-relatada-e-ponto-2-concluido-por-relato"></a>

## CP 20261110 125 Retirada relatada e ponto 2 concluído por relato

- **Data:** 10/11/2026, 09h15, America/Sao_Paulo.
- **Etapa:** R0/R5, bloco 4, ponto 2. Continua o [CP 124](#cp-20261110-124-erro-na-sangria-e-dois-registros).
- **Evidência física por relato:** retirada de R$ 2 registrada ("Perfeito funcionou"), sem relato de erro. O esperado na gaveta (previsto 137) e a quantidade de linhas de retirada não foram discriminados, então é **PASS por relato genérico**.
- **Estado esperado do caixa para a próxima etapa:** troco 100, dinheiro vendido 5, entrada 50, sangrias 16 (duas), retirada 2, **esperado 137,00**. Vendido 30,00, 3 vendas, estoque 17. Divergência da sangria duplicada segue aberta no CP 124.
- **Ponto 2 do bloco 4 (entrada, sangria, retirada):** executado. Entrada e retirada passaram por relato; a sangria passou com o achado do CP 124. Sem conferência no servidor.
- **Evidência técnica:** sem queda nova no buffer de crash às 09h15.
- **Limites:** nenhum checkbox marcado, sem alteração de código ou dados.
- **Próximo passo:** sincronizar até 0/0, confirmar esperado 137, e iniciar o ponto 3 (modo avião, venda offline, reinício e reconexão).

<a id="cp-20261110-126-venda-offline-relatada-e-encerramento-forcado"></a>

## CP 20261110 126 Venda offline relatada e encerramento forçado

- **Data:** 10/11/2026, 09h25, America/Sao_Paulo.
- **Etapa:** R0/R5, bloco 4, ponto 3. Continua o [CP 125](#cp-20261110-125-retirada-relatada-e-ponto-2-concluido-por-relato).
- **Evidência física por relato:** antes de cortar a rede, o usuário disse "Perfeito, tudo funcionando" para a sincronização (previsto 0/0 e esperado 137), sem discriminar os números: **PASS por relato genérico** do estado inicial. Depois, com o modo avião ligado, uma venda em dinheiro de uma unidade a R$ 10 ficou "Funciona". Previstos vendido 40, 4 vendas, gaveta 147 e aviso "Offline"; **não discriminados**.
- **Evidência técnica (ADB, cabo USB):** `airplane_mode_on=1` lido no Android antes do encerramento. O pacote foi encerrado com `am force-stop` às 09h24m22s do computador; o registro de saída do Android aponta o encerramento às 09h25m02s do aparelho (diferença de relógio e do tempo do comando não analisada). Nenhum processo do pacote ativo em seguida. Equivale ao Forçar parada, sem acesso ao armazenamento privado.
- **Limites:** sem conferência no servidor, que não pode ser alcançado pelo aparelho nesta etapa por desenho. Nenhum checkbox marcado.
- **Próximo passo:** reabrir o app ainda sem rede e conferir que a venda offline, o caixa e a fila foram preservados.

<a id="cp-20261110-127-reabertura-offline-relatada"></a>

## CP 20261110 127 Reabertura offline relatada

- **Data:** 10/11/2026, 09h29, America/Sao_Paulo.
- **Etapa:** R0/R5, bloco 4, ponto 3. Continua o [CP 126](#cp-20261110-126-venda-offline-relatada-e-encerramento-forcado).
- **Evidência física por relato:** depois do encerramento forçado e ainda em modo avião, o usuário reabriu o app e respondeu "Perfeito" à conferência de Início, Caixa e contagens de sincronização (previsto: sem pedir login, vendido 40, 4 vendas, gaveta 147, ao menos 1 aguardando e 0 para revisão). **PASS por relato genérico**: números e a contagem de pendências não foram discriminados.
- **Evidência técnica:** `airplane_mode_on=1` ainda ativo às 09h29 e sem queda nova no buffer de crash.
- **Limites:** sem conferência no servidor. Nenhum checkbox marcado.
- **Próximo passo:** reconectar, sincronizar e conferir 0/0 sem duplicação: 4 vendas, vendido 40, gaveta 147, estoque 16.

<a id="cp-20261110-128-reconexao-offline-relatada-e-historico-a-preservar"></a>

## CP 20261110 128 Reconexão offline relatada e histórico a preservar

- **Data:** 10/11/2026, 09h31, America/Sao_Paulo.
- **Etapa:** R0/R5, bloco 4, ponto 3. Continua o [CP 127](#cp-20261110-127-reabertura-offline-relatada).
- **Evidência física por relato:** com a rede de volta e duas sincronizações forçadas, o usuário respondeu "Funcionando". Previstos 0/0 nas duas, vendido 40, 4 vendas, gaveta 147 e estoque 16, **sem discriminar os números**. Registrado como **PASS por relato genérico**, de força menor: a ausência de duplicação não foi comprovada por contagem.
- **Evidência técnica:** `airplane_mode_on=0` às 09h31 e sem queda nova no buffer de crash.
- **Ponto 3 do bloco 4 (modo avião, venda offline, reinício e reconexão):** executado, com um fator limitante: a venda foi uma só, em dinheiro. Não houve venda dividida offline, nem parcela interrompida, nem fechamento offline como no ciclo emulado do CP 093.
- **Risco para a evidência:** o histórico do teste guarda só os 500 eventos mais recentes e já houve muitas sincronizações desde a sangria do CP 124. O texto do erro daquela sangria pode ser sobrescrito.
- **Limites:** sem conferência no servidor. Nenhum checkbox marcado.
- **Próximo passo:** exportar o histórico agora, antes do fechamento do caixa, e depois fechar o caixa com diferença.

<a id="cp-20261110-129-historico-do-teste-lido-e-sangria-reclassificada"></a>

## CP 20261110 129 Histórico do teste lido e sangria reclassificada

- **Data:** 10/11/2026, 09h37, America/Sao_Paulo. Horários abaixo são os do aparelho, que ficam cerca de 40 s adiante do relógio do computador (comparação do `exit-info` com o horário do comando, CP 126).
- **Etapa:** R0/R5, bloco 4. **Corrige a hipótese do [CP 124](#cp-20261110-124-erro-na-sangria-e-dois-registros)** e fecha o risco do [CP 128](#cp-20261110-128-reconexao-offline-relatada-e-historico-a-preservar).
- **Evidência:** o usuário exportou o histórico do teste às 09h34 (`pdv-diagnostico-homologacao.json`), versão 0.1.11, Samsung SM-S938B, formato 1. Cópia local em `builds/pdv-bloco4-diagnostico-0934.json` (ignorada pelo git), SHA256 `2252c441c4d27081d83eab15c50c1755a84b15a0da224233f5a826e21a3a403d`. Tem 500 eventos de 09h11m42s a 09h34m15s, de quatro execuções do app. Só traz tipo, rota, ação genérica, endpoint, status, tempo e contagens, sem texto de erro, valores ou IDs. **Não cobre** o produto, a abertura do caixa, as vendas online, a entrada e o início da sangria, que ficaram antes da janela de 500 eventos.
- **Sangria, o que o histórico mostra:** (1) às 09h12m12s há uma ação seguida, 4 ms depois, de um aviso de falha **sem navegação e sem requisição**, o que é típico de recusa imediata no próprio app; (2) às 09h12m17s, outra ação seguida 105 ms depois da volta para o Caixa, o mesmo desenho de uma gravação concluída; (3) às 09h13m12s o formulário de movimento foi aberto de novo e às 09h13m28s houve nova gravação concluída, também com volta ao Caixa; (4) às 09h15m18s, o formulário da retirada, e às 09h15m49s outra gravação concluída. Três gravações concluídas depois do aviso, iguais aos três movimentos conferidos no caixa (duas sangrias e uma retirada).
- **Reclassificação:** a hipótese do CP 124 (erro depois de gravar) **não é sustentada**. O aviso das 09h12m12s parece uma recusa que **não gravou**, e a primeira sangria gravou 5 s depois. A segunda sangria foi uma **nova entrada completa**, aberta e confirmada 55 s depois, e não uma duplicação feita pelo sistema. Isso é inferência do padrão de eventos, não prova: o histórico não guarda o texto do aviso nem a causa. Hipótese plausível, não confirmada: campo obrigatório vazio (o app só exige destino e motivo na confirmação).
- **Pendente:** o usuário confirmar se a segunda sangria foi intencional. Se o objetivo era repetir por achar que a primeira falhou, a lição é de usabilidade: a tela não deixou claro que a primeira entrou. Esperado na gaveta segue R$ 139,00 até a próxima etapa, depois R$ 147,00 com a venda offline.
- **Dois outros avisos de falha sem texto**, às 09h17m53s e 09h23m33s, sem relato do usuário e sem causa. O de 09h17 vem junto de uma troca rápida entre segundo plano e ativo do app. Registrados como não explicados.
- **Ponto 3 (offline e reconexão), o que o histórico acrescenta:** a rede falhou para o app (`status 0`, etapa rede) a partir de 09h23m48s. A sincronização mostrou **1 pendente e 0 rejeitadas** durante todo o período offline, até **um único** envio (`POST /sync/push`, 200) às 09h31m50s, que zerou a fila. Uma segunda sincronização manual às 09h31m57s não enviou nada. Isso sustenta, **sem duplicação**, uma venda pendente enviada uma vez. O histórico não mostra os totais de vendas.
- **Vendas e reinício:** o app teve início de execução às 09h29m59s e às 09h31m49s, ou seja, dois reinícios depois do encerramento forçado, o segundo sem relato do usuário. As duas aberturas preservaram a pendência. Não analisada a causa do segundo reinício, possivelmente encerramento pelo Android em segundo plano.
- **Sem registro de queda nativa:** esse histórico é de JavaScript e não captura crashes nativos. A conferência do buffer de crash do Android segue sendo a fonte.
- **Limites:** sem conferência no servidor. Nenhum checkbox marcado, sem alteração de código ou dados.
- **Próximo passo:** fechamento do caixa com diferença, esperando R$ 147,00.

<a id="cp-20261110-130-fechamento-relatado-e-reinicios-explicados"></a>

## CP 20261110 130 Fechamento relatado e reinícios explicados

- **Data:** 10/11/2026, 09h42, America/Sao_Paulo.
- **Etapa:** R0/R5, bloco 4, pontos 3 e 4. Continua o [CP 129](#cp-20261110-129-historico-do-teste-lido-e-sangria-reclassificada).
- **Resposta do usuário sobre a sangria:** a segunda sangria foi **de propósito**. A primeira deu erro no primeiro toque e funcionou depois, sem que ele lembre a mensagem. Isso confirma a leitura do CP 129: a recusa do primeiro toque não gravou, e **não houve duplicação feita pelo sistema nem engano do operador**. O achado de usabilidade permanece: o texto do erro não foi guardado nem lembrado, e o histórico só marca "falha". A divergência do CP 124 (139 e não 147) fica **resolvida como duas sangrias intencionais**.
- **Reinícios explicados (`exit-info`, evidência do Android):** o processo terminou por `REMOVE TASK` às 09h23m54s e às 09h31m36s (o usuário removeu o app dos recentes) e por `FORCE STOP` às 09h25m02s (encerramento forçado pelo cabo do CP 126). Os dois inícios de execução do histórico às 09h29m59s e 09h31m49s correspondem a aberturas feitas pelo usuário. Não foi encerramento do sistema. Corrige a dúvida do CP 129.
- **Evidência física por relato:** o usuário informou fechamento do caixa com "Tudo funcionando" e convidou a conferência pelo cabo. **Valores não discriminados**: esperado (previsto 147), texto de resultado, diferença (prevista −5), troco e recolhimento, e contagens de sincronização. **PASS por relato genérico**, sem números.
- **Conferência pelo cabo, limitada:** o PDV consta como app em primeiro plano, mas a imagem da tela mostrou apenas a tela apagada do Samsung com o aviso de carregamento ("Carregamento lento: 72%"). Não foi possível ler nenhuma tela do app. Imagem guardada fora do repositório, sem dados do app. Sem queda nativa nova às 09h41 (buffer de crash).
- **Achado de usabilidade relatado:** o campo "Troco que permanece na gaveta" está **sem máscara de valor**, ao contrário de "Valor contado". Não corrigido. Entra na lista acumulada do [CP 123](#cp-20261110-123-entrada-de-50-relatada-e-achados-de-redacao-e-descoberta).
- **Pendente do ponto 4:** a conferência do fechamento no servidor, sem a qual o ponto não está comprovado fora do aparelho. O app tem a tela "Caixas da loja e conferência" (ou "Meus turnos e transferências"), que consulta o servidor.
- **Limites:** sem conferência independente no servidor. Nenhum checkbox marcado, sem alteração de código ou dados.
- **Próximo passo:** o usuário ler, no app, o turno confirmado pelo servidor e a diferença do fechamento.

<a id="cp-20261110-131-fechamento-com-diferenca-conferido-na-tela-do-servidor"></a>

## CP 20261110 131 Fechamento com diferença conferido na tela do servidor

- **Data:** 10/11/2026, 09h51, America/Sao_Paulo.
- **Etapa:** R0/R5, bloco 4, ponto 4. Continua o [CP 130](#cp-20261110-130-fechamento-relatado-e-reinicios-explicados).
- **Evidência física, captura de tela enviada pelo usuário** (aba Caixa, tela "Caixas da loja", com o aviso "Valores confirmados no servidor"). Mais forte que relato, mas continua sendo leitura feita na tela do app, e não consulta do agente à API. O nome do operador na captura não é registrado aqui.
- **Valores lidos, turno "Encerrado":** esperado **R$ 147,00**, contado **R$ 142,00**, diferença **−R$ 5,00**, **recolhido R$ 122,00** e **troco preservado R$ 20,00**. Idêntico ao previsto. Turno `01a1c53e-bf5e-771e-9ca4-b2386305c7b2`.
- **Movimentos do turno, quatro linhas:** Entrada R$ 50,00 (reforco_troco, "Teste de entrada"); Sangria R$ 8,00 (cofre_deposito, destino "Cofre, teste", motivo "Teste de sangria"); Sangria R$ 8,00 (cofre_deposito, destino "Teste", motivo começando em "San"); Retirada R$ 2,00 (despesa, "Teste, retirada"). Autor e responsável são o mesmo operador em todas. Uma só entrada, **duas** sangrias e uma retirada, sem linha repetida.
- **Conferência cruzada dos IDs com o histórico do teste:** os eventos são UUID v7, que carregam o horário de criação. Decodificados no horário de Brasília (relógio do app): turno 08h36m26s, entrada 09h06m31s, **sangria 09h12m17,786s**, **sangria 09h13m28,423s** e **retirada 09h15m49,099s**. O histórico do [CP 129](#cp-20261110-129-historico-do-teste-lido-e-sangria-reclassificada) marca as gravações concluídas às 09h12m17,769s, 09h13m28,403s e 09h15m49,095s, com diferença de 4 a 20 ms. Os dois registros independentes concordam. **Nenhum movimento foi criado às 09h12m12s**, hora do aviso de falha, o que **comprova que a recusa do primeiro toque não gravou** e fecha a dúvida do CP 124.
- **Resultado:** **ponto 4 do bloco 4, fechamento com diferença e conferência no servidor, aprovado** no nível de captura de tela do usuário. Fechamento online, sem a variante offline do ciclo emulado (CP 091). Não usei conferência por API, que exige sessão do usuário.
- **Achados de usabilidade da tela:** os identificadores completos de turno e de eventos ocupam muito espaço e não ajudam o lojista; o botão "Registrar conferência" fica em destaque no fim da tela do turno, ao lado de campos de operação sensíveis. Registrado, sem correção.
- **Sem queda nativa nova** no buffer de crash às 09h51. Nenhum checkbox marcado, sem alteração de código ou dados.
- **Próximo passo:** ponto 5, leitura real de código de barras com a câmera, cadastrando um produto físico.

<a id="cp-20261110-132-leitura-de-codigo-de-barras-relatada-e-principio-de-teclado"></a>

## CP 20261110 132 Leitura de código de barras relatada e princípio de teclado

- **Data:** 10/11/2026, 09h55, America/Sao_Paulo.
- **Etapa:** R0/R5, bloco 4, ponto 5. Continua o [CP 131](#cp-20261110-131-fechamento-com-diferenca-conferido-na-tela-do-servidor).
- **Evidência física por relato:** cadastro de um produto físico por leitura da câmera, "Funciona tudo". **Não discriminados:** o código lido, a quantidade de leituras ou apitos, se o catálogo sugeriu nome e se conferia com a embalagem, e o produto na lista. **PASS por relato genérico** da leitura real com a câmera, com a lacuna de que a conferência de duplicação de leitura (F01) e da sugestão de nome não foi detalhada. Não conta como F01 completo, que ainda exige a negação e a concessão de câmera, a lanterna e a digitação manual.
- **Evidência técnica:** nenhuma saída do processo depois das 09h31 no `exit-info` e nenhuma queda nativa nova no buffer de crash às 09h55. O caminho "Cadastrar bipando", salvar e voltar à lista, que a investigação do [CP 117](#cp-20261110-117-hipoteses-para-o-crash-do-primeiro-produto) apontou como o mais exposto (pilha sem a lista por baixo), **não reproduziu o crash** nesta ocorrência. Com o catálogo já não vazio, isso não descarta a hipótese.
- **Princípio de produto registrado pelo usuário:** subir um **teclado numérico em um bottom sheet** é o comportamento excelente do app e **deve se repetir sempre que houver uma ação de teclado**. Hoje há componentes dedicados (`TecladoNumerico.tsx`, `EntradaDeValor.tsx`, `CampoDinheiro.tsx` em `apps/mobile/src/componentes/`), usados no caixa, no pagamento em dinheiro e na venda de avulso e de peso. Já relatado fora do padrão: o campo "Troco que permanece na gaveta" no fechamento, sem máscara ([CP 130](#cp-20261110-130-fechamento-relatado-e-reinicios-explicados)); no código, o formulário de movimentos online em `TurnosCaixa.tsx` usa campos de texto comuns para valor, categoria e destino. Inventário completo dos campos de teclado **não feito**. Entra na lista de usabilidade da próxima versão.
- **Limites:** sem conferência no servidor. Nenhum checkbox marcado, sem alteração de código ou dados.
- **Próximo passo:** ponto 6, login: código expirado, reenvio, limite e recuperação. Exige sair do perfil e usar a caixa de entrada do e-mail do teste.

<a id="cp-20261110-133-saida-do-perfil-e-codigo-enviado-no-samsung"></a>

## CP 20261110 133 Saída do perfil e código enviado no Samsung

- **Data:** 10/11/2026, 10h02, America/Sao_Paulo.
- **Etapa:** R0, bloco 4, ponto 6 (login). Continua o [CP 132](#cp-20261110-132-leitura-de-codigo-de-barras-relatada-e-principio-de-teclado).
- **Evidência física por relato:** depois de "Sair deste perfil", o usuário relatou ter ficado "travado" na tela "Entre novamente". Em seguida informou que tocou em **Enviar código** e que o **e-mail chegou**, sem outro toque. Estado esperado do app nesse ponto, pelo código de `entrar.tsx`: título "Entre novamente", aviso "Seu acesso precisa ser confirmado...", e-mail do perfil já preenchido, campo "Código" e botão secundário "Alterar e-mail ou pedir novo código" acima do botão principal "Entrar" no rodapé.
- **Achado de usabilidade, causa não estabelecida:** a sensação de travamento antes do envio sugere que o botão principal "Enviar código", fixo no rodapé, ou o próprio fluxo de reautenticação não ficou evidente. Depois do envio, o usuário apontou como botão disponível o secundário "Alterar e-mail ou pedir novo código", e não o "Entrar". Não confirmado se a tela estava de fato bloqueada. Sem queda: buffer de crash e `exit-info` sem entrada nova às 10h02.
- **Correção de orientação:** afirmei antes que o e-mail não vinha preenchido. Está preenchido (`useState(perfil?.email ?? '')`).
- **Pendente:** a **hora de chegada do e-mail**, necessária para contar os 10 minutos de validade. Não informada. O teste de reenvio em menos de 60 s também não se aplica mais a este código, pois o intervalo já passou.
- **Limites:** o código não foi digitado nem registrado. Sem conferência no servidor. Nenhum checkbox marcado, sem alteração de código ou dados.
- **Próximo passo:** deixar o código vencer, 10 minutos contados da hora do e-mail, e digitá-lo para ver a mensagem de código expirado.

<a id="cp-20261110-134-codigo-expirado-recusado-no-samsung"></a>

## CP 20261110 134 Código expirado recusado no Samsung

- **Data:** 10/11/2026, 10h16, America/Sao_Paulo.
- **Etapa:** R0, bloco 4, ponto 6. Continua o [CP 133](#cp-20261110-133-saida-do-perfil-e-codigo-enviado-no-samsung).
- **Evidência física por relato:** o e-mail com o código chegou às 10h01. O usuário esperou até depois das 10h13 (instrução dada, a hora exata do toque não foi informada), digitou o código e tocou em Entrar. O app exibiu **"Código inválido ou expirado. Confira o código ou solicite outro."** **PASS por relato, com a mensagem literal informada**, de código fora da validade de 10 minutos. Não informado se a tela manteve os dados do aparelho e a lista de usuários. Confirma no Android físico a correção da mensagem feita no CP 081, antes validada só no emulador (CP 085).
- **Limites do resultado:** o teste prova a recusa de um código vencido, mas não distingue por conta própria vencimento de código já substituído, pois o app devolve a mesma mensagem nos dois casos (comportamento do contrato da API). Neste teste nenhum novo código foi pedido antes da digitação. Sem conferência no servidor. Nenhum checkbox marcado.
- **Evidência técnica:** sem queda nativa nova às 10h15.
- **Próximo passo:** pedir um novo código (reenvio), entrar com ele e conferir a preservação dos dados.

<a id="cp-20261110-135-reenvio-de-codigo-e-reentrada-no-samsung"></a>

## CP 20261110 135 Reenvio de código e reentrada no Samsung

- **Data:** 10/11/2026, 15h12, America/Sao_Paulo (o relato chegou horas depois do CP 134; a hora do envio não foi informada).
- **Etapa:** R0, bloco 4, ponto 6. Continua o [CP 134](#cp-20261110-134-codigo-expirado-recusado-no-samsung).
- **Evidência física por relato:** o usuário pediu um novo código pela opção "Alterar e-mail ou pedir novo código", digitou o código novo no aparelho e entrou. Relato: "Funcionou perfeitamente, sem erros ou atrasos". **PASS por relato genérico**: sem hora de envio, sem mensagem de tela e sem os números pedidos.
- **Não informado:** (a) o app entrou direto sem pedir loja; (b) o turno fechado de hoje (esperado 147,00, contado 142,00, diferença −5,00), a fila 0/0 e os dois produtos continuavam presentes. Não foram inferidos. A preservação dos dados após o reenvio fica sem prova individual; o ponto 7 volta a conferir esses mesmos dados.
- **Limites:** o código não foi digitado no chat nem registrado. Sem conferência no servidor. Não foi testada a invalidação do código anterior (nenhum código anterior ainda válido na hora do reenvio). Nenhum checkbox marcado; sem alteração de código ou dados.
- **Próximo passo:** limite de envios por e-mail (4º envio na janela de 15 minutos deve ser recusado), depois restauração em nova instalação (ponto 7).

<a id="cp-20261110-136-limites-de-codigo-dispensados-no-samsung"></a>

## CP 20261110 136 Limites de código dispensados no Samsung

- **Data:** 10/11/2026, 15h15, America/Sao_Paulo.
- **Etapa:** R0, bloco 4, ponto 6. Continua o [CP 135](#cp-20261110-135-reenvio-de-codigo-e-reentrada-no-samsung).
- **Decisão do usuário:** os passos de limite de envios (4º envio na janela de 15 minutos), invalidação do código anterior e bloqueio por 5 erros foram dispensados, com o relato "não é necessário, toda essa jornada de códigos funciona perfeitamente". Relato geral, sem números, horas ou mensagens.
- **Resultado por item:** código expirado = **PASS por relato com mensagem literal** (CP 134). Reenvio = **PASS por relato genérico** (CP 135). Limite de envios, código substituído e bloqueio por 5 erros = **não executados no aparelho** (dispensados pelo usuário; o relato geral não os prova). Recuperação por código (substituição de aparelho em `limite_aparelhos`) = **não executada, não aplicável agora**: com a cobrança desativada o plano é pro, com 10 aparelhos, e o limite não é atingido sem 10 aparelhos.
- **Limites:** o comportamento desses limites segue provado só por testes automatizados e pelo emulador (CPs anteriores), não no Android físico. Nenhum checkbox marcado. Sem alteração de código.
- **Próximo passo:** ponto 7, restauração da conta em nova instalação autorizada, com os valores de referência anotados antes de limpar os dados.

<a id="cp-20261110-137-restauracao-apos-limpeza-de-dados-no-samsung"></a>

## CP 20261110 137 Restauração após limpeza de dados no Samsung

- **Data:** 10/11/2026, 15h35, America/Sao_Paulo (relógio do aparelho: 12h31 a 12h33).
- **Etapa:** R0, bloco 4, ponto 7. Continua o [CP 136](#cp-20261110-136-limites-de-codigo-dispensados-no-samsung).
- **O que foi feito:** com autorização do usuário ("Opção B"), `adb shell pm clear` no pacote de homologação 0.1.11 (versionCode 12) às 15h26, com o app reaberto em seguida. O usuário fez o login normal por e-mail e código, digitado só no aparelho. **Não foi uma reinstalação do APK**: o pacote e o APK permaneceram; só os dados do app foram apagados (inclui o identificador do aparelho e a sessão).
- **Evidência por captura de tela feita via ADB** (`screencap`, sem acessar armazenamento privado), com navegação por `input tap` e `swipe` nas abas, sem tocar em botões de ação, e **conferida contra valores já registrados nos CPs anteriores, não contra números de antes da limpeza (não informados)**:
  - **Início:** "Online"; Vendido hoje R$ 40,00 em **4 vendas** (Dinheiro 15,00, Pix 15,00, Cartão 10,00); sem caixa aberto ("Abrir caixa"). Últimas vendas #000004 Dinheiro 09:24, #000003 Dinheiro 08:57 e #000002 Cartão 08:48, todas R$ 10,00 e Pago.
  - **Produtos:** 2 produtos, "Creme de leite teste" (código de barras, estoque 5, R$ 1,00) e "Teste Samsung 10/11" (sem código, estoque 16, R$ 10,00).
  - **Caixas da loja** ("Valores confirmados no servidor"): turno **encerrado** com Esperado R$ 147,00, Contado R$ 142,00 e Diferença −R$ 5,00, iguais aos do [CP 131](#cp-20261110-131-fechamento-com-diferenca-conferido-na-tela-do-servidor); **Entrada** R$ 50,00, **2 Sangrias** de R$ 8,00 e **Retirada** R$ 2,00; Recolhido R$ 122,00 e Troco preservado R$ 20,00. Aritmética conferida: 100 de abertura + 15 em dinheiro + 50 − 16 − 2 = 147.
  - **Ajustes:** conta ativa, plano Pro com acesso liberado, Pix, Cartão e Dinheiro ativos.
- **Evidência técnica:** o app seguiu em execução, sem queda nativa nova; o buffer de crash só tem a queda das 08h30 de antes.
- **Resultado:** **PASS por captura de tela e ADB** para a restauração dos dados confirmados após limpeza de dados: produtos, 4 vendas pagas, caixa fechado com diferença, movimentos e totais voltaram do servidor.
- **Limites:** (a) não houve desinstalação nem instalação do APK; (b) não foram informados os números de antes da limpeza, então o estoque e os totais foram conferidos só por consistência interna; (c) não se viu a tela de Sincronização (fila 0/0) após o login nem se o app pediu escolha de loja; (d) sem conferência independente pela API ou pelo servidor (a tela diz que os valores do caixa são confirmados no servidor); (e) pendências exclusivas do aparelho antigo não foram testadas (não havia nenhuma); (f) as vendas #000002 a #000004 foram vistas, a #000001 não apareceu na captura; (g) a captura de Ajustes mostrou dado pessoal, não gravado aqui. Nenhum checkbox marcado.
- **Próximo passo:** decisão do usuário entre fechar o bloco 4 com estes limites, repetir com desinstalação e instalação do APK, e gerar a 0.1.12 para o crash do primeiro produto (CP 115 e CP 117).

<a id="cp-20261110-138-bloco-4-encerrado-no-samsung"></a>

## CP 20261110 138 Bloco 4 encerrado no Samsung

- **Data:** 10/11/2026, 15h37, America/Sao_Paulo.
- **Etapa:** R0, bloco 4 (ciclo completo de um operador no Samsung, APK 0.1.11, versionCode 12, API de homologação). Encerrado por decisão do usuário ("Fechar assim"), com os limites abaixo. Continua o [CP 137](#cp-20261110-137-restauracao-apos-limpeza-de-dados-no-samsung).
- **Resultado por ponto** (evidência: R = relato do usuário, C = captura de tela, A = ADB, H = histórico de diagnóstico exportado pelo app):
  1. Pix manual, cartão manual e pagamento dividido: **aprovado** (R; Pix também por C, CP 120; totais por forma de pagamento confirmados por C no CP 137). CPs 118 a 122.
  2. Entrada, sangria e retirada: **aprovado** (R; movimentos e valores confirmados por C no CP 137). Duas sangrias de R$ 8,00 foram intencionais; o erro no primeiro toque da primeira sangria não gravou nada (H, CP 129). CPs 123 a 125.
  3. Modo avião, venda offline, reinício e reconexão: **aprovado por relato**, com **prova parcial de não duplicação** (um único envio conferido pelo histórico, CPs 126 a 129). Os totais finais por C no CP 137 (4 vendas, R$ 40,00) são consistentes com ausência de duplicação.
  4. Fechamento com diferença e conferência no servidor: **aprovado** (C, tela "Caixas da loja", esperado 147,00, contado 142,00, diferença −5,00; CPs 130, 131 e 137).
  5. Leitura de código de barras com a câmera: **aprovado por relato** (CP 132). Não confirmados F01 completo (câmera negada e concedida, lanterna, digitação manual) nem os detalhes do leitor.
  6. Login: **código expirado aprovado** por relato com a mensagem literal (CP 134); **reenvio aprovado por relato genérico** (CP 135); **limite de envios, código substituído e bloqueio por 5 erros não executados**, dispensados pelo usuário; **recuperação por código não executada, não aplicável** com o plano Pro (CP 136).
  7. Restauração da conta: **aprovada por C e A após limpeza de dados** do app, **sem reinstalação do APK** e sem conferência independente por API (CP 137).
- **Defeitos e dúvidas abertos:** (a) **queda nativa ao salvar o primeiro produto** (CP 115, hipóteses no CP 117), não corrigida; (b) dois avisos de falha sem texto no histórico às 09h17 e 09h23 (CP 129), sem causa; (c) sensação de travamento na tela "Entre novamente" (CP 133), causa não estabelecida; (d) lista de usabilidade acumulada nos CPs 112, 118, 119, 123, 130, 131, 132 e 133.
- **Roadmap:** parágrafo de avanço parcial de R0 atualizado. **Nenhum item físico de R0 foi marcado `[x]`**: faltam a reinstalação do APK, a conferência independente pela API, o limite de envios no aparelho e a correção do defeito (a).
- **Limites gerais:** a maior parte da evidência é relato do usuário; a conferência pela API de homologação não foi possível, pois o agente não tem a sessão do usuário nem deve receber o código de acesso; nenhum commit ou push foi feito; produção intocada; backups locais preservados; dados pessoais e códigos de acesso não foram gravados.
- **Próximo passo:** decidir se gera a 0.1.12 com a correção do crash do primeiro produto (CP 117) e repete o ciclo físico com desinstalação e instalação do APK; priorizar a lista de usabilidade.

<a id="cp-20261110-139-0112-gerada-com-correcao-defensiva-do-crash"></a>

## CP 20261110 139 0.1.12 gerada com correção defensiva do crash

- **Data:** 10/11/2026, 15h51, America/Sao_Paulo.
- **Etapa:** R0/R5, depois do bloco 4. Segue o [CP 138](#cp-20261110-138-bloco-4-encerrado-no-samsung); trata o defeito aberto do [CP 115](#cp-20261110-115-crash-nativo-ao-salvar-o-primeiro-produto-no-samsung) e as hipóteses do [CP 117](#cp-20261110-117-hipoteses-para-o-crash-do-primeiro-produto). Autorizado pelo usuário ("Sim, gerar 0.1.12").
- **Construído (não commitado, branch `codex/pdv-homologacao-real`):** `apps/mobile/app.json` 0.1.11/12 para **0.1.12/13**; `removeClippedSubviews={false}` nas FlatList de `ListaVendas.tsx` e `TelaBusca.tsx` (`ListaProdutos` já tinha); `useVoltar.ts` passou a separar o `replace` do `back()` em quadros diferentes com `requestAnimationFrame`, **mantendo o destino do botão voltar**. Não aplicados por mudarem o destino do voltar: `return` após o `replace` e `initialRouteName` (CP 117), nem alteração em `FormularioProduto.tsx`.
- **Validação local:** `npm run typecheck -w @pdv/mobile` aprovado; `npm run test -w @pdv/mobile -- --maxWorkers=1` aprovado, 73 arquivos e 600 testes. Não há script de lint no projeto. Não há teste novo: nenhum teste cobre `useVoltar` ou essas listas, e o crash não foi reproduzido.
- **APK:** `./scripts/build-android.ps1 -Perfil homologacao`, Gradle BUILD SUCCESSFUL em 8m28s, ARM64 e ARM32, 1892 fontes, API de homologação consultada antes do build. `builds/pdv-homologacao-0.1.12.apk`, 4,29 MB de bundle, **SHA256 `0c9a9377ca7826f97ffcb1ac8917f17d48cd58bd77fb78d4c0db9060b49d1372`**. Assinatura de teste local, a mesma da 0.1.11 (certificado SHA-256 `fac61745…3b9c`), então `adb install -r` atualiza sem limpar dados. Manifesto: `androidFisico` e `aceiteHumano` pendentes. `builds/` é ignorado pelo git.
- **Limites:** a causa do crash **não foi comprovada nem reproduzida**; a correção é defensiva e pode não resolver, pois as duas listas não estão no caminho do cadastro e o ajuste de `useVoltar` é hipótese. Sem teste em Android físico nem no emulador, sem CI desta versão, sem conferência do hash no aparelho. Nenhum checkbox marcado.
- **Próximo passo:** instalar a 0.1.12 no Samsung por atualização (`adb install -r`, com autorização do usuário), conferir o SHA256 instalado e repetir o cadastro do primeiro produto em conta nova (catálogo vazio), lendo o buffer de crash. Depois decidir sobre o CI e sobre repetir os cenários do bloco 4.

<a id="cp-20261110-140-bloco-5-iniciado-apk-0112-conferido-e-f03-nao-aplicavel"></a>

## CP 20261110 140 Bloco 5 iniciado, APK 0.1.12 conferido e F03 não aplicável

- **Data:** 10/11/2026, 12h55, America/Sao_Paulo (máquina em UTC−3, 15h55 UTC).
- **Etapa:** R5, bloco 5 (APK e auditoria no aparelho). Continua o [CP 139](#cp-20261110-139-0112-gerada-com-correcao-defensiva-do-crash).
- **Decisões do usuário nesta sessão:** os testes físicos valem para a **0.1.12**; **ninguém usa a 0.1.4**.
- **F03: NÃO APLICÁVEL**, por declaração do usuário de que ninguém usa a 0.1.4. Não houve teste de migração. No Samsung, o pacote demo `br.com.pdv.mobile` está na versão 0.1.2 (versionCode 3) e foi preservado.
- **APK conferido (validado localmente):** `builds/pdv-homologacao-0.1.12.apk`, 64.628.700 bytes, pacote `br.com.pdv.mobile.homologacao`, 0.1.12/13. **SHA256 recalculado `0c9a9377ca7826f97ffcb1ac8917f17d48cd58bd77fb78d4c0db9060b49d1372`**, igual ao `.sha256` e ao manifesto. Certificado SHA-256 `fac61745…3b9c`, igual ao da 0.1.11. Manifesto do APK sem armazenamento amplo, biometria nem `RECORD_AUDIO`. Inventário de 300 fontes recalculado contra o checkout: **zero divergências**. Essa conferência é anterior à instalação; o hash no aparelho ainda precisa ser lido depois dela.
- **Estado inicial do aparelho (ADB, 12h47):** SM-S938B, Android 17, homologação 0.1.11/12, `base.apk` com SHA256 `2df561ee…e0c3`, igual ao `builds/pdv-homologacao-0.1.11.apk`. Câmera não concedida. O ADB perdeu o aparelho às 12h53, e a leitura de buffer de crash e do modo avião ficou sem resultado.
- **Ordem definida:** F02 (atualizar 0.1.11 para 0.1.12) vem **antes** de F01, porque a instalação limpa apaga os dados locais que F02 precisa preservar. O texto de F02 cita 0.1.5/0.1.6 para 0.1.7, versões históricas; aqui o par é 0.1.11 para 0.1.12, a versão anterior efetivamente instalada.
- **Correção de registro:** os horários dos CPs 137 e 139 estão em UTC, embora rotulados como America/Sao_Paulo. O APK foi concluído às 12h51 locais, e não às 15h51. A sequência entre os CPs não muda.
- **Limites:** 0.1.12 sem commit e sem CI (CP 139), o que fica como limite de rastreabilidade das evidências deste bloco. F01, F02, F18 e as verificações físicas da auditoria continuam pendentes. Nenhum checkbox marcado, sem alteração de código.
- **Próximo passo:** reconectar o Samsung e registrar o estado na 0.1.11 antes de atualizar, com dados sincronizados e uma venda pendente.

<a id="cp-20261115-141-prompts-revisados-para-conducao-pelo-agente-em-qualquer-android"></a>

## CP 20261115 141 Prompts revisados para condução pelo agente em qualquer Android

- **Data:** 15/11/2026, 22h04, America/Sao_Paulo.
- **Etapa:** R0/R5, preparação da retomada do bloco 5. Continua o [CP 140](#cp-20261110-140-bloco-5-iniciado-apk-0112-conferido-e-f03-nao-aplicavel). Pedido do usuário: tirar dele os testes que o agente pode executar e não depender de um modelo de aparelho.
- **Construído (não commitado, branch `codex/pdv-homologacao-real`):**
  - [prompts-sessoes-entrega.md](prompts-sessoes-entrega.md) reescrito: situação dos blocos 1–5, numeração mantida, novo tipo "Agente + aparelho", coluna com o que fica com o usuário, regras do aparelho (11–16: qualquer Android, agente conduz por ADB, só o pacote de homologação, configuração restaurada, emulador como substituto só com aprovação, retomada após queda do ADB). Regra 5 passou a aceitar o código digitado pelo usuário no prompt dos scripts `homologar-*.mts`, nunca na conversa. Bloco 5 retomado com commit e CI da 0.1.12, F02 antes de F01 e reteste do crash do primeiro produto (CP 115).
  - `scripts/pdv-android-ui.py`: driver de UI para qualquer Android, com `--dispositivo`, `--fisico` (opt-in para aparelho real), `--listar`, guarda de primeiro plano genérica no lugar da checagem de launcher, ações `back`, `airplane`, `tap_sistema` e `assert_ausente`, artefatos `builds/pdv-ui-*` e serial gravado só como hash no log.
  - `scripts/pdv-emulador-ui.py` virou shim legado que chama o novo driver no `emulator-5586`, sem `--fisico`.
- **Complemento no mesmo dia, a pedido do usuário:** modelo recomendado por bloco na tabela e no início de cada bloco. Opus 5.5 orquestra os blocos 6, 8, 9, 13–15 e 18–23. Sonnet 5.5 fica com os blocos 5, 7, 10–12, 16 e 17 e com o opcional de backup, e Haiku 5.5 com o opcional de contato. Fallback para Sonnet só nos blocos 6, 8, 13, 15 e 23.
- **Validação local:** `py_compile` dos dois scripts aprovado; `--help` aprovado; `--listar` sem aparelho conectado imprime mensagem clara. **Nenhuma ação de UI foi executada**, nem em emulador nem em aparelho físico. Limites conhecidos: o formato de `dumpsys window` e o suporte a `cmd connectivity airplane-mode` (Android 11+) variam por fabricante; `money` depende dos rótulos em português.
- **Aparelho:** `adb devices` vazio às 22h04; a conexão do aparelho ainda não foi feita.
- **Roadmap:** sem alteração; nenhum checkbox marcado. Sem commit, push, deploy ou mudança em produção.
- **Próximo passo:** conectar um Android com depuração USB ou Wi-Fi autorizada e abrir uma sessão nova com o prompt do bloco 5 (retomada).

<a id="cp-20261115-142-0112-rastreavel-ci-aprovado-e-f02-aprovado-no-samsung-por-adb"></a>

## CP 20261115 142 0.1.12 rastreável, CI aprovado e F02 aprovado no Samsung por ADB

- **Data:** 15/11/2026, 22h25, America/Sao_Paulo. **Etapa:** R5, bloco 5 (retomada). Continua o [CP 140](#cp-20261110-140-bloco-5-iniciado-apk-0112-conferido-e-f03-nao-aplicavel) e o [CP 141](#cp-20261115-141-prompts-revisados-para-conducao-pelo-agente-em-qualquer-android).
- **Rastreabilidade (construído e validado externamente):** commits enviados na branch `codex/pdv-homologacao-real`: `fadad7e` (0.1.12/13: `app.json`, `ListaVendas`, `TelaBusca`, `useVoltar`), `867ecec` (driver `scripts/pdv-android-ui.py`) e `c520224` (docs). CI [43784808846](https://github.com/romulosutil/prisma-pdv-app/actions/runs/43784808846), `workflow_dispatch` em `c520224`: `success` (tipos, ferramentas, shared, API/PostgreSQL 17, mobile, imagem e isolamento; deploy pulado). O inventário de 300 fontes do CP 140 foi conferido contra o checkout antes do commit e os fontes de runtime não mudaram depois dele; o bundle do APK corresponde aos fontes commitados. Sem PR, deploy ou alteração de produção.
- **Aparelho (regra 11):** Samsung SM-S938B, Android 17 (SDK 37), serial não registrado. O ADB perdeu o aparelho uma vez e foi retomado do último passo confirmado.
- **Estado inicial:** `br.com.pdv.mobile.homologacao` 0.1.11/12, `base.apk` instalado com SHA256 `2df561ee…e0c3`, igual ao APK 0.1.11 do CP 106. Valores originais anotados: modo avião 0, `font_scale` 1.0, animações 1.0/1.0/1.0, tela 1440x3120, densidade 600, Wi-Fi ligado, dados móveis ligados.
- **F02, atualização 0.1.11 → 0.1.12 sem perda: PASS (Android físico conduzido pelo agente via ADB).** Antes: abri o caixa (troco R$ 100), fiz uma venda sincronizada (#000005, R$ 10), uma segunda que sincronizou na hora (#000006) e uma terceira realmente pendente (#000007). Esperado pelo app: 7 vendas locais, 1 aguardando confirmação, 0 preservadas, dinheiro vendido R$ 30. `adb install -r builds/pdv-homologacao-0.1.12.apk`: `Success`. Depois: `versionName=0.1.12 versionCode=13`, `firstInstallTime` de 03/11 preservado, `base.apk` instalado com SHA256 `0c9a9377…1372`, igual ao APK, ao manifesto e ao CP 140. Dados preservados: caixa aberto às 22:14 com troco R$ 100, as 3 vendas (#000005 a #000007), 7 vendas locais e a pendência. Reconexão: **um único envio**; fila 1 → 0, 3 vendas e R$ 30 no histórico, sem duplicata. Pacote e certificado iguais (a instalação por cima só é aceita com a mesma assinatura).
- **Achado de método, não de produto:** o modo avião do Samsung (`cmd connectivity airplane-mode`) **mantém o Wi-Fi conectado**; a primeira venda "offline" sincronizou. Para o teste valer foi preciso `svc wifi disable` e `svc data disable`. O driver deve tratar isso (pendência para o `airplane`). O toque do driver passou a usar coordenadas e `layout` ganhou retorno com `--no-idle` (telas com câmera nunca ficam ociosas); alterações locais no driver, ainda não commitadas.
- **Estado do aparelho agora:** rede restaurada (modo avião 0, Wi-Fi e dados ligados; `wifi_on` aparece como 1 e não 2, sem efeito funcional), caixa **aberto**, sem pendências. Câmera concedida ao app. Buffer `logcat -b crash` sem ocorrência do pacote durante o F02.
- **Limites:** não validei o servidor por HTTP, só pela tela do app. F02 original citava 0.1.5/0.1.6 → 0.1.7; aqui o par é 0.1.11 → 0.1.12. IDs de parcela não foram exercitados. Nenhum checkbox de roadmap marcado.
- **Próximo passo:** F01 (instalação limpa), que **apaga os dados locais do app de homologação** e exige confirmação do usuário. Antes, fechar o caixa de teste ou aceitar que ele fique aberto no servidor.

<a id="cp-20261115-143-f01-parcial-e-crash-do-primeiro-produto-nao-reproduzido-na-0112"></a>

## CP 20261115 143 F01 parcial e crash do primeiro produto não reproduzido na 0.1.12

- **Data:** 15/11/2026, 23h02, America/Sao_Paulo. **Etapa:** R5, bloco 5. Continua o [CP 142](#cp-20261115-142-0112-rastreavel-ci-aprovado-e-f02-aprovado-no-samsung-por-adb). Aparelho: Samsung SM-S938B, Android 17, por ADB. Evidência: **Android físico conduzido pelo agente**, salvo o que está marcado como pendente de passo humano.
- **Instalação limpa (F01):** com confirmação do usuário, fechei o caixa de teste (contado R$ 130 = esperado, fila 0) e desinstalei só `br.com.pdv.mobile.homologacao`; o demo `br.com.pdv.mobile` foi preservado. Instalei `builds/pdv-homologacao-0.1.12.apk`: `versionName=0.1.12`, `firstInstallTime` novo, `base.apk` instalado com SHA256 `0c9a9377…1372`, igual ao APK. Manifesto instalado: `CAMERA` pedida; **sem `RECORD_AUDIO`** (só `MODIFY_AUDIO_SETTINGS`, que não grava áudio).
- **Conta de teste:** autorizado pelo usuário, usei e-mail descartável (mail.tm) e CPF sintético válido. Cadastro novo completo: e-mail, código lido da caixa temporária e digitado pelo agente (não registrado), loja "Loja Teste Homologacao", meios de recebimento e permissão de câmera. Nada pessoal do usuário foi usado.
- **Câmera negada:** no passo 6 do onboarding, "Não permitir" no diálogo do sistema; `dumpsys package` confirma `CAMERA granted=false`. O app seguiu para o início sem erro. Em Vender, o painel diz "Permita o uso da câmera para ler os códigos" com "Permitir câmera" e "Digitar código". **Digitação manual PASS:** o EAN `7891234567895` adicionou "Produto Primeiro" (R$ 5,00) ao carrinho com a câmera negada. Observação: o selo diz "Leitor ativo" mesmo sem permissão (texto enganoso, não bloqueia o uso).
- **Câmera concedida:** concedida pelo fluxo "Permitir câmera"; `CAMERA granted=true` (usuário 0) e `dumpsys media.camera` mostra o app com a câmera 0 aberta. O leitor entrou em "pausa para poupar bateria" e voltou a "Leitor ativo" ao tocar.
- **Crash do primeiro produto (CP 115): NÃO REPRODUZIDO na 0.1.12.** Conta nova, catálogo vazio ("0 produtos", "Seu catálogo está vazio"). `adb logcat -b crash` zerado antes: 0 linhas. Preenchi nome, EAN, R$ 5,00 e estoque 10 e salvei: o app voltou à lista com "Produto Primeiro, 7891234567895 · Estoque 10 un" e o buffer de crash continuou com **0 linhas**, sem novo registro de saída do processo e com o mesmo PID. Uma única tentativa, na transição lista vazia → com linha. **Isso não prova a correção:** a 0.1.11 também só caiu na primeira tentativa de um caso, e a causa nunca foi reproduzida. Resultado honesto: sem recorrência em uma tentativa; o CP 115 permanece "não confirmado como resolvido" até repetições (inclusive o fluxo pela câmera/voltar).
- **Pendente (passos humanos de F01):** ler um código de barras real com a câmera, conferir se a lanterna acende e confirmar que não há bip duplicado. O agente não consegue ouvir nem ver a lanterna.
- **Estado do aparelho:** caixa de teste **aberto** (troco R$ 50) na conta nova; câmera concedida; rede normal. Valores de fonte/animação/tela ainda originais.
- **Próximo passo:** passos humanos do F01; depois F18, exportação e a matriz de correções.

<a id="cp-20261115-144-f01-lido-e-f18-percorrido-com-achados-de-layout-e-de-mudanca-de-tela"></a>

## CP 20261115 144 F01 lido pelo usuário e F18 percorrido com achados de layout e de mudança de tela

- **Data:** 15/11/2026, 23h27, America/Sao_Paulo. **Etapa:** R5, bloco 5. Continua o [CP 143](#cp-20261115-143-f01-parcial-e-crash-do-primeiro-produto-nao-reproduzido-na-0112). Samsung SM-S938B, Android 17, 0.1.12 (hash instalado conferido nos CPs 142 e 143). Evidência: **Android físico conduzido pelo agente (ADB)**, exceto onde marcado "relato".
- **F01, leitura real (relato do usuário + tela):** o usuário leu um código de barras real com a câmera concedida. O app exibiu "Produto não encontrado — o código 7896093301871 não está no seu catálogo" (leitura funcionando com R8; ausência no catálogo é outro assunto) e o usuário relatou que a **lanterna acendeu**; a tela mostrou "Lanterna ligada / Desligar lanterna". **Pendente de relato:** bip único (não registrei resposta do usuário sobre o bip). `logcat -b crash` sem o pacote durante a leitura. Resultado: leitura e lanterna **PASS por relato do usuário e tela**; bip **sem resultado**; câmera negada/digitação e manifesto sem áudio já em PASS (CP 143).
- **F18, configuração aplicada e restaurada:** originais anotados: `font_scale` 1.0, animações 1.0/1.0/1.0, tela 1440x3120, densidade 600. Aplicado `font_scale` 2.0, animações 0, `wm size 720x1280` e `wm density 320` (equivale a 360 dp de largura). **Restaurado** com `settings put` e `wm size/density reset`; conferido 1.0, 1.0/1.0/1.0, 1440x3120, 600.
- **Percurso nessas condições (capturas `builds/pdv-ui-f18-*.png`, auditoria de árvore de acessibilidade por tela):** início, abrir caixa (R$ 100), venda (EAN digitado, R$ 5), cobrança em dinheiro, fechamento (contado R$ 105 = esperado) e Ajustes → Suporte e privacidade. **Todos os elementos clicáveis tinham rótulo (0 sem rótulo em todas as telas) e nenhum ficou fora da largura da tela.** Abrir caixa, vender e fechar o caixa foram **possíveis**, com rolagem. Navegação por teclado: TAB percorreu na tela de suporte as abas "Suporte" → "Exclusão" → campo de texto, com anel de foco visível e rolagem acompanhando; a verificação de ENTER foi só visual (sem ação destrutiva).
- **Defeitos de layout achados (fonte 2.0 + 360 dp), todos reproduzíveis na captura:** (1) em **Cobrança em dinheiro**, o teclado numérico fica **por cima** do valor, dos atalhos "Valor exato/R$ 20/R$ 50" e da mensagem "Faltam…"; "Valor exato" ficou inalcançável e o toque caiu numa tecla; o pagamento só se completou digitando o valor pelo teclado. (2) Em **Fechar caixa**, o botão fixo ocupa a área e deixa visível cerca de uma linha de conteúdo; o teclado só é alcançável com rolagem fina, e a tecla zero ficou atrás do botão em alguns pontos. (3) Barra inferior: "Início" e "Produtos" se encostam e **"Ajustes" fica cortado na borda direita**. (4) Rótulos longos quebram dentro da palavra ("Dinh/eiro", "Espera/do na gaveta"). (5) Os três botões "Entrada/Sangria/Retirada" aparecem **cortados** ("ada/gria/ada") em Caixa. (6) Em Vender, a ilustração de leitor em pausa fica por cima do campo de busca. Nenhum impede a venda ou o fechamento com rolagem, mas (1) e (2) degradam a operação. **F18 não é PASS integral:** há defeitos de layout, e o TalkBack ainda não foi testado.
- **Achado fora do roteiro, mudança de tela com o app aberto:** nas **duas** vezes que mudei densidade/tamanho da tela com o app em primeiro plano (aplicar e restaurar), o app abriu "Não foi possível abrir seus dados — o acesso foi interrompido para proteger seus registros", sem queda de processo. "Tentar novamente" restaurou a tela e os dados (1 venda, R$ 5) sem perda. Uma partida a frio nas mesmas condições abriu normalmente. Causa não investigada; candidato a defeito de mudança de configuração, a tratar à parte. O botão "Tentar novamente" ficou cortado na base em 360 dp/fonte 2.0.
- **Correção de leitura do buffer de crash:** `logcat -b crash` acumulou 295 linhas às 23h24, **todas de `uiautomator dump`** (conflito com o serviço de acessibilidade do driver, `UiAutomationService already registered`), não do app. O app não aparece no buffer em nenhum momento desta sessão. Anotar para não confundir: não usar `uiautomator dump` junto com o `android layout`.
- **Motivo do roteiro de e-mail:** a primeira tentativa de modo avião manteve o Wi-Fi ligado (CP 142). O driver ganhou toque por coordenada e retorno `--no-idle`, ainda sem commit.
- **Estado do aparelho:** tela, fonte e animações restauradas; Wi-Fi/dados normais; caixa de teste **fechado**; conta de teste descartável ativa; câmera concedida.
- **Pendências:** TalkBack (passo humano) em abertura e venda, bip único, exportação/compartilhamento, matriz de correções por aparelho e a decisão sobre os defeitos de layout. Nenhum checkbox de roadmap marcado.

<a id="cp-20261115-145-bloco-5-encerrado-com-exportacao-matriz-de-correcoes-e-acessibilidade-no-backlog"></a>

## CP 20261115 145 Bloco 5 encerrado: exportação, matriz de correções e acessibilidade no backlog

- **Data:** 15/11/2026, 23h40, America/Sao_Paulo. **Etapa:** R5, fim do bloco 5. Continua o [CP 144](#cp-20261115-144-f01-lido-e-f18-percorrido-com-achados-de-layout-e-de-mudanca-de-tela). Samsung SM-S938B, Android 17, 0.1.12 (hash instalado `0c9a9377…1372`).
- **Decisão do usuário (15/11/2026):** **acessibilidade (TalkBack, fonte máxima, telas pequenas) fica no backlog**; o foco agora é validar o core para testar. O TalkBack **não foi testado**. F18 **não é aprovado nem reprovado**: fica adiado, com os defeitos de layout do CP 144 registrados como backlog. Não é bloqueio do MVP, mas a evidência não deve ser apagada.
- **Exportação e compartilhamento (CSV de vendas), Android físico por ADB:** "Exportar CSV" abriu o seletor do Android; **cancelar** voltou ao PDV sem erro e sem anunciar envio; **compartilhar de novo** para um destino local (ZArchiver, que gerou um `.zip` com o CSV na memória interna). O arquivo foi baixado e conferido: **1 linha**, `#000001;15/11/2026;23:14;Paga;Dinheiro;Produto Primeiro;1;5,00;5,00`, igual à tela (1 venda, R$ 5,00). **Sem credenciais, e-mail ou token** (busca por token, senha e e-mail negativa). O arquivo permaneceu legível depois do seletor. Apaguei o `.zip` que criei. **Erros de condução, sem envio externo:** o seletor lista contatos e apps pessoais, e não toquei neles; um toque meu caiu no Jira ("Anexar arquivos compartilhados?") e **cancelei** no diálogo, sem upload; forcei o encerramento do ZArchiver ao final. **Limites:** não exportei o JSON de diagnóstico; o **cache temporário do app não é inspecionável** (app não depurável), então a expiração de 1 h e a limpeza local **não foram verificadas**; a indisponibilidade de destino não foi testada.
- **Matriz de correções da auditoria (0.1.9, [matriz](correcoes-auditoria-0.1.9.md)) que dependem de aparelho:**
  - **A01** digitação sem câmera no sheet rolável: **PASS** (câmera negada, EAN digitado, produto adicionado; ADB).
  - **A02** busca no cabeçalho da lista: **PASS** na 0.1.12 (digitar "Prod", resultado "Adicionar Produto Primeiro" tocado, item incluído; ADB).
  - **C01** desmontagem da câmera: **PASS** (`dumpsys media.camera`: cliente ativo 1 com o leitor ativo, **0** com o app em segundo plano e **1** ao voltar; ADB). Lanterna ligada na leitura real, por relato.
  - **S01** R8 e scanner: **PASS** (código real lido com o release R8; relato do usuário e tela).
  - **S02** armazenamento amplo e biometria: **PASS** (manifesto instalado sem armazenamento amplo, biometria nem áudio; `dumpsys package`).
  - **S04** cadastro com prova de e-mail: **PASS** (OTP real enviado a e-mail descartável e exigido antes da loja; cadastro novo completo).
  - **H03** mensagem de e-mail já cadastrado: **PASS parcial** (a tela exibiu "Este e-mail já tem acesso. Entre com seu código pessoal."; a recusa de CPF repetido **não** foi testada).
  - **A03** teclado, fonte e TalkBack: **backlog** (fonte e teclado exercitados no CP 144, TalkBack não testado, defeitos de layout registrados).
  - **C03 e S05** retenção de exportações: **parcial** (arquivo legível após o seletor; expiração e limpeza **não verificadas**).
  - **Não repetidos neste bloco:** H01, H02, C02 (paginação), N01, N02, N03 (kg), N04 e S03. Continuam só com a evidência local e de CI da matriz, sem prova física nesta rodada.
- **Resumo de F01, F02, F17, F18 e CP 115:** F01 **PASS**, exceto o bip duplicado, que **não teve resposta** (câmera negada, digitação, concessão, leitura real, lanterna por relato, manifesto sem áudio). F02 **PASS** ([CP 142](#cp-20261115-142-0112-rastreavel-ci-aprovado-e-f02-aprovado-no-samsung-por-adb)). F17 **parcial** (CSV; sem JSON, sem expiração ou limpeza). F18 **adiado** por decisão. CP 115 **não reproduzido** em 1 tentativa na 0.1.12 ([CP 143](#cp-20261115-143-f01-parcial-e-crash-do-primeiro-produto-nao-reproduzido-na-0112)).
- **Estado final do aparelho:** fonte 1.0, animações 1.0/1.0/1.0, tela 1440x3120 e densidade 600 **restauradas**; Wi-Fi e dados ligados, modo avião 0; a permissão de câmera concedida durante o teste **não foi revertida**; caixa de teste fechado; a conta descartável e o produto "Produto Primeiro" permanecem na homologação. Pacote demo `br.com.pdv.mobile` intacto. O app de homologação segue instalado na 0.1.12.
- **Rastreabilidade:** commits `fadad7e`, `867ecec`, `c520224` e CI [43784808846](https://github.com/romulosutil/prisma-pdv-app/actions/runs/43784808846) aprovado ([CP 142](#cp-20261115-142-0112-rastreavel-ci-aprovado-e-f02-aprovado-no-samsung-por-adb)). Os CPs 142–145, roteiro, roadmap e as mudanças do driver (toque por coordenada, `--no-idle`) entram em um commit somente de documentação e driver.
- **Backlog gerado:** (a) defeitos de layout em fonte 2.0 e 360 dp (cobrança em dinheiro, fechar caixa, barra inferior, botões Entrada/Sangria/Retirada, ilustração sobre a busca); (b) tela "Não foi possível abrir seus dados" ao mudar a densidade com o app aberto; (c) selo "Leitor ativo" sem permissão de câmera; (d) o `airplane` do driver deve também desligar Wi-Fi e dados no Samsung; (e) bip duplicado e expiração do cache de exportação sem prova; (f) TalkBack.
- **Próximo passo:** o bloco 6 (dono e dois operadores) exige dois aparelhos, ou um aparelho e o emulador. Antes, decidir se os defeitos (b) e (c) entram na próxima versão.

<a id="cp-20261116-146-0113-corrige-selo-da-camera-e-reabertura-dos-dados-verificada-no-samsung"></a>

## CP 20261116 146 0.1.13 corrige selo da câmera e reabertura dos dados, verificada no Samsung

- **Data:** 16/11/2026, 10h05, America/Sao_Paulo. **Etapa:** R5, correção dos defeitos (b) e (c) do [CP 145](#cp-20261115-145-bloco-5-encerrado-com-exportacao-matriz-de-correcoes-e-acessibilidade-no-backlog). Samsung SM-S938B, Android 17.
- **Construído (não commitado):** `apps/mobile/app.json` 0.1.13 (versionCode 14); `Scanner.tsx` (selo e painel dependem da permissão: sem câmera mostra "Câmera desligada. Digite o código para continuar.", cinza, e a lanterna ligada só aparece com câmera liberada); `app/_layout.tsx` (abertura dos dados memorizada por processo, `abrirDados()`, para que a recriação da Activity não repita `dados.iniciar()`; só uma falha libera nova tentativa); teste novo em `scannerCiclo.test.ts`.
- **Validado localmente:** typecheck e 601 testes do mobile aprovados. APK `builds/pdv-homologacao-0.1.13.apk`, SHA256 `0bd5620c…554b`; `base.apk` instalado com o mesmo hash, versão 0.1.13/14, dados preservados (`adb install -r`).
- **Verificado no Android físico (ADB, 0.1.13):** (c) com a câmera **negada** a Vender mostra "Câmera desligada" e o campo para digitar; com a câmera **concedida** mostra "Leitor ativo" e o cliente de câmera fica ativo (`dumpsys media.camera`). (b) com o app aberto, densidade 600→480→720→600: **sem** "Não foi possível abrir seus dados", sem crash no `logcat -b crash` do app. O app reabre no Início depois da mudança, o que é esperado na recriação da Activity.
- **Limites:** a causa de (b) é hipótese (a correção removeu a reexecução de `iniciar`, e o sintoma sumiu em 1 rodada de 3 mudanças); sem teste automatizado do remonte. Não testei mudança de tamanho de tela nem de fonte ao vivo. A permissão de câmera ficou concedida, como antes. "Ligar lanterna" ainda aparece com a câmera desligada (não corrigido, baixo risco).
- **Estado do aparelho:** densidade 600 e tamanho 1440x3120 restaurados (`wm reset`), fonte 1.0, tela sem forçar ligada; app encerrado. Nenhum dado de teste novo.
- **Pendências:** commit, push e CI da 0.1.13 aguardam autorização do usuário. Próximo: bloco 6 (dois aparelhos, ou aparelho e emulador).

### Atualização do CP 146 (16/11/2026): rastreabilidade da 0.1.13

- **Validado externamente:** commit `290286c` enviado à branch `codex/pdv-homologacao-real`. CI [43872916974](https://github.com/romulosutil/prisma-pdv-app/actions/runs/43872916974), `workflow_dispatch` nesse commit: `success` (tipos, testes shared/API com PostgreSQL/mobile, imagem e isolamento); o job de deploy foi **pulado**. Sem PR, deploy ou alteração de produção.
- **Pendência:** o APK 0.1.13 instalado foi gerado antes do commit a partir dos mesmos fontes; não foi gerado um novo build depois do CI.

<a id="cp-20261116-147-bloco-6-dono-e-dois-operadores-em-um-android-fisico-com-segundo-aparelho-por-http"></a>

## CP 20261116 147 Bloco 6: dono e dois operadores em um Android físico, com segundo aparelho por HTTP

- **Data:** 16/11/2026, 12h10, America/Sao_Paulo. **Etapa:** R5, bloco 6 (F04–F08, F13), com reflexos em R1, R2 e R3. Continua o [CP 146](#cp-20261116-146-0113-corrige-selo-da-camera-e-reabertura-dos-dados-verificada-no-samsung).
- **Aparelho e artefato:** Samsung SM-S938B, Android 17 (SDK 37), físico, com `br.com.pdv.mobile.homologacao` 0.1.13 (versionCode 14). O `base.apk` instalado tem SHA256 `0bd5620c…554b`, igual a `builds/pdv-homologacao-0.1.13.apk`. A API de homologação foi usada sem alterações; produção não foi tocada.
- **Segundo aparelho, limite da evidência:**
  - Com aprovação do usuário (regra 15), tentei o emulador `pdv-acesso-api35-curto` cinco vezes. Com WHPX, a CPU virtual travou ("hanging thread QEMU2 CPU0") ou o boot passou de 10 minutos, com e sem Vulkan, com 1 a 4 núcleos e com GPU por software. Sem aceleração, o x86_64 encerrou sozinho.
  - O usuário decidiu seguir com **Bruno como terceiro perfil no mesmo Samsung**. F13 e a troca de aparelho usaram um **2º aparelho simulado por HTTP** (um `aparelhoId` próprio, aberto pelo script).
  - Não há evidência com dois aparelhos reais neste CP.
- **Contas de teste, com autorização do usuário:**
  - O usuário não tinha acesso a e-mails e pediu e-mail e CPF temporários. Criei quatro caixas mail.tm descartáveis: dono, Ana, Bruno e empresa B.
  - Cada código de acesso foi lido da caixa temporária por um auxiliar fora do repositório e digitado direto no app ou no prompt do script, sem aparecer na conversa nem nos arquivos. Isso substitui a regra 5 ("o usuário digita"), por decisão do usuário.
  - A conta "Loja Bloco 6 A" foi criada por HTTP, com cadastro e prova de e-mail e CPF sintético válido.
  - Ana e Bruno foram convidados como **operadores** com a permissão adicional **"Fazer sangria no próprio caixa"**. Sem ela, o operador padrão não registra sangria nem retirada, exigidas por F05.
- **F04, PASS (Android físico conduzido pelo agente):**
  - O dono convidou Ana e Bruno pela tela Equipe da loja ("Convite criado por sete dias", "Convite pendente").
  - Cada pessoa entrou com o próprio OTP por "Entrar com outro usuário ou loja" → "Aceitar convite e entrar".
  - **Usuários neste aparelho** chegou a 4 perfis: a conta antiga do CP 143, o dono, Ana e Bruno. Cada perfil mostrava "0 aguardando envio · 0 para revisão".
  - **Alternância:** "Retomar <nome>" funcionou entre os três perfis da loja. Durante uma sincronização, a troca foi barrada com "Aguarde a confirmação em andamento antes de alternar o usuário."
  - **Suspensão:** o dono usou "Suspender Ana" ("Acesso interrompido. O histórico continua preservado."). "Retomar Ana" foi recusado com "Sua sessão não é mais válida. Entre de novo.", e o dono continuou em uso.
  - Depois que o dono usou "Retomar Ana" na equipe, o perfil exigiu "Este perfil precisa de um novo código pessoal". Com o código novo, Ana entrou direto.
  - **Reinício** (force-stop e launch): reabriu o perfil ativo (Ana).
  - **Logout:** "Sair deste perfil" (Bruno) levou a "Entre novamente". Após o reinício, o app continuou em "Entre novamente" e os outros três perfis seguiram pausados e guardados.
  - A pausa é automática na alternância; não há botão próprio.
- **F05, PASS (Android físico por ADB + API):**
  - **Ana:** abertura de R$ 100 às 10:53, venda #000001 de R$ 200 em dinheiro, entrada de R$ 50, sangria de R$ 80 e retirada de R$ 20. O esperado na gaveta foi 300 → 350 → 270 → **250**.
  - **Bruno:** abertura de R$ 60 e venda #000001 de R$ 40 (numeração local por perfil), esperado **R$ 100**.
  - Antes de abrir, o Bruno via "0 reais em 0 vendas", "0 produtos · 0 vendas" e nenhuma venda da Ana.
- **F06, PASS (Android físico por ADB + API):**
  - Ana fez a venda #000002, de R$ 10 em Pix manual: chave aleatória sintética, guardada só no aparelho, e "Recebi o Pix".
  - Ana fez a venda #000003, de R$ 20 no cartão de crédito manual ("Aprovado na maquininha").
  - A tela mostrou "Vendido hoje: 230 reais, em 3 vendas", com a gaveta ainda em 250.
  - Não houve recebimento real fora do app (valores de teste), e nenhuma confirmação integrada foi simulada.
- **F07, PASS (Android físico por ADB + API):**
  - **Ana:** contado 245, com R$ 50 de troco na gaveta. Resultado: "Falta R$ 5,00", recolhido 195 e troco preservado 50.
  - **Bruno:** contado 100, com R$ 60 de troco. Resultado: "Bateu certinho", recolhido 40 e troco 60.
  - Cada fechamento foi sincronizado e confirmado.
  - O dono registrou a conferência dos dois em "Caixas da loja e conferência". O autor gravado foi o dono, `01a1e499…`, diferente da Ana, `01a1e49b…`. A troca de aparelho e as movimentações preservam a autoria da Ana.
  - Caixas da loja: Ana 250/245/−5 e Bruno 100/100/0, portanto **esperado 350 e contado 345**.
  - Relatório do dono (hoje, loja atual), com 15 totais: vendas 270, recebimentos 270, entradas 50, sangrias 80, retiradas 20 e diferenças −5. As linhas aparecem por operador e por turno.
- **F08, PASS:**
  - **UI:** em "Meus turnos", o Bruno vê só o próprio turno `01a1e4c1-f10c-7a3c-8e73-86fa706612e7` (a Ana e seu id não aparecem). O relatório do Bruno diz "Seu relatório inclui somente seus registros." e lista só as linhas dele.
  - **HTTP:** `scripts/homologar-equipe.mts` (novo, ver Construído) teve **38/38 PASS** (`builds/b6-f08-equipe.json`).
    - Ana, como operadora, lista e baixa só o que é dela (pull, relatórios e filtros).
    - Relatório de outro operador e de todas as lojas: 403 `permissao_negada`.
    - Movimento, conferência e troca de aparelho no turno aberto do Bruno: 403 `proibido`.
    - `sync/push` do fechamento do turno alheio foi rejeitado por autorização, e o turno ficou idêntico.
    - Uma **empresa B** nova, também com cadastro por OTP, não vê turnos, pull, lojas, equipe, aparelhos nem relatórios de A. Suas escritas no turno de A deram 404 ou `loja_invalida`.
- **Troca de aparelho, PASS com 2º aparelho HTTP (`builds/b6-f13-troca.json`, 34/34):**
  - O turno aberto da Ana `01a1e4a2-2807-76ab-9d73-8d64ee45470f` foi movido por `POST /caixas/:id/aparelho` para o aparelho HTTP. A auditoria registrou `troca_aparelho`.
  - O Samsung (aparelho antigo) passou a mostrar "Caixa fechado" e o card "Caixas de aparelhos anteriores: 1 turno(s) seus estão vinculados a outro aparelho".
  - A retomada pela UI seguiu: Meus turnos → "Motivo da troca de aparelho" → "Retomar turno neste aparelho" → folha "Transferir o turno para este aparelho?" → "Confirmei a sincronização anterior", com o resultado "Operação confirmada no servidor.".
  - O turno voltou ao Samsung **aberto, com o mesmo id, esperado R$ 250 e sem duplicata**. Revogar o aparelho HTTP não afetou o turno.
- **F13, PARCIAL (2º aparelho por HTTP):**
  - A partir do aparelho HTTP, reservar o turno aberto da Ana deu **403 `proibido`**, não o 409 previsto no código (`caixa.ts:56` nega antes do 409 da linha 57).
  - Reservar um turno novo deu **409 `conflito`** ("Seu turno anterior ainda está aberto…").
  - Duas rodadas concorrentes (`Promise.all`) foram todas recusadas. Ficou um turno aberto, com o titular inalterado e nenhum turno criado por acidente.
  - **Transferência entre operadores (UI, mesmo aparelho):** com turnos novos (Ana R$ 20, Bruno R$ 10), o Bruno autorizou o recebimento de R$ 10 com origem no turno `01a1e4de-0782-7caf-8242-19a6df5ad0cb`, e a Ana confirmou o envio dentro dos 5 minutos.
    - Resultado: "Transferência enviada · R$ 10,00" e "Transferência recebida". Os esperados foram 10 e 20, e os fechamentos 10/10 e 20/20 bateram.
  - **Modo avião (só no Samsung):** "Abrir caixa" do Bruno com R$ 10 não abriu turno. Após reconectar, nenhum turno foi criado sozinho.
  - **Não executado:** disputa entre dois aparelhos reais e modo avião nos dois.
- **Achado (não corrigido):** a tentativa de abertura offline deixou uma **abertura pendente local** com troco de R$ 10, sem nenhum aviso na tela.
  - Nenhuma mensagem de erro ficou visível nas capturas (uma 4 s e outra 20 s depois do toque).
  - Depois da reconexão, o Resumo mostrava "Caixa fechado", sem "Repetir operação online pendente".
  - A abertura seguinte com R$ 0 foi recusada com "Repita o troco da abertura pendente para confirmar o resultado no servidor." Reabrindo com R$ 10, o servidor recebeu o **mesmo id** gerado offline (`01a1e4d6-2bb5-7c4a-ba75-733c9b61315e`, anterior ao turno da Ana `01a1e4de…`), sem duplicata.
  - Não há risco financeiro. O problema é de clareza: o operador não sabe que há uma abertura pendente nem com qual troco.
- **Conciliação de IDs e centavos (tela × API × relatório):** `builds/b6-conciliacao.json`, `--somente-leitura`, 7/7 PASS.

  | Turno | Operador | Abertura | Esperado | Contado | Diferença | Vendas |
  |---|---|---|---|---|---|---|
  | `01a1e4a2-2807-76ab-9d73-8d64ee45470f` | Ana | 10000 | 25000 | 24500 | −500 | 23000 (dinheiro 20000, Pix 1000, crédito 2000) |
  | `01a1e4c1-f10c-7a3c-8e73-86fa706612e7` | Bruno | 6000 | 10000 | 10000 | 0 | 4000 (dinheiro) |
  | `01a1e4de-0782-7caf-8242-19a6df5ad0cb` | Ana | 2000 | 1000 | 1000 | 0 | — |
  | `01a1e4d6-2bb5-7c4a-ba75-733c9b61315e` | Bruno | 1000 | 2000 | 2000 | 0 | — |

  Os dois últimos turnos são da rodada de transferência (1000 enviados da Ana para o Bruno).

  - Totais do relatório da API: venda 27000, entradas 5000, sangria 8000, retirada 2000, transferências 1000/1000 e diferença −500.
  - Os ids de turno exibidos nas telas ("Turno: …", "Caixa …") e nas linhas do relatório do app são os mesmos.
  - As vendas usam número local na tela (#000001…) e UUID no servidor (`01a1e4a3…`, `01a1e4b3…`, `01a1e4b5…`, `01a1e4c2…`). A tela não mostra o UUID da venda.
- **Construído (sem commit):**
  - `scripts/homologar-equipe.mts`: F08 por HTTP (operador contra turno alheio e empresa B), `--f13`, `--troca-aparelho` e `--somente-leitura`.
    - Pede o código com `AGUARDANDO_CODIGO <rótulo>` no stdin e respeita 61 s entre pedidos do mesmo e-mail.
    - O relatório fica sem e-mails nem tokens; os operadores aparecem por hash.
    - Revoga os aparelhos HTTP do dono e do operador ao final.
  - **Validado localmente** (PGlite em modo de desenvolvimento) e **externamente** nas três execuções acima.
  - Os auxiliares de caixa temporária e de toque ficaram fora do repositório.
- **Evidências:**
  - `builds/b6-f08-equipe.json`, `builds/b6-f13-troca.json`, `builds/b6-conciliacao.json`.
  - `builds/pdv-ui-b6-*` (layouts sanitizados e duas capturas de tela).
  - `builds/pdv-ui-execucoes.jsonl`.
- **Privacidade:** uma chamada telefônica e notificações de outros apps apareceram durante o teste.
  - Apaguei as capturas que mostravam a chamada e não interagi com ela; o usuário tratou a chamada.
  - O driver confere o app em primeiro plano antes de tocar, mas uma chamada pode surgir entre a conferência e o toque. Passei a checar se há chamada antes de cada lote. Sugestão: ativar "Não perturbe" nas próximas sessões.
- **Estado do aparelho:**
  - Modo avião, Wi-Fi e dados voltaram ao original (0/1/1, anotado antes de alterar).
  - Perfil em uso: dono. Ana e a conta antiga estão pausadas; Bruno saiu.
  - Todos os turnos estão fechados e não há pendências.
  - A chave Pix sintética ficou salva no perfil da Ana neste aparelho.
- **Dados na homologação:** a conta "Loja Bloco 6 A" (com 4 turnos, 4 vendas e as conferências) e a conta da empresa B criada pelo script. As duas são descartáveis e permanecem para auditoria.
- **Roadmap:**
  - Marcados `[x]`: R1 "dono + dois usuários com OTP… em Android físico" e R5 "ciclo completo com dono e dois operadores" e "entrada/sangria/retirada de Ana não mudam o caixa de Bruno…". O aceite humano continua pendente.
  - Parciais, com nota: R2 "dono + dois operadores… troca de aparelho" e R3 "concorrência… com aparelhos distintos".
  - Roteiro: F04–F08 PASS e F13 PARCIAL.
- **Pendências:**
  - F13 e a troca de aparelho com **dois aparelhos reais**, e o modo avião nos dois.
  - Decidir se o aviso da abertura pendente entra na próxima versão.
  - Commit de `scripts/homologar-equipe.mts` e destes documentos, sujeito à autorização do usuário.
  - Aceite humano dos cenários.
- **Próximo passo:** com um segundo Android físico conectado, repetir F13 (reserva disputada, modo avião nos dois, troca de aparelho real); depois seguir para o bloco 7.

## CP 20261116 148 Bloco 7 gestão F14 no Samsung e na API com segundo aparelho por HTTP

- **Data e etapa:** 16/11/2026 (America/Sao_Paulo). R4, cenário F14, bloco 7 (Agente + aparelho). Segue o [CP 147](#cp-20261116-147-bloco-6-dono-e-dois-operadores-em-um-android-fisico-com-segundo-aparelho-por-http).
- **Verificação dos planos:** a oferta vigente é o Pro único (R$ 49,90, 7 dias grátis), que inclui **estoque, fiado, equipe e até 3 lojas** (`assinatura-unica-e-cupons.md`, decisão de 30/10/2026). Fiado e filiais **fazem parte da promessa**, então foram testados; nada ficou oculto.
- **Decisões do usuário nesta sessão:** (1) códigos de acesso por **caixas descartáveis mail.tm**, como no bloco 6; isso substitui a regra 5 das regras comuns **só neste bloco** (o agente lê o código e o digita, sem imprimi-lo ou registrá-lo); (2) o 2º aparelho é o Samsung mais um **2º aparelho simulado por HTTP** (`aparelhoId` próprio). **Limite da evidência:** a disputa entre dois Androids reais não foi exercida. (3) Durante a execução o usuário pediu escopo **prático e MVP**, e a fase de CSV e lojas foi reduzida ao mínimo.
- **Aparelho e artefato:** Samsung SM-S938B, Android 17, físico, via ADB e `scripts/pdv-android-ui.py`; `br.com.pdv.mobile.homologacao` 0.1.13 (versionCode 14), SHA256 `0bd5620c…554b` (igual ao `builds/pdv-homologacao-0.1.13.apk`). API de homologação sem alterações.
- **Construído (sem commit):** `scripts/homologar-gestao.mts` (F14 por HTTP: estoque, fiado, concorrência, relatório/CSV e lojas; mesmo estilo do `homologar-equipe.mts`; gera `.json`, `.csv` e `.consolidado.csv`). **Validado localmente** (PGlite em desenvolvimento, 162 PASS, sem defeito de API) e **externamente** na homologação.
- **Resultados por item:**
  - **1 Estoque (Android físico, ADB):** baixa única da venda da Ana (saldo 5 → 4, uma baixa); reenvio após encerramento forçado sem duplicar; venda offline em modo avião sobreviveu ao reinício e foi enviada **uma vez**; estoque negativo (venda de 4 un: 3 → −1) com "DIVERGÊNCIA: estoque negativo"; ajuste +1 do gerente com motivo (diferença assinada), mostrado uma só vez depois de reiniciar; devolução de 1 un aceita e devolução acima do vendido recusada ("A devolução excede a quantidade vendida."). **PASS.** O estoque final de "F14 Produto A" é **−3** com divergência: as 4 un dos dois fiados também baixaram e cancelar o fiado não repõe estoque, como diz o R4.
  - **2 Fiado (Android físico, ADB):** FIADO-1 (R$ 30, entrada R$ 10, vencimento 30/11/2026, saldo R$ 20) e FIADO-2 (R$ 10, sem entrada); recebimento parcial de R$ 5 pela Ana (saldo R$ 15; gaveta dela 120 → 125); estorno único por original (o botão some depois do estorno); cancelamento só depois de os recebimentos líquidos zerarem, com entrada e crédito original preservados e gaveta inalterada. **PASS.**
  - **3 Recebimentos concorrentes e turno receptor:** no Samsung, o gerente abriu turno (troco R$ 20) e recebeu R$ 5 no título da Ana: esperado dele 25, o da Ana seguiu em 125 (dinheiro no turno do **receptor**), saldo R$ 10; Bruno não vê o título da Ana. **Concorrência real contra o mesmo saldo** só **por HTTP** (2º aparelho simulado; execução completa com 98 PASS), sem dois Androids reais. **PASS** com esse limite.
  - **4 CSV e compartilhamento (Android físico, ADB):** relatório do dono (Loja Bloco 6 A, 16/11) com 57 registros e 15 totais; exportação pelo chooser do Android para um destino local e `adb pull`: **arquivo byte-idêntico** ao `csvRelatorio` aplicado ao JSON da API (`cmp`), com os mesmos totais da tela (vendas 405, canceladas 50, crédito 47, recebimento na venda 358, recebimento de fiado 23, devolução de fiado 14, entradas 50, sangrias 80, retiradas 20, diferenças −5). O CSV do consolidado também ficou idêntico à API. **PASS.**
  - **5 Lojas e consolidado (Android físico + API):** o dono alternou para "F14 Filial 11161554"; criou "F14 Produto Filial" (R$ 15, 3 un) que **não aparece** na loja A, e "F14 Produto A" não aparece na filial; relatório da filial (5 registros, vendas 9) e **Todas as lojas** (62 registros, vendas 414 = 405 + 9) iguais à API; o relatório do gerente não tem seletor de lojas e mostra só a loja A (57). Pela API (HTTP): gerente e operador não criam loja e só listam a própria; a empresa B não vê nem escreve na empresa A (execução de lojas: 84 PASS, 0 FAIL, 3 SKIP). **PASS.**
- **Execuções HTTP:** `builds/b7-f14-gestao.json` (100 checks: 98 PASS, 1 FAIL do auxiliar de código `dono-filial`, 1 SKIP); `builds/b7-f14-gestao-lojas.json` (mesmo FAIL do auxiliar); `builds/b7-f14-gestao-lojas2.json` (84 PASS, 0 FAIL, 3 SKIP). As duas falhas foram do **auxiliar de código de teste** (reaproveitava um código já usado), não da API; ele foi corrigido (fora do repositório).
- **Achados de UX (sem perda nem duplicação, não corrigidos):**
  - Depois de reiniciar, "Vender" da Ana reabre o carrinho de uma venda já concluída; o app recusa alterá-lo ("Esta venda já foi concluída…").
  - Com Vencimento ou Motivo vazio, a folha de confirmação do fiado ou do ajuste abre e não fecha, e a mensagem de erro (ex.: "Too small: expected string to have >=1 characters") aparece **atrás** da folha. Nada foi gravado.
  - O placeholder do Vencimento ("30/11/2026") parece um valor preenchido.
- **Limites da evidência:**
  - Um único Android físico; Ana, gerente, Bruno e dono no mesmo aparelho; 2º aparelho por HTTP.
  - **Reenvio sem duplicar após falha de rede em comando de gestão** não foi provocado na UI (esses comandos são recusados antes de persistir em modo avião); a idempotência da mesma chave está provada **só por HTTP**.
  - Ana e Bruno **não** foram conferidos no isolamento da filial na tela (corte de escopo MVP pedido pelo usuário); pela API, gerente e operador listam só a loja A.
  - "Sessão da filial não escreve na loja A" e o limite de 3 lojas ficaram em SKIP (a empresa tem 2 lojas e a seção rodou isolada).
  - Os totais "Vendido hoje" do dono incluem as vendas do script HTTP (mesmo operador).
  - Notificações de outros apps cobriram toques duas vezes; antes de repetir qualquer operação financeira, a tela foi conferida.
- **Operações financeiras na homologação (ordem):** 12:42 Ana abre turno (troco R$ 50); venda de 1 un R$ 10; venda offline de 1 un R$ 10; venda de 4 un R$ 40; ajuste +1 e devolução de 1 un pelo gerente; FIADO-1 (R$ 30, entrada R$ 10); recebimento de R$ 5 pela Ana; FIADO-2 (R$ 10); 14:19 o gerente abre turno (troco R$ 20); recebe R$ 5; estorna o próprio recebimento; estorna o recebimento da Ana; cancela FIADO-1 e FIADO-2. Os turnos da Ana (esperado R$ 125) e do gerente (esperado R$ 15) **ficaram abertos** de propósito. A única escrita da fase de CSV e lojas foi o produto da filial.
- **Estado do aparelho:** modo avião 0 (valor original); sem arquivos temporários (o zip do ZArchiver foi removido de `/sdcard`); perfil ativo "Gerente F14"; app, dados e demais apps preservados. Nenhuma outra configuração do sistema foi alterada.
- **Dados na homologação:** produtos, clientes, vendas e fiados "F14 …" e a filial "F14 Filial 11161554" (não há rota para excluir lojas; ela conta no limite de 3 do Pro). São descartáveis e ficam para auditoria. Sem segredos, tokens ou códigos neste registro.
- **Evidências:** `builds/b7-f14-gestao*.json` e `.csv`, `builds/pdv-ui-b7-*` (capturas e layouts sanitizados), `scripts/homologar-gestao.mts`.
- **Roadmap e roteiro:** F14 **PASS** (com os limites acima); os dois itens abertos de R4 marcados `[x]` com ressalva; o **aceite humano continua pendente**.
- **Pendências:** commit de `scripts/homologar-gestao.mts` e destes documentos (precisa de autorização); disputa entre dois Androids reais; corrigir os achados de UX da folha de confirmação e do carrinho reaberto; aceite humano.
- **Próximo passo:** decidir os achados de UX para a próxima versão e seguir para o próximo bloco do roteiro (F15, restauração de backup).

<a id="cp-20261116-149-prompts-simplificados-para-o-mvp-com-testes-automatizados"></a>

## CP 20261116 149 Prompts simplificados para o MVP, com testes automatizados

- **Data:** 16/11/2026, 16h41, America/Sao_Paulo.
- **Etapa:** planejamento do caminho até o piloto, depois do [CP 148](#cp-20261116-148-bloco-7-gestao-f14-no-samsung-e-na-api-com-segundo-aparelho-por-http). Pedido do usuário: simplificar para um MVP e construir testes automatizados para tudo o que for identificado.
- **Construído:** [prompts-sessoes-entrega.md](prompts-sessoes-entrega.md) reescrito.
  - Os blocos 8 a 23 viraram **M1–M5 até o piloto**: testes automatizados e correções; falhas e restauração; pronto para o lojista; piloto no ar pelo teste interno da Play, sem cobrança; piloto e aceite.
  - Depois do piloto ficam **P1–P5**: cobrança na Play; publicação aberta; Mercado Pago; InfinitePay e Stone; encerramento.
  - As regras comuns caíram de 16 para 9. Entraram a regra "teste automatizado primeiro", com os níveis unitário, integração da API, script HTTP e fluxo do driver em `scripts/fluxos/`; o escopo MVP, que só corrige o que bloqueia o piloto; e a autorização de commit e push na branch atual ao fim de cada sessão.
  - Cada sessão traz o modelo recomendado.
- **Roadmap:** o backlog ganhou os itens cortados do MVP: F18 e layout, catálogo por EAN, F10 e relógio, F13 com dois Androids reais, e-mail por ambiente e execução real do F19. Nenhum checkbox foi marcado.
- **Limites:** somente documentação. Sem código, testes, commit, deploy ou ação em aparelho. A passagem do piloto para o teste interno da Play depende de o usuário criar o app no Console (M4).
- **Próximo passo:** sessão M1, em Opus 5.5: matriz de testes automatizados, testes que faltam no CI, fluxos do driver versionados e correção do modo avião do driver.

<a id="cp-20261116-150-m1-testes-automatizados-do-piloto-no-ci-e-0114-sem-aparelho"></a>

## CP 20261116 150 M1: testes automatizados do piloto no CI e 0.1.14 sem aparelho

- **Data e etapa:** 16/11/2026, 21h25 (America/Sao_Paulo). Sessão M1 de [prompts-sessoes-entrega.md](prompts-sessoes-entrega.md). Segue o [CP 149](#cp-20261116-149-prompts-simplificados-para-o-mvp-com-testes-automatizados). Opus 5.5 orquestrou e revisou; a escrita foi feita por subagentes Sonnet 5.5.
- **Matriz:** [testes-automatizados-mvp.md](testes-automatizados-mvp.md). Tem 104 itens, levantados dos CPs 115, 129, 133, 138 e 142–148 e de F01–F17: **69 cobertos** (cada um com `arquivo::teste`), 13 automatizáveis ainda sem teste, 13 somente humanos, 8 no backlog e 1 que não se aplica.
- **Testes novos (validados localmente e no CI):**
  - API com PGlite local e PostgreSQL 17 no CI:
    - `pilotoCaixaValores` (F05–F07, 9 testes): esperado 250/100, total comercial 230, diferenças −5/0, fechamentos inconsistentes recusados;
    - `pilotoIsolamento` (F08, 9 testes): operador contra operador, empresa B contra A, sem token;
    - `pilotoTurnoDisputado` (F13, 10 testes): uma reserva em 4 concorrentes, consentimento, troca atômica, retorno, revogação;
    - `pilotoReenvio` (F09/F11, 14 testes): resposta perdida, reenvio, mesmo ID com conteúdo diferente, lote fora de ordem, autoria;
    - `pilotoGestaoConcorrente` (F14, 14 testes): baixa única, fiado, receptor, 12 recebimentos concorrentes sem saldo negativo, estornos em corrida, idempotência.
  - Mobile com SQLite:
    - `pilotoDurabilidade` (F09/F11, 6 testes);
    - `pilotoAtualizacao` (F12, 3 testes): migração com pendências de 3 perfis, sem envio com identidade de outro perfil;
    - `pilotoUxCp148` (10 testes).
  - CI, passo novo `HTTP homologation scenarios against local API`: `scripts/homologar-local.mjs` sobe uma API descartável (PGlite em memória, relógio de desenvolvimento) e roda `homologar-equipe.mts` (F08, `--f13`, `--troca-aparelho`) e `homologar-gestao.mts` (F14, 5 seções). No CI: F08 37 PASS/1 SKIP, F13 25/1, troca 23/1 e F14 162/4 SKIP, com 0 FAIL e 0 INCONCLUSIVO. Os SKIP são rotas /dev, limite de 3 lojas e relatório de outra loja pelo dono.
  - CI, passo novo `Android driver and flows (offline)`: 32 testes Python.
- **Fluxos do driver (construídos, validados só em `--simular`):**
  - `scripts/fluxos/`: abrir-caixa, vender, entrada, sangria, retirada, venda-offline, fechar-caixa e regressao, com README.
  - O comando `python scripts/regressao-aparelho.py --fisico` para no primeiro erro, sempre restaura a rede e grava o relatório em `builds/` sem número de série.
  - O driver ganhou `fluxo`, `--param`, `--simular`, `tap_inicia` e `tap_ultimo`.
  - **airplane (CP 145, item d):** `on` guarda o estado original e desliga modo avião, Wi-Fi e dados, e confere o offline por ping e `dumpsys connectivity`. `off` restaura exatamente o estado original.
- **Correções do CP 148 (runtime, 0.1.14/versionCode 15):**
  - Ao reabrir, o rascunho de venda já concluída é descartado e "Vender" começa vazio. O carrinho em andamento continua restaurado, e a venda e a fila não mudam.
  - O fiado valida antes de abrir a folha de confirmação e fecha a folha se houver erro.
  - O ajuste de estoque exige motivo, com mensagem em português.
  - O placeholder do vencimento passou a ser "dd/mm/aaaa".
  - Dois testes antigos que fixavam o comportamento anterior foram ajustados: `carrinhoDuravel.test.ts` e `fase1Dominio.test.ts`.
- **Commits e CI (validado externamente):**
  - Commits na branch `codex/pdv-homologacao-real`:
    - `d63a163`: correção do mobile e versão;
    - `728ebf4`: testes, CI, driver, fluxos e matriz;
    - `8a95a79`: ajuste de teste.
  - CI [43957549066](https://github.com/romulosutil/prisma-pdv-app/actions/runs/43957549066) em `728ebf4`: **FAIL**, preservado. No PostgreSQL, o teste "estorno repetido em corrida" supunha um vencedor fixo entre três IDs. A API gravou **um** estorno só, e o defeito era do teste, não financeiro. A asserção passou a aceitar qualquer vencedor único, e a exigência de um efeito só e da gaveta devolvida uma vez foi mantida.
  - CI [43959234268](https://github.com/romulosutil/prisma-pdv-app/actions/runs/43959234268), `workflow_dispatch` em `8a95a79`: **success**. Passaram tipos, ferramentas, driver offline, shared 172, API/PostgreSQL 17, cenários HTTP locais, mobile, imagem e isolamento. Deploy pulado.
- **Validação local:** typecheck dos três workspaces; API 599 em PGlite, em série (no CI com PostgreSQL são 658 casos, porque entram os testes exclusivos de PostgreSQL); o arquivo ajustado foi reexecutado com 14/14; mobile 620; shared 172; HTTP local 0 FAIL. Rodar em paralelo com outros processos causou 12 falhas por contenção no PGlite. Elas não se repetiram em série (`--maxWorkers=1`, como no CI).
- **Artefato:** `builds/pdv-homologacao-0.1.14.apk`, SHA256 `a677d562…fab15`. A verificação estática do build passou, com o host de homologação. **Não instalado:** nenhum aparelho estava conectado ao ADB durante a sessão.
- **Limites:**
  - Regressão no aparelho e efeito real do airplane no Samsung **não executados**. Os rótulos dos fluxos vêm do código e de capturas antigas e ainda não foram vistos ao vivo.
  - A simulação de encerramento forçado no mobile reabre o SQLite do Node; ela não prova `expo-sqlite` nem a morte do processo Android (fica para M2).
  - F13 continua sem dois Androids reais.
  - A concorrência real entre conexões só ocorre no PostgreSQL do CI, não no PGlite local.
- **Backlog gerado:**
  - Depois de reiniciar com uma venda recém-concluída, o carrinho abre vazio sem avisar qual foi a última venda. Mostrar "Última venda concluída" fica no backlog.
  - Criar a 3ª loja no passo HTTP do CI, para cobrir o limite de lojas e a escrita da filial.
  - Lacunas automatizáveis fora do M1, listadas na matriz: manifesto sem permissões (F01-g), lanterna sem câmera, fluxo do primeiro produto (CP 115), abertura offline recusada sem aviso (F11-g), mensagens de sangria e máscara do troco.
- **Pendências:** conectar o Android, instalar a 0.1.14 e rodar `python scripts/regressao-aparelho.py --fisico` (requer caixa fechado e sessão ativa), registrando o resultado. Aceite humano continua pendente.
- **Próximo passo:** regressão da 0.1.14 no aparelho assim que ele for conectado. Depois, sessão M2 (falhas e restauração).

## CP 20261116 151 M1: regressão da 0.1.14 aprovada no Samsung após ajustes dos fluxos

- **Data e etapa:** 16/11/2026, 21h50 (America/Sao_Paulo). Sessão M1, continuação do [CP 150](#cp-20261116-150-m1-testes-automatizados-do-piloto-no-ci-e-0114-sem-aparelho). Execução no aparelho conduzida pelo agente via ADB, sem toque humano.
- **Aparelho:** samsung SM-S938B, Android 17 (SDK 37), físico, 1440x3120. Pacote `br.com.pdv.mobile.homologacao`, loja de homologação "Loja Bloco 6 A", perfil Gerente.
- **Instalação (validado no aparelho):** `adb install -r builds/pdv-homologacao-0.1.14.apk` → `Success`; antes 0.1.13/versionCode 14, depois **0.1.14/versionCode 15**. SHA256 do APK `a677d562…fab15`, igual ao CP 150. Dados preservados (13 vendas locais, fila 0 aguardando/0 em revisão).
- **Caixa deixado aberto pelo CP 148:** aberto às 14:19, troco R$ 20, 1 venda fiado R$ 10, recebimento de fiado R$ 5 e dois estornos de R$ 5; esperado R$ 15. Com autorização do usuário nesta sessão, fechado contando R$ 15 ("Bateu certinho"); venda e fiado mantidos.
- **Regressão completa (validado no aparelho):** `python scripts/regressao-aparelho.py --fisico` → **PASS, 111/111 passos**, 21:38–21:48. Relatório `builds/regressao-regressao-20261116-214819.json` (SHA256 `c7ad2e2c…65a6`, sem número de série). Sequência e valores conferidos na tela:
  - abrir caixa com troco R$ 100;
  - venda avulsa R$ 50 em dinheiro, "Venda concluída", "Pago", dinheiro vendido R$ 50;
  - suprimento R$ 20 (esperado 150 → 170), sangria R$ 15 (170 → 155) e retirada R$ 5 (155 → 150), cada um com origem/destino e motivo;
  - **offline real:** estado original salvo (avião desligado, Wi-Fi e dados ligados); `airplane on` desligou Wi-Fi e dados e confirmou `ping_ok=false` e `rede_ativa=false` para o host de homologação; venda R$ 30 em dinheiro concluída offline; app encerrado e reaberto ainda offline com dinheiro vendido R$ 80 preservado;
  - `airplane off` restaurou o estado original e confirmou `ping_ok=true`; Sincronizar → "Dados confirmados no servidor", sem "aguardando envio" nem "revisão";
  - fechar caixa com esperado **R$ 180** (100 + 50 + 20 − 15 − 5 + 30), contado R$ 180, "Bateu certinho", "Caixa fechado".
- **Estado final do aparelho:** modo avião 0, Wi-Fi 1, dados 1 (iguais ao início); caixa de teste fechado; 0.1.14 instalada. Nenhuma outra configuração alterada.
- **Ajustes nos fluxos e no driver (construídos; validados no aparelho pela regressão acima e por 43 testes offline do driver, 11 novos):** as rodadas anteriores falharam por suposições dos fluxos, não por defeito do app:
  - a aba Caixa reabre na última seção visitada: todo toque em "Caixa" agora é seguido de "Resumo";
  - em tela grande, botões e valores ficam abaixo da dobra: `tap` e `assert` rolam a lista para baixo e de volta ao topo antes de falhar, esperando a rolagem parar antes de tocar;
  - "Nova venda" abre o leitor sem as abas: o fluxo `vender` fecha o leitor ("Fechar");
  - o caixa auditado exige categoria, origem/destino e motivo em suprimento, sangria e retirada: os fluxos preenchem os campos;
  - `text` passou a localizar o campo rolando, tocar o centro e usar `input text` (aceita rótulos acentuados; recusa valores acentuados) e fecha o teclado do sistema só quando ele está aberto;
  - o relatório passa a dizer "nada a restaurar" quando o próprio fluxo já restaurou a rede.
- **Rodadas que falharam (preservadas em `builds/`):**
  - `regressao-fechar-caixa-20261116-211413` e `-211614`: "Fechar caixa" fora da tela (seção Sincronização lembrada). Nenhuma operação feita.
  - `regressao-regressao-20261116-211941`: a tela de dinheiro continuou visível depois de "Confirmar recebimento". **Conferido antes de qualquer repetição:** a venda #000014 (R$ 50, dinheiro, 21:20) foi gravada **uma vez**; dinheiro vendido R$ 50 e 2 vendas no dia (a outra é o fiado de R$ 10). Os toques seguintes, inclusive um toque extra enviado por engano pelo agente durante o diagnóstico, não criaram venda. A tela de sucesso só apareceu 1–3 minutos depois. **Não se repetiu** nas três vendas seguintes (rodadas 2 e 4). Caixa fechado com R$ 150 conferidos.
  - `regressao-regressao-20261116-212820`: "Caixa" ausente na tela do leitor depois de "Nova venda". Caixa fechado com R$ 150.
  - `regressao-regressao-20261116-213451`: suprimento recusado com "Informe categoria, origem/destino e motivo." **Nada gravado** (o fechamento seguinte esperava R$ 150, sem os R$ 20).
- **Achados para o backlog (não bloqueiam o piloto):**
  - Em suprimento, sangria e retirada, os campos obrigatórios ficam abaixo do teclado numérico; no S25 o erro aparece junto do valor sem nenhum campo visível. A categoria aparece como código interno (`reforco_troco`).
  - Observar em M2 a demora de 1–3 min entre a venda gravada e a tela "Venda concluída" vista uma vez (sem duplicidade financeira).
- **Limites:** uma execução completa num único aparelho; o atraso da tela de sucesso não foi reproduzido nem explicado; a regressão não cobre fiado, estoque nem troca de aparelho (cobertos por testes de API/HTTP no CI). Aceite humano continua pendente.
- **Commit e CI (validado externamente):** `b650995` na branch `codex/pdv-homologacao-real`; CI [43990950369](https://github.com/romulosutil/prisma-pdv-app/actions/runs/43990950369) (`workflow_dispatch`): **success**. Passaram tipos, driver offline (43), shared, API/PostgreSQL 17, cenários HTTP locais, mobile, imagem e isolamento; deploy pulado. Item M1 do roadmap marcado como concluído.
- **Pendências:** aceite humano do piloto; itens de backlog acima.
- **Próximo passo:** sessão M2 (falhas e restauração).

<a id="cp-20261116-152-m2-falhas-no-aparelho-restauracao-f15-e-retorno-f19-documentado"></a>

## CP 20261116 152 M2: falhas no aparelho, restauração F15 e retorno F19 documentado

- **Data e etapa:** de 16/11/2026, 22h05, a 17/11/2026, 11h35 (America/Sao_Paulo). Sessão M2 de [prompts-sessoes-entrega.md](prompts-sessoes-entrega.md). Segue o [CP 151](#cp-20261116-151-m1-regressao-da-0114-aprovada-no-samsung-apos-ajustes-dos-fluxos). Opus 5.5 conduziu o aparelho e o servidor; a reprodução, o teste de regressão e a correção do defeito foram escritos por subagentes Sonnet 5.5 e revisados.
- **Aparelho:** samsung SM-S938B, Android 17 (SDK 37), físico, por ADB. Pacote `br.com.pdv.mobile.homologacao`, "Loja Bloco 6 A", perfil Gerente. Estado final: modo avião 0, Wi-Fi 1 e dados 1, iguais ao início; 0.1.16 instalada limpa; caixa de teste fechado; fila 0/0.
- **F09 (validado no aparelho, 0.1.14): PASS.**
  - Venda de R$ 40 em "Dividir pagamento": a primeira parte, de R$ 20 em dinheiro, foi paga e o app encerrado à força em seguida.
  - Ao reabrir, a cobrança mostrou "Já recebido 20 de 40" uma vez.
  - A segunda parte, de R$ 20, concluiu a venda, e o app foi encerrado logo depois.
  - Resultado: uma venda só, #000019 com 2 parcelas, total do dia R$ 280 em 7 vendas e carrinho vazio. Confirmada no servidor.
- **F11 (validado no aparelho): PASS na 0.1.16.**
  - Turno reservado online com troco de R$ 100. Venda offline de R$ 25 sobreviveu ao encerramento forçado e ao **reinício completo do aparelho** (75 s até o boot), ainda offline: R$ 305 em 8 vendas.
  - **Rede intermitente:** três quedas e retornos do avião, Wi-Fi e dados durante a sincronização. Resultado: "Dados confirmados no servidor", 0 aguardando, 0 em revisão, e as vendas #000020 (R$ 25) e #000021 (R$ 5) aparecem uma vez cada.
  - Fechamento offline na 0.1.16 depois de abertura a frio: "Fechamento salvo neste aparelho e pendente de confirmação". Uma nova abertura offline foi recusada com "Sincronize as operações e o fechamento anterior antes de abrir outro turno.". Online, tudo foi confirmado, e um turno novo abriu e fechou (R$ 100/100).
- **Defeito encontrado e corrigido (bloqueava o fluxo principal offline e havia risco de perda local):**
  - **Sintoma na 0.1.14:** fechar o caixa offline depois de reabrir o app falhava sempre com "Não foi possível fechar o caixa. Tente de novo.".
  - **0.1.15 (versionCode 16):** passou a mostrar o motivo e a registrá-lo no diagnóstico (`mensagemDaFalhaAoFechar`). O motivo era "Caixa fechado não pode ser removido.".
  - **Causa:** `CaixaRepo` e `VendasRepo` filtram na memória os itens de outros operadores quando `conferirOutros()` é falso. Em `Dados.iniciar()`, os dados da loja eram carregados antes do acesso offline, então `pode()` retornava falso naquele instante. A gravação seguinte salvava a lista filtrada:
    - nos caixas, a trava do SQLite recusava a gravação;
    - nas vendas, a gravação apaga e reinsere todas e `alterar` enfileira `delete`. Um cancelamento offline apagaria localmente as vendas de outros operadores e mandaria exclusões ao servidor. Isso não ocorreu no aparelho: foi encontrado na análise e reproduzido em teste.
  - **Correção na 0.1.16 (versionCode 17):**
    - `Persistido.paraGravar`: as gravações preservam os itens ocultos;
    - `Dados.iniciar` recarrega vendas e caixas depois do acesso offline.
  - Uma tentativa de reproduzir só no Node, com 8 casos, não reproduziu o defeito. Faltava a partição do Gerente conter caixas de outro operador. Esses casos ficaram como regressão.
- **F12 (validado no aparelho): PASS parcial.**
  - 0.1.14 → 0.1.15 com 2 vendas pendentes offline.
  - 0.1.15 → 0.1.16 com 1 venda pendente.
  - Reinstalação da 0.1.16 (`install -r`, mesmo versionCode) com venda e fechamento pendentes (2 aguardando).
  - Em todas: contagens, valores e caixa preservados, enviados uma vez ao voltar a rede.
  - **Limite:** um perfil só; comando de gestão pendente só no CI (`pilotoAtualizacao`).
- **F15 (validado externamente, servidor de homologação, com confirmação do usuário): PASS.**
  - **Backup:** `pdv-m2-f15-restauracao-20261116`, arquivo `aladdin/pdv-postgres-homologacao/2026-11-17T01:26:57.786Z.sql.gz`, 44,2 kB, Success às 01:26:58 UTC (22h26 BRT), em 1 s. O aparelho estava offline, sem escritas.
  - **Destino:** serviço novo `aladdin/pdv-postgres-restauracao-r5`, PostgreSQL 17.12, banco e usuário `pdv_homologacao`, credencial própria gerada pelo painel, porta exposta 0, sem API apontada e **0 tabelas** antes da restauração. Restaurado só nele, Success às 01:31:27 UTC.
  - **Comparação:** `verificar-restauracao-r5.sql` nos dois bancos (`psql -X -v ON_ERROR_STOP=1`, leitura em transação). `node scripts/comparar-restauracao.mjs` → **PASS, 39 verificações**: 30 tabelas, 592 registros, dataset `a1126073c8cb470d3f34aaae00a2f295`, schema, sequências, financeiro (29 vendas, R$ 759,00; pagamentos R$ 707,00; 18 caixas) e integridade 0. Snapshots `builds/r5-m2-origem.txt` e `builds/r5-m2-restaurado.txt` (SHA-256 iguais, `35dceb6f…8df6`) e `builds/r5-m2-restauracao.json`.
  - **Falso alarme corrigido:** a primeira rodada acusou 2 tabelas diferentes (`drizzle.__drizzle_migrations` e `public.mudancas`) com as mesmas contagens. Causa: a ordenação textual do checksum dependia da collation (origem C, destino `en_US.utf8`). Com `COLLATE "C"` os hashes ficaram iguais aos da origem. O script foi corrigido e coberto por teste, e a origem foi recoletada com o script novo, idêntica ao snapshot do backup.
  - **Encerramento:** serviço temporário parado ("database system is shut down"), volume preservado. Produção, homologação e o volume r0 não foram alterados.
  - **Tempo gasto:** cerca de 19 min entre o backup e o PASS, incluindo a investigação da collation. Sem ela, cerca de 8 min.
  - **Observações:**
    - o agendamento diário de backup continua sem execuções automáticas no log (último automático há 7 dias), mesmo achado do CP 107;
    - um clique fora do alvo levou a aba ao painel do `pdv-api-homologacao`, e o texto digitado caiu no visualizador de logs, que é somente leitura. O histórico de ações do painel mostra só o backup e a restauração, nenhuma ação na API, e `/saude` respondeu 200.
- **Reinstalação limpa (validado no aparelho): PASS.**
  - Com a fila em 0/0, o app foi desinstalado com autorização do usuário e a 0.1.16 instalada limpa. O Play Protect pediu verificação; o usuário respondeu no aparelho.
  - Login autorizado pelo usuário ("Faça você"), com a caixa mail.tm descartável do perfil Gerente (CP 148). O código foi digitado pelo auxiliar, sem aparecer na conversa nem em arquivos.
  - Recuperado: 22 vendas no aparelho, lista de 7 dias com 19 vendas, R$ 670 e 3 canceladas, igual à anterior. As vendas #000019 a #000022 têm o mesmo número, horário, valor, itens, parcelas e caixa vinculado `01a1e70c…71b2` da referência `builds/m2-referencia-antes-reinstalar.json`. Ficaram 0 aguardando e 0 em revisão.
- **F19:** retorno documentado em [f19-retorno-api.md](f19-retorno-api.md), **sem execução**. Atual `84dd0dc`; o código da API não mudou até o HEAD. Alvo `df41823`, com as mesmas 13 migrações: não há migração reversa, mas cadastro novo com a verificação antecipada fica indisponível. Estimativa de 25 a 35 min, ou de 45 a 65 min com ensaio na cópia restaurada.
- **Testes novos (regra 5):**
  - `apps/mobile/test/pilotoFechamentoOffline.test.ts`: 12 casos com `Dados` real sobre SQLite e a API local. (a)–(h) cobrem fechamento offline com variações e (i)–(k) os três defeitos do Gerente com dados de outro operador; esses três falharam antes da correção.
  - `apps/mobile/test/caixaLogica.test.ts::mensagemDaFalhaAoFechar`.
  - `scripts/test/operacao.test.mjs::snapshot de restauração ordena texto com COLLATE "C"`, que falha com o script antigo.
  - `scripts/test/test_pdv_android_ui.py::test_email_de_teste_com_arroba_e_digitado`: o `text` do driver recusava `@`, defeito da ferramenta encontrado no login.
  - Matriz [testes-automatizados-mvp.md](testes-automatizados-mvp.md) com M2-a a M2-e e F15-b/F15-d.
- **Validação local:** typecheck mobile sem erros; suíte mobile completa em série **77 arquivos, 634/634**; ferramentas operacionais 3/3; driver 44 testes OK.
- **Artefatos:**
  - `builds/pdv-homologacao-0.1.15.apk`, SHA256 `f6536389b5667a37d5a26babb0f32b2ffb4f26e560e5059dc16b5d6c89a28696`.
  - `builds/pdv-homologacao-0.1.16.apk`, SHA256 `d07f9a858cc0a392744b3f4a29a0a8a6ff6bce17f1f5a5c4330dac2d07d060f7`.
  - As duas passaram na verificação estática do build com o host de homologação e a mesma assinatura de teste.
- **Achados para o backlog:** texto literal "[nome]" no topo da tela de boas-vindas da instalação nova; o agendamento de backup sem execução automática (já no backlog operacional).
- **Limites:** um aparelho e um perfil; F12 sem comando de gestão pendente no aparelho; F19 não executado; aceite humano pendente.
- **Commit e CI (validado externamente):** `77bff7b` (correção e 0.1.16) e `f50bd4d` (testes, scripts e documentos) na branch `codex/pdv-homologacao-real`; CI [44103845990](https://github.com/romulosutil/prisma-pdv-app/actions/runs/44103845990) (`workflow_dispatch`): **success**. "Types, tests and container" aprovado; deploy pulado. Nenhum deploy ou alteração de produção.
- **Próximo passo:** sessão M3 (pronto para o lojista).

<a id="cp-20261117-153-m3-dependencias-decididas-suporte-privacidade-e-monitoramento"></a>

## CP 20261117 153 M3: dependências decididas, suporte e privacidade com URLs públicas, F16/F17 com testes e monitoramento diário

- **Data e etapa:** 17/11/2026 (America/Sao_Paulo). Sessão M3 de [prompts-sessoes-entrega.md](prompts-sessoes-entrega.md), "Pronto para o lojista". Segue o [CP 152](#cp-20261116-152-m2-falhas-no-aparelho-restauracao-f15-e-retorno-f19-documentado). Subagentes Sonnet 5.5 escreveram código e testes; o orquestrador revisou o diff, conferiu as URLs por HTTP local e gerou o APK.
- **1. Dependências (validado localmente): decidido, sem atualização.**
  - `npm audit` (todas as workspaces): 13 avisos, 0 críticos, **3 altos**, 10 moderados. Só produção (`--omit=dev`): 9 (3 altos, 6 moderados).
  - `scripts/verificar-alcance-audit.mjs` com o mapa do bundle 0.1.16 (1.892 fontes) e 86 pacotes de produção da API/shared: **PASS, zero avisos alcançáveis**.
  - Altos: `node-forge` 1.4.0 e `@expo/cli` 58.1.15 (ferramentas Expo/CLI, fora do bundle e da API) e `zod` 3.25.76 aninhado em `@expo/cli` (a API e o shared usam zod 4.6.7, não afetado). Correção não-major existe (`npm audit fix`), **não aplicada**: não alcançam o runtime e a regra do bloco é corrigir só alto/crítico alcançável.
  - Moderados, todos de ferramentas: `glob`, `minimatch` e pacotes `@expo/*` herdados; `esbuild` e `@esbuild-kit/*` via `drizzle-kit` (CLI de migração; a correção é versão principal 0.18.1, **precisa de confirmação**, não aplicada).
  - Limite: análise do lock e do grafo JS; não cobre imagem base, bibliotecas nativas, Gradle nem SO. Não declara o `npm audit` global limpo. Evidências: `builds/m3-audit-completo.json`, `m3-audit-runtime.json`, `m3-audit-alcance.json` (ignoradas pelo git).
- **2. Responsável pelo suporte (decisão do usuário, registrada sem dados pessoais):** o **dono do produto** atende os protocolos e roda o [monitoramento diário](monitoramento-piloto.md); substituto **a definir**. Canal público: **contato@prumo.services** (contato comercial informado pelo usuário, que pediu o mínimo: "entre em contato por e-mail", sem telas robustas).
- **4. Privacidade e exclusão de conta (Play): construído e validado localmente, não implantado.**
  - Antes: nenhuma URL pública; políticas só dentro do app.
  - API: `GET /privacidade`, `/exclusao-de-conta` e `/termos` em `apps/api/src/rotas/paginasPublicas.ts`, HTML estático sem JS nem recursos externos, sem login, também em produção. Texto vindo de `POLITICAS_PILOTO` (fonte única, escapado), com contato por e-mail e versão `2026-11-02` (não mudou; o schema continua compatível com apps antigos). `/exclusao-de-conta` traz o caminho no app (Ajustes > Suporte e privacidade > aba "Exclusão"), o e-mail a partir do cadastro e o que acontece e o que é retido, sem prazos novos.
  - App: seção "Contato" na tela de Suporte (acessível sem sessão) com o e-mail e dois botões, "Abrir política de privacidade no site" e "Abrir exclusão de conta no site" (usam `extra.apiUrl`; sem URL no modo demo, só o texto).
  - **HTTP real local** (API local descartável, `curl`): as três páginas 200 `text/html; charset=utf-8` com o contato; `/suporte/solicitacoes` continua 401.
  - **Pendência para "URL pública funcionando":** as rotas **ainda não estão no servidor de homologação nem no de produção**. A conferência externa depende de deploy, que exige autorização explícita. `scripts/verificar-operacao.mjs` já confere essas páginas e falha até o deploy.
  - **Para a ficha da Play (M4):** a página de exclusão deve citar o nome do app e do desenvolvedor; o nome do desenvolvedor não está no repositório e precisa ser informado pelo usuário.
- **5. Monitoramento diário (documentado, ainda não executado em produção):** [monitoramento-piloto.md](monitoramento-piloto.md) (API, páginas públicas, e-mail, filas de suporte, backup, registro) e [diario-piloto.md](diario-piloto.md). `verificar-operacao.mjs` virou função testável e confere as páginas públicas; `verificar-operacao.sql` ganhou contagens e idades de e-mail e suporte, só leitura, sem dados pessoais. Sem alertas e sem cópia externa (backlog, decisão de 01/11/2026). Achado conhecido mantido: o log automático de backup não aparece (CPs 107 e 152).
- **3. F16 e F17: testes automatizados escritos e aprovados; aparelho PENDENTE.**
  - Novos: `apps/mobile/test/pilotoSuporteExportacao.test.ts` (11), `pilotoSuporteExportacaoTela.test.ts` (4), `apps/api/test/pilotoSuporteExportacao.test.ts` (4), `apps/api/test/paginasPublicas.test.ts` (6) e 3 casos em `suporteTela.test.ts`. Cobrem destino de compartilhamento indisponível, JSON exportado sem credenciais e sem pendências, nome e mime, arquivo de pendências separado, expiração exata de 1 h (59 min fica, 60 min apaga) e limpeza antes de criar, exclusão sem alterar vendas/estoque/caixa/equipe, protocolo invisível ao dono e a outro operador, resposta manual após atualizar e resumo técnico de schema fechado.
  - Fluxos do driver versionados em `scripts/fluxos/`: `suporte.json`, `suporte-envio.json` e `exportar-json.json` (sob demanda, fora da regressão), com a ação nova `back_sistema` e o passo condicional `"se"`. Validados só offline (`--simular`).
  - Matriz [testes-automatizados-mvp.md](testes-automatizados-mvp.md) atualizada (118 itens recontados).
  - **Execução no aparelho: não feita.** O Samsung deixou de aparecer no ADB (`adb devices` vazio, duas tentativas) depois de gerar o APK. F16 (envio de suporte, políticas sem sessão, exclusão, resposta manual na tela) e F17 (JSON no destino por `adb pull`, expiração real de 1 h no cache, limpeza e seletor real) seguem **PENDENTES**.
- **APK 0.1.17 (versionCode 18), construído, não instalado:** `builds/pdv-homologacao-0.1.17.apk`, SHA256 `bb4c01c1ee6448b77af80a034a368017c1a2a0e4c1f2e066964dfb5bbafd49b3`, API de homologação, 1.892 fontes, verificação estática PASS, assinatura v2 do certificado de teste anterior (atualiza por cima). Manifesto: Android físico e aceite pendentes.
- **Validação local (subagentes, revisada):** typecheck dos 3 workspaces sem erros; API 609 testes (série, 53 arquivos), mobile 652 (79 arquivos), shared 172, ferramentas operacionais 9/9, driver 53. Na rodada paralela padrão a API teve timeouts do PGlite por carga, repetida em série sem falhas.
- **Commit (construído):** `39fdb4f` na branch `codex/pdv-homologacao-real`, enviado ao remoto. **CI não executado:** o disparo manual do workflow foi negado pelo controle de permissões da sessão, então o resultado externo do CI para este commit está pendente. Sem deploy nem alteração de produção.
- **Limites:** nada implantado; URLs públicas só vistas localmente; F16/F17 no aparelho pendentes; dependências de ferramentas e análise nativa continuam sem remediação; aceite humano pendente.
- **Próximo passo:** com autorização do usuário, implantar a API em homologação e conferir `verificar-operacao.mjs`; reconectar o aparelho, instalar a 0.1.17 e rodar `suporte`, `suporte-envio` e `exportar-json` para fechar F16/F17; depois M4.

## CP 154 — M3: CI externo aprovado para o commit do CP 153 (17/11/2026)

- **Referência:** corrige a pendência "CI não executado" do [CP 153](#cp-20261117-153-m3-dependencias-decididas-suporte-privacidade-e-monitoramento).
- **Validado externamente:** CI [44142077737](https://github.com/romulosutil/prisma-pdv-app/actions/runs/44142077737) (`workflow_dispatch`, autorizado pelo usuário nesta sessão) em `59fed5a` (inclui `39fdb4f`): **success**. "Types, tests and container" aprovado (typecheck, ferramentas operacionais, driver Android offline, shared, API com PostgreSQL, cenários HTTP locais, mobile, imagem Docker); job de deploy **pulado** por desenho (só roda em push na `main`).
- **Deploy de homologação: não feito.** O usuário autorizou o deploy da API em homologação, mas esta sessão não tem conector do EasyPanel e o workflow só implanta em push na `main` (alcançaria a produção, fora da autorização). Homologação e produção seguem sem as rotas `/privacidade`, `/exclusao-de-conta` e `/termos`; "URLs públicas funcionando" continua só validado localmente.
- **Pendências:** implantar `pdv-api-homologacao` pelo painel (backup antes, como nos CPs anteriores; a autorização vale para homologação, não para produção) e rodar `node scripts/verificar-operacao.mjs <origem-homologação>`; F16/F17 no aparelho; nome do desenvolvedor para a ficha da Play.
- **Próximo passo:** deploy de homologação pelo painel e conferência externa; depois aparelho e M4.


## CP 155 — M3: homologação implantada, páginas públicas confirmadas e F16/F17 no aparelho (17/11/2026)

- **Referência:** continua o [CP 153](#cp-20261117-153-m3-dependencias-decididas-suporte-privacidade-e-monitoramento) e o CP 154; corrige a pendência "deploy de homologação não feito" do CP 154. O usuário autorizou nesta sessão: CI, deploy da API em **homologação** (EasyPanel no Chrome, login feito pelo usuário) e a execução de F16/F17 no Samsung. Produção não foi tocada.
- **Deploy (validado externamente):** backup `pdv-pre-paginas-publicas-20261117` do `pdv-postgres-homologacao` (Success) e, em seguida, deploy só do `pdv-api-homologacao` (fonte inalterada: `romulosutil/prisma-pdv-app`, ramo `codex/pdv-homologacao-real`, Dockerfile da raiz). Sem migração nem mudança de schema nesta versão (só rotas novas). `node scripts/verificar-operacao.mjs https://aladdin-pdv-api-homologacao.jicnzg.easypanel.host`: **PASS** nos 7 casos (`/saude` 200, `/dev/relogio/avancar` 404, `/suporte/solicitacoes` e `/suporte/exportacao` 401, `/privacidade`, `/exclusao-de-conta` e `/termos` 200, `text/html; charset=utf-8`, `cache-control: public, max-age=300`, `nosniff`). Evidência: `builds/operacao-homologacao-20261117.json` (ignorado pelo git). **As URLs públicas funcionam em homologação; a produção ainda não tem as rotas** (a ficha da Play deve usar o host de produção só depois de implantá-la lá).
- **Aparelho (validado no físico, parcial):** Samsung SM-S938B por depuração sem fio. APK 0.1.17/versionCode 18 instalado por cima da 0.1.16 (`adb install -r`, hash conferido `bb4c01c1…49b3`, dados e sessão preservados). O Play Protect abriu "Enviar o app para uma verificação de segurança?" e travou a instalação até ser fechado com Voltar (equivale a não enviar): numa próxima instalação isso exige uma pessoa.
  - `suporte.json` **PASS** (14 passos); `suporte-envio.json --param incluir_resumo=1` **PASS** (11 passos; protocolo registrado e "Aguardando análise da equipe."; criou **1 protocolo de teste real** na conta de homologação, ainda aberto: aparecerá em `suporte_aberto_mais_24h` do monitoramento até ser respondido); `exportar-json.json` **PASS** (11 passos; repetido depois do ajuste abaixo, também PASS).
  - **F16 parcial:** não exercitados no aparelho: políticas com o app deslogado, resposta manual aparecendo após atualizar e visão de outro perfil (seguem só em teste automatizado).
  - **F17 parcial:** não comprovados no aparelho: conteúdo do JSON no destino (o seletor oferece só contatos e apps de mensagem, sem "Salvar em arquivo"; escolher qualquer um enviaria dados da loja a terceiros) e expiração/limpeza real de 1 h (APK release não depurável, relógio não alterado). Esses itens ficam cobertos por `apps/mobile/test/pilotoSuporteExportacao.test.ts`.
- **Correções de ferramenta (validadas localmente e no aparelho):** (1) `suporte-envio.json` terminava dentro de "Suporte e privacidade" e `exportar-json.json` falhava no primeiro passo ("Ajustes" ausente); agora termina voltando para Ajustes (esse trecho final só foi validado offline, pois repetir o envio criaria outro protocolo). (2) O snapshot do seletor de compartilhamento gravava nomes de contatos do usuário em `builds/`; a nova ação `snapshot_sistema` grava só a contagem de nós (validada no aparelho). O arquivo anterior foi anonimizado e uma captura de tela com notificação pessoal, feita durante a investigação, foi apagada. Testes do driver: 55 passam (`python -B -m unittest discover -s scripts/test -p "test_*.py"`); `--simular` dos três fluxos OK.
- **Achado novo, causa não determinada:** ao voltar o app ao primeiro plano (reproduzido também depois do deploy), aparece o toast "Não foi possível atualizar a licença. Seus registros continuam guardados." O app permanece Online. O toast só dispara quando `AssinaturaServico.sincronizar()` lança um erro que **não** é `ErroBackend` (`apps/mobile/app/_layout.tsx:137`, `apps/mobile/src/servicos/assinatura.ts:75`), por exemplo falha de validação da resposta de `GET /assinatura`; a rota existe e responde 401 sem sessão. Sem logs do app em release, a causa não foi determinada; pendência: ler o diagnóstico do app ou reproduzir com a conta de teste. Não bloqueia F16/F17.
- **Limites:** nada em produção; CI [44150903766](https://github.com/romulosutil/prisma-pdv-app/actions/runs/44150903766) (`workflow_dispatch`) em `d4443a5`: **success** (validação externa; job de deploy pulado por desenho); sem aprovação humana; checkboxes do roadmap não marcados.
- **Próximo passo:** implantar a API em produção só com autorização explícita e rodar `verificar-operacao.mjs` lá; investigar o toast de licença; fechar os itens F16/F17 que exigem pessoa (deslogado, resposta manual, destino do JSON); nome do desenvolvedor para a ficha da Play; M4.


## CP 156 — M4: produção reconciliada e implantada, e AAB com chave de upload (17/11/2026)

- **Referência:** M4 de [prompts por sessão](prompts-sessoes-entrega.md); continua o [CP 155](#cp-155-m3-homologacao-implantada-paginas-publicas-confirmadas-e-f16f17-no-aparelho-17112026) e o [CP 101](#cp-20261110-101-google-play-planos-e-integracoes-definidos).
- **Decisões do usuário (17/11):** piloto na **API de produção**, com 1 a 3 lojistas. Os e-mails dos testadores vão direto para o Play Console e não ficam no repositório. Cobrança desligada. Conta de desenvolvedor Play já existente. AAB assinado com chave de upload local, fora do repositório: criada pelo usuário com `keytool` em pasta pessoal e mantida por ele.
- **Achado (lido na produção por console somente leitura):** o `pdv-postgres` (banco `pdv`, 0 contas) tinha sido migrado pelo `main` (`1cd184f`, ramo `codex/pdv-deploy`), inclusive as migrações de estoque 0008/0009 do `main` (hashes `3385f917edfb…`, `c4e8c2a3333a…`).
  - As migrações 0008–0011 desta branch têm `when` menor. O migrator do drizzle aplica só o que for mais novo que a última linha gravada, então um deploy direto as pularia em silêncio e a API subiria sem `usuarios` nem `auditoria_caixa`.
  - As migrações 0000–0007 são iguais nas duas branches. A diferença de hash vista no Windows vem só do CRLF.
- **Construído:**
  - `scripts/reconciliar-migracoes-producao.sql`: transacional e idempotente, com travas para nome do banco, histórico exato, hashes completos e ausência de dado nas colunas do `main`. Remove as duas linhas do `main` e as três colunas e o índice órfãos.
  - `apps/api/test/reconciliarMigracoesProducao.test.ts`, com fixtures do `main`: reproduz o estado de produção, prova o defeito, verifica que o schema fica igual ao de um banco novo e testa idempotência e travas. Commit `f2fb3bc`.
  - `scripts/build-android.ps1 -Aab`: `bundleRelease` assinado com chave de upload externa. As senhas são pedidas por prompt e só passam pelo ambiente do processo. Confere certificado, pacote, versionCode e targetSdk (bundletool) e o bundle JS do AAB, e deriva um APK universal assinado com debug, só para aparelho de teste. Commit `245fb94`.
- **Validado:**
  - **Local:** teste de reconciliação 6/6 (PGlite) e typecheck da API.
  - **AAB de homologação** com chave descartável: assinatura conferida, targetSdk 36, minSdk 24, versionCode 18; APK universal verificado. Os artefatos ficam em `builds/`, ignorado pelo git.
  - **CI externo** [44189918293](https://github.com/romulosutil/prisma-pdv-app/actions/runs/44189918293) em `f2fb3bc`: **success**. O teste rodou com PostgreSQL real (6 testes).
- **Produção (validado externamente; cada etapa autorizada pelo usuário nesta sessão):**
  1. backup `pdv-pre-m4-reconciliacao-20261117` do `pdv-postgres`: Success;
  2. reconciliação aplicada pelo console (sha256 do arquivo conferido: `0577724cc1404605…`; NOTICE de conclusão; histórico com 8 linhas; colunas do `main` ausentes);
  3. `codex/pdv-deploy` movido de `1cd184f` para `f2fb3bc` (`--force-with-lease`) e deploy do `pdv-api`;
  4. saúde conferida: `verificar-operacao.mjs` **8/8 PASS** (`builds/operacao-producao-20261117.json`), `/auth/cadastro/configuracao` com verificação antecipada e `x-pdv-agora` presente. No banco, 13 migrações aplicadas (0008–0012 desta branch), tabelas `usuarios`, `auditoria_caixa` e `movimentos_estoque` presentes e 0 contas.
- **Procedimento de retorno:** restaurar o backup `pdv-pre-m4-reconciliacao-20261117` pelo painel do `pdv-postgres`, mover `codex/pdv-deploy` de volta para `1cd184f` e implantar o `pdv-api`. Sem dados reais na produção hoje, o retorno não perde nada. Depois que os lojistas cadastrarem dados, o retorno passa a exigir novo backup e decisão do usuário. Não foi executado.
- **Regras da Play (documentação oficial, 17/11):**
  - targetSdk 36 é exigido para apps novos.
  - O teste interno aceita até 100 testadores e não passa pela revisão padrão. O link de opt-in pode levar algumas horas no primeiro envio.
  - A regra de 12 testadores por 14 dias vale só para o acesso à produção.
  - App novo entra automaticamente no Play App Signing.
  - Exclusão de conta exige caminho no app e URL pública.
  - A verificação de desenvolvedor no Brasil vale desde 30/09/2026; para quem publica na Play, o pacote é registrado automaticamente.
- **Pendências:** AAB de produção (exige que o usuário digite as senhas da chave); Samsung conectado ao ADB para o APK universal e os fluxos de M1; ações do usuário no Play Console; confirmação com um testador. O toast de licença do CP 155 continua sem causa determinada.
- **Próximo passo:** gerar o AAB de produção no terminal do usuário, rodar os fluxos de M1 no aparelho, seguir o roteiro do Console e confirmar a instalação pela Play com um lojista.


## CP 157 — M4: versão 0.1.18 de produção conferida no Samsung, pronta para o teste interno (17/11/2026)

- **Referência:** continua o [CP 156](#cp-156-m4-producao-reconciliada-e-implantada-e-aab-com-chave-de-upload-17112026).
- **Pedido do usuário no aparelho (0.1.17):**
  - o teclado escondia o campo focado;
  - o código de confirmação devia ser uma etapa própria;
  - "Já tenho conta" devia sair da tela do nome da loja;
  - a tela de meios de recebimento é só informativa: tudo vem ativo e a conferência é manual.

  Achado nosso: o "[nome]" provisório aparecia na tela de boas-vindas.
- **Construído:** commit `8ab08c3`, versão **0.1.18 / versionCode 19**.
  - `TelaBase` com `KeyboardAvoidingView` em `padding`.
  - Etapa do código em `criar-conta.tsx`: resumo "Código enviado para…", foco automático, "Alterar dados".
  - `loja.tsx` sem "Já tenho conta".
  - "Prisma PDV" na boas-vindas e no nome sob o ícone (`app.json`).
  - 3 testes de tela novos.
  - Driver `--producao`, que exige `--fisico`, para agir em `br.com.pdv.mobile`.
  - Roteiro [play-console-teste-interno.md](play-console-teste-interno.md).
- **Validado:**
  - **Local:** mobile 79 arquivos / 655 testes. Na primeira execução, com a máquina carregada, 2 arquivos falharam de forma intermitente; a repetição passou inteira. Typecheck OK.
  - **CI externo** [44205778279](https://github.com/romulosutil/prisma-pdv-app/actions/runs/44205778279) em `8ab08c3`: **success**.
- **AAB 0.1.18** (`builds/`, ignorado pelo git):
  - `pdv-producao-0.1.18-aab.aab`, sha256 `8dbab22e…d5c9`;
  - pacote `br.com.pdv.mobile`, targetSdk 36, minSdk 24;
  - certificado de upload `8B:86:81:63:…:D9:40`, igual ao da chave do usuário;
  - bundle verificado com a API de produção (PASS).

  O AAB 0.1.17 (sha256 `c0e642cb…`) foi substituído e **não deve ser enviado**.
- **Aparelho** (Samsung SM-S938B, Android 17; pacote de produção contra a API de produção, conta própria "Loja Teste M4" criada pelo usuário com o código recebido por e-mail):
  - **Cadastro real:** concluído pelo usuário. Comprova a entrega de e-mail da produção e o contrato de cadastro (**relato do usuário + aparelho**).
  - **0.1.17, via driver/ADB:**
    - abrir caixa (R$ 100), vender R$ 50 em dinheiro, entrada R$ 20, sangria R$ 15 e retirada R$ 5: **PASS**;
    - fechamento feito pelo usuário na mão;
    - venda offline **não executada pelo driver** (ver achados). O usuário declarou que o modo avião funciona: **relato do usuário**, não teste.
  - **0.1.18:** instalada por cima da 0.1.17 sem perda: conta, venda e caixa preservados. Rótulo "Prisma PDV" conferido no APK. As telas novas do onboarding só têm teste automatizado, sem conferência no aparelho, porque a conta já existia.
  - **API de produção (HTTP pelo console, só leitura):** 1 conta e 1 loja; caixa com troco 10000, esperado 15000 e contado 15000, fechado; movimentos suprimento 2000, sangria 1500 e retirada 500, um de cada; 1 venda concluída de 5000. Valores e IDs únicos batem com o aparelho, **sem duplicação**.
- **Achados de ferramenta (corrigidos ou contornados):**
  - (a) Com a câmera permitida, o leitor ao vivo impede a leitura de tela pelo `uiautomator`. Durante os fluxos a permissão foi retirada e depois restaurada (`granted=true` conferido).
  - (b) Com ADB por Wi-Fi, o modo avião derruba o próprio ADB e deixou o aparelho offline. O driver agora recusa `airplane on` em conexão sem fio (`conexao_sem_fio`, com teste; 57 testes do driver passam).
  - (c) Os fluxos avulsos exigem os saldos esperados por `--param` quando o caixa não está no estado padrão.
- **Versão, SHA e retorno:**
  - App 0.1.18 (19), commit `8ab08c3`.
  - API de produção em `f2fb3bc` (`codex/pdv-deploy`).
  - Retorno da API: restaurar o backup `pdv-pre-m4-reconciliacao-20261117`, mover `codex/pdv-deploy` para `1cd184f` e implantar (CP 156). Agora a produção tem os dados da conta de teste, que o retorno apagaria.
  - Retorno do app: no teste interno, publicar de novo uma versão anterior exige versionCode maior; o caminho é uma correção nova.
- **Pendências (usuário):** seguir [play-console-teste-interno.md](play-console-teste-interno.md):
  1. criar o app "Prisma PDV";
  2. enviar `pdv-producao-0.1.18-aab.aab` ao teste interno;
  3. conferir o certificado de upload;
  4. preencher conteúdo do app e segurança de dados;
  5. montar a lista com os e-mails dos 1–3 lojistas;
  6. mandar o link de opt-in.

  Depois, confirmar com um lojista a instalação pela Play e o cadastro real.
- **Observação:** no Samsung, o app instalado por ADB tem outra assinatura que a da Play. Para instalar pela Play nele, desinstale antes.
- **Próximo passo:** ações do usuário no Console e confirmação com um testador (fecha o M4); depois o M5.

## CP 158 — Escopo do MVP ampliado e aceite parcial do usuário (17/11/2026)

- **Referência:** continua o [CP 157](#cp-157-m4-versao-0118-de-producao-conferida-no-samsung-pronta-para-o-teste-interno-17112026). Reescreve o caminho de [prompts por sessão](prompts-sessoes-entrega.md).
- **Decisões do usuário nesta sessão (17/11/2026), tipo de evidência: relato e aceite do usuário:**
  1. **Venda offline na produção: aceita como comprovada** (era "relato, não teste" no CP 157). Segue sem teste de aparelho pelo driver; E1 a repete por cabo USB.
  2. **Onboarding 0.1.18:** zerar a conta de teste da produção e refazer o cadastro para conferir as telas novas. **Não executado:** apaga dados na produção e exige a confirmação do alvo (1 conta, 1 loja, 1 venda, 1 caixa) e backup; fica na E1.
  3. **Instalação pela Play:** só depois do app pronto (depois da E4). O lojista disponível será testador enquanto o piloto roda sem cobrança.
  4. **Cobertura de dispositivos:** fora do MVP; o usuário testa pessoalmente. F13 com dois Androids segue no backlog.
  5. **F16/F17 sem aparelho** (políticas deslogado, resposta manual, conteúdo do JSON no destino, expiração real de 1 h): **aceitas com a cobertura por teste automatizado** (`pilotoSuporteExportacao.test.ts` e correlatos). O usuário pediu para marcar.
  6. **Toast de licença:** precisa de solução (ver abaixo).
  7. **Aceite humano:** o usuário pediu para registrar. Registrado **somente o aceite dos itens 1, 4 e 5 acima**, nos limites descritos. **Não é aceite do MVP nem da matriz F01–F17 inteira**, que continua para o M5. Itens `[ ]` do roadmap não foram marcados: o toast segue sem confirmação no aparelho.
- **Novo escopo obrigatório do MVP (decisão do usuário):**
  1. **Cobrar o cliente final por Mercado Pago, InfinitePay e Stone** (antigas P3 e P4), agora sessões **E3** e **E4**, antes da Play.
  2. **Leitura completa de produtos por EAN** (antigo bloco 12, que estava no backlog), agora **E2**, com fontes de catálogo incorporadas ao plano pago e o custo calculado.
  3. Reordenação: E1 (toast e conta zerada), E2, E3, E4, fim do M4 (Console e instalação pela Play) e M5.
  - **Riscos registrados:** InfinitePay não tem sandbox e a Stone depende de aprovação de parceiro; a resposta deles pode atrasar o MVP. Se um provedor não liberar acesso, o recurso não é anunciado como integrado e a decisão volta ao usuário. Rascunhos das mensagens em [contato-provedores.md](contato-provedores.md), **nada enviado**.
- **Toast "Não foi possível atualizar a licença" (construído e validado localmente; causa no aparelho NÃO confirmada):**
  - A suspeita de resposta inválida de `GET /assinatura` foi descartada por teste de integração temporário com a API real (cobrança desligada, conta com e sem assinatura): `sincronizar()` resolve sem erro.
  - **Causa provável (reproduzida em teste):** ao voltar ao primeiro plano, `_layout.tsx:137` (licença) e `_layout.tsx:145` (saídas pendentes e sync) rodam juntos. O sync liga `bloquearAlteracoes(true)` por instantes; se a resposta da licença chega nessa janela, `armazenamentoEscopo.gravar` lança um `Error` simples, o `catch` de `assinatura.ts` relança (só `ErroBackend` é tratado) e o toast aparece, com o app Online.
  - **Correção:** `ErroAlteracaoBloqueada` (nova classe, mesma mensagem) em `armazenamentoEscopo.ts`; `AssinaturaServico.sincronizar` registra no diagnóstico (`licença não gravada: troca de conta ou sync em andamento`) e engole só esse erro, pois nada foi gravado e o próximo sync renova. Outros erros inesperados seguem gerando o toast.
  - **Teste novo:** `apps/mobile/test/assinaturaForeground.test.ts` (3 casos; o principal falhava antes). Typecheck mobile sem erros; `assinaturaForeground`, `assinatura` e `assinaturaEscopo` 18/18; suíte mobile completa em série **80 arquivos, 658/658**. Revisado pelo orquestrador. CI externo ainda não executado para este commit.
  - **Hipótese alternativa não corrigida:** `src/release/relogio.ts` guarda em `carregamentoHora ??=` uma promise rejeitada e nunca a reexecuta, então uma falha transitória de leitura envenena o relógio. Não explica sozinha um toast só na licença. A E1 deve ler o diagnóstico do aparelho e, se o toast persistir, tratar esta.
  - **Impacto:** muda o runtime do app, então precisa de versionCode maior (0.1.19, na E1). A API não muda.
- **Pesquisa de catálogo (fontes oficiais e amostra pequena):** [pesquisa-catalogo-ean.md](pesquisa-catalogo-ean.md).
  - **Lista da public-apis:** só o Open Food Facts consta no README. "API de Produtos (Seu Negócio na Nuvem)" foi achada por sondagem de domínio, sem termos nem SLA; "API GTIN (Open Source Community Brasil)" não foi localizada; SI5 Global só em um fork; DotCompany em lista nenhuma.
  - **Amostra de 20 EANs (enviesada para marcas grandes, não substitui a amostra de 100):** DotCompany 19/20; Open Food Facts 8/20 (acertou alimentos e bebidas, 0% em limpeza, higiene e bazar); Seu Negócio na Nuvem 2/20 com nome; SI5 e Cosmos não medidos.
  - **Preços verificados:** DotCompany pré-paga R$ 0,04 por consulta com resultado, recarga mínima R$ 169, cadastro com CNPJ. SI5 Global: grátis 30/dia; Básico R$ 39,90 com cupom (R$ 59,90 de lista); planos acima de R$ 199,99. Cosmos: preço **não verificado**.
  - **Custo (premissas minhas, a validar):** com a DotCompany, 150 consultas externas por loja/mês custam R$ 6,00 (12% de R$ 49,90; 24% com cupom de 50%); 600 consultas custam R$ 24,00, o que inviabiliza a margem com cupom sem compartilhar o catálogo.
  - **Conflito principal:** os termos da DotCompany parecem proibir redistribuir o dado a terceiros e exigem apagar ao encerrar, o que colide com o `catalogo_ean` compartilhado. O Open Food Facts exige atribuição e Share-Alike (ODbL), ponto jurídico em aberto.
  - **Recomendação:** catálogo próprio, Open Food Facts, DotCompany, SI5 grátis. Contratar só a DotCompany, depois de resposta escrita sobre cache compartilhado; enquanto isso, cache por loja.
  - **Decisões do usuário listadas na seção 6 do documento.** Os preços da oferta vigente (R$ 49,90, cupom de 50%) vêm de [assinatura-unica-e-cupons.md](assinatura-unica-e-cupons.md), não da grade de três planos antiga.
- **Arquivos:** `docs/prompts-sessoes-entrega.md` (E1–E4), `docs/roadmap-app-completo.md` (R6, backlog), `docs/contato-provedores.md`, `docs/pesquisa-catalogo-ean.md`, `apps/mobile/src/dados/armazenamentoEscopo.ts`, `apps/mobile/src/servicos/assinatura.ts`, `apps/mobile/test/assinaturaForeground.test.ts`.
- **Limites:** nenhum deploy, nenhum build novo, nenhuma alteração na produção ou no aparelho; nenhum contato enviado a provedores; nenhuma fonte de catálogo contratada; causa do toast não confirmada no Samsung; aceite humano só parcial.
- **Próximo passo:** E1 (confirmar a limpeza da conta de teste, gerar a 0.1.19, refazer o cadastro e ler o diagnóstico do toast). Em paralelo, o usuário decide as fontes de catálogo (seção 6 da pesquisa) e autoriza o envio das mensagens aos provedores.

<a id="cp-159-pacote-escalavel-de-melhorias-de-design-ux-ui-visual-e-branding-17112026"></a>

## CP 159 — Pacote escalável de melhorias de design, UX, UI, visual e branding (17/11/2026)

- **Data e etapa:** 17/11/2026, 22h35 (America/Sao_Paulo). Planejamento transversal de Design System, UX, UI, Visual e Branding; continua o [CP 158](#cp-158-escopo-do-mvp-ampliado-e-aceite-parcial-do-usuario-17112026), sem alterar runtime, API, banco, APK ou a ordem E1–E4 vigente.
- **Estado:** análise completa e pacote arquitetural escalável construídos e validados documentalmente; sem alteração em código de execução; aguarda alinhamento humano sobre as escolhas abertas antes da implementação.
- **Construído:** [pacote-melhorias-design.md](pacote-melhorias-design.md) estruturado de baixo para cima em seis camadas:
  0. **Branding, assets e voz:** identificação de placeholders padrão de fábrica do Expo em `apps/mobile/assets/*` (`icon.png`, `splash-icon.png`, `android-icon-*`), especificação do ícone/marca Prisma PDV em duas direções (Noite & Manga vs Solar), kit Play Store, estilização de `apps/api/src/rotas/paginasPublicas.ts` e glossário canônico ("Entrada de troco", ocultação de `cofre_deposito`/`reforco_troco`, `rotuloPapel`, `<CodigoCurto>` e alinhamento com o Plano Único `Pro` de `assinatura-unica-e-cupons.md`).
  1. **Design tokens em 3 camadas:** arquitetura `primitivos → semânticos → componentes` retrocompatível em `packages/shared/src/tokens.ts`, ajuste de contraste WCAG AA de `ink3` (`#6B6883` → `#5C5973` sobre `surface`/`surface2`), inventário de ~18 valores hex/rgba hardcoded, espaçamentos nomeados, unificação tipográfica (`tema/index.ts` → `@pdv/shared`), novas categorias (`movimento`, `borda`, `opacidade`, `camada`, `janela`) e mapeamento Dark Mode ready.
  2. **Átomos:** auditoria e especificação de `Texto` (hifenização e `maxScale`), `Dinheiro`, `Icone`, `Ilustra` responsiva, `Botao`, unificação triplicada de `BotaoIcone` (`BotaoRedondo`), `Chip` semântico, `StatusPill` estendido, `Interruptor` e novos átomos (`Divisor`, `Skeleton`, `CodigoCurto`).
  3. **Moléculas:** evolução de `Campo` (`fundo`, `multiline`, contador), consolidação de 3 `CampoBusca` duplicados, família monetária unificada (`CampoPreco` no lugar de `decimal-pad` + `TecladoNumerico` compacto adaptativo), `Banner` com `sucesso`, gesto de arrastar + botão fechar em `BottomSheet`, `ListaPaginada` compacta e novas moléculas (`Cartao`, `CartaoSelecao`, `EstadoVazio`, `SeletorData`).
  4. **Espaçamentos, organismos e layout adaptativo:** correção do bug de `gap: 0` em `TelaBase` (observado em `equipe.tsx` e `usuarios.tsx`), correção de `BarraInferior` em `font_scale 2.0` + `360dp`, correção do selo `"Leitor ativo"` em `Scanner` quando permissão é `null`, e base para `NavigationRail` / 2 colunas em `>= 840dp`.
  5. **7 jornadas ponta a ponta e ondas W0–W4:** revisão completa consolidando achados físicos de CPs 112, 118, 119, 123, 130, 131, 143, 144, 151 e ruptura "Duas Gerações" (telas v0.1 vs R1–R5), mais roadmap de execução em ondas `W0–W4`.
- **Arquivos:** `docs/pacote-melhorias-design.md`, `docs/checkpoints-roadmap.md` e `docs/roadmap-app-completo.md`. Alterações anteriores na árvore (`CP 158`) integralmente preservadas.
- **Validações:** inspeção estática direta de `packages/shared/src/{tokens,planos}.ts`, `apps/mobile/src/tema/*`, `apps/mobile/src/componentes/*`, telas/rotas em `apps/mobile/app/*` e `apps/mobile/src/telas/*`, `apps/mobile/assets/*` e `apps/api/src/rotas/paginasPublicas.ts`; scorecards registrados (`Nielsen 25/40` em design review nativo; `Audit Native 12/20`); `git diff --check` e conferência de links em execução na etapa final.
- **Limitações/pendências:** entrega puramente documental e de planejamento; nenhum item `[ ]` do roadmap foi concluído; nenhuma captura nova no Android nem teste de execução de runtime foi rodado nesta análise.
- **Próximo passo:** alinhar com o usuário as três decisões abertas (direção do ícone Prisma PDV na Onda W0, encaixe das ondas W0–W4 frente às sessões E1–E4 e inclusão de Fiado direto no Checkout) antes de iniciar a implementação da onda autorizada.

<a id="cp-160-prototipo-interativo-v2-design-system-marca-e-7-jornadas-17112026"></a>

## CP 160 — Protótipo interativo v2.0 (Design System, marca e 7 jornadas) (17/11/2026)

- **Data e etapa:** 17/11/2026, 22h56 (America/Sao_Paulo). Prototipagem visual e funcional interativa do pacote de design antes de qualquer alteração no código de produção; continua o [CP 159](#cp-159-pacote-escalavel-de-melhorias-de-design-ux-ui-visual-e-branding-17112026).
- **Estado:** protótipo construído e validado localmente (sintaxe JS, renderização das 26 telas/7 sheets/5 vistas, `impeccable detect` e inspeção estática); aguarda revisão e aprovação visual do usuário antes de alterar runtime (`apps/mobile`, `packages/shared`, `apps/api`).
- **Construído:**
  - Studio Workbench modular em [docs/prototipo-v2/index.html](prototipo-v2/index.html) (`estilos.css`, `icones.js`, `telas-core.js`, `telas-gestao.js`, `workbench.js`) compatível com abertura direta via `file://` e zero dependências externas.
  - Artefato HTML autônomo em arquivo único (`prototipo-prisma-pdv-v2.html` na pasta de artefatos da sessão) com o mesmo Studio completo embutido e compatível com CSP estrita.
  - Cinco áreas navegáveis: **0. Marca & Play Store** (Direção A Noite & Manga vs Direção B Solar Balcão, Adaptive Mono Android 13+, banner 1024×500 e prévia de `paginasPublicas.ts`), **1. Tokens (3 Camadas)** (Primitivos → Semânticos Claro/Escuro → Componentes, correção AA `#5C5973` e eliminação de hex hardcoded), **2. Átomos & Moléculas** (catálogo de 53 ícones SVG 24×24, 8 ilustrações e componentes >= 48dp), **3. Protótipo Navegável** (26 telas ponta a ponta nas jornadas J1–J7 + 7 BottomSheets interativas com alternância ao vivo para `390×844`, `F18 · 360×640 + Fonte 2x` e `Tablet 960×660` com `NavigationRail` e 2 colunas no Vender), e **4. Antes × Depois & Ondas W0–W4**.
- **Arquivos:** `docs/prototipo-v2/estilos.css`, `docs/prototipo-v2/icones.js`, `docs/prototipo-v2/telas-core.js`, `docs/prototipo-v2/telas-gestao.js`, `docs/prototipo-v2/workbench.js`, `docs/prototipo-v2/index.html`, `docs/checkpoints-roadmap.md` e `docs/roadmap-app-completo.md`. Protótipo histórico `docs/prototipo/*`, alterações anteriores (`CP 158`) e código de produção integralmente preservados sem modificações.
- **Validações:** `node --check` passou nos 4 módulos JS; smoke-test em Node confirmou renderização de todas as 26 telas, 7 sheets e 5 vistas sem exceções e ausência de trailing whitespace; verificação `new Function` no script embutido do artefato único (`145.895` bytes); `impeccable detect --json` retornou `[]` com código de saída `0` tanto em `docs/prototipo-v2/index.html` quanto no artefato único.
- **Limitações/pendências:** validação realizada em ambiente web/Node sem execução em aparelho Android físico; nenhum item `[ ]` do roadmap foi marcado `[x]`; implementação das ondas W0–W4 em runtime permanece bloqueada até aprovação visual do protótipo e escolha das 3 decisões abertas pelo usuário.
- **Próximo passo:** aguardar feedback visual do usuário sobre o protótipo v2.0 (Direção A vs B da marca, inclusão de Fiado direto no Checkout P3 e ordem de execução W0–W4 junto às sessões E1–E4) para então iniciar a onda autorizada.

## CP 159 — Decisões de 17/11: só fontes gratuitas, sem contato com provedores, plano simplificado (17/11/2026)

- **Referência:** continua o [CP 158](#cp-158-escopo-do-mvp-ampliado-e-aceite-parcial-do-usuario-17112026). O CP 158 foi commitado em `af7866f` e enviado ao remoto (autorizado pelo usuário), sem CI externo ainda.
- **Decisões do usuário (relato do usuário):**
  1. **Catálogo: só fontes gratuitas.** DotCompany, SI5 Global e Cosmos ficam fora.
  2. **Não contatar provedores.** Tudo pela documentação pública; o que a documentação não proíbe nem exige como regra é tratado como permitido. Os rascunhos de [contato-provedores.md](contato-provedores.md) **não serão enviados**.
  3. **Zerar a conta de teste da produção: confirmado.** Alvo: 1 conta, 1 loja, 1 venda, 1 caixa.
  4. **Commit e push autorizados.**
  5. **Foco em validar pagamento e fazer o MVP funcionar, sem escopo complexo.** As sessões E1–E4 e as P1–P5 foram trocadas por quatro prompts (N1–N4) em [prompts-sessoes-entrega.md](prompts-sessoes-entrega.md); P1, P2 e P5 e as fontes pagas ficam depois do MVP.
  6. **Há outro agente trabalhando em design** ([pacote-melhorias-design.md](pacote-melhorias-design.md)). Pagamento e catálogo começam pelo servidor; telas só depois desse pacote.
  7. Trabalho pesado vai para subagentes Opus 5.5; o orquestrador (Sonnet 5.5) revisa.
- **Pagamentos (pesquisa em documentação pública de 17/11, revisada pelo orquestrador; nenhuma API chamada, nenhum provedor contatado):** [pesquisa-pagamentos.md](pesquisa-pagamentos.md).
  - **Mercado Pago:** único caminho completo sem parceria. Pix por `POST /v1/orders`, webhook com assinatura HMAC, consulta da order, estorno por API, OAuth por lojista e **sandbox que aprova Pix sem dinheiro**. Entra primeiro (N2).
  - **InfinitePay:** Checkout com link de Pix e cartão pelo handle ou chave do lojista; o aviso não é assinado, então a confirmação é sempre pela consulta `payment_check`. **Sem sandbox:** testar exige R$ 1,00 real, com autorização. Estorno só no app da InfinitePay (manual identificado). Entra em N3.
  - **Stone:** sem caminho sem parceria (exige programa de parceiros e homologação). Fica como **confirmação manual identificada**. **InfiniteTap:** o resultado volta só ao aparelho; fica como "confirmado no aparelho".
  - **Point do Mercado Pago:** só se o usuário tiver ou quiser um Point Smart ou Pro; teste com terminal virtual.
  - **Lacuna no código:** o pagamento só tem meio, provedor (`infinitepay`, `mercadopago` ou vazio) e valor; faltam identificador externo e estado da cobrança, e a Stone não está no enum.
  - **Não verificado:** taxas do Mercado Pago e do Checkout da InfinitePay; se o app OAuth precisa de revisão antes de produção; se `payer.email` aceita e-mail genérico da loja; se o aviso do nosso app recebe os pedidos de todos os lojistas sem configuração extra; se `payment_check` funciona para transações do InfiniteTap; tolerância de horário na assinatura do aviso. Nenhum dos três documenta aviso de toda transação da conta.
- **Catálogo gratuito (construído e validado localmente, subagente Opus revisado pelo orquestrador):**
  - Cascata: catálogo próprio, Open Food Facts, Open Beauty Facts e Open Products Facts (mesma API v2, sem chave). Orçamento total de 2 s, teto de 1,2 s por fonte, parada na primeira resposta com nome, falha parcial tolerada e cache negativo de 10 min só quando todas respondem "não conheço". O 404 "different product type" vira dica e o servidor pula para a base certa. Só nome, marca e conteúdo nas novas fontes, sem imagem. Limite de 300 consultas/hora por loja mantido.
  - Contrato: `FonteCatalogoSchema` ampliado, `atribuicao` (texto, `ODbL-1.0`, URL) com default `null`, compatível com respostas e caches antigos. Sem migração (coluna `text`).
  - **Licença (documentação das bases):** ODbL para a base, DbCL para o conteúdo e CC BY-SA para imagens; uso comercial permitido com atribuição obrigatória e share-alike; `User-Agent` identificado e 15 leituras por minuto por IP. A atribuição precisa aparecer na tela (N1).
  - **Testes:** `catalogoEan.test.ts` (API e mobile) e `ean.test.ts` (shared). Reexecutados pelo orquestrador: typecheck shared, API e mobile sem erros; API `catalogoEan` e `zerarContaTesteProducao` 52/52; mobile `catalogoEan` 37/37. O subagente relatou API completa 641/641 e shared 173/173 (não reexecutadas).
  - **Impacto:** a API precisa de deploy. O app 0.1.18 recusa as fontes novas e cai no cadastro manual, sem travar; para aproveitá-las é preciso novo AAB (0.1.19).
  - **Não verificado:** cobertura real das bases novas em EANs brasileiros (a única sondagem veio sem nome); amostra de 100 produtos; latência a partir do servidor; se o share-alike alcança o `catalogo_ean` misto; lacuna de atribuição quando duas lojas confirmam um nome sobre um registro externo (a fonte vira `proprio` e a atribuição some, mas marca e conteúdo do OFF permanecem); cache negativo por instância.
- **Script para zerar a conta de teste (construído e validado localmente; nada executado em produção):**
  - `scripts/zerar-conta-teste-producao.sql`, `apps/api/test/zerarContaTesteProducao.test.ts` e o procedimento [zerar-conta-teste-producao.md](zerar-conta-teste-producao.md).
  - Transação única, com travas: banco `pdv`, exatamente 1 conta, nome da loja e contagens de lojas, vendas e caixas iguais aos parâmetros. `DELETE` em 27 tabelas, sem `TRUNCATE`. Preserva `drizzle.__drizzle_migrations`, `catalogo_ean` e `limites_auth`, conferindo a impressão digital das duas primeiras antes e depois. Idempotente (com 0 contas, aborta sem alterar).
  - Testes: 10/10 em PGlite, com recusa por nome errado, contagem divergente, 2 contas e outro banco, sem apagar nada. Reexecutado pelo orquestrador junto com o catálogo (52/52).
  - **Riscos:** sem `psql` nesta máquina, o bloco `\if` do psql só foi testado de forma simulada, e o cenário PostgreSQL real não rodou, então falta ensaiar o script em banco descartável antes da produção; não cancela cliente ou assinatura em gateway externo; dados locais do Android precisam ser limpos pelo usuário; sequências não reiniciam; `limites_auth` preservado pode atrasar tentativas repetidas de cadastro.
- **Limites:** nenhum deploy, build, chamada à produção ou ao aparelho; CI externo pendente para este commit; aceite humano continua parcial.
- **Próximo passo:** N1 (revisar e integrar, ensaiar e rodar o script com backup, gerar a 0.1.19 e conferir no aparelho), depois N2, N3 e N4.

<a id="cp-161-n1-producao-zerada-api-implantada-e-0119-com-atribuicao-18112026"></a>

## CP 161 — N1: produção zerada, API implantada e 0.1.19 com atribuição (18/11/2026)

- **Data e etapa:** 18/11/2026, 00h00 (America/Sao_Paulo). Sessão N1 de [prompts-sessoes-entrega.md](prompts-sessoes-entrega.md); continua o [CP 159](#cp-159-decisoes-de-1711-so-fontes-gratuitas-sem-contato-com-provedores-plano-simplificado-17112026). Numeração: o CP 160 é o protótipo de design do outro agente, ainda sem commit.
- **Estado:** avanço parcial. Base revisada e integrada; produção zerada; API implantada. **Faltam** AAB e APK 0.1.19, instalação no Samsung, onboarding, fluxos USB, diagnóstico do toast e bipagem de 5 produtos.
- **Autorizações do usuário nesta sessão:** backup e limpeza da conta de teste, backup e deploy da API, desinstalar o app no aparelho; atribuição como linha mínima na tela atual, porque o pacote de design não está integrado (só protótipo, sem commit nem CI) e ficou fora da 0.1.19.
- **1. Revisão do CP 159 (subagente Opus revisado pelo orquestrador):** sem defeito que derrube a rota ou vaze entre lojas. Corrigido, cada um com teste que falhava antes:
  - User-Agent padrão sem contato → `PrismaPDV/0.1 (contato público do produto)`; `OFF_USER_AGENT` continua com prioridade;
  - `tipo in FONTE_DO_TIPO` aceitava "constructor" → `Object.hasOwn`;
  - texto de atribuição redundante → "Dados do Open Food Facts, sob a Open Database License" (bases irmãs: "…, um projeto Open Food Facts, …");
  - URL da atribuição aceitava `javascript:`/`intent:` → só https.
  - **Riscos registrados, não corrigidos:** orçamento de 2 s apertado para higiene/limpeza (404 com dica no OFF ~0,95 s + Open Beauty Facts ~1,0 s medidos da máquina local; se estourar, cai no cadastro manual); o app 0.1.18 registra `resposta_invalida` para as fontes novas e trata como "não achou"; antes de um retorno da API para antes de `ff43d05`, apagar de `catalogo_ean` as linhas `open_beauty_facts`/`open_products_facts`. Trava proposta para tabelas novas não previstas no script de limpeza fica no backlog.
- **2. Ensaio do script com psql real (subagente Opus):** PostgreSQL/psql 17.11 oficial (binários EDB) em cluster local descartável, banco `pdv`, 13 migrações aplicadas pelo `migrate()` da API e conta semeada pelo fluxo real da API. Sucesso (código 0, 27 tabelas a 0, migrações, `catalogo_ean` e `limites_auth` com hash igual) e recusas sem apagar nada: já zerado, loja errada, contagem divergente, parâmetro ausente, 2 contas, banco `pdv_outro` (todos código 3). **Defeito do procedimento:** o comando com `-f scripts/...` e `$DATABASE_URL` não roda em nenhum contêiner (o `pdv-api` não tem psql nem `scripts/`); procedimento reescrito para o console do `pdv-postgres` com transferência em base64 e conferência de sha256. Heredoc sem aspas quebra `$zerar$`.
- **3. Produção zerada (validado externamente, console do EasyPanel):**
  - antes (só leitura): PostgreSQL 17.12, banco `pdv`, 1 conta, loja "Loja Teste M4", 1 venda, 1 caixa, 13 migrações, catálogo 0;
  - backup `pdv-pre-n1-zerar-conta-teste-20261118`: Success, 13,6 kB;
  - parar o `pdv-api` foi recusado pela revisão automática de permissões; seguido o caminho alternativo do procedimento (sem tráfego: nenhum aparelho em uso);
  - script transferido com sha256 `77ac44d1…40c8ad` (igual ao do repositório, 261 linhas), executado com os parâmetros confirmados: `NOTICE: Conta de teste removida: loja "Loja Teste M4", 1 loja(s), 1 venda(s), 1 caixa(s)… migrações intactas (13); catalogo_ean intacto (0)`, `COMMIT`, código 0; arquivo temporário removido;
  - depois: 0 contas, lojas vazio, 0 vendas, 0 caixas, 0 usuários, 0 sessões, 13 migrações; `/saude` 200.
- **4. CI:** [44222764792](https://github.com/romulosutil/prisma-pdv-app/actions/runs/44222764792) em `8526cc0` **falhou**: `zerarContaTesteProducao.test.ts` nunca tinha rodado com PostgreSQL real e o pool do cliente recusava o `BEGIN`/`COMMIT` do script (`UNSAFE_TRANSACTION`, 8 falhas). Correção: no modo PostgreSQL, o teste roda o script numa conexão única, como o psql (vermelho sem a correção e verde com ela no PostgreSQL 17.11 local; PGlite 10/10). [44223566539](https://github.com/romulosutil/prisma-pdv-app/actions/runs/44223566539) em `d393e1e`: **success**.
- **5. API implantada (validado externamente):** backup `pdv-pre-n1-deploy-d393e1e-20261118` Success (10,1 kB); `codex/pdv-deploy` avançado de `f2fb3bc` para `d393e1e` por fast-forward; implantação do `pdv-api` concluída no histórico do painel; `verificar-operacao.mjs` 7/7 PASS (`builds/operacao-producao-n1-20261118.json`); `/catalogo/ean/...` sem sessão 401. A cascata do catálogo com sessão ainda não foi exercida na produção (fica para a bipagem no aparelho).
- **6. App 0.1.19 (versionCode 20), construído e validado localmente:** linha de atribuição tocável (abre a página do produto, `accessibilityRole="link"`, área ≥ 44 dp) no formulário pela câmera e no cadastro rápido, só quando a fonte é externa. Texto na tela: "Dados do Open Food Facts, sob a Open Database License (ODbL-1.0)". Teste novo `sugestaoAtribuicao.test.ts` (6 casos, inclusive render). Também inclui a correção do toast do CP 158.
- **Validações locais (em série, um worker):** typecheck shared, API e mobile sem erros; shared 17 arquivos 173/173; API (PGlite) 55 arquivos 641/641; mobile 81 arquivos 665/665.
- **Commits:** `8526cc0` (0.1.19, atribuição, correções do catálogo, procedimento) e `d393e1e` (teste em conexão única), enviados à branch atual.
- **Retorno da API:** restaurar `pdv-pre-n1-deploy-d393e1e-20261118`, mover `codex/pdv-deploy` para `f2fb3bc` e implantar, apagando antes as linhas das fontes novas em `catalogo_ean` (item 1).
- **Próximo passo:** usuário gera o AAB 0.1.19 (senhas da chave); conectar o Samsung por cabo USB; desinstalar, instalar e refazer o cadastro; fluxos, venda offline, diagnóstico do toast e bipagem de 5 produtos.

<a id="cp-162-reconstrucao-visual-do-prototipo-v21-balcao-autentico-17112026"></a>

## CP 162 — Reconstrução visual do Protótipo v2.1 (Balcão autêntico e 14 ilustrações 3D) (17/11/2026)

- **Data e etapa:** 17/11/2026, 23h41 (America/Sao_Paulo). Reconstrução visual completa do protótipo após avaliação do usuário sobre o v2.0 (*"Esse design me parece bem inferior"*); corrige o [CP 160](#cp-160-prototipo-interativo-v2-design-system-marca-e-7-jornadas-17112026) preservando o [CP 161](#cp-161-n1-producao-zerada-api-implantada-e-0119-com-atribuicao-18112026) e sem alterar código de produção.
- **Estado:** protótipo v2.1 construído e validado localmente em web/Node; aguarda revisão e aprovação visual do usuário antes de tocar `apps/mobile`, `packages/shared` ou `apps/api`.
- **Diagnóstico da regressão do CP 160 corrigido neste marco:** o v2.0 havia perdido a tipografia `Bricolage Grotesque` + `Inter`, trocado as superfícies planas `#F4F2EE` (`16/24dp` sem bordas nem sombras) e botões em pílula `#FFC933` por caixas com borda de painel SaaS, omitido a `BarraInferior` de 5 colunas com `Vender` central flutuante, substituído as 14 ilustrações "aquarela 3D" por vetores chapados e desenhado marca e topo escuros desconexos do Design System Balcão.
- **Construído:**
  - `docs/prototipo-v2/ilustracoes.js`: extração fiel das 14 ilustrações originais de `docs/prototipo/Ilustra.dc.html` (`scanner`, `cesta`, `moedas`, `tap`, `pix`, `produto`, `check`, `offline`, `recibo`, `lanterna`, `loja`, `pausa`, `busca`, `grafico`) com prefixação automática de IDs SVG.
  - `docs/prototipo-v2/estilos.css`: restauração exata dos raios (`8/16/24/999`), escala tipográfica (`Bricolage Grotesque 44/32/24px` + `Inter`, referenciando `@expo-google-fonts` locais), superfícies `#F4F2EE` sem borda, pílulas `999px` em `#FFC933`, `BarraInferior` 5 colunas com FAB `Vender` `-22px`, visor `#0D0B1A` com bokeh/cantoneiras/laser, `NavigationRail` no Tablet (`960px`), Modo Noturno e responsividade F18 (`360×640 + fonte ampliada`).
  - `docs/prototipo-v2/icones.js`: 56 ícones SVG `24×24` alinhados aos traços de `AppVender`/`AppInicio`/`Main.dc.html`, wordmark `Prisma.` + ícone 3D aquarela nas direções A (`Noite & Manga`) e B (`Solar Balcão`) e monocromático Android 13+.
  - `docs/prototipo-v2/{telas-core,telas-gestao,workbench}.js` e `index.html`: 26 telas (`J1–J7`), 7 `BottomSheets` (incluindo teclado `Avulso`), tela cheia `#0E7A40` de venda concluída, elevação visual das telas R1–R5 (`Estoque`, `Fiado`, `Relatórios`, `Equipe`) ao padrão Balcão e Studio editorial branco (`#FFFFFF`).
  - Artefato único autônomo `prototipo-prisma-pdv-v2.html` (`480.665` bytes) com `Bricolage Grotesque 700/800` embutida em base64 e zero `<link>` externos (CSP-safe).
- **Arquivos:** `docs/prototipo-v2/{ilustracoes.js,estilos.css,icones.js,telas-core.js,telas-gestao.js,workbench.js,index.html}`, `docs/checkpoints-roadmap.md` e `docs/roadmap-app-completo.md`. Produção (`apps/`, `packages/`, `scripts/`) e protótipo histórico (`docs/prototipo/`) intactos.
- **Validações:** `node --check` nos 5 arquivos JS passou (`0`); smoke-test em Node renderizou todas as 26 telas, 7 sheets, 14 ilustrações sem colisão de ID e 5 vistas sem exceções; trailing whitespace `NONE`; `new Function` validou o JS embutido no artefato único (`ICONS=56`, `ILUSTRAS=14`); `impeccable detect --json` saiu com código `0` em ambos (`[]` em `docs/prototipo-v2/index.html`; `2` avisos apenas informativos `advisory: true` `shape-assembled-illustration` nos SVGs `200×200` do bundle único).
- **Limitações/pendências:** validação web/Node (sem captura física em Android); nenhum `[ ]` do roadmap marcado `[x]`.
- **Próximo passo:** aguardar avaliação visual do usuário no protótipo v2.1 para definir direção da marca (`Dir. A` vs `Dir. B`), inclusão de Fiado direto no Checkout (`P3`) e início das ondas W0–W4 após N1–N4.

<a id="cp-163-aprofundamento-do-prototipo-v22-impeccable-ui-ux-pro-max-32-telas-18112026"></a>

## CP 163 — Aprofundamento do Protótipo v2.2 (/impeccable + /ui-ux-pro-max + 32 telas) (18/11/2026)

- **Data e etapa:** 18/11/2026, 00h01 (America/Sao_Paulo). Aprofundamento do protótipo interativo da v2.1 ([CP 162](#cp-162-reconstrucao-visual-do-prototipo-v21-balcao-autentico-17112026)) para v2.2 com `/impeccable` e `/ui-ux-pro-max`, alinhado às decisões de produto dos [CP 159](#cp-159-pacote-escalavel-de-melhorias-de-design-ux-ui-visual-e-branding-17112026) e [CP 161](#cp-161-n1-producao-zerada-api-implantada-e-0119-com-atribuicao-18112026), sem alterar código de produção.
- **Estado:** construído e validado localmente (web/Node + `impeccable detect`); aguarda avaliação e aprovação visual do usuário antes de tocar `apps/`, `packages/` ou `scripts/`.
- **Construído:**
  - `docs/prototipo-v2/icones.js`: marca esculpida em `<=5` `<path>` contínuos por SVG em 3 direções (`noite`, `solar`, `aquarela`), Adaptive Mono Android 13+ em `fill-rule="evenodd"`, wordmark `Prisma.` e 62 ícones stroke-2 (adicionados `qrCode`, `whatsapp`, `desfazer`, `margem`, `linkExterno`, `maquininha`).
  - `docs/prototipo-v2/estilos.css`: superfície elevada `--surface-elev` (`#FFFFFF` Claro / `#252142` Noturno) para botões/pílulas/chips/inputs em cards noturnos, clamps anti-estouro (`ds-clamp-2`, `ds-truncate`, `is-compact-num`), movimento intencional com `prefers-reduced-motion: reduce`, estilos do gráfico 7d, simulador de máscara Android e `.app-toast-undo-btn`.
  - `docs/prototipo-v2/{telas-core,telas-gestao,workbench}.js` e `index.html`: expansão de 26 para **32 telas** (`J1–J7`) e 7 `BottomSheets`, adicionando `vender-busca`, `pagar-dividir`, `pagar-tap` (recuperação anti-cobrança dupla + Stone manual), `pagar-pix-pago` (`#0E7A40`), recibo completo com QR/WhatsApp em `sucesso`, `caixa-vendas` (acordeão), `produto-novo` (shimmer + atribuição `ODbL-1.0` tocável `>=44dp` + margem Custo/Venda + fardos `+6/+12/+24`), `relatorios` (gráfico 7d interativo + Top 4) e `caixa-sync` com barra progressiva animada; Toast com `Desfazer`, simulador de máscara (`Squircle`, `Circular`, `Gota`), matriz WCAG (12 pares Claro/Noturno >= `4.5:1`), preservador cirúrgico de scroll e modo `Dados Extremos (Harden)`.
  - `docs/pacote-melhorias-design.md`: Seção 10 adicionada documentando o aprofundamento v2.2; Seções 1–9 preservadas.
  - Artefato único autônomo `prototipo-prisma-pdv-v2.html` (`533.598` bytes) com `Bricolage Grotesque 700/800` inline base64 e zero `<link>` ou `<script src>` externos.
- **Arquivos:** `docs/prototipo-v2/{icones.js,estilos.css,telas-core.js,telas-gestao.js,workbench.js,index.html}` (`ilustracoes.js` preservado com as 14 aquarelas 3D originais), `docs/pacote-melhorias-design.md`, `docs/checkpoints-roadmap.md` e `docs/roadmap-app-completo.md`. Produção e `docs/prototipo/` intactos.
- **Validações:** `node --check` nos 5 módulos JS passou (`0`); smoke-test VM + simulação interativa em Node validou todas as 32 telas, 7 sheets, 14 ilustrações (`117` IDs únicos), 62 ícones, 3 direções × 3 máscaras Android, 3 viewports (`padrao`, `f18`, `tablet`), `escuro`, `harden`, e fluxos `Desfazer`, `Dividir`, `Tap recovery`, `Pix pago` e `Novo produto`; `TRAILING_WS=NONE`; `new Function` validou o JS embutido no artefato; `impeccable.cmd detect --json` saiu com código `0` e `[]` (zero achados e zero avisos) tanto em `docs/prototipo-v2/index.html` quanto em `prototipo-prisma-pdv-v2.html`.
- **Limitações/pendências:** validação web/Node (sem captura física em Android); nenhum `[ ]` marcado `[x]` no roadmap.
- **Próximo passo:** aguardar aprovação visual do usuário sobre a direção da marca (`Dir. A`, `Dir. B` ou `Dir. C`), Fiado direto no Checkout (`P3`) e início das ondas `W0–W4` após `N1–N4`.

<a id="cp-164-n2-servidor-do-pix-mercado-pago-construido-e-testado-com-provedor-simulado-18112026"></a>

## CP 164 — N2: servidor do Pix Mercado Pago construído e testado com provedor simulado (18/11/2026)

- **Data e etapa:** 18/11/2026, 18h49 (America/Sao_Paulo). Sessão N2 de [prompts-sessoes-entrega.md](prompts-sessoes-entrega.md); segue a [pesquisa de pagamentos](pesquisa-pagamentos.md), o [CP 101](#cp-20261110-101-google-play-planos-e-integracoes-definidos), o [CP 103](#cp-20261110-103-escolha-da-maquininha-pelo-lojista-decidida) e o R6 do roadmap. Os CPs 162 e 163 são do agente de design, ainda sem commit, e foram preservados.
- **Estado:** avanço parcial. Servidor **construído e validado localmente** com o provedor simulado. **Falta** a validação com a conta de teste do Mercado Pago: a variável `MP_TESTE_ACCESS_TOKEN` não está definida na máquina, e só o usuário pode defini-la. Também faltam as telas (QR e conexão), bloqueadas até o pacote de design ser integrado. Nenhuma chamada real ao Mercado Pago, nenhum deploy, nenhum valor real.
- **Escopo seguido (mínimo da documentação):**
  - **Credencial:** o lojista informa o próprio access token do Mercado Pago, sem OAuth e sem parceria. Opcionalmente informa também a assinatura secreta do webhook da aplicação dele.
  - **Armazenamento:** os dois ficam só no servidor, cifrados com AES-256-GCM, com a chave `PDV_PAGAMENTOS_CHAVE` do ambiente. Nenhuma rota, log ou evento devolve o token.
  - **Sem a chave no ambiente:** as rotas de pagamento respondem 503 `pagamentos_indisponiveis`, e a API sobe normalmente (a produção não tem a chave).
  - **Pix:** `POST /v1/orders`, com `X-Idempotency-Key` fixo por pagamento (`pdv-pix-<uuid>`), `external_reference` igual ao id do pagamento da venda, expiração `PT30M` (mínimo da documentação) e o mesmo corpo salvo e reenviado em toda nova tentativa.
  - **Confirmação:** sempre por `GET /v1/orders/{id}`, nunca pelo corpo do aviso e nunca por valor. Exige `processed`/`accredited`, o mesmo id de pedido, o mesmo `external_reference` e o valor pago exatamente igual ao esperado.
  - **Webhook:** `POST /webhooks/pdv-mercadopago/:conexaoPublicaId`. Valida o HMAC-SHA256 do manifesto `id:<data.id em minúsculas>;request-id:…;ts:…;`, com comparação em tempo constante; assinatura ausente, inválida ou sem segredo cadastrado → 401. Sem janela de `ts`: um aviso repetido só gera outra consulta, sem efeito.
  - **Detalhes da documentação conferidos em 18/11** (fontes em [n2-pix-mercadopago.md](n2-pix-mercadopago.md)): valores como texto com duas casas; cancelamento `POST /v1/orders/{id}/cancel` com 409 `cannot_cancel_order` quando o pedido já foi pago; webhook configurado por aplicação, sem `notification_url` por pedido; `APRO` aprova o Pix no modo de teste; a conta precisa de chave Pix cadastrada.
- **Construído:**
  - **Código:** `apps/api/src/pagamentos/{cifrador,assinaturaWebhook,mercadoPago}.ts`, `apps/api/src/servicos/cobrancasPix.ts`, `apps/api/src/rotas/pagamentos.ts`, `apps/api/src/jobsPagamentos.ts`.
  - **Migração 0013:** tabelas `conexoes_pagamento`, `cobrancas_pagamento` e `eventos_cobranca_pagamento`. As duas primeiras têm índices únicos para conexão ativa por loja, chave de idempotência e id do pedido; a de eventos é a auditoria, sem token, segredo nem QR.
  - **Integração no sync:** o pagamento `pix` + `mercadopago` só é aceito com uma cobrança `paga` da mesma loja e da mesma venda, com o mesmo valor, troco 0, sem alerta de estorno e ainda não vinculada. O vínculo é feito na mesma transação da venda.
  - **Código novo de recusa:** `pagamento_nao_confirmado`.
  - **Sem mudança:** pagamento manual (`provedor: null`), Tap e os demais provedores.
  - **Script de limpeza:** `scripts/zerar-conta-teste-producao.sql` passa a cobrir as três tabelas novas.
  - **Testes:** `apps/api/test/{pagamentosPix,mercadoPagoUnidade}.test.ts`, `apps/api/test/provedorMercadoPagoSimulado.ts` e `packages/shared/test/pagamentosPixContrato.test.ts`.
  - **Homologação:** `scripts/homologar-mercadopago-pix.mts`, fora do CI. Lê só `MP_TESTE_ACCESS_TOKEN`, cria um Pix `APRO`, aguarda `paga` pela nossa API, sincroniza a venda e grava `builds/n2-mercadopago-pix-homologacao.json` sem token nem QR.
  - **Documentação:** [n2-pix-mercadopago.md](n2-pix-mercadopago.md) e `apps/api/README.md`, só com os nomes das variáveis.
- **Estados da cobrança:**
  - `criando` → `aguardando` ou `erro_provedor` (nova tentativa com a mesma chave).
  - `aguardando` → `paga` | `divergente` | `expirada` | `cancelada`.
  - `expirada`/`cancelada` → `paga_tardia` | `divergente`.
  - `paga`, `paga_tardia` e `divergente` são finais, e as gravações são condicionadas ao estado lido, então nunca regridem.
  - Estorno ou contestação vistos depois da confirmação viram alerta para o dono, e a cobrança com alerta não pode ser usada em venda.
- **Casos de falha tratados, todos com teste e provedor simulado:**
  - aviso duplicado e fora de ordem;
  - valor divergente, para mais e para menos;
  - pedido com outro id e a mesma referência;
  - pagamento tardio, após expirar ou após cancelar;
  - venda abandonada (cancelamento, inclusive quando o pedido já foi pago no provedor);
  - aviso perdido, com reconciliação pela consulta do app (no máximo a cada 3 s) e pela tarefa a cada 30 s, com espera crescente após a expiração e após falhas, `Retry-After` no 429 e parada 24 h depois da expiração;
  - isolamento entre lojas e conexão só pelo dono;
  - reconexão sem perder cobranças pendentes;
  - avisos repetidos com limite de consultas;
  - webhook, consulta, tarefa e cancelamento simultâneos;
  - duas sincronizações simultâneas da mesma venda, que geram um único vínculo.
- **Revisão (orquestrador + revisor Opus independente):** nenhum defeito grave em dinheiro, assinatura ou isolamento. Oito achados médios e baixos foram corrigidos, cada um com teste que falhava antes da correção:
  - cobranças presas ao desconectar ou reconectar;
  - consultas sem fim;
  - corrida que apagava o alerta de estorno;
  - cobrança estornada ainda aceita na venda;
  - avisos repetidos sem limite;
  - robustez da tarefa;
  - duas conexões simultâneas resultando em 500;
  - índice do webhook.
  - **Limite:** a corrida de duas conexões simultâneas só ocorre de verdade no PostgreSQL do CI; o PGlite executa uma transação por vez.
- **Validações locais (em série, um worker), sobre o código final:** typecheck shared, API e mobile sem erros; shared 18 arquivos 175/175; API (PGlite) 57 arquivos 704/704; mobile 81 arquivos 665/665. O teste de migrações passa a esperar 14 migrações. **CI** [44374367044](https://github.com/romulosutil/prisma-pdv-app/actions/runs/44374367044) em `6df115b` (PostgreSQL isolado): **success**; deploy não executado (só roda na `main`).
- **NÃO VERIFICADO (depende da conta de teste):**
  - o fluxo completo com credencial de teste;
  - se a credencial de teste é aceita na consulta e no cancelamento (a documentação diverge);
  - o tempo da aprovação `APRO`;
  - a presença de `total_paid_amount` no Pix pago;
  - uma assinatura real do Mercado Pago (não há vetor oficial de teste);
  - `GET /users/me` com o token.
- **Esclarecimento ao usuário (18/11):** a integração é com o Mercado Pago **de cada lojista**. Cada loja conecta a própria conta, e o dinheiro cai na conta dela. A credencial pedida ao usuário serve só para a validação em ambiente de teste, sem dinheiro. O caminho OAuth ("Conectar com Mercado Pago") continua possível como evolução, para o lojista não precisar criar uma aplicação no painel de desenvolvedor.
- **Decisões pendentes do usuário:**
  - o e-mail enviado em `payer.email` (variável `PDV_MP_PAYER_EMAIL`; sem ela, a cobrança responde 503 `pagador_nao_configurado` em vez de inventar um endereço);
  - a chave `PDV_PAGAMENTOS_CHAVE` e o deploy, só com autorização.
- **Limitações:**
  - sem estorno por API;
  - uma cobrança em `erro_provedor` cujo pedido possa ter sido criado durante um timeout não é procurada no provedor, porque a documentação não traz busca;
  - o app precisa aguardar `paga` antes de concluir a venda;
  - telas ainda não feitas.
- **Próximo passo:**
  1. O usuário define `MP_TESTE_ACCESS_TOKEN` no ambiente da máquina (Access Token de teste, conta com chave Pix), sem colar na conversa.
  2. Rodar `scripts/homologar-mercadopago-pix.mts` e registrar a evidência.
  3. Depois da integração do pacote de design: o QR na tela de pagamento e a tela de conexão do lojista.
  4. Deploy só com autorização.

<a id="cp-165-n2-conectar-com-mercado-pago-oauth-no-servidor-e-gateways-do-lojista-18112026"></a>

## CP 165 — N2: "Conectar com Mercado Pago" (OAuth) no servidor e gateways do lojista (18/11/2026)

- **Data e etapa:** 18/11/2026 (America/Sao_Paulo). Sessão N2; continua o [CP 164](#cp-164-n2-servidor-do-pix-mercado-pago-construido-e-testado-com-provedor-simulado-18112026).
- **Decisões do usuário nesta sessão:**
  - **Gateways do lojista:** tudo sobre Mercado Pago, InfinitePay, Stone, PicPay e outros existe para o lojista integrar os próprios gateways de forma simples. O dinheiro cai na conta do lojista, e o produto não recebe nem intermedeia valores. Registrado em [prompts-sessoes-entrega.md](prompts-sessoes-entrega.md) (decisões, tabela e N2) e no R6 do roadmap.
  - **OAuth agora:** "Conectar com Mercado Pago" por OAuth passa a ser o caminho do lojista. O token colado fica como alternativa avançada e caminho de teste.
- **Estado:** servidor do OAuth **construído e validado localmente** com o Mercado Pago simulado. Nada commitado antes deste registro. Sem chamada real ao Mercado Pago, sem deploy e sem tela.
- **Construído:**
  - **Módulos:** `apps/api/src/servicos/{conexoesMercadoPago,oauthMercadoPago}.ts` e `apps/api/src/rotas/oauthMercadoPago.ts`.
  - **Migração 0014:** tabela `estados_oauth_pagamento` e colunas de modo, tokens cifrados, validade, versão e renovação em `conexoes_pagamento`.
  - **Script de limpeza e testes:** a limpeza cobre a tabela nova; testes em `apps/api/test/oauthMercadoPago.test.ts`.
  - **Homologação:** OAuth incluído em `scripts/homologar-mercadopago-pix.mts`.
  - **Documentação:** [n2-pix-mercadopago.md](n2-pix-mercadopago.md), com o fluxo, as variáveis e o que o dono da plataforma configura uma única vez no painel do Mercado Pago.
- **Fluxo:**
  1. O dono inicia em `POST /pagamentos/mercadopago/oauth/inicio`. O `state` tem 32 bytes, é guardado só como hash, é de uso único, ligado à loja e ao dono, e vale 10 min; o PKCE é S256, com o verificador cifrado.
  2. O lojista autoriza na página do Mercado Pago.
  3. O retorno público `GET /pagamentos/mercadopago/oauth/retorno` consome o `state` de forma atômica e troca o código em `POST /oauth/token`. Os tokens do lojista são guardados cifrados.
  4. A página de retorno não reflete nada da URL e tem CSP `default-src 'none'`. O código e o `state` não aparecem nos logs, e há teste para isso.
- **Renovação:**
  - Tarefa por hora, 30 dias antes do vencimento, com espera crescente quando falha.
  - O token de renovação gira a cada uso e é gravado com versão; só uma renovação roda por vez.
  - Só o 401 dispara renovação e nova tentativa, que reutiliza a mesma chave de idempotência; um 403 vira falha comum.
  - `invalid_grant` marca a conexão como "reautorização necessária" sem regredir as cobranças.
  - Desconectar durante uma renovação não grava tokens de volta.
- **Webhook da plataforma:** `POST /webhooks/pdv-mercadopago`, assinado com o segredo da aplicação da plataforma. Acha a cobrança pelo id do pedido e confirma com o token da loja dona da cobrança; o `user_id` do corpo nunca decide. `mp-connect` só agenda uma conferência.
- **Variáveis (só nomes):** `PDV_MP_CLIENT_ID`, `PDV_MP_CLIENT_SECRET`, `PDV_MP_REDIRECT_URI`, `PDV_MP_WEBHOOK_SECRET`, `PDV_MP_OAUTH_PKCE` e `PDV_MP_OAUTH_TEST_TOKEN` (este recusado em produção). Sem elas, o OAuth responde 503 `oauth_indisponivel` e a API sobe normalmente.
- **Revisão (orquestrador + revisor Opus independente):** dois achados médios corrigidos, cada um com teste que falhava antes da correção:
  - tokens regravados após a desconexão;
  - renovação disparada por qualquer 403.

  Também foram corrigidos os achados baixos e as lacunas de teste: `mp-connect` forjável, perda do token girado identificada, tarefa presa, estados antigos sem limpeza, leitura do `invalid_grant`, caso entre lojas, 401 na criação e logs.
- **Risco aceito no MVP:** um dono mal-intencionado pode enviar o próprio link de autorização a outra pessoa e ligar a conta dela à loja dele. O efeito se limita a criar cobranças que pagam para essa pessoa, sem acesso a dados nem a tokens. Mitigação futura: mostrar ao dono a conta conectada.
- **Validações locais (em série) sobre o código final:** typecheck shared, API e mobile sem erros; shared 18 arquivos 175/175; API (PGlite) 58 arquivos 729/729; mobile 81 arquivos 665/665. Migrações: 15. **CI:** [44388565569](https://github.com/romulosutil/prisma-pdv-app/actions/runs/44388565569) em `fdba155` **falhou** no PostgreSQL. Foram 10 testes de renovação: um `Date` passado dentro de `sql` bruto, que o postgres.js recusa e o PGlite aceitava. A correção passou o instante como texto `::timestamptz`, em `20f0490`. [44389654210](https://github.com/romulosutil/prisma-pdv-app/actions/runs/44389654210) em `20f0490`: **success**. Deploy não executado.
- **NÃO VERIFICADO (depende da aplicação real e de contas de teste):**
  - o fluxo OAuth com um vendedor de teste;
  - o `test_token`;
  - se a configuração do PKCE bate com a do painel;
  - se o `APRO` aprova com o token OAuth;
  - se os pedidos criados com o token de cada lojista geram aviso no webhook da plataforma (a reconciliação cobre se não gerarem);
  - o conteúdo do `mp-connect`;
  - os itens que já estavam pendentes no CP 164.
- **Próximo passo:**
  1. **Você cria uma única vez a aplicação da plataforma** no painel de desenvolvedor do Mercado Pago: endereço de retorno https, webhook `/webhooks/pdv-mercadopago` com o evento Order, e PKCE conforme `PDV_MP_OAUTH_PKCE`.
  2. **Você cria um vendedor de teste** e informa as credenciais da aplicação no ambiente, sem colar na conversa.
  3. O OAuth precisa de um endereço https público: um túnel para a API local ou um deploy de homologação, este só com autorização.
  4. Depois disso, rodar a homologação.
  5. As telas esperam o pacote de design.

<a id="cp-166-mvp-redefinido-como-play-aberta-e-prompts-reduzidos-a-tres-19112026"></a>

## CP 166 — MVP redefinido como Play aberta e prompts reduzidos a três (19/11/2026)

- **Data:** 19/11/2026, 00h26, America/Sao_Paulo. Continua o [CP 165](#cp-165-n2-conectar-com-mercado-pago-oauth-no-servidor-e-gateways-do-lojista-18112026).
- **Decisão do usuário:** o MVP é o app **publicado na Google Play e aberto a todos**, com 3 lojistas ajudando a melhorar. Exige as funções de PDV prometidas, os pagamentos integrados do lojista e a **cobrança da assinatura no app**. A cobrança pode estrear em modo gratuito por configuração e ser ligada depois. Execução por um Opus orquestrador com vários subagentes.
- **Construído:** [prompts-sessoes-entrega.md](prompts-sessoes-entrega.md) reescrito com 3 prompts:
  1. **Produto completo:** direção visual, InfinitePay, Play Billing com modo gratuito, manuais identificados, integração do design, telas de pagamento e paywall, versão, deploy e pagamentos de R$ 1,00 no aparelho.
  2. **Publicar na Play:** regra do teste fechado, ficha, assinatura com testador de licença e lançamento gradual.
  3. **Rodada do MVP:** repetível, com monitoramento, correções, ligar a cobrança e aceite.
  As regras caíram para 6. P1 (Play Billing) e P2 (publicação aberta) passam a fazer parte do MVP. A regra "não mexer em telas até o pacote de design estar integrado" vira a ordem das ondas do prompt 1.
- **Atenção:** se a conta da Play for pessoal e criada depois de 13/11/2023, a produção pode exigir teste fechado com 12 testadores por 14 dias. O prompt 2 confere a regra atual antes de orientar.
- **Limites:** somente documentação, sem código, deploy ou ação em aparelho. As alterações sem commit da sessão de design (CPs 162 e 163 e a linha de F18 no roadmap) foram preservadas.
- **Complemento no mesmo dia (Console lido pelo agente no Chrome do usuário e respostas do usuário):** conta da Play **pessoal**, criada em 29/10/2026, sem apps, com perfil para pagamentos sem forma de recebimento; status de comerciante e registro do pacote pendentes. Isso exige **teste fechado com 12 testadores por 14 dias**, e o usuário vai juntar 12 conhecidos. O teste fechado passou para o **início do prompt 1**, com o AAB atual. Decisões: design **B · Solar Balcão**; fiado no checkout (P3) no backlog; comerciante com o CNPJ do usuário, se aceito na conta pessoal, senão só Brasil; cobrança **Free + Pago**, estreando gratuita, com as regras ainda em definição; Mercado Pago e InfinitePay integrados, Point só se for Smart ou Pro, Stone e outras manuais identificadas.
- **Próximo passo:** sessão nova em Opus 5.5 com o prompt 1, começando pelo app e pelo teste fechado no Console.

<a id="cp-167-etapa-0-ativos-da-play-store-roteiro-de-teste-fechado-e-auditoria-de-lacunas-19112026"></a>

## CP 167 — Etapa 0: ativos da Play Store, roteiro de teste fechado e auditoria de lacunas (19/11/2026)

- **Data e etapa:** 19/11/2026, 01h26 (America/Sao_Paulo). Etapa 0 do Prompt 1 (`docs/prompts-sessoes-entrega.md`), continua o [CP 166](#cp-166-mvp-redefinido-como-play-aberta-e-prompts-reduzidos-a-tres-19112026).
- **Decisões confirmadas pelo usuário nesta sessão:**
  1. **Etapa 0 (AAB inicial):** gerar agora o AAB `0.1.19` (`versionCode 20`, com o usuário digitando a senha do keystore no terminal) para enviar ao Teste Fechado, mantendo `packages/shared` e `apps/mobile` limpos na `0.1.19` até a geração desse AAB.
  2. **Etapa 1b (Free + Pago):** deixar limites e preço configuráveis no catálogo `PLANOS` (`packages/shared/src/planos.ts`), com **Free como padrão para todos** e **cobrança desligada por configuração no servidor** (`modo gratuito` como padrão).
  3. **Etapa 1c (Maquininhas e pagamentos):** aceitar cartão, Pix e tudo que for padrão de InfinitePay, Mercado Pago e Stone (Mercado Pago Pix + suporte opcional a Point Smart/Pro; InfinitePay Checkout Integrado com `payment_check` e estorno/InfiniteTap manuais identificados; Stone e outras maquininhas como confirmação manual identificada com o motivo documental).
- **Construído (sem alterar `packages/shared`, `apps/api` nem `apps/mobile` para preservar o build `0.1.19`):**
  - `scripts/gerar-assets-solar-balcao.mjs`: gerador reproduzível dos ativos da marca **B · Solar Balcão** (com flag `--apenas-play-store` para não tocar `apps/mobile/assets/` antes do AAB `0.1.19`).
  - `builds/play-store/` (ignorado pelo git): `icon-play-512.png` (`512×512` RGB opaco), `feature-graphic-1024x500.png` (`1024×500` RGB opaco) e duas capturas de telefone (`captura-01-inicio.png`, `captura-02-vender.png`, `780×1688` RGB).
  - [Roteiro completo de Teste Fechado no Play Console e Auditoria de Lacunas](play-console-teste-fechado.md): guia passo a passo para criação do app (`br.com.pdv.mobile`), verificação de desenvolvedor, ficha mínima, segurança dos dados, classificação, envio do AAB `0.1.19`, lista de testadores fora do repositório, mensagem curta com link de opt-in e inventário das lacunas em cadastro, primeira venda, caixa, estoque, fiado, equipe, lojas, relatórios, suporte e assinatura.
- **Validações:**
  - **Produção externa (`https://aladdin-pdv-api.jicnzg.easypanel.host`):** `node scripts/verificar-operacao.mjs` **7/7 PASS** (`/saude` 200 com `x-pdv-agora`, `/privacidade`, `/exclusao-de-conta` e `/termos` 200 HTML com `contato@prumo.services`, `/suporte/*` 401, `/dev/*` 404); `/auth/cadastro/configuracao` respondeu `{"versaoContrato":1,"verificacaoEmail":true,"verificacaoAntecipada":true}`.
  - **Cópia curta `C:/p`:** sincronizada sem divergência de arquivos contra `apps/mobile/{app,src}` e `packages/shared/src`.
  - **Ativos Play Store:** dimensões e modo RGB (sem transparência) verificados por Python PIL e inspeção visual direta de `icon-play-512.png` e `feature-graphic-1024x500.png`.
- **Pendências da Etapa 0 (dependem da ação do usuário):**
  - Gerar `builds/pdv-producao-0.1.19-aab.aab` (`pwsh scripts/build-android.ps1 -Perfil producao -Aab -Keystore ... -Alias ...`), criar o app no Play Console, publicar na faixa de Teste Fechado, digitar os 12+ e-mails dos testadores no Console e enviar a mensagem de opt-in.
  - Informar a **data em que o 12º testador entrar** para registrar aqui e calcular a data prevista (+14 dias corridos) para pedir acesso à produção.
- **Próximo passo:** usuário gera o AAB `0.1.19` e inicia o Teste Fechado; assim que o AAB estiver gerado (ou liberado pelo usuário para modificar o código), iniciar em paralelo a **Etapa 1** (`1a` InfinitePay + Point/Manual no Sync, `1b` Google Play Billing Free + Pago no servidor e pacotes).

<a id="cp-168-etapa-1-infinitepay-google-play-billing-e-manuais-no-servidor-19112026"></a>

## CP 168 — Etapa 1: InfinitePay Checkout Integrado, Google Play Billing (Free + Pago) e pagamentos manuais identificados no shared e na API (19/11/2026)

- **Data e etapa:** 19/11/2026, 02h10 (America/Sao_Paulo). Etapas 1a, 1b e 1c do Prompt 1 (`docs/prompts-sessoes-entrega.md`), continua o [CP 167](#cp-167-etapa-0-ativos-da-play-store-roteiro-de-teste-fechado-e-auditoria-de-lacunas-19112026) no branch `codex/pdv-homologacao-real` (sem commit ainda).
- **O que foi construído:**
  - **`@pdv/shared` (`packages/shared/src/`):**
    - `rotulos.ts` + exportação em `index.ts`: rótulos legíveis (`rotuloPapel`, `ROTULOS_TIPO_MOVIMENTO_CAIXA`, `rotuloTipoMovimentoCaixa`, `CATEGORIAS_MOVIMENTO_CAIXA`, `rotuloCategoriaMovimento`, `codigoCurto`, `MOTIVOS_CONFIRMACAO_MANUAL`).
    - `tokens.ts`: arquitetura de 3 camadas (**B · Solar Balcão**, `primitivos`, `semanticos` `claro`/`escuro`, `espacoTokens`, `layoutTokens`, `movimentoTokens`, `bordaTokens`, `opacidadeTokens`, `camadaTokens`, `janelaTokens`), `ink3: '#5C5973'`, estilo `codigo` e `maxScale` por estilo mantendo exportações legadas.
    - `planos.ts`, `assinatura.ts`, `licenca.ts`: planos configuráveis **Free + Pago** (`PLANOS_DISPONIVEIS = ['free', 'pro']`, `PLANO_PADRAO = 'free'`, `Free` gratuito 500 produtos / 1 aparelho / 1 operador / 1 loja / 90 dias sem limite de vendas e `Pro` a R$ 49,90 configurável via `configurarPlano`/`restaurarPlanosPadrao`).
    - `capacidades.ts` e `contrato.ts`: `PAGAMENTOS_INTEGRADOS_HABILITADOS = true`, `ProvedorPagamentoSchema` incluindo `'stone'` e `'outro'`, `ConfirmacaoPagamentoSchema` (`'manual' | 'integrado' | 'aparelho'`), metadados opcionais (`confirmacao`, `identificadorExterno`, `maquininha`) em `PagamentoVendaSchema`, schemas da InfinitePay (`ConectarInfinitePayReqSchema`, `ConexaoInfinitePaySchema`, suporte em `CriarCobrancaPixReqSchema`/`CobrancaPixSchema`) e schemas de Play Billing (`ConfirmarCompraPlayReqSchema`, `RestaurarCompraPlayReqSchema`, `ConfiguracaoCobrancaResSchema`).
  - **`@pdv/api` (`apps/api/src/` e `apps/api/drizzle/`):**
    - `db/schema.ts` e migração `drizzle/0015_remarkable_korvac.sql` (+ `scripts/zerar-conta-teste-producao.sql`): tabelas `detalhes_pagamentos_venda` e `assinaturas_play`, além de suporte a `infinitepay`, `stone`, `outro` e campos de link Checkout/NSU/slug.
    - **Etapa 1a (InfinitePay):** `pagamentos/infinitePay.ts`, `servicos/cobrancasInfinitePay.ts` e rotas `GET/PUT/DELETE /pagamentos/infinitepay/conexao`, criação idempotente / polling / cancelamento unificados em `/pagamentos/cobrancas*`, webhook `POST /webhooks/pdv-infinitepay/:conexaoPublicaId` que **nunca confia no payload recebido** e consulta sempre `POST /payment_check` no servidor, além da conciliação em `servicos/cobrancasPix.ts`.
    - **Etapa 1b (Google Play Billing):** `pagamentos/googlePlayBilling.ts`, `servicos/assinaturaPlay.ts`, `configuracao.ts` (`BILLING_PROVIDER` aceitando `'google_play'` inclusive em produção, com `'disabled'` como padrão sem alterar binário), rotas públicas `GET /assinatura/configuracao` e `POST /webhooks/pdv-google-play` (RTDN com ordenação por `eventTimeMillis` e idempotência), rotas privadas `POST /assinatura/google-play/confirmar` (validando e enviando acknowledge dentro de 3 dias), `/restaurar` e `/gratuito`, e criação inicial no plano `Free` quando `BILLING_PROVIDER=google_play` em `rotas/conta.ts`.
    - **Etapa 1c (`servicos/sync.ts`):** aceitação de pagamentos manuais identificados (`null`, `stone`, `outro` ou `confirmacao: 'manual'`, fora Tap), InfiniteTap confirmado no aparelho (`confirmacao: 'aparelho'` com `identificadorExterno`), e cobranças integradas validadas do Mercado Pago e InfinitePay, com persistência e round-trip de metadados em `detalhes_pagamentos_venda`.
- **Validações locais e resultados (todos em simulação/PGlite, sem deploy nem chamadas externas reais):**
  - `npm run typecheck --workspace=@pdv/shared` e `npm test --workspace=@pdv/shared`: **PASS**, 20 arquivos / 184 testes.
  - `npm run db:generate --workspace=@pdv/api`: **PASS**, migração `0015_remarkable_korvac.sql` gerada (35 tabelas no snapshot).
  - `npm run typecheck --workspace=@pdv/api` e `npm test --workspace=@pdv/api` (incluindo novas suítes `test/pagamentosInfinitePay.test.ts`, `test/assinaturaGooglePlay.test.ts` e expansão de `test/syncPagamentosManuais.test.ts`, com `vitest.config.ts` em `testTimeout: 15000` para suportar PGlite com 16 migrações em paralelo): **PASS**, **60/60 arquivos, 735/735 testes aprovados**.
- **Limitações / pendências:**
  - InfinitePay Checkout/`payment_check`, Google Play Developer API (`subscriptionsv2`) e RTDN ainda foram testados apenas contra provedores simulados locais; validação externa com R$ 1,00 real, licenças Google Play e deploy autorizado ficam após a Etapa 2/3.
  - Interface mobile e estilos das páginas públicas (Etapa 2) ainda não integrados.
- **Próximo passo:** executar a **Etapa 2** (`paginasPublicas.ts` + pacote visual **B · Solar Balcão**, correções F18/Etapa 0 e novas telas de maquininhas, Pix/Cartão MP & InfinitePay e assinatura Google Play Billing em `apps/mobile`).

<a id="cp-169-etapa-2-design-solar-balcao-maquininhas-pagamentos-e-play-billing-no-mobile-19112026"></a>

## CP 169 — Etapa 2: Design B · Solar Balcão, correções F18 e telas de maquininhas, pagamentos e Google Play Billing no mobile (19/11/2026)

- **Data e etapa:** 19/11/2026, 02h32 (America/Sao_Paulo). Etapa 2 do Prompt 1 (`docs/prompts-sessoes-entrega.md`), continua o [CP 168](#cp-168-etapa-1-infinitepay-google-play-billing-e-manuais-no-servidor-19112026) no branch `codex/pdv-homologacao-real` (sem commit ainda).
- **O que foi construído:**
  - **Onda W0 (Ativos e páginas públicas):** `scripts/gerar-assets-solar-balcao.mjs` executado gerando os ícones/splash **B · Solar Balcão** em `apps/mobile/assets/*.png`; `apps/api/src/rotas/paginasPublicas.ts` estilizado com a paleta Solar Balcão (`#F4F2EE`, `#FFFFFF`, `#14112B` e `@media (prefers-color-scheme: dark)`).
  - **Onda W1–W2 (Tokens, átomos e F18 `360dp + fontScale 2.0`):** `apps/mobile/src/tema/index.ts`, `Texto.tsx`, `TelaBase.tsx`, `BarraInferior.tsx`, `TecladoNumerico.tsx`, `Scanner.tsx`, `Banner.tsx`, `StatusPill.tsx`, `Campo.tsx`, `LinhaLista.tsx`; novos componentes `Cartao.tsx`, `CartaoSelecao.tsx`, `EstadoVazio.tsx`, `CodigoCurto.tsx` e `Divisor.tsx`; correções de responsividade/contraste/labels nas telas operacionais e onboarding (`criar-conta`, `entrar`, `pagamentos`, `planos`, `(tabs)/index`, `ajustes/index`, `ajustes/equipe`, `MovimentoDeCaixa`, `FecharCaixa`, `TurnosCaixa`, `DetalheVenda`, `Lojas`, `TelaDinheiro`, `TelaSucesso`).
  - **Onda W3–W4 (Maquininhas, pagamentos integrados/manuais e Play Billing UI):**
    - `apps/mobile/app/ajustes/maquininhas.tsx` e integração com `backend.ts`/`backendHttp.ts`: conexão OAuth Mercado Pago, handle InfinitePay e orientação explícita de Stone/Point/manuais.
    - `apps/mobile/src/telas/pagar/{TelaPix,PixDinamico,PixEstatico,TelaPixPago,TelaCartao,rotulos}.tsx` e persistência em `dados/{tipos,vendas,carrinhoDuravel,sqlite/checkoutSqlite}.ts`: Pix dinâmico MP/InfinitePay com QR e polling a cada 3s, checkout integrado InfinitePay para cartão/Pix e confirmação manual identificada (`stone`, `outro`, `InfiniteTap`) com NSU/motivo documental.
    - `apps/mobile/src/servicos/playBilling.ts` e atualização de `servicos/assinatura.ts`, `util/planos.ts`, `app/(onboarding)/planos.tsx`, `app/(tabs)/ajustes/assinatura.tsx` e `app/bloqueio.tsx`: planos Free + Pro com suporte a Google Play Billing, botão "Restaurar compra" e preservação de leitura/exportação em `suspensa`.
- **Validações locais (todos em simulação/testes automatizados, sem Android físico nem chamadas externas reais):**
  - `npx --workspace=@pdv/api vitest run test/paginasPublicas.test.ts`: **PASS**, 6/6 testes.
  - `npm run typecheck --workspaces`: **PASS** nos 3 workspaces (`@pdv/api`, `@pdv/mobile`, `@pdv/shared`).
  - `npm test --workspace=@pdv/mobile` (incluindo nova suíte `test/solarBalcaoEtapa2.test.ts` e atualização de `fase1Interface.test.ts`, `cupons.test.ts`, `util.test.ts`): **PASS**, **82/82 arquivos, 668/668 testes aprovados**.
- **Limitações / pendências:**
  - Falta gerar a versão `0.1.20` (`versionCode 21`), rodar a regressão conjunta nos 3 workspaces, sincronizar `C:/p`, commitar/enviar ao CI (Etapa 3) e validar em aparelho Android físico (F18 real, R$ 1,00 MP/InfinitePay, Play Billing com testador de licença).
- **Próximo passo:** executar a **Etapa 3** (`apps/mobile/app.json` em `0.1.20` / `21`, espelhamento `C:/p`, regressão completa dos 3 workspaces, `CP 170`, commit, `git push` e acompanhamento do CI).

<a id="cp-170-etapa-3-versao-0120-regressao-completa-e-preparo-ci-19112026"></a>

## CP 170 — Etapa 3: versão 0.1.20 (versionCode 21), sincronização de C:/p e regressão completa nos três workspaces (19/11/2026)

- **Data e etapa:** 19/11/2026, 02h39 (America/Sao_Paulo). Etapa 3 do Prompt 1 (`docs/prompts-sessoes-entrega.md`), continua o [CP 169](#cp-169-etapa-2-design-solar-balcao-maquininhas-pagamentos-e-play-billing-no-mobile-19112026) no branch `codex/pdv-homologacao-real`.
- **O que foi construído:**
  - `apps/mobile/app.json`: versão elevada para `"0.1.20"` (`versionCode: 21`).
  - `apps/api/vitest.config.ts`: ajuste de `testTimeout` e `hookTimeout` para `30_000` para suportar PGlite com 16 migrações abrindo/fechando banco em disco durante a execução paralela (`test/limitesAuth.test.ts`).
  - Cópia curta `C:/p`: sincronizada e conferida por SHA256 contra o repositório (`303` arquivos em `apps/mobile/{app,src,assets,config}` e `packages/shared/src` + `6` arquivos de configuração, sem obsoletos ou divergências).
- **Validações locais completas executadas após a edição final (ambiente local simulado/SQLite/PGlite, sem deploy, AAB ou dispositivo físico):**
  - `npm run typecheck --workspaces`: **PASS** nos 3 workspaces (`@pdv/api`, `@pdv/mobile`, `@pdv/shared`).
  - `npm test --workspace=@pdv/shared`: **PASS**, **20/20 arquivos, 184/184 testes**.
  - `npm test --workspace=@pdv/api`: **PASS**, **60/60 arquivos, 735/735 testes**.
  - `npm test --workspace=@pdv/mobile`: **PASS**, **82/82 arquivos, 668/668 testes**.
  - `node --test scripts/test/*.test.mjs`: **PASS**, **9/9 testes** (`0` falhos, `0` ignorados).
  - `python -B -m unittest discover -s scripts/test -p "test_*.py"`: **PASS**, **57/57 testes**.
  - `node scripts/homologar-local.mjs`: **OK** contra API local descartável (`Equipe F08` 37 PASS/1 SKIP, `Equipe F13` 25 PASS/1 SKIP, `Equipe troca de aparelho` 23 PASS/1 SKIP, `Gestão F14` 162 PASS/4 SKIP; `0` FAIL / `0` INCONCLUSIVO; SKIPs referentes aos limites conhecidos já registrados).
  - `git diff --check`: **PASS**.
- **Limitações / pendências (dependem de ação/autorização do usuário ou execução externa):**
  - CI remoto no GitHub Actions (`PDV CI and Deploy` em PostgreSQL 17 e container Docker) será disparado logo após o commit/push deste lote.
  - Deploy da API com a migração `0015_remarkable_korvac.sql` em homologação e produção (exige autorização do usuário e conferência de backup prévio).
  - Geração do AAB de produção `0.1.20` (`versionCode 21`) com a senha do keystore digitada pelo usuário no terminal (`scripts/build-android.ps1 -Perfil producao -Aab`).
  - Conexão do aparelho Android via USB e autorização para testes reais de R$ 1,00 (Mercado Pago OAuth + Pix, InfinitePay Checkout/InfiniteTap, Stone manual identificado) e conferência visual Solar Balcão / F18 no aparelho.
  - Registro da data de entrada do 12º testador no Teste Fechado no Play Console (para contabilizar os 14 dias antes do Prompt 2).
- **Próximo passo:** gravar commit no branch `codex/pdv-homologacao-real`, executar `git push`, rodar e acompanhar o CI no GitHub Actions (`PDV CI and Deploy`) e aguardar autorizações/ações do usuário para deploy, AAB `0.1.20` e testes reais no aparelho.

<a id="cp-171-modulo-nativo-play-billing-0121-e-deploy-producao-20112026"></a>

## CP 171 — Módulo nativo Play Billing (`PdvPlayBilling`), correção do bundle `0.1.21` e preparo de deploy em produção (20/11/2026)

- **Data e etapa:** 20–21/11/2026, 23h59–00h05 (America/Sao_Paulo). Blocos 1 e 2 pendentes do MVP (R7 módulo nativo Android Play Billing, decisões Free + Pago / Point, documentação `0013`–`0015`, build `0.1.21` e deploy autorizado após CI); continua o [CP 170](#cp-170-etapa-3-versao-0120-regressao-completa-e-preparo-ci-19112026) no branch `codex/pdv-homologacao-real`.
- **Decisões confirmadas pelo usuário (20/11/2026):**
  - **Modelo Free + Pago:** mantida a grade atual em `packages/shared/src/planos.ts` (`Free` gratuito com 500 produtos, 1 aparelho, 1 operador, 1 loja e 90 dias de visualização do histórico; `Pro` a R\$ 49,90/mês ilimitado, sempre configurável).
  - **Mercado Pago Point Smart/Pro:** não integrar Point API no MVP (manter MP Pix + InfinitePay + manuais identificados).
  - **Deploy remoto:** autorizado backup/promoção/deploy em homologação e produção após CI verde.
- **Estado:** código, build `0.1.21` (`versionCode 22`), CI remoto com PostgreSQL 17 e deploy autorizado em **produção** concluídos e validados externamente (`9763b82`). `pdv-api-homologacao` segue no deploy anterior aguardando acionamento manual no painel EasyPanel (`autoDeploy: false`).
- **Construído:**
  - **Módulo nativo Play Billing (`R7`):**
    - `apps/mobile/config/withPdvPlayBilling.js`: plugin de configuração Expo (`withAppBuildGradle`, `withAndroidManifest`, `withMainApplication`, `withDangerousMod`) que injeta de forma idempotente `com.android.billingclient:billing:7.1.1`, `<uses-permission android:name="com.android.vending.BILLING" />`, `PdvPlayBillingPackage` no `MainApplication.kt` e gera `PdvPlayBillingPackage.kt` + `PdvPlayBillingModule.kt` no pacote fixo `br.com.pdv.mobile.billing` (`comprarAssinatura`, `consultarComprasAssinatura`, `PendingPurchasesParams`, `ProductType.SUBS`, `setObfuscatedAccountId`, tratamento de fila de conexão, `USER_CANCELED`, `PENDING` e `invalidate`).
    - `apps/mobile/app.json`: versão elevada para `"0.1.21"` (`versionCode: 22`), inclusão de `"./config/withPdvPlayBilling"` e regras ProGuard (`-keep class com.android.billingclient.** { *; }` e `-keep class br.com.pdv.mobile.billing.** { *; }`).
    - `apps/mobile/test/playBillingNativoPlugin.test.ts`: 6 testes cobrindo idempotência de Gradle/Manifest/MainApplication, geração Kotlin, configuração do `app.json` e resolução automática de `NativeModules.PdvPlayBilling` em `playBilling.ts`.
  - **Correção de isolamento do bundle de release (achado no primeiro build da `0.1.21`):**
    - O `scripts/verificar-release-mobile.mjs` reprovou `"Simular pagamento recebido"` no `.hbc` porque `PixDinamico.tsx` (introduzido em `37761b6`) e `assinatura.tsx` referenciavam a constante importada `FERRAMENTAS_TESTE` em vez da condição literal inline que o Metro elimina no release conectado.
    - `apps/mobile/src/telas/pagar/PixDinamico.tsx`, `apps/mobile/app/(tabs)/ajustes/assinatura.tsx` e `apps/mobile/test/flagFerramentasTeste.test.ts`: substituídos pelo padrão inline `process.env.EXPO_PUBLIC_AMBIENTE === 'demo' && (__DEV__ || process.env.EXPO_PUBLIC_FERRAMENTAS_TESTE === '1')` e cobertos na suíte de guarda.
  - **Documentação `0013`–`0015` e workflow de deploy:**
    - `apps/api/README.md` e `docs/deploy-easypanel.md`: documentados apenas os nomes/placeholders das novas variáveis (`PDV_API_PUBLIC_URL`, `BILLING_PROVIDER=google_play`, `PDV_PLAY_*`) e rotas de InfinitePay e Google Play Billing (zero segredos no repositório).
    - `.github/workflows/pdv.yml`: adicionado input booleano opcional `deploy_producao` (padrão `false`) ao `workflow_dispatch` para promover o commit validado no PostgreSQL 17 para `codex/pdv-deploy` e acionar `EASYPANEL_DEPLOY_URL` somente quando autorizado.
- **Validações executadas e resultados:**
  - **CI remoto da `0.1.20` (`37761b6`):** `PDV CI and Deploy` run `44466931786` (`workflow_dispatch`, `2026-11-19T05:41:51Z`) concluído com **success**.
  - **Validações locais (`typecheck`, shared, API, scripts, Python driver e HTTP local):** `typecheck` (3 workspaces) **PASS**; `@pdv/shared` **20/20 arquivos, 184/184 testes PASS**; `@pdv/api` **60/60 arquivos, 735/735 testes PASS**; `scripts/test/*.test.mjs` **9/9 PASS**; `scripts/test/test_*.py` **57/57 PASS**; `node scripts/homologar-local.mjs` **OK** (`Equipe F08` 37 PASS/1 SKIP, `Equipe F13` 25 PASS/1 SKIP, `Equipe troca de aparelho` 23 PASS/1 SKIP, `Gestão F14` 162 PASS/4 SKIP).
  - **Suíte `@pdv/mobile` após a última edição (`PixDinamico.tsx` / `assinatura.tsx` / `flagFerramentasTeste.test.ts` / `withPdvPlayBilling.js`):** **83/83 arquivos, 676/676 testes PASS** (em `--maxWorkers=1`).
  - **Build Android conectado `0.1.21` (`pwsh scripts/build-android.ps1 -Perfil homologacao`):** `BUILD SUCCESSFUL in 6m 2s` sem avisos nos arquivos Kotlin de billing; APK `builds/pdv-homologacao-0.1.21.apk` (SHA256 `a22f006daf5b6f3d5dcb40b12b3d1e2a48a8a9e2c26ef61e6047fe0cf9644898`), `versionCode='22'`, `versionName='0.1.21'`, `sdkVersion:'24'`, `targetSdkVersion:'36'`, `uses-permission: name='com.android.vending.BILLING'`, assinatura v2 verificada, R8 mapping preservando `br.com.pdv.mobile.billing.PdvPlayBillingModule`; `scripts/verificar-release-mobile.mjs` **PASS** (`1899` fontes, `4.372.724` bytes, SHA256 `1d67b0e1b42f550df9d0a72a6fbb247c81a29c340c021282f667c5509c5df502`); confirmação no `.hbc` de ausência de `"Simular pagamento recebido"` e `"Relógio de teste"`.
  - **CI remoto e deploy autorizado em produção (`9763b82`):** `PDV CI and Deploy` run [`44858980655`](https://github.com/romulosutil/prisma-pdv-app/actions/runs/44858980655) (`workflow_dispatch`, `deploy_producao=true`) **success**: job `Types, tests and container` (`5m13s`, PostgreSQL 17 e imagem Docker) + job `Deploy validated main` (`7s`) promovendo `9763b820970e4e79346dd0ce34e0953625cc88ba` para `origin/codex/pdv-deploy` e acionando `EASYPANEL_DEPLOY_URL`.
  - **Validação externa da API de produção (`https://aladdin-pdv-api.jicnzg.easypanel.host`):**
    - `node scripts/verificar-operacao.mjs https://aladdin-pdv-api.jicnzg.easypanel.host builds/operacao-producao-cp171.json`: **7/7 PASS** (`/saude` 200 com `x-pdv-agora`, `/dev/relogio/avancar` 404, `/suporte/*` 401, `/privacidade`, `/exclusao-de-conta` e `/termos` 200 HTML);
    - `GET /assinatura/configuracao`: **200** `{"modoGratuito":true,"canal":"disabled","planoPadrao":"free","packageName":"br.com.pdv.mobile","skuProMensal":"prisma_pro_mensal"}`;
    - `GET /planos`: **200** com os planos `Gratuito` (`500` produtos, `1` aparelho/operador/loja, `90` dias) e `Pro` (`4990` centavos, ilimitado, até `3` lojas);
    - `GET /auth/cadastro/configuracao`: **200** (`versaoContrato: 1`, `verificacaoEmail: true`, `verificacaoAntecipada: true`);
    - `GET /pagamentos/infinitepay/conexao` e `GET /pagamentos/mercadopago/conexao`: **401** (`nao_autenticado`, confirmando rotas e migrações `0013`–`0015` ativas).
    - `GET https://aladdin-pdv-api-homologacao.jicnzg.easypanel.host/assinatura/configuracao`: **404** (`rota_nao_encontrada` — esperado porque `pdv-api-homologacao` tem `autoDeploy: false` e `EASYPANEL_DEPLOY_URL` aciona somente produção).
- **Limitações / pendências:**
  - Não houve clique no EasyPanel para `pdv-api-homologacao` nem disparo manual de backup pré-deploy via painel (a produção já estava zerada com `0` contas desde o [CP 161](#cp-161-n1-producao-zerada-api-implantada-e-0119-com-atribuicao-18112026) com backup `pdv-pre-n1-deploy-d393e1e-20261118` preservado, e as migrações `0013`–`0015` são puramente aditivas); recomenda-se atualizar `pdv-api-homologacao` no EasyPanel (com backup local antes) caso vá rodar testes físicos contra homologação antes de ir direto para produção.
  - Variáveis operacionais de produção para pagamentos integrados (`PDV_API_PUBLIC_URL`, `PDV_PAGAMENTOS_CHAVE`, `PDV_MP_PAYER_EMAIL`, credenciais OAuth/Webhook do Mercado Pago) e Play Billing (`PDV_PLAY_WEBHOOK_TOKEN`, `PDV_PLAY_SERVICE_ACCOUNT_JSON`, mantendo `BILLING_PROVIDER=disabled` até testar/ativar cobrança) precisam ser preenchidas no painel EasyPanel antes de testar R\$ 1,00 real ou assinatura Play.
  - Fluxo nativo real da Play Billing (`comprarAssinatura` / `consultarComprasAssinatura`) ainda não foi exercitado contra a Google Play Store real (aguarda AAB `0.1.21` no Console com produto/testador de licença).
  - Permanecem pendentes as etapas 3 e 4 do MVP (gerar AAB de produção `0.1.21` no terminal do usuário com a senha do keystore, homologação física por USB, R\$ 1,00 MP/InfinitePay, Console e Teste Fechado 12 testadores / 14 dias).
- **Próximo passo:** acionar o deploy de `pdv-api-homologacao` no painel EasyPanel (se desejar testar em homologação) e configurar as variáveis dos provedores no EasyPanel; gerar o AAB de produção `0.1.21` (`versionCode 22`) no terminal digitando a senha do keystore (`pwsh scripts/build-android.ps1 -Perfil producao -Aab -Keystore <caminho>.jks -Alias <alias>`) e iniciar o Teste Fechado + testes físicos por USB.

<a id="cp-172-fase-1-hardening-play-billing-compliance-0122-21112026"></a>

## CP 172 — Fase 1: Hardening de Play Billing / Compliance, oferta real no BillingClient e versão `0.1.22` (`versionCode 23`) (21/11/2026)

- **Data e etapa:** 21/11/2026 (America/Sao_Paulo). Fase 1 (Hardening de Play Billing / Compliance, R7 e preparação do AAB `0.1.22` para destravar os 14 dias do Teste Fechado), continua o [CP 171](#cp-171-modulo-nativo-play-billing-0121-e-deploy-producao-20112026) no branch `codex/pdv-homologacao-real`.
- **Decisões confirmadas pelo usuário (21/11/2026):**
  - **Nome do desenvolvedor para páginas legais e Play Console (`6759171071905571011`):** `Rômulo Sutil`.
  - **Serviços no EasyPanel (`http://31.97.170.105:3000/projects/aladdin`):** inspeção somente leitura confirmou que existem apenas `pdv-api` (branch `codex/pdv-deploy`, domínio `https://aladdin-pdv-api.jicnzg.easypanel.host/`) e `pdv-api-homologacao` (branch `codex/pdv-homologacao-real`, domínio `https://aladdin-pdv-api-homologacao.jicnzg.easypanel.host/`), ambos deste repositório `romulosutil/prisma-pdv-app`.
- **Estado:** código, build de validação local `0.1.22` (`versionCode 23`), CI remoto em PostgreSQL 17, deploy autorizado em **produção (`pdv-api`)**, backup pré-deploy de `pdv-postgres-homologacao` e deploy em **homologação (`pdv-api-homologacao`)** concluídos e validados externamente (`e37e140`). Geração do AAB `0.1.22` (`versionCode 23`) com a chave de upload e Teste Fechado no Play Console (`6759171071905571011`) aguardam o usuário.
- **Construído:**
  - **API (`@pdv/api`):**
    - `apps/api/src/rotas/assinatura.ts`: no `preHandler` `permitirCobranca`, bloqueia com `409 gerenciado_pela_google_play` as cinco rotas legadas (`POST /assinatura`, `POST /assinatura/trocar-plano`, `PUT /assinatura/cartao`, `POST /assinatura/cancelar`, `POST /assinatura/reativar`) quando `BILLING_PROVIDER=google_play`; protege `POST /webhooks/pdv-google-play` com `logLevel: 'warn'`, exigência obrigatória de `PDV_PLAY_WEBHOOK_TOKEN` quando `NODE_ENV=production` (`503 webhook_nao_configurado` se ausente) e comparação constante via `timingSafeEqual`.
    - `apps/api/src/pagamentos/googlePlayBilling.ts`: `lerRespostaSubscriptionsV2` passa a preferir `lineItems[0].latestSuccessfulOrderId` (com fallback para `latestOrderId`) e refina `emTesteGratis` avaliando `offerPhase.freeTrial` primeiro, descartando fases pagas (`introductoryPrice`, `basePrice`) e renovações (`..`), evitando falso positivo em ofertas com desconto.
    - `apps/api/README.md`: documentação atualizada dos códigos `409 gerenciado_pela_google_play` e `503 webhook_nao_configurado`.
  - **Shared, Páginas Públicas e Suporte (`@pdv/shared`, `@pdv/api`, `@pdv/mobile` e fluxos):**
    - `packages/shared/src/suporte.ts`: `VERSAO_POLITICAS = '2026-11-21'`, `VERSOES_POLITICAS_ACEITAS = ['2026-11-02', '2026-11-21']` (retrocompatível em `SolicitarSuporteSchema`), `NOME_DESENVOLVEDOR = 'Rômulo Sutil'`, `POLITICAS` de produção sem referências a `"piloto"` (mantendo alias `POLITICAS_PILOTO`).
    - `apps/api/src/rotas/paginasPublicas.ts`: `/privacidade`, `/exclusao-de-conta` e `/termos` exibem `Prisma PDV` e `Desenvolvedor: Rômulo Sutil`, versão `2026-11-21` e textos de produção.
    - `apps/mobile/src/telas/suporte/Suporte.tsx`, `scripts/fluxos/{suporte,suporte-envio,exportar-json}.json` e `scripts/test/test_pdv_android_ui.py`: atualizados para `Políticas e termos`, `Suporte`, `Termos de uso` e `Desenvolvedor: Rômulo Sutil`.
  - **BillingClient real e UI de planos/assinatura (`@pdv/mobile`):**
    - `apps/mobile/config/withPdvPlayBilling.js`: helper Kotlin compartilhado `selecionarOferta` (priorizando fase `priceAmountMicros == 0L` quando elegível) e novo `@ReactMethod fun consultarOfertaAssinatura(sku: String, promise: Promise)` extraindo título, `basePlanId`, `offerId`, `offerToken`, `precoFormatado`, `precoMicros`, `moeda`, `periodoCobranca`, fase de teste grátis e fase introdutória via `ProductDetails.RecurrenceMode.INFINITE_RECURRING`.
    - `apps/mobile/src/servicos/playBilling.ts`: adicionados `OfertaAssinaturaPlay`, `consultarOfertaPlay`, `formatarPeriodoCobrancaPlay`, `formatarDuracaoOfertaPlay` e `descreverOfertaPlay` (sem prometer teste grátis quando ausente na Play ou em fallback `null`).
    - `apps/mobile/src/componentes/CartaoPlano.tsx`, `apps/mobile/app/(onboarding)/planos.tsx` e `apps/mobile/app/(tabs)/ajustes/assinatura.tsx`: exibem preço e oferta reais consultados no `BillingClient`, nota transparente de renovação automática e cancelamento pela Play, ocultando `"Voltar para o plano gratuito"` enquanto a assinatura Pro na Play está ativa/em teste (mantendo a condição literal inline das ferramentas de teste).
    - `apps/mobile/app.json`: versão elevada para `"0.1.22"` (`versionCode: 23`).
- **Validações executadas após a última edição (todas locais, simuladas/SQLite/PGlite/Gradle local; sem Android físico nem Play Store real):**
  - `npm run typecheck --workspaces`: **PASS** nos 3 workspaces (`@pdv/api`, `@pdv/mobile`, `@pdv/shared`).
  - `npm test --workspace=@pdv/shared -- --maxWorkers=1`: **PASS**, **20/20 arquivos, 184/184 testes**.
  - `node --test scripts/test/*.test.mjs`: **PASS**, **9/9 testes**.
  - `python -B -m unittest discover -s scripts/test -p "test_*.py"`: **PASS**, **57/57 testes**.
  - `npm test --workspace=@pdv/api -- --maxWorkers=1` (incluindo novos testes de bloqueio `409 gerenciado_pela_google_play`, proteção RTDN `503`/`401`/`200` com `NODE_ENV=production`, refinamento de `lerRespostaSubscriptionsV2`, páginas públicas com `Rômulo Sutil` e retrocompatibilidade `2026-11-02`/`2026-11-21` em suporte): **PASS**, **60/60 arquivos, 738/738 testes**.
  - `npm test --workspace=@pdv/mobile -- --maxWorkers=1` (incluindo `playBillingNativoPlugin.test.ts` e nova suíte `playBillingOfertaTela.test.ts`): **PASS**, **84/84 arquivos, 680/680 testes**.
  - `node scripts/homologar-local.mjs`: **OK** (`Equipe F08` 37 PASS/1 SKIP, `Equipe F13` 25 PASS/1 SKIP, `Equipe troca de aparelho` 23 PASS/1 SKIP, `Gestão F14` 162 PASS/4 SKIP; `0` FAIL).
  - `pwsh scripts/build-android.ps1 -Perfil homologacao`: `BUILD SUCCESSFUL in 7m 59s`, zero avisos em `PdvPlayBillingModule.kt`/`PdvPlayBillingPackage.kt`, APK `builds/pdv-homologacao-0.1.22.apk` (SHA256 `172435206ecedc9c85612b1d74c425b06910813284b455a7242387488eb7cd1b`), `versionCode='23'`, `versionName='0.1.22'`, `sdkVersion:'24'`, `targetSdkVersion:'36'`, `uses-permission: name='com.android.vending.BILLING'`, assinatura APK v2 verificada, R8 mapping preservando `consultarOfertaAssinatura` e `selecionarOferta`, `C:/p` sincronizado sem divergências e `scripts/verificar-release-mobile.mjs` **PASS** (`1899` fontes, `4.379.392` bytes, SHA256 `9bfce802d39bdc4bb41eb40d9d2d1b01d9f1cd1baa1aefb594b277dda6cbd6f8`).
  - `git diff --check`: **PASS**.
- **CI remoto, deploys e validações externas (`e37e140`):**
  - **GitHub Actions (`PDV CI and Deploy`):** run [`44937243071`](https://github.com/romulosutil/prisma-pdv-app/actions/runs/44937243071) (`workflow_dispatch`, `deploy_producao=true`, branch `codex/pdv-homologacao-real`, SHA `e37e140`) concluído com **success**: job `Types, tests and container` (`3m59s`, PostgreSQL 17, tipos, shared/API/mobile/scripts/Python/HTTP local e isolamento Docker) + job `Deploy validated main` (`5s`, promovendo `e37e140` para `origin/codex/pdv-deploy` e acionando `EASYPANEL_DEPLOY_URL` para `pdv-api`).
  - **Backup e deploy de homologação (EasyPanel `aladdin`):** backup manual pré-deploy `pre-cp172-e37e140` de `pdv-postgres-homologacao` concluído (`aladdin/pdv-postgres-homologacao/2026-11-21T18:50:41.251Z.sql.gz`, `45,7 kB`, Local Disk); deploy de `pdv-api-homologacao` (`codex/pdv-homologacao-real`, commit `e37e140`, aplicando as migrações aditivas `0013`–`0015`) concluído com sucesso e serviço em execução (`/saude` 200).
  - **Validação externa em produção (`https://aladdin-pdv-api.jicnzg.easypanel.host`):**
    - `node scripts/verificar-operacao.mjs https://aladdin-pdv-api.jicnzg.easypanel.host builds/operacao-producao-cp172.json`: **7/7 PASS**;
    - `GET /assinatura/configuracao`: **200** `{"modoGratuito":true,"canal":"disabled","planoPadrao":"free","packageName":"br.com.pdv.mobile","skuProMensal":"prisma_pro_mensal"}`;
    - `GET /planos`: **200** `['free', 'pro']`; `GET /auth/cadastro/configuracao`: **200**; `GET /pagamentos/infinitepay/conexao` e `GET /pagamentos/mercadopago/conexao`: **401**;
    - `GET /privacidade`, `/exclusao-de-conta`, `/termos`: **200**, contendo `Rômulo Sutil`, versão `2026-11-21` e sem textos de piloto;
    - `POST /webhooks/pdv-google-play` sem token: **503** `webhook_nao_configurado`.
  - **Validação externa em homologação (`https://aladdin-pdv-api-homologacao.jicnzg.easypanel.host`):**
    - `node scripts/verificar-operacao.mjs https://aladdin-pdv-api-homologacao.jicnzg.easypanel.host builds/operacao-homologacao-cp172.json`: **7/7 PASS**;
    - `GET /assinatura/configuracao`: **200** `{"modoGratuito":true,"canal":"disabled","planoPadrao":"free","packageName":"br.com.pdv.mobile","skuProMensal":"prisma_pro_mensal"}`;
    - `GET /planos`: **200** `['free', 'pro']`; `GET /auth/cadastro/configuracao`: **200**; `GET /pagamentos/infinitepay/conexao` e `GET /pagamentos/mercadopago/conexao`: **401**;
    - `GET /privacidade`, `/exclusao-de-conta`, `/termos`: **200**, contendo `Rômulo Sutil`, versão `2026-11-21` e sem textos de piloto;
    - `POST /webhooks/pdv-google-play` sem token: **503** `webhook_nao_configurado`.
- **Limitações / pendências:**
  - Permanecem dependentes de ação externa / usuário: geração do AAB `0.1.22` (`versionCode 23`) com a senha do keystore, envio e configuração no Play Console (`6759171071905571011`) com teste fechado de 12 testadores por 14 dias, validação real contra Google Play Billing (`consultarOfertaAssinatura` / compra / `subscriptionsv2`) / RTDN e preenchimento das variáveis operacionais de pagamento/Play (`PDV_PLAY_WEBHOOK_TOKEN`, `PDV_PLAY_SERVICE_ACCOUNT_JSON`, credenciais MP) no EasyPanel antes de ligar `BILLING_PROVIDER=google_play`.
- **Próximo passo:** o usuário gera o AAB de produção `0.1.22` (`versionCode 23`) no terminal digitando a senha do keystore (`pwsh scripts/build-android.ps1 -Perfil producao -Aab -Keystore <caminho>.jks -Alias <alias>`) e inicia o Teste Fechado no Play Console (`6759171071905571011`) seguindo `docs/play-console-teste-fechado.md`.

<a id="cp-173-aab-producao-0122-gerado-e-verificado-21112026"></a>

## CP 173 — AAB de produção `0.1.22` (`versionCode 23`) gerado e verificado com chave de upload (21/11/2026)

- **Data e etapa:** 21/11/2026, 16h38 (America/Sao_Paulo). R7 / Fase 1 — Geração e verificação local do artefato de distribuição para o Teste Fechado, continua o [CP 172](#cp-172-fase-1-hardening-play-billing-compliance-0122-21112026) sobre o código de `e37e140` (`codex/pdv-homologacao-real`).
- **Estado:** AAB de produção `0.1.22` (`versionCode 23`) gerado pelo usuário no terminal com chave de upload externa e validado localmente; envio ao Play Console (`6759171071905571011`), Play App Signing, Teste Fechado (12+ testadores / 14 dias), Android físico e validação real na Play Store continuam pendentes.
- **Construído / gerado pelo usuário (`scripts/build-android.ps1 -Perfil producao -Aab`):**
  - Artefato para Play Console (em `builds/`, ignorado pelo git): `builds/pdv-producao-0.1.22-aab.aab` (SHA256 `23c01886317876edced65440b5e6341176cd1254f9bbc145f7b84399ecfca70f`).
  - Manifesto e hashes: `builds/pdv-producao-0.1.22-aab-manifesto.json`, `builds/pdv-producao-0.1.22-aab-metadados.txt`, `builds/pdv-producao-0.1.22-aab-fontes.json`, `builds/pdv-producao-0.1.22-aab-r8-mapping.txt`, `builds/pdv-producao-0.1.22-aab.aab.sha256`.
  - APK universal derivado para teste local (assinado com chave debug do prebuild; **não** enviar à Play): `builds/pdv-producao-0.1.22-aab-universal.apk` (SHA256 `c2b236ab9c511449d477509bbc537f8a9a7699df7e4ff5426a3e697658ad18ee`).
- **Validações conferidas nos metadados/verificação do artefato:**
  - Pacote `br.com.pdv.mobile`, `versionName: 0.1.22`, `versionCode: 23`, `minSdkVersion: 24`, `targetSdkVersion: 36`, `arm64-v8a,armeabi-v7a`, API `https://aladdin-pdv-api.jicnzg.easypanel.host` (`rotaSuportePresente: true`).
  - Assinatura verificada: `jarsigner=jar verified`, `certificadoSha256: 8B:86:81:63:74:3A:17:7F:7B:4D:10:86:18:7F:0C:FF:23:DF:01:B5:B1:4C:DD:86:CD:AB:E1:A3:E5:E7:D9:40` (nenhuma senha ou chave registrada).
  - Play Billing no manifesto: `<uses-permission android:name="com.android.vending.BILLING"/>`, `com.google.android.play.billingclient.version=7.1.1`, `ProxyBillingActivity` e `ProxyBillingActivityV2`.
  - `scripts/verificar-release-mobile.mjs`: **PASS** (`4.362.316` bytes, `1896` fontes, host `aladdin-pdv-api.jicnzg.easypanel.host`, SHA256 do `.hbc` `ea85247e242d7143e08bb74838be5de91ee84c725ccb0baccee92226c5de3950`).
- **Limitações / pendências:**
  - Inspeção estática do AAB/bundle não comprova execução em Android físico nem compra/oferta real no Google Play Console.
  - Faltam: criar o app e registrar `br.com.pdv.mobile` na verificação de desenvolvedor no Console (`6759171071905571011`), preencher Conteúdo do app e Ficha mínima da loja (com os ativos de `builds/play-store/`), enviar `builds/pdv-producao-0.1.22-aab.aab` na faixa **Teste fechado**, cadastrar 12+ testadores, enviar o link de opt-in e registrar a data em que o 12º testador entrar.
- **Próximo passo:** seguir [play-console-teste-fechado.md](play-console-teste-fechado.md) no Play Console (`6759171071905571011`) para publicar o AAB `0.1.22` (`versionCode 23`) no **Teste fechado** e coletar os 12+ testadores para iniciar os 14 dias corridos.

<a id="cp-174-conta-revisor-play-api-e-validacao-local-21112026"></a>

## CP 174 — Conta dedicada para revisão no Google Play (API-only) implementada e validada localmente (21/11/2026)

- **Data e etapa:** 21/11/2026, 17h11 (America/Sao_Paulo). R7 / Fase 1 — Destravamento de **Detalhes do login** no Google Play Console (`6759171071905571011`) sem reconstruir o AAB `0.1.22` (`versionCode 23`), continua o [CP 173](#cp-173-aab-producao-0122-gerado-e-verificado-21112026).
- **Decisão e motivação:** ao cadastrar `Prisma PDV` (`br.com.pdv.mobile`) no Console e alcançar **Detalhes do login**, o Google Play exige credenciais reutilizáveis que não expirem nem dependam de criação de conta/e-mail pessoal para acesso completo ao app. Implementado suporte opt-in 100% no servidor para conta dedicada de revisor com PIN estático reutilizável, preservando intacto o AAB `0.1.22` (`versionCode 23`) já gerado.
- **Estado:** implementado e **validado localmente** no código da API/documentação; aguardando CI remoto em PostgreSQL 17, implantação em produção (`pdv-api`), configuração das variáveis no EasyPanel, validação HTTP externa em produção e preenchimento no Play Console (`6759171071905571011`). Nenhuma credencial ou segredo foi gravado neste repositório.
- **Construído:**
  - `apps/api/src/configuracao.ts`: exportados `ConfiguracaoRevisorPlay` e `lerConfiguracaoRevisorPlay(env)`, exigindo `PDV_PLAY_REVIEW_EMAIL` e `PDV_PLAY_REVIEW_CODE` (`^\d{6}$`) definidos juntos (ou ambos ausentes → `null`), com mensagens de erro sem revelar valores.
  - `apps/api/src/deps.ts`, `apps/api/src/servidor.ts` e `apps/api/src/iniciarApi.ts`: acoplamento da configuração opcional `revisorPlay` ao `Deps` / `criarApp`.
  - `apps/api/src/servicos/revisorPlay.ts`: criada função idempotente e segura contra corrida `garantirContaRevisorPlay(tx, email, agora)` que provisiona usuário dono `Google Play Reviewer`, loja `Loja Demo Prisma PDV`, documento sintético e assinatura `criarAcessoLiberado` (`planoId: 'pro'`, `status: 'liberada'`).
  - `apps/api/src/servicos/codigoLogin.ts`: verificação por `timingSafeEqual` exclusiva para `revisorPlay` em `verificarCodigoUsuario`, preservando `falha_email` contra força bruta e mantendo `verificarCodigo` (`POST /auth/recuperacao`) restrito a OTP efêmero.
  - `apps/api/src/rotas/conta.ts`: bloqueio com `409 email_ja_cadastrado` em `POST /contas` para o e-mail de revisão; `POST /auth/codigo` responde `204` sem enfileirar SMTP, sem gravar linha em `codigos_login` e sem contar limite `emissao_email`; `POST /auth/vinculos` e `POST /auth/login` aceitam o PIN reutilizável com isenção de `limite_aparelhos` exclusivamente para `prova.revisorPlay`.
  - Documentação (`apps/api/README.md`, `docs/deploy-easypanel.md`, `docs/play-console-teste-fechado.md`): nomes das variáveis (`PDV_PLAY_REVIEW_EMAIL`, `PDV_PLAY_REVIEW_CODE`) e instruções em inglês para o Console referentes ao AAB `0.1.22 (23)`, sem expor credenciais.
  - Testes (`apps/api/test/configuracao.test.ts` e novo `apps/api/test/revisorPlay.test.ts`): validação da configuração sem vazar segredos, `204` sem fila SMTP em 5 chamadas seguidas, provisionamento automático com licença `pro` liberada, login reutilizável após avanço de dias e em 12 aparelhos distintos (`>10`), bloqueio por 5 erros (`401`), recusa em `POST /auth/recuperacao` (`401`) e `POST /contas` (`409`), e isolamento de contas normais.
- **Validações executadas após a última edição de código (locais, sem PostgreSQL 17 remoto nem produção externa ainda):**
  - `npm run typecheck --workspaces`: **PASS** nos 3 workspaces (`@pdv/api`, `@pdv/mobile`, `@pdv/shared`).
  - `npm test --workspace=@pdv/api -- --maxWorkers=1`: **PASS**, **61/61 arquivos, 744/744 testes** (PGlite em memória).
  - `npm test --workspace=@pdv/shared -- --maxWorkers=1`: **PASS**, **20/20 arquivos, 184/184 testes**.
  - `node --test scripts/test/*.test.mjs`: **PASS**, **9/9 testes**.
  - `python -B -m unittest discover -s scripts/test -p "test_*.py"`: **PASS**, **57/57 testes**.
  - `git diff --check`: **PASS** (sem erros de formatação).
- **Limitações / pendências:**
  - Falta executar o workflow remoto `PDV CI and Deploy` em PostgreSQL 17 (`deploy_producao=true`), adicionar `PDV_PLAY_REVIEW_EMAIL` e `PDV_PLAY_REVIEW_CODE` no painel do EasyPanel (`pdv-api`), validar o fluxo de login do revisor por HTTPS contra `https://aladdin-pdv-api.jicnzg.easypanel.host` (revogando a sessão de teste via `POST /auth/logout`), e preencher as declarações/ficha/release do AAB `0.1.22 (23)` no Play Console (`6759171071905571011`).
- **Próximo passo:** commitar e enviar para `codex/pdv-homologacao-real`, rodar CI + deploy em produção (`pdv-api`), configurar as variáveis de revisão no EasyPanel, validar por HTTPS e seguir o cadastro do app `Prisma PDV` no Google Play Console.

<a id="cp-175-revisor-play-em-producao-ci-e-validacao-externa-21112026"></a>

## CP 175 — Conta de revisão Google Play implantada em produção (`pdv-api`) e validada por HTTPS (21/11/2026)

- **Data e etapa:** 21/11/2026, 17h22 (America/Sao_Paulo). R7 / Fase 1 — CI, implantação e validação externa da conta de revisão em produção, continua o [CP 174](#cp-174-conta-revisor-play-api-e-validacao-local-21112026).
- **Estado:** commit `f689089` aprovado no CI remoto em PostgreSQL 17, promovido para `codex/pdv-deploy`, implantado em produção (`pdv-api` com `PDV_PLAY_REVIEW_EMAIL` e `PDV_PLAY_REVIEW_CODE` configuradas no EasyPanel) e validado por HTTPS contra `https://aladdin-pdv-api.jicnzg.easypanel.host`. Preenchimento no Google Play Console (`6759171071905571011`), Teste Fechado e Android físico seguem para o próximo lote.
- **CI remoto e implantação (`f689089`):**
  - **GitHub Actions (`PDV CI and Deploy`):** execução [`44945141630`](https://github.com/romulosutil/prisma-pdv-app/actions/runs/44945141630) (`workflow_dispatch`, `deploy_producao=true`, branch `codex/pdv-homologacao-real`, commit `f689089`) concluída com **success**: `Types, tests and container` (`5m56s`, PostgreSQL 17, shared, API, mobile, ferramentas operacionais, driver Python, homologação HTTP e imagem Docker) + `Deploy validated main` (`8s`, promovendo `f689089` para `origin/codex/pdv-deploy` e acionando webhook EasyPanel).
  - **EasyPanel (`http://31.97.170.105:3000/projects/aladdin`, serviço `pdv-api`):** preservadas as 14 variáveis de ambiente existentes e adicionadas `PDV_PLAY_REVIEW_EMAIL` e `PDV_PLAY_REVIEW_CODE` no painel (sem gravar valores no repositório); nova implantação concluída com **Success** e serviço ativo/saudável (`/saude` 200).
- **Validações externas executadas em produção (`https://aladdin-pdv-api.jicnzg.easypanel.host`):**
  - `node scripts/verificar-operacao.mjs https://aladdin-pdv-api.jicnzg.easypanel.host builds/operacao-producao-cp174.json`: **PASS**, **7/7** (`/saude` 200 com `x-pdv-agora`, `/dev/relogio/avancar` 404, `/suporte/solicitacoes` e `/suporte/exportacao` 401, `/privacidade`, `/exclusao-de-conta` e `/termos` 200).
  - Teste funcional HTTPS da conta configurada em `PDV_PLAY_REVIEW_*`: `POST /auth/codigo` → **204**; `POST /auth/vinculos` → **200** (`Loja Demo Prisma PDV`, `papel: dono`); `POST /auth/login` → **200**; `GET /assinatura` → **200** (`assinatura.status: liberada`, `planoId: pro`, `licenca.planoId: pro`); `POST /auth/logout` → **204** (sessão de verificação imediatamente revogada). Nenhum segredo ou código registrado.
- **Limitações / pendências:**
  - Falta concluir **Detalhes do login**, declarações (**Conteúdo do app**), **Ficha principal da loja** e envio do AAB `0.1.22` (`versionCode 23`, `builds/pdv-producao-0.1.22-aab.aab`) na faixa **Teste fechado** do Google Play Console (`6759171071905571011`), além de inserir os 12+ testadores por 14 dias.
- **Próximo passo:** iniciar o preenchimento do cadastro e envio do AAB `0.1.22 (23)` no Google Play Console (`6759171071905571011`).

<a id="cp-176-play-console-declaracoes-salvas-e-upload-manual-pendente-21112026"></a>

## CP 176 — Declarações preenchidas no Google Play Console (`6759171071905571011`); upload de imagens e AAB pendente no navegador (21/11/2026)

- **Data e etapa:** 21/11/2026, 17h53 (America/Sao_Paulo). R7 / Fase 1 — Configuração de conteúdo, ficha e Teste Fechado do app `Prisma PDV` (`br.com.pdv.mobile`) no Google Play Console, continua o [CP 175](#cp-175-revisor-play-em-producao-ci-e-validacao-externa-21112026).
- **Estado:** progresso **parcial externo no Play Console** (com sessão autenticada do usuário no painel do navegador). Declarações de conteúdo e dados de categoria/contato foram preenchidas pelo agente; a **Ficha principal da loja** pausou no upload das imagens por bloqueio de segurança do envio automatizado de arquivos em página autenticada (`play.google.com`), restando o upload direto pelo usuário das imagens (`builds/play-store/`) e do AAB `0.1.22` (`versionCode 23`) em **Teste fechado**, além do cadastro dos 12+ testadores e envio para revisão.
- **Registrado no Google Play Console (`https://play.google.com`, `Prisma PDV` / `br.com.pdv.mobile`, relato do subagente `60ae3800-d443-4349-83d6-2ff2b20896a4`):**
  - **Termine de configurar seu app (10 de 11 concluídas segundo painel do subagente):** **Política de privacidade**, **Detalhes do login** (`Sim`, `Full Pro Review Account`, `PDV_PLAY_REVIEW_EMAIL` / `PDV_PLAY_REVIEW_CODE`, instruções em inglês e declaração de acesso completo sem registrar segredos no repo), **Anúncios** (`Não`), **Classificação do conteúdo (IARC)** (`contato@prumo.services`, `Sim` para compra de artigos digitais por conta da assinatura Pro via Play Billing e `Não` para itens aleatórios/demais), **Público-alvo e conteúdo** (`Maiores de 18 anos`), **Apps governamentais** (`Não`), **Recursos financeiros** (`Não oferece`), **ID de publicidade** (`Não`), **Apps de saúde** (`Não`), **Segurança dos dados** (criptografia em trânsito, sem compartilhamento com terceiros, URL de exclusão `https://aladdin-pdv-api.jicnzg.easypanel.host/exclusao-de-conta`, tipos de dados operacionais/suporte/ID de dispositivo) e **Categoria e Dados de contato** (`Empresa`, `contato@prumo.services`).
  - **Página "Detalhes do app" padrão (observada em `final_step_175.png`):** campos de texto preenchidos (`Prisma PDV`, descrições curta e completa); painel de envio do **Ícone do aplicativo** aberto.
- **Alteração documental local:**
  - `docs/play-console-teste-fechado.md`: explicitada a resposta **Sim** no item IARC de artigos digitais pela presença de Play Billing (`com.android.vending.BILLING` / `prisma_pro_mensal`).
- **Validações e verificações:**
  - Fatos observados pelo host para o subagente de navegador: `visited_origins: https://play.google.com`, `blocked_origins: none`; captura final `final_step_175.png` inspecionada confirmando a aba `Página "Detalhes do app" padrão` (`pt-BR`) com o painel de envio de recurso aberto.
  - Motivo da pausa: tentativa de `setInputFiles` para `icon-play-512.png` bloqueada pela sandbox do navegador (`File upload is blocked on protected authentication pages`).
  - `git diff --check`: **PASS** (conferido ao registrar os docs deste checkpoint).
- **Limitações / pendências:**
  - A ficha principal da loja ainda não foi salva (faltam os uploads de `icon-play-512.png`, `feature-graphic-1024x500.png`, `captura-01-inicio.png` e `captura-02-vender.png` diretamente pelo usuário no painel do navegador, e clique em **Salvar**).
  - Na faixa **Teste fechado**: faltam selecionar país **Brasil**, enviar `builds/pdv-producao-0.1.22-aab.aab` (`0.1.22 (23)`), configurar Play App Signing (aceitar padrão gerenciado pelo Google na primeira remessa, se solicitado), adicionar lista com 12+ e-mails de testadores diretamente no Console, enviar alterações para revisão e registrar a data de aceite do 12º testador (início dos 14 dias).
- **Próximo passo:** o usuário envia diretamente na aba aberta do navegador os 4 arquivos de `builds/play-store/` e salva a ficha da loja; em seguida seleciona **Brasil** em **Teste fechado**, envia `builds/pdv-producao-0.1.22-aab.aab` (`0.1.22 (23)`), informa os 12+ testadores e envia para revisão.

<a id="cp-177-prints-simulados-play-store-1080x1920-21112026"></a>

## CP 177 — 8 prints simulados (`1080×1920` RGB) gerados para Recursos para telefone da Play Store (21/11/2026)

- **Data e etapa:** 21/11/2026, 18h12 (America/Sao_Paulo). R7 / Fase 1 — Preparação dos recursos visuais da **Ficha principal da loja** (`Recursos para telefone`) no Google Play Console (`6759171071905571011`), continua o [CP 176](#cp-176-play-console-declaracoes-salvas-e-upload-manual-pendente-21112026).
- **Estado:** 8 capturas simuladas em `1080×1920` px (`RGB` 24-bit sem transparência, proporção `9:16 = 1,778:1`) **construídas e validadas localmente** por script reprodutível, verificação PIL e inspeção visual direta de todas as imagens. Nenhum arquivo de runtime (`apps/mobile`, `apps/api`, `packages/shared`), ativo de app (`apps/mobile/assets/`) ou captura histórica (`docs/capturas/`) foi alterado; o AAB `0.1.22` (`versionCode 23`) segue preservado. Upload manual no Console continua pendente.
- **Construído:**
  - `scripts/gerar-prints-play-store.mjs`: gerador HTML/Chromium headless (`--force-device-scale-factor=1`) + pós-processamento Python PIL (`RGB`) com fontes locais embarcadas (`Bricolage Grotesque` 700/800 e `Inter` 400/500/600/700 de `node_modules/@expo-google-fonts`), tokens da **Direção B · Solar Balcão**, ícones SVG do app, ilustração 3D `check` de `docs/prototipo-v2/ilustracoes.js` e QR Code demonstrativo não pagável via pacote `qrcode`, com dados simulados coerentes (`Mercadinho Bom Preço`, operadora `Ana`, `Balcão 1`, resumo `R$ 1.284,50`, venda `R$ 41,68`, gaveta `R$ 462,30`), sem `"Modo de testes"` ou `"Sem câmera por aqui"`.
  - `scripts/gerar-assets-solar-balcao.mjs`: atualizado para chamar `gerarPrintsPlayStore({ navegador, playDir: PLAY_DIR })` em vez de copiar as 2 capturas antigas de `docs/capturas/`.
  - `builds/play-store/` (ignorado pelo git):
    - `captura-01-inicio.png` (`1080×1920`, RGB, `176,5 KB`) — Painel inicial (`Olá, Ana`, vendas do dia, turno em operação, atalhos, última venda e barra inferior);
    - `captura-02-vender.png` (`1080×1920`, RGB, `382,7 KB`) — Visor com leitor ativo/EAN/laser e sacola de 4 itens (`R$ 41,68`);
    - `captura-03-cobrar.png` (`1080×1920`, RGB, `152,7 KB`) — Tela de cobrança com itens expandidos e 4 meios de pagamento;
    - `captura-04-pix.png` (`1080×1920`, RGB, `107,3 KB`) — Cobrança Pix Mercado Pago com QR Code demonstrativo e consulta automática;
    - `captura-05-dinheiro-troco.png` (`1080×1920`, RGB, `101,3 KB`) — Recebimento em dinheiro (`R$ 50,00`), cálculo de troco (`R$ 8,32`) e teclado numérico;
    - `captura-06-caixa.png` (`1080×1920`, RGB, `175,8 KB`) — Resumo do caixa, conferência da gaveta (`R$ 462,30`), fechamento e suprimento/sangria/retirada;
    - `captura-07-produtos.png` (`1080×1920`, RGB, `208,0 KB`) — Catálogo de produtos (`148 de 500`), filtros, atalhos e alerta de estoque baixo;
    - `captura-08-sincronizacao.png` (`1080×1920`, RGB, `229,8 KB`) — Sincronização confirmada no servidor com ilustração 3D e contadores zerados;
    - Preservados/regenerados: `icon-play-512.png` (`512×512`, RGB, `92,3 KB`) e `feature-graphic-1024x500.png` (`1024×500`, RGB, `271,9 KB`).
  - Documentação: `docs/play-console-teste-fechado.md` e `docs/roadmap-app-completo.md` atualizados com os 8 arquivos.
- **Validações executadas após a edição final do gerador:**
  - `node scripts/gerar-assets-solar-balcao.mjs --apenas-play-store`: **PASS** (saída 0; limpeza de temporários executada).
  - Inspeção programática Python PIL em todos os 10 PNGs de `builds/play-store/`: **PASS** (`1080×1920`, `mode=RGB`, `ratio=1.778 <= 2.0`, tamanhos `101,3 KB`–`382,7 KB < 8 MB` para os 8 prints; `512×512` RGB e `1024×500` RGB íntegros).
  - Inspeção visual direta de todas as 8 imagens via `read_file`: **PASS** (fontes Bricolage Grotesque e Inter carregadas, somas financeiras exatas, barra inferior/gesto sem cortes nem sobreposição após ajuste fino da `captura-01-inicio.png`).
  - `git diff --check`: **PASS** (verificado ao concluir as edições documentais).
- **Limitações / pendências:**
  - Os 8 arquivos são renderizações simuladas fiéis ao design da `0.1.22` para a ficha da Play Store; não equivalem a capturas extraídas de aparelho Android físico nem substituem o teste em aparelho real.
  - Falta o usuário enviar manualmente na aba aberta do Play Console (`icon-play-512.png`, `feature-graphic-1024x500.png` e as 8 capturas `captura-01`..`08`), clicar em **Salvar**, concluir o envio do AAB `0.1.22 (23)` em **Teste fechado** e cadastrar os 12+ testadores.
- **Próximo passo:** enviar as 8 capturas junto com o ícone e o banner gráfico na página aberta do Play Console, salvar a ficha e prosseguir para a faixa **Teste fechado** com `builds/pdv-producao-0.1.22-aab.aab`.

<a id="cp-178-play-console-ficha-salva-brasil-e-rascunho-teste-fechado-21112026"></a>

## CP 178 — Ficha da loja salva pelo usuário, Brasil configurado e rascunho do Teste Fechado aberto (`0.1.22 (23)`) (21/11/2026)

- **Data e etapa:** 21/11/2026, 18h25 (America/Sao_Paulo). R7 / Fase 1 — Preparação da faixa **Teste fechado** no Google Play Console (`6759171071905571011`), continua o [CP 176](#cp-176-play-console-declaracoes-salvas-e-upload-manual-pendente-21112026) após os prints de [CP 177](#cp-177-prints-simulados-play-store-1080x1920-21112026).
- **Estado:** progresso **externo parcial no Play Console**. A ficha principal da loja foi salva pelo usuário (com ícone visível no Console e lista *Termine de configurar seu app* concluída segundo navegação do agente), **Brasil** foi salvo em **Países / regiões** de **Teste fechado - Alpha** e o rascunho da versão (`Nome da versão: 0.1.22 (23)` e notas `pt-BR`) foi aberto na tela **Criar versão de teste fechado**, pausando exatamente na caixa de upload do `.aab`. Ainda pendentes: envio do `builds/pdv-producao-0.1.22-aab.aab` pelo usuário, Play App Signing (se exibido), lista de 12+ testadores, envio para revisão e contagem dos 14 dias.
- **Registrado no Google Play Console (`https://play.google.com`, `Prisma PDV` / `br.com.pdv.mobile`):**
  - **Ficha e pré-requisitos concluídos:** imagens da loja salvas pelo usuário; barra lateral exibe o ícone do `Prisma PDV`; checklist *Termine de configurar seu app* liberou **Teste fechado** (observado pelo subagente `60ae3800-d443-4349-83d6-2ff2b20896a4`).
  - **Teste fechado (`Teste fechado - Alpha`, Países / regiões):** selecionado e salvo **Brasil** (`Segmentados (1)`); tarefa *Selecionar países* marcada como concluída (`1 de 4`, relato do subagente).
  - **Rascunho de versão (`.../tracks/4699275632427036422/releases/1/prepare`):** preenchidos `Nome da versão: 0.1.22 (23)` e notas da versão em `<pt-BR>` (`Versão inicial de teste fechado do Prisma PDV: cadastro, vendas offline, leitor por câmera, caixa por operador e estoque.`); área `Fazer upload de pacotes de apps` deixada aberta para o usuário anexar o AAB sem tentativa de `setInputFiles` e sem envio para revisão.
- **Validações e verificações:**
  - `BROWSER_HOST_FACTS` (`60ae3800-d443-4349-83d6-2ff2b20896a4`): `visited_origins: https://play.google.com`, `blocked_origins: none`.
  - Captura `final_step_206.png` inspecionada confirmando: ícone do `Prisma PDV` ativo na barra lateral do app, tela `Criar versão de teste fechado`, passo `1 Criar versão` com `Fazer upload de pacotes de apps` (`Enviar`) e seção `Detalhes da versão`.
  - `git diff --check`: validado ao concluir a entrega documental.
- **Limitações / pendências:**
  - Ainda falta o usuário arrastar/enviar `builds/pdv-producao-0.1.22-aab.aab`, salvar/avançar o rascunho (aceitando chave gerenciada pelo Google em *Play App Signing* se aparecer), cadastrar a lista com **12+ e-mails Google** na aba **Testadores** (fora do repositório), enviar alterações para revisão no Console, distribuir o link opt-in e registrar a data do 12º testador ativo para contar os 14 dias.
- **Próximo passo:** o usuário anexa `builds/pdv-producao-0.1.22-aab.aab` na tela aberta **Criar versão de teste fechado**, salva/avança a versão, adiciona os 12+ testadores e envia para revisão do Google Play.

<a id="cp-179-upgrade-play-billing-830-e-versao-0123-21112026"></a>

## CP 179 — Upgrade da Play Billing Library para `8.3.0` e preparação da versão `0.1.23` (`versionCode 24`) (21/11/2026)

- **Data e etapa:** 21/11/2026, 18h46 (America/Sao_Paulo). R7 / Fase 1 — Correção do bloqueio de política do Google Play Console (`versionCode 23` recusado por usar `Play Billing 7.1.1 < 8.0.0`), continua o [CP 178](#cp-178-play-console-ficha-salva-brasil-e-rascunho-teste-fechado-21112026) (referenciando também o [CP 173](#cp-173-aab-producao-0122-gerado-e-verificado-21112026)).
- **Estado:** atualização para `com.android.billingclient:billing:8.3.0` e elevação do app para `0.1.23` (`versionCode 24`) **construídas e validadas localmente** (suítes TypeScript/mobile + build Android Gradle/Kotlin/R8 de homologação e manifesto compilado). A geração do AAB assinado de produção `0.1.23` (`versionCode 24`) e o reenvio ao Play Console dependem do usuário digitar a senha do keystore externo. API de produção (`pdv-api` / `f689089`) preservada sem alteração necessária.
- **Construído:**
  - `apps/mobile/config/withPdvPlayBilling.js`:
    - `BILLING_DEPENDENCY` atualizada de `com.android.billingclient:billing:7.1.1` para `com.android.billingclient:billing:8.3.0`;
    - Adaptadas as duas chamadas a `cliente.queryProductDetailsAsync(params)` em `PDV_PLAY_BILLING_MODULE_KT` (`consultarOfertaAssinatura` e `comprarAssinatura`) para a assinatura da Play Billing Library 8.x (`{ billingResult, queryProductDetailsResult -> val productDetailsList = queryProductDetailsResult.productDetailsList ... }`).
  - `apps/mobile/app.json`: versão elevada para `"0.1.23"` (`versionCode: 24`).
  - `apps/mobile/test/playBillingNativoPlugin.test.ts`: asserções atualizadas para `billing:8.3.0`, `queryProductDetailsResult.productDetailsList` e versão `0.1.23 (24)`.
  - `docs/play-console-teste-fechado.md`: guia atualizado para `0.1.23 (24)` e `billing:8.3.0`.
- **Validações executadas após a última edição de código (locais, sem AAB de produção nem Play Console reenviado ainda):**
  - `npm run typecheck --workspaces`: **PASS** nos 3 workspaces (`@pdv/api`, `@pdv/mobile`, `@pdv/shared`).
  - `npm test --workspace=@pdv/mobile -- --maxWorkers=1`: **PASS**, **84/84 arquivos, 680/680 testes** (incluindo `playBillingNativoPlugin.test.ts` 7/7 PASS).
  - `pwsh scripts/build-android.ps1 -Perfil homologacao`: **BUILD SUCCESSFUL in 6m 34s** (`compileReleaseKotlin` + `minifyReleaseWithR8` sem avisos em `PdvPlayBillingModule.kt`, APK `builds/pdv-homologacao-0.1.23.apk` SHA256 `c8004de816d7e31d1058218c59424c563de3f43fd86eafd92c04b7763dc1dc65`, `versionCode='24'`, `versionName='0.1.23'`, `sdkVersion:'24'`, `targetSdkVersion:'36'`, R8 mapping preservando `PdvPlayBillingModule`/`comprarAssinatura`).
  - `aapt dump xmltree builds/pdv-homologacao-0.1.23.apk AndroidManifest.xml`: confirmado `com.google.android.play.billingclient.version="8.3.0"`, `<uses-permission com.android.vending.BILLING/>` e `ProxyBillingActivity` / `ProxyBillingActivityV2`.
  - `scripts/verificar-release-mobile.mjs`: **PASS** (`4379392` bytes, `1899` fontes, host `aladdin-pdv-api-homologacao.jicnzg.easypanel.host`, SHA256 `.hbc` `9bfce802d39bdc4bb41eb40d9d2d1b01d9f1cd1baa1aefb594b277dda6cbd6f8`).
  - `git diff --check`: conferido ao concluir as edições documentais.
- **Limitações / pendências:**
  - Compilação local de homologação não substitui o AAB de produção assinado com a chave de upload (`C:\Users\sutil\pdv-chaves\pdv-upload.jks`), nem comprova execução física na Play Store real.
  - No Play Console (`Avaliação das versões`, `versionCode 23`), falta remover o bundle `23` (ou descartar o rascunho atual) para enviar `builds/pdv-producao-0.1.23-aab.aab` (`0.1.23 (24)`), adicionar 12+ testadores e enviar para revisão.
- **Próximo passo:** o usuário gera `builds/pdv-producao-0.1.23-aab.aab` (`versionCode 24`) no terminal (`pwsh scripts/build-android.ps1 -Perfil producao -Aab -Keystore "C:\Users\sutil\pdv-chaves\pdv-upload.jks" -Alias <alias>`), substitui o bundle `23` pelo `24` no Play Console, adiciona os 12+ testadores e envia para revisão.

<a id="cp-180-aab-producao-0123-billing-830-gerado-e-verificado-21112026"></a>

## CP 180 — AAB de produção `0.1.23` (`versionCode 24`, Play Billing `8.3.0`) gerado e verificado com chave de upload (21/11/2026)

- **Data e etapa:** 21/11/2026, 19h17 (America/Sao_Paulo). R7 / Fase 1 — Geração e verificação do AAB de produção corrigido após recusa do `versionCode 23` por `Play Billing 7.1.1 < 8.0.0`, continua o [CP 179](#cp-179-upgrade-play-billing-830-e-versao-0123-21112026).
- **Estado:** AAB de produção `0.1.23` (`versionCode 24`) com **`com.google.android.play.billingclient.version="8.3.0"`** gerado pelo usuário com a chave de upload e verificado localmente; rascunho anterior (`releases/1` com `versionCode 23`) descartado no Console e novo rascunho limpo aberto em `releases/2/prepare` (`0.1.23 (24)`), restando upload manual do `.aab` pelo usuário, adição de 12+ testadores, envio para revisão e teste em Android físico. API de produção (`pdv-api` / `f689089`) preservada sem alteração necessária.
- **Construído / gerado pelo usuário (`scripts/build-android.ps1 -Perfil producao -Aab`):**
  - Artefato único para Play Console (em `builds/`, ignorado pelo git): `builds/pdv-producao-0.1.23-aab.aab` (SHA256 `5c6fbfe42794cd48c8551c4854ae6955070eb6a7e38bf59de16d7fc6d7db1a93`).
  - Manifesto e conferências: `builds/pdv-producao-0.1.23-aab-manifesto.json`, `builds/pdv-producao-0.1.23-aab-metadados.txt`, `builds/pdv-producao-0.1.23-aab-verificacao.json`, `builds/pdv-producao-0.1.23-aab.aab.sha256`.
  - APK universal derivado para teste local (assinatura debug; **não** enviar à Play): `builds/pdv-producao-0.1.23-aab-universal.apk` (SHA256 `7ab5bc52aabc5a35a6b3a911421db15ad74b7987f749b9c9829c314807fba2b0`).
- **Validações conferidas nos metadados/verificação do artefato (`0.1.23` / `24`):**
  - Pacote `br.com.pdv.mobile`, `versionName: 0.1.23`, `versionCode: 24`, `minSdkVersion: 24`, `targetSdkVersion: 36`, `arm64-v8a,armeabi-v7a`, API `https://aladdin-pdv-api.jicnzg.easypanel.host` (`rotaSuportePresente: true`).
  - Assinatura verificada: `jarsigner=jar verified`, `certificadoSha256: 8B:86:81:63:74:3A:17:7F:7B:4D:10:86:18:7F:0C:FF:23:DF:01:B5:B1:4C:DD:86:CD:AB:E1:A3:E5:E7:D9:40` (nenhuma senha ou chave registrada).
  - Play Billing no manifesto do AAB: `<uses-permission android:name="com.android.vending.BILLING"/>`, **`com.google.android.play.billingclient.version="8.3.0"`**, `ProxyBillingActivity` e `ProxyBillingActivityV2`.
  - `scripts/verificar-release-mobile.mjs`: **PASS** (`4362316` bytes, `1896` fontes, host `aladdin-pdv-api.jicnzg.easypanel.host`, SHA256 `.hbc` `ea85247e242d7143e08bb74838be5de91ee84c725ccb0baccee92226c5de3950`).
  - Console (`60ae3800-d443-4349-83d6-2ff2b20896a4`, `BROWSER_HOST_FACTS`: `visited_origins: https://play.google.com`, `blocked_origins: none`, `final_step_226.png`): confirmado descarte do rascunho anterior (`releases/1`) e abertura de novo rascunho limpo em `.../tracks/4699275632427036422/releases/2/prepare` com caixa de upload vazia e `Nome da versão: 0.1.23 (24)` / notas `pt-BR`.
  - `git diff --check`: validado ao concluir a entrega documental.
- **Limitações / pendências:**
  - Inspeção estática do AAB não substitui upload/validação do Google Play Console nem teste em Android físico / Play Billing real.
  - Faltam no Console: enviar `builds/pdv-producao-0.1.23-aab.aab` (`0.1.23 (24)`), avançar/salvar, adicionar a lista de 12+ testadores em **Testadores**, enviar alterações para revisão e registrar a data do 12º testador ativo.
- **Próximo passo:** na tela aberta **Criar versão de teste fechado** (`releases/2/prepare`), enviar `builds/pdv-producao-0.1.23-aab.aab`, clicar **Avançar** → **Salvar**, adicionar os 12+ testadores na aba **Testadores** e enviar para revisão.

<a id="cp-181-teste-fechado-0123-enviado-para-revisao-21112026"></a>

## CP 181 — Teste fechado `0.1.23` (`versionCode 24`) enviado para revisão no Google Play Console (`Alterações em análise`) (21/11/2026)

- **Data e etapa:** 21/11/2026, 19h43 (America/Sao_Paulo). R7 / Fase 1 — Envio da versão inicial de Teste Fechado `0.1.23 (24)` para análise do Google Play (`6759171071905571011`), continua o [CP 180](#cp-180-aab-producao-0123-billing-830-gerado-e-verificado-21112026).
- **Estado:** **`Alterações em análise`** no Google Play Console (`14 mudanças enviadas para revisão`, confirmadas em `final_step_259.png`), incluindo release **`0.1.23 (24)`** em **`Teste fechado - Alpha`**, **`Brasil`**, lista **`Teste fechado MVP`** (3 e-mails iniciais inseridos diretamente no Console, **nenhum** gravado no repositório) e canal de feedback `contato@prumo.services`. Ainda pendentes: completar a lista para **12+ testadores**, aguardar aprovação da revisão do Google, coletar a participação (*opt-in*) do **12º testador** e cumprir os **14 dias contínuos**.
- **Registrado / executado externamente no Google Play Console (`https://play.google.com`, `Prisma PDV` / `br.com.pdv.mobile`):**
  - Usuário concluiu o envio de `builds/pdv-producao-0.1.23-aab.aab` (`0.1.23 (24)`, Billing `8.3.0`) sem erros bloqueantes de Play Billing.
  - Subagente de navegador (`60ae3800-d443-4349-83d6-2ff2b20896a4`):
    - Criou a lista **`Teste fechado MVP`** com os **3** e-mails iniciais informados pelo usuário (fora do repositório), vinculou-a à faixa **Teste fechado - Alpha** e definiu o canal de feedback `contato@prumo.services` (`Salvar`);
    - Em **Visão geral da publicação**, confirmou que o único alerta era `android.hardware.screen.portrait` para `0.1.23 (24)`, avançou com **Continuar mesmo assim** / **Ignorar problema** e enviou **14 mudanças para revisão**.
- **Validações e verificações:**
  - `BROWSER_HOST_FACTS` (`60ae3800-d443-4349-83d6-2ff2b20896a4`): `visited_origins: https://play.google.com`, `blocked_origins: none`.
  - Captura `final_step_259.png` inspecionada confirmando: página **Visão geral da publicação**, título **`Alterações em análise`**, toast **`14 mudanças enviadas para revisão`**, e tabela listando `Teste fechado - Alpha`, `0.1.23 (24)` (`Iniciar o lançamento completo`), `Países / regiões: Brasil`, `Testadores: Teste fechado MVP` e feedback `contato@prumo.services`.
  - Conferido que nenhum e-mail pessoal de testador nem segredo/PIN foi gravado neste arquivo ou no repositório.
  - `git diff --check`: validado ao concluir a entrega documental.
- **Limitações / pendências:**
  - Envio para análise (`Alterações em análise`) não equivale à aprovação pelo Google Play nem inicia os 14 dias antes do *opt-in* de **12+ testadores**.
  - Faltam adicionar pelo menos mais **9** e-mails Google na lista `Teste fechado MVP` (para totalizar **12+**), aguardar a liberação da faixa pelo Google, enviar o link de participação (*opt-in*) e registrar a data do 12º testador participante (além de testar Play Billing real e pagamentos R\$ 1,00 em aparelho físico).
- **Próximo passo:** enviar os demais e-mails Google dos testadores (até atingir **12+**) para adicionar à lista `Teste fechado MVP` no Console, acompanhar a aprovação de **Teste fechado - Alpha** pelo Google Play, copiar o link *opt-in* em **Testadores** e registrar a data em que o 12º testador aceitar.

<a id="cp-182-teste-fechado-4-testadores-na-lista-21112026"></a>

## CP 182 — Lista `Teste fechado MVP` atualizada para `4` testadores no Console sem interromper análise da `0.1.23 (24)` (21/11/2026)

- **Data e etapa:** 21/11/2026, 20h10 (America/Sao_Paulo). R7 / Fase 1 — Ampliação da lista de testadores do Teste Fechado (`Teste fechado - Alpha`), continua o [CP 181](#cp-181-teste-fechado-0123-enviado-para-revisao-21112026).
- **Estado:** progresso **externo parcial no Play Console**. A lista **`Teste fechado MVP`** vinculada à faixa **Teste fechado - Alpha** passou de `3` para **`4` usuários** diretamente no Console (nenhum e-mail pessoal gravado no repositório), mantendo intacto o status **`Versão 0.1.23 (24) em análise`**. Faltam pelo menos **8** testadores na lista (total `12+`), aprovação pelo Google Play e registro da data do 12º *opt-in*.
- **Executado externamente no Google Play Console (`https://play.google.com`, `Teste fechado - Alpha > Testadores`):**
  - Adicionado o 4º endereço informado pelo usuário à lista **`Teste fechado MVP`** (fora do repositório), preservando os 3 anteriores e mantendo a lista marcada sob **Listas de e-mails**.
- **Validações e verificações:**
  - `BROWSER_HOST_FACTS` (`60ae3800-d443-4349-83d6-2ff2b20896a4`): `visited_origins: https://play.google.com`, `blocked_origins: none`.
  - Captura `final_step_271.png` inspecionada confirmando: `Ativo · Versão 0.1.23 (24) em análise · 1 país / região`, aba `Testadores`, lista marcada `Teste fechado MVP` com **`Usuários: 4`** (botão `Salvar` da faixa desabilitado porque a alteração da lista já foi salva diretamente sem alterar o vínculo da faixa).
  - Conferido que nenhum e-mail pessoal foi gravado em arquivos do repositório; `git diff --check` validado ao concluir.
- **Limitações / pendências:**
  - Faltam ainda **8+** testadores válidos na lista (observando que endereços fora do domínio `@gmail.com` só funcionam no *opt-in* se estiverem vinculados como Conta Google na Play Store do aparelho) e o cumprimento dos **14 dias contínuos** após aceitação do **12º testador** e liberação pelo Google.
- **Próximo passo:** informar os próximos **8+** e-mails de testadores (com Conta Google ativa na Play Store) para completar os **12+**, acompanhar a aprovação de **Teste fechado - Alpha** e registrar o link/data de entrada do 12º testador.

<a id="cp-183-teste-fechado-grupo-google-testadores-26112026"></a>

## CP 183 — Faixa `Teste fechado - Alpha` atualizada para Grupos do Google e links *opt-in* obtidos (26/11/2026)

- **Data e etapa:** 26/11/2026, 22h54 (America/Sao_Paulo). R7 / Fase 1 — Configuração de testadores por Grupo do Google e obtenção dos links de participação do Teste Fechado (`Teste fechado - Alpha`), continua o [CP 182](#cp-182-teste-fechado-4-testadores-na-lista-21112026).
- **Estado:** progresso **externo parcial no Play Console**. A publicação inicial da versão **`0.1.23 (24)`** em **`Teste fechado - Alpha`** já consta como **`Ativo` / `Versão disponível para testadores selecionados`** (lançamento em `21/11/2026, 20h23`). Na aba **Testadores**, a seleção foi alterada de **Listas de e-mails** (`Teste fechado MVP`) para **Grupos do Google** com o grupo configurado pelo usuário (sem gravar o endereço no repositório), links de participação Web e Android obtidos e **`1 mudança enviada para revisão`** em **Visão geral da publicação** (`Alterações em análise`). Ainda pendentes: aprovação dessa alteração de testadores pelo Google, adesão (*opt-in*) de **12+ testadores**, cumprimento dos **14 dias contínuos** e testes em Android físico (Play Billing real e pagamentos R\$ 1,00).
- **Executado externamente no Google Play Console (`https://play.google.com`, `Prisma PDV` / `br.com.pdv.mobile`, conta `6759171071905571011`):**
  - Conferido que **`Teste fechado - Alpha`** é a única faixa ativa de teste fechado (`Ativo · Última versão: 0.1.23 (24) · 1 país / região`; `Versão disponível para testadores selecionados`, `Data do lançamento: 21 de nov. 20:23`, com `Publicação gerenciada desativada` e última publicação em `21/11/2026`).
  - Na aba **Testadores**, substituída a seleção **Listas de e-mails** (onde `Teste fechado MVP` aparecia com `8` usuários, mantida salva na conta) por **Grupos do Google**, inserindo o grupo informado pelo usuário e salvando (`"Changes updated"`).
  - Conferidos os links oficiais da faixa na seção de participação: Web (`https://play.google.com/apps/testing/br.com.pdv.mobile`) e Android (`https://play.google.com/store/apps/details?id=br.com.pdv.mobile`).
  - Em **Visão geral da publicação**, confirmado que apenas essa mudança de testadores constava pendente e executado **Enviar 1 mudança para revisão**, passando para **Alterações em análise** (verificações rápidas em andamento).
- **Validações e verificações:**
  - `BROWSER_HOST_FACTS` (subagente `49d214cc-eef0-4075-b2dd-db0e408b9e88`): `visited_origins: https://play.google.com`, `blocked_origins: none`.
  - Captura final `final_step_25.png` inspecionada diretamente: confirma `Teste fechado - Alpha`, `Ativo · Última versão: 0.1.23 (24) · 1 país / região`, aba `Testadores`, opção `Grupos do Google` selecionada com o chip do grupo salvo e botões `Descartar`/`Salvar` desabilitados.
  - Conferido que nenhum endereço de e-mail de testador, grupo privado ou segredo foi gravado no repositório; `git diff --check` aprovado após as edições documentais.
- **Limitações / pendências:**
  - A troca de **Listas de e-mails** para **Grupos do Google** ficou em **Alterações em análise** após o envio em **Visão geral da publicação**; o acesso pelo novo grupo depende da liberação dessa revisão pelo Google Play.
  - Permanecem pendentes: adesão (*opt-in*) de **12+ testadores**, registro da data do 12º testador ativo para contagem dos **14 dias contínuos** e validação física completa (Play Billing real + pagamentos R\$ 1,00).
- **Próximo passo:** acompanhar a aprovação da mudança em **Visão geral da publicação**, compartilhar o ícone (`builds/play-store/icon-play-512.png`) e os links de participação com os testadores do grupo e registrar a data em que os 12+ testadores estiverem ativos para contar os 14 dias.

<a id="cp-184-teste-fechado-distribuicao-mundial-27112026"></a>

## CP 184 — Distribuição mundial do teste fechado enviada ao Google Play (27/11/2026)

- **Data e etapa:** 27/11/2026, 12h08 (America/Sao_Paulo). R7, publicação de `br.com.pdv.mobile` em `Teste fechado - Alpha`. Continuação do [CP 183](#cp-183-teste-fechado-grupo-google-testadores-26112026).
- **Executado externamente:** o Console mostrava a versão `0.1.23 (24)` ativa com apenas Brasil segmentado. Foram selecionadas todas as opções da faixa, com o Brasil, mais 176 países/regiões e `Resto do mundo`. O Console passou a mostrar `178 países / regiões` e recebeu as duas mudanças de distribuição para revisão.
- **Validação externa:** o [envio nº 3](https://play.google.com/console/u/0/developers/6759171071905571011/app/4973135436296096319/publishing/submission-activity/3/details) confirma as duas mudanças com status `Em análise`. `Publicação gerenciada` está desativada. A atividade nº 2, da troca de testadores para o grupo, consta como `Publicado` em 26/11. A aba `Testadores` mantém `Grupos do Google` selecionado e o [link oficial de participação](https://play.google.com/apps/testing/br.com.pdv.mobile). A API de produção respondeu `HTTP 200` com `{"status":"ok"}` em `/saude` no reteste HTTPS fora da restrição de rede do shell.
- **Limitações e pendências:** a aprovação da ampliação e a adesão ou instalação fora do Brasil ainda não foram confirmadas. `adb devices -l` não encontrou aparelho conectado para reproduzir a abertura do app. Não houve novo build, alteração na API ou aprovação de teste físico. O requisito de 12 participantes por 14 dias continua aberto.
- **Próximo passo:** verificar a aprovação da expansão e confirmar participação, instalação e abertura a partir de uma conta Google Play de outro país que seja membro do grupo.

<a id="cp-185-teste-fechado-distribuicao-mundial-publicada-27112026"></a>

## CP 185 — Distribuição mundial do teste fechado publicada (27/11/2026)

- **Data e etapa:** 27/11/2026, 12h17 (America/Sao_Paulo), horário de publicação exibido pelo Console. R7, `Teste fechado - Alpha`, versão `0.1.23 (24)`. Confirma o [CP 184](#cp-184-teste-fechado-distribuicao-mundial-27112026).
- **Validação externa:** em `Detalhes do envio`, após recarregar a página, o Google Play Console mostra **Publicado** para o [envio nº 3](https://play.google.com/console/u/0/developers/6759171071905571011/app/4973135436296096319/publishing/submission-activity/3/details). As duas mudanças são a adição de 176 países/regiões e a adição de `Resto do mundo` às opções existentes da faixa, que já incluíam o Brasil. A página do envio ficou aberta para o usuário.
- **Limitações e pendências:** publicação da configuração de distribuição confirmada. Instalação e abertura fora do Brasil ainda precisam de teste físico. Os 12 participantes por 14 dias contínuos continuam pendentes.
- **Próximo passo:** confirmar adesão, instalação e abertura em um Android com conta Google Play de outro país vinculada ao grupo de testadores. [Link de participação](https://play.google.com/apps/testing/br.com.pdv.mobile).

<a id="cp-186-tentativa-teste-internacional-play-27112026"></a>

## CP 186 — Verificação parcial do link e do aparelho para o teste internacional (27/11/2026)

- **Data e etapa:** 27/11/2026, 14h47 (America/Sao_Paulo). R7, `Teste fechado - Alpha`, `0.1.23 (24)`. Continuação do [CP 185](#cp-185-teste-fechado-distribuicao-mundial-publicada-27112026).
- **Verificação externa em navegador:** o [link de participação](https://play.google.com/apps/testing/br.com.pdv.mobile) mostrou `You are a tester` para a conta já autenticada. O link de download dessa página abriu uma resposta de página inexistente no navegador de desktop. O país da conta não foi verificado.
- **Evidência no Android físico:** ADB no Samsung SM-S938B/Android 17 confirmou o pacote `br.com.pdv.mobile` na versão `0.1.23 (24)` já instalado por `com.android.vending`. O link foi encaminhado ao navegador do aparelho, que permaneceu com a tela bloqueada. O instalador registrado comprova a origem da instalação existente. A adesão internacional, uma nova instalação e a abertura não foram validadas.
- **Próximo passo:** obter acesso a um Android desbloqueado com conta Google Play de outro país que já seja membro do grupo. Preferir um aparelho sem o Prisma PDV instalado para validar o download pela Play Store e a primeira abertura. Nenhum dado do app foi removido. O item de teste internacional permanece aberto.

<a id="cp-187-teste-fisico-play-e-abertura-0123-27112026"></a>

## CP 187 — Ficha indisponível na Play Store do Samsung e abertura da cópia instalada confirmada (27/11/2026)

- **Data e etapa:** 27/11/2026, 14h50 (America/Sao_Paulo). R7, teste físico do Prisma PDV `0.1.23 (24)`, após o [CP 186](#cp-186-tentativa-teste-internacional-play-27112026).
- **Validação em Android físico:** em Samsung SM-S938B/Android 17, a ficha de `br.com.pdv.mobile` abriu no aplicativo `com.android.vending` e exibiu `O item não foi encontrado.`. A cópia já presente, identificada pelo Android como instalada pela Play Store, iniciou do zero e mostrou `Prisma PDV` e o botão `Começar`. A atividade principal permaneceu em primeiro plano após a tela inicial carregar.
- **Limitações e próximo passo:** o país da conta ativa não foi identificado durante a abertura da ficha e nenhum novo download foi iniciado. Conferir o país da conta e repetir do link de participação com conta de outro país, membro do grupo, em dispositivo apto a instalar. Nenhuma configuração de publicação ou dado do app foi alterado.

<a id="cp-188-pais-da-conta-play-do-samsung-confirmado-27112026"></a>

## CP 188 — Conta ativa da Play Store do Samsung confirmada como Brasil (27/11/2026)

- **Data e etapa:** 27/11/2026, 14h52 (America/Sao_Paulo). R7, continuação do teste físico do [CP 187](#cp-187-teste-fisico-play-e-abertura-0123-27112026).
- **Validação no aparelho:** na Play Store do Samsung, `Configurações > Geral > Preferências da conta e do dispositivo > País e perfis` mostrou `Brasil`. O erro da ficha observado no CP 187 ocorreu nessa conta. O emulador disponível usa uma imagem Google APIs sem Play Store habilitada. O Prisma PDV foi devolvido ao primeiro plano do Samsung após a consulta.
- **Limitações e próximo passo:** uma conta estrangeira elegível não foi disponibilizada para a instalação real. Para completar o teste, usar a conta de outro país já incluída no Grupo do Google e um Android apto à instalação pela Play Store. Registrar o resultado do link, da instalação e da primeira abertura. O país da conta consultada não foi alterado.

<a id="cp-189-erro-play-reproduzido-pelo-link-27112026"></a>

## CP 189 — Erro da Play Store reproduzido pelo link de adesão (27/11/2026)

- **Data e etapa:** 27/11/2026, 14h56 (America/Sao_Paulo). R7, investigação da distribuição de `0.1.23 (24)` em `Teste fechado - Alpha`. Continuação do [CP 188](#cp-188-pais-da-conta-play-do-samsung-confirmado-27112026).
- **Validação externa em Android físico:** no Chrome do Samsung, o [link de adesão](https://play.google.com/apps/testing/br.com.pdv.mobile) mostrou `You are a tester`. Tocar no link de download dessa própria página abriu a Play Store nativa com `O item não foi encontrado`. O seletor da Play Store confirmou a mesma conta que o navegador de desktop reconhecia como participante. A origem Play Store da cópia existente também foi conferida por ADB.
- **Limitações e próximo passo:** novo download bloqueado pela ficha. Conferir faixa, elegibilidade, catálogo e causas de distribuição no Console antes de alterar a configuração ou repetir a instalação. Nenhuma conta foi trocada e nenhum dado do app foi apagado.

<a id="cp-190-integracoes-na-versao-0123-de-teste-27112026"></a>

## CP 190 — Integrações presentes na versão 0.1.23 de teste e dependências de ativação (27/11/2026)

- **Data e etapa:** 27/11/2026, 14h57 (America/Sao_Paulo). R6 e R7, auditoria solicitada antes da próxima implementação. Complementa os [CPs 165](#cp-165-n2-conectar-com-mercado-pago-oauth-no-servidor-e-gateways-do-lojista-18112026), [169](#cp-169-etapa-2-design-solar-balcao-maquininhas-pagamentos-e-play-billing-no-mobile-19112026), [180](#cp-180-aab-producao-0123-billing-830-gerado-e-verificado-21112026) e [185](#cp-185-teste-fechado-distribuicao-mundial-publicada-27112026).
- **Artefatos conferidos:** `builds/pdv-producao-0.1.23-aab.aab` é a versão `0.1.23 (24)` publicada em `Teste fechado - Alpha` e aponta para `pdv-api`. O APK local `builds/pdv-homologacao-0.1.23.apk`, com a mesma versão, aponta para `pdv-api-homologacao`. SHA256 de ambos conferido contra os manifestos. Bundle Hermes do AAB conferido nas entradas do pacote e módulo nativo `PdvPlayBilling` encontrado no DEX dos dois artefatos. A referência de código na branch é `e31fe5b`. A abertura da cópia instalada pela loja no Samsung é evidência anterior do [CP 187](#cp-187-teste-fisico-play-e-abertura-0123-27112026).
- **O que a versão entrega:** Mercado Pago com conexão OAuth por loja, Pix dinâmico e confirmação do servidor. Point permanece manual. InfinitePay com InfiniteTag, Checkout de Pix e cartão e confirmação via `payment_check`. InfiniteTap exige confirmação do operador e NSU ou código do comprovante. Stone e outras maquininhas têm registro manual identificado. Play Billing 8.3.0 inclui consulta de oferta, compra e restauração no app, com validação, confirmação e tratamento de notificações no servidor.
- **Operação verificada externamente:** EasyPanel em leitura confirmou `pdv-api` no SHA `f689089` e `pdv-api-homologacao` em `e37e140`. A chave de cifra de pagamentos e a URL pública usada nos webhooks estavam ausentes nos dois serviços, assim como as credenciais OAuth/assinatura de webhook do Mercado Pago e a configuração de verificação e notificações do Play Billing. Sem a chave de cifra, os ambientes de cobrança de Mercado Pago e InfinitePay retornam indisponibilidade após autenticação, conforme `iniciarApi.ts`, `cobrancasPix.ts` e `cobrancasInfinitePay.ts`. Em ambos, `GET /saude` e `GET /auth/cadastro/configuracao` retornaram 200, `GET /assinatura/configuracao` retornou 200 com `modoGratuito: true` e `canal: disabled`, e os dois `GET /pagamentos/*/conexao` retornaram 401 sem sessão, confirmando a presença das rotas protegidas.
- **Validação local:** 103 testes de API em seis suítes e 44 testes mobile em cinco suítes passaram. Cobertura dirigida a Pix, OAuth e vínculo por loja, Checkout InfinitePay, pagamentos manuais, Play Billing e persistência do checkout. Provedores simulados nos testes. Fora de pagamentos, a busca EAN com o catálogo próprio e Open Food Facts, Open Beauty Facts e Open Products Facts está implantada, com atribuição no app e evidência anterior em [CP 161](#cp-161-n1-producao-zerada-api-implantada-e-0119-com-atribuicao-18112026). A amostra física de 100 produtos e o p95 em 4G seguem abertos.
- **Limites:** nenhum pagamento, compra de assinatura, recebimento na conta do lojista, estorno ou novo teste físico foi realizado nesta auditoria. Nenhuma mudança de código, build, configuração ou deploy e nenhum aceite de provedor ou do usuário. O novo download da Play segue em investigação no [CP 189](#cp-189-erro-play-reproduzido-pelo-link-27112026). O registro de conta de revisão no CP 175 comprova acesso de revisor, enquanto a compra/validação via Play continua pendente.
- **Próximo passo:** começar pelo Mercado Pago no ambiente de homologação. Configurar a chave de cifra, a URL pública e o acesso do provedor para validar primeiro Pix em sandbox. Depois, testar OAuth e QR → pagamento → confirmação automática → venda sincronizada e conta recebedora no Android de teste. InfinitePay e Play Billing seguem em ciclos próprios. Stone e InfiniteTap continuam como registro manual até existir conector automático.

<a id="cp-191-falta-adesao-ao-grupo-alpha-27112026"></a>

## CP 191 — Conta do Samsung ainda não participa do Grupo do Google da faixa Alpha (27/11/2026)

- **Data e etapa:** 27/11/2026, 14h59 (America/Sao_Paulo). R7, diagnóstico da distribuição de `0.1.23 (24)`. Continuação do [CP 189](#cp-189-erro-play-reproduzido-pelo-link-27112026).
- **Validação externa:** Alpha ativa, versão disponível para testadores selecionados, lançamento completo, `178 de 178` países/regiões e um Grupo do Google vinculado. A faixa de teste interno está inativa e sem versões. No Google Groups, a mesma conta que a Play Store do Samsung está usando viu `Participar do grupo` e `Você não tem permissão para acessar o conteúdo` no grupo vinculado. A [documentação do Play Console](https://support.google.com/googleplay/android-developer/answer/9845334?hl=pt-BR) exige que a conta integre o grupo antes de aderir ao teste.
- **Evidência adicional:** a cópia presente no Samsung foi instalada pela Play Store em 22/11, antes da troca da lista de e-mails pelo Grupo do Google. O Android suporta arquivamento com preservação dos dados do app. A cópia foi mantida instalada enquanto a ficha continua indisponível.
- **Limitações e próximo passo:** a revisão automática bloqueou o botão `Participar do grupo` por falta de autorização explícita para a alteração de associação. Solicitar autorização, ingressar com a mesma conta, repetir o link de adesão e verificar download e abertura na Play Store. A associação e a faixa ainda não foram alteradas. A consulta ao catálogo de dispositivos exigiu termos adicionais e foi interrompida.

<a id="cp-192-conta-samsung-inscrita-no-grupo-alpha-27112026"></a>

## CP 192 — Conta do Samsung inscrita no Google Groups da faixa Alpha (27/11/2026)

- **Data e etapa:** 27/11/2026, 15h07 (America/Sao_Paulo). R7, correção da condição de elegibilidade registrada no [CP 191](#cp-191-falta-adesao-ao-grupo-alpha-27112026).
- **Executado externamente após autorização explícita:** a mesma conta usada na Play Store do Samsung ingressou no Grupo do Google vinculado ao teste fechado. Na inscrição, foi escolhido `Nenhum e-mail` e o perfil do Google não foi vinculado à exibição no grupo. O Google Groups confirmou a associação em `Minhas configurações de associação`, com a ação `Sair do grupo` disponível.
- **Limitações e próximo passo:** associação confirmada no grupo. Reabrir o link oficial no Samsung e conferir se a Play Store já recebeu a elegibilidade. Download e abertura por esse fluxo ainda aguardam o reteste.

<a id="cp-193-primeiro-reteste-apos-adesao-alpha-27112026"></a>

## CP 193 — Primeiro reteste pela Play Store após a adesão ao grupo (27/11/2026)

- **Data e etapa:** 27/11/2026, 15h09 (America/Sao_Paulo). R7, validação no Samsung SM-S938B/Android 17. Continuação do [CP 192](#cp-192-conta-samsung-inscrita-no-grupo-alpha-27112026).
- **Validação externa:** o link de participação aberto no Chrome do Samsung mostrou `You are a tester`. O link de download na página abriu o aplicativo Play Store, que ainda exibiu `O item não foi encontrado`. Este foi o primeiro reteste, cerca de dois minutos após confirmar a associação ao grupo.
- **Limitações e próximo passo:** o download permaneceu bloqueado nesse reteste. Renovar a sessão da loja e repetir o fluxo. A cópia já existente foi mantida instalada.

<a id="cp-194-preparo-sandbox-mercado-pago-27112026"></a>

## CP 194 — API preparada para o sandbox Pix do Mercado Pago (27/11/2026)

- Em 27/11/2026, às 15h11 (America/Sao_Paulo), R6. Continua a conferência do [CP 190](#cp-190-integracoes-na-versao-0123-de-teste-27112026).
- O código local da API aceita `PDV_MP_SANDBOX_TOKEN_SHA256` apenas com o endereço HTTPS de homologação e a chave de cifra de pagamentos. O cliente da Orders API confere o token antes de cada chamada. O sandbox usa o pagador de teste da documentação e `APRO`, com OAuth e chamadas à InfinitePay desativadas nesse modo. A configuração é opcional. Arquivos modificados em `apps/api/src/`, `apps/api/test/mercadoPagoUnidade.test.ts` e [roteiro N2](n2-pix-mercadopago.md). Base `e31fe5b`, sem commit deste lote.
- A verificação de tipos da API passou. Os 93 testes de quatro suítes passaram, cobrindo credencial do sandbox, Pix, OAuth e InfinitePay com provedores simulados. O script que chama a Orders API parou antes da primeira requisição por falta de credencial de teste.
- No EasyPanel, `pdv-api-homologacao` continuava em `e37e140`, com deploy automático desativado e variáveis de pagamento ausentes. O painel de integrações do Mercado Pago pediu login. O [roteiro oficial de teste Pix](https://www.mercadopago.com.br/developers/pt/docs/checkout-api-orders/integration-test/pix) prevê QR em `waiting_transfer` e aprovação automática posterior. A API de homologação ainda aguarda implantação e configuração. Geração de QR, confirmação e sincronização externas não foram executadas. Nenhum pagamento, alteração de produção ou aceite.
- Próximo passo é concluir o login no painel e obter o Access Token na seção **Credenciais de teste**. Com a credencial disponível, implantar e configurar `pdv-api-homologacao`, conectar a loja de teste, conferir o QR, acompanhar a confirmação e verificar o sync da venda.

<a id="cp-195-ficha-play-alpha-e-abertura-restabelecidas-27112026"></a>

## CP 195 — Ficha do teste fechado acessível e app aberto pela Play Store (27/11/2026)

- **Data e etapa:** 27/11/2026, 15h14 (America/Sao_Paulo). R7, `0.1.23 (24)` em Samsung SM-S938B/Android 17. Continuação do [CP 193](#cp-193-primeiro-reteste-apos-adesao-alpha-27112026).
- **Executado e validado no aparelho:** o cache da Play Store foi limpo por `Limpar cache` e confirmado em `0 B`. Às 15h13, seguir o link de download da página de adesão abriu `Prisma PDV (acesso antecipado)` na Play Store. O botão `Abrir` carregou a tela inicial `Prisma PDV` / `Começar`. A confirmação veio após a adesão ao grupo e a limpeza do cache. O efeito de cada etapa não foi isolado.
- **Limitações e próximo passo:** a abertura foi da cópia já instalada. Validar novo download pela própria loja com arquivamento temporário, preservando dados do app.

<a id="cp-196-reinstalacao-e-abertura-confirmadas-na-play-alpha-27112026"></a>

## CP 196 — Reinstalação e abertura do Prisma PDV pela Play Store confirmadas (27/11/2026)

- **Data e etapa:** 27/11/2026, 15h18 (America/Sao_Paulo). R7, teste fechado Alpha com `0.1.23 (24)` em Samsung SM-S938B/Android 17, conta Google Play registrada no Brasil. Continuação do [CP 195](#cp-195-ficha-play-alpha-e-abertura-restabelecidas-27112026).
- **Validação física de ponta a ponta:** o APK foi arquivado pela função do Android que mantém os dados, com `installed=false` e sem caminho de APK ativo. Pelo [link oficial](https://play.google.com/apps/testing/br.com.pdv.mobile), a ficha de acesso antecipado mostrou `Restaurar` e, após acionar o botão, progresso de download e verificação do Play Protect. Ao concluir, foram encontrados quatro APKs instalados, `installerPackageName=com.android.vending`, `versionName=0.1.23`, `versionCode=24` e `lastUpdateTime` às 15h17. O botão `Abrir` da Play Store carregou `Prisma PDV` e `Começar` no aparelho. O Android manteve as referências ao armazenamento de dados do usuário durante a restauração. Os APKs de contingência e os arquivos temporários foram removidos após o sucesso.
- **Limitações e próximo passo:** o reteste comprova novo download e abertura na conta do Samsung, por restauração com dados preservados. Falta repetir em conta Google Play de outro país e acompanhar o requisito de 12 participantes por 14 dias contínuos. Não houve alteração de versão, configuração da faixa ou código do app neste teste.

<a id="cp-197-mercado-pago-validacao-adicional-27112026"></a>

## CP 197 — Mercado Pago solicitou verificação adicional para criar a aplicação (27/11/2026)

- Em 27/11/2026, às 15h18 (America/Sao_Paulo), R6. O usuário devolveu o navegador após o login solicitado no [CP 194 do sandbox](#cp-194-preparo-sandbox-mercado-pago-27112026).
- Foram conferidas as duas páginas de integrações. A conta autenticada não apresentava uma aplicação Prisma PDV. A opção de criar aplicação levou à verificação adicional da identidade do titular. A criação não foi concluída e nenhuma credencial de outra aplicação foi usada.
- A credencial de teste dedicada permanece pendente. Homologação, QR, confirmação e sync externos continuam em aberto. A conexão comercial vai usar a própria conta de cada lojista, conforme reafirmado pelo usuário. A integração presencial Point é a próxima frente autorizada para débito e crédito. [Guia do Point](https://www.mercadopago.com.br/developers/pt/docs/mp-point/payment-processing).
- Próximo passo no Pix é concluir a verificação adicional no Mercado Pago. O código da integração de cartão pode avançar localmente enquanto esse acesso estiver pendente.

<a id="cp-198-build-alpha-e-nota-de-atualizacao-27112026"></a>

## CP 198 — Build Alpha conferida e texto da atualização preparado (27/11/2026)

- **Data e etapa:** 27/11/2026, 15h25 (America/Sao_Paulo). R7, verificação do pacote e preparação do reteste internacional após o [CP 196](#cp-196-reinstalacao-e-abertura-confirmadas-na-play-alpha-27112026).
- **Verificação local e evidência externa anterior:** o AAB mais recente e a configuração Android correspondem a `0.1.23 (24)`. O SHA256 do AAB coincide com o do [CP 180](#cp-180-aab-producao-0123-billing-830-gerado-e-verificado-21112026). O Play Console já exibia esse pacote como ativo em `Teste fechado - Alpha`, com `178 de 178` na distribuição publicada e confirmada no [CP 185](#cp-185-teste-fechado-distribuicao-mundial-publicada-27112026). A Play Store entregou o mesmo código de versão no Samsung no CP 196. A atualização de 27/11 foi de distribuição da build existente.
- **Construído:** o [guia de teste fechado](play-console-teste-fechado.md) passou a apontar para a faixa vigente, o link de participação e o envio publicado. O texto de notas descreve a atualização do Play Billing na build e a data da expansão internacional.
- **Limitações e próximo passo:** o usuário confirmou que não dispõe de uma conta Google Play de outro país. Instalação e abertura internacionais continuam pendentes. A conexão com o navegador expirou, inclusive após reiniciar a sessão de controle. Falta confirmar a tela atual das notas e gravar o texto no Console quando o acesso for restabelecido.

<a id="cp-199-point-debito-credito-api-27112026"></a>

## CP 199 — Débito e crédito no Mercado Pago Point implementados na API (27/11/2026)

- Em 27/11/2026, às 15h30 (America/Sao_Paulo), R6. Trabalho local de cartão enquanto a autenticação adicional do [CP 197](#cp-197-mercado-pago-validacao-adicional-27112026) impede continuar no sandbox externo.
- A API lista os terminais Point em modo PDV vinculados à conta Mercado Pago da loja. A order de débito ou crédito usa essa conta, o terminal e a chave de idempotência por pagamento. O cartão é processado no terminal. O sync aceita e vincula a cobrança confirmada para a mesma loja, venda, meio e valor. Solicitação de cancelamento assíncrono no terminal mantém a cobrança pendente. O novo fluxo é habilitado somente com a configuração local de sandbox preparada no CP 194.
- Código em `apps/api/src/pagamentos/mercadoPago.ts`, `apps/api/src/servicos/cobrancasPix.ts`, `apps/api/src/servicos/sync.ts`, `apps/api/src/rotas/pagamentos.ts` e `packages/shared/src/contrato.ts`. A configuração da order Point utiliza o JSON de pedido existente, sem migração de banco. Sem novo APK, deploy ou commit neste lote.
- Passaram 103 testes de API em cinco suítes e 2 testes do contrato shared. Os testes com terminal simulado cobrem débito, crédito, terminal por conta, repetição da order, cancelamento ainda pendente e push/pull da venda confirmada. A verificação de tipos da API, shared e mobile e `git diff --check` passaram.
- Faltam a credencial dedicada, o fluxo Pix real no sandbox, a interface Point no caixa Android e a validação de débito e crédito com o provedor. Nenhuma ordem foi criada no Mercado Pago nesta sessão. O próximo passo é concluir a verificação adicional e executar primeiro o ciclo Pix em homologação. [Guia do Point](https://www.mercadopago.com.br/developers/pt/docs/mp-point/payment-processing) · [Terminal de teste](https://www.mercadopago.com.br/developers/pt/docs/mp-point/integration-test).

<a id="cp-200-notas-alpha-atualizacao-de-distribuicao-publicadas-27112026"></a>

## CP 200 — Notas da atualização de distribuição publicadas na faixa Alpha (27/11/2026)

- **Data e etapa:** 27/11/2026, 15h31 (America/Sao_Paulo). R7, edição da versão `0.1.23 (24)` em `Teste fechado - Alpha`. Continuação do [CP 198](#cp-198-build-alpha-e-nota-de-atualizacao-27112026).
- **Executado externamente:** as notas em `pt-BR` foram salvas com a descrição da expansão do teste em 27/11 para 178 países e regiões, usando o mesmo pacote Android `0.1.23` de código `24`. O texto mantém a descrição das funcionalidades da build e identifica a versão `8.3.0` da biblioteca de cobrança. O pacote e o lançamento exibido de 21/11 não foram alterados.
- **Validação externa:** ao reabrir os [detalhes da versão ativa](https://play.google.com/console/u/0/developers/6759171071905571011/app/4973135436296096319/tracks/4699275632427036422/releases/2/details), o Console exibiu o novo texto em `Notas da versão` e `Versão disponível para testadores selecionados`. A `Visão geral da publicação` não mostrou alterações aguardando revisão ou publicação. A ficha web do app abriu e mostrou 21/11 como data da versão, sem seção de notas visível.
- **Limitações e próximo passo:** notas confirmadas na versão publicada no Console. A exibição das notas na Play Store nativa pode ser conferida no Samsung. A instalação internacional continua pendente de uma conta Google Play de outro país.

<a id="cp-201-notas-confirmadas-na-play-store-do-samsung-27112026"></a>

## CP 201 — Notas da faixa Alpha confirmadas na Play Store do Samsung (27/11/2026)

- **Data e etapa:** 27/11/2026, 15h33 (America/Sao_Paulo). R7, confirmação externa das notas da build `0.1.23 (24)` após o [CP 200](#cp-200-notas-alpha-atualizacao-de-distribuicao-publicadas-27112026).
- **Validação em Android físico:** a ficha `Prisma PDV (acesso antecipado)` foi aberta na Play Store do Samsung SM-S938B. A seção `Novidades` exibiu o texto salvo, incluindo a data 27/11/2026, as 178 opções de países e regiões e a indicação de que o pacote Android segue `0.1.23 (código 24)`.
- **Resultado e próximo passo:** publicação das notas confirmada tanto no Console quanto para a conta testadora do Samsung. A evidência cobre uma conta Google Play no Brasil. O próximo teste de distribuição permanece a instalação e abertura com conta de outro país.

<a id="cp-202-pix-roteiro-remoto-e-formulario-27112026"></a>

## CP 202 — Roteiro Pix remoto validado com simulação e formulário do sandbox preparado (27/11/2026)

- Em 27/11/2026, às 15h45 (America/Sao_Paulo), R6. O usuário concluiu a verificação adicional do [CP 197](#cp-197-mercado-pago-validacao-adicional-27112026). O formulário de criação de aplicação abriu com Checkout Transparente e API de Orders. Foi preparado o nome `Prisma PDV Sandbox`. O formulário exige autorização de uso de dados e declaração de conformidade com os Termos e Condições. A autorização foi solicitada ao usuário antes do envio. A aplicação ainda não foi criada.
- `scripts/homologar-mercadopago-pix.mts` recebeu modo remoto restrito ao host de homologação, com cadastro por prova, cobrança, verificação do QR, reenvio idempotente, consulta, sync e vínculo. O valor de teste padrão remoto segue o exemplo de R$ 50,00 da documentação. Sem commit deste lote. [Roteiro oficial](https://www.mercadopago.com.br/developers/pt/docs/checkout-api-orders/integration-test/pix).
- O modo remoto foi exercitado com Fastify e PGlite locais e transportes simulados. Passaram as seis etapas, do cadastro de teste ao push e pull de uma venda, com QR fictício, transição `aguardando` → `paga` e vínculo da cobrança. A evidência `builds/n2-mercadopago-pix-roteiro-simulado.json` foi identificada como simulação local. O preflight sem credenciais recusou iniciar e `git diff --check` passou.
- No EasyPanel, o serviço `pdv-api-homologacao` continuava em `e37e140`, com deploy automático desligado e sandbox desativado. O agendamento de backup de `pdv-postgres-homologacao` está habilitado. Nenhuma configuração, publicação ou cobrança real foi alterada. QR, confirmação automática e sync com o Mercado Pago aguardam credencial de teste e implantação.
- Próximo passo é enviar o formulário após autorização, obter a credencial de teste, implantar e configurar somente a API de homologação e executar o roteiro contra o provedor de teste.

<a id="cp-203-aplicacao-mercado-pago-sandbox-criada-27112026"></a>

## CP 203 — Aplicação Prisma PDV Sandbox criada no Mercado Pago (27/11/2026)

- Em 27/11/2026, às 15h47 (America/Sao_Paulo), R6. Após autorização explícita do usuário, a declaração foi marcada e o formulário preparado no [CP 202](#cp-202-pix-roteiro-remoto-e-formulario-27112026) foi enviado.
- O painel do Mercado Pago confirmou a criação de `Prisma PDV Sandbox` como Checkout Transparente com API de Orders. O seletor mostrou **Teste** ativo e o painel exibiu as credenciais de teste. O Access Token foi acessado sem registrá-lo. [Aplicação no Mercado Pago](https://www.mercadopago.com.br/developers/panel/app/6176847304427710).
- Esta evidência comprova a criação da aplicação. A implantação e o ciclo Pix externo ainda estão em preparação. Próximo passo é usar a credencial de teste na configuração de homologação e conferir QR, consulta autenticada e vínculo da venda.

<a id="cp-204-pix-api-local-com-sandbox-externo-27112026"></a>

## CP 204 — Pix confirmado no sandbox do Mercado Pago com a API local (27/11/2026)

- Em 27/11/2026, às 15h50 (America/Sao_Paulo), R6. Continuação do [CP 203](#cp-203-aplicacao-mercado-pago-sandbox-criada-27112026). O roteiro usou o Access Token da aplicação de teste com a API Prisma local e PGlite em memória.
- O Mercado Pago retornou um QR de teste para R$ 50,00, o mesmo pagamento foi reenviado sem duplicidade e a consulta autenticada confirmou `aguardando` → `paga` em 12 s. A API local aceitou a venda no push, devolveu uma ocorrência no pull e conferiu o vínculo e o valor pago. Evidência `builds/n2-mercadopago-pix-api-local-provedor.json`, sem credencial, código ou QR. A confirmação veio da consulta e nenhuma transferência real ocorreu.
- Código do sandbox, contratos e roteiro fixados no commit `e470e02` para implantar a API de homologação. Este teste comprova o provedor externo com API local. A API hospedada ainda precisa ser configurada e receber o mesmo ciclo. Próximo passo é implantar exclusivamente em `pdv-api-homologacao` e repetir o teste por HTTPS.

<a id="cp-205-configuracao-pix-homologacao-deploy-27112026"></a>

## CP 205 — Sandbox Pix configurado e deploy de homologação solicitado (27/11/2026)

- Em 27/11/2026, às 15h53 (America/Sao_Paulo), R6. Continua o [CP 204](#cp-204-pix-api-local-com-sandbox-externo-27112026). Commit `e470e02` publicado apenas em `codex/pdv-homologacao-real`. [CI 46052781847](https://github.com/romulosutil/prisma-pdv-app/actions/runs/46052781847) disparado com deploy de produção desativado.
- EasyPanel recebeu a chave de cifra de homologação, a URL pública de homologação e o SHA256 do Access Token de teste. A leitura confirmou as 14 variáveis anteriores preservadas e as três adições somente em `pdv-api-homologacao`, com autoDeploy desligado. O backup local manual `pdv-pre-pix-sandbox-e470e02` foi solicitado ao agendamento existente de `pdv-postgres-homologacao`; conclusão do backup ainda não conferida.
- O deploy de `pdv-api-homologacao` foi solicitado. A prontidão do contêiner e o fluxo Pix remoto ainda estão em validação. Produção foi preservada. Próximo passo é comprovar o novo contêiner por HTTPS e executar o roteiro com uma loja descartável.

<a id="cp-206-pix-homologacao-implantada-e-retry-email-27112026"></a>

## CP 206 — API de homologação implantada e primeira tentativa remota interrompida no e-mail (27/11/2026)

- Em 27/11/2026, às 15h55 (America/Sao_Paulo), R6. Continua o [CP 205](#cp-205-configuracao-pix-homologacao-deploy-27112026). EasyPanel confirmou `e470e02` em `pdv-api-homologacao`. HTTPS retornou saúde 200 e a nova rota protegida de terminais 401 sem sessão. O [CI 46052781847](https://github.com/romulosutil/prisma-pdv-app/actions/runs/46052781847) estava em andamento.
- A preparação da loja descartável parou ao consultar a caixa de teste Mail.tm, com HTTP 429. A tentativa remota encerrou antes de cadastrar a loja ou criar cobrança no Mercado Pago. A validação do [CP 204](#cp-204-pix-api-local-com-sandbox-externo-27112026) continua comprovada para API local e sandbox externo.
- Próximo passo é repetir o cadastro com espera progressiva respeitando o limite do serviço de e-mail e executar o ciclo remoto completo. A configuração do sandbox já está ativa na homologação. Produção preservada.

<a id="cp-207-pix-remoto-qr-com-confirmacao-pendente-27112026"></a>

## CP 207 — Pix remoto gerou QR e ficou aguardando confirmação no Mercado Pago (27/11/2026)

- Em 27/11/2026, às 16h00 (America/Sao_Paulo), R6. O [CI 46052781847](https://github.com/romulosutil/prisma-pdv-app/actions/runs/46052781847) concluiu com sucesso para `e470e02`. Após retentar o e-mail de teste com intervalo maior, a API hospedada cadastrou a loja descartável, conectou a credencial de teste, criou QR de R$ 50,00 e devolveu a mesma cobrança no reenvio.
- A cobrança permaneceu `aguardando` na janela de 70 s e constou como `Ação requerida` no painel Teste. O roteiro encerrou antes do push. A primeira evidência foi preservada em `builds/n2-mercadopago-pix-homologacao-primeira-espera.json`. A confirmação automática e o vínculo já passaram com a API local no [CP 204](#cp-204-pix-api-local-com-sandbox-externo-27112026).
- Próximo passo é verificar a order no painel e repetir com uma janela maior. A validação externa da confirmação e da sincronização na API hospedada permanece aberta.

<a id="cp-208-pix-sandbox-ponta-a-ponta-homologacao-27112026"></a>

## CP 208 — Pix do Mercado Pago aprovado de ponta a ponta em homologação (27/11/2026)

- Em 27/11/2026, às 16h04 (America/Sao_Paulo), R6. Reteste após os [CPs 206](#cp-206-pix-homologacao-implantada-e-retry-email-27112026) e [207](#cp-207-pix-remoto-qr-com-confirmacao-pendente-27112026). `pdv-api-homologacao` executou `e470e02` e o [CI 46052781847](https://github.com/romulosutil/prisma-pdv-app/actions/runs/46052781847) foi aprovado. Somente o ambiente de homologação recebeu a configuração.
- Por HTTPS, o roteiro criou uma loja descartável, conectou a credencial de teste cifrada e recebeu do Mercado Pago um QR Pix de R$ 50,00 de teste. A repetição da criação devolveu a mesma cobrança. O sandbox aprovou automaticamente e a consulta autenticada da API levou o estado de `aguardando` a `paga`, 5,7 s depois de registrado o QR, sem intervenção no painel ou webhook.
- A API aceitou a venda e o reenvio da mesma mutação. O `sync/pull` retornou uma única venda, com pagamento Mercado Pago integrado de R$ 50,00. A consulta à cobrança confirmou o vínculo e o valor pago. As seis etapas do roteiro passaram. Evidência `builds/n2-mercadopago-pix-homologacao.json` e histórico da primeira espera preservado separadamente. [Procedimento de teste Pix do provedor](https://www.mercadopago.com.br/developers/pt/docs/checkout-api-orders/integration-test/pix).
- Validação externa por HTTP, em sandbox, com a credencial da loja de teste. OAuth do lojista, validação física no Android, webhook e transações de produção seguem pendentes. Próximo passo é validar o mesmo fluxo pelo Android e a conexão OAuth do próprio lojista.

<a id="cp-209-oauth-credenciais-ativacao-pendente-27112026"></a>

## CP 209 — Mercado Pago exige ativação no painel para liberar chaves OAuth (27/11/2026)

- Em 27/11/2026, às 16h08 (America/Sao_Paulo), R6. Após o [CP 208](#cp-208-pix-sandbox-ponta-a-ponta-homologacao-27112026), o usuário solicitou OAuth e o ciclo Pix no Android com a conta do lojista.
- No [painel Prisma PDV Sandbox](https://www.mercadopago.com.br/developers/panel/app/6176847304427710), a área Produção exibe o formulário de ativação que libera Client ID e Client Secret. O formulário pede setor, site e novo aceite. Foi solicitada autorização explícita para a ativação e o aceite. O formulário ficou aberto, sem envio. A autorização anterior era para a criação da aplicação.
- A API de homologação permanece com o sandbox de token direto comprovado no CP 208. A preparação local pode avançar, com OAuth restrito às credenciais de teste. Próximo passo é cadastrar o callback e configurar as chaves após o aceite, conectar uma conta vendedora de teste e repetir QR, confirmação e sync no Android.

<a id="cp-210-oauth-sandbox-preparado-e-apk-no-samsung-27112026"></a>

## CP 210 — API preparada para OAuth de teste e APK aberto no Samsung (27/11/2026)

- Em 27/11/2026, às 16h16 (America/Sao_Paulo), R6. Após o [CP 209](#cp-209-oauth-credenciais-ativacao-pendente-27112026), a API passou a aceitar o modo OAuth de teste no deploy hospedado com a configuração de sandbox e o callback exato de homologação. A troca e a renovação aceitam somente resposta com `live_mode=false` e vendedor identificado. O Pix usa o token OAuth da loja. O modo token direto continua com a credencial de teste fixada.
- Em `apps/api/src/rotas/pagamentos.ts`, a consulta autenticada do InfinitePay desativado retorna conexão vazia para a tela de Maquininhas carregar a conexão do Mercado Pago. As operações do InfinitePay no sandbox continuam desativadas. Mudanças locais em `apps/api/src/{configuracao,deps,iniciarApi}.ts`, `servicos/{conexoesMercadoPago,oauthMercadoPago,cobrancasPix}.ts`, `rotas/pagamentos.ts` e testes de OAuth e InfinitePay.
- Validação local com `tsc --noEmit` e 101 testes aprovados em quatro suítes de OAuth, Mercado Pago, Pix e InfinitePay. Os novos cenários cobrem QR com OAuth simulado, rejeição de credenciais sem confirmação de teste e bloqueio de uma renovação que devolve credencial de produção. Alterações ainda no workspace.
- A execução ampla da API ficou sem resultado consolidado no ambiente restrito. As duas suítes que falharam ao usar SMTP local foram repetidas com acesso a localhost e passaram com 45 testes.
- O APK `builds/pdv-homologacao-0.1.23.apk` (`br.com.pdv.mobile.homologacao`, versão 0.1.23, código 24) foi instalado e aberto no Samsung SM-S938B. Evidência física de instalação e abertura via ADB. O ciclo Pix OAuth no aparelho segue pendente.
- Aguardar autorização e dados do formulário do Mercado Pago. Depois de obter as chaves, implantar na homologação, conectar a conta vendedora de teste pelo Android e verificar QR, confirmação automática e venda sincronizada.

<a id="cp-211-oauth-autorizado-e-candidato-no-ci-27112026"></a>

## CP 211 — Ativação autorizada e candidato OAuth em validação no CI (27/11/2026)

- Em 27/11/2026, às 16h26 (America/Sao_Paulo), R6. O usuário autorizou a ativação e o aceite dos termos da aplicação Prisma PDV Sandbox. O site e o setor chegaram como marcadores de texto. A URL e o setor exatos foram solicitados. O formulário segue pendente de envio.
- A preparação da API do [CP 210](#cp-210-oauth-sandbox-preparado-e-apk-no-samsung-27112026) foi publicada no commit `c9549a8` da branch `codex/pdv-homologacao-real`. O [CI 46056839222](https://github.com/romulosutil/prisma-pdv-app/actions/runs/46056839222) foi iniciado com `deploy_producao=false`. Tipos e 101 testes focados haviam passado no workspace.
- Próximo passo é verificar o CI e o serviço de homologação. Após receber os dois dados de cadastro, ativar a aplicação, registrar o callback, configurar as chaves e testar o ciclo Pix com a conta vendedora de teste no Android.

<a id="cp-212-mercado-pago-setor-selecionado-e-site-exigido-27112026"></a>

## CP 212 — Setor selecionado e URL obrigatória para ativar no Mercado Pago (27/11/2026)

- Em 27/11/2026, às 16h29 (America/Sao_Paulo), R6. Complemento do [CP 211](#cp-211-oauth-autorizado-e-candidato-no-ci-27112026). O usuário informou setor de tecnologia e que o produto ainda não tem site oficial. Foi selecionado `Serviços de informática`, a opção correspondente no painel. Marcado o aceite autorizado, o botão de ativação continua desabilitado com o site vazio. Formulário aberto e sem envio.
- A página de privacidade cadastrada no Google Play respondeu HTTPS 200, com HTML do Prisma PDV. Foi consultado se ela pode ser usada no campo Site. [Procedimento de ativação do Mercado Pago](https://www.mercadopago.com.br/developers/pt/docs/checkout-api-orders/go-to-production).
- A conferência do EasyPanel identificou `aladdin/pdv-api-homologacao`, branch exclusiva de homologação, deploy automático desativado, commit `e470e02` e nenhuma chave OAuth instalada. O [CI 46056839222](https://github.com/romulosutil/prisma-pdv-app/actions/runs/46056839222) do candidato `c9549a8` estava executando testes com PostgreSQL.
- Próximo passo é concluir o CI e verificar a implantação de homologação. Para liberar o OAuth e fazer o teste no Android, ainda é necessário enviar uma URL autorizada no formulário, obter as chaves e configurar o callback.

<a id="cp-213-candidato-oauth-aprovado-e-validacao-de-conta-27112026"></a>

## CP 213 — CI aprovou o candidato OAuth e Mercado Pago pediu validação da conta (27/11/2026)

- Em 27/11/2026, às 16h33 (America/Sao_Paulo), R6. Após o [CP 212](#cp-212-mercado-pago-setor-selecionado-e-site-exigido-27112026), o usuário autorizou a página de privacidade do Prisma PDV no campo Site. O formulário com setor `Serviços de informática` e aceite autorizado foi enviado. O provedor abriu `Valide que esta é a sua conta` e pediu para escolher o método de recebimento do código. Ativação e chaves ainda sem confirmação.
- O [CI 46056839222](https://github.com/romulosutil/prisma-pdv-app/actions/runs/46056839222) concluiu com sucesso para `c9549a8`, com produção desabilitada. Após solicitar o deploy, o painel de `aladdin/pdv-api-homologacao` passou a indicar `c9549a8` e `/saude` respondeu HTTPS 200 com `status=ok`. A configuração ainda mantém apenas o token direto de sandbox.
- Próximo passo é retornar da validação da conta no Mercado Pago, conferir a ativação, cadastrar o callback e configurar as chaves de teste em `pdv-api-homologacao`. Falta validar no Android a conexão OAuth, o QR, a confirmação automática e a venda sincronizada.

<a id="cp-214-mercado-pago-ativado-e-callback-oauth-salvo-27112026"></a>

## CP 214 — Aplicação Mercado Pago ativada e callback OAuth salvo (27/11/2026)

- Em 27/11/2026, às 18h23 (America/Sao_Paulo), R6. Na retomada do [CP 213](#cp-213-candidato-oauth-aprovado-e-validacao-de-conta-27112026), o usuário concluiu a validação. O painel reabriu o formulário e o mesmo cadastro autorizado foi reaplicado. O Mercado Pago confirmou `Ambiente de produção ativado!` para a aplicação Prisma PDV Sandbox.
- Nas configurações da aplicação, foi salvo `https://aladdin-pdv-api-homologacao.jicnzg.easypanel.host/pagamentos/mercadopago/oauth/retorno` como único callback e `Sim` para PKCE. Depois de salvar, o painel voltou à integração. A configuração do servidor e o teste com o Android ainda estão pendentes.
- Próximo passo é transferir as chaves da aplicação para o serviço exclusivo de homologação, solicitar `test_token=true` e usar uma conta vendedora de teste para verificar conexão, geração do QR, confirmação automática e sincronização da venda.

<a id="cp-215-chaves-oauth-configuradas-na-homologacao-27112026"></a>

## CP 215 — OAuth de teste configurado no serviço de homologação (27/11/2026)

- Em 27/11/2026, às 18h29 (America/Sao_Paulo), R6. Depois do [CP 214](#cp-214-mercado-pago-ativado-e-callback-oauth-salvo-27112026), as chaves OAuth foram transferidas em memória diretamente ao ambiente de `aladdin/pdv-api-homologacao`, commit `c9549a8`. Foram configurados Client ID, Client Secret, callback HTTPS, `PDV_MP_OAUTH_PKCE=true` e `PDV_MP_OAUTH_TEST_TOKEN=true`. Conferência do painel confirmou as entradas novas e a preservação das variáveis anteriores. A transferência temporária foi encerrada.
- O teste HTTPS pós-deploy confirmou `/saude` 200 e callback sem `state` 400 com `Cache-Control: no-store`. O APK 0.1.23, versão de código 24, abriu no Samsung físico SM-S938B na tela de boas-vindas. A caixa de e-mail descartável retornou HTTP 429 na preparação da loja de teste.
- Próximo passo é preparar a loja descartável e entrar pelo Android, autorizar com a conta de vendedor de teste e acompanhar QR, confirmação automática e sincronização da venda. As verificações HTTP deste registro não exercitaram uma concessão OAuth nem uma cobrança.

<a id="cp-216-inicio-oauth-externo-e-loja-de-teste-preparada-27112026"></a>

## CP 216 — Início OAuth validado por HTTPS e loja de teste criada (27/11/2026)

- Em 27/11/2026, às 18h36 (America/Sao_Paulo), R6. Após o [CP 215](#cp-215-chaves-oauth-configuradas-na-homologacao-27112026), o cadastro de uma loja descartável em `pdv-api-homologacao` passou por verificação de e-mail com uma caixa alternativa ao Mail.tm. A chamada autenticada `POST /pagamentos/mercadopago/oauth/inicio` respondeu HTTP 201 com `auth.mercadopago.com/authorization`, `response_type=code`, callback e desafio PKCE S256. A conta de teste gerada no painel do provedor foi preparada para o login do vendedor.
- No Samsung físico, o APK 0.1.23 chegou à tela de login. A execução no aparelho foi interrompida devido ao uso concorrente. Foi criado um emulador Android 35 isolado para o restante do teste. A evidência deste registro é HTTP autenticado e abertura das telas de acesso no Android físico.
- Próximo passo é entrar no emulador, concluir a concessão OAuth com o vendedor de teste e verificar o QR, a confirmação e a sincronização.

<a id="cp-217-emulador-isolado-e-build-x86-27112026"></a>

## CP 217 — Emulador isolado pronto e build x86 de homologação iniciado (27/11/2026)

- Em 27/11/2026, às 18h38 (America/Sao_Paulo), R6. Na continuação do [CP 216](#cp-216-inicio-oauth-externo-e-loja-de-teste-preparada-27112026), foi criado o emulador isolado `pdv-oauth-homologacao` com Android 35. O APK 0.1.23 ARM instalou, mas encerrou ao carregar a biblioteca nativa do React Native no emulador. A versão ARM havia aberto no Samsung.
- Foi iniciado `scripts/build-android.ps1 -Perfil homologacao -Emulador` para gerar APK `x86_64` com o mesmo perfil de API, em arquivo próprio para emulador. O Samsung continuava em uso. QR e sincronização via Android ainda pendentes.

<a id="cp-218-build-x86-retomado-e-chrome-aguarda-aceite-27112026"></a>

## CP 218 — Build x86 retomado com o JDK instalado e navegador aguarda aceite (27/11/2026)

- Em 27/11/2026, às 18h43 (America/Sao_Paulo), R6. O script do [CP 217](#cp-217-emulador-isolado-e-build-x86-27112026) apontou para um diretório de JDK 17 que já não existe. Foi retomado com o JDK 17.0.21 instalado, em cópia temporária do script para manter o original do repositório. O Gradle avançou para as tarefas nativas e o bundle de release.
- A URL de autorização da loja descartável foi aberta no Chrome do emulador isolado. Na primeira execução, o navegador apresentou os Termos de Serviço antes da navegação. O aceite foi solicitado ao usuário. O teste também pode seguir no Samsung se o aparelho for liberado. A janela com os termos ficou aberta.
- Próximo passo é confirmar o APK x86, entrar pelo Android, autorizar a conta de teste no Mercado Pago e acompanhar QR, confirmação automática e sync.

<a id="cp-219-login-da-loja-pix-no-samsung-27112026"></a>

## CP 219 — Loja de teste autenticada no Samsung (27/11/2026)

- Em 27/11/2026, às 18h49 (America/Sao_Paulo), R6. O Samsung voltou à tela inicial. O teste retomou no APK homologação 0.1.23 ARM e dispensou o aceite do Chrome no emulador, que fica pendente e fora deste percurso. O Samsung solicitou o código de acesso, autenticou a loja descartável e abriu o painel da loja e `Ajustes`.
- Evidência física de login por código com a loja criada no [CP 216](#cp-216-inicio-oauth-externo-e-loja-de-teste-preparada-27112026). Próximo passo é abrir `Maquininhas e pagamentos`, iniciar a autorização da conta vendedora de teste e conferir QR, confirmação e venda sincronizada.

<a id="cp-220-samsung-revelou-rota-e-recarga-oauth-incorretas-27112026"></a>

## CP 220 — Teste no Samsung revelou rota e atualização incorretas no APK (27/11/2026)

- Em 27/11/2026, às 18h53 (America/Sao_Paulo), R6. Após o [CP 219](#cp-219-login-da-loja-pix-no-samsung-27112026), o APK ARM chegou a `Maquininhas e pagamentos`, mas mostrou um aviso de rede e alternou o carregamento. A API retornou HTTP 200 nos estados de conexão Mercado Pago e InfinitePay na mesma loja.
- A análise do app mostrou duas causas locais. `BackendHttp` chamava `/oauth/iniciar` enquanto a API registra `/oauth/inicio`. Além disso, a tela dependia de `definirConexao`, que recebia uma nova função a cada renderização e disparava repetidamente o efeito de consulta. Foram ajustados o endpoint com JSON vazio, a estabilidade da função e o teste de contrato HTTP no mobile. Falta gerar e validar o APK corrigido no Samsung.
- O build x86_64 do [CP 218](#cp-218-build-x86-retomado-e-chrome-aguarda-aceite-27112026) concluiu com verificação estática de release e destino de homologação. Artefato `builds/pdv-homologacao-0.1.23-emulador.apk`, anterior a esta correção. O teste atual segue pelo Samsung.

<a id="cp-221-vendedor-de-teste-autenticado-e-consentimento-pendente-27112026"></a>

## CP 221 — Vendedor autenticado no Samsung e consentimento OAuth pendente (27/11/2026)

- Em 27/11/2026, às 18h59 (America/Sao_Paulo), R6. Enquanto o APK ARM corrigido do [CP 220](#cp-220-samsung-revelou-rota-e-recarga-oauth-incorretas-27112026) estava em build, a URL da API foi aberta no Samsung como validação independente. Mercado Pago recebeu a seleção de Brasil, autenticou o vendedor fictício e exibiu `Autorize a conexão do aplicativo Prisma PDV Sandbox`.
- A tela informa o aceite dos Termos e Condições da conexão e as permissões sobre perfil, movimentações, pagamentos, cancelamentos e devoluções da conta vendedora de teste. Foi solicitado o aceite para o botão `Autorizar`. O botão ainda não foi acionado.
- A correção mobile passou em `tsc --noEmit` e nos 16 testes da suíte `backendAcesso.test.ts`, incluindo a rota OAuth usada pelo app. A autorização OAuth, o callback com concessão, a geração do QR, a confirmação automática e a venda sincronizada ainda precisam de validação externa no Samsung.
- Próximo passo é instalar o APK ARM corrigido, iniciar a autorização pelo próprio app e fazer o teste de venda após o aceite no Mercado Pago. Uma nova autorização deve ser iniciada se o estado expirar.

<a id="cp-222-apk-corrigido-chegou-ao-consentimento-oauth-no-samsung-27112026"></a>

## CP 222 — APK corrigido chegou ao consentimento OAuth no Samsung (27/11/2026)

- Em 27/11/2026, às 19h04 (America/Sao_Paulo), R6. Após os [CPs 220](#cp-220-samsung-revelou-rota-e-recarga-oauth-incorretas-27112026) e [221](#cp-221-vendedor-de-teste-autenticado-e-consentimento-pendente-27112026), foi gerado e instalado no Samsung o APK corrigido `builds/pdv-homologacao-0.1.23-oauth.apk`, versão 0.1.23, código 24, pacote `br.com.pdv.mobile.homologacao`. SHA-256 `56fae023b083ee327e136844eea89bdce98ea558f9f72faa7c3f5b0b871d4fac`. Build Gradle e inspeção estática de assinatura, pacote e URL de homologação passaram.
- Validação local do mobile concluída com TypeScript e **681 testes em 84 suítes**. A primeira execução em ambiente restrito falhou nas cinco rotinas com servidor de teste em localhost. A suíte de sincronização isolada e a execução completa com acesso a localhost passaram.
- Evidência física do APK corrigido. A sessão da loja foi preservada, a tela `Maquininhas e pagamentos` carregou, o botão `Conectar com Mercado Pago` ficou ativo sem aviso de rede e abriu o navegador Android. Após selecionar Brasil, o provedor mostrou o consentimento do Prisma PDV Sandbox para o vendedor de teste.
- Aguardar confirmação do aceite dos termos dessa conexão antes de clicar em `Autorizar`. Depois, validar a concessão no callback, QR Pix, confirmação automática e venda sincronizada. A versão com as correções está no workspace e no Samsung.

<a id="cp-223-rotina-diaria-teste-fechado-27112026"></a>

## CP 223 — Rotina diária de teste fechado criada (27/11/2026)

- Em 27/11/2026, às 19h25 (America/Sao_Paulo), R7. O usuário solicitou busca de testadores e participação recíproca nos testes, diariamente neste horário, pelo Samsung via depuração Wi-Fi.
- O ADB fora do ambiente restrito identificou o Samsung SM-S938B conectado por Wi-Fi. Foram identificados os aplicativos Swaptest e 12testers instalados. Uma tentativa de abrir o Swaptest foi seguida pela observação de outro aplicativo em uso na tela; a operação foi interrompida para preservar a sessão. Nenhum convite aceito ou teste de terceiros concluído nesta rodada.
- Criada automação diária às 19h25 neste chat para verificar disponibilidade do aparelho, compromissos e testadores, executar testes reais e registrar evidências. A execução depende da disponibilidade do Codex, da conexão e do aparelho. Não há nova comprovação do total de participantes ou da contagem dos 14 dias.
- Próximo passo: com o Samsung disponível e conectado, inspecionar os convites e compromissos no Swaptest e no 12testers, participar dos testes adequados e conferir a contagem no Play Console. O teste fechado permanece em andamento.

<a id="cp-224a-retorno-oauth-recusado-e-credenciais-conferidas-27112026"></a>

## CP 224A — Retorno OAuth recusado e credenciais da aplicação conferidas (27/11/2026)

- Em 27/11/2026, às 19h26 (America/Sao_Paulo), R6. O usuário autorizou vincular a conta vendedora de teste. Foi reiniciado o OAuth pelo APK no Samsung após expirar o estado anterior. Depois de selecionar Brasil, o navegador exibiu a página de falha da API de homologação. A consulta autenticada confirmou a loja ainda desconectada.
- A referência oficial foi conferida e a API do Mercado Pago respondeu HTTP 200 à validação da aplicação com `grant_type=client_credentials` e `test_token=true`. Nesse fluxo o provedor emitiu uma credencial sem informar `live_mode`. Essa prova confirma o par de credenciais da aplicação, sem exercer a concessão do vendedor.
- O Samsung mudou para outro aplicativo antes da inspeção do retorno. A consulta de logs da API pelo conector devolveu `fetch failed`. Próximo passo é retomar o Samsung quando estiver livre e conferir os parâmetros do retorno e a troca do código. Ainda faltam vínculo OAuth, QR Pix, confirmação automática e sincronização no aparelho.

<a id="cp-225-diagnostico-de-retorno-oauth-em-validacao-27112026"></a>

## CP 225 — Diagnóstico do retorno OAuth preparado para homologação (27/11/2026)

- Em 27/11/2026, às 19h34 (America/Sao_Paulo), R6. Diante da falha genérica do [CP 224A](#cp-224a-retorno-oauth-recusado-e-credenciais-conferidas-27112026), foi acrescentado um código curto à página de retorno apenas em modo OAuth de teste. Ele distingue estado, ausência de código, recusa do provedor, ambiente de credencial e ausência de identificação do vendedor. A mensagem usa valores fixos e não inclui dados de conta, código de autorização ou token.
- Código e testes no commit `6152620` da branch `codex/pdv-homologacao-real`. A verificação de tipos e 97 testes de OAuth e Pix passaram no workspace. [CI 46077630440](https://github.com/romulosutil/prisma-pdv-app/actions/runs/46077630440) iniciado com `deploy_producao=false`.
- Foi preparado o atalho de produto fictício de R$ 50,00 na loja descartável. O `sync/push` aceitou a mutação de catálogo e o `sync/pull` retornou uma ocorrência. Essa verificação por HTTPS é do catálogo, anterior à venda no app.
- Próximo passo é confirmar o CI, implantar apenas em homologação e repetir o vínculo do vendedor no Samsung livre. O resultado dessa rodada ainda não comprova QR, confirmação automática ou sincronização.

<a id="cp-226-diagnostico-oauth-confirmado-na-homologacao-27112026"></a>

## CP 226 — Diagnóstico OAuth implantado e confirmado por HTTPS (27/11/2026)

- Em 27/11/2026, às 19h40 (America/Sao_Paulo), R6. O [CI 46077630440](https://github.com/romulosutil/prisma-pdv-app/actions/runs/46077630440) aprovou testes PostgreSQL, cenários HTTP, app e imagem. O job de produção ficou desativado.
- Somente `aladdin/pdv-api-homologacao` recebeu `6152620`. O painel confirmou o commit e `PDV_MP_OAUTH_TEST_TOKEN=true`. Por HTTPS, `/saude` retornou 200 e o callback sem estado retornou 400, `estado_invalido` e `Cache-Control: no-store`, comprovando o diagnóstico do [CP 225](#cp-225-diagnostico-de-retorno-oauth-em-validacao-27112026).
- O Samsung seguia em uso por outro aplicativo. Foi solicitado que ficasse disponível para a próxima tentativa. O vínculo da conta vendedora está pendente e a venda de R$ 50,00 ainda não foi criada. Próximo passo é repetir o vínculo pelo APK corrigido e usar o resultado do callback antes de testar QR, confirmação automática e sincronização.

<a id="cp-224-swaptest-inspecionado-e-primeiro-app-instalado-27112026"></a>

## CP 224 — Swaptest inspecionado e primeiro app instalado (27/11/2026)

- Em 27/11/2026, às 19h40 (America/Sao_Paulo), R7. Na retomada do [CP 223](#cp-223-rotina-diaria-teste-fechado-27112026), o usuário disponibilizou o Samsung. O ADB confirmou conexão Wi-Fi e o Swaptest abriu no aparelho físico.
- O painel mostrou Prisma PDV com 21/12 testadores, 21 provas a enviar, cinco capturas a aprovar e nenhum novo pedido de swap. Esses números são do Swaptest, não comprovam adesão ou 14 dias contínuos no Play Console. Os compromissos pendentes incluem burger tycoon, dia 1 de 14.
- A Play Store instalou Huss Burger Tycoon Game em acesso antecipado. Na tentativa de abrir o jogo, a tela passou para outro aplicativo, Projeto Ressonância. A interação foi interrompida para preservar a sessão. Não há evidência de uso do jogo instalado, prova enviada ou captura aprovada; nenhum convite foi aceito nesta rodada.
- Próximo passo: quando a tela puder ser controlada sem concorrência, abrir e testar o jogo instalado, enviar prova autêntica, revisar as cinco capturas e seguir os demais compromissos; conferir a contagem no Play Console. A rotina diária permanece ativa.

<a id="cp-227-oauth-mercado-pago-sem-live-mode-27112026"></a>

## CP 227 — Samsung identificou retorno OAuth sem indicador de ambiente (27/11/2026)

- Em 27/11/2026, às 19h49 (America/Sao_Paulo), R6. A nova tentativa abriu o endereço de autorização pelo APK 0.1.23 no Samsung. Após selecionar Brasil, o callback retornou `ambiente_teste_ausente`, usando o diagnóstico implantado no [CP 226](#cp-226-diagnostico-oauth-confirmado-na-homologacao-27112026). Essa evidência confirma que a troca chegou ao filtro de credencial e que a resposta não informou um booleano `live_mode`.
- A conta fictícia foi identificada na seção `Conta de teste` do painel Mercado Pago. Foi implementada uma correção que configura o ID de teste em homologação, exige o mesmo vendedor nas operações e renovações e mantém o bloqueio de `live_mode=true`. O valor de `live_mode` original é preservado. Commit `09941cf`, 98 testes focados passaram. O ID foi configurado somente no ambiente de homologação. [CI 46079333890](https://github.com/romulosutil/prisma-pdv-app/actions/runs/46079333890) iniciado com produção desabilitada.
- Próximo passo é validar, implantar somente em homologação e repetir vínculo, QR de R$ 50,00, confirmação e venda sincronizada no Samsung.
- No Samsung, foi aberto o caixa da loja descartável com troco zero. O atalho do item `Homologação Pix R6` apareceu no balcão. A cobrança ainda aguarda a validação do vínculo.

<a id="cp-228-vendedor-oauth-conectado-no-samsung-27112026"></a>

## CP 228 — Vínculo OAuth da conta vendedora de teste confirmado no Samsung (27/11/2026)

- Em 27/11/2026, às 19h58 (America/Sao_Paulo), R6. O [CI 46079333890](https://github.com/romulosutil/prisma-pdv-app/actions/runs/46079333890) aprovou tipos, PostgreSQL, cenários HTTP, mobile e imagem com produção desativada. `pdv-api-homologacao` passou a executar `09941cf` e `/saude` respondeu 200.
- O botão do APK corrigido iniciou uma autorização nova. O navegador Android confirmou `Mercado Pago conectado. Volte ao app.` A consulta autenticada da mesma loja por HTTPS devolveu `conectada=true`, `modo=oauth` e `reautorizacaoNecessaria=false`. Evidência física do vínculo, complementada pela API.
- A loja tinha zero cobranças e zero vendas antes do ensaio. Próximo passo é selecionar Mercado Pago como Pix automático, cobrar R$ 50,00 no aparelho e verificar QR, confirmação automática e venda sincronizada.

<a id="cp-226a-primeira-prova-swaptest-enviada-27112026"></a>

## CP 226A — Primeira prova Swaptest enviada (27/11/2026)

- Em 27/11/2026, às 19h48 (America/Sao_Paulo), R7. Após o [CP 224](#cp-224-swaptest-inspecionado-e-primeiro-app-instalado-27112026), Huss Burger Tycoon abriu no Samsung; três toques elevaram o contador de 3 para 6 e a tela de progresso do restaurante abriu. Uma captura real foi enviada no Swaptest para o dia 1; o estado passou a `Aguardando aprovação`. O painel mostrou 20 provas restantes e cinco capturas a aprovar.
- Bill&Go: Rider foi instalado e aberto; o envio do login vazio exibiu pedido de e-mail e senha. Uma captura foi selecionada, mas seu envio não foi confirmado. O fluxo completo exige conta fornecida pela loja. A captura recebida do parceiro mostra Prisma PDV na Play Store com mensagem de indisponibilidade no país, não evidência de instalação ou teste; permaneceu sem aprovação.
- Durante a seleção da prova, a tela mudou para outro aplicativo em uso concorrente. Interação suspensa para preservar a sessão. Nenhum outro teste ou aprovação foi concluído. Os números do Swaptest não comprovam os 14 dias ou a adesão no Play Console.
- Próximo passo: coordenar uso exclusivo do Samsung, verificar e enviar a captura de Bill&Go, orientar o parceiro sobre acesso internacional e revisar as demais provas e compromissos. A automação diária permanece ativa.

<a id="cp-229-pix-automatico-ausente-no-checkout-samsung-27112026"></a>

## CP 229 — Checkout no Samsung apresentou somente Pix manual (27/11/2026)

- Em 27/11/2026, às 20h04 (America/Sao_Paulo), R6. No APK 0.1.23, build 24, o Samsung confirmou Mercado Pago conectado e selecionado como Pix automático padrão após o [CP 228](#cp-228-vendedor-oauth-conectado-no-samsung-27112026). O balcão abriu uma venda com uma unidade do produto fictício e total de R$ 50,00.
- A escolha dos meios ofereceu somente o Pix da chave estática. O histórico local mostra que o commit `b105d1d` retirou o acesso ao Pix integrado do checkout para a fase manual. A rota de Pix aceita um provedor quando informado. Nenhuma cobrança ou venda foi criada durante a verificação.
- Próximo passo é disponibilizar o Pix integrado do Mercado Pago no checkout da build de homologação, instalar no Samsung e conferir QR, confirmação automática e venda sincronizada.

<a id="cp-230-checkout-pix-automatico-implementado-27112026"></a>

## CP 230 — Checkout da homologação ganhou acesso ao Pix automático (27/11/2026)

- Em 27/11/2026, às 20h10 (America/Sao_Paulo), R6. O checkout passou a exibir Pix automático quando o Mercado Pago é o provedor padrão conectado e o plano dá acesso à integração. A opção foi limitada ao perfil de homologação para validar o meio antes de habilitá-lo nas demais versões. O Pix manual continua disponível no mesmo checkout.
- Alterações locais em `apps/mobile/src/telas/pagar/TelaCheckout.tsx` e `apps/mobile/test/fase1Interface.test.ts`, com a API em `09941cf`. A verificação de tipos e os sete testes focados passaram. Na suíte completa, 648 passaram e 34 ficaram sem execução devido ao tempo limite na inicialização de três suítes com PGlite. Essas suítes serão repetidas.
- O APK interno está em compilação. Próximo passo é instalar com preservação dos dados e testar no Samsung o Pix de R$ 50,00 do [CP 229](#cp-229-pix-automatico-ausente-no-checkout-samsung-27112026).

<a id="cp-231-checkout-pix-validacao-local-concluida-27112026"></a>

## CP 231 — Validação local do checkout de homologação concluída (27/11/2026)

- Em 27/11/2026, às 20h24 (America/Sao_Paulo), R6. As três suítes com limite de tempo no [CP 230](#cp-230-checkout-pix-automatico-implementado-27112026) passaram no reteste com limites de execução ampliados. Os 12 testes de fechamento offline passaram no primeiro reteste. Os 22 de equipe e gestão passaram no segundo. As execuções cobriram 682 testes aprovados do app, incluindo o novo teste do checkout.
- O APK interno continuava em compilação. O Samsung foi verificado via ADB, com Prisma PDV de homologação em primeiro plano. A API confirmou a conexão OAuth ativa e a loja descartável sem cobranças nem vendas. Próximo passo é concluir a instalação e repetir a venda de R$ 50,00.

<a id="cp-232-apk-pix-oauth-instalado-no-samsung-27112026"></a>

## CP 232 — APK com Pix automático instalado no Samsung (27/11/2026)

- Em 27/11/2026, às 20h32 (America/Sao_Paulo), R6. Build interno `builds/pdv-homologacao-0.1.23-pix-oauth.apk`, versão 0.1.23 (24), pacote `br.com.pdv.mobile.homologacao`, SHA-256 `ee99daa5f59988a6fcde6202ba96bd28cd6307c5362b1e2d16433a960971b637`. A verificação de assinatura, metadados do APK e inspeção estática do bundle passaram.
- O ADB instalou com `install -r` e abriu o app no Samsung SM-S938B. A instalação preserva o caixa e os dados da loja descartável do [CP 228](#cp-228-vendedor-oauth-conectado-no-samsung-27112026). QR, confirmação e sincronização ainda aguardam execução.

<a id="cp-233-checkout-pix-abriu-e-falhou-antes-da-cobranca-27112026"></a>

## CP 233 — Samsung abriu Pix automático e falhou antes de registrar a cobrança (27/11/2026)

- Em 27/11/2026, às 20h34 (America/Sao_Paulo), R6. Com o APK do [CP 232](#cp-232-apk-pix-oauth-instalado-no-samsung-27112026), o Samsung preservou uma unidade do produto fictício, total de R$ 50,00. O checkout exibiu Pix automático via Mercado Pago e Pix manual. O toque em Pix automático abriu o destino correto e mostrou o erro genérico antes de exibir QR.
- A lista autenticada de cobranças permaneceu vazia na API de homologação. A consulta de logs pelo conector devolveu `fetch failed`. Na revisão do código, a tela invoca `gerarId` diretamente antes da requisição HTTP, com uma dependência de `globalThis.crypto` que o Hermes não garante. O restante do app injeta a aleatoriedade de `expo-crypto` pelo utilitário `novoId`. Essa é a hipótese principal para o erro observado.
- Próximo passo é reaproveitar o utilitário nativo no Pix integrado, compilar a revisão e retestar o mesmo carrinho. Nenhuma confirmação manual foi acionada.

<a id="cp-234-pix-automatico-adota-id-nativo-27112026"></a>

## CP 234 — Pix automático passou a usar a fonte nativa de IDs (27/11/2026)

- Em 27/11/2026, às 20h36 (America/Sao_Paulo), R6. `apps/mobile/src/telas/pagar/PixDinamico.tsx` passou a usar `novoId`, o mesmo gerador de UUID v7 com `expo-crypto` já usado no balcão. A revisão é local e trata a hipótese registrada no [CP 233](#cp-233-checkout-pix-abriu-e-falhou-antes-da-cobranca-27112026).
- Tipos e 26 testes focados de interface, balcão e acesso HTTP aprovados. A compilação incremental do APK reutiliza o projeto nativo do [CP 232](#cp-232-apk-pix-oauth-instalado-no-samsung-27112026), com os hashes das configurações nativas conferidos. Falta retestar no Samsung com a conta já conectada.

<a id="cp-235-cobranca-oauth-recusada-pelo-provedor-27112026"></a>

## CP 235 — APK revisado criou uma cobrança e recebeu erro do provedor (27/11/2026)

- Em 27/11/2026, às 20h39 (America/Sao_Paulo), R6. APK 0.1.23 (24) `builds/pdv-homologacao-0.1.23-pix-oauth-hermes.apk`, SHA-256 `5964e4b56d3d7d742ca5522787376fa98aeef168dbb9769609b1b45601367bd9`. A compilação incremental, assinatura, inspeção do bundle e instalação sobre o APK anterior passaram.
- No Samsung, um toque em Pix automático com o carrinho de R$ 50,00 criou uma cobrança em homologação. A API passou de lista vazia a uma cobrança em `criando` e depois `erro_provedor`, com valor pago vazio. O QR não apareceu e nenhuma venda foi concluída.
- A correção da fonte nativa de UUID do [CP 234](#cp-234-pix-automatico-adota-id-nativo-27112026) permitiu alcançar o servidor. Próximo passo é consultar o código sanitizado do evento `falha_criacao` no banco de homologação e corrigir a causa antes de uma nova tentativa.

<a id="cp-236-diagnostico-sandbox-da-cobranca-27112026"></a>

## CP 236 — Diagnóstico da criação Pix limitado ao sandbox OAuth (27/11/2026)

- Em 27/11/2026, às 20h42 (America/Sao_Paulo), R6. A consulta HTTPS de uma cobrança em erro passou a incluir o código técnico sanitizado no cabeçalho somente no modo OAuth de teste. A rota continua autenticada, restrita à loja da sessão e devolve o mesmo corpo. O código permite investigar o erro já gravado no [CP 235](#cp-235-cobranca-oauth-recusada-pelo-provedor-27112026) sem criar outra transação.
- Alterações nos arquivos `apps/api/src/rotas/pagamentos.ts` e `apps/api/test/oauthMercadoPago.test.ts`. Tipos e 100 testes locais de OAuth e Pix passaram, incluindo ausência do cabeçalho no modo normal e em consulta de outra loja. Commit `9ab6630` somente na branch de homologação. [CI 46083993598](https://github.com/romulosutil/prisma-pdv-app/actions/runs/46083993598) com produção desativada.
- Deploy iniciado somente em `aladdin/pdv-api-homologacao`. Próximo passo é ler o código da tentativa física já registrada.

<a id="cp-237-cobranca-oauth-exigiu-reautorizacao-27112026"></a>

## CP 237 — A cobrança de teste exigiu nova autorização OAuth (27/11/2026)

- Em 27/11/2026, às 20h43 (America/Sao_Paulo), R6. A leitura HTTPS da cobrança do [CP 235](#cp-235-cobranca-oauth-recusada-pelo-provedor-27112026) retornou 200, `Cache-Control: no-store` e o código `reautorizacao_necessaria` do [CP 236](#cp-236-diagnostico-sandbox-da-cobranca-27112026). A consulta autenticada confirmou `reautorizacaoNecessaria=true` para a conexão da loja.
- O vínculo anterior tinha cerca de 39 minutos no momento da tentativa. O código disponível ainda não diferencia a primeira recusa do token do motivo exato da renovação. Próximo passo é repetir o OAuth da mesma conta fictícia e cobrar logo após o retorno, com observação do estado da conexão e do código da cobrança.

<a id="cp-238-credencial-oauth-de-teste-recusada-pela-orders-27112026"></a>

## CP 238 — Orders API recusou a credencial recém-emitida no OAuth de teste (27/11/2026)

- Em 27/11/2026, às 20h48 (America/Sao_Paulo), R6. No Samsung, o retorno confirmou novamente o vínculo. A API devolveu `reautorizacaoNecessaria=false`. A venda de R$ 50,00 foi repetida cerca de 67 segundos após a autorização, com a mesma conta vendedora fictícia e o mesmo carrinho.
- A segunda cobrança terminou em `erro_provedor` com código sanitizado `credencial_invalida:invalid_credentials`, sem QR, valor pago ou vínculo de venda. A consulta confirmou a recusa mesmo com autorização recente, esclarecendo o [CP 237](#cp-237-cobranca-oauth-exigiu-reautorizacao-27112026).
- A referência oficial de criação de order descreve `invalid_credentials` e indica usuários fictícios com credencial aceita pela Orders API no sandbox. Próximo passo é verificar o caminho para emitir essa credencial via OAuth vinculada exclusivamente ao vendedor fictício. [Referência do Mercado Pago](https://www.mercadopago.com.br/developers/pt/reference/online-payments/checkout-api/create-order/post).

<a id="cp-239-credencial-orders-para-vendedor-ficticio-27112026"></a>

## CP 239 — Preparada credencial OAuth compatível com Orders para o vendedor fictício (27/11/2026)

- Em 27/11/2026, às 20h50 (America/Sao_Paulo), R6. O ajuste do [CP 238](#cp-238-credencial-oauth-de-teste-recusada-pela-orders-27112026) segue a referência de criação de order para usuário de teste. Novo modo exige sandbox, callback exato de homologação e vendedor fictício identificado no painel. Antes de salvar ou renovar, a API exige o formato esperado e confirma o mesmo vendedor em `/users/me`. Um retorno de outro usuário é recusado antes de criar cobrança.
- Commit `109b62a`, tipos e 102 testes locais aprovados. A opção foi acrescentada apenas à configuração de `pdv-api-homologacao`, com as demais variáveis conferidas. [CI 46084734776](https://github.com/romulosutil/prisma-pdv-app/actions/runs/46084734776) e deploy de homologação iniciados.
- Próximo passo é verificar a implantação, repetir o vínculo no mesmo Samsung e conferir uma venda de R$ 50,00 com a credencial confirmada.

<a id="cp-240-vendedor-ficticio-validado-order-falhou-no-processamento-27112026"></a>

## CP 240 — OAuth confirmou o vendedor fictício e a order falhou no processamento (27/11/2026)

- Em 27/11/2026, às 20h54 (America/Sao_Paulo), R6. O EasyPanel confirmou `109b62a` em `pdv-api-homologacao` e `/saude` retornou 200. O novo vínculo no Samsung exibiu `Mercado Pago conectado` depois da conferência do vendedor fictício em `/users/me`.
- O checkout enviou uma única tentativa de R$ 50,00 com a credencial recém-emitida. A API passou de `criando` para `erro_provedor` e o cabeçalho registrou `rejeitado:failed`. O QR não apareceu. As três tentativas desta venda continuam sem valor pago ou vínculo.
- A referência do Mercado Pago descreve falhas de processamento que podem ocorrer depois de a order existir. Próximo passo é buscar a tentativa já registrada pela referência externa de pagamento e verificar o estado no provedor antes de considerar novo envio. [Referência de busca](https://www.mercadopago.com.br/developers/pt/reference/online-payments/checkout-api/search-order/get).

<a id="cp-241-consulta-orders-tentativa-existente-27112026"></a>

## CP 241 — Consulta por referência da tentativa existente preparada (27/11/2026)

- Em 27/11/2026, às 20h56 (America/Sao_Paulo), R6. A consulta explícita `diagnostico=orders` do sandbox busca a order já registrada pelo UUID da cobrança e expõe somente os estados técnicos. Usa a mesma conta vendedora fictícia verificada, com a loja autenticada. Não cria outra order.
- Commit `fa29780`, verificação de tipos e 103 testes de OAuth e Pix aprovados. [CI 46085242650](https://github.com/romulosutil/prisma-pdv-app/actions/runs/46085242650) e deploy de homologação iniciados. Próximo passo é obter o estado externo da tentativa do [CP 240](#cp-240-vendedor-ficticio-validado-order-falhou-no-processamento-27112026).

<a id="cp-242-orders-confirmou-invalid-users-involved-no-pix-27112026"></a>

## CP 242 — Orders confirmou a causa `invalid_users_involved` (27/11/2026)

- Em 27/11/2026, às 20h57 (America/Sao_Paulo), R6. `fa29780` foi implantado em homologação. A consulta da tentativa existente retornou `failed:failed:invalid_users_involved` na Orders API. A transação falhou no provedor antes do QR. Nenhuma cobrança adicional foi enviada durante o diagnóstico.
- O pedido usou o vendedor fictício verificado pelo OAuth e o e-mail genérico do roteiro de Pix por credencial direta. A documentação recomenda uma conta compradora fictícia distinta do vendedor e do mesmo país para cenários que representam as duas contas. Próximo passo é localizar uma compradora brasileira de teste no painel e confirmar o pagador antes de repetir o checkout. [Contas de teste](https://www.mercadopago.com.br/developers/pt/docs/your-integrations/test/accounts).

<a id="cp-243-painel-comprador-teste-pediu-validacao-27112026"></a>

## CP 243 — Painel de contas de teste pediu validação da conta (27/11/2026)

- Em 27/11/2026, às 20h57 (America/Sao_Paulo), R6. Ao abrir Gerenciar contas de teste no painel do Mercado Pago para localizar uma conta brasileira compradora, o provedor exigiu a etapa Valide que esta é a sua conta. A lista de compradores ainda não pôde ser consultada.
- Próximo passo é concluir a validação no navegador e devolver o controle. Com a compradora fictícia confirmada, usar seus dados somente em homologação e retestar o Pix de R$ 50,00 no Samsung. O vínculo OAuth do vendedor e a cobrança que chegou à Orders API foram comprovados. O QR, a confirmação automática e a sincronização ainda não ocorreram neste ensaio físico. [CP 242](#cp-242-orders-confirmou-invalid-users-involved-no-pix-27112026).

<a id="cp-244-compradora-brasileira-de-teste-confirmada-27112026"></a>

## CP 244 — Conta compradora brasileira de teste confirmada (27/11/2026)

- Em 27/11/2026, às 21h00 (America/Sao_Paulo), R6. O usuário concluiu a validação do [CP 243](#cp-243-painel-comprador-teste-pediu-validacao-27112026). A aba Comprador do painel exibiu duas contas fictícias brasileiras. Foi selecionada uma conta existente, distinta do vendedor, e conferido seu e-mail de teste.
- Próximo passo é permitir esse pagador apenas no OAuth Orders de homologação e repetir a venda de R$ 50,00 no Samsung. Nenhuma cobrança adicional foi enviada durante a consulta do painel.

<a id="cp-245-compradora-ficticia-configurada-no-oauth-orders-27112026"></a>

## CP 245 — Compradora fictícia configurada no OAuth Orders de homologação (27/11/2026)

- Em 27/11/2026, às 21h03 (America/Sao_Paulo), R6. A API usa o e-mail da compradora brasileira conferida no [CP 244](#cp-244-compradora-brasileira-de-teste-confirmada-27112026) nas cobranças Pix do OAuth Orders de teste. A configuração exige o formato de conta fictícia e o sandbox de homologação. O teste com credencial direta preserva o pagador do roteiro do Mercado Pago.
- Commit 88e33e0, tipos e 103 testes locais aprovados. Foi conferida a adição de uma única variável em pdv-api-homologacao. Deploy e [CI 46085879354](https://github.com/romulosutil/prisma-pdv-app/actions/runs/46085879354) iniciados com produção desativada.
- A loja de teste tinha três tentativas anteriores em erro e zero vendas. O Samsung abriu o checkout com uma unidade de R$ 50,00. Próximo passo é confirmar a implantação e acionar uma única cobrança com a compradora fictícia.

<a id="cp-246-orders-recusou-pix-com-compradora-ficticia-27112026"></a>

## CP 246 — Orders recusou o Pix com compradora fictícia brasileira (27/11/2026)

- Em 27/11/2026, às 21h06 (America/Sao_Paulo), R6. O EasyPanel confirmou 88e33e0 e a variável da compradora no serviço de homologação. O healthcheck retornou 200. O Samsung acionou uma cobrança de R$ 50,00 com o vendedor OAuth ativo e a compradora selecionada no [CP 244](#cp-244-compradora-brasileira-de-teste-confirmada-27112026).
- A API passou de criando a erro_provedor. A consulta pela referência existente confirmou failed:failed:invalid_users_involved na Orders API. O app não exibiu QR. A tentativa ficou sem valor pago e sem vínculo com venda. Próximo passo é conferir as exigências de identidade do pagador na API e determinar se há um reteste sustentado pela documentação.

<a id="cp-247-compradora-alternativa-preparada-no-sandbox-27112026"></a>

## CP 247 — Segunda compradora brasileira preparada para um reteste (27/11/2026)

- Em 27/11/2026, às 21h08 (America/Sao_Paulo), R6. A segunda conta compradora brasileira existente foi conferida na lista do [CP 244](#cp-244-compradora-brasileira-de-teste-confirmada-27112026). Apenas a variável da compradora foi substituída no serviço de homologação para verificar se a falha do [CP 246](#cp-246-orders-recusou-pix-com-compradora-ficticia-27112026) se repete com outra usuária fictícia.
- O redeploy usa 88e33e0. Próximo passo é confirmar a troca do contêiner e acionar uma única tentativa no Samsung. A investigação do provedor continua restrita às contas fictícias.

<a id="cp-248-pix-oauth-recusado-com-duas-compradoras-brasileiras-27112026"></a>

## CP 248 — Pix OAuth recusado com duas compradoras brasileiras de teste (27/11/2026)

- Em 27/11/2026, às 21h10 (America/Sao_Paulo), R6. O Samsung enviou duas tentativas de R$ 50,00 a partir do mesmo carrinho, com duas contas compradoras brasileiras fictícias distintas, uma por vez. O vendedor fictício permaneceu conectado por OAuth, sem reautorização pendente.
- API de homologação 88e33e0, APK interno 0.1.23 (24) do [CP 235](#cp-235-cobranca-oauth-recusada-pelo-provedor-27112026). A troca para a segunda compradora preservou as demais variáveis e foi confirmada pelo novo contêiner saudável. Tipos e 103 testes focados passaram. [CI 46085879354](https://github.com/romulosutil/prisma-pdv-app/actions/runs/46085879354) concluído com sucesso, com produção desativada.
- A Orders API confirmou failed:failed:invalid_users_involved nas duas tentativas, pela referência externa. Referências de diagnóstico 01a21f79-4c0e-7fdc-b98e-428c4013d007 (21h06) e 01a21f7d-88dd-701c-a1d1-f9a3da77fd42 (21h10), America/Sao_Paulo. A observação da tela no segundo ensaio perdeu foco após o toque. A criação e a recusa dessa tentativa foram comprovadas por HTTPS. A loja permaneceu com zero cobranças pagas ou vinculadas e zero vendas sincronizadas.
- Próximo passo é verificar com o Mercado Pago por que a Orders API recusou o Pix do vendedor vinculado por OAuth com duas compradoras de teste do mesmo país, usando as referências acima. O item do Android permanece pendente e a segunda compradora continua configurada apenas em homologação.

<a id="cp-249-diagnostico-pix-oauth-preparado-para-suporte-27112026"></a>

## CP 249 — Diagnóstico do Pix OAuth preparado para o suporte técnico (27/11/2026)

- Em 27/11/2026, 21h21, America/Sao_Paulo, R6. Diagnóstico documental e mensagem de suporte preparados com as duas referências de homologação do [CP 248](#cp-248-pix-oauth-recusado-com-duas-compradoras-brasileiras-27112026) e o controle aprovado por token direto no [CP 208](#cp-208-pix-sandbox-ponta-a-ponta-homologacao-27112026).
- A documentação pública do Pix e da Orders API foi confrontada com o corpo enviado pelo código. Os guias conferidos deixam em aberto o roteiro de sandbox para Pix com OAuth de vendedor vinculado sem divisão de pagamento. O chat técnico de abertura de chamado foi confirmado na sessão autenticada do Mercado Pago. A mensagem permanece local, sem envio.
- Arquivos `docs/n2-pix-mercadopago.md`, `docs/roadmap-app-completo.md` e `docs/checkpoints-roadmap.md`. Evidência anterior `builds/n2-mercadopago-pix-homologacao.json` conferida. Ensaio físico anterior com API `88e33e0` e APK 0.1.23 (24). Revisão documental sem alteração de código, deploy, nova cobrança ou teste físico. `git diff --check` e referências cruzadas conferidos.
- Próximo passo é obter autorização para enviar o [diagnóstico](n2-pix-mercadopago.md#mensagem-preparada-para-o-suporte-técnico) ao provedor. Registrar protocolo ou resposta e retestar no Samsung com o roteiro confirmado. O vínculo OAuth foi comprovado em homologação. QR, aprovação automática, sync e aceite do fluxo OAuth completo continuam pendentes.

<a id="cp-250-caminhos-de-diagnostico-pix-sem-chamado-27112026"></a>

## CP 250 — Caminhos de diagnóstico do Pix sem chamado (27/11/2026)

- Em 27/11/2026, 21h29, America/Sao_Paulo, R6. Revisão do [CP 249](#cp-249-diagnostico-pix-oauth-preparado-para-suporte-27112026). O FAQ oficial foi lido na sessão autenticada e traz verificações gerais de requisitos e credenciais. A referência da Orders confirma chave Pix como pré-requisito e permite consultar os meios disponíveis. O MCP oficial respondeu HTTP 401 à inicialização e anunciou autenticação OAuth. Seu catálogo documenta busca e diagnóstico de notificações, com avaliação de qualidade para pagamentos de produção.
- Registrado em `docs/n2-pix-mercadopago.md` e no roadmap o roteiro sem chamado: conferir a disponibilidade de Pix na conta vinculada, comparar o vendedor daquela autorização com o das credenciais do controle aprovado e avaliar um teste isolado via Payments API se a Orders continuar recusando. A referência oficial da Payments API documenta Pix e OAuth de vendedores. A revisão do código confirmou a pendência de obter `payer.email` para produção.
- Evidências desta rodada são documentação oficial, arquivo local e resposta HTTP do MCP. Nenhuma nova cobrança, conexão ao MCP, mudança de código ou envio ao suporte. `git diff --check` e referências do checkpoint conferidos. Os resultados físicos e externos anteriores permanecem nos [CPs 208](#cp-208-pix-sandbox-ponta-a-ponta-homologacao-27112026) e [248](#cp-248-pix-oauth-recusado-com-duas-compradoras-brasileiras-27112026), sem novo aceite oficial ou do usuário.
- Próximo passo é verificar a conta recebedora em homologação. QR, confirmação automática e venda sincronizada via OAuth no Samsung continuam pendentes.

<a id="cp-251-pix-oauth-e-token-direto-confirmam-mesmo-vendedor-27112026"></a>

## CP 251 — Pix OAuth e token direto confirmam o mesmo vendedor (27/11/2026)

- Em 27/11/2026, 21h42, America/Sao_Paulo, R6. Em `pdv-api-homologacao`, duas consultas autenticadas a `/users/me` retornaram 200 e confirmaram o mesmo vendedor brasileiro para a credencial OAuth do [CP 248](#cp-248-pix-oauth-recusado-com-duas-compradoras-brasileiras-27112026) e o token direto do [CP 208](#cp-208-pix-sandbox-ponta-a-ponta-homologacao-27112026). O token direto corresponde à impressão do sandbox configurada no serviço.
- `GET /v1/payment_methods` retornou 200 e dez meios em cada credencial, em ambos os casos sem `id=pix`. Como o controle com token direto já gerou QR e aprovou, essa listagem não distingue a capacidade de emitir Pix neste sandbox. A existência de uma chave Pix da conta não foi verificada por essa consulta. [Referência de meios de pagamento](https://www.mercadopago.com.br/developers/pt/reference/online-payments/checkout-api/payment-methods/get)
- Diagnóstico executado dentro do contêiner com leitura restrita às duas cobranças conhecidas e respostas resumidas, sem alteração no banco, chamada de criação ou divulgação de credenciais. O Samsung está disponível por ADB com o APK interno 0.1.23 (24) em primeiro plano. Nenhum novo fluxo físico ou aceite foi registrado.
- Próximo passo é verificar em ensaio isolado se o Pix via Payments API responde ao OAuth do mesmo vendedor fictício. O item de QR, confirmação e sincronização no Samsung permanece aberto.

<a id="cp-252-payments-api-recusou-pix-oauth-com-2034-27112026"></a>

## CP 252 — Payments API recusou o Pix OAuth com erro 2034 (27/11/2026)

- Em 27/11/2026, 21h44, America/Sao_Paulo, R6. `pdv-api-homologacao` confirmou novamente as contas fictícias e o mesmo vendedor do [CP 251](#cp-251-pix-oauth-e-token-direto-confirmam-mesmo-vendedor-27112026). Uma chamada isolada `POST /v1/payments` de R$ 50,00 com a credencial OAuth, a segunda compradora brasileira de teste e o CPF ilustrativo do guia retornou HTTP 400 `bad_request`, causa `2034`, sem ID de pagamento ou QR. Referência externa `dac179be-3dae-464e-a226-9fb4487f8b2c`.
- A referência brasileira da Payments API identifica `2034` como `Invalid users involved` e orienta a verificar se os participantes pertencem todos ao mesmo ambiente e, quando aplicável, o `sponsor_id`. O retorno converge com a recusa da Orders no [CP 248](#cp-248-pix-oauth-recusado-com-duas-compradoras-brasileiras-27112026), sem identificar qual participante causou a recusa. [Referência de criação de pagamento](https://www.mercadopago.com.br/developers/pt/reference/online-payments/checkout-api-payments/create-payment/post)
- Evidência externa por HTTPS, sem alteração de código, banco do PDV ou produção. Não houve teste de pagamento ou sincronização no Samsung. Próximo passo é comparar a mesma requisição na Payments API com o token direto de sandbox, para isolar o efeito da credencial.

<a id="cp-253-controle-payments-e-aplicacoes-das-credenciais-27112026"></a>

## CP 253 — Controle da Payments API e aplicação das credenciais (27/11/2026)

- Em 27/11/2026, 21h45, America/Sao_Paulo, R6. O controle com token direto de sandbox repetiu os dados do [CP 252](#cp-252-payments-api-recusou-pix-oauth-com-2034-27112026) com referência própria `56fd4c38-0640-4589-8e06-61e92117cbc5`. A Payments API retornou HTTP 401 `unauthorized`, causa `7`, sem ID de pagamento ou QR. O token direto permanece comprovado para Orders no [CP 208](#cp-208-pix-sandbox-ponta-a-ponta-homologacao-27112026).
- `/users/me` confirmou o marcador `test_user` e o mesmo vendedor nos dois tokens. A comparação local do identificador de aplicação no formato documentado do token encontrou IDs distintos. O token OAuth corresponde ao Client ID configurado. O token direto aprovado em Orders carrega outro ID. Apenas flags de igualdade foram exibidas. Isso distingue o contexto das credenciais e não identifica, por si só, a origem de `invalid_users_involved`. [Formato do token OAuth](https://www.mercadopago.com.br/developers/pt/reference/authentication/oauth/_oauth_token/post)
- Validação externa por HTTPS em homologação. Nenhuma cobrança paga, QR, alteração no app, produção ou venda no Samsung. Próximo passo é verificar se há uma conta integradora fictícia disponível para separar o ambiente dos participantes OAuth antes de criar nova cobrança.

<a id="cp-254-painel-do-integrador-requer-validacao-27112026"></a>

## CP 254 — Painel do integrador exige validação da conta (27/11/2026)

- Em 27/11/2026, 21h46, America/Sao_Paulo, R6. A abertura da aplicação Prisma PDV Sandbox no painel do Mercado Pago para consultar contas de perfil Integrador exibiu `Valide que esta é a sua conta`, com escolha do canal de validação. Bloqueio observado na interface. A lista ainda não pôde ser conferida.
- As evidências externas dos [CPs 251](#cp-251-pix-oauth-e-token-direto-confirmam-mesmo-vendedor-27112026), [252](#cp-252-payments-api-recusou-pix-oauth-com-2034-27112026) e [253](#cp-253-controle-payments-e-aplicacoes-das-credenciais-27112026) permanecem como diagnóstico de homologação. Nenhuma conta ou aplicação foi criada. Nenhuma configuração de pagamento foi modificada. Não há novo teste físico ou aceite.
- Próximo passo é o usuário concluir a validação na aba do provedor e devolver o controle. Depois, verificar se há integrador de teste disponível para o cenário OAuth. A hipótese sobre o contexto da aplicação continua em aberto e o item do Samsung permanece pendente.

<a id="cp-255-lista-marketplace-vazia-no-painel-27112026"></a>

## CP 255 — Lista Marketplace vazia no painel de contas fictícias (27/11/2026)

- Em 27/11/2026, 21h56, America/Sao_Paulo, R6. Após o usuário concluir a validação do [CP 254](#cp-254-painel-do-integrador-requer-validacao-27112026), a área de contas de teste exibiu um vendedor e duas compradoras no Brasil. A aba Marketplace (Integrador) exibiu `Sem dados para mostrar`.
- O formulário de criação descreve Marketplace para simular intermediários em testes de Split de Pagamentos e exige aceite da declaração de privacidade e dos termos. Como o PDV recebe diretamente na conta do lojista, a investigação não encontrou orientação que justifique criar esse perfil para corrigir a recusa atual. Nenhuma conta foi criada e nenhum termo foi aceito. [Contas de teste](https://www.mercadopago.com.br/developers/pt/docs/checkout-api-orders/resources/test-accounts)
- Evidência externa por inspeção do painel. Sem alteração de código, serviço ou produção, sem nova tentativa de cobrança, teste físico ou aceite do Pix. Próximo ensaio proposto é usar na Payments API uma credencial OAuth emitida com `test_token=true`, em configuração isolada. A credencial desse modo já foi recusada pela Orders no [CP 238](#cp-238-credencial-oauth-de-teste-recusada-pela-orders-27112026). A tentativa da Payments no [CP 252](#cp-252-payments-api-recusou-pix-oauth-com-2034-27112026) usou a credencial OAuth no formato `APP_USR` solicitada com `test_token=false`. [Emissão OAuth de sandbox](https://www.mercadopago.com.br/developers/pt/docs/security/oauth/creation)

<a id="cp-256-preparo-do-oauth-de-sandbox-para-payments-27112026"></a>

## CP 256 — Configuração temporária do OAuth de sandbox para Payments (27/11/2026)

- Em 27/11/2026, 22h08, America/Sao_Paulo, R6. O usuário autorizou reautorizar a conta vendedora fictícia e testar a Payments API com token OAuth de sandbox, exclusivamente em homologação, após o [CP 255](#cp-255-lista-marketplace-vazia-no-painel-27112026).
- Em `pdv-api-homologacao`, commit `88e33e0`, foram alteradas somente duas opções do ensaio: desligado temporariamente o modo OAuth Orders que solicita `test_token=false` e esvaziada a opção de compradora específica desse modo. A configuração continua com `PDV_MP_OAUTH_TEST_TOKEN=true`, vendedor fictício restrito e callback de homologação. O comparativo com a configuração anterior foi feito sem exibir valores sensíveis.
- EasyPanel confirmou as opções salvas e iniciou deploy do mesmo commit. HTTPS `/saude` respondeu 200 após o início. O Samsung abriu o APK interno no caixa da loja de teste, com zero vendas. Falta conferir a nova credencial após o retorno do OAuth.
- Próximo passo é reautorizar o vendedor e testar uma tentativa pela Payments API com os dados fictícios. Ao terminar, restaurar a configuração anterior do serviço e conferir saúde. Sem mudança em código, produção ou confirmação de Pix neste checkpoint.

<a id="cp-257-payments-recusou-token-oauth-de-sandbox-com-2034-27112026"></a>

## CP 257 — Payments recusou o token OAuth de sandbox com erro 2034 (27/11/2026)

- Em 27/11/2026, 22h14, America/Sao_Paulo, R6. O Samsung, no APK interno 0.1.23 (24), reautorizou a conta fictícia pelo fluxo de reconexão e exibiu `Mercado Pago conectado`. No novo contêiner de `pdv-api-homologacao`, a configuração do [CP 256](#cp-256-preparo-do-oauth-de-sandbox-para-payments-27112026) foi confirmada em execução. A credencial emitida com `test_token=true` tinha prefixo `TEST-`. `/users/me` retornou 200 e confirmou a identidade do vendedor fictício já conferido. O provedor omitiu `live_mode` na resposta OAuth.
- Com a nova credencial, uma única tentativa fictícia de R$ 50,00 via `POST /v1/payments` devolveu HTTP 400 `bad_request`, causa `2034` (`Invalid users involved`). A segunda compradora brasileira foi a mesma do [CP 252](#cp-252-payments-api-recusou-pix-oauth-com-2034-27112026). Referência externa `a858413d-71af-492b-8bf7-fc8d8e120f3d`. O provedor não retornou identificador de pagamento, QR ou confirmação. A primeira execução do diagnóstico parou na consulta SQL antes de enviar cobrança e foi corrigida durante o ensaio. [Referência de erros da Payments API](https://www.mercadopago.com.br/developers/pt/reference/online-payments/checkout-api-payments/create-payment/post)
- Resultado externo do OAuth no Android e da Payments API por HTTPS. Sem venda no PDV, alteração de código, operação real ou aceite do fluxo. Próximo passo é restaurar as duas opções da homologação e conferir a saúde e a conexão prévias. A geração de QR via OAuth permanece pendente.

<a id="cp-258-homologacao-restaurada-apos-ensaio-payments-27112026"></a>

## CP 258 — Homologação restaurada após ensaio da Payments API (27/11/2026)

- Em 27/11/2026, 22h17, America/Sao_Paulo, R6. As opções anteriores de `pdv-api-homologacao` foram repostas após o [CP 257](#cp-257-payments-recusou-token-oauth-de-sandbox-com-2034-27112026). EasyPanel confirmou igualdade com toda a configuração capturada antes do ensaio e commit `88e33e0`. O serviço subiu em novo contêiner e respondeu HTTPS 200 em `/saude`.
- O mesmo vendedor fictício foi reconectado pelo Samsung na configuração anterior. O processo confirmou modo Orders de sandbox ativo, compradora fictícia configurada, credencial OAuth `APP_USR-` e `/users/me` 200 para o mesmo vendedor. A loja descartável permaneceu com zero cobranças pagas e zero vendas. Nenhuma nova tentativa de cobrança durante a restauração.
- Validação externa do serviço e do vínculo no Android, sem mudança de código, publicação ou alteração de produção. O teste autorizado terminou com recusa do provedor nas duas modalidades de credencial ensaiadas na Payments API. A causa específica do erro `2034` segue pendente. Próximo passo é esclarecer qual participante ou configuração o Mercado Pago está recusando, usando a referência do CP 257, antes de uma nova tentativa equivalente. Sem abertura de chamado ou aceite do Pix.

<a id="cp-259-token-direto-aprovou-pix-com-a-mesma-compradora-27112026"></a>

## CP 259 — Token direto aprovou Pix com a mesma compradora fictícia (27/11/2026)

- Em 27/11/2026, 22h21, America/Sao_Paulo, R6. Em `pdv-api-homologacao` (`88e33e0`), foi recuperado o pedido de R$ 50,00 recusado via OAuth no [CP 248](#cp-248-pix-oauth-recusado-com-duas-compradoras-brasileiras-27112026). A Orders API recebeu o mesmo vendedor, e-mail da compradora fictícia, nome de teste `APRO` e expiração `PT30M`, com o token direto de sandbox aprovado no [CP 208](#cp-208-pix-sandbox-ponta-a-ponta-homologacao-27112026), referência nova `d6f56cfe-273d-4d09-99de-daff04c865d9` e chave de idempotência própria.
- Resposta HTTP 201 com QR e `action_required/waiting_transfer`. A consulta HTTP 200 confirmou a referência e a evolução automática para `processed/accredited` com R$ 50,00. A impressão da credencial direta e a mesma identidade fictícia do vendedor foram conferidas antes da tentativa. Isso mostra que a compradora usada era aceita no fluxo direto. A causa específica da recusa OAuth segue em aberto.
- Validação externa por HTTPS, limitada ao provedor. Não houve nova tentativa no Samsung, sincronização de venda, mudança de configuração ou produção. Próximo ensaio é repetir via OAuth em homologação sem `payer.first_name=APRO`, campo do roteiro de aprovação automática do sandbox direto.

<a id="cp-260-orders-recusou-oauth-sem-apro-27112026"></a>

## CP 260 — Orders recusou o OAuth mesmo sem APRO (27/11/2026)

- Em 27/11/2026, 22h22, America/Sao_Paulo, R6. Uma tentativa de R$ 50,00 na Orders API com OAuth de homologação manteve o vendedor, a compradora fictícia, o meio Pix e a expiração dos ensaios anteriores. A única alteração de conteúdo foi omitir `payer.first_name`. Referência externa `38a61275-a0f8-4c0b-b659-74e4839703d7` e chave de idempotência próprias.
- A criação retornou HTTP 402, erro `failed`, sem QR. A busca imediata ainda não localizou a order. Uma segunda consulta da mesma referência, sem novo POST, devolveu `failed:failed:invalid_users_involved`. A ausência de `APRO` não resolveu a recusa observada no [CP 248](#cp-248-pix-oauth-recusado-com-duas-compradoras-brasileiras-27112026). O controle direto, com a mesma compradora, segue aprovado no [CP 259](#cp-259-token-direto-aprovou-pix-com-a-mesma-compradora-27112026).
- Validação externa por HTTPS, no mesmo contêiner de homologação `88e33e0`, fora do checkout Android e sem sincronizar venda. Próximo passo é comparar os metadados das orders que já existem para verificar qual contexto de aplicação o provedor registrou.

<a id="cp-261-orders-confirmou-contextos-de-aplicacao-distintos-27112026"></a>

## CP 261 — Orders confirmou contextos de aplicação distintos (27/11/2026)

- Em 27/11/2026, 22h24, America/Sao_Paulo, R6. Buscas pela referência e pelo ID retornaram HTTP 200 e localizaram as três orders dos [CPs 248](#cp-248-pix-oauth-recusado-com-duas-compradoras-brasileiras-27112026), [259](#cp-259-token-direto-aprovou-pix-com-a-mesma-compradora-27112026) e [260](#cp-260-orders-recusou-oauth-sem-apro-27112026). O provedor registrou o mesmo vendedor brasileiro nas três. No campo `integration_data.application_id`, as duas recusas OAuth apontaram para a aplicação configurada no PDV. A ordem aprovada pelo token direto apontou para outro ID, confirmando pela própria Orders API a diferença já observada nos formatos das credenciais no [CP 253](#cp-253-controle-payments-e-aplicacoes-das-credenciais-27112026).
- As respostas das três orders omitiram `sponsor.id`, `platform_id`, `integrator_id` e e-mail do comprador. A leitura confirma em qual contexto a falha ocorre, com o mesmo vendedor e dados de compra, mas não atribui o erro a um participante específico. [Referência de busca da Orders API](https://www.mercadopago.com.br/developers/pt/reference/online-payments/checkout-api/search-order/get)
- Validação externa por consultas somente de leitura em `pdv-api-homologacao`, `88e33e0`. Sem criação adicional de cobrança, configuração, produção, Android físico ou sincronização. Referências do controle aprovado e do OAuth recusado foram acrescentadas ao relato técnico. Próximo passo é verificar com o provedor quais condições a aplicação OAuth precisa cumprir para processar Pix com a conta vendedora fictícia. Chamado segue sem envio e a validação física segue aberta.

<a id="cp-262-referencias-do-pix-confirmadas-para-suporte-27112026"></a>

## CP 262 — Referências do Pix confirmadas para o suporte (27/11/2026)

- Em 27/11/2026, 22h29, America/Sao_Paulo, R6. Em `pdv-api-homologacao`, `88e33e0`, foram conferidos por HTTPS os IDs e `created_date` das duas orders de R$ 50,00 com o mesmo vendedor e a mesma compradora fictícios. A order OAuth `ORDTST01M8FQV2SZYH842SAE6YRC5ED4` retornou `failed/invalid_users_involved`. O controle direto `ORDTST01M8FVXM0JWP4C56REP9ZZD18T` retornou `processed/accredited`. Ambas correspondem às referências do [CP 261](#cp-261-orders-confirmou-contextos-de-aplicacao-distintos-27112026).
- O [relato ao suporte](n2-pix-mercadopago.md#mensagem-preparada-para-o-suporte-técnico) foi atualizado com os IDs das duas orders, as respectivas referências, os horários UTC registrados pelo provedor, os IDs das aplicações de teste e o resultado. O horário usado no relato é o `created_date` do provedor. O chat oficial abriu em sessão autenticada.
- Sem envio da mensagem, nova cobrança, alteração de código, produção, teste físico ou aceite. Próximo passo é obter autorização para transmitir o relato de homologação no chat técnico e registrar o protocolo ou a resposta do Mercado Pago.

<a id="cp-263-assistente-indicou-logs-da-orders-no-painel-27112026"></a>

## CP 263 — Assistente do Mercado Pago indicou logs da Orders no painel (27/11/2026)

- Em 27/11/2026, 22h54, America/Sao_Paulo, R6. O assistente automático oficial respondeu a duas perguntas genéricas, sem receber IDs de aplicação, pedidos, contas ou credenciais do [CP 262](#cp-262-referencias-do-pix-confirmadas-para-suporte-27112026). O assistente confirmou o roteiro publicado de Pix com a credencial de teste do painel. Não localizou procedimento público específico para Pix via OAuth de vendedor sem split, exigência de dono fictício ou configuração de patrocinador para este caso.
- A documentação oficial confirma que `Início > API Requests` e `Início > Logs` apresentam as requisições da Orders e suas respostas no painel, inclusive em Teste. Confirma também que a medição manual de qualidade da Orders aceita `order_id` de teste recente. Essa medição do painel difere de `quality_evaluation` no MCP, documentada para pagamento de produção, e nenhum dos guias promete expor a regra interna de `invalid_users_involved`. [Dados da integração](https://www.mercadopago.com.br/developers/pt/docs/your-integrations/application-details) · [Medição de qualidade](https://www.mercadopago.com.br/developers/pt/docs/checkout-api-orders/integration-quality) · [Ferramentas do MCP](https://www.mercadopago.com.br/developers/pt/docs/mcp-server/tools)
- Evidência externa de consulta ao assistente e revisão documental, sem abertura de chamado humano, teste de cobrança ou mudança de configuração. Próximo passo é verificar na aplicação se os logs de teste estão disponíveis e se exibem detalhe adicional da tentativa existente. A causa específica e o teste físico continuam pendentes.

<a id="cp-264-painel-pediu-validacao-para-logs-de-teste-27112026"></a>

## CP 264 — Painel pediu validação para consultar os logs de teste (27/11/2026)

- Em 27/11/2026, 22h55, America/Sao_Paulo, R6. A abertura da aplicação Prisma PDV Sandbox em Teste para consultar as abas indicadas no [CP 263](#cp-263-assistente-indicou-logs-da-orders-no-painel-27112026) exibiu `Valide que esta é a sua conta`. O conteúdo dos logs ainda não pôde ser conferido.
- Evidência externa de navegação autenticada sujeita a nova validação da conta. A interação com o assistente foi genérica. O relato do [CP 262](#cp-262-referencias-do-pix-confirmadas-para-suporte-27112026) segue sem envio e nenhum chamado humano foi aberto.
- Próximo passo é o usuário concluir a validação na aba do Mercado Pago e devolver o controle. Depois, procurar o POST existente pelos filtros de Logs ou Pagamentos de teste e conferir se há diagnóstico adicional. Sem cobrança adicional, alteração no serviço, teste físico ou aceite.

<a id="cp-265-painel-de-teste-sem-log-da-recusa-pix-oauth-27112026"></a>

## CP 265 — Painel de teste sem log da recusa Pix OAuth (27/11/2026)

- Em 27/11/2026, 23h04, America/Sao_Paulo, R6. O usuário concluiu a validação de acesso do [CP 264](#cp-264-painel-pediu-validacao-para-logs-de-teste-27112026). Na aplicação Prisma PDV Sandbox, a aba `Logs` em Teste mostrou três `POST /v1/orders`, todos HTTP 201, no período inicial de 21 a 27/11. As buscas separadas pelo ID da order OAuth e por HTTP 402, de 27 a 28/11 para incluir as datas local e UTC da criação, retornaram `Nenhum log encontrado`.
- `Pagamentos de teste` com o filtro `Com falha` de 27 a 28/11 não mostrou pagamentos. Em `API Requests`, o dia 27/11 mostrou quatro requisições e zero erros no resumo, sem resultado com `Erro`, `POST` e `/v1/orders`. O calendário desta aba deixou o dia 28 indisponível. A revisão automática bloqueou a busca na visualização de Produção pelo risco de acesso a dados fora do escopo de homologação. A busca nessa visualização ficou sem execução.
- Evidência externa de consulta ao painel. A leitura HTTPS da order em homologação (`88e33e0`) já havia confirmado `failed/invalid_users_involved` no [CP 262](#cp-262-referencias-do-pix-confirmadas-para-suporte-27112026). O painel de Teste não trouxe detalhe adicional sobre o participante ou a configuração recusada. Roadmap e diagnóstico N2 atualizados. Sem nova cobrança, chamado, alteração no serviço, teste físico ou aceite da integração. A análise da causa fica pendente de evidência adicional para a mesma order, antes de retomar a validação de Pix via OAuth.

<a id="cp-265a-console-11-e-prova-de-parceiro-aprovada-27112026"></a>

## CP 265A — Console com 11 participantes e prova de parceiro aprovada (27/11/2026)

- Em 27/11/2026, às 23h08 (America/Sao_Paulo), R7, na continuação do [CP 226A](#cp-226a-primeira-prova-swaptest-enviada-27112026). O painel autenticado do Google Play Console mostrou 11 testadores participando no momento, requisito mínimo de 12 por 14 dias contínuos não concluído e botão de solicitar produção desativado. A consulta não identifica esses participantes individualmente nem prova quando começou a contagem.
- No Samsung via Wi-Fi, o Swaptest mostrou 20/12 parceiros associados, limite gratuito cheio, 19 provas a enviar e cinco capturas a aprovar. A captura do parceiro `user7814984` (app Ryokomi) mostrou a tela inicial do Prisma PDV; foi aprovada e o estado `Aprovado` confirmado. Isso comprova a abertura mostrada na imagem, não inscrição contínua na Play. A captura de Bill&Go que mostrava indisponibilidade no país permanece sem aprovação.
- Ryokomi foi instalado via Play Store e o pacote `com.ryokomi.app` confirmado. Durante a tentativa de abrir, o aparelho passou à tela de bloqueio. Nenhum teste ou prova do Ryokomi foi concluído; o usuário foi solicitado a desbloquear o aparelho. Demais provas, insumos de teste e acompanhamento dos parceiros permanecem pendentes.
- Próximo passo: retomar com o Samsung desbloqueado, testar Ryokomi e os demais apps, enviar provas reais, revisar as demais capturas e orientar parceiros com problema de acesso. Acompanhar no Console a entrada do 12º participante e os 14 dias contínuos.

<a id="cp-266-qualidade-da-integracao-pede-dados-da-aplicacao-27112026"></a>

## CP 266 — Avaliação de qualidade exige dados da aplicação (27/11/2026)

- Em 27/11/2026, 23h10, America/Sao_Paulo, R6. Após o [CP 265](#cp-265-painel-de-teste-sem-log-da-recusa-pix-oauth-27112026), a aplicação Prisma PDV Sandbox em Teste informou que ainda não havia medição. `Informar dados` abriu um formulário de marcas, países, contas, meios de pagamento e funcionalidades. O formulário não foi preenchido nem salvo. Nenhum campo de `Order ID` apareceu nessa etapa.
- A documentação exige os dados da aplicação e orienta usar um pagamento de teste realizado nos últimos sete dias. A pontuação avalia requisitos e boas práticas da integração. A documentação consultada não confirma que uma order recusada seja aceita ou que a medição explique `invalid_users_involved`. [Medição de qualidade da Orders](https://www.mercadopago.com.br/developers/pt/docs/checkout-api-orders/integration-quality)
- Conferência externa do painel e revisão documental. Sem alteração externa, reteste, chamado ou aceite. Próximo passo é conferir os registros disponíveis da API do PDV no horário da tentativa existente, somente em homologação.

<a id="cp-267-api-do-pdv-sem-rastreio-do-post-original-27112026"></a>

## CP 267 — API do PDV não guardou o rastreio do POST original (27/11/2026)

- Em 27/11/2026, 23h11, America/Sao_Paulo, R6. A consulta filtrada ao log de `aladdin/pdv-api-homologacao` no EasyPanel retornou `fetch failed (HTTP 400)`, inclusive sem intervalo de datas. A falha da consulta não comprova ausência de logs no serviço.
- A revisão local do código em `88e33e0` confirmou que `falha_criacao` registra o número da tentativa, tipo, HTTP e código do provedor. O cliente da Orders extrai o primeiro código e não conserva o corpo da recusa nem o `x-request-id` do provedor. A consulta anterior do [CP 262](#cp-262-referencias-do-pix-confirmadas-para-suporte-27112026) permanece a evidência externa da recusa. A [referência da Orders](https://www.mercadopago.com.br/developers/pt/reference/online-payments/checkout-api/create-order/post) orienta consultar `errors` no retorno original do HTTP 402.
- Sem reteste, chamado, alteração no serviço, aceite ou validação física. Próximo passo é registrar a referência de rastreio retornada em falhas futuras no evento interno, com validação local e sem disparar cobranças.

<a id="cp-268-rastreio-da-recusa-registrado-no-evento-interno-27112026"></a>

## CP 268 — Rastreio da recusa registrado no evento interno (27/11/2026)

- Em 27/11/2026, 23h13, America/Sao_Paulo, R6. O cliente da Orders passa a extrair `x-request-id` somente quando o cabeçalho é um UUID. A API grava `requestIdProvedor` no evento interno `falha_criacao` sem incluir o campo no contrato do app. O corpo do erro continua fora do evento. Sem migração ou recuperação retroativa do identificador da tentativa do [CP 267](#cp-267-api-do-pdv-sem-rastreio-do-post-original-27112026).
- Construído em `apps/api/src/pagamentos/mercadoPago.ts` e `apps/api/src/servicos/cobrancasPix.ts`. A checagem de tipos da API e 106 testes focados em Pix, cliente Mercado Pago e OAuth passaram. A regressão em `apps/api/test/pagamentosPix.test.ts` usa respostas HTTP simuladas e confere ID válido, inválido e ausente no evento, além da ausência do campo na resposta ao app.
- Sem deploy, nova cobrança, chamado, validação física ou aceite. O próximo passo para fechar o Pix OAuth é validar no Samsung uma cobrança aprovada em homologação, do QR à confirmação automática e à sincronização de uma única venda. O caminho sem chamado ainda não testado é usar uma aplicação de sandbox vinculada a uma conta integradora fictícia distinta da vendedora. O provedor documenta o papel de integrador para cenários marketplace e não garante esse fluxo de Pix sem split. É necessário autorizar o novo ensaio para prosseguir sob a restrição atual. [Contas de teste do Mercado Pago](https://www.mercadopago.com.br/developers/pt/docs/your-integrations/test/accounts)

<a id="cp-269-ensaio-autorizado-conta-integradora-preparada-27112026"></a>

## CP 269 — Ensaio autorizado e conta integradora preparada (27/11/2026)

- Em 27/11/2026, 23h18, America/Sao_Paulo, R6. O usuário autorizou o novo ensaio em homologação, com uma aplicação vinculada a uma conta integradora fictícia e sem abrir chamado. A lista `Marketplace` do painel estava vazia. Foi preparado o formulário `Prisma PDV Integrador Pix Homologação`, país Brasil, perfil Marketplace, saldo fictício padrão. O painel exige a autorização de uso de dados e a certificação de conformidade com os Termos e Condições antes de criar a conta. A caixa ficou desmarcada e a conta não foi criada.
- A suíte integral local da API teve 746 aprovados e 17 falhas. Dezesseis falhas envolveram os testes SMTP locais e uma atingiu o limite de 30 s ao reabrir o banco no teste de limites de autenticação. Tipos e os 106 testes focados no Pix e no OAuth passaram conforme o [CP 268](#cp-268-rastreio-da-recusa-registrado-no-evento-interno-27112026).
- Evidência externa do formulário e autorização do usuário para o ensaio. Sem deploy, envio de chamado, nova cobrança ou validação física. Próximo passo é concluir a criação da conta após o aceite no painel, criar a aplicação fictícia, configurar o callback e o OAuth apenas em homologação e executar o roteiro de QR, confirmação e sincronização no Samsung.

<a id="cp-265b-testes-ryokomi-azulejo-beleaf-27112026"></a>

## CP 265B — Testes recíprocos e provas aprovadas (27/11/2026)

- Em 27/11/2026, às 23h22 (America/Sao_Paulo), R7. Após o [CP 265A](#cp-265a-console-11-e-prova-de-parceiro-aprovada-27112026), o usuário desbloqueou o Samsung. Ryokomi foi aberto, apresentação percorrida até o login e captura enviada; ficou `Aguardando aprovação`. Fluxo autenticado não testado.
- A prova do parceiro do Azulejo mostrou a etapa de solicitação de código do Prisma PDV e foi aprovada. No app Colorir Azulejos & Talavera, um desenho foi aberto e três regiões preenchidas; captura enviada e aguardando aprovação. A prova de SaCaWu mostrou a tela inicial do Prisma PDV e foi aprovada; no Beleaf uma frase fictícia foi criada e salva, e a captura enviada ficou aguardando aprovação. O conteúdo digitado apresentou caracteres imprevistos por entrada ADB, mas a persistência da frase foi visível.
- Evidência física das ações e confirmações na interface Swaptest. As capturas dos parceiros provam as telas apresentadas, não adesão contínua na Play. Após o envio do Azulejo havia 17 provas a enviar e três a revisar; após Beleaf a contagem ainda não foi conferida. Testes dos demais parceiros e 12º participante continuam pendentes.
- Próximo passo: revisar as provas restantes, testar os apps com insumos apropriados e enviar provas reais. Verificar e orientar o parceiro que relatou indisponibilidade por país; acompanhar contagem e 14 dias no Play Console.

<a id="cp-270-criacao-da-integradora-retornou-erro-27112026"></a>

## CP 270 — Criação da integradora retornou erro no painel (27/11/2026)

- Em 27/11/2026, 23h29, America/Sao_Paulo, R6. O usuário informou o aceite e a caixa do [CP 269](#cp-269-ensaio-autorizado-conta-integradora-preparada-27112026) estava marcada no painel. O envio de `Prisma PDV Integrador Pix Homologação`, Brasil, tipo Marketplace, retornou um aviso genérico de erro do sistema. O formulário mostrava 12 contas disponíveis para criar.
- Na volta para conferir a lista de contas, o Mercado Pago abriu `Valide que esta é a sua conta`. A criação não foi confirmada. Evidência externa do painel. Nenhuma aplicação, cobrança, alteração na API ou chamado foi iniciado neste avanço. Próximo passo é concluir a validação de acesso no painel e conferir se a conta apareceu na lista Marketplace antes de tentar criá-la novamente.

<a id="cp-271-painel-repetiu-erro-com-conta-validada-27112026"></a>

## CP 271 — Painel repetiu o erro com a conta validada (27/11/2026)

- Em 27/11/2026, 23h31, America/Sao_Paulo, R6. Após o usuário validar o acesso, o painel abriu `Contas de teste`. A aba `Marketplace` estava vazia. O formulário da conta integradora fictícia do [CP 270](#cp-270-criacao-da-integradora-retornou-erro-27112026) foi reenviado uma vez com o mesmo nome, país, tipo e aceite. O Mercado Pago voltou a mostrar erro genérico de criação. O console acessível não mostrou código associado e a lista Marketplace continuou vazia após o envio, com a sessão autenticada.
- Validação externa do erro e da ausência da conta no painel. Nenhuma aplicação, cobrança, alteração na API ou chamado. Próximo passo é conferir se o MCP oficial permite selecionar exatamente o papel de integrador fictício antes de considerar outro canal de criação.

<a id="cp-272-mcp-oferece-criacao-de-integrador-27112026"></a>

## CP 272 — MCP oferece criação de integrador fictício (27/11/2026)

- Em 27/11/2026, 23h34, America/Sao_Paulo, R6. O catálogo oficial documenta `create_test_user` com `site_id=MLB` e `profile=integrator`. A consulta anônima retornou HTTP 401 e indicou metadados OAuth públicos. O servidor anuncia `read`, `write` e `offline_access`, sem escopo específico de sandbox. Nenhuma conexão foi autorizada nem chamada de criação enviada via MCP. [Ferramentas do MCP](https://www.mercadopago.com.br/developers/pt/docs/mcp-server/tools) · [Conexão oficial](https://www.mercadopago.com.br/developers/pt/docs/mcp-server/connection)
- O painel desabilitou o botão de criação quando o saldo ficou em branco. O formulário do [CP 271](#cp-271-painel-repetiu-erro-com-conta-validada-27112026) usou o valor fictício padrão. Evidências do painel e revisão documental, sem nova tentativa de criação nesse avanço. Próximo passo é verificar se o próprio Assistente do Mercado Pago oferece um caminho restrito à conta de teste, sem chamado humano nem ampliação de acesso.

<a id="cp-265c-paperink-bill-e-orientacao-27112026"></a>

## CP 265C — PaperInk, Bill&Go e orientação a parceiros (27/11/2026)

- Em 27/11/2026, às 23h32 (America/Sao_Paulo), R7, após [CP 265B](#cp-265b-testes-ryokomi-azulejo-beleaf-27112026). A captura de Tomas (PaperInk) mostrou mensagem da Play de indisponibilidade no país, assim como a de maleth (Bill&Go); ambas permanecem sem aprovação. Pelo chat Swaptest, cada um recebeu orientação para verificar associação ao grupo, adesão com a mesma conta da Play Store e tentar novamente, informando o país se o erro persistir. O envio das duas mensagens foi confirmado na interface.
- PaperInk Lite foi instalado e aberto; três traços foram desenhados na página e a captura enviada ficou `Aguardando aprovação`. Em Bill&Go, a submissão vazia mostrou solicitação de e-mail e senha; a captura foi enviada e ficou `Aguardando aprovação`. Um teste autenticado requer conta de loja, ainda não fornecida.
- Evidências físicas no Samsung e estados do Swaptest; as mensagens não comprovam solução ou que os parceiros aderiram no Console. Antes da prova Bill&Go havia 15 provas a enviar e duas capturas a revisar. Os demais compromissos permanecem pendentes.
- Próximo passo: continuar os testes diários e as provas restantes, acompanhar as respostas dos parceiros e verificar a entrada do 12º participante no Console.

<a id="cp-273-alternativa-mcp-depende-de-escopo-de-escrita-27112026"></a>

## CP 273 — Alternativa pelo MCP depende de permissão de escrita (27/11/2026)

- Em 27/11/2026, 23h35, America/Sao_Paulo, R6. Após o erro repetido do [CP 271](#cp-271-painel-repetiu-erro-com-conta-validada-27112026), o Assistente do Mercado Pago foi consultado sem dados da conta e sem abertura de chamado. Ele indicou o formulário do painel e o MCP. O FAQ autenticado confirmou o mesmo formulário e não ofereceu um fluxo alternativo para o erro. [Contas de teste](https://www.mercadopago.com.br/developers/pt/docs/your-integrations/test/accounts) · [FAQ](https://www.mercadopago.com.br/ajuda/38015)
- O catálogo do Codex não retornou uma conexão Mercado Pago. A revisão automática rejeitou iniciar a sessão do MCP via OAuth com `write`, pois a conexão pode persistir e conceder capacidade de alteração além da operação autorizada. A tentativa usava a configuração local limitada a `create_test_user`, mas o provedor anuncia escrita sem escopo de sandbox, conforme [CP 272](#cp-272-mcp-oferece-criacao-de-integrador-27112026). Nenhuma conexão foi estabelecida, conta criada, cobrança feita ou chamado aberto.
- Evidência externa do erro e da consulta automatizada e verificação técnica do mecanismo de autenticação. A homologação do Pix via OAuth segue aberta. O próximo passo depende de o painel voltar a criar a conta ou de autorização específica para estabelecer a conexão OAuth com `write` e expor no cliente apenas a criação de conta de teste. O ensaio no Samsung continua restrito à homologação.

<a id="cp-265d-minik-e-falha-idle-vehicle-27112026"></a>

## CP 265D — Minik aguarda aceite e Idle Vehicle falhou ao abrir (27/11/2026)

- Em 27/11/2026, às 23h40 (America/Sao_Paulo), R7, após [CP 265C](#cp-265c-paperink-bill-e-orientacao-27112026). O Swaptest mostrou 14 provas a enviar e duas capturas a revisar. Minik Kaşif foi instalado e abriu na tela inicial; ao iniciar, mostrou aceite de Termos de Uso e Política de Privacidade. A tela foi deixada sem aceite e sem envio de prova; o teste permanece pendente.
- Idle Vehicle Merge (anunciado como 5MB Game no Swaptest) foi instalado pela Play Store e fechou ao abrir. O Samsung exibiu diálogo informando erro no app. A limpeza do cache recém-criado e nova tentativa não permitiram chegar ao jogo. O parceiro user1067429 recebeu pelo chat relato factual com modelo do aparelho e tentativa de cache; envio confirmado. Não foi enviada captura de uso não realizado.
- Evidência física limitada às telas e ao relato; nenhuma correção do parceiro ou retorno dele foi confirmada. Continuam pendentes as demais provas, o acesso de ao menos mais um participante na Play e os 14 dias contínuos.
- Próximo passo: testar os demais compromissos, acompanhar respostas e voltar ao Minik após definição sobre os termos. Não aprovar as duas capturas que mostram indisponibilidade até novo teste.

<a id="cp-265e-dragon-doku-prova-27112026"></a>

## CP 265E — Prova do tutorial DragonDoku enviada (27/11/2026)

- Em 27/11/2026, às 23h44 (America/Sao_Paulo), R7, após [CP 265D](#cp-265d-minik-e-falha-idle-vehicle-27112026). DragonDoku foi instalado pela Play Store no Samsung. O tutorial pediu toque duplo em uma célula; a ação posicionou o dragão e exibiu confirmação. Captura enviada ao parceiro dewa e estado `Aguardando aprovação` confirmado. O parceiro ainda não enviara prova do Prisma PDV naquele momento.
- Evidência física limitada ao primeiro passo do tutorial, sem validar o jogo completo. Os demais compromissos, a solução dos acessos por país e a contagem de 12 por 14 dias seguem pendentes.
- Próximo passo: continuar a fila, acompanhar respostas e novas provas e conferir a contagem do Console.

<a id="cp-265f-arrow-puzzle-prova-27112026"></a>

## CP 265F — Primeira fase de Arrow Puzzle concluída (27/11/2026)

- Em 27/11/2026, às 23h48 (America/Sao_Paulo), R7. Após o [CP 265E](#cp-265e-dragon-doku-prova-27112026), Arrow Puzzle foi instalado no Samsung; a primeira fase foi concluída com 60 pontos e três estrelas. A captura foi enviada ao parceiro D.A.R.W. e o Swaptest confirmou `Aguardando aprovação`. O parceiro ainda não havia enviado prova do Prisma PDV.
- Evidência física limitada à primeira fase. Antes do envio, o painel mostrava 13 provas a enviar e duas capturas a revisar, incluindo os erros de país. O Console havia mostrado 11 participantes às 23h08; não há nova contagem ou comprovação de 14 dias.
- Próximo passo: continuar os compromissos, acompanhar as respostas e conferir o Console; Minik depende de decisão sobre termos e Idle Vehicle aguarda retorno sobre a falha.

<a id="cp-274-consentimento-mcp-inclui-operacoes-financeiras-27112026"></a>

## CP 274 — Consentimento do MCP inclui operações financeiras (27/11/2026)

- Em 27/11/2026, 23h47, America/Sao_Paulo, R6. Após autorização expressa do usuário para a escrita limitada à criação da integradora, a revisão automática liberou iniciar o OAuth do [CP 273](#cp-273-alternativa-mcp-depende-de-escopo-de-escrita-27112026). O cliente foi configurado somente para `create_test_user`, com seleção do Brasil no portal OAuth.
- Na sessão existente, o Mercado Pago exibiu um consentimento que também inclui criar e administrar pagamentos, cancelar compras e fazer devoluções, sem oferecer permissão separada para contas de teste. Foi selecionado `Agora não`. O portal confirmou a recusa e o processo local encerrou. Nenhum acesso foi concedido, conta criada, pagamento enviado ou chamado aberto.
- Próximo passo é verificar se o OAuth do MCP pode ser iniciado em uma sessão que use exclusivamente uma conta fictícia, mantendo a autorização restrita à homologação.

<a id="cp-275-mcp-documenta-autenticacao-por-token-de-aplicacao-27112026"></a>

## CP 275 — MCP documenta autenticação por token de aplicação (27/11/2026)

- Em 27/11/2026, 23h48, America/Sao_Paulo, R6. A segunda superfície de navegação abriu o portal com a mesma conta autenticada vista no [CP 274](#cp-274-consentimento-mcp-inclui-operacoes-financeiras-27112026). Nenhuma sessão OAuth exclusiva da conta fictícia foi confirmada.
- A aba `Outros clientes` do guia oficial documenta autenticação por `Authorization: Bearer` com token de uma aplicação. Essa modalidade deixa indisponíveis as ferramentas de gestão de aplicações. A documentação não confirma se um token de sandbox tem permissão para `create_test_user`. Sem conexão, transmissão de credenciais, criação de conta, cobrança ou chamado. Próximo passo, mediante consentimento específico, é testar a credencial de homologação no MCP oficial e chamar apenas `create_test_user` para `MLB` e `integrator` se estiver disponível. [Conexão ao MCP](https://www.mercadopago.com.br/developers/pt/docs/mcp-server/connection) · [Ferramentas](https://www.mercadopago.com.br/developers/pt/docs/mcp-server/tools)

<a id="cp-265g-chatapp-validacao-cadastro-27112026"></a>

## CP 265G — Validação inicial de cadastro no ChatApp (27/11/2026)

- Em 27/11/2026, às 23h51 (America/Sao_Paulo), R7, após [CP 265F](#cp-265f-arrow-puzzle-prova-27112026). O ChatApp foi instalado e abriu em criar conta. Com os campos vazios, o botão `Cadastrar` permaneceu desativado; uma captura dessa tela foi enviada para o dia 2 e ficou `Aguardando aprovação`.
- Evidência física limitada à validação inicial de formulário; não foi criada conta nem testada conversa. O parceiro myname ainda não havia enviado a prova correspondente. Antes do envio, 12 provas estavam pendentes no Swaptest; as duas capturas com erro de país aguardam resposta dos parceiros.
- Próximo passo: continuar os demais testes, criar insumos de teste adequados quando necessários, acompanhar parceiros e conferir o 12º participante no Console.

<a id="cp-277-credencial-do-painel-divergiu-da-homologacao-28112026"></a>

## CP 277 — Credencial do painel divergiu da homologação (28/11/2026)

- Em 28/11/2026, 00h01, America/Sao_Paulo, R6. A validação do usuário abriu a aplicação Prisma PDV Sandbox no ambiente Teste. A credencial exibida no cartão de Teste tinha prefixo `APP_USR`, que o provedor também usa para credenciais de contas fictícias. A trava do cliente temporário passou a exigir o SHA-256 exato configurado em `aladdin/pdv-api-homologacao`, em vez de confiar no prefixo.
- Após corrigir uma rejeição na comunicação com o formulário local, o cliente recebeu a credencial em memória e recusou a divergência da impressão digital antes de qualquer chamada ao MCP. A leitura da configuração confirmou a URL de homologação. Nenhuma credencial foi registrada ou enviada ao provedor nesse ensaio. Nenhuma conta, cobrança, deploy ou chamado foi iniciado.
- Próximo passo é conferir a credencial na tela dedicada de Teste e a origem da credencial que passou no [CP 208](#cp-208-pix-sandbox-ponta-a-ponta-homologacao-27112026), mantendo como critério a impressão digital ativa da homologação.

<a id="cp-276-envio-do-token-autorizado-painel-pede-validacao-27112026"></a>

## CP 276 — Uso do token autorizado e painel requer validação (27/11/2026)

- Em 27/11/2026, 23h52, America/Sao_Paulo, R6. O usuário autorizou o uso exclusivo do token de homologação no MCP oficial para criar a integradora fictícia, com o ensaio restrito à homologação e sem chamado. A aplicação Prisma PDV Sandbox em Teste pediu `Valide que esta é a sua conta` nas duas sessões consultadas. A credencial de teste ainda não foi lida nem transmitida.
- Foi preparado em diretório temporário um cliente de execução única que recebe o token em memória pela interface local, aceita somente o prefixo `TEST-`, usa HTTPS com destino fixo `mcp.mercadopago.com` e só chama `create_test_user` para Brasil e perfil integrador. `node --check` passou. A execução de rede permanece pendente. Nenhum segredo foi registrado.
- Sem conta criada, checkout no Samsung, mudança na API ou chamado. Próximo passo é concluir a validação do painel, obter a credencial na aba Teste e executar a criação pelo MCP. Se a conta for criada, configura-se a aplicação fictícia antes do ensaio físico. [CP 275](#cp-275-mcp-documenta-autenticacao-por-token-de-aplicacao-27112026)

<a id="cp-265h-calculator-e-pakistani-drama-27112026"></a>

## CP 265H — Cofre pede código e anúncio impede navegação (27/11/2026)

- Em 27/11/2026, às 23h58 (America/Sao_Paulo), R7, após [CP 265G](#cp-265g-chatapp-validacao-cadastro-27112026). Smart Calculator foi instalada e abriu em uma tela para criar código de cofre oculto. Não foi criado código nem enviada prova; teste permanece pendente.
- PK - Pakistani Drama & Serials foi instalado e abriu um catálogo. Um anúncio sobreposto não foi dispensado com Voltar ou toque fora; a navegação e a reprodução de vídeo não foram testadas. A captura da situação foi enviada e ficou `Aguardando aprovação`. O parceiro user7609003 recebeu pelo chat relato factual sobre o anúncio e as tentativas; envio confirmado.
- Evidência física limitada às telas descritas; sem comprovação de resolução pelo parceiro, participação adicional na Play ou conclusão dos demais testes. Antes do envio, havia 11 provas pendentes e duas capturas com erro de país a revisar.
- Próximo passo: continuar os compromissos, acompanhar os retornos, decidir os testes que exigem aceite ou credenciais e verificar no Console a adesão do 12º participante.

<a id="cp-265i-non-stop-ball-anuncio-28112026"></a>

## CP 265I — Non Stop Ball bloqueado por anúncio (28/11/2026)

- Em 28/11/2026, às 00h01 (America/Sao_Paulo), R7, após [CP 265H](#cp-265h-calculator-e-pakistani-drama-27112026). O Swaptest exibia dez provas a enviar e duas capturas a revisar. Non Stop Ball foi instalado e abriu no Samsung, mas um anúncio em tela cheia com conteúdo sexualizado cobriu o jogo; Voltar não o fechou. A jogabilidade não foi testada e nenhuma prova foi enviada.
- O parceiro MrHideo recebeu pelo chat relato do anúncio, do bloqueio e do aparelho; envio confirmado. Não há resposta ou correção comprovada. Há outro compromisso com o mesmo nome, ainda não inspecionado para confirmar se é o mesmo aplicativo.
- Próximo passo: verificar os demais compromissos, acompanhar respostas e reavaliar a disponibilidade do Prisma PDV para os parceiros. Contagem de 12 participantes e 14 dias ainda pendente no Console.

<a id="cp-278-mcp-aceitou-o-token-e-recusou-criacao-28112026"></a>

## CP 278 — MCP aceitou o token e recusou a criação (28/11/2026)

- Em 28/11/2026, 00h04, America/Sao_Paulo, R6. A tela dedicada de Credenciais de teste mostrou que a leitura ampla do cartão no [CP 277](#cp-277-credencial-do-painel-divergiu-da-homologacao-28112026) selecionara a Public Key. O Access Token foi então isolado pelo rótulo correto. Ele correspondeu à aplicação do controle direto do [CP 262](#cp-262-referencias-do-pix-confirmadas-para-suporte-27112026) e passou pela comparação SHA-256 com `pdv-api-homologacao`.
- Com a credencial mantida em memória, o MCP oficial respondeu HTTP 200 à inicialização e à listagem de ferramentas. `create_test_user` foi chamada uma vez com `MLB` e `integrator`. O transporte retornou HTTP 200 e a resposta da ferramenta indicou falta de permissão. A aba `Marketplace` continuou mostrando `Sem dados para mostrar`. Nenhuma operação financeira foi chamada e nenhum segredo foi registrado.
- Evidência externa do MCP e conferência no painel. O Samsung foi detectado conectado, mas o Pix OAuth no aparelho continua pendente porque a aplicação do ensaio depende da nova conta. Não houve cobrança, alteração do serviço, chamado ou aceite. Próximo passo é retomar quando o provedor disponibilizar uma forma de criar a integradora fictícia dentro do escopo autorizado.

<a id="cp-265j-motu-patlu-anuncio-28112026"></a>

## CP 265J — Motu Patlu abriu com anúncio sobreposto (28/11/2026)

- Em 28/11/2026, às 00h05 (America/Sao_Paulo), R7, após [CP 265I](#cp-265i-non-stop-ball-anuncio-28112026). Motu Patlu Video foi instalado no Samsung e carregou o catálogo, mas um anúncio cobriu a tela e Voltar não o dispensou. Não foi testada reprodução. Captura da situação foi enviada e ficou `Aguardando aprovação`.
- O parceiro user2687165 recebeu relato da limitação pelo chat; envio confirmado. Não há evidência de solução ou prova do parceiro. A contagem do Console permanece a última conferida de 11 em 27/11 às 23h08.
- Próximo passo: continuar as demais tarefas, acompanhar respostas e verificar a adesão do 12º testador e os 14 dias no Console.

<a id="cp-265k-livetalk-termos-28112026"></a>

## CP 265K — LiveTalk aguarda definição sobre acesso (28/11/2026)

- Em 28/11/2026, às 00h09 (America/Sao_Paulo), R7. LiveTalk foi instalado e abriu na tela que solicita ano de nascimento, confirmação de maioridade e aceite de termos. Nenhuma informação, confirmação ou aceite foi enviado; nenhuma chamada ou prova foi realizada.
- As duas linhas Non Stop Ball inspecionadas levam ao parceiro MrHideo, já informado no [CP 265I](#cp-265i-non-stop-ball-anuncio-28112026). Ainda não há prova de solução. O painel mostrava nove provas pendentes antes da inspeção.
- Próximo passo: avançar nos demais testes e decidir com o usuário os acessos que exigem aceite ou credencial. Permanecem pendentes o 12º participante e os 14 dias no Console.

<a id="cp-279-cli-de-teste-sem-perfil-integrador-28112026"></a>

## CP 279 — CLI de sandbox não oferece perfil integrador (28/11/2026)

- Em 28/11/2026, 00h09, America/Sao_Paulo, R6. Foram consultados o guia oficial e a ajuda local de `mercadopago-cli@1.0.10`, sem autenticação. `tester create --help` lista `buyer` e `seller` como tipos de conta. A API pública de usuários de teste do Mercado Livre recebe apenas `site_id` e não documenta seleção do papel integrador do Mercado Pago. [CLI do Mercado Pago](https://www.mercadopago.com.br/developers/pt/docs/mp-cli/commands) · [Usuários de teste do Mercado Livre](https://developers.mercadolivre.com.br/pt_br/realizacao-de-testes/realizacao-de-testes)
- Sem nova conta, envio de credencial, chamado ou cobrança. Próximo passo é verificar se o MCP pode ser autorizado em sessão isolada usando uma conta fictícia preexistente, sem acesso a pagamentos reais.

<a id="cp-265l-sudoku-prova-28112026"></a>

## CP 265L — Teste inicial de Sudoku enviado (28/11/2026)

- Em 28/11/2026, às 00h14 (America/Sao_Paulo), R7, após [CP 265K](#cp-265k-livetalk-termos-28112026). Sudoku: Classic Puzzle Game foi instalado no Samsung. Uma partida fácil foi iniciada; uma célula foi preenchida com o valor correto e o contador permaneceu em zero erros. A captura foi enviada ao parceiro mdaside e ficou `Aguardando aprovação`; ele ainda não havia enviado sua prova.
- Evidência física limitada a essa jogada, sem conclusão da partida. Antes do envio havia nove provas pendentes no Swaptest e duas capturas de erro de país aguardando revisão.
- Próximo passo: continuar os compromissos e acompanhar os parceiros e a contagem no Console.

<a id="cp-265m-resposta-parceiro-12testers-28112026"></a>

## CP 265M — Feedback ao parceiro e verificação do 12testers (28/11/2026)

- Em 28/11/2026, às 00h16 (America/Sao_Paulo), R7, após [CP 265L](#cp-265l-sudoku-prova-28112026). D.A.R.W. pediu feedback na Play Store. Pelo chat Swaptest foi enviado retorno factual sobre o passo do tutorial DragonDoku e a primeira fase de Arrow Puzzle, com alcance limitado desses testes; envio confirmado. Nenhuma avaliação pública foi publicada.
- O aplicativo 12 Testers Closed Testing apresentou oferta de serviço com promessa de 12 testadores e botão para adicionar app. Não houve contratação ou inclusão de dados. O Swaptest marcou limite gratuito cheio no [CP 265A](#cp-265a-console-11-e-prova-de-parceiro-aprovada-27112026); isso não comprova o total de adesões do Console.
- O painel Swaptest variou para dez provas pendentes, uma captura a revisar e uma mensagem não lida antes da leitura; a mudança em relação a contagens anteriores não foi reconciliada. Continuam pendentes os demais compromissos e a verificação do 12º participante no Console.
- Próximo passo: testar os demais apps possíveis, acompanhar respostas de acesso internacional e conferir novamente o Console. Sem contratação de serviço pago.

<a id="cp-280-login-ficticio-em-sessao-anonima-28112026"></a>

## CP 280 — Login fictício isolado em janela anônima (28/11/2026)

- Em 28/11/2026, 00h15, America/Sao_Paulo, R6. O login do vendedor fictício associado ao Sandbox chegou à página inicial do Mercado Pago em uma janela anônima nova. A sessão principal ficou separada. Nenhuma senha foi registrada no checkpoint.
- Os metadados públicos do MCP confirmaram OAuth com PKCE `S256`, registro de cliente público e escopo `write`. Não houve consentimento OAuth, criação, cobrança ou chamado. Próximo passo é inspecionar o consentimento nessa mesma sessão para confirmar o vínculo com a conta fictícia antes de conceder acesso.

<a id="cp-281-oauth-da-conta-ficticia-aguarda-autorizacao-28112026"></a>

## CP 281 — OAuth da conta fictícia aguarda autorização específica (28/11/2026)

- Em 28/11/2026, 00h17, America/Sao_Paulo, R6. Foi preparado um fluxo OAuth temporário para a conta vendedora fictícia do [CP 280](#cp-280-login-ficticio-em-sessao-anonima-28112026), com PKCE, escopo `write`, sem solicitação de token de renovação e com uma única operação após a autenticação, `create_test_user` para o perfil integrador fictício.
- A revisão automática recusou iniciar o registro e a autorização, por se tratar de um novo vínculo OAuth com capacidade de escrita e sem aprovação específica para a conta vendedora fictícia. Nenhum cliente foi registrado ou token emitido nesta tentativa. Nenhum acesso a pagamentos reais, conta integradora, cobrança ou chamado.
- Próximo passo é obter a autorização específica para iniciar esse vínculo exclusivamente na conta fictícia e verificar se o Mercado Pago permite criar a integradora a partir dela. O Pix OAuth no Samsung depende desse resultado.

<a id="cp-265n-filmywap-anuncio-28112026"></a>

## CP 265N — FilmyWap abriu com anúncio sobreposto (28/11/2026)

- Em 28/11/2026, às 00h22 (America/Sao_Paulo), R7, após [CP 265M](#cp-265m-resposta-parceiro-12testers-28112026). O compromisso DilmyWap abriu a ficha FilmyWap Movies & Web Series. O app foi instalado e abriu no Samsung, mas um anúncio cobriu a tela e Voltar não o dispensou. O catálogo e a reprodução não foram testados.
- Captura da situação foi enviada e ficou `Aguardando aprovação`; o parceiro user1107151 recebeu relato factual pelo chat, com envio confirmado. Ele ainda não enviara prova do Prisma PDV. Não há evidência de solução.
- Próximo passo: continuar os testes restantes, acompanhar os relatos de erro e verificar novamente a contagem da Play. O último valor confirmado no Console segue 11 participantes em 27/11 às 23h08.

<a id="cp-265o-fila-reconciliada-28112026"></a>

## CP 265O — Fila diária revisada após mudança de dia (28/11/2026)

- Em 28/11/2026, às 00h25 (America/Sao_Paulo), R7. O Swaptest exibiu nove provas a enviar, uma captura aguardando revisão e nenhuma mensagem não lida. Na fila, DragonDoku e Arrow Puzzle já passaram para dia 2 apesar de suas provas anteriores terem sido enviadas na mesma sessão; ficam para a rotina diária. Outras pendências identificadas incluem Minik (termos), 5MB Game (falha), Calculator (código de cofre), Non Stop Ball (anúncio e linhas repetidas) e LiveTalk (maioridade/termos).
- As capturas anteriores de parceiros foram aprovadas apenas pelas telas observadas; as de indisponibilidade por país não foram aceitas como evidência de teste. Uma nova tentativa de consultar o Play Console não conseguiu reconectar ao navegador. Última evidência confirmada: 11 participantes em 27/11 às 23h08 [CP 265A](#cp-265a-console-11-e-prova-de-parceiro-aprovada-27112026). O painel Swaptest e o Console contam coisas diferentes.
- Nesta sessão foram enviadas provas de Ryokomi, Azulejo, Beleaf, PaperInk, Bill&Go, DragonDoku, Arrow Puzzle, ChatApp, Pakistani Drama, Motu Patlu e FilmyWap. Algumas mostram apenas abertura ou limitações, conforme registros precedentes. Foram aprovadas três capturas de parceiros; orientações e relatos foram enviados conforme CPs 265A–N.
- Próximo passo: rotina diária às 19h25, acompanhar respostas e contagem do Console, repetir testes do novo dia e resolver os bloqueios. O 12º participante e 14 dias contínuos ainda não foram comprovados.

<a id="cp-282-consentimento-na-sessao-ficticia-aberto-28112026"></a>

## CP 282 — Consentimento do MCP aberto na sessão fictícia (28/11/2026)

- Em 28/11/2026, 00h51, America/Sao_Paulo, R6. O usuário autorizou expressamente o OAuth de escrita para o vendedor fictício e exclusivamente para criar a integradora. A revisão liberou iniciar o fluxo que estava bloqueado no [CP 281](#cp-281-oauth-da-conta-ficticia-aguarda-autorizacao-28112026). O cliente OAuth temporário foi registrado com PKCE, `write` e retorno local, sem solicitar renovação.
- A tela do Mercado Pago abriu o consentimento `Prisma PDV Homologacao`. Uma segunda aba no mesmo navegador anônimo confirmou o perfil de teste. O consentimento informa que o clique em `Autorizar` também implica aceite dos Termos e Condições. O botão ficou sem acionamento enquanto o aceite específico é solicitado.
- Nenhum token foi emitido, nenhuma integradora foi criada, nenhum Pix foi iniciado e nenhum chamado foi aberto. Próximo passo é concluir o consentimento nessa conta fictícia, receber o retorno local e verificar a criação pelo MCP antes do ensaio no Samsung.

<a id="cp-283-mcp-recusou-criacao-com-oauth-da-conta-ficticia-28112026"></a>

## CP 283 — MCP recusou criação com OAuth da conta fictícia (28/11/2026)

- Em 28/11/2026, 00h58, America/Sao_Paulo, R6. O usuário aceitou os termos do [CP 282](#cp-282-consentimento-na-sessao-ficticia-aberto-28112026). A tela foi atualizada para reabilitar o botão. O navegador informou interação concorrente ao tentar acioná-lo e, na observação seguinte, já exibia o retorno local concluído. O cliente confirmou a troca OAuth com escopo `write` sem token de renovação e encerrou com a credencial transitória em memória.
- O MCP oficial respondeu HTTP 200 à inicialização e à listagem. A única chamada `create_test_user`, para `MLB` e `integrator`, retornou HTTP 200 no transporte e erro de permissão na ferramenta. Não houve criação confirmada, cobrança, chamado ou uso da conta real. A condição para testar Pix OAuth no Samsung não foi atendida.
- Próximo passo é conferir as permissões de aplicativos no vendedor fictício e remover apenas o vínculo temporário deste ensaio, se estiver listado.

<a id="cp-284-acesso-temporario-do-mcp-revogado-28112026"></a>

## CP 284 — Acesso temporário do MCP revogado (28/11/2026)

- Em 28/11/2026, 01h00, America/Sao_Paulo, R6. A lista `Segurança > Aplicativos conectados` da conta fictícia mostrou o vínculo `Prisma PDV Homologacao` criado no [CP 283](#cp-283-mcp-recusou-criacao-com-oauth-da-conta-ficticia-28112026). Foi removida a permissão desse cliente OAuth. A lista reaberta confirmou sua ausência e manteve o vínculo existente da aplicação Prisma PDV Sandbox.
- Evidência externa da revogação. Sem alteração no serviço do PDV, cobrança no Samsung, acesso à conta real ou chamado. A homologação do Pix via OAuth permanece pendente da integradora fictícia. O próximo passo é retomar quando houver uma conta integradora disponível dentro do sandbox ou quando o painel voltar a permitir sua criação.

<a id="cp-285-samsung-pronto-para-reteste-com-vendedor-ficticio-28112026"></a>

## CP 285 — Samsung pronto para reteste com o vendedor fictício (28/11/2026)

- Em 28/11/2026, 01h08, America/Sao_Paulo, R6. O usuário autorizou tentar o Pix OAuth no Samsung com a conta fictícia existente, sem criar integradora. A consulta a `pdv-api-homologacao` confirmou `88e33e0`, saúde 200, guardas de sandbox, OAuth de teste e identificação do vendedor e da compradora fictícios. Nenhuma variável foi alterada.
- O Samsung SM-S938B foi distinguido do emulador. O APK `br.com.pdv.mobile.homologacao` 0.1.23 (24) foi comparado por SHA-256 e corresponde a `builds/pdv-homologacao-0.1.23-pix-oauth-hermes.apk`. Um app diferente tomou o foco durante a primeira conferência. Após a tela voltar ao APK interno, `Maquininhas e pagamentos` mostrou `Mercado Pago`, `Conectado` e `Reconectar com Mercado Pago`, mantendo o vínculo restaurado no [CP 258](#cp-258-homologacao-restaurada-apos-ensaio-payments-27112026).
- O guia oficial documenta o Pix de teste pela Orders com token da aplicação e não estabelece a integradora como pré-requisito para iniciar um ensaio sem split. As tentativas OAuth anteriores continuam recusadas conforme o [CP 248](#cp-248-pix-oauth-recusado-com-duas-compradoras-brasileiras-27112026). Nenhuma cobrança foi feita nesta conferência. Próximo passo é executar um único checkout fictício com a conexão atual e conferir QR, confirmação e sincronização ou a recusa. [Guia de Pix de teste](https://www.mercadopago.com.br/developers/pt/docs/checkout-api-orders/integration-test/pix)

<a id="cp-286-reteste-pix-oauth-no-samsung-sem-qr-28112026"></a>

## CP 286 — Pix OAuth sem integradora ficou sem QR no Samsung (28/11/2026)

- Em 28/11/2026, 01h11, America/Sao_Paulo, R6. Após o [CP 285](#cp-285-samsung-pronto-para-reteste-com-vendedor-ficticio-28112026), foi acionado uma vez `Pix automático` no checkout interno, com um item `Homologação Pix R6` e total fictício de R$ 50,00. O Samsung exibiu `Gerando cobrança em Mercado Pago…` e depois `Gerar nova cobrança`. A leitura final confirmou `Pix · Mercado Pago`, sem QR, copia e cola ou confirmação visível.
- A evidência desta tentativa é de interface física no APK 0.1.23 (24), com `pdv-api-homologacao` em `88e33e0`. A tela não expôs o código do provedor e os eventos visíveis no diagnóstico móvel não incluíram a chamada da cobrança. `invalid_users_involved` permanece comprovado para as tentativas anteriores no [CP 248](#cp-248-pix-oauth-recusado-com-duas-compradoras-brasileiras-27112026). Não foi confirmado o mesmo código para a tentativa atual.
- Sem segundo envio, confirmação manual, sincronização comprovada de venda, criação de integradora, produção ou chamado. O Pix via OAuth do vendedor fictício segue pendente. Próximo passo é obter a resposta técnica da cobrança já criada em homologação ou identificar uma configuração de sandbox diferente antes de novo ensaio equivalente.

<a id="cp-287-consulta-da-cobranca-de-50-reais-do-samsung-28112026"></a>

## CP 287 — Consulta da cobrança de R$ 50,00 do Samsung (28/11/2026)

- Em 28/11/2026, 01h28, America/Sao_Paulo, R6. A consulta em sessão PostgreSQL somente leitura, pelo contêiner `aladdin/pdv-api-homologacao` (`88e33e0`), encontrou uma cobrança Pix Mercado Pago de R$ 50,00 na janela de 01h08min10s a 01h11min40s do [CP 286](#cp-286-reteste-pix-oauth-no-samsung-sem-qr-28112026). O código da falha segue pendente de leitura do evento dessa cobrança.
- Nenhum novo teste, alteração em homologação ou produção, ou chamado. Próximo passo é correlacionar o evento `falha_criacao` da cobrança encontrada com a consulta de leitura à Orders, se houver referência recuperável.

<a id="cp-288-mesmo-erro-orders-confirmado-no-pix-do-samsung-28112026"></a>

## CP 288 — Orders confirma o mesmo erro no Pix do Samsung (28/11/2026)

- Em 28/11/2026, 01h30, America/Sao_Paulo, R6. No banco de homologação, a cobrança de R$ 50,00 do [CP 287](#cp-287-consulta-da-cobranca-de-50-reais-do-samsung-28112026), referência `01a22059-1912-73f6-87e9-d67c402c8d6b`, foi registrada às 01h10min39s na conexão OAuth ativa do vendedor fictício esperado. O evento `falha_criacao`, tentativa 1, registrou HTTP 402, tipo `rejeitado`, código `failed`. A cobrança ficou em `erro_provedor`.
- A consulta externa `GET /v1/orders` com a referência exata e a conexão fictícia usada na cobrança devolveu HTTP 200 e uma única order de teste no valor de R$ 50,00. A order estava `failed/failed` e a transação Pix estava `failed/invalid_users_involved`. É o mesmo detalhe técnico das duas tentativas do [CP 248](#cp-248-pix-oauth-recusado-com-duas-compradoras-brasileiras-27112026). A resposta não identificou qual participante ou configuração provocou a rejeição.
- Evidências de leitura do PostgreSQL de homologação e da Orders API, vinculadas ao teste físico já registrado no [CP 286](#cp-286-reteste-pix-oauth-no-samsung-sem-qr-28112026). Sem reenvio, alterações operacionais ou chamado. Atualizados o roadmap e o [diagnóstico R6](n2-pix-mercadopago.md). A validação de QR, aprovação e sincronização do Pix OAuth no Android continua pendente de uma configuração de sandbox aceita pelo provedor.

<a id="cp-289-leitura-cruzada-das-orders-de-teste-28112026"></a>

## CP 289 — Credenciais do mesmo vendedor enxergam orders de teste diferentes (28/11/2026)

- Em 28/11/2026, 07h58, America/Sao_Paulo, R6. No contêiner `aladdin/pdv-api-homologacao`, consultas em leitura recuperaram a credencial OAuth da cobrança do [CP 288](#cp-288-mesmo-erro-orders-confirmado-no-pix-do-samsung-28112026) e a credencial direta conferida pelo SHA-256 de sandbox. `GET /users/me` retornou HTTP 200 para ambas com o mesmo vendedor brasileiro marcado `test_user`.
- Na consulta cruzada das duas orders existentes do [CP 262](#cp-262-referencias-do-pix-confirmadas-para-suporte-27112026), cada credencial retornou HTTP 200 para a própria order e HTTP 404 `order_not_found` para a order criada com a outra credencial. A order OAuth (`6176847304427710`) mostrou `failed/invalid_users_involved` e a direta (`4049688234714275`) mostrou `processed/accredited`. Nas duas, a resposta confirmou o vendedor e omitiu identificadores do comprador, patrocinador, plataforma e integrador. A separação de acesso foi observada. A regra interna que rejeitou o Pix OAuth permanece indeterminada.
- A referência da Orders aceita o campo `integration_data.sponsor.id`. A documentação de migração não o estabelece como requisito para o Pix online sem split. Sem nova cobrança, configuração, deploy ou chamado. Próximo passo é conferir o vínculo entre as aplicações no painel de teste para identificar uma configuração OAuth genuinamente diferente. [Criar order](https://www.mercadopago.com.br/developers/pt/reference/online-payments/checkout-api/create-order/post) · [Migração para Orders](https://www.mercadopago.com.br/developers/pt/docs/checkout-api-orders/resources/migrate-payments-to-orders)

<a id="cp-290-ensaio-oauth-com-outra-aplicacao-de-teste-28112026"></a>

## CP 290 — Próximo ensaio OAuth precisa isolar a conta titular da aplicação (28/11/2026)

- Em 28/11/2026, 08h00, America/Sao_Paulo, R6. A documentação do erro `2034` orienta conferir o ambiente de todos os usuários e o patrocinador, quando aplicável. O [CP 289](#cp-289-leitura-cruzada-das-orders-de-teste-28112026) confirmou o vendedor fictício nos dois contextos. O comprador fictício já foi aceito no controle direto do [CP 259](#cp-259-token-direto-aprovou-pix-com-a-mesma-compradora-ficticia-27112026). Como o retorno das orders omite os participantes adicionais, uma divergência no contexto da aplicação que emite o OAuth é a hipótese a isolar. A causa exata segue aberta. [Erro 2034](https://www.mercadopago.com.br/developers/pt/reference/online-payments/checkout-api-payments/create-payment/post)
- O guia do provedor para Adobe Commerce demonstra a criação de uma aplicação de teste dentro de uma sessão de usuário fictício. É um caminho para avaliar outra titularidade de aplicação, com vendedor e comprador fictícios distintos. O guia geral da Orders descreve o perfil Integrador para marketplace. Seu uso como pré-requisito de Pix OAuth sem split segue sem comprovação. [Aplicação em conta de teste](https://www.mercadopago.com.br/developers/pt/docs/adobe-commerce/create-application) · [Contas de teste na Orders](https://www.mercadopago.com.br/developers/pt/docs/checkout-api-orders/resources/test-accounts)
- A abertura do painel da aplicação de teste voltou a exigir validação de acesso e não havia sessão fictícia aberta. A criação de conta Marketplace já havia falhado no painel e no MCP. Não foi provisionada outra aplicação. O próximo passo é confirmar acesso a uma aplicação pertencente a uma conta fictícia separada, manter os participantes do controle sempre que disponível e verificar o novo vínculo em homologação antes de testar o checkout. Sem novo Pix, chamado, alteração de código ou configuração. A geração de QR, a aprovação e a sincronização via OAuth no Samsung seguem pendentes.

<a id="cp-291-conta-ficticia-alternativa-identificada-28112026"></a>

## CP 291 — Conta fictícia alternativa identificada no painel (28/11/2026)

- Em 28/11/2026, 08h06, America/Sao_Paulo, R6. Após a validação do usuário, o ambiente Teste voltou a abrir. A lista contém uma conta vendedora e duas compradoras brasileiras, com zero contas Marketplace. A conferência somente leitura em `aladdin/pdv-api-homologacao` distinguiu a compradora configurada da outra conta fictícia.
- O caminho do [CP 290](#cp-290-ensaio-oauth-com-outra-aplicacao-de-teste-28112026) pode manter o vendedor e a compradora de controle usando a outra conta fictícia como titular da aplicação, se o painel permitir. Próximo passo é conferir o acesso a `Integrações` nessa sessão separada. Sem criação de conta, aplicação ou cobrança, mudança de serviço ou chamado.

<a id="cp-292-aplicacao-oauth-alternativa-aguarda-aceite-28112026"></a>

## CP 292 — Aplicação OAuth alternativa preparada na conta fictícia (28/11/2026)

- Em 28/11/2026, 08h09, America/Sao_Paulo, R6. A conta fictícia alternativa do [CP 291](#cp-291-conta-ficticia-alternativa-identificada-28112026) autenticou em janela anônima. O painel `Integrações` dessa sessão mostrou `Crie sua primeira aplicação`. O formulário do provedor está preenchido com `Prisma PDV OAuth Sandbox Isolado`, Checkout Transparente, API de Orders.
- O formulário exige aceite explícito da Declaração de Privacidade e dos Termos e Condições. A criação aguarda esse aceite. A leitura do painel mostrou por engano credenciais das duas contas fictícias na saída interna da ferramenta. Os valores foram omitidos deste registro. Nenhuma aplicação ou cobrança criada, configuração alterada ou chamado aberto.
- Próximo passo é concluir a criação após o aceite, confirmar a titularidade fictícia, configurar PKCE e callback somente em homologação, preservar o vendedor e a compradora do controle e validar o novo vínculo antes do único ensaio no Samsung.

<a id="cp-293-aplicacao-oauth-isolada-criada-na-conta-ficticia-28112026"></a>

## CP 293 — Aplicação OAuth isolada criada na conta fictícia (28/11/2026)

- Em 28/11/2026, 08h13, America/Sao_Paulo, R6. Após aceite explícito do usuário, o formulário do [CP 292](#cp-292-aplicacao-oauth-alternativa-aguarda-aceite-28112026) foi enviado na sessão anônima da conta fictícia alternativa. O painel confirmou `Aplicação criada` e abriu `Prisma PDV OAuth Sandbox Isolado`, Checkout Transparente Orders, ID `8541221142666329`.
- Criação verificada externamente no painel. Ainda falta confirmar a disponibilidade do cliente OAuth e configurar o callback de homologação antes de alterar `pdv-api-homologacao`. Sem nova cobrança, alteração em produção ou chamado.

<a id="cp-294-callback-homologacao-aplicacao-oauth-isolada-28112026"></a>

## CP 294 — Callback de homologação salvo na aplicação OAuth isolada (28/11/2026)

- Em 28/11/2026, 08h15, America/Sao_Paulo, R6. Pelas configurações da aplicação fictícia do [CP 293](#cp-293-aplicacao-oauth-isolada-criada-na-conta-ficticia-28112026), foi selecionado PKCE e salvo o único callback `https://aladdin-pdv-api-homologacao.jicnzg.easypanel.host/pagamentos/mercadopago/oauth/retorno`. O painel aceitou o salvamento e, ao reabrir as configurações, exibiu somente o callback de homologação. As permissões padrão do formulário foram preservadas.
- A página inicial confirma a conta de teste e exibe as credenciais usuais do checkout. A existência de Client Secret acessível para a troca OAuth ainda está em verificação. Sem alteração em `pdv-api-homologacao`, novo Pix ou chamado.

<a id="cp-295-cliente-oauth-encontrado-em-credenciais-de-teste-28112026"></a>

## CP 295 — Cliente OAuth disponível em Credenciais de teste (28/11/2026)

- Em 28/11/2026, 08h20, America/Sao_Paulo, R6. A seção `Credenciais` do painel da aplicação isolada, acessada em janela anônima, exibiu `Credenciais de teste` com Client ID e Client Secret. O Client ID corresponde ao ID da aplicação criada no [CP 293](#cp-293-aplicacao-oauth-isolada-criada-na-conta-ficticia-28112026). O segredo ficou mascarado na conferência.
- A inspeção HTTPS confirmou acesso ao serviço `aladdin/pdv-api-homologacao`, banco `pdv_homologacao` e modo Orders de teste. Nenhuma variável foi alterada. Próximo passo é validar o par de credenciais no provedor e trocar somente o cliente OAuth de homologação antes da reconexão no Samsung.

<a id="cp-296-cliente-oauth-isolado-validado-e-salvo-28112026"></a>

## CP 296 — Novo cliente OAuth validado e salvo em homologação (28/11/2026)

- Em 28/11/2026, 08h26, America/Sao_Paulo, R6. O par OAuth da aplicação fictícia foi transferido em memória a um receptor local e validado no Mercado Pago com `grant_type=client_credentials` e `test_token=true`. O receptor alterou apenas Client ID e Client Secret do serviço `aladdin/pdv-api-homologacao` após conferir o banco, o callback, o PKCE e as contas fictícias.
- O receptor interpretou como erro a resposta vazia do EasyPanel ao salvar. A leitura independente de `inspectAppService` confirmou o novo Client ID no serviço. O deploy ainda não havia sido solicitado. A origem `codex/pdv-homologacao-real` continua no commit ativo `88e33e0`, com deploy automático desligado. Próximo passo é implantar essa configuração no serviço de homologação e confirmar o novo vínculo antes do ensaio no Samsung. Sem Pix, produção ou chamado.

<a id="cp-297-cliente-oauth-isolado-ativo-samsung-desconectado-28112026"></a>

## CP 297 — Cliente OAuth isolado ativo na API de homologação (28/11/2026)

- Em 28/11/2026, 08h29, America/Sao_Paulo, R6. O deploy somente de `aladdin/pdv-api-homologacao` respondeu HTTP 200. O EasyPanel registrou um novo contêiner saudável e o `/saude` público de homologação retornou HTTP 200. O código implantado permaneceu no commit `88e33e0`.
- O processo em execução confirmou o Client ID `8541221142666329`, PKCE e callback de homologação, banco `pdv_homologacao`, guardas de teste e a mesma compradora do controle. Uma consulta em PostgreSQL somente leitura confirmou que a conexão ativa da loja corresponde ao mesmo vendedor fictício e ainda contém a concessão da aplicação anterior. A nova concessão precisa ser obtida antes de criar qualquer cobrança.
- O ADB detectou apenas o emulador e a descoberta Wi-Fi não encontrou o Samsung SM-S938B. A reconexão do aparelho foi solicitada ao usuário. Próximo passo é abrir o APK interno, reconectar o vendedor fictício à nova aplicação, conferir a concessão e executar um único checkout com o novo cliente. Nenhum Pix, publicação em produção ou chamado nesta etapa.

<a id="cp-298-reconexao-oauth-aguarda-deteccao-do-samsung-28112026"></a>

## CP 298 — Reconexão OAuth aguarda detecção do Samsung (28/11/2026)

- Em 28/11/2026, às 08h35, America/Sao_Paulo, R6. O usuário autorizou a reconexão do vendedor fictício e um único teste Pix em homologação após a confirmação da nova concessão. A API de homologação do [CP 297](#cp-297-cliente-oauth-isolado-ativo-samsung-desconectado-28112026) respondeu HTTP 200 em `/saude`.
- O usuário informou que o Samsung estava conectado por USB e desbloqueado. As verificações seguintes no Windows e no ADB continuaram sem identificar o SM-S938B. Apenas o emulador apareceu no ADB, e a descoberta de depuração sem fio não encontrou o aparelho. A reconexão OAuth e o checkout ficaram pendentes. Nenhuma cobrança foi criada.
- Próximo passo é restabelecer o acesso ADB ao Samsung por USB ou pela depuração sem fio, abrir o APK de homologação 0.1.23 (24), confirmar a nova autorização do vendedor fictício e então executar o checkout único. O status do teste físico permanece aberto no roadmap.

<a id="cp-299-samsung-aguarda-conexao-direta-adb-28112026"></a>

## CP 299 — Samsung aguarda conexão direta ao ADB por Wi-Fi (28/11/2026)

- Em 28/11/2026, às 08h40, America/Sao_Paulo, R6. Após o [CP 298](#cp-298-reconexao-oauth-aguarda-deteccao-do-samsung-28112026), o usuário informou que ativou a transferência de arquivos e a depuração sem fio no Samsung. A verificação de dispositivos presentes no Windows não identificou o aparelho. O `adb devices -l` mostrou somente o emulador e a descoberta `adb mdns services` continuou vazia nos retestes.
- Foi solicitado o endereço e a porta de conexão da tela principal de Depuração sem fio para tentar o acesso direto ao Samsung. A concessão OAuth da nova aplicação e o teste único no APK 0.1.23 (24) continuam pendentes. Nenhuma cobrança de teste foi iniciada.

<a id="cp-300-samsung-ainda-indisponivel-para-testes-28112026"></a>

## CP 300 — Samsung ainda indisponível para testes (28/11/2026)

- Em 28/11/2026, às 08h42, America/Sao_Paulo, R6. Em nova verificação após o [CP 299](#cp-299-samsung-aguarda-conexao-direta-adb-28112026), `adb devices -l` mostrou apenas o `emulator-5564` conectado, `adb mdns services` retornou uma lista vazia e a consulta de dispositivos presentes no Windows não encontrou interface Samsung Android, ADB ou MTP correspondente.
- A verificação local de conectividade foi concluída. A reconexão OAuth e o teste Pix no Samsung continuam pendentes. Próximo passo é usar o endereço IP e a porta de conexão exibidos na tela principal de Depuração sem fio para tentar conectar o aparelho diretamente. O resultado foi registrado também no roadmap de R6.

<a id="cp-301-samsung-conectado-ao-adb-por-wifi-28112026"></a>

## CP 301 — Samsung conectado ao ADB por Wi-Fi (28/11/2026)

- Em 28/11/2026, às 08h45, America/Sao_Paulo, R6. Após o [CP 300](#cp-300-samsung-ainda-indisponivel-para-testes-28112026), o ADB recebeu o anúncio de depuração sem fio. O primeiro endereço não respondeu. A conexão direta ao novo endereço anunciado pelo mesmo dispositivo funcionou e `getprop` confirmou o Samsung SM-S938B físico.
- O Android confirmou o pacote `br.com.pdv.mobile.homologacao` na versão 0.1.23 (24). A conexão do aparelho foi validada. A reconexão OAuth e o checkout único continuam pendentes. O próximo passo é abrir o APK e confirmar a nova concessão do vendedor fictício antes do Pix.

<a id="cp-302-samsung-inicia-oauth-com-o-novo-cliente-28112026"></a>

## CP 302 — Samsung inicia OAuth com o novo cliente de homologação (28/11/2026)

- Em 28/11/2026, às 08h50, America/Sao_Paulo, R6. O APK de homologação 0.1.23 (24) do [CP 301](#cp-301-samsung-conectado-ao-adb-por-wifi-28112026) teve o SHA-256 conferido com `builds/pdv-homologacao-0.1.23-pix-oauth-hermes.apk`. O APK abriu na loja fictícia `Loja teste OAuth Android` e acionou `Reconectar com Mercado Pago`.
- O navegador do Samsung recebeu a autorização com o Client ID público `8541221142666329`, callback de homologação e PKCE S256. A leitura independente da configuração do EasyPanel confirmou o novo cliente em `pdv-api-homologacao` com o código `88e33e0`. O navegador ainda não exibiu a conclusão da autorização.
- O início do OAuth está comprovado no Android físico. A concessão do vendedor e o teste Pix continuam pendentes. Próximo passo é concluir e confirmar o retorno OAuth com o vendedor fictício antes de iniciar a única cobrança.

<a id="cp-303-consentimento-oauth-no-samsung-28112026"></a>

## CP 303 — Mercado Pago exibe o consentimento da nova aplicação no Samsung (28/11/2026)

- Em 28/11/2026, às 08h53, America/Sao_Paulo, R6. Após o [CP 302](#cp-302-samsung-inicia-oauth-com-o-novo-cliente-28112026), o navegador do Samsung carregou a seleção de país. A escolha de Brasil levou ao domínio oficial brasileiro e à tela de consentimento de `Prisma PDV OAuth Sandbox Isolado`. Evidência física em `builds/pdv-r6-auth-consent.png`.
- A página mostra as permissões solicitadas e o botão `Autorizar`, sem identificar a conta ativa. A inspeção somente leitura do EasyPanel confirmou as guardas de teste, com vendedor e compradora fictícios configurados. Aguardada a confirmação da conta do navegador antes de autorizar. Nenhuma concessão foi confirmada e nenhuma cobrança foi criada.

<a id="cp-304-novo-vinculo-oauth-confirmado-no-samsung-28112026"></a>

## CP 304 — Novo vínculo OAuth do vendedor fictício confirmado no Samsung (28/11/2026)

- Em 28/11/2026, às 08h54, America/Sao_Paulo, R6. O usuário confirmou que a sessão do navegador era a conta vendedora fictícia usada nos testes. Ao retomar o Samsung, o callback HTTPS de homologação exibia `Mercado Pago conectado. Volte ao app.`. O APK 0.1.23 (24) voltou a mostrar `Conectado` em `Maquininhas e pagamentos`. Evidência em `builds/pdv-r6-oauth-callback-conectado.png`.
- O consentimento do [CP 303](#cp-303-consentimento-oauth-no-samsung-28112026) identificou a nova aplicação. No código implantado `88e33e0`, o retorno de sucesso exige confirmar o vendedor de teste no provedor e salvar a concessão antes de exibir a mensagem. A combinação dessas evidências valida externamente a nova autorização no Android físico, antes da cobrança. Próximo passo é acionar uma única vez o Pix automático para o item fictício de R$ 50,00 na mesma loja.

<a id="cp-305-pix-oauth-confirmado-no-samsung-28112026"></a>

## CP 305 — Pix OAuth de R$ 50,00 confirmado no Samsung (28/11/2026)

- Em 28/11/2026, às 08h55min52s, America/Sao_Paulo, R6. Após o novo vínculo do [CP 304](#cp-304-novo-vinculo-oauth-confirmado-no-samsung-28112026), foi acionado uma única vez `Pix automático` no APK 0.1.23 (24), na loja descartável `Loja teste OAuth Android`, com uma unidade de `Homologação Pix R6`. A tela passou de `Gerando cobrança em Mercado Pago…` a `Pix confirmado!`, `R$ 50,00`, `Recebido via Mercado Pago`. Evidência física em `builds/pdv-r6-pix-oauth-confirmado.png`.
- O QR não foi capturado na janela entre as duas leituras de tela. O primeiro toque em `Concluir venda` exibiu `Aguarde a troca de conta antes de alterar o checkout.`. O checkout continuou com o pagamento confirmado. A venda e a sincronização ainda precisam ser verificadas. Próximo passo é retomar a conclusão do mesmo checkout, sem emitir outra cobrança.

<a id="cp-306-venda-do-pix-oauth-sincronizada-no-samsung-28112026"></a>

## CP 306 — Venda do Pix OAuth sincronizada no Samsung (28/11/2026)

- Em 28/11/2026, às 09h00, America/Sao_Paulo, R6. A segunda tentativa de `Concluir venda` gravou o mesmo checkout já pago do [CP 305](#cp-305-pix-oauth-confirmado-no-samsung-28112026). O APK 0.1.23 (24) mostrou `Venda concluída`, `Pago`, `Pix · Mercado Pago` e um recibo com uma unidade de `Homologação Pix R6` por R$ 50,00. Foi feito um único acionamento de `Pix automático` em homologação.
- Em `Caixa > Sincronização`, o Samsung mostrou `Dados confirmados no servidor`, `1 produto · 1 venda`, zero aguardando confirmação e zero preservados para revisão. O app exibiu a última sincronização concluída às 09h01min17s no relógio do Android. Evidências físicas em `builds/pdv-r6-venda-oauth-concluida.png` e `builds/pdv-r6-pix-oauth-sincronizado.png`. O novo vínculo foi confirmado antes da cobrança no [CP 304](#cp-304-novo-vinculo-oauth-confirmado-no-samsung-28112026).
- Concessão OAuth, confirmação automática e venda sincronizada validadas em Android físico contra a API de homologação `88e33e0`. O QR ficou fora das capturas e não houve leitura independente do evento de criação da order. A autorização do usuário se refere à execução do ensaio. Próximo passo é conferir se o evento da cobrança existente registrou o QR, sem emitir outra cobrança. A validação visual do QR permanece aberta no roadmap.

<a id="cp-307-qr-pix-oauth-confirmado-no-servidor-28112026"></a>

## CP 307 — QR do Pix OAuth confirmado no servidor de homologação (28/11/2026)

- Em 28/11/2026, às 09h05, America/Sao_Paulo, R6. Consulta PostgreSQL em transação somente leitura (`transaction_read_only=on`), pelo serviço `aladdin/pdv-api-homologacao` (`88e33e0`), encontrou uma única cobrança Pix Mercado Pago de R$ 50,00 na janela do [CP 306](#cp-306-venda-do-pix-oauth-sincronizada-no-samsung-28112026), na `Loja teste OAuth Android`. Identificador `01a22204-2dd5-7520-9efe-1866e870d1d3`, criada às 08h57min08s conforme o banco.
- O evento `pedido_criado` registrou `comQr=true`, `action_required` e `waiting_transfer`. A coluna `qr_code` continha um valor, verificado pela presença do texto. O conteúdo do QR não foi retornado pela consulta. A mesma cobrança constava como paga em R$ 50,00, vinculada à venda e com uma tentativa de criação. Nenhuma nova cobrança foi emitida.
- Validação externa no servidor concluída para a geração do QR. A exibição do QR no Samsung ficou sem evidência visual no ensaio. Próximo passo é registrar essa evidência física em uma futura rodada autorizada.

<a id="cp-308-r7-rtdn-e-catalogo-google-play-28112026"></a>

## CP 308 — RTDN da Google Play e validação do produto Pro (28/11/2026)

- Em 28/11/2026, às 10h22, America/Sao_Paulo, R7. Retomada da integração registrada no [CP 190](#cp-190-integracoes-na-versao-0123-de-teste-27112026). O webhook agora processa o formato atual de notificação da Play, que omite `subscriptionId`. A API compara o produto retornado pela Play com o SKU Pro configurado antes de reconhecer a compra ou alterar a licença. A regra vale para confirmação, restauração e RTDN. [Referência de RTDN da Google Play](https://developer.android.com/google/play/billing/rtdn-reference#sub).
- Alterados `apps/api/src/pagamentos/googlePlayBilling.ts`, `apps/api/src/servicos/assinaturaPlay.ts` e `apps/api/test/assinaturaGooglePlay.test.ts`, sobre `88e33e0`, sem commit neste avanço. Tipagem da API e 53 testes locais em quatro suítes passaram. A renovação via webhook sem `subscriptionId` e a recusa de um produto fora do catálogo foram validadas com provedor simulado.
- Validação externa de entrega do RTDN, compra no Android e aceite seguem pendentes. O próximo passo é conferir no Play Console a faixa Alpha e os pré-requisitos de homologação da assinatura com conta de teste de licença.

<a id="cp-309-r7-minimo-testadores-e-catalogo-vazio-28112026"></a>

## CP 309 — Play Console confirma mínimo de testadores e catálogo de assinaturas vazio (28/11/2026)

- Em 28/11/2026, às 10h26, America/Sao_Paulo, R7. O painel do Prisma PDV marcou como concluídos a publicação do teste fechado e o mínimo de 12 adesões. O requisito dos 14 dias contínuos segue aberto e o botão `Solicitar a produção` estava desabilitado. Esta conferência atualiza a última contagem do [CP 265O](#cp-265o-fila-reconciliada-28112026). O painel não confirmou o total exato nem a data de conclusão. [Painel do Prisma PDV](https://play.google.com/console/u/0/developers/6759171071905571011/app/4973135436296096319/app-dashboard).
- Em `Monetizar com o Google Play > Produtos > Assinaturas`, o catálogo mostrou a tela inicial `Criar uma assinatura`, sem produto cadastrado. Em `Configuração de monetização`, as notificações RTDN estavam desmarcadas e o envio de teste estava desabilitado. São evidências externas em leitura. A consulta HTTPS à configuração da API pelo terminal não resolveu o host, e o ADB não iniciou o daemon nesta sessão. Não houve compra, mudança de configuração, implantação ou teste físico.
- O guia do teste fechado registra a sequência de homologação. Próximo passo é cadastrar `prisma_pro_mensal` em rascunho, configurar a validação pela Android Publisher API e preparar o Pub/Sub para homologação. O SKU tem ID permanente na Play. A ativação do plano base e a compra em conta de teste de licença seguem pendentes, assim como o aceite do usuário. [Guia da Play para assinaturas](https://support.google.com/googleplay/android-developer/answer/140504).

<a id="cp-310-r7-assinatura-pro-cadastrada-28112026"></a>

## CP 310 — Produto Prisma PDV Pro cadastrado na Play (28/11/2026)

- Em 28/11/2026, às 10h29, America/Sao_Paulo, R7. A partir do catálogo vazio do [CP 309](#cp-309-r7-minimo-testadores-e-catalogo-vazio-28112026), foi criado o produto `prisma_pro_mensal` para `br.com.pdv.mobile` com o nome `Prisma PDV Pro`. A página de detalhes exibiu o nome e o ID e solicitou adicionar e ativar um plano básico para disponibilizar a compra. [Produto no Play Console](https://play.google.com/console/u/0/developers/6759171071905571011/app/4973135436296096319/subscriptions/s/prisma_pro_mensal).
- Cadastro confirmado externamente. O formulário do plano básico foi inspecionado e exige ID permanente, tipo e preço regional. Nenhum plano básico foi salvo ou ativado, nenhuma compra foi feita e a correção local do CP 308 ainda aguarda implantação em homologação. Não houve mudança na distribuição do Alpha.
- Próximo passo é preparar o plano mensal de R$ 49,90 e a oferta de sete dias grátis, além de configurar a conta de serviço e o Pub/Sub para concluir o ensaio com testador de licença. Ativação comercial, ciclo em Android físico, 14 dias do Alpha e aceite seguem abertos.

<a id="cp-311-r7-preco-brasil-pendente-no-console-28112026"></a>

## CP 311 — Play Console não aplicou o preço mensal de R$ 49,90 (28/11/2026)

- Em 28/11/2026, às 10h31, America/Sao_Paulo, R7. No produto do [CP 310](#cp-310-r7-assinatura-pro-cadastrada-28112026), o formulário recebeu ID `mensal`, renovação a cada mês e Brasil como única região do ensaio, por ser o mercado cujo preço em reais está definido. Os campos ficaram em edição.
- O editor individual exibiu o erro `6B8A8AA6` ao aplicar R$ 49,90. O editor regional aceitou o valor de entrada e mostrou BRL 49,99 na prévia. Uma nova edição individual conservou 49,99 na tabela. Nenhum plano, preço ou oferta foi salvo ou ativado. O SKU continua cadastrado sem plano base. A evidência é do Play Console, sem compra ou validação externa da API.
- Próximo passo é resolver o preço antes de salvar o plano e a oferta. A Android Publisher API documenta preço regional explícito, com ativação em operação separada. É um caminho para tentar gravar R$ 49,90 após configurar acesso ao catálogo. O uso de R$ 49,99 depende de decisão comercial do usuário. A configuração da conta de serviço e do Pub/Sub e o teste com licença também continuam pendentes. [Produto no Play Console](https://play.google.com/console/u/0/developers/6759171071905571011/app/4973135436296096319/subscriptions/s/prisma_pro_mensal) · [Planos base na Android Publisher API](https://developers.google.com/android-publisher/api-ref/rest/v3/monetization.subscriptions#RegionalBasePlanConfig).

<a id="cp-312-r7-distribuicao-gratuita-28112026"></a>

## CP 312 — R7 segue com distribuição gratuita (28/11/2026)

- Em 28/11/2026, às 11h28, America/Sao_Paulo, R7. Direção do usuário: seguir a linha 100% gratuita. O escopo passa a ser download e uso do PDV gratuitos, com acesso sem cartão, mensalidade ou período de teste comercial. O próximo passo de preço e assinatura do [CP 311](#cp-311-r7-preco-brasil-pendente-no-console-28112026) fica fora desta entrega, assim como a conta de serviço, Android Publisher API e Pub/Sub dedicados à assinatura.
- Validação externa nesta rodada: `GET /assinatura/configuracao` de produção e homologação exibiu `modoGratuito: true` e `canal: disabled` via HTTPS. No Play Console, `Preço do app` mostrou distribuição gratuita. A edição de preço pendente foi descartada e a página do SKU `prisma_pro_mensal` confirmou que ainda exige um plano básico para disponibilizar a assinatura. [Preço do app](https://play.google.com/console/u/0/developers/6759171071905571011/app/4973135436296096319/paid-app) · [Produto no Console](https://play.google.com/console/u/0/developers/6759171071905571011/app/4973135436296096319/subscriptions/s/prisma_pro_mensal).
- O Console exibiu a versão `0.1.23 (24)` com SDK de destino 36 disponível aos testadores selecionados. Em Downloads do pacote, `APK universal e assinado` confirmou que a Play gerou um APK com a chave de assinatura do app. O painel mantém o mínimo de 12 adesões cumprido e `Solicitar a produção` desabilitado enquanto o requisito de 14 dias contínuos estiver aberto. [Versão na Play](https://play.google.com/console/u/0/developers/6759171071905571011/app/4973135436296096319/tracks/4699275632427036422/releases/2/details) · [Assinatura do APK universal](https://support.google.com/googleplay/android-developer/answer/9844279).
- Validação local: 18 testes da API em três suítes e 17 do mobile em quatro suítes passaram no checkout baseado em `88e33e0`, com cobertura de cadastro e acesso sem cobrança, ausência de fatura/renovação, tela de acesso e licença no retorno ao app. Atualizados `docs/roadmap-app-completo.md`, `docs/play-console-teste-fechado.md` e `docs/deploy-easypanel.md`. Sem novo build, commit, deploy, compra, teste físico ou aceite de release neste avanço.
- Próximo passo é conferir a ficha e as declarações da versão gratuita, reunir o feedback real do Alpha e solicitar acesso à produção quando a Play confirmar 12 adesões contínuas por 14 dias. [Requisitos do Google Play](https://support.google.com/googleplay/android-developer/answer/14151465).

<a id="cp-313-r7-reversao-local-da-assinatura-28112026"></a>

## CP 313 — Revertidas as alterações locais da assinatura paga (28/11/2026)

- Em 28/11/2026, às 11h59, America/Sao_Paulo, R7. O usuário esclareceu que a assinatura paga foi um engano e pediu desfazer. Foi revertido apenas o patch local do [CP 308](#cp-308-r7-rtdn-e-catalogo-google-play-28112026) em `apps/api/src/pagamentos/googlePlayBilling.ts`, `apps/api/src/servicos/assinaturaPlay.ts` e `apps/api/test/assinaturaGooglePlay.test.ts`. Os três arquivos voltaram ao conteúdo Git de `88e33e0`, sem diff. Preservadas as alterações de R6 e a evidência de gratuidade do [CP 312](#cp-312-r7-distribuicao-gratuita-28112026).
- Validação local: tipagem da API e 35 testes em quatro suítes passaram, incluindo configuração, acesso liberado e inicialização sem cobrança. Sem novo build, commit, implantação ou teste físico.
- Próximo passo é retirar o cadastro inativo no Console. Em paralelo, o usuário autorizou aproveitar um projeto Google Cloud do PDV ou criar um dedicado se não houver. A autorização do Cloud não reabre a assinatura paga.

<a id="cp-314-r7-acao-no-console-e-limite-google-cloud-28112026"></a>

## CP 314 — Exclusão do SKU aguarda confirmação e Cloud atingiu a cota (28/11/2026)

- Em 28/11/2026, às 12h01, America/Sao_Paulo, após o [CP 313](#cp-313-r7-reversao-local-da-assinatura-28112026), o Play Console mostrou `Excluir` no cadastro inativo `prisma_pro_mensal`. A confirmação específica da exclusão definitiva foi solicitada antes de executar a ação. Nenhum plano base ou oferta foi registrado. [Produto no Play Console](https://play.google.com/console/u/0/developers/6759171071905571011/app/4973135436296096319/subscriptions/s/prisma_pro_mensal).
- No Google Cloud, não apareceu projeto do Prisma PDV entre os recursos visíveis na conta consultada, nem havia projeto pendente de exclusão. A criação encaminhou para `Aumentar limite do projeto`, informando que a cota foi atingida. Nenhum projeto criado, faturamento vinculado, pedido de cota enviado ou recurso de outro produto alterado. [Gerenciador de recursos](https://console.cloud.google.com/cloud-resource-manager).
- Próximo passo na Play é concluir a exclusão após confirmação. No Cloud, a criação depende de cota disponível. A distribuição gratuita da R7 segue pelo teste fechado existente enquanto a Play verifica os 14 dias contínuos.

<a id="cp-315-r7-decisao-anterior-restaurada-28112026"></a>

## CP 315 — Restaurada a decisão de assinatura pela Google Play (28/11/2026)

- Em 28/11/2026, às 12h12, America/Sao_Paulo, R7. O usuário esclareceu que a restrição de gratuidade se refere ao Google Cloud. Foi restaurada a decisão do [CP 102](#cp-20261110-102-assinatura-por-play-billing-decidida) de concluir assinatura e distribuição com Play Billing. As instruções de distribuição exclusivamente gratuita introduzidas no [CP 312](#cp-312-r7-distribuicao-gratuita-28112026) foram removidas do roadmap e dos guias ativos. Os registros anteriores a 28/11 e as evidências de R6 foram preservados.
- `docs/roadmap-app-completo.md`, `docs/play-console-teste-fechado.md` e `docs/deploy-easypanel.md` foram reconciliados com `88e33e0` e as evidências de Alpha publicadas em 27/11. Os três arquivos da integração alterados no CP 308 continuam iguais ao commit anterior ao dia 28, conforme o [CP 313](#cp-313-r7-reversao-local-da-assinatura-28112026). Em validação local, 34 testes da API passaram em três suítes e `git diff --check` passou.
- O SKU `prisma_pro_mensal` continua inativo na Play. A exclusão definitiva mencionada no [CP 314](#cp-314-r7-acao-no-console-e-limite-google-cloud-28112026) fica sem execução porque removeria o ID previsto na integração retomada. Nenhuma ativação, mudança remota, novo projeto Cloud, vínculo de faturamento, build ou teste físico nesta rodada. Próximo passo é retomar a homologação do Play Billing, conforme o [CP 190](#cp-190-integracoes-na-versao-0123-de-teste-27112026), com a cobrança da operação atual desativada até validar o fluxo.

<a id="cp-316-r7-encerramento-projeto-cloud-antigo-28112026"></a>

## CP 316 — Projeto Cloud antigo encerrado para liberar cota (28/11/2026)

- Em 28/11/2026, às 12h16, America/Sao_Paulo, R7. Após o bloqueio de cota do [CP 314](#cp-314-r7-acao-no-console-e-limite-google-cloud-28112026), o usuário confirmou o encerramento do `My Project` (`lucky-sphinx-253400`). O inventário mostrou sete itens, limitados ao projeto, aos buckets e sinks padrão de logs e às APIs Gmail e Telemetry. A página de credenciais não mostrou chaves de API, clientes OAuth ou contas de serviço. O painel de APIs não mostrou tráfego recente.
- O Google Cloud confirmou o encerramento e programou a exclusão para depois de 28/12/2026. Até a exclusão definitiva, o projeto continua contando na cota. Validação externa no Console. Nenhum projeto novo ou faturamento foi criado. [Exclusão e recuperação de projetos](https://docs.cloud.google.com/resource-manager/docs/delete-restore-projects).
- Próximo passo é adiantar a homologação local do Play Billing. A criação de projeto exclusivo do PDV depende da cota liberada ou de aumento aprovado.

<a id="cp-317-r7-apk-isolado-play-billing-28112026"></a>

## CP 317 — APK local do Play Billing ligado à homologação (28/11/2026)

- Em 28/11/2026, às 12h27, America/Sao_Paulo, R7. `scripts/build-android.ps1 -Perfil homologacao -PlayBilling` passou a gerar APK interno com o pacote `br.com.pdv.mobile` e API de homologação. O Expo exige a origem HTTPS do perfil de homologação e o script rejeita a combinação com AAB, demo ou produção. Alterados `apps/mobile/app.config.js`, `apps/mobile/test/ambienteBuild.test.ts`, `scripts/build-android.ps1` e `docs/play-console-teste-fechado.md`, sobre `88e33e0`, sem commit.
- Validação local: tipagem mobile, 14 testes em três suítes, configuração Expo, análise do script e três combinações de parâmetros inválidas passaram. Gradle e verificação estática do bundle passaram para `builds/pdv-homologacao-0.1.23-play-billing-emulador.apk`, versão `0.1.23 (24)`, x86_64, target SDK 36. O manifesto contém `com.android.vending.BILLING`, o DEX contém `PdvPlayBillingModule` e a assinatura de teste e o SHA-256 foram conferidos. SHA-256 `2749dc5de43f23f5106d447462a243b406bd4ad282b315a6de58be7fadccad58`.
- Validação externa em leitura: a API de homologação respondeu `canal: disabled` e `modoGratuito: true`, com o pacote e SKU esperados. O emulador local existente usa imagem Google APIs sem Play Store e o ADB ainda o mostrou offline nesta rodada. Sem compra, instalação física, publicação ou alteração de ambiente. Próximo passo é testar com Google Play e conta de licença, depois de configurar catálogo, acesso da API e notificações. A cota Cloud segue pendente no [CP 316](#cp-316-r7-encerramento-projeto-cloud-antigo-28112026).

<a id="cp-318-r7-google-cloud-prisma-app-reaproveitado-28112026"></a>

## CP 318 — Projeto ocioso reaproveitado como Prisma App (28/11/2026)

- Em 28/11/2026, às 12h45, America/Sao_Paulo, R7. A pedido do usuário, o projeto Cloud `alien-lattice-253400` foi selecionado para reaproveitamento. O inventário mostrou seis itens, apenas o projeto, os buckets e sinks padrão de logs e a API Gmail. O painel não indicou tráfego recente e a página de credenciais não mostrou chaves de API, clientes OAuth nem contas de serviço. O painel de faturamento confirmou ausência de conta vinculada.
- O Console confirmou a mudança do nome de exibição de `My Project` para `Prisma App`. O ID técnico continua `alien-lattice-253400`. A cota de criação citada no [CP 316](#cp-316-r7-encerramento-projeto-cloud-antigo-28112026) deixa de bloquear a seleção de projeto para a R7. Nenhum faturamento, papel ou credencial foi adicionado nessa etapa. [Configurações do Prisma App](https://console.cloud.google.com/iam-admin/settings?project=alien-lattice-253400).
- Próximo passo é habilitar a Google Play Developer API no projeto e verificar o que pode ser configurado para a homologação sem vincular faturamento.

<a id="cp-319-r7-api-play-e-topico-pubsub-prisma-app-28112026"></a>

## CP 319 — API da Play habilitada e tópico RTDN criado no Prisma App (28/11/2026)

- Em 28/11/2026, às 12h46, America/Sao_Paulo, R7. No projeto `Prisma App` (`alien-lattice-253400`) do [CP 318](#cp-318-r7-google-cloud-prisma-app-reaproveitado-28112026), o Console mostrou `androidpublisher.googleapis.com` como ativada. [API no Google Cloud](https://console.cloud.google.com/apis/api/androidpublisher.googleapis.com/metrics?project=alien-lattice-253400).
- O Console habilitou o Pub/Sub ao abrir a área de tópicos. Foi criado `projects/alien-lattice-253400/topics/pdv-play-rtdn` sem assinatura padrão ou retenção no tópico. Após as mudanças, a página de faturamento confirmou que o projeto segue sem conta vinculada. A evidência externa comprova a criação do tópico. Publicação, entrega de mensagens e custo de operação ainda não foram medidos. [Tópico RTDN](https://console.cloud.google.com/cloudpubsub/topic/detail/pdv-play-rtdn?project=alien-lattice-253400) · [Faturamento do projeto](https://console.cloud.google.com/billing?project=alien-lattice-253400).
- Próximo passo é preparar uma conta de serviço para a API e conferir as permissões restritas ao Prisma PDV na Play. Para RTDN, ainda faltam a permissão de publicação do Google Play, a assinatura HTTPS de homologação e o envio de teste. Nenhuma compra, implantação ou concessão de acesso foi realizada.

<a id="cp-320-r7-conta-servico-prisma-app-28112026"></a>

## CP 320 — Conta de serviço criada para homologação da Play (28/11/2026)

- Em 28/11/2026, às 12h49, America/Sao_Paulo, R7. Foi criada no `Prisma App` a conta `pdv-play-homologacao`, sem papéis IAM atribuídos na criação. A lista do Google Cloud mostrou a conta ativada e sem chave. [Contas de serviço do Prisma App](https://console.cloud.google.com/iam-admin/serviceaccounts?project=alien-lattice-253400).
- O formulário da Play confirmou que `Ver dados financeiros` e `Gerenciar pedidos e assinaturas` podem ser concedidas apenas ao `Prisma PDV` (`br.com.pdv.mobile`). Essas permissões também permitem consultar relatórios, reembolsar pedidos e cancelar assinaturas desse app. Na configuração do tópico do [CP 319](#cp-319-r7-api-play-e-topico-pubsub-prisma-app-28112026), foi confirmada a opção de conceder acesso diretamente no tópico. A autorização específica para os dois acessos e a chave de homologação foi solicitada. Nenhum convite, papel, chave ou configuração no EasyPanel foi aplicado nesta etapa.
- Próximo passo, após autorização, é vincular a conta ao app e a identidade oficial da Play ao tópico, configurar os segredos no `pdv-api-homologacao` e testar entrega e validação. O plano base, a compra e a restauração seguem pendentes.

<a id="cp-321-r7-acessos-play-pubsub-homologacao-28112026"></a>

## CP 321 — Acessos de homologação concedidos na Play e no tópico (28/11/2026)

- Em 28/11/2026, às 12h58, America/Sao_Paulo, R7. Com autorização do usuário, o Play Console confirmou `pdv-play-homologacao` como ativa. Os papéis `Ver dados financeiros` e `Gerenciar pedidos e assinaturas` foram concedidos apenas ao app `Prisma PDV` (`br.com.pdv.mobile`). No Cloud, a leitura da política IAM confirmou `roles/pubsub.publisher` para a identidade oficial do Google Play apenas no tópico `pdv-play-rtdn`. [Play Console](https://play.google.com/console/u/0/developers/6759171071905571011/users-and-permissions) · [Tópico](https://console.cloud.google.com/cloudpubsub/topic/detail/pdv-play-rtdn?project=alien-lattice-253400).
- O CLI confirmou `billingEnabled=False` no `Prisma App` antes da alteração. Nenhuma chave foi criada neste lote. Próximo passo é gerar a chave em memória e persistir apenas no `pdv-api-homologacao`, configurar a entrega Pub/Sub e validar o fluxo em homologação.

<a id="cp-322-r7-credencial-play-salva-homologacao-28112026"></a>

## CP 322 — Credencial da Play gravada somente no EasyPanel de homologação (28/11/2026)

- Em 28/11/2026, às 13h01, America/Sao_Paulo, R7. Após as permissões do [CP 321](#cp-321-r7-acessos-play-pubsub-homologacao-28112026), a chave de `pdv-play-homologacao` foi gerada pela API IAM e transferida em memória por HTTPS para `aladdin/pdv-api-homologacao`. Foram acrescentados `PDV_PLAY_SERVICE_ACCOUNT_JSON` e `PDV_PLAY_WEBHOOK_TOKEN`. A leitura de retorno confirmou ambos no serviço, sem imprimir valores ou criar arquivo. A configuração comercial existente estava em `BILLING_PROVIDER=disabled`.
- O painel aceitou a atualização em HTTP 200. No momento da verificação o serviço ainda mostrava `88e33e0` e a branch `codex/pdv-homologacao-real`. Nenhuma publicação, teste de compra, alteração de produção ou alteração de faturamento. Próximo passo é aplicar a configuração no serviço e testar a autenticação da API da Play e a entrega Pub/Sub.

<a id="cp-323-r7-push-ativo-webhook-homologacao-28112026"></a>

## CP 323 — Assinatura push ativa e webhook validado por HTTPS (28/11/2026)

- Em 28/11/2026, às 13h04, America/Sao_Paulo, R7. O EasyPanel aceitou a implantação da revisão `88e33e0` no mesmo `pdv-api-homologacao`. A API respondeu saúde HTTP 200. No webhook `/webhooks/pdv-google-play`, uma notificação fictícia sem autenticação retornou 401 e o mesmo evento autenticado retornou HTTP 200, `processado: true`, `motivo: teste`.
- O Google Cloud confirmou a assinatura push `pdv-play-rtdn-homologacao` como `ACTIVE` no tópico `pdv-play-rtdn`, configurada para a rota HTTPS de homologação com token dedicado. `billingEnabled=False` foi conferido antes da criação. A chave da conta de serviço não foi transferida ao Pub/Sub. [Assinatura do Pub/Sub](https://console.cloud.google.com/cloudpubsub/subscription/detail/pdv-play-rtdn-homologacao?project=alien-lattice-253400).
- A credencial de [CP 322](#cp-322-r7-credencial-play-salva-homologacao-28112026) obteve token OAuth HTTP 200 e consultou `prisma_pro_mensal` HTTP 200, com zero planos base. A consulta de compra com token sintético inexistente retornou HTTP 401. Esse resultado não valida o acesso a uma compra real nem indica sozinho a causa da recusa. Próximo passo é enviar a notificação de teste pelo Play Console e comprovar o ACK da assinatura push. O ensaio de compra e restauração segue pendente.

<a id="cp-324-r7-play-pubsub-webhook-ack-28112026"></a>

## CP 324 — Notificação de teste da Play entregue à homologação (28/11/2026)

- Em 28/11/2026, às 13h08, America/Sao_Paulo, R7. O Play Console confirmou `Notificação de teste enviada` para o tópico `pdv-play-rtdn`. O Cloud Monitoring mostrou um `ack_200` da assinatura `pdv-play-rtdn-homologacao` no intervalo terminado às 13h07, anterior à publicação sintética direta no tópico, registrada às 13h07min23s. Isso valida a entrega de teste da Play até o webhook do [CP 323](#cp-323-r7-push-ativo-webhook-homologacao-28112026). [Métrica de resposta do endpoint push](https://docs.cloud.google.com/pubsub/docs/push-troubleshooting).
- A configuração temporária de teste no Play Console foi descartada após o envio. O projeto `Prisma App` seguiu com `billingEnabled=False`. Nenhuma alteração no catálogo, compra, teste em Android ou publicação de app.
- Em nova checagem com a mesma credencial, tanto o token de compra sintético quanto a consulta somente leitura de compras anuladas retornaram HTTP 401 `permissionDenied`. A leitura de catálogo havia funcionado. O acesso em nível de conta não foi ampliado. Próximos passos são confirmar a permissão para Purchases no escopo aprovado, preparar o plano base e validar o ciclo com testador de licença.

<a id="cp-325-r7-formato-renovacao-rtdn-validado-localmente-28112026"></a>

## CP 325 — Formato atual da renovação RTDN validado localmente (28/11/2026)

- Em 28/11/2026, às 13h10, America/Sao_Paulo, R7. Após confirmar a entrega do evento de teste no [CP 324](#cp-324-r7-play-pubsub-webhook-ack-28112026), foi enviada em homologação uma notificação fictícia de renovação no formato documentado, com token inexistente e sem `subscriptionId`. A revisão implantada retornou HTTP 200 com `payload_invalido`. Nenhuma assinatura ou compra foi alterada. [Formato atual de SubscriptionNotification](https://developer.android.com/google/play/billing/rtdn-reference#sub).
- Corrigido localmente o decodificador em `apps/api/src/pagamentos/googlePlayBilling.ts` para aceitar o formato atual e preservar a leitura do campo legado quando presente. `apps/api/test/assinaturaGooglePlay.test.ts` verificou a renovação de uma assinatura simulada com o novo formato. Tipagem da API, 52 testes em quatro suítes e `git diff --check` passaram. A correção está sem commit e sem implantação neste avanço.
- Próximo passo é implantar e retestar essa correção em homologação na revisão autorizada, resolver o HTTP 401 da consulta de compras e preparar o plano base para testar compra e restauração. O ACK do teste sintético da Play confirma o transporte. A atualização de uma compra real ainda não foi validada.

<a id="cp-326-r7-vinculo-billing-bloqueado-pela-cota-28112026"></a>

## CP 326 — Conta de faturamento ativa encontrada, vínculo recusado pela cota (28/11/2026)

- Em 28/11/2026, às 13h14, America/Sao_Paulo, R7. O usuário autorizou vincular o perfil de faturamento ativo ao `Prisma App`. O Cloud listou uma única conta aberta. A tentativa de vincular somente `alien-lattice-253400` retornou `FAILED_PRECONDITION`, com violação de cota da conta de faturamento. O vínculo não foi aplicado e nenhuma conta de outro projeto foi alterada. [Vincular uma conta de faturamento](https://docs.cloud.google.com/sdk/gcloud/reference/billing/projects/link) · [Pedido de cota de faturamento](https://support.google.com/code/contact/billing_quota_increase).
- A restrição de cota de faturamento é distinta da cota de criação de projetos do [CP 316](#cp-316-r7-encerramento-projeto-cloud-antigo-28112026). Próximo passo é prosseguir com a implantação e a investigação do 401 em homologação. Um novo vínculo de faturamento depende de cota disponível.

<a id="cp-327-r7-correcao-play-publicada-para-ci-28112026"></a>

## CP 327 — Correção RTDN enviada ao CI de homologação (28/11/2026)

- Em 28/11/2026, às 13h15, America/Sao_Paulo, R7. A correção do [CP 325](#cp-325-r7-formato-renovacao-rtdn-validado-localmente-28112026) foi isolada em `9db9eb4`, contendo apenas o decodificador e o teste de assinatura Play. O commit está na branch `codex/pdv-homologacao-real`. O CI `46164250085` foi disparado com `deploy_producao=false`. [CI da revisão](https://github.com/romulosutil/prisma-pdv-app/actions/runs/46164250085).
- O catálogo voltou a responder HTTP 200 e mostrou zero planos base. Os dois endpoints Purchases repetiram 401 `permissionDenied` com a conta de homologação. Foi iniciada a compilação ARM do APK interno. Um Android emulado com Play Store e sem o pacote do PDV também foi detectado. Sem deploy ou compra neste checkpoint. Próximo passo é conferir o escopo da conta na Play e implantar após sucesso do CI.

<a id="cp-328-r7-correcao-rtdn-implantada-28112026"></a>

## CP 328 — Correção RTDN implantada e verificada em homologação (28/11/2026)

- Em 28/11/2026, às 13h22, America/Sao_Paulo, R7. O CI `46164250085` passou no commit `9db9eb4`, com o job de produção ignorado. O EasyPanel implantou `9db9eb4` somente no `pdv-api-homologacao`. Saúde HTTP 200. Um webhook autenticado de renovação sem `subscriptionId` retornou HTTP 200, `token_desconhecido` para um token fictício inexistente. Em `88e33e0`, o mesmo formato retornava `payload_invalido` no [CP 325](#cp-325-r7-formato-renovacao-rtdn-validado-localmente-28112026). [CI](https://github.com/romulosutil/prisma-pdv-app/actions/runs/46164250085).
- A Play exibiu as duas permissões de compra marcadas na linha do Prisma PDV da conta de homologação. O usuário confirmou manter esse acesso restrito ao app. Nenhuma permissão global concedida. A validação de transporte do [CP 324](#cp-324-r7-play-pubsub-webhook-ack-28112026) foi complementada com a decodificação do formato atual. Sem alteração em produção nem compra. Próximo passo é investigar o 401 dentro do escopo autorizado e conferir a execução do APK no Android.

<a id="cp-329-r7-apk-arm-e-abertura-no-emulador-28112026"></a>

## CP 329 — APK ARM gerado e abertura verificada no emulador (28/11/2026)

- Em 28/11/2026, às 13h25, America/Sao_Paulo, R7. `scripts/build-android.ps1 -Perfil homologacao -PlayBilling` concluiu `builds/pdv-homologacao-0.1.23-play-billing.apk`, pacote `br.com.pdv.mobile`, versão `0.1.23 (24)`. O manifesto e a verificação do bundle confirmaram API de homologação, `arm64-v8a`, `armeabi-v7a`, target SDK 36, permissão de cobrança e assinatura de teste. O SHA-256 do APK foi conferido independentemente: `33502a16d042ab81869d5eb7862d1ec4f5b9aec4565763e3bbdb5dc0a452f5a4`.
- O APK x86_64 do [CP 317](#cp-317-r7-apk-isolado-play-billing-28112026) foi instalado e abriu em inicialização fria em um emulador Android com Play Store. O emulador tinha uma conta Google diferente da publicadora e voltou ao launcher após a checagem. Nenhum aparelho físico apareceu no ADB. Essas evidências cobrem a compilação e a abertura emulada. Compra, restauração e execução do APK ARM em aparelho físico seguem pendentes.
- Próximo passo é confirmar uma conta de teste de licença, preparar o plano base de R$ 49,90 e liberar a consulta Purchases no escopo exclusivo do Prisma PDV. [Teste de faturamento da Play](https://developer.android.com/google/play/billing/test).

<a id="cp-330-r7-preco-exato-no-formulario-da-play-28112026"></a>

## CP 330 — Preço exato aceito no formulário da Play (28/11/2026)

- Em 28/11/2026, às 13h28, America/Sao_Paulo, R7. O editor individual de preço da Play aceitou a digitação de `49,90` e a tabela exibiu `Brasil BRL 49,90`, resolvendo a edição provisória do [CP 311](#cp-311-r7-preco-brasil-pendente-no-console-28112026). O formulário contém `mensal`, com renovação automática a cada mês e Brasil como única região. O ID `mensal` já aparece nos testes da API e do Android.
- A revisão automática bloqueou o salvamento do plano por criar um ID permanente. Foi solicitada confirmação específica ao usuário. O formulário segue aberto. Nenhum plano ou oferta foi gravado ou ativado nesse avanço.
- Com OAuth renovado e os mesmos papéis limitados ao Prisma PDV, a leitura de `prisma_pro_mensal` retornou HTTP 200 com zero planos. As consultas de assinatura e compras anuladas retornaram HTTP 401 `permissionDenied`, com mensagem de permissões insuficientes. A prévia via `pricing:convertRegionPrices` retornou HTTP 403. A confirmação do usuário é o próximo passo para salvar o plano inativo. A validação de compra e restauração ainda depende da conta de licença, de um plano ativo e da consulta Purchases. [Permissões da Play](https://support.google.com/googleplay/android-developer/answer/9844686).

<a id="cp-331-r7-play-recusou-gravar-plano-inativo-28112026"></a>

## CP 331 — Play recusou gravar o plano mensal inativo (28/11/2026)

- Em 28/11/2026, às 13h31, America/Sao_Paulo, R7. O usuário confirmou criar o plano `mensal` inativo, com renovação automática mensal e Brasil a R$ 49,90. Após o envio, o Console mostrou `Não foi possível salvar as alterações`. O formulário permaneceu aberto com `BRL 49,90`. A leitura posterior do catálogo retornou HTTP 200 com zero planos. Nenhuma ativação foi realizada. [Produto na Play](https://play.google.com/console/u/0/developers/6759171071905571011/app/4973135436296096319/subscriptions/s/prisma_pro_mensal) · [CP 330](#cp-330-r7-preco-exato-no-formulario-da-play-28112026).
- O Console exibiu listas de testadores sem seleção e a configuração de licença `RESPOND_NORMALLY`. Pela documentação, a conta publicadora é testadora automática. O emulador do [CP 329](#cp-329-r7-apk-arm-e-abertura-no-emulador-28112026) está com outra conta. A área de recebimento de vendas da Play tem um perfil acessível e mostra que falta adicionar uma forma de recebimento. A Play não identificou isso como a causa da recusa nem do 401. Nenhuma conta ou perfil foi alterado. [Licenciamento de testes](https://support.google.com/googleplay/android-developer/answer/6062777) · [Verificação de recebimento](https://support.google.com/googleplay/android-developer/answer/13628312).
- As suítes direcionadas passaram, com 10 testes mobile e 5 da API, incluindo cenários simulados de compra e de restauração. O 401 continua reproduzível com os papéis aprovados. A compra e a restauração reais no Android seguem pendentes. Próximo passo é encaminhar a recusa e o 401 ao suporte da Play, mediante autorização do usuário, e usar uma conta de licença no dispositivo quando o plano estiver disponível.

<a id="cp-332-r7-diagnostico-play-antes-de-chamado-28112026"></a>

## CP 332 — Diagnóstico da Play antes de abrir chamado (28/11/2026)

- Em 28/11/2026, às 16h57, America/Sao_Paulo, R7. Por instrução do usuário, o diagnóstico precede qualquer chamado. O formulário do [CP 331](#cp-331-r7-play-recusou-gravar-plano-inativo-28112026) ainda mostrou `mensal`, `BRL 49,90` para o Brasil e a mensagem genérica `Não foi possível salvar as alterações`. A leitura do catálogo confirmou zero planos. A inspeção do navegador foi interrompida antes de obter a resposta detalhada do salvamento. Nenhuma nova tentativa de gravação, ativação ou abertura de chamado.
- A mesma conta de serviço, com novo token OAuth no escopo `androidpublisher`, recebeu HTTP 200 no catálogo, HTTP 401 `permissionDenied` nas consultas de assinatura e compras anuladas, e HTTP 403 `PERMISSION_DENIED` na prévia de preço. A consulta de compras anuladas não usa token de compra e isolou a recusa de autorização da consulta com token fictício. O status público da Play não indicava incidente nos serviços consultados. Continua em aberto por que a Play recusa as permissões restritas do app, que incluem acesso à API Purchases segundo a documentação. [Permissões da Play](https://support.google.com/googleplay/android-developer/answer/9844686) · [Status da Play](https://status.play.google.com/).
- A documentação confirma que a conversão em lote aplica padrões locais de preço e que o editor individual aceita informar o preço da região. Isso explica a diferença de prévia do [CP 311](#cp-311-r7-preco-brasil-pendente-no-console-28112026), sem explicar a recusa do salvamento no servidor. A pendência de forma de recebimento no perfil da Play é comprovada para repasses, sem vínculo demonstrado com a recusa do plano ou com o 401. Próximo diagnóstico é capturar a resposta detalhada ao salvar o plano inativo e, para Purchases, comparar uma leitura do mesmo app com a identidade publicadora. [Configuração de assinaturas](https://support.google.com/googleplay/android-developer/answer/140504) · [Perfil e verificação de recebimento](https://support.google.com/googleplay/android-developer/answer/13628312).

<a id="cp-333-r4-reconhecimento-visual-sem-codigo-de-barras-28112026"></a>

## CP 333 — Reconhecimento visual sem código de barras na R4 (28/11/2026)

- Em 28/11/2026, America/Sao_Paulo, R4. A pedido do usuário, o [roadmap](roadmap-app-completo.md#r4-completar-gestao-e-catalogo) ganhou um item aberto para reconhecimento automático pela câmera, com confirmação ou correção da sugestão pelo operador e saída manual. O item tem critérios próprios de homologação em Android físico.
- Alteração documental no roadmap e neste histórico, sem commit. A conferência local verificou o item em aberto na R4, os critérios e as referências entre os documentos. A implementação, os testes em Android físico e o aceite do recurso estão pendentes.
- Próximo passo ao iniciar a implementação: definir o conjunto inicial de produtos, a amostra e as metas de acerto e tempo de resposta para o ensaio físico.

<a id="cp-334-r7-sessao-publicadora-sem-escopo-da-play-28112026"></a>

## CP 334 — Sessão publicadora sem escopo da Play Developer API (28/11/2026)

- Em 28/11/2026, às 17h01, America/Sao_Paulo, R7. Duas consultas somente leitura, ambas limitadas a `br.com.pdv.mobile`, testaram a sessão OAuth existente da conta publicadora do `gcloud`. Catálogo e compras anuladas retornaram HTTP 403 `ACCESS_TOKEN_SCOPE_INSUFFICIENT`. O teste identifica a falta de escopo no token da sessão. A comparação com o 401 `permissionDenied` da conta de serviço do [CP 332](#cp-332-r7-diagnostico-play-antes-de-chamado-28112026) ainda depende de uma sessão publicadora com `androidpublisher`. O Google APIs Explorer foi preparado para consultar apenas o pacote do PDV e solicitar só o total de resultados. O escopo oferecido pelo Google autoriza acesso à conta de desenvolvedor inteira. Nenhum novo consentimento OAuth foi concedido. [Escopo OAuth da Play Developer API](https://developers.google.com/identity/protocols/oauth2/scopes) · [Método de compras anuladas](https://developers.google.com/android-publisher/api-ref/rest/v3/purchases.voidedpurchases/list).
- No Play Console, o formulário foi preparado novamente com ID `mensal`, renovação automática mensal e preço de R$ 49,90 apenas para o Brasil. A captura da resposta do salvamento exige abrir manualmente o painel Rede do Chrome. Nenhum novo salvamento, ativação, ampliação de acesso ou chamado neste avanço. [Painel Rede do Chrome](https://developer.chrome.com/docs/devtools/network/overview).

<a id="cp-335-r7-recusa-do-plano-confirmada-pelo-usuario-28112026"></a>

## CP 335 — Recusa do plano reproduzida pelo usuário (28/11/2026)

- Em 28/11/2026, às 17h11, America/Sao_Paulo, R7. A captura enviada pelo usuário após a preparação do [CP 334](#cp-334-r7-sessao-publicadora-sem-escopo-da-play-28112026) mostra novamente `Não foi possível salvar as alterações` no Play Console. A imagem comprova a recusa na interface. O status HTTP e o corpo da resposta do salvamento continuam pendentes.
- Próximo passo é identificar a requisição criada ao clicar em Salvar na aba Rede e ler apenas o status e a mensagem de erro. A comparação com a conta publicadora continua pendente. Nenhuma ampliação de acesso ou abertura de chamado.

<a id="cp-336-r7-plano-mensal-salvo-em-rascunho-28112026"></a>

## CP 336 — Plano mensal de R$ 49,90 salvo em rascunho (28/11/2026)

- Em 28/11/2026, às 17h18, America/Sao_Paulo, R7. Após a captura do usuário, o painel Rede registrou apenas pings de telemetria no ensaio com a mensagem genérica do [CP 335](#cp-335-r7-recusa-do-plano-confirmada-pelo-usuario-28112026). O campo do ID exibia `mensal` em ASCII, mas o formulário marcava `aria-invalid=true` e exibia a regra de formato. O status e o corpo HTTP da tentativa recusada não foram observados.
- Foi testada outra grafia somente no campo e restaurado `mensal` antes de salvar. A validação mudou para `aria-invalid=false`. O Console iniciou requisições e, após salvar, abriu o detalhe do plano `mensal` com estado `Rascunho`, renovação mensal e `Brasil BRL 49,90`. A mudança confirma o cadastro pela interface. O status e o corpo da requisição específica de gravação não foram isolados no painel Rede. [Plano mensal no Play Console](https://play.google.com/console/u/0/developers/6759171071905571011/app/4973135436296096319/subscriptions/s/prisma_pro_mensal/base-plans/b/mensal).
- O plano permanece inativo. Nenhuma oferta foi publicada, nenhuma permissão foi ampliada e nenhum chamado foi aberto. Próximo passo é confirmar os dados persistidos no catálogo e retestar os endpoints de compras com a conta de serviço restrita. A comparação com a conta publicadora ainda encontra a limitação OAuth do [CP 334](#cp-334-r7-sessao-publicadora-sem-escopo-da-play-28112026).

<a id="cp-337-r7-plano-confirmado-no-catalogo-e-401-retestado-28112026"></a>

## CP 337 — Catálogo confirma o rascunho e Purchases mantém 401 (28/11/2026)

- Em 28/11/2026, às 17h19, America/Sao_Paulo, R7. Após salvar pelo Console no [CP 336](#cp-336-r7-plano-mensal-salvo-em-rascunho-28112026), a leitura de `prisma_pro_mensal` retornou HTTP 200 com um único plano `mensal`. A Play gravou `DRAFT`, renovação `P1M` e somente `BR` com `BRL 49,90`, sem disponibilidade para outras regiões. Estado inativo para compradores confirmado externamente.
- Com a mesma conta de serviço restrita ao Prisma PDV, compras anuladas e consulta com token fictício continuaram em HTTP 401 `permissionDenied`. O rascunho não eliminou a recusa. Próximo passo é comparar a consulta de compras anuladas com uma sessão publicadora que tenha `androidpublisher`, respeitando o escopo aprovado no [CP 334](#cp-334-r7-sessao-publicadora-sem-escopo-da-play-28112026). Nenhum teste real, ativação, alteração de acesso ou chamado.

<a id="cp-338-r4-amostra-e-metas-do-reconhecimento-pela-camera-28112026"></a>

## CP 338 — Amostra e metas do reconhecimento pela câmera na R4 (28/11/2026)

- Em 28/11/2026, America/Sao_Paulo, R4. A [homologação do reconhecimento pela câmera](roadmap-app-completo.md#r4-homologacao-do-reconhecimento-pela-camera) detalha o item do [CP 333](#cp-333-r4-reconhecimento-visual-sem-codigo-de-barras-28112026). Ficaram definidos 36 produtos sem código em quatro grupos, dos quais 24 cadastrados e 12 desconhecidos, com dois exemplares por produto em quatro condições de captura. O plano prevê 288 tentativas no Samsung físico em 4G.
- Metas definidas para o ensaio: ao menos 90% de primeira sugestão correta e até 2% de sugestão errada nas 192 tentativas com cadastrados, ao menos 95% de saída manual sem sugestão nas 96 tentativas com desconhecidos, p95 de até 2,5 s e limite de 5 s por tentativa. A confirmação, a correção e os caminhos manuais também fazem parte do aceite.
- Alteração documental no roadmap e neste histórico, sem commit. A conferência local verificou as contagens, os limites inteiros, a posição do p95 e os vínculos entre os documentos. Implementação, resultados em Android físico e aceite do recurso pendentes. Próximo passo é implementar o fluxo e instrumentar a medição de ponta a ponta para executar a rodada no APK candidato.

<a id="cp-339-r7-oauth-publicadora-aguarda-verificacao-28112026"></a>

## CP 339 — OAuth da conta publicadora aguarda verificação (28/11/2026)

- Em 28/11/2026, às 17h40, America/Sao_Paulo, R7. O usuário autorizou um OAuth temporário para consultar somente o Prisma PDV. No Google OAuth 2.0 Playground, foi escolhido acesso online e apenas `androidpublisher`. A conta publicadora foi selecionada, e o Google solicitou confirmação no Galaxy S25 Ultra antes de liberar o consentimento. A guia foi deixada para a verificação do titular. Nenhum token foi emitido ou consultado neste avanço. [OAuth do Google](https://developers.google.com/identity/protocols/oauth2/web-server).
- Depois da verificação, executar somente a leitura `purchases.voidedpurchases.list` do pacote `br.com.pdv.mobile`, filtrar a resposta para evitar dados de pedidos, comparar com o HTTP 401 do [CP 337](#cp-337-r7-plano-confirmado-no-catalogo-e-401-retestado-28112026) e revogar o OAuth temporário. O rascunho e as permissões da conta de serviço permanecem como no checkpoint anterior. Nenhum chamado aberto.

<a id="cp-340-r7-publicadora-http-200-oauth-revogado-28112026"></a>

## CP 340 — Conta publicadora recebeu HTTP 200 e OAuth foi revogado (28/11/2026)

- Em 28/11/2026, às 17h48, America/Sao_Paulo, R7. Após o usuário confirmar a verificação do [CP 339](#cp-339-r7-oauth-publicadora-aguarda-verificacao-28112026), o Google emitiu um token online com `androidpublisher`, sem token de atualização. A consulta `GET purchases.voidedpurchases.list` para `br.com.pdv.mobile`, com `maxResults=1` e resposta limitada a `pageInfo(totalResults)`, retornou HTTP 200 com `{}`. Nenhum dado de pedido apareceu na resposta filtrada. [Método de compras anuladas](https://developers.google.com/android-publisher/api-ref/rest/v3/purchases.voidedpurchases/list).
- A mesma operação tinha retornado HTTP 401 `permissionDenied` para a conta de serviço restrita no [CP 337](#cp-337-r7-plano-confirmado-no-catalogo-e-401-retestado-28112026). A comparação confirma que a Play aceita a operação para o pacote quando executada pela publicadora. A regra exata que recusa a conta de serviço permanece desconhecida. Próximo passo é investigar a concessão efetiva no escopo do Prisma PDV.
- O endpoint de revogação do Google respondeu HTTP 200 e a guia da sessão temporária foi fechada. O plano `mensal` permaneceu em rascunho, a conta de serviço continua restrita ao Prisma PDV e nenhum chamado foi aberto. [Revogação OAuth](https://developers.google.com/identity/protocols/oauth2/web-server#tokenrevoke).

<a id="cp-341-r4-amostra-e-metas-no-item-do-roadmap-28112026"></a>

## CP 341 — Amostra e metas no item da R4 (28/11/2026)

- Em 28/11/2026, America/Sao_Paulo, R4. O [item de reconhecimento pela câmera no roadmap](roadmap-app-completo.md#r4-completar-gestao-e-catalogo) passou a exibir a amostra de 36 produtos, as 288 tentativas e as metas de aprovação junto ao checkbox. O protocolo detalhado está na mesma seção. [CP 338](#cp-338-r4-amostra-e-metas-do-reconhecimento-pela-camera-28112026).
- Alteração documental no roadmap e neste histórico, sem commit. Conferência local dos números com o protocolo e dos links entre os documentos. Implementação, ensaio no Android físico e aceite pendentes. Próximo passo é implementar o fluxo e a medição para executar o ensaio no APK candidato.

<a id="cp-342-r7-permissao-financeira-reaplicada-no-prisma-28112026"></a>

## CP 342 — Permissão financeira reaplicada só no Prisma PDV (28/11/2026)

- Em 28/11/2026, às 18h14, America/Sao_Paulo, R7. Com identidade e projeto Cloud conferidos, uma consulta com credencial de homologação recebeu 200 no catálogo, com o plano `mensal` em `DRAFT`. Compras anuladas, assinatura fictícia e pedido fictício retornaram HTTP 401 `permissionDenied`. A mesma consulta de compras anuladas pela conta publicadora havia retornado 200 no [CP 340](#cp-340-r7-publicadora-http-200-oauth-revogado-28112026).
- O Console mostrou a conta de serviço ativa e um único vínculo, `br.com.pdv.mobile`. O vínculo já tinha leitura das informações do app, leitura de qualidade herdada, `Ver dados financeiros` e `Gerenciar pedidos e assinaturas`. A documentação da Play atribui à permissão financeira específica do app o acesso a Purchases. [Descrição oficial dos papéis](https://support.google.com/googleplay/android-developer/answer/10019561).
- A permissão `Ver dados financeiros` foi retirada e reaplicada somente nesse vínculo. A reabertura confirmou a contagem salva em três permissões após retirar e quatro após restaurar. A conta foi mantida ativa e `Gerenciar pedidos e assinaturas` permaneceu concedida durante o procedimento. Próximo passo é repetir as leituras com novo token OAuth. Nenhuma ampliação do acesso, alteração no plano ou abertura de chamado.

<a id="cp-343-r7-purchases-autorizada-com-acesso-exclusivo-28112026"></a>

## CP 343 — Purchases autorizada com acesso exclusivo ao Prisma PDV (28/11/2026)

- Em 28/11/2026, às 18h16, America/Sao_Paulo, R7. Após reaplicar `Ver dados financeiros` no [CP 342](#cp-342-r7-permissao-financeira-reaplicada-no-prisma-28112026), o primeiro reteste ainda devolveu 401. O Console confirmou os dois papéis ativos apenas no Prisma PDV e a seção global mostrou a opção `Permitir acesso`, sem acesso concedido. Na rodada seguinte, com novo token da mesma conta de serviço, `purchases.voidedpurchases.list` passou de 401 a HTTP 200. A consulta de assinatura com token fictício passou a HTTP 400 `invalid` e o pedido fictício a HTTP 404 `notFound`. As respostas mostram que as requisições avançaram até a validação dos dados. [Permissões específicas do app](https://support.google.com/googleplay/android-developer/answer/10019561) · [API de compras anuladas](https://developers.google.com/android-publisher/voided-purchases).
- A reaplicação do papel eliminou o 401 nos três ensaios sem ampliar o escopo da conta. O comportamento é compatível com uma diferença entre o papel exibido e a autorização aplicada. A Play não expôs a causa interna da divergência. A leitura do catálogo confirmou `mensal` em `DRAFT`. Nenhuma ativação, compra, troca de chave, alteração de faturamento ou abertura de chamado. Próximo passo, quando autorizado, é homologar o ciclo real de compra e restauração no Android com conta de teste de licença.

<a id="cp-344-r7-plano-mensal-ativo-brasil-ensaio-android-28112026"></a>

## CP 344 — Plano mensal ativado para o Brasil e ensaio iniciado (28/11/2026)

- Em 28/11/2026, às 18h23, America/Sao_Paulo, R7. Para viabilizar o ensaio de compra e restauração, o usuário autorizou ativar o plano e mantê-lo ativo após o teste. A Play confirmou `Ativo`, renovação automática mensal e `Brasil BRL 49,90` para o plano `mensal` do SKU `prisma_pro_mensal`. A Play exige publicação do produto para compra por testador de licença. O ensaio usará somente forma de pagamento de teste. [Plano mensal no Console](https://play.google.com/console/u/0/developers/6759171071905571011/app/4973135436296096319/subscriptions/s/prisma_pro_mensal/base-plans/b/mensal) · [Licença de teste](https://support.google.com/googleplay/android-developer/answer/6062777).
- O ADB confirmou o Galaxy S25 Ultra, a Play Store e a conta publicadora, que tem a licença de teste automática. O aparelho tem a cópia distribuída pela Play e o APK de homologação anterior com pacote distinto. O APK interno da R7 tem a mesma identidade de pacote da cópia Play e outra assinatura. A imagem Android 36 com Play Store foi instalada para preparar um emulador separado. A compra, restauração, confirmação do servidor e teste físico com o APK da R7 seguem pendentes. Nenhuma permissão da Play ampliada e nenhuma mudança na API de produção.

<a id="cp-345-r7-play-billing-homologacao-habilitado-28112026"></a>

## CP 345 — Play Billing habilitado só na API de homologação (28/11/2026)

- Em 28/11/2026, às 18h26, America/Sao_Paulo, R7. A revisão `9db9eb4` foi reaplicada em `pdv-api-homologacao` após mudar somente `BILLING_PROVIDER` para `google_play`. A resposta externa de `/assinatura/configuracao` confirmou `google_play` em homologação, com pacote `br.com.pdv.mobile`, e `disabled` em produção. A releitura da configuração do EasyPanel confirmou as demais variáveis idênticas. Sem alterações na conta de serviço, na faixa fechada ou na API de produção.
- Foi criado o AVD `pdv-play-billing-api36` com a imagem oficial Android 36 e Play Store. A primeira execução concluiu o boot e encerrou após uma falha de apresentação da janela no Windows. A segunda foi iniciada com outra opção gráfica. Instalação do APK, login de licença e compra/restore seguem pendentes. Próximo passo é preparar a Play Store e a conta de ensaio no AVD. [CP 329](#cp-329-r7-apk-arm-e-abertura-no-emulador-28112026) · [CP 344](#cp-344-r7-plano-mensal-ativo-brasil-ensaio-android-28112026).

<a id="cp-346-r7-apk-no-emulador-aguarda-login-de-licenca-28112026"></a>

## CP 346 — APK instalado no emulador dedicado e login de licença pendente (28/11/2026)

- Em 28/11/2026, às 18h29, America/Sao_Paulo, R7. O AVD `pdv-play-billing-api36` iniciou com Android 36 x86_64 e Play Store. O ADB confirmou o boot completo, e a instalação retornou `Success` para o APK interno `0.1.23 (24)` do [CP 317](#cp-317-r7-apk-isolado-play-billing-28112026), com SHA-256 conferido e API de homologação. A Play Store foi aberta no emulador. A instalação da Play no Galaxy permaneceu preservada.
- Foi solicitado que o usuário entre na Play Store do AVD com a conta publicadora, testadora de licença automática. Depois do login, o ensaio usará uma conta fictícia do PDV e somente a forma de pagamento de teste. Ainda faltam pagamento de teste, confirmação da Google Play e da API, restauração e validação física. O plano segue ativo, `google_play` está limitado à API de homologação e o acesso da conta de serviço continua restrito ao Prisma PDV. [Testadores de licença](https://developer.android.com/google/play/billing/test#license-testers).

<a id="cp-347-r7-licenca-confirmada-cadastro-aguarda-codigo-28112026"></a>

## CP 347 — Conta de licença confirmada no Android e cadastro iniciado (28/11/2026)

- Em 28/11/2026, às 18h52, America/Sao_Paulo, R7. Após o login informado pelo usuário, o ADB confirmou a conta publicadora como a única conta Google em `pdv-play-billing-api36`. O APK `br.com.pdv.mobile` de homologação abriu em inicialização fria. `/assinatura/configuracao` retornou `google_play` em homologação e `disabled` em produção. [CP 346](#cp-346-r7-apk-no-emulador-aguarda-login-de-licenca-28112026).
- O cadastro fictício foi iniciado pelo app e a chegada do e-mail de confirmação foi verificada. O usuário vai inserir o código que o conector oculta. Próximo passo é concluir a loja, conferir aviso e cartão de teste no checkout da Play e validar a restauração na mesma conta. Nenhuma compra iniciada ou permissão ampliada.

<a id="cp-348-r7-checkout-play-recusou-apk-local-28112026"></a>

## CP 348 — Checkout da Play recusou o APK local de homologação (28/11/2026)

- Em 28/11/2026, às 18h56, America/Sao_Paulo, R7. O código do [CP 347](#cp-347-r7-licenca-confirmada-cadastro-aguarda-codigo-28112026) foi confirmado no emulador. A loja fictícia foi criada pelo APK de homologação e a tela de planos mostrou o preço mensal retornado pela Play. Acionado o checkout do Pro, a Play exibiu `This version of the application is not configured for billing through Google Play` antes de apresentar cartão ou confirmar pedido.
- O ensaio com o APK interno `0.1.23 (24)` e a conta publicadora confirma acesso ao catálogo, abertura da interface da Play e a recusa no checkout. Nenhum pagamento foi confirmado e a restauração de uma compra continua pendente. O plano segue ativo e produção segue com cobrança desligada. Próximo passo é isolar a exigência de licenciamento ou de assinatura da versão no checkout antes de retentar com o cartão de teste. [Testes de compra na Play](https://developer.android.com/google/play/billing/test#license-testers).

<a id="cp-349-r7-reteste-checkout-apos-cache-28112026"></a>

## CP 349 — Checkout recusado novamente após limpar o cache da Play (28/11/2026)

- Em 28/11/2026, às 19h02, America/Sao_Paulo, R7. A página de adesão da Google Play confirmou que a conta publicadora já participa do teste fechado do Prisma PDV. A conta tem licença de teste automática. A seleção explícita em Configurações de teste de licença foi descartada ao aparecer o aviso de que afetaria todos os apps da publicadora. Nenhuma alteração da licença global foi salva.
- No emulador dedicado, apenas o cache da Play Store foi limpo. O APK de homologação `0.1.23 (24)` retomou a sessão fictícia no Plano Gratuito. Em Ajustes > Assinatura, o checkout voltou a exibir `This version of the application is not configured for billing through Google Play` antes de oferecer um cartão. Uma tentativa de restauração apresentou uma mensagem de erro genérica e o plano permaneceu Gratuito. O teste de restauração com uma compra válida continua pendente. Nenhum pedido foi concluído. [CP 348](#cp-348-r7-checkout-play-recusou-apk-local-28112026).
- Próximo passo é verificar a distribuição privada do APK de homologação pelo Compartilhamento interno de apps da Play, limitada à publicadora no Prisma PDV. A Play reassina o APK nessa modalidade. O plano mensal continua ativo e as permissões da conta de serviço seguem restritas ao app. [Compartilhamento interno de apps](https://support.google.com/googleplay/android-developer/answer/9844679).

<a id="cp-350-r7-compartilhamento-interno-aguarda-aceite-28112026"></a>

## CP 350 — Compartilhamento interno da Play aguarda aceite e envio (28/11/2026)

- Em 28/11/2026, às 19h03, America/Sao_Paulo, R7. A página Compartilhamento interno de apps do Prisma PDV exige o aceite dos Termos de Serviço antes de abrir a configuração. O diálogo foi aberto para conferência, sem aceite. A opção prevê restringir downloads por lista de e-mails. O APK x86_64 `pdv-homologacao-0.1.23-play-billing-emulador.apk` foi conferido novamente pelo SHA-256 `2749dc5de43f23f5106d447462a243b406bd4ad282b315a6de58be7fadccad58`. Nenhum arquivo foi enviado.
- O próximo ensaio depende da autorização para o aceite e o envio privado à Play. O download deve ser limitado à publicadora antes do envio. A troca de assinatura do APK pode exigir reinstalação apenas no emulador dedicado e novo login da loja fictícia. Compra pelo cartão de teste e restauração de assinatura válida seguem pendentes. [CP 349](#cp-349-r7-reteste-checkout-apos-cache-28112026) · [Compartilhamento interno do Prisma PDV](https://play.google.com/console/u/0/developers/6759171071905571011/app/4973135436296096319/releases/internal-app-sharing).

<a id="cp-351-r7-chave-compartilhamento-em-geracao-28112026"></a>

## CP 351 — Geração da chave do Compartilhamento interno iniciada (28/11/2026)

- Em 28/11/2026, às 19h16, America/Sao_Paulo, R7. O usuário autorizou aceitar os termos, enviar o APK x86_64 de homologação `0.1.23 (24)` com download só para a publicadora e reinstalar apenas no emulador. Os termos foram aceitos no Console. No Prisma PDV, foi iniciada a geração da chave de Compartilhamento interno. O Console exibiu `Gerando chaves…` e informou que o registro para a verificação de desenvolvedor Android pode levar até 48 horas. [CP 350](#cp-350-r7-compartilhamento-interno-aguarda-aceite-28112026).
- O Console ainda não exibiu os controles de download restrito. Nenhum APK enviado, nenhuma compra concluída. Próximo passo é verificar a conclusão do registro, restringir o download à publicadora e instalar a cópia distribuída pela Play para o ensaio com cartão de teste. [Compartilhamento interno do Prisma PDV](https://play.google.com/console/u/0/developers/6759171071905571011/app/4973135436296096319/releases/internal-app-sharing).

<a id="cp-352-r7-compartilhamento-restrito-publicadora-28112026"></a>

## CP 352 — Compartilhamento interno restrito à publicadora (28/11/2026)

- Em 28/11/2026, às 19h19, America/Sao_Paulo, R7. A Play concluiu a geração da chave do [CP 351](#cp-351-r7-chave-compartilhamento-em-geracao-28112026) e exibiu o certificado de teste interno do Prisma PDV. Foram salvos `Restringir acesso às listas de e-mails` e somente a lista `Autor`, com a conta publicadora como único membro. As duas listas coletivas continuaram desmarcadas. As alterações foram verificadas no Console após o salvamento.
- Na Play Store do AVD `pdv-play-billing-api36`, a opção de Compartilhamento interno foi ativada e verificada. A seção Sobre reportou `Device is not certified`, sem comprovar vínculo com a recusa anterior de cobrança. O APK local continua instalado. Próximo passo é enviar o APK `0.1.23 (24)` de homologação ao Compartilhamento interno, conferir a disponibilidade privada e reinstalar no AVD. Nenhum pedido criado.

<a id="cp-353-r7-portal-upload-aguarda-confirmacao-pessoal-28112026"></a>

## CP 353 — Portal de upload aguarda declaração de idade (28/11/2026)

- Em 28/11/2026, às 19h20, America/Sao_Paulo, R7. O portal separado de upload do Compartilhamento interno foi aberto com a publicadora após a configuração privada do [CP 352](#cp-352-r7-compartilhamento-restrito-publicadora-28112026). Ao iniciar o envio, o portal apresentou uma declaração adicional de que a pessoa tem pelo menos 18 anos. O seletor de arquivo não abriu e nenhum APK foi enviado.
- O passo manual é a confirmação da declaração no portal de upload pela própria publicadora. Depois, enviar o APK x86_64 de homologação `0.1.23 (24)` com download restrito à publicadora, reinstalar só no emulador e executar compra e restauração com cartão de teste. Nenhum pedido criado.

<a id="cp-354-r7-upload-interno-retornou-44ff8887-28112026"></a>

## CP 354 — Confirmação de upload interno retornou 44FF8887 (28/11/2026)

- Em 28/11/2026, às 19h26, America/Sao_Paulo, R7. A publicadora confirmou a declaração do [CP 353](#cp-353-r7-portal-upload-aguarda-confirmacao-pessoal-28112026). O portal recebeu o `pdv-homologacao-0.1.23-play-billing-emulador.apk` (45.450.313 bytes), confirmou o nome `0.1.23` e, após o envio final, retornou `Ocorreu um erro inesperado. Tente novamente. (44FF8887)`. A lista de uploads ficou vazia e a Play não mostrou um link interno.
- A restrição de download à publicadora permanece. O APK local continua no emulador. Próximo passo é verificar o registro da chave do Prisma PDV e retentar o envio privado, antes da reinstalação, compra e restauração. Nenhum pedido criado.

<a id="cp-355-r7-apk-homologacao-enviado-privadamente-28112026"></a>

## CP 355 — APK de homologação enviado pelo Compartilhamento interno (28/11/2026)

- Em 28/11/2026, às 19h27, America/Sao_Paulo, R7. A página de verificação Android confirmou `br.com.pdv.mobile` como registrado e a chave com a impressão digital do Compartilhamento interno como `Verificada`. Na nova tentativa após o [CP 354](#cp-354-r7-upload-interno-retornou-44ff8887-28112026), o portal registrou o envio do Prisma PDV `0.1.23`, com zero downloads. O arquivo permanece restrito à lista `Autor`, que contém só a publicadora. O erro inicial não foi explicado pelo portal.
- Próximo passo é abrir o link interno no AVD dedicado e verificar a disponibilidade antes de remover a cópia local. Compra e restauração de teste seguem pendentes. Nenhum pedido criado.

<a id="cp-356-r7-google-play-instalou-apk-emulador-28112026"></a>

## CP 356 — Google Play reinstalou o APK de homologação no emulador (28/11/2026)

- Em 28/11/2026, às 19h33, America/Sao_Paulo, R7. A conta publicadora abriu no AVD `pdv-play-billing-api36` o link do [CP 355](#cp-355-r7-apk-homologacao-enviado-privadamente-28112026). A Play identificou a versão como compartilhada internamente e exigiu remover a cópia instalada fora da loja. A remoção e instalação foram concluídas no AVD autorizado. O Android confirmou `br.com.pdv.mobile`, `versionName=0.1.23`, `versionCode=24` e `installerPackageName=com.android.vending`.
- O APK abriu com a sessão local renovada e foi solicitado um novo código de acesso para a mesma loja fictícia de homologação. A tela de login ficou à disposição do usuário para entrada pessoal do código. Próximo passo é confirmar a presença do cartão de teste no checkout, comprar e restaurar em homologação. Nenhum pedido criado.

<a id="cp-357-r7-acesso-recuperado-no-apk-da-play-28112026"></a>

## CP 357 — Acesso de homologação recuperado no APK da Play (28/11/2026)

- Em 28/11/2026, às 19h40, America/Sao_Paulo, R7. Após o usuário confirmar o login do [CP 356](#cp-356-r7-google-play-instalou-apk-emulador-28112026), a loja fictícia atingiu o limite de aparelhos do plano Gratuito. O fluxo de recuperação listou um único vínculo, `Celular do balcão`, da instalação de teste já removida no AVD. O vínculo antigo foi substituído e o app voltou à mesma loja, online e com zero vendas.
- Próximo passo é abrir a assinatura no APK `0.1.23 (24)` instalado pela Play e prosseguir somente se aparecer a forma de pagamento de teste. Nenhum pedido criado.

<a id="cp-358-r7-play-recusou-checkout-apos-instalacao-interna-28112026"></a>

## CP 358 — Checkout recusado também na instalação interna da Play (28/11/2026)

- Em 28/11/2026, às 19h41, America/Sao_Paulo, R7. No emulador com o APK `0.1.23 (24)` entregue pela Play e a loja fictícia recuperada no [CP 357](#cp-357-r7-acesso-recuperado-no-apk-da-play-28112026), Ajustes > Assinatura mostrou o plano Gratuito e o botão Pro a R$ 49,90. A Google Play abriu o checkout e repetiu `This version of the application is not configured for billing through Google Play`, antes de mostrar qualquer pagamento. A compra foi interrompida e não houve pedido ou cobrança.
- A instalação pela Play não resolveu a recusa. O emulador já havia aparecido como não certificado no [CP 352](#cp-352-r7-compartilhamento-restrito-publicadora-28112026). Próximo passo é verificar pela própria Play a situação da certificação e a elegibilidade de teste, mantendo o escopo do Prisma PDV. Compra e restauração continuam pendentes.

<a id="cp-359-r7-emulador-sem-certificacao-play-28112026"></a>

## CP 359 — Play confirmou que não conseguiu certificar o emulador (28/11/2026)

- Em 28/11/2026, às 19h43, America/Sao_Paulo, R7. O verificador nativo da Play Store no AVD informou `Couldn't fix device certification issue` e recomendou verificar a atualização do sistema. A Play Store `54.4.11-34` informou que já está atualizada. O patch Android do AVD é `2025-07-05`. A certificação é uma hipótese de ambiente, ainda sem prova de ser a causa da recusa no [CP 358](#cp-358-r7-play-recusou-checkout-apos-instalacao-interna-28112026).
- A inspeção local por `aapt` confirmou `com.android.vending.BILLING` tanto no APK x86_64 de homologação quanto no APK universal derivado do AAB `0.1.23 (24)`. Próximo passo é verificar a imagem do emulador e a elegibilidade de licença no Play Billing Lab, se autorizado. Compra e restauração seguem pendentes. [Diagnóstico de certificação da Play](https://support.google.com/googleplay/answer/7165974).

<a id="cp-360-r7-segundo-emulador-android-37-28112026"></a>

## CP 360 — Segundo emulador preparado para comparar a certificação (28/11/2026)

- Em 28/11/2026, às 19h46, America/Sao_Paulo, R7. O catálogo oficial confirmou que a imagem Android 36 do [CP 359](#cp-359-r7-emulador-sem-certificacao-play-28112026) está na revisão atual daquele pacote. Foi instalada em paralelo a imagem oficial Google Play x86_64 Android 37.0 (revisão 8 em `package.xml`). O novo AVD `pdv-play-billing-api37` usa perfil Pixel 8 e foi iniciado na porta 5558. O emulador 5556, com sessão da loja fictícia, foi preservado.
- A porta de console respondeu com a identidade esperada. O primeiro boot ainda está em andamento. Próximo passo é consultar a certificação no segundo AVD antes de pedir login. Nenhuma identidade ou permissão externa foi alterada e nenhum pedido foi criado. [Notas de certificação de AVDs Android 37](https://developer.android.com/studio/run/emulator-troubleshooting).

<a id="cp-361-r7-android-37-tambem-sem-certificacao-28112026"></a>

## CP 361 — Segundo emulador também retornou falha de certificação (28/11/2026)

- Em 28/11/2026, às 19h56, America/Sao_Paulo, R7. O AVD Android 37.0 do [CP 360](#cp-360-r7-segundo-emulador-android-37-28112026) completou o boot com patch `2026-08-05`. Antes de adicionar conta, a Play Store `50.7.34-31` reportou `Device is not certified`. O diagnóstico oficial também retornou `Couldn't fix device certification issue`. A Play ofereceu atualização da própria loja, requisitada no segundo AVD. Os relógios Android dos dois AVDs estavam alinhados em UTC.
- O segundo AVD ainda está sem login. O primeiro mantém a sessão de homologação. Próximo passo é verificar o resultado da atualização, ou usar o Play Billing Lab no primeiro AVD se autorizado para verificar a licença. A associação entre certificação e erro de checkout segue indeterminada. Compra e restauração pendentes, sem cobrança.

<a id="cp-362-r7-play-billing-lab-instalado-28112026"></a>

## CP 362 — Play Billing Lab instalado no primeiro emulador (28/11/2026)

- Em 28/11/2026, às 20h28, America/Sao_Paulo, R7. Com autorização do usuário, o Play Billing Lab da Google LLC foi instalado pela Play Store no AVD `pdv-play-billing-api36`. O Android confirmou `com.android.vending` como instalador. O app abriu com a publicadora selecionada, e o primeiro login apresenta aceite dos termos ligado ao botão `Continue as Rômulo`. A tela está aberta para o aceite pessoal. A licença ainda não foi consultada.
- Na nova consulta, a Play Store do segundo AVD permanecia na versão observada no [CP 361](#cp-361-r7-android-37-tambem-sem-certificacao-28112026). A sessão fictícia no primeiro AVD foi preservada. Próximo passo é consultar a licença no Billing Lab depois do login e retentar o checkout somente com a forma de pagamento de teste. Nenhuma compra ou alteração de permissões realizada.

<a id="cp-363-r7-publicadora-admitida-no-play-billing-lab-28112026"></a>

## CP 363 — Publicadora abriu o painel do Play Billing Lab (28/11/2026)

- Em 28/11/2026, às 20h29, America/Sao_Paulo, R7. Após o login pessoal do [CP 362](#cp-362-r7-play-billing-lab-instalado-28112026), o Play Billing Lab admitiu a conta publicadora no painel que exige conta de teste licenciada. O simulador de respostas estava desligado, com zero códigos ativos. Nenhuma configuração de teste global ou permissão foi alterada.
- O painel confirma a elegibilidade da conta no Lab. Ainda falta verificar se o checkout do Prisma PDV oferece o cartão de teste. Próximo passo é retentar com o Lab aberto e a mesma conta na Play Store. [Documentação do Play Billing Lab](https://developer.android.com/google/play/billing/test#play-billing-lab).

<a id="cp-364-r7-checkout-recusado-com-lab-ativo-28112026"></a>

## CP 364 — Checkout ainda recusado com a publicadora no Billing Lab (28/11/2026)

- Em 28/11/2026, às 20h31, America/Sao_Paulo, R7. Após verificar a conta no [CP 363](#cp-363-r7-publicadora-admitida-no-play-billing-lab-28112026), o APK interno `0.1.23 (24)` foi reaberto no primeiro AVD. A Google Play repetiu `This version of the application is not configured for billing through Google Play`. Os logs da Play confirmaram a seleção da primeira conta, também indicada como conta preferencial do instalador. Não apareceu cartão de teste, não houve pedido e a restauração segue pendente.
- Próximo passo é conferir os controles da versão e da monetização no Console do Prisma PDV para buscar uma causa específica antes de trocar o dispositivo de ensaio. Nenhuma permissão ampliada ou mudança na cobrança de produção.

<a id="cp-365-r7-validacao-console-e-preparo-android-fisico-28112026"></a>

## CP 365 — Console conferido e APK ARM pronto para o próximo ensaio (28/11/2026)

- Em 28/11/2026, às 20h35, America/Sao_Paulo, R7. O Console do Prisma PDV confirmou o AAB `0.1.23 (24)` disponível na faixa Alpha, sem pacote desativado. A visão de publicação não exibiu mudanças pendentes. O app não usa faturamento alternativo. O Console mostrou a proteção automática com verificação do instalador ativa. Segundo o Google, a proteção automática não é adicionada ao APK enviado diretamente para Compartilhamento interno, o que por si só não identifica a causa do checkout. Nenhum ajuste foi alterado. [CP 364](#cp-364-r7-checkout-recusado-com-lab-ativo-28112026) · [Proteção automática da Play](https://support.google.com/googleplay/android-developer/answer/10183279).
- O APK ARM `pdv-homologacao-0.1.23-play-billing.apk`, `br.com.pdv.mobile` `0.1.23 (24)`, tem perfil de homologação e SHA-256 `33502a16d042ab81869d5eb7862d1ec4f5b9aec4565763e3bbdb5dc0a452f5a4` conferido com o manifesto. Nenhum Samsung físico apareceu conectado nesta consulta. Próximo passo é testar em um Android físico certificado com a versão ARM entregue pelo mesmo canal privado, após autorização de envio desse arquivo e indicação de aparelho de teste sem a cópia Play do Prisma PDV. Compra e restauração seguem pendentes, sem cobrança.

<a id="cp-366-r7-apk-arm-privado-aguarda-aparelho-28112026"></a>

## CP 366 — APK ARM disponível privadamente, aguarda aparelho de teste (28/11/2026)

- Em 28/11/2026, às 20h38, America/Sao_Paulo, R7. Com o aceite do usuário, o APK ARM `0.1.23 (24)` de homologação do [CP 365](#cp-365-r7-validacao-console-e-preparo-android-fisico-28112026) foi enviado ao Compartilhamento interno do Prisma PDV. O portal registrou `0.1.23 homologação ARM`, com zero downloads. A distribuição usa a lista `Autor`, restrita à publicadora. Nenhuma faixa foi alterada.
- O ADB encontrou dois aparelhos físicos conectados, SM-S926B e SM-S938B. Ambos já têm `br.com.pdv.mobile` `0.1.23 (24)` instalado pela Play. As duas cópias foram preservadas. Próximo passo é indicar um aparelho certificado sem a cópia instalada ou autorizar expressamente a substituição em um dos dois aparelhos. Compra e restauração seguem pendentes, sem cobrança.

<a id="cp-367-r7-apk-arm-instalado-s25-certificado-28112026"></a>

## CP 367 — APK ARM instalado pela Play no Galaxy S25 Ultra certificado (28/11/2026)

- Em 28/11/2026, às 20h45, America/Sao_Paulo, R7. O usuário autorizou a substituição da cópia Play apenas no SM-S938B. A Play exibiu `Dispositivo certificado` no S25 Ultra. O Compartilhamento interno foi habilitado na Play Store local para instalar o arquivo do [CP 366](#cp-366-r7-apk-arm-privado-aguarda-aparelho-28112026). A loja exigiu a desinstalação da cópia anterior e concluiu a instalação privada ARM.
- O ADB confirmou `br.com.pdv.mobile`, `versionCode=24`, `versionName=0.1.23 homologação ARM` e `installerPackageName=com.android.vending`. Próximo passo é autenticar a loja fictícia de homologação e testar o checkout no Android certificado. Compra e restauração não iniciadas no aparelho.

<a id="cp-368-r7-s25-aguarda-codigo-da-loja-ficticia-28112026"></a>

## CP 368 — S25 Ultra abriu a homologação e aguarda login da loja fictícia (28/11/2026)

- Em 28/11/2026, às 20h46, America/Sao_Paulo, R7. O APK ARM entregue pela Play no [CP 367](#cp-367-r7-apk-arm-instalado-s25-certificado-28112026) abriu no S25 Ultra. Foi solicitado novo código no fluxo normal de login da mesma loja fictícia de homologação. O app confirmou a solicitação e o conector de e-mail confirmou a chegada da mensagem. A tela foi deixada para o usuário informar o código diretamente no aparelho.
- Próximo passo é entrar na loja, recuperar o vínculo da instalação de teste se o limite do plano Gratuito aparecer e abrir o checkout no dispositivo certificado. O pagamento só será confirmado com aviso e cartão de teste. Compra e restauração seguem pendentes.

<a id="cp-369-r7-loja-ficticia-recuperada-s25-28112026"></a>

## CP 369 — Loja fictícia recuperada no Galaxy S25 Ultra (28/11/2026)

- Em 28/11/2026, às 20h49, America/Sao_Paulo, R7. Após o usuário informar o código do [CP 368](#cp-368-r7-s25-aguarda-codigo-da-loja-ficticia-28112026), o fluxo de recuperação confirmou um único vínculo da loja fictícia, pertencente ao emulador. O acesso foi transferido para o S25 Ultra e a mesma loja abriu online com zero vendas. O emulador perdeu o vínculo da loja fictícia.
- Próximo passo é verificar o checkout no S25 certificado e confirmar compra apenas com o cartão identificado pela Play como instrumento de teste. Compra e restauração seguem pendentes.

<a id="cp-370-r7-checkout-recusado-s25-certificado-28112026"></a>

## CP 370 — Play recusou o checkout também no S25 Ultra certificado (28/11/2026)

- Em 28/11/2026, às 20h50, America/Sao_Paulo, R7. O S25 Ultra certificado executou o APK ARM `versionCode=24` entregue pelo Compartilhamento interno e abriu Ajustes > Assinatura da loja fictícia do [CP 369](#cp-369-r7-loja-ficticia-recuperada-s25-28112026). O app exibiu Plano Gratuito e a oferta Pro a R$ 49,90. A Play abriu o checkout e mostrou `Esta versão do app não está configurada para faturamento pelo Google Play` antes de oferecer forma de pagamento. Após fechar a mensagem, a loja continuou no Gratuito. Nenhum pedido, cobrança ou restauração de compra válida.
- A mesma recusa foi reproduzida em Android físico certificado e em emulador com o APK interno. A falta de certificação do emulador não explica sozinha o erro. Próximo ensaio proposto é distribuir um AAB de homologação em faixa fechada adicional do Prisma PDV, restrita à publicadora, para usar a assinatura normal da Play. A criação e a publicação dessa faixa exigem autorização específica. O plano mensal segue ativo e o acesso da conta de serviço continua restrito ao Prisma PDV. [Faixas de teste da Play](https://support.google.com/googleplay/android-developer/answer/9845334).

<a id="cp-371-r7-depuracao-wifi-s25-interrompida-28112026"></a>

## CP 371 — Depuração Wi-Fi confirmada no S25, captura interrompida (28/11/2026)

- Em 28/11/2026, às 20h52, America/Sao_Paulo, R7. A pedido do usuário, o ADB confirmou o SM-S938B via Wi-Fi, com o APK de homologação instalado pela Play e o processo do Prisma PDV em execução. As categorias `BillingClient`, `ProxyBillingActivity` e `Finsky` foram preparadas para uma captura detalhada. O controle da interface foi interrompido pelo usuário antes de abrir outro checkout. Os três níveis de log foram restaurados e verificados.
- Permanece o resultado físico do [CP 370](#cp-370-r7-checkout-recusado-s25-certificado-28112026), sem pedido, cobrança ou restauração válida. Próximo passo, ao retomar, é capturar via Wi-Fi o retorno técnico da Play no S25 durante uma tentativa, sempre interrompendo o fluxo se o cartão de teste não aparecer.

<a id="cp-372-r7-adb-wifi-play-developer-error-5-s25-28112026"></a>

## CP 372 — ADB Wi-Fi capturou `DEVELOPER_ERROR` no checkout do S25 (28/11/2026)

- Em 28/11/2026, às 20h57, America/Sao_Paulo, R7. Usado exclusivamente ADB por Wi-Fi no Galaxy S25 Ultra `SM-S938B`. No APK interno ARM `versionCode=24` do [CP 367](#cp-367-r7-apk-arm-instalado-s25-certificado-28112026), o log confirmou conexão de faturamento com resultado `0`, consulta bem-sucedida de `prisma_pro_mensal`/`mensal` a BRL 49,90 por mês e abertura de `ProxyBillingActivity`. Antes de mostrar qualquer cartão, a Play apresentou a recusa do [CP 370](#cp-370-r7-checkout-recusado-s25-certificado-28112026). Ao dispensá-la, o processo do Prisma PDV registrou `Activity finished with resultCode 3 and billing's responseCode: 5` e voltou ao Plano Gratuito.
- O código oficial `5` é `DEVELOPER_ERROR`. Ele confirma a recusa do checkout após a consulta de catálogo, sem identificar sozinho a configuração ou o parâmetro responsável. Os níveis temporários de log foram restaurados e conferidos. Nenhum pedido ou cobrança, permissões sem ampliação. Compra e restauração continuam pendentes. Próximo experimento é validar um AAB de homologação assinado e distribuído pela Play em faixa fechada adicional, com acesso só pela publicadora, mediante autorização específica. [Códigos do Play Billing](https://developer.android.com/google/play/billing/errors#developer_error).

<a id="cp-373-r7-certificado-apk-s25-e-canais-confirmados-28112026"></a>

## CP 373 — Certificado do APK no S25 e canais de assinatura conferidos (28/11/2026)

- Em 28/11/2026, às 20h58, America/Sao_Paulo, R7. A leitura por ADB Wi-Fi e `apksigner` confirmou a assinatura válida da cópia instalada no S25. O SHA-256 do certificado corresponde à chave de teste interna registrada na Play, já verificada no [CP 355](#cp-355-r7-apk-homologacao-enviado-privadamente-28112026). O arquivo temporário do APK foi removido. O evento de checkout da Play confirmou a seleção da publicadora. A consulta HTTPS a `/assinatura/configuracao` retornou `google_play` em homologação e `disabled` em produção.
- O resultado preserva o diagnóstico do [CP 372](#cp-372-r7-adb-wifi-play-developer-error-5-s25-28112026). A instalação na Play está confirmada e a chave é a do Compartilhamento interno. A próxima comparação é um AAB de homologação de versão superior em faixa fechada adicional do Prisma PDV, restrita à publicadora. Ainda falta autorização para essa distribuição. Nenhuma compra ou restauração concluída.

<a id="cp-374-r7-faixa-adicional-autorizada-build-25-28112026"></a>

## CP 374 — Faixa fechada adicional autorizada e build 25 preparado (28/11/2026)

- Em 28/11/2026, America/Sao_Paulo, R7. O usuário autorizou o ensaio do [CP 373](#cp-373-r7-certificado-apk-s25-e-canais-confirmados-28112026) em faixa fechada adicional, limitada à publicadora. Em `scripts/build-android.ps1`, o AAB de Play Billing exige perfil de homologação e código explícito superior ao `24` do app. Foi selecionado `25` para o ensaio, sem mudar a versão base do repositório. O modo de gerar sem assinatura fica limitado a esse AAB, para assinatura posterior com a chave de upload.
- A análise sintática e três combinações inválidas de parâmetros passaram. Não há credencial de assinatura disponível no processo, e o build seguirá sem assinatura. Próximo passo é compilar e validar o AAB, assinar com a chave de upload e submeter apenas à faixa adicional. Nenhuma faixa ou permissão alterada.

<a id="cp-375-r7-aab-25-validado-aguarda-assinatura-28112026"></a>

## CP 375 — AAB de homologação 25 validado e pronto para assinatura (28/11/2026)

- Em 28/11/2026, às 21h16, America/Sao_Paulo, R7. O Gradle concluiu `bundleRelease` com sucesso e o `bundletool validate` passou no AAB do [CP 374](#cp-374-r7-faixa-adicional-autorizada-build-25-28112026). Confirmados `br.com.pdv.mobile`, `0.1.23 (25)`, ARM64/ARM32, `targetSdk 36`, permissão `com.android.vending.BILLING` e Play Billing `8.3.0`. A inspeção do bundle e do mapa confirmou a API de homologação. O bundle Hermes tem o mesmo SHA-256 do APK ARM anterior. Os 14 testes direcionados de ambiente e Play Billing passaram.
- Artefato `builds/pdv-homologacao-0.1.23-play-billing-vc25-aab-sem-assinatura.aab`, SHA-256 `64a0431d6295b4b41c43b994fdfa5ac1da273f3a28a08e41683e8ca8e15d222c`. `jarsigner -verify` confirmou que está sem assinatura. A chave de upload está no keystore local e a sessão não tem sua credencial. Foi solicitada assinatura ao titular no terminal local. Próximo passo é verificar a assinatura, selecionar apenas a publicadora na faixa fechada adicional e submeter o arquivo assinado. Sem alteração de faixa, implantação ou transação nesta etapa.

<a id="cp-354a-rotina-swaptest-aguarda-samsung-livre-28112026"></a>

## CP 354A — Rotina Swaptest aguarda Samsung livre (28/11/2026)

- Em 28/11/2026, às 19h27 (America/Sao_Paulo), R7, execução da rotina diária após [CP 265O](#cp-265o-fila-reconciliada-28112026). O ADB confirmou o Samsung SM-S938B conectado por Wi-Fi e acordado. Uma conversa do WhatsApp estava em primeiro plano; para evitar interromper possível uso ativo, o aparelho não foi manipulado.
- Nenhum aplicativo de parceiro foi testado, nenhuma prova enviada ou aprovada e nenhuma nova adesão comprovada nesta execução. O Play Console não foi consultado nesta rodada; a última contagem efetivamente confirmada neste fluxo era 11 em 27/11 às 23h08 [CP 265A](#cp-265a-console-11-e-prova-de-parceiro-aprovada-27112026), não um valor atual.
- Próximo passo: com o Samsung desbloqueado e livre, retomar os testes diários e as provas no Swaptest e verificar a contagem atual de participantes e os 14 dias no Console. A automação diária permanece ativa.

<a id="cp-356a-swaptest-prova-sandooq-aprovada-28112026"></a>

## CP 356A — Prova de abertura aprovada e resposta sobre a Turquia (28/11/2026)

- Em 28/11/2026, às 19h44 (America/Sao_Paulo), R7. Após o usuário liberar o Samsung no [CP 354A](#cp-354a-rotina-swaptest-aguarda-samsung-livre-28112026), o Swaptest abriu e mostrou 19/12 parceiros, 18 provas a enviar, seis capturas a aprovar e três mensagens não lidas. Nenhum novo pedido de swap estava visível. Os números são da plataforma, não contagem do Play Console.
- O parceiro fullman respondeu `Türkiye` a uma conversa anterior sobre indisponibilidade no país; a resposta não confirma instalação. A captura do parceiro user6182290, associado ao Sandooq, mostrava a tela inicial do Prisma PDV. Foi aprovada e o estado `Aprovado` conferido; a imagem comprova a abertura mostrada, não 14 dias contínuos.
- Próximo passo: testar os apps dos parceiros, revisar demais capturas e respostas e verificar a contagem no Play Console. A última contagem anteriormente confirmada era 11 em 27/11 às 23h08; não há novo valor neste registro.

<a id="cp-356b-swaptest-sandooq-chatapp-ryokomi-28112026"></a>

## CP 356B — Testes Sandooq e Ryokomi e revisão do ChatApp (28/11/2026)

- Em 28/11/2026, às 19h51 (America/Sao_Paulo), R7, continuação do [CP 356A](#cp-356a-swaptest-prova-sandooq-aprovada-28112026). Sandooq foi instalado pela Play, aberto e configurado em inglês; a tela seguinte solicita login Google e informa que a continuação implica aceite de termos. A navegação parou antes do login e do aceite; captura real enviada no Swaptest, com estado `Aguardando aprovação`.
- A captura do parceiro myname para ChatApp, dia 2, mostra a tela inicial do Prisma PDV e foi aprovada; a prova anterior do ChatApp também consta aprovada pelo parceiro. Isso comprova apenas a tela exibida, não o uso continuado.
- Ryokomi foi aberto e a apresentação avançou para a segunda tela; a captura real do dia 2 foi enviada e consta `Aguardando aprovação`. A prova do parceiro user7814984 para o dia 2 parece repetir a imagem do dia 1; ficou pendente de revisão, sem rejeição. Não houve login ou teste completo de funcionalidades.
- A contagem atual do Play Console não foi verificada nesta rodada. Prosseguir com as demais provas e capturas pendentes e conferir os participantes e o período de 14 dias no Console; 19 parceiros no Swaptest não demonstram adesão no Google Play.

<a id="cp-356c-play-console-minimo-atingido-28112026"></a>

## CP 356C — Play Console marca mínimo de participantes atingido (28/11/2026)

- Em 28/11/2026, às 19h53 (America/Sao_Paulo), R7, após [CP 356B](#cp-356b-swaptest-sandooq-chatapp-ryokomi-28112026), o painel oficial do Prisma PDV marcou como concluídos a publicação de versão de teste fechado e o requisito de pelo menos 12 testadores que aceitaram participar. A tela consultada não informou a contagem exata; a referência de 11 do [CP 265A](#cp-265a-console-11-e-prova-de-parceiro-aprovada-27112026) é anterior.
- O requisito de pelo menos 12 participantes continuamente por 14 dias permanece pendente e o botão de solicitar produção está desativado. Faixa Alpha ativa com versão 0.1.23 (24); a configuração mostra o grupo Swaptest. Não foi feita alteração no Console.
- Próximo passo: manter e apoiar os testadores, revisar e enviar provas reais restantes e acompanhar o requisito de 14 dias na Play, sem assumir que os parceiros do Swaptest equivalem à contagem do Console.

<a id="cp-356d-swaptest-azulejo-dia-dois-28112026"></a>

## CP 356D — Azulejo reaberto e prova do segundo dia enviada (28/11/2026)

- Em 28/11/2026, às 19h57 (America/Sao_Paulo), R7, após [CP 356C](#cp-356c-play-console-minimo-atingido-28112026), a fila Swaptest mostrava 16 provas a enviar, quatro provas de parceiros a revisar e duas mensagens não lidas antes deste envio.
- Colorir Azulejos & Talavera foi aberto no Samsung; o desenho anteriormente iniciado foi selecionado. Após um anúncio em tela cheia, o botão voltar permitiu chegar ao editor e selecionar outra cor. Toques no desenho não produziram mudança visível de preenchimento na captura inspecionada; não se declara pintura nova concluída. A captura real da tela do editor foi enviada para o dia 2 e confirmada como `Aguardando aprovação`.
- A prova recebida do parceiro permanece a revisar. Próximo passo: continuar as provas e revisões restantes e acompanhar a manutenção de pelo menos 12 participantes por 14 dias no Play Console.

<a id="cp-356e-swaptest-beleaf-e-revisoes-28112026"></a>

## CP 356E — Beleaf testado e duas provas revisadas (28/11/2026)

- Em 28/11/2026, às 20h34 (America/Sao_Paulo), R7, continuação do [CP 356D](#cp-356d-swaptest-azulejo-dia-dois-28112026). A captura do parceiro do Azulejo exibia a validação de e-mail inválido no Prisma PDV; foi aprovada, com estado confirmado. A captura do parceiro do Beleaf mostrava o formulário inicial de cadastro; também foi aprovada. As imagens comprovam as telas exibidas, não uso contínuo.
- Beleaf foi atualizado pela Google Play, aberto e teve uma sugestão adicionada à lista de frases, com resultado visível. A captura real foi enviada no Swaptest para o dia 2 e o estado `Aguardando aprovação` confirmado.
- Antes do envio do Beleaf, a fila mostrava 15 provas a enviar e, após a primeira aprovação, três capturas pendentes. Próximo passo: continuar as provas e revisões restantes; a manutenção de 12 participantes por 14 dias no Play ainda está pendente conforme [CP 356C](#cp-356c-play-console-minimo-atingido-28112026).

<a id="cp-356f-swaptest-paperink-dia-dois-28112026"></a>

## CP 356F — PaperInk testado e prova de disponibilidade revisada (28/11/2026)

- Em 28/11/2026, às 20h38 (America/Sao_Paulo), R7, após [CP 356E](#cp-356e-swaptest-beleaf-e-revisoes-28112026), PaperInk foi aberto no Samsung e novos traços foram desenhados no quadro. Captura real do resultado enviada para o dia 2; estado `Aguardando aprovação` confirmado.
- A captura recebida do parceiro Tomas mostra mensagem da Play de indisponibilidade no país, não instalação do Prisma PDV. Ficou pendente, sem rejeição. A conversa já continha orientação para entrar no grupo, aceitar o convite na mesma conta da Play e informar o país se persistisse; a resolução não foi confirmada.
- Antes deste envio, a fila indicava 14 provas a enviar e duas capturas para revisão. Próximo passo: continuar os demais testes, revisar as duas capturas pendentes e acompanhar o problema de disponibilidade.

<a id="cp-356g-burger-tycoon-menu-28112026"></a>

## CP 356G — Burger Tycoon: menu testado e prova enviada (28/11/2026)

- Em 28/11/2026, às 20h40 (America/Sao_Paulo), R7, após [CP 356F](#cp-356f-swaptest-paperink-dia-dois-28112026), Huss Burger Tycoon foi aberto e o menu `My Restaurant` consultado, exibindo o nível atual e os objetivos seguintes. A captura real do menu foi enviada como prova do dia 2; o Swaptest confirmou `Aguardando aprovação` e ainda aguardava a prova do parceiro.
- A navegação demonstrada não comprova compra ou avanço de nível. Antes deste envio a fila exibia 13 provas a enviar e duas capturas de parceiros a revisar. Próximo passo: prosseguir pelos demais apps e manter em revisão as evidências que não demonstram instalação ou parecem repetidas.

<a id="cp-356h-dragondoku-interrompido-samsung-28112026"></a>

## CP 356H — DragonDoku interrompido por mudança de tela (28/11/2026)

- Em 28/11/2026, às 20h43 (America/Sao_Paulo), R7, após [CP 356G](#cp-356g-burger-tycoon-menu-28112026), DragonDoku foi aberto e o tutorial respondeu à colocação do dragão, avançando para a instrução de marcar células. Durante as interações seguintes, a tela mudou inesperadamente para um aviso da Google Play de compartilhamento interno de apps desativado, alheio à rotina de parceiros.
- A interação foi interrompida para preservar possível uso concorrente. Nenhuma captura do DragonDoku foi enviada nesta rodada; a situação após a mudança de tela não foi verificada. Antes desse teste, a fila mostrava 12 provas a enviar e duas provas de parceiros pendentes.
- Próximo passo: quando o Samsung estiver livre, retomar DragonDoku, gerar e enviar prova real, prosseguir com os outros apps e revisar as duas capturas pendentes. A Play continua com requisito de 14 dias pendente conforme [CP 356C](#cp-356c-play-console-minimo-atingido-28112026).

<a id="cp-376-r7-aab-25-assinatura-reconferida-28112026"></a>

## CP 376 — AAB 25 reconferido e aguarda assinatura (28/11/2026)

- Em 28/11/2026 às 21h29, America/Sao_Paulo, R7. A inspeção de `builds/` encontrou apenas o AAB de homologação `0.1.23 (25)` sem assinatura do [CP 375](#cp-375-r7-aab-25-validado-aguarda-assinatura-28112026). O SHA-256 continua `64a0431d6295b4b41c43b994fdfa5ac1da273f3a28a08e41683e8ca8e15d222c`; `jarsigner -verify` confirmou `jar is unsigned`. A credencial de assinatura não está presente no processo.
- Próximo passo: aguardar o titular assinar localmente e salvar o AAB assinado, conferir assinatura e certificado de upload, enviar à faixa fechada adicional restrita à publicadora e retestar o checkout no S25 Ultra. A compra de teste e a restauração seguem pendentes.

<a id="cp-356i-swaptest-dragondoku-tutorial-concluido-28112026"></a>

## CP 356I — Tutorial do DragonDoku concluído, envio pendente (28/11/2026)

- Em 28/11/2026 às 21h31, America/Sao_Paulo, R7, continuação do [CP 356H](#cp-356h-dragondoku-interrompido-samsung-28112026). O Galaxy S25 Ultra foi observado na tela inicial antes de retomar o teste via ADB Wi-Fi. O DragonDoku aceitou a marcação por toque e arraste e a colocação dos dragões por toque duplo. O tabuleiro do tutorial foi resolvido e o botão `Start Game` apareceu.
- A captura do resultado foi salva em `builds/pdv-swaptest-dragondoku-dia2.png` e copiada à galeria do aparelho. A tela do Swaptest confirmou o dia 2 para DragonDoku. O seletor de fotos abriu, mas outro app ficou em primeiro plano antes da seleção. O envio e a revisão das duas capturas pendentes ainda não foram feitos.
- Próximo passo: com o S25 livre, selecionar a captura do tutorial concluído, confirmar no Swaptest o status do envio do dia 2 e revisar as provas pendentes. O período contínuo de 14 dias da Play segue pendente conforme [CP 356C](#cp-356c-play-console-minimo-atingido-28112026).

<a id="cp-377-r7-faixa-play-billing-homologacao-criada-28112026"></a>

## CP 377 — Faixa Play Billing Homologação criada (28/11/2026)

- Em 28/11/2026 às 21h33, America/Sao_Paulo, R7. O Play Console confirmou a criação da [faixa fechada adicional Play Billing Homologação](https://play.google.com/console/u/0/developers/6759171071905571011/app/4973135436296096319/tracks/4701293986236065627) no Prisma PDV, conforme autorização do [CP 374](#cp-374-r7-faixa-adicional-autorizada-build-25-28112026). A faixa está inativa, sem versão, testadores selecionados ou países configurados. A versão `0.1.23 (24)` segue disponível para os testadores selecionados da Alpha.
- O painel da Play confirmou novamente o mínimo de 12 adesões e mostrou pendentes os 14 dias contínuos, com a solicitação de produção desativada, conforme [CP 356C](#cp-356c-play-console-minimo-atingido-28112026).
- Próximo passo: receber o AAB `0.1.23 (25)` assinado localmente pelo titular, verificar a assinatura e a identidade do bundle, configurar a faixa adicional apenas para a publicadora e submeter o AAB. Checkout e restauração seguem pendentes no S25 Ultra.

<a id="cp-378-r7-faixa-billing-brasil-publicadora-28112026"></a>

## CP 378 — Faixa Play Billing preparada para a publicadora no Brasil (28/11/2026)

- Em 28/11/2026 às 21h38, America/Sao_Paulo, R7. Na [faixa fechada adicional Play Billing Homologação](https://play.google.com/console/u/0/developers/6759171071905571011/app/4973135436296096319/tracks/4701293986236065627) criada no [CP 377](#cp-377-r7-faixa-play-billing-homologacao-criada-28112026), foi salvo o Brasil como único país e a lista `Autor` como única seleção. A lista tem um membro e o endereço exibido pelo Console corresponde à conta publicadora. Após recarregar, a Play confirmou `Segmentados (1)`, Brasil, a lista `Autor` selecionada e as tarefas de países e testadores concluídas. A faixa continua inativa.
- A Visão geral da publicação mostrou três alterações pendentes, todas da faixa adicional: Brasil, desativação da sincronização de países com produção para a faixa adicional e lista `Autor`. Nenhuma alteração foi enviada para revisão e nenhum pacote foi publicado.
- Próximo passo: receber e verificar o AAB `0.1.23 (25)` assinado pelo titular, adicionar a versão à faixa, conferir novamente o conjunto de alterações e enviar para revisão. Depois da disponibilidade na Play, validar checkout e restauração de assinatura de teste no S25 Ultra.

<a id="cp-379-r7-play-app-signing-e-certificado-de-upload-verificados-28112026"></a>

## CP 379 — Play App Signing e certificado de upload verificados (28/11/2026)

- Em 28/11/2026 às 21h41, America/Sao_Paulo, R7. Em [Assinatura de apps no Play Console](https://play.google.com/console/u/0/developers/6759171071905571011/app/4973135436296096319/keymanagement), em Protegido com o Google Play, a Play mostrou a chave de distribuição gerenciada pelo Google e um certificado de upload distinto. O SHA-256 do certificado de upload corresponde ao manifesto e à leitura por `keytool` do AAB de produção `pdv-producao-0.1.23-aab.aab` (`br.com.pdv.mobile`, código `24`, `targetSdk 36`). O SHA-256 do arquivo também confere com seu manifesto e `jarsigner -verify` aprovou a assinatura.
- O Console mostrou a chave clássica de distribuição em uso com certificado SHA-256 `97:99:88:AC:6F:C9:08:9F:E5:4D:23:10:CF:E5:D0:B2:35:1C:50:00:4E:7B:0D:E9:22:F4:CE:57:1E:2C:56:4B`. Nenhuma configuração de chaves ou de publicação foi alterada. A conferência encerra o item de geração do AAB de produção e configuração da assinatura da Play no roadmap.
- Próximo passo: receber o AAB de homologação `0.1.23 (25)` assinado pelo titular, comparar seu certificado ao certificado de upload verificado e submetê-lo à faixa restrita do [CP 378](#cp-378-r7-faixa-billing-brasil-publicadora-28112026). Compra de teste e restauração ainda não foram demonstradas.

<a id="cp-356j-swaptest-s25-aguarda-desbloqueio-28112026"></a>

## CP 356J — Prova do DragonDoku no S25 aguarda desbloqueio (28/11/2026)

- Em 28/11/2026 às 23h16, America/Sao_Paulo, R7. Na retomada do [CP 356I](#cp-356i-swaptest-dragondoku-tutorial-concluido-28112026), o S25 Ultra estava conectado por ADB Wi-Fi e a captura do DragonDoku foi localizada em `Pictures/pdv-swaptest-dragondoku-dia2.png`, com o mesmo tamanho da cópia local. A tarefa do Swaptest voltou ao primeiro plano, mas o Android mostrou a tela de bloqueio e o seletor de fotos ficou interrompido. A estrutura da interface confirmou os controles de bloqueio. A captura segue sem envio e a fila de provas ainda não foi revisada.
- Próximo passo: com o aparelho desbloqueado e o Swaptest aberto, selecionar a captura do dia 2 e confirmar o status do envio. Na frente Billing, `jarsigner -verify` ainda confirma o AAB `0.1.23 (25)` sem assinatura e a próxima etapa continua sendo a assinatura local, como no [CP 379](#cp-379-r7-play-app-signing-e-certificado-de-upload-verificados-28112026).

<a id="cp-356k-swaptest-seletor-aberto-tela-suspensa-28112026"></a>

## CP 356K — Seletor do DragonDoku abriu e a tela voltou a suspender (28/11/2026)

- Em 28/11/2026 às 23h18, America/Sao_Paulo, R7. Com o desbloqueio informado pelo usuário, o S25 Ultra mostrou a página do DragonDoku no dia 2, com os três espaços de prova vazios. O primeiro espaço abriu o seletor do Android, vinculado à atividade do Swaptest, e o menu mostrou `Procurar…`. A tela entrou em suspensão antes de abrir Arquivos. A captura do [CP 356I](#cp-356i-swaptest-dragondoku-tutorial-concluido-28112026) continua disponível. Nenhum anexo ou revisão de prova foi transmitido.
- Próximo passo: com o Samsung desbloqueado e a tela ligada durante a sessão, localizar a captura na galeria ou em Arquivos, confirmar o envio e revisar as provas pendentes do Prisma PDV.

<a id="cp-356l-swaptest-dragondoku-dia-2-enviado-28112026"></a>

## CP 356L — Prova do dia 2 do DragonDoku enviada (28/11/2026)

- Em 28/11/2026 às 23h21, America/Sao_Paulo, R7. Após o usuário desbloquear o Galaxy S25 Ultra e autorizar o envio, a captura `pdv-swaptest-dragondoku-dia2.png` do tutorial concluído no [CP 356I](#cp-356i-swaptest-dragondoku-tutorial-concluido-28112026) foi localizada pelo nome em Arquivos. A miniatura anexada no Swaptest mostrou o tabuleiro resolvido.
- A prova foi enviada na página do DragonDoku, dia 2. Após o progresso de upload, o Swaptest mostrou `Aguardando aprovação`. A prova do parceiro ainda aguardava envio nessa página. O próximo passo é revisar a fila de provas recebidas do Prisma PDV, sem confundir o estado do Swaptest com a contagem de teste fechado da Play.

<a id="cp-356m-swaptest-ryokomi-aprovado-paperink-pendente-28112026"></a>

## CP 356M — Ryokomi aprovado e PaperInk mantido pendente (28/11/2026)

- Em 28/11/2026 às 23h26, America/Sao_Paulo, R7, após o envio do [CP 356L](#cp-356l-swaptest-dragondoku-dia-2-enviado-28112026), a fila do Swaptest no Galaxy S25 Ultra mostrava duas provas recebidas. A comparação em tela cheia da prova do Ryokomi mostrou a mesma página inicial do Prisma PDV em duas capturas diferentes: 27/11 às 16h42 no dia 1 e 28/11 às 21h38 no dia 2, conforme os relógios das próprias capturas. Isso comprova nova abertura e resolve a suspeita de repetição do [CP 356B](#cp-356b-swaptest-sandooq-chatapp-ryokomi-28112026).
- O usuário autorizou aprovar a prova do dia 2 do Ryokomi. O detalhe mostrou `Aprovado` e, após atualizar a fila, ela deixou de aparecer entre as provas para aprovação. A prova do PaperInk foi aberta e ainda exibe a mensagem da Play `This item isn't available in your country`, conforme [CP 356F](#cp-356f-swaptest-paperink-dia-dois-28112026). Ficou pendente por falta de evidência de instalação ou abertura. Não houve rejeição nem mensagem ao parceiro.
- A fila atualizada mostrou uma prova para aprovação, PaperInk, e 12 provas próprias a enviar. Próximo passo: acompanhar a aprovação da prova enviada do DragonDoku, a disponibilidade do Prisma PDV para o parceiro do PaperInk e o período contínuo no Play Console. A revisão de capturas no Swaptest não altera o requisito de 14 dias da Play.

<a id="cp-380-r7-assinador-aab-25-aguarda-titular"></a>

## CP 380 — Assinador do AAB 25 aberto para o titular

- Em 28/11/2026 às 23h34, America/Sao_Paulo, R7. Na retomada do [CP 379](#cp-379-r7-play-app-signing-e-certificado-de-upload-verificados-28112026), foi localizado o keystore local do Prisma PDV. A listagem do keystore PKCS12 confirmou uma entrada de chave privada com alias `pdv-upload`. O SHA-256 do AAB de origem `0.1.23 (25)` confere com o [CP 375](#cp-375-r7-aab-25-validado-aguarda-assinatura-28112026).
- Foi aberto um processo local interativo do `jarsigner` para o titular digitar a senha no prompt. O processo estava ativo após a inicialização. A saída esperada é `builds/pdv-homologacao-0.1.23-play-billing-vc25-assinado.aab`. Próximo passo: validar a assinatura, o certificado de upload e o conteúdo do pacote após o processo concluir, então submeter somente à faixa fechada adicional do [CP 378](#cp-378-r7-faixa-billing-brasil-publicadora-28112026). O teste físico de compra e restauração segue pendente.

<a id="cp-381-r7-aab-25-assinado-e-verificado"></a>

## CP 381 — AAB 25 assinado e verificado

- Em 28/11/2026 às 23h37, America/Sao_Paulo, R7. O assinador do [CP 380](#cp-380-r7-assinador-aab-25-aguarda-titular) gerou `builds/pdv-homologacao-0.1.23-play-billing-vc25-assinado.aab` (49.688.624 bytes, SHA-256 `fe24660fa98d58ecfd19f9ed5a99d9a9e2932bd7780e6997828daeed1149bfa9`). `jarsigner -verify` confirmou a assinatura e `keytool` confirmou o mesmo certificado de upload registrado na Play no [CP 379](#cp-379-r7-play-app-signing-e-certificado-de-upload-verificados-28112026).
- O `bundletool validate` passou e o manifesto confirmou `br.com.pdv.mobile`, `0.1.23 (25)`, `targetSdk 36` e `com.android.vending.BILLING`. A comparação encontrou os mesmos hashes em todas as 1.179 entradas de conteúdo do AAB de origem do [CP 375](#cp-375-r7-aab-25-validado-aguarda-assinatura-28112026), excluindo o manifesto JAR e os arquivos da assinatura.
- Próximo passo: enviar este AAB somente à faixa fechada `Play Billing Homologação` do [CP 378](#cp-378-r7-faixa-billing-brasil-publicadora-28112026), conferir a lista de alterações antes da submissão e aguardar a Play disponibilizar a versão. Compra e restauração continuam pendentes.

<a id="cp-382-r7-rascunho-25-aberto-upload-sem-confirmacao"></a>

## CP 382 — Rascunho 25 aberto, upload sem confirmação

- Em 28/11/2026 às 23h43, America/Sao_Paulo, R7. Foi aberto o [rascunho da faixa Play Billing Homologação](https://play.google.com/console/u/0/developers/6759171071905571011/app/4973135436296096319/tracks/4701293986236065627/releases/1/prepare) e selecionado somente o AAB assinado e verificado no [CP 381](#cp-381-r7-aab-25-assinado-e-verificado). O seletor aceitou a seleção local. O controle do Chrome foi interrompido antes que fosse possível confirmar o recebimento do pacote pelo Console. A versão não foi submetida à revisão.
- Consulta por ADB ao Galaxy S25 Ultra confirmou `br.com.pdv.mobile` `0.1.23 homologação ARM (24)`, instalado pela Play. Ainda não há instalação do código 25, compra ou restauração comprovadas.
- Próximo passo: reabrir o rascunho da faixa adicional, confirmar se a Play já lista o código 25 e só reenviar o arquivo se ele estiver ausente. Conferir o conjunto de mudanças da faixa restrita antes de enviar para revisão.

<a id="cp-382a-r5-lanterna-camera"></a>

## CP 382A — Lanterna do leitor só é oferecida com a câmera ativa

- Em 28/11/2026, America/Sao_Paulo, R5, F01-h. Corrigida em `apps/mobile/src/componentes/Scanner.tsx` a pendência do [CP 146](#cp-20261116-146-0113-corrige-selo-da-camera-e-reabertura-dos-dados-verificada-no-samsung). A câmera, o botão e o indicador da lanterna agora usam a mesma condição de permissão, primeiro plano, pausa e digitação.
- Validação local em `apps/mobile/test/scannerCiclo.test.ts` com 4 de 4 testes aprovados, incluindo alternância da lanterna, perda de primeiro plano, permissão negada e erro ao montar a câmera. Alteração sem commit. Próximo passo físico é repetir a leitura e a alternância da lanterna em um APK que contenha a correção. O aceite no aparelho segue pendente.

<a id="cp-382b-r5-permissoes-android"></a>

## CP 382B — Permissões verificadas no manifesto final do APK e do AAB

- Em 28/11/2026, America/Sao_Paulo, R5, F01-g do [CP 150](#cp-20261116-150-m1-testes-automatizados-do-piloto-no-ci-e-0114-sem-aparelho). O build Android passa ao verificador de release as permissões extraídas pelo aapt do APK ou pelo bundletool do AAB. O verificador exige a câmera e reprova as permissões bloqueadas no app.json, incluindo gravação de áudio, armazenamento amplo e biometria.
- Validação local. A leitura direta do APK de homologação Play Billing 0.1.23 (24) e do AAB assinado 0.1.23 (25) do [CP 381](#cp-381-r7-aab-25-assinado-e-verificado) encontrou oito permissões em cada pacote. Ambos passaram. Os 10 testes de scripts/test/operacao.test.mjs passaram, incluindo controles negativos para câmera ausente e seis permissões proibidas. A sintaxe do build PowerShell passou. Na continuação do [CP 382A](#cp-382a-r5-lanterna-camera), a suíte do leitor passou novamente após ajustar o acesso aos componentes no teste.
- Alterações locais sem commit. Próximo passo é exercitar a verificação durante a geração do próximo candidato e repetir a checagem física da lanterna nesse APK. Os binários inspecionados foram gerados antes da correção do leitor.

<a id="cp-384-r7-falha-controle-com-rascunho-em-primeiro-plano"></a>

## CP 384 — Rascunho em primeiro plano e submissão não confirmada

- Em 28/11/2026 às 23h56, America/Sao_Paulo, R7. O usuário confirmou que abriu em primeiro plano o [rascunho da faixa Play Billing Homologação](https://play.google.com/console/u/0/developers/6759171071905571011/app/4973135436296096319/tracks/4701293986236065627/releases/1/prepare). Os controles da aba e da janela retornaram falha de conexão, inclusive na tentativa de transferir a aba. O estado do pacote `0.1.23 (25)` na interface e a submissão continuam sem confirmação independente.
- Próximo passo: confirmar o código 25 em Pacotes de apps e submeter para revisão somente as mudanças da faixa de homologação, conforme [CP 378](#cp-378-r7-faixa-billing-brasil-publicadora-28112026). A revisão, a disponibilidade no S25 Ultra e os testes de compra e restauração dependem dessa confirmação. O AAB assinado e validado está no [CP 381](#cp-381-r7-aab-25-assinado-e-verificado).

<a id="cp-382c-r5-troco-fechamento"></a>

## CP 382C — Troco do fechamento com máscara e teclado monetário

- Em 28/11/2026, America/Sao_Paulo, R5. A pendência do [CP 130](#cp-20261110-130-fechamento-relatado-e-reinicios-explicados) foi corrigida em `apps/mobile/src/telas/caixa/FecharCaixa.tsx`. O operador edita o troco no teclado monetário já usado no app. A tela exibe duas casas decimais e mantém o valor em centavos até confirmar o fechamento. Os atalhos para manter o troco inicial e zerar a gaveta usam a mesma representação.
- Validação local. Em `apps/mobile/test/caixaTelas.test.ts`, uma contagem de R$ 9,50 e um troco de R$ 2,50 chegaram ao fechamento como 950 e 250 centavos. Os atalhos exibiram 7,15 e 0,00. Passaram os 26 testes selecionados do mobile em cinco arquivos e o typecheck oficial do workspace com TypeScript 6.0.3. Uma chamada com o TypeScript 5.9.3 da raiz apresentou incompatibilidades de URL em três arquivos fora da alteração. Os 10 testes operacionais também passaram.
- Sem commit, build novo ou aceite em aparelho. Próximo passo é conferir no Android a edição do troco e os dois atalhos junto ao reteste da lanterna do [CP 382A](#cp-382a-r5-lanterna-camera), no próximo APK que incorporar as correções.

<a id="cp-385-r7-billing-regressao-api-s25-preparado"></a>

## CP 385 — Billing validado localmente e instalação no S25 pendente

- Em 29/11/2026 às 00h01, America/Sao_Paulo, R7. A API externa de homologação respondeu `ok` em `/saude` e retornou `google_play`, `br.com.pdv.mobile` e `prisma_pro_mensal` em `/assinatura/configuracao`. A regressão direcionada somou 33 testes locais aprovados: 23 em `apps/api/test/assinaturaGooglePlay.test.ts` e `configuracao.test.ts`, 10 em `apps/mobile/test/playBillingNativoPlugin.test.ts` e `playBillingOfertaTela.test.ts`. A suíte de assinatura usa verificador simulado.
- Via ADB Wi-Fi, o Galaxy S25 Ultra foi identificado e a Play Store estava instalada. O perfil principal já não tinha o pacote `br.com.pdv.mobile`, diferente da versão 24 verificada no [CP 382](#cp-382-r7-rascunho-25-aberto-upload-sem-confirmacao). Nenhuma instalação ou remoção foi executada. Quando o código 25 ficar disponível, poderá ser feita uma instalação pela Play no perfil principal.
- O AAB assinado mantém o SHA-256 do [CP 381](#cp-381-r7-aab-25-assinado-e-verificado). A tentativa de recuperar o controle do Chrome falhou novamente antes de mostrar o rascunho. A conta de serviço documentada no [CP 342](#cp-342-r7-permissao-financeira-reaplicada-no-prisma-28112026) tem leitura e permissões de pedidos e assinaturas, sem publicação em faixa de teste. A [documentação de concorrência da API Publishing](https://developers.google.com/android-publisher/concurrency-considerations) também indica que confirmar uma edição pela API pode incluir mudanças pendentes do Console. Nenhum envio foi confirmado e nenhuma permissão externa foi alterada.
- Próximo passo: conferir o código 25 no rascunho e enviar somente a faixa Play Billing Homologação para revisão, como no [CP 384](#cp-384-r7-falha-controle-com-rascunho-em-primeiro-plano). Depois, instalar pela Play com a conta testadora, comprar com o instrumento explicitamente identificado como de teste e conferir a restauração e a confirmação pela API.

<a id="cp-385a-rotina-swaptest-aguarda-samsung-livre-29112026"></a>

## CP 385A — Rotina Swaptest aguarda Samsung livre (29/11/2026)

- Em 29/11/2026, às 22h09 (America/Sao_Paulo), R7, execução da rotina diária. O Samsung S25 Ultra foi localizado e reconectado à depuração Wi-Fi previamente autorizada. A leitura do estado mostrou o aparelho acordado e o WhatsApp em primeiro plano; por possível uso ativo, nenhuma interação de tela foi realizada.
- Nenhum app de parceiro foi testado, nenhuma prova enviada ou aprovada e nenhuma nova adesão verificada nesta execução. Não houve consulta atual ao Play Console. No [CP 356C](#cp-356c-play-console-minimo-atingido-28112026), em 28/11, a Play marcava o mínimo de 12 participantes como atingido e o requisito de 14 dias como pendente; não é confirmação atual.
- Próximo passo: com o Samsung livre e desbloqueado, retomar os compromissos de teste, conferir provas e mensagens do Swaptest e verificar a situação atual no Console. A rotina diária permanece ativa.

<a id="cp-385b-swaptest-duas-provas-29112026"></a>

## CP 385B — Duas provas de parceiros aprovadas (29/11/2026)

- Em 29/11/2026, às 22h20 (America/Sao_Paulo), R7, após o usuário liberar o Samsung no [CP 385A](#cp-385a-rotina-swaptest-aguarda-samsung-livre-29112026), o Swaptest mostrou 19 parceiros, 19 provas a enviar, cinco capturas para revisão e dois avisos de mensagens; nenhum pedido novo visível.
- A imagem do parceiro Sandooq, dia 2, mostrava a tela de entrada do Prisma PDV; a imagem do parceiro Ryokomi, dia 3, mostrava a tela inicial do app. Ambas foram aprovadas e o estado confirmado. As imagens evidenciam as telas, não a continuidade por 14 dias.
- Próximo passo: continuar revisando capturas e testar apps dos parceiros, enviar somente evidência real e conferir o Play Console. Contagem de parceiros Swaptest não equivale à contagem de participantes da Play.

<a id="cp-385c-ryokomi-dia-tres-29112026"></a>

## CP 385C — Ryokomi navegado e prova do dia 3 enviada (29/11/2026)

- Em 29/11/2026, às 22h22 (America/Sao_Paulo), R7, continuação do [CP 385B](#cp-385b-swaptest-duas-provas-29112026). O Ryokomi abriu no Samsung e sua apresentação foi avançada até a terceira tela, sobre compartilhar viagens. A captura real foi enviada no Swaptest para o dia 3 e está `Aguardando aprovação`; a prova do parceiro aparece `Aprovado`.
- O teste cobre a apresentação, sem login nem validação de uma viagem real. Próximo passo: revisar as demais capturas e testar os outros apps, acompanhando o requisito de 14 dias no Play Console.

<a id="cp-385d-swaptest-beleaf-revisoes-29112026"></a>

## CP 385D — Beleaf testado e duas capturas aprovadas (29/11/2026)

- Em 29/11/2026, às 22h26 (America/Sao_Paulo), R7, após [CP 385C](#cp-385c-ryokomi-dia-tres-29112026), foram aprovadas e confirmadas as provas do dia 3 dos parceiros Azulejo e Beleaf. As imagens exibiam, respectivamente, formulário de cadastro e tela de entrada do Prisma PDV; não comprovam uso contínuo.
- Beleaf foi aberto e a opção de exibir outras ideias alterou as sugestões visíveis. Captura real do resultado enviada para o dia 3; Swaptest confirmou `Aguardando aprovação`. A seleção da imagem foi verificada no seletor antes de enviar.
- Próximo passo: revisar a prova restante, testar os demais apps e acompanhar o teste fechado no Console. Antes deste lote a fila mostrava 18 provas a enviar e três capturas de parceiros.

<a id="cp-385e-paperink-dia-tres-29112026"></a>

## CP 385E — PaperInk testado e nova prova de parceiro aprovada (29/11/2026)

- Em 29/11/2026, às 22h30 (America/Sao_Paulo), R7, após [CP 385D](#cp-385d-swaptest-beleaf-revisoes-29112026), a prova do dia 3 do parceiro PaperInk foi ampliada: mostrava a tela inicial do Prisma PDV. Foi aprovada e o estado confirmado. A imagem do dia anterior mostrava indisponibilidade na Play; a imagem atual não esclarece a causa ou como o acesso foi obtido.
- PaperInk foi aberto e um retângulo novo desenhado no quadro existente. A captura real foi enviada como prova do dia 3 e está `Aguardando aprovação`. O filtro mostrava uma captura de parceiro pendente antes desta aprovação.
- Próximo passo: verificar a fila atualizada, continuar os demais apps e conferir os participantes e os 14 dias no Console. Não se infere participação contínua a partir de capturas isoladas.

<a id="cp-385f-console-12-um-dia-29112026"></a>

## CP 385F — Play Console indica 12 testadores há um dia (29/11/2026)

- Em 29/11/2026, às 22h31 (America/Sao_Paulo), R7, após atualização da página oficial do Prisma PDV, o Play Console informou `12 testadores estão participando continuamente há 1 dia`. O requisito de 12 participantes aceitos consta concluído; a manutenção por 14 dias permanece pendente e o botão de solicitar produção está desativado.
- Esta é a contagem e a duração exibidas pela Play na consulta, distintas dos 19 parceiros mostrados pelo Swaptest. Nenhuma mudança foi feita no Console. Próximo passo: manter os participantes, testar os demais apps e acompanhar diariamente o contador oficial.

<a id="cp-385g-burger-controle-dia-tres-29112026"></a>

## CP 385G — Controle do Burger Tycoon testado no dia 3 (29/11/2026)

- Em 29/11/2026, às 22h34 (America/Sao_Paulo), R7, após [CP 385F](#cp-385f-console-12-um-dia-29112026), Burger Tycoon foi aberto e o modo de controle `1 Hand` selecionado; o jogo exibiu confirmação e instruções. A captura real foi registrada e a opção anterior `2 Hand` selecionada de volta.
- A prova do dia 3 foi enviada e está `Aguardando aprovação`; a prova do parceiro ainda não havia sido enviada. A fila, antes deste envio, mostrava 16 provas próprias a enviar e nenhuma captura aguardando revisão.
- Próximo passo: continuar os demais testes e acompanhar o contador oficial de 12 testadores por 14 dias; no [CP 385F](#cp-385f-console-12-um-dia-29112026) a Play exibia um dia contínuo.

<a id="cp-385h-chatapp-login-dia-tres-29112026"></a>

## CP 385H — ChatApp atualizado e navegação de login testada (29/11/2026)

- Em 29/11/2026, às 22h39 (America/Sao_Paulo), R7, após [CP 385G](#cp-385g-burger-controle-dia-tres-29112026), ChatApp foi atualizado pela Google Play e aberto. A navegação do cadastro para a tela de login foi executada; não houve cadastro, autenticação ou teste de mensagens.
- A captura real da tela de login foi enviada para o dia 3 e confirmada como `Aguardando aprovação`; o parceiro ainda não havia enviado prova. Antes deste envio, a fila mostrava 15 provas a enviar e nenhuma captura aguardando revisão.
- Próximo passo: continuar os testes e provas restantes; manter participantes e acompanhar o prazo oficial de 14 dias no Console.

<a id="cp-385i-dragondoku-nivel-um-29112026"></a>

## CP 385I — Primeiro nível de DragonDoku concluído (29/11/2026)

- Em 29/11/2026, às 22h42 (America/Sao_Paulo), R7, após [CP 385H](#cp-385h-chatapp-login-dia-tres-29112026), DragonDoku foi aberto e o nível 1 resolvido segundo as regras da grade; o jogo exibiu os quatro dragões, pontuação 3900 e mensagem de sucesso.
- A captura real do tabuleiro concluído foi enviada para o dia 3 e o Swaptest confirmou `Aguardando aprovação`. A prova do parceiro ainda não havia sido enviada. Antes deste envio, 14 provas próprias estavam pendentes e nenhuma captura de parceiro aguardava revisão.
- Próximo passo: continuar os testes restantes e acompanhar os 12 participantes pelo período exigido no Play Console.

<a id="cp-385j-arrow-nivel-dois-29112026"></a>

## CP 385J — Arrow Puzzle: nível 2 concluído e prova enviada (29/11/2026)

- Em 29/11/2026, às 22h46 (America/Sao_Paulo), R7, após [CP 385I](#cp-385i-dragondoku-nivel-um-29112026), o usuário pediu o envio das provas necessárias de hoje. A fila mostrava 13 provas a enviar e nenhuma captura de parceiro para revisar.
- Arrow Puzzle foi aberto e o nível 2 concluído; o jogo exibiu três estrelas e 250 pontos. A captura real foi enviada para o dia 3; o Swaptest confirmou `Aguardando aprovação` e aguardava a prova do parceiro.
- Próximo passo: percorrer os demais apps, resolver ou registrar bloqueios e confirmar cada envio. Sandooq solicita login e aceite de termos e Minik solicita aceite de termos, conforme registros anteriores; não se presume consentimento.

<a id="cp-385k-nonstop-partida-29112026"></a>

## CP 385K — Non Stop Ball: partida iniciada e prova enviada (29/11/2026)

- Em 29/11/2026, às 22h50 (America/Sao_Paulo), R7, após [CP 385J](#cp-385j-arrow-nivel-dois-29112026), Non Stop Ball foi reaberto. Após publicidade, a opção `Ir para o app` retornou ao jogo; o nível 1 foi iniciado, a bola lançada e pontuação 100 observada.
- A captura real da partida foi enviada no Swaptest para o dia 3 e consta `Aguardando aprovação`; o parceiro ainda não tinha enviado prova. O problema anterior de anúncio sem saída não foi reproduzido nessa tentativa, sem concluir que esteja corrigido em todos os casos.
- Próximo passo: continuar a fila dos demais apps, preservando a distinção entre partida iniciada e nível concluído.

<a id="cp-385l-azulejo-captura-aguarda-envio-29112026"></a>

## CP 385L — Azulejo testado; envio interrompido por mudança de tela (29/11/2026)

- Em 29/11/2026, às 22h55 (America/Sao_Paulo), R7, após [CP 385K](#cp-385k-nonstop-partida-29112026), Colorir Azulejos foi aberto e um segundo desenho selecionado. Após anúncio, o controle superior retornou ao editor; o centro do desenho foi preenchido em azul. A captura real foi salva em `Pictures/swap-azulejo-20261129.png` no Samsung.
- Ao iniciar a seleção da prova, a tela mudou inesperadamente e depois exibiu as configurações rápidas em orientação horizontal. A interação foi interrompida para preservar possível uso concorrente. A captura não foi confirmada como anexada ou enviada; a prova do Azulejo permanece pendente até confirmação. Antes do envio do Non Stop Ball havia 12 provas a enviar; não foi obtida contagem atualizada após ele.
- Próximo passo: quando o aparelho estiver livre, anexar a captura do Azulejo, confirmar o envio e prosseguir pelos demais aplicativos e bloqueios. Nenhuma compra foi feita; um toque no anúncio abriu acidentalmente o AliExpress, do qual se retornou ao jogo.

<a id="cp-385m-swaptest-samsung-bloqueado-30112026"></a>

## CP 385M — Rotina aguarda desbloqueio do Samsung (30/11/2026)

- Em 30/11/2026, às 00h13 (America/Sao_Paulo), R7, após [CP 385L](#cp-385l-azulejo-captura-aguarda-envio-29112026), o usuário solicitou conferir a fila de hoje, enviar a prova do Azulejo e continuar os testes. O Samsung respondeu por ADB Wi-Fi; a abertura do Swaptest exibiu contadores zerados durante o carregamento, mas antes da confirmação o aparelho entrou em tela de bloqueio e repouso. Os zeros não foram tratados como fila confirmada.
- A captura real `Pictures/swap-azulejo-20261129.png` continua no aparelho. Nenhuma prova foi enviada nem app de parceiro testado nesta tentativa. Não foi consultado o estado atual do Play Console.
- Próximo passo: após desbloqueio, conferir a fila carregada, selecionar o dia correspondente à captura do Azulejo de 29/11 e enviar se a plataforma permitir; testar e registrar honestamente os demais apps.

<a id="cp-385n-azulejo-dia-tres-enviado-30112026"></a>

## CP 385N — Prova salva do Azulejo enviada (30/11/2026)

- Em 30/11/2026, às 00h22 (America/Sao_Paulo), R7, após o usuário desbloquear o Samsung no [CP 385M](#cp-385m-swaptest-samsung-bloqueado-30112026), o Swaptest carregou com 14 provas a enviar, zero capturas a aprovar, duas mensagens não lidas e 19 parceiros; sem novos pedidos visíveis.
- O compromisso do Azulejo ainda estava no dia 3. A captura real de 29/11 às 22h54, produzida no [CP 385L](#cp-385l-azulejo-captura-aguarda-envio-29112026), foi selecionada e enviada para esse dia. Swaptest confirmou `Aguardando aprovação`; a prova do parceiro já estava aprovada. A imagem documenta a ação de 29/11, não um teste novo de 30/11.
- Próximo passo: verificar a fila atualizada e testar os demais apps acessíveis, enviando apenas capturas reais e distinguindo dias e limitações.

<a id="cp-386-console-ficha-homologacao"></a>

## CP 386 — Configuração da faixa e declarações verificadas

- 30/11/2026 (America/Sao_Paulo), R7. O painel do Prisma PDV exibiu 12 testadores há um dia, com o pedido de produção desabilitado. Na visão de publicação havia três alterações relativas à faixa fechada Play Billing Homologação: Brasil, distribuição independente da produção e lista Autor. Publicação gerenciada desativada. A área Conteúdo do app exibiu dez declarações concluídas e nenhuma em Precisa de atenção.
- O roteiro `docs/play-console-teste-fechado.md` foi atualizado após conferir a documentação do leitor ML Kit e os AABs 24 e 25. Dez imagens locais passaram na conferência de formato e dimensões. A política, os termos e a exclusão responderam HTTP 200. A produção informou cobrança desativada. O texto público de privacidade e as respostas sobre telemetria exigem conciliação com o SDK. Conta de revisão e conteúdo dos formulários ainda exigem verificação.
- S25 Ultra localizado via ADB, Android 17, sem br.com.pdv.mobile no perfil principal. Versão 26 em preparação para a faixa restrita que sucede o trabalho do CP 385. Próximo passo é verificar assinatura e pacote, integrar o AAB no rascunho, revisar as mudanças e validar no aparelho. Nenhum envio, instalação ou aceite do usuário registrado neste lote.

<a id="cp-385o-motu-retorno-envio-sem-confirmacao-30112026"></a>

## CP 385O — Motu Patlu retestado; envio sem confirmação (30/11/2026)

- Em 30/11/2026, às 00h29 (America/Sao_Paulo), R7, após [CP 385N](#cp-385n-azulejo-dia-tres-enviado-30112026), o Motu Patlu abriu e, após o anúncio, exibiu o catálogo. Ao tocar um vídeo, a tela retornou à Play; reprodução não foi confirmada e a causa não foi determinada.
- Uma captura real do catálogo foi selecionada e o comando de envio da prova do dia 3 foi acionado. Antes de confirmar o estado, a tela mudou para outro aplicativo em primeiro plano; a interação foi interrompida para preservar possível uso concorrente. O envio permanece sem confirmação e não deve ser repetido antes de verificar o estado no Swaptest.
- Próximo passo: quando o Samsung estiver livre, conferir o estado da prova Motu, relatar ao parceiro a limitação observada se ainda necessário e continuar os demais testes. A fila indicava 13 provas a enviar após o envio confirmado do Azulejo, antes desta tentativa.

<a id="cp-387-rascunho-26-exportacao"></a>

## CP 387 — Rascunho 26 salvo e exportação de Segurança dos dados conciliada

- 30/11/2026 (America/Sao_Paulo), R7, continuação do CP 386. O rascunho da faixa Play Billing Homologação foi aberto e não exibia pacote anexado. Na página da versão foram salvos nome `0.1.23 (26) – Homologação Play Billing` e notas pt-BR sobre teste de assinatura, lanterna e troco. A Play exibiu confirmação de salvamento. Upload e submissão permanecem pendentes.
- A exportação original da declaração tem 782 registros. Diagnósticos já incluíam análise. O arquivo `builds/play-store/data-safety-prisma-revisado.csv` acrescenta a finalidade de análise a IDs do dispositivo e outros identificadores. O SHA-256 do derivado é `76fed3ecb99b3bbec89bb46455e72b6ad1436cf8c364316d4dc183b7bfebdddb`. Próximo passo é importar, verificar a prévia, confirmar a assinatura do AAB e testar a entrega no S25.

<a id="cp-388-politica-privacidade-revisada"></a>

## CP 388 — Política de privacidade atualizada nos fontes

- 30/11/2026 (America/Sao_Paulo), R7, continuação do CP 387. O texto de `packages/shared/src/suporte.ts` e a rota `apps/api/src/rotas/paginasPublicas.ts` descrevem os identificadores, a telemetria do ML Kit e o tratamento de compras ou restaurações nas versões com assinatura. A compatibilidade dos pedidos de suporte com a API atual foi preservada. Duas suítes de páginas públicas e suporte passaram em 11 testes. O texto revisado também foi identificado no bundle Hermes da compilação do código 26.
- A URL pública de privacidade ainda serve a revisão anterior. O Console confirmou o upload do arquivo CSV revisado ao formulário. A gravação definitiva e o envio para análise ainda exigem confirmação. Próximo passo é validar a prévia da Play e a disponibilização da política pública. A compilação nativa e o teste no S25 prosseguem em etapas próprias.

<a id="cp-389-console-interrompido"></a>

## CP 389 — Controle do Console interrompido pelo usuário

- 30/11/2026 (America/Sao_Paulo), R7, continuação dos CP 386 a 388. O Chrome exibiu que o upload do CSV de Segurança dos dados foi concluído e abriu a confirmação de importação. A gravação final do formulário não foi comprovada. O usuário interrompeu o controle do computador com Esc. A aba do rascunho havia confirmado as notas e o nome da versão 26.
- Antes da interrupção, a compilação nativa havia alcançado armeabi-v7a. O bundle Hermes incluía o texto revisado e passaram 22 testes mobile, dez operacionais e o typecheck mobile. Não foi confirmado um AAB 26 assinado, anexado ou submetido. O S25 estava com outro aplicativo em uso e não se obteve validação física desta versão. Próximo passo é conferir os artefatos da compilação, assinar com a chave de upload, verificar os estados do rascunho e do formulário e retomar o S25 quando liberado. A publicação da política na API continua pendente.

<a id="cp-390-aab-26-validado"></a>

## CP 390 — Build 26 concluída e verificada localmente

- 30/11/2026, por volta de 00h45 (America/Sao_Paulo), R7. Atualiza o estado da compilação do CP 389. Gradle e o verificador de release concluíram a geração de `builds/pdv-homologacao-0.1.23-play-billing-vc26-aab-sem-assinatura.aab`, SHA-256 `6f5f8a72cab45a80f0de99e0f111c43ab8c6c3c2a772f2d8479e2b4a32d81d1d`. Código 26, host de homologação, oito permissões e 1.899 fontes do mapa conferidos. O bundle Hermes contém a revisão de privacidade e tem SHA-256 `9f08143459f7e31b2aa19b9e6e1f4025f45a17903d3005f3a245798659979d7e`.
- Assinatura da chave de upload, anexo no rascunho, submissão e validação da versão física ainda pendentes. O APK irmão não foi iniciado. Próximo passo é a assinatura local pelo titular e a verificação do certificado antes do upload na faixa restrita. Nenhuma aprovação externa ou do usuário registrada para essa build.

<a id="cp-391-assinador-26"></a>

## CP 391 — Assinador da versão 26 aberto para o titular

- 30/11/2026, 01h23 (America/Sao_Paulo), R7. O titular autorizou retomar após o CP 390. O SHA-256 do AAB sem assinatura coincide com o CP 390 e o assinador local foi aberto com o keystore de upload. Aguardando validação do arquivo de saída e certificado antes do envio à faixa Play Billing Homologação.
- O S25 Ultra responde por ADB e o pacote do Prisma não está instalado no perfil principal. Próximos passos são validar a assinatura, salvar a ficha e declarações, enviar para revisão e testar a versão distribuída pela Play.

<a id="cp-392-assinado-ficha-envio"></a>

## CP 392 — AAB 26 assinado e ficha salva no Console

- 30/11/2026 (America/Sao_Paulo), R7, continuação do CP 391. O arquivo `builds/pdv-homologacao-0.1.23-play-billing-vc26-assinado.aab` tem 49.689.321 bytes e SHA-256 `a5434bc5e766501277ad58c57535a33028698b66a0cacef500ef56a0ab5ccd0a`. Jarsigner, bundletool, certificado de upload da Play e 1.179 entradas do pacote conferidos. Na faixa restrita, a Play identificou o arquivo e iniciou a otimização para distribuição.
- Ficha padrão pt-BR com as descrições salvas, ícone, gráfico e sete capturas. A imagem de Pix integrado Mercado Pago saiu da seleção. Tipo App, categoria e tag Empresa e contato comercial conferidos. A prévia de Segurança dos dados passou a incluir histórico opcional de compras de assinatura para funcionalidade e prevenção de fraude e finalidade de análise para identificadores do SDK. O Console confirmou o salvamento para revisão. A URL pública da política segue a questão separada registrada no CP 388.
- Próximo passo é conferir os resultados do processamento, revisar o lote e enviar à Play. O S25 está conectado, sem o pacote no perfil principal. Instalação e teste da versão distribuída continuam pendentes.

<a id="cp-393-build-26-submetida"></a>

## CP 393 — Build 26 e ficha enviadas ao Google Play

- 30/11/2026 (America/Sao_Paulo), R7. Na confirmação do pacote a Play exibiu `26 (0.1.23)`, API mínima 24, alvo 36 e estado Tudo pronto para o lançamento. Após revisão da ficha pt-BR e do pacote foram submetidas nove mudanças em um lote: lançamento da versão 26 na faixa Play Billing Homologação, Brasil, distribuição independente, retomada da faixa, lista Autor, descrições curta e completa, capturas de telefone e Segurança dos dados.
- A [visão geral da publicação](https://play.google.com/console/u/0/developers/6759171071905571011/app/4973135436296096319/publishing) confirmou Alterações em análise com verificações rápidas em andamento. A aprovação, a entrega na loja e as validações físicas do código 26 ainda dependem da Play. Próximo passo é acompanhar a faixa e instalar no Galaxy S25 com a conta habilitada assim que a distribuição chegar.

<a id="cp-394-faixa-autor-e-api"></a>

## CP 394 — Conta da faixa e API de homologação verificadas

- 30/11/2026, 01h28 (America/Sao_Paulo), R7, continuação do CP 393. A faixa Play Billing Homologação estava ativa e exibia explicitamente a versão 26 em análise. Na aba Testadores a lista Autor estava selecionada com uma única conta, a da publicadora. Links oficiais de adesão e instalação identificados para o S25. Ainda não havia comprovação de entrega do código 26.
- Verificação HTTPS da homologação: `/saude` respondeu 200 e `ok`; `/assinatura/configuracao` respondeu 200 com modo pago habilitado via Google Play, plano inicial free, pacote br.com.pdv.mobile e produto prisma_pro_mensal. A política `/privacidade` de produção respondeu 200 com a revisão anterior. Próximo passo é acompanhar aprovação e disponibilidade e validar no S25, com registro separado de instalação, abertura, assinatura e restauração.

<a id="cp-395-opt-in-autora"></a>

## CP 395 — Adesão da publicadora confirmada na Google Play

- 30/11/2026 (America/Sao_Paulo), R7, continuação do CP 394. A conta exata da lista Autor está presente no Galaxy S25. Na sessão web autenticada dessa conta, o [link de participação do pacote](https://play.google.com/apps/testing/br.com.pdv.mobile) confirmou `You are a tester` para o Prisma PDV. O Console ainda indicava verificações automáticas do envio 26. Essa adesão cobre o pacote e não identifica o binário que será entregue ao telefone.
- Próximo passo é comprovar a disponibilização da faixa pela Play e instalar na conta indicada. Versão e instalador no aparelho, abertura e resultado do Billing pendentes.

<a id="cp-396-envio-4-em-revisao"></a>

## CP 396 — Verificações rápidas encerradas e envio 4 em revisão

- 30/11/2026 (America/Sao_Paulo), R7, após CP 395. O Console substituiu a etapa de verificações rápidas pela mensagem de que as mudanças estão sendo revisadas. O [envio 4](https://play.google.com/console/u/0/developers/6759171071905571011/app/4973135436296096319/publishing/submission-activity/4/details) registra nove mudanças enviadas às 01h28. O status oficial é Em análise. Próximo passo é acompanhar esse envio e testar o código 26 entregue pela Play no S25 após publicação.

<a id="cp-396a-motu-envio-confirmado-30112026"></a>

## CP 396A — Envio da prova Motu Patlu confirmado (30/11/2026)

- Em 30/11/2026, às 01h57 (America/Sao_Paulo), R7, após [CP 385O](#cp-385o-motu-retorno-envio-sem-confirmacao-30112026), o usuário pediu para continuar. O Swaptest mostrava a captura real do catálogo do Motu Patlu apenas anexada, com botão `Enviar provas` disponível; não havia envio confirmado.
- O envio foi executado e o estado do dia 3 passou a `Aguardando aprovação`. A captura mostra o catálogo; a reprodução de vídeo permaneceu sem confirmação conforme o registro anterior. O parceiro ainda não havia enviado prova.
- Próximo passo: conferir a fila e testar os demais compromissos, preservando a distinção entre envio e aprovação.

<a id="cp-396b-nonstop-reenvio-estado-inconsistente-30112026"></a>

## CP 396B — Prova Non Stop Ball reenviada após estado inconsistente (30/11/2026)

- Em 30/11/2026, às 02h00 (America/Sao_Paulo), R7, após [CP 396A](#cp-396a-motu-envio-confirmado-30112026), a fila voltou a indicar prova a enviar do Non Stop Ball, embora o [CP 385K](#cp-385k-nonstop-partida-29112026) tivesse confirmado `Aguardando aprovação`. O detalhe do dia 3 estava sem imagem e com o botão de envio ativo; a causa da divergência não foi determinada.
- A captura real da partida de 29/11 às 22h49 foi selecionada e reenviada. O detalhe voltou a mostrar `Aguardando aprovação`. A contagem da fila caiu de 13 para 12, mas a listagem ainda mostrava o cartão Non Stop Ball como pendente; persistência e eventual rejeição anterior não foram esclarecidas.
- Próximo passo: acompanhar o estado do parceiro e prosseguir com os demais aplicativos, sem alegar aprovação ou conclusão da fila.

<a id="cp-397-versao-26-publicada"></a>

## CP 397 — Build 26 e ficha publicadas na Google Play

- 30/11/2026 (America/Sao_Paulo), R7. Acompanhamento do CP 396 concluído no [envio 4](https://play.google.com/console/u/0/developers/6759171071905571011/app/4973135436296096319/publishing/submission-activity/4/details). O Google exibiu `Publicado` e a notificação de publicação da atualização. O lançamento identificado é `0.1.23 (26) – Homologação Play Billing`, na faixa fechada Play Billing Homologação. O envio incluiu as descrições, as capturas e a declaração de Segurança dos dados.
- Próximo passo é conferir a propagação da loja no S25 da lista Autor, instalar e confirmar o código 26, a origem Play e o comportamento do aplicativo. A publicação é validação externa da submissão e não equivale a aceite do produto ou a teste no Android físico.

<a id="cp-396c-swaptest-samsung-uso-concorrente-30112026"></a>

## CP 396C — Rotina Swaptest interrompida por uso concorrente (30/11/2026)

- Em 30/11/2026, às 02h01 (America/Sao_Paulo), R7, após [CP 396B](#cp-396b-nonstop-reenvio-estado-inconsistente-30112026), o compromisso Pakistani Drama foi selecionado no Swaptest e sua ficha apareceu na Play. Após tocar Abrir, a tela passou à ficha do Prisma PDV na Play, indicando possível operação simultânea no mesmo Samsung.
- A interação foi interrompida para preservar a outra operação. Nenhum teste ou envio do Pakistani Drama foi confirmado nesta tentativa. A fila antes da interrupção mostrava 12 provas a enviar; o cartão Non Stop Ball permanecia na lista apesar do detalhe indicar `Aguardando aprovação` no CP 396B.
- Próximo passo: coordenar a disponibilidade exclusiva do S25 Ultra, verificar a persistência dos envios e continuar os apps pendentes. Não se assume conclusão do requisito de 14 dias.

<a id="cp-398-s25-play-ainda-24"></a>

## CP 398 — Play Store do S25 ainda entregou a versão 24

- 30/11/2026 (America/Sao_Paulo), R7, continuação do CP 397. Na primeira instalação após o aviso de publicação, a Play Store do Galaxy S25 Ultra entregou `br.com.pdv.mobile` `0.1.23 (24)`. O instalador foi confirmado como `com.android.vending`. A conta ativa na interface da Play Store corresponde à única conta convidada na lista Autor.
- A abertura ou o funcionamento do código 26 não foram atribuídos a essa instalação. Próximo passo é aguardar a oferta de atualização na mesma conta, atualizar pela Play e reler o código no aparelho antes do teste funcional.

<a id="cp-399-s25-play-26"></a>

## CP 399 — S25 atualizado pela Play para o código 26

- 30/11/2026 (America/Sao_Paulo), R7. Após o CP 398, a ficha do Prisma PDV no S25 passou a exibir Atualizar. A instalação existente foi atualizada sem remoção. ADB no Galaxy S25 Ultra SM-S938B confirmou `br.com.pdv.mobile`, `versionName=0.1.23`, `versionCode=26` e `installerPackageName=com.android.vending`.
- Entrega física da faixa pelo Google Play comprovada. Próximo passo é validar a abertura e os fluxos que o app permitir no aparelho, incluindo Billing em homologação. Este registro comprova a distribuição e atualização, sem antecipar os resultados funcionais.

<a id="cp-400-abertura-no-s25"></a>

## CP 400 — Versão 26 aberta no Galaxy S25 pela Play

- 30/11/2026 (America/Sao_Paulo), R7, após o CP 399. O botão de abertura da Google Play iniciou a atividade principal de `br.com.pdv.mobile` no S25 Ultra. O app exibiu a tela de boas-vindas e `Diagnóstico do teste ativo`. `Já tenho conta` abriu `Entrar na sua conta` com campo de e-mail e envio de código. Não havia sessão da loja fictícia nessa instalação.
- Próximo passo é autenticar a loja fictícia de homologação, conferir os fluxos acessíveis e testar o checkout somente quando a interface identificar o instrumento de teste. Compra, restauração, leitor e troco não foram comprovados pela abertura.

<a id="cp-401-s25-aguarda-login"></a>

## CP 401 — Login da loja fictícia solicitado na build 26

- 30/11/2026 (America/Sao_Paulo), R7, continuação do CP 400. O destinatário da loja fictícia de homologação foi identificado pela mensagem do ensaio de 28/11. Houve uma solicitação de login no aplicativo do S25 e o campo Código foi exibido. O conector de e-mail mostra a mensagem da conta de teste com conteúdo de autenticação ocultado. O titular foi orientado a digitar o código diretamente no aparelho.
- A build, a ficha, a entrega e a abertura estão comprovadas nos CP 397, 399 e 400. Próximo passo é concluir o login no S25 para exercitar assinatura e restauração e conferir a lanterna e o troco. Nenhuma transação foi efetuada.

<a id="cp-402-login-26-reconhecido"></a>

## CP 402 — Login aceito na instalação 26 do S25

- 30/11/2026 (America/Sao_Paulo), R7. Após o CP 401 e a entrada do código pelo titular, o Prisma PDV avançou do login para a recuperação de acesso da loja fictícia. O plano gratuito indicou limite de aparelhos e apresentou um único vínculo, `Celular do balcão`. A instalação anterior de homologação dessa loja no S25 foi substituída conforme histórico dos CP 369 e 385.
- A autenticação foi aceita. Próximo passo é restabelecer o vínculo da instalação de teste nesse S25, conferir o acesso à loja e então testar o checkout, a restauração, a lanterna e o troco.

<a id="cp-403-checkout-26-abriu"></a>

## CP 403 — Loja recuperada e checkout nativo aberto no S25

- 30/11/2026 (America/Sao_Paulo), R7, continuação do CP 402. O único vínculo obsoleto da instalação anterior da mesma loja fictícia no S25 foi substituído. A loja abriu online, com zero vendas e caixa fechado. Ajustes → Assinatura mostrou o plano Gratuito ativo e oferta Pro de R$ 49,90 mensais. O checkout nativo da Play abriu pela versão 26 da faixa fechada, superando nesta tentativa a recusa do pacote 24 no CP 370.
- A tela inicial do checkout selecionou Mercado Pago e não exibia indicação de compra de teste. Nenhuma assinatura foi confirmada. Próximo passo é verificar a disponibilidade do cartão de teste e, se ausente, identificar a elegibilidade e continuar as verificações independentes de leitor e caixa.

<a id="cp-404-checkout-26-sem-cartao-teste"></a>

## CP 404 — Checkout físico da versão 26 sem instrumento de teste

- 30/11/2026 (America/Sao_Paulo), R7, após CP 403. A lista de formas de pagamento do checkout foi percorrida até o fim no S25 e não ofereceu cartão identificado como de teste. A operação foi encerrada antes da contratação. O app voltou a mostrar Plano Gratuito. A identidade da conta de faturamento na própria folha ainda exige confirmação.
- Na área Teste de licença do Play Console, o único integrante de Autor coincide com a publicadora. As três listas estavam desmarcadas e a resposta de licenciamento era RESPOND_NORMALLY. Segundo a [ajuda oficial](https://support.google.com/googleplay/android-developer/answer/6062777), a conta publicadora é automaticamente testadora. A seleção de um meio real e a ausência de aviso de teste não permitem realizar a compra como ensaio. Próximo passo é confirmar a conta no checkout, testar separadamente a restauração sem compra vigente e validar leitor e troco no S25.

<a id="cp-405-lanterna-26-s25"></a>

## CP 405 — Controles da lanterna validados na tela do S25

- 30/11/2026 (America/Sao_Paulo), R5, validação física do ajuste do CP 382A no código 26 instalado pela Play. Antes de conceder permissão, o leitor mostrou câmera desligada e Digitar código. Com permissão de câmera `Apenas esta vez`, o controle mudou de `Ligar` para `Desligar lanterna` e o indicador mostrou `Lanterna ligada`. No modo manual os rótulos da lanterna desapareceram. Voltando à câmera o controle reapareceu e o desligamento retornou a `Ligar lanterna`.
- A observação cobre a interface física e a alternância do estado. Intensidade luminosa e reconhecimento de um código impresso não foram medidos. Próximo passo é conferir a pausa automática e o campo de troco do fechamento na mesma versão.

<a id="cp-406-troco-26-s25"></a>

## CP 406 — Máscara e atalhos do troco verificados no S25

- 30/11/2026 (America/Sao_Paulo), R5, validação física do CP 382C. Na loja fictícia o caixa estava fechado. Para o teste, foi aberto um turno com R$ 7,15 e zero vendas. No formulário de fechamento foram conferidos a contagem digitada de R$ 9,50, o atalho Manter troco inicial (R$ 7,15), o atalho Zerar gaveta (R$ 0,00) e a edição do troco para R$ 2,50 em centavos. O app apresentou o valor por extenso corretamente.
- O formulário foi abandonado antes da confirmação. O resumo voltou a exibir o turno aberto e zero vendas. Portanto, os valores digitados não constituem um fechamento persistido. Próximo passo é concluir a conferência da conta do checkout e da resposta de restauração na build 26.

<a id="cp-407-pausa-15s-e-identidade-billing"></a>

## CP 407 — Pausa automática falhou no S25 e conta do checkout confirmada

- 30/11/2026 (America/Sao_Paulo), R5/R7, continuação dos CP 404–406. Em Ajustes a preferência selecionada era 15 s. Na tela Vender com leitor ativo, lanterna desligada e zero itens, após 45 s sem toques o app permaneceu em primeiro plano e mostrava `Leitor ativo` e `Ligar lanterna`. A pausa automática falhou nessa execução física da versão 26. A causa ainda precisa de diagnóstico.
- O rodapé da tela de formas de pagamento dentro do checkout mostrou a mesma conta de Autor, confirmada como proprietária no Console. Restaurar compra sem assinatura vigente foi acionado, o plano permaneceu Gratuito e a mensagem transitória não foi capturada. O titular autorizou marcar explicitamente Autor no teste de licença da conta e repetir o checkout. Compra e restauração de compra válida seguem pendentes.

<a id="cp-408-autor-licenca-explicita"></a>

## CP 408 — Lista Autor habilitada explicitamente no teste de licença

- 30/11/2026 (America/Sao_Paulo), R7, após autorização expressa no CP 407. A página de teste de licença confirmou que a mudança afeta todos os apps da conta de desenvolvedor. A única lista marcada foi Autor, com uma conta, a da proprietária. Após salvar e recarregar, Autor continuou marcada, as duas outras listas continuaram desmarcadas e a resposta permaneceu RESPOND_NORMALLY.
- A configuração foi confirmada externamente no [Play Console](https://play.google.com/console/u/0/developers/6759171071905571011/license-tester). Próximo passo é retestar o checkout na mesma conta no S25 e confirmar se a Play passa a apresentar indicação e instrumento de teste.

<a id="cp-409-reteste-autor-e-pausa"></a>

## CP 409 — Checkout retestado após habilitação explícita de Autor

- 30/11/2026 (America/Sao_Paulo), R7. Após o CP 408, o checkout foi reaberto na conta de faturamento Autor e a lista de instrumentos continuou a mostrar meios reais. O agente encerrou e reabriu somente a Google Play Store, voltou pela ficha do Prisma à build 26 e repetiu a consulta. Não apareceu aviso ou cartão de teste. A folha foi fechada sem contratar. O app permaneceu no Gratuito. Próximo passo é uma nova conferência após um intervalo de propagação.
- R5, diagnóstico do CP 407. Na fonte correspondente ao AAB 26, o temporizador de pausa em `TelaVender.tsx` depende da identidade da lista de itens do carrinho. A sincronização periódica de 15 s pode recriar essa lista mesmo vazia e reiniciar a contagem sem toque. A cadência não foi instrumentada no S25. As três suítes existentes de scanner, carrinho e sincronização passaram em 20 testes, sem cobertura da interação temporal. A versão publicada não recebeu correção de código nesta rodada.

<a id="cp-410-s25-reteste-final-licenca"></a>

## CP 410 — Reteste final do checkout na conta Autor após propagação e limpeza de cache

- 30/11/2026, 02h37 (America/Sao_Paulo), R7/R5, continuação do CP 409. Mais de 15 minutos após a gravação da lista Autor, o checkout foi reaberto no S25 com a build 26 entregue pela Play. Pelo controle Limpar cache do Android, apenas o cache temporário da Google Play Store foi zerado. Mesmo na conta proprietária, a folha do Prisma Pro veio com Mercado Pago selecionado e a lista completa continuou sem aviso de compra de teste ou cartão de teste. A operação foi encerrada antes de assinar. O app permaneceu no plano Gratuito.
- Resultado físico acumulado: login, vínculo da instalação, abertura do checkout, controles de lanterna e máscara/atalhos de troco validados. Pausa automática de 15 s falhou em 45 s de inatividade (CP 407). O turno fictício iniciado com R$ 7,15 ficou aberto, sem vendas. Câmera fechada e lanterna desligada. Nenhuma compra, cobrança ou restauração de assinatura paga. Acionar Restaurar compra sem compra vigente manteve o Gratuito; a mensagem transitória não foi comprovada.
- Próximos passos são esclarecer a ausência dos meios de pagamento de teste para a conta licenciada antes de validar ativação/restauração e corrigir a pausa automática do leitor, com nova validação física. O CP 408 registra a configuração de licença efetivamente aplicada e o CP 397 permanece a evidência da publicação da faixa e da ficha.

<a id="cp-411-pakistani-dia3"></a>

## CP 411 — Prova do Pakistani Drama enviada

- 30/11/2026, 02h46 (America/Sao_Paulo), testes recíprocos no Swaptest. No S25, o catálogo do Pakistani Drama abriu após anúncios e o título Captain Isfandyar Shaheed apresentou sua página com opção de reprodução. A captura real dessa página foi anexada à prova do dia 3 e enviada. O detalhe mostrou `Aguardando aprovação`; a prova do parceiro ainda aguardava envio. A reprodução do vídeo não foi verificada.
- Validação externa limitada ao estado exibido no Swaptest; aprovação do parceiro e conclusão dos 14 dias seguem pendentes. Próximo passo: percorrer os demais testes e enviar capturas correspondentes aos usos efetivamente realizados.

<a id="cp-412-filmywap-dia3"></a>

## CP 412 — Prova do FilmyWap enviada

- 30/11/2026, 02h50 (America/Sao_Paulo), testes recíprocos no S25. A tarefa `DilmyWap` abriu na Play o app FilmyWap Movies & Web Series. Após publicidade, o catálogo e a página do título Handsome Guys abriram; a captura real da página foi enviada como prova do dia 3. O detalhe confirmou `Aguardando aprovação` e indicou que o parceiro ainda não havia enviado. Reprodução não foi verificada.
- Aprovação e continuidade do teste de 14 dias seguem pendentes. Próximo passo: examinar a fila restante e suas capturas.

<a id="cp-413-sudoku-dia3"></a>

## CP 413 — Prova do Sudoku enviada

- 30/11/2026, 02h55 (America/Sao_Paulo), teste recíproco no S25. Sudoku: Classic Puzzle Game foi atualizado pela Play, uma partida Easy existente foi retomada e o botão Hint preencheu a célula selecionada, reduzindo as dicas de 3 para 2. A captura real foi enviada como prova do dia 3; o detalhe confirmou `Aguardando aprovação`, com prova do parceiro ainda não enviada.
- Aprovação externa do parceiro e conclusão dos 14 dias pendentes. Próximo passo: continuar a fila diária.

<a id="cp-414-paperink-dia4"></a>

## CP 414 — Prova do PaperInk enviada

- 30/11/2026, 02h57 (America/Sao_Paulo), teste recíproco físico no S25. Na tarefa PaperInk Free, a Play abriu PaperInk Lite: Notas à mão. A nota existente foi aberta e dois traços adicionados; a captura real da tela foi enviada como prova do dia 4. O Swaptest confirmou `Aguardando aprovação` e informou que o parceiro ainda não havia enviado.
- A aprovação do parceiro e os 14 dias permanecem pendentes. Próximo passo: continuar examinando os demais itens da fila e mensagens.

<a id="cp-415-dragondoku-dia4"></a>

## CP 415 — DragonDoku nível 2 e prova do dia 4

- 30/11/2026, 03h04 (America/Sao_Paulo), teste físico no S25. O nível 2 do DragonDoku foi jogado e exibiu `Victory`, recompensa de 10 moedas e acesso ao nível 3. A captura real da vitória foi enviada no Swaptest; o detalhe do dia 4 confirmou `Aguardando aprovação`, enquanto a prova do parceiro ainda não havia sido enviada.
- As duas mensagens não lidas eram agradecimentos de MrHideo e D.A.R.W. e foram lidas. No Non Stop Ball, a prova voltou a aparecer vazia após o envio registrado no CP 396B; há inconsistência de persistência, não uma confirmação duradoura. Próximo passo: continuar o Arrow Puzzle e demais pendências e reavaliar o Non Stop Ball.

<a id="cp-416-arrow-dia4"></a>

## CP 416 — Arrow Puzzle nível 3 e prova do dia 4

- 30/11/2026, 03h08 (America/Sao_Paulo), teste físico no S25. O nível 3 do Arrow Puzzle foi concluído; o jogo mostrou `Flawless`, três estrelas e 150 pontos. A captura real foi enviada para o dia 4; o detalhe do Swaptest confirmou `Aguardando aprovação`, enquanto a prova do parceiro ainda aguardava envio.
- A conclusão do período de 14 dias e a aprovação das provas continuam pendentes. Próximo passo: verificar itens restantes e acompanhar a situação do Non Stop Ball, cuja prova não persistiu após reabertura.

<a id="cp-417-chatapp-dia4"></a>

## CP 417 — Abertura do ChatApp e prova do dia 4

- 30/11/2026, 03h11 (America/Sao_Paulo), teste físico no S25. ChatApp abriu no cadastro e a navegação para a tela de entrada funcionou. Uma captura real da tela de entrada foi enviada como prova do dia 4; o Swaptest mostrou `Aguardando aprovação` e parceiro ainda sem prova. Não houve login, criação de conta ou teste de conversa.
- A captura comprova somente a abertura e a navegação mostradas. Próximo passo: avaliar as tarefas restantes e acompanhar as aprovações e o período no Console.

<a id="cp-418-sandooq-dia2"></a>

## CP 418 — Prova de abertura do Sandooq enviada

- 30/11/2026, 03h13 (America/Sao_Paulo), teste físico no S25. Sandooq abriu na tela em inglês que explica criptografia e solicita Google, com aviso de que continuar implica aceitar termos e política. A captura real dessa tela foi enviada na tarefa do dia 2; o detalhe mostrou `Aguardando aprovação` e a prova do parceiro `Aprovado`.
- Não houve login, aceite nem teste de documentos; a captura comprova somente a tela de abertura. Próximo passo: seguir os testes disponíveis e acompanhar a aprovação.

<a id="cp-419-minik-dia4"></a>

## CP 419 — Abertura do Minik e prova do dia 4

- 30/11/2026, 03h17 (America/Sao_Paulo), teste físico no S25. Minik Kaşif abriu na tela inicial e o botão de iniciar levou à configuração para pais, com aviso de aceite dos termos e política ao continuar. A captura dessa tela foi enviada como prova do dia 4; o Swaptest mostrou `Aguardando aprovação`, com prova do parceiro ainda não enviada.
- Não foram informados dados de criança, aceitos termos ou jogados os minijogos; a prova demonstra apenas a navegação até a tela. Próximo passo: verificar Calculator, LiveTalk e a inconsistência de Non Stop Ball.

<a id="cp-420-calculator-dia3"></a>

## CP 420 — Abertura do Calculator e prova do dia 3

- 30/11/2026, 03h21 (America/Sao_Paulo), teste físico no S25. A tarefa Calculator abriu Smart Calculator na tela de definição de código para cofre. A captura real da tela sem código foi enviada para o dia 3; Swaptest mostrou `Aguardando aprovação` e parceiro ainda sem envio.
- Nenhum código foi criado e calculadora/cofre não foram testados. A prova demonstra apenas a abertura. Próximo passo: examinar LiveTalk e a prova inconsistente de Non Stop Ball.

<a id="cp-421-livetalk-dia3"></a>

## CP 421 — Abertura do LiveTalk e prova do dia 3

- 30/11/2026, 03h24 (America/Sao_Paulo), teste físico no S25. LiveTalk foi atualizado pela Play e abriu na tela de gênero, ano de nascimento, confirmação de maioridade e termos. Uma captura real da tela sem dados foi enviada para o dia 3; o detalhe confirmou `Aguardando aprovação`, com parceiro ainda sem envio.
- Nenhum dado, confirmação de idade, aceite ou chamada foi realizado. A prova demonstra apenas abertura. Próximo passo: reexaminar a persistência da prova de Non Stop Ball e verificar a fila.

<a id="cp-422-nonstop-fila-zero"></a>

## CP 422 — Novo teste Non Stop Ball e fila zerada

- 30/11/2026, 03h29 (America/Sao_Paulo), continuação do CP 415. No S25, a publicidade de abertura foi fechada pelo controle disponibilizado; a partida do nível 1 foi iniciada, alcançou 50 pontos e foi pausada com duas vidas. Uma captura real nova foi enviada na tarefa do dia 3; o detalhe mostrou `Aguardando aprovação`.
- Ao voltar à fila, o Swaptest mostrou zero provas a enviar, zero provas aguardando nossa aprovação e zero mensagens não lidas. A guia Concluídos indicava nenhum teste concluído, coerente com os 14 dias ainda em andamento, mas não confirma aprovação de cada envio. Como a prova de Non Stop Ball já havia voltado a aparecer vazia após confirmação anterior (CP 396B e 415), sua persistência deve ser reavaliada na próxima consulta. O período contínuo do Play Console não foi consultado nesta rodada.
- Próximo passo: acompanhar a persistência e a aprovação dos envios e manter a rotina de testes; acessos que exigem credenciais, confirmação de idade ou aceite continuam limitados às telas efetivamente testadas.

<a id="cp-423-sandooq-dia3-30nov"></a>

## CP 423 — Revisão e prova do Sandooq no dia 3

- 30/11/2026, 20h38 (America/Sao_Paulo), R7. Swaptest no S25 mostrou 12 provas a enviar e cinco capturas de parceiros para revisar, 15/12 testadores na própria plataforma e nenhum pedido novo. O parceiro user6182290 enviou captura da tela Suporte e privacidade do Prisma PDV; a prova do dia 3 foi aprovada e o estado confirmado. Isso demonstra a tela exibida, não 14 dias de participação.
- Sandooq abriu na tela de login e o seletor exibiu seis idiomas. Captura real do seletor enviada para dia 3; detalhe mostrou `Aguardando aprovação`. Não houve login, aceite ou teste de documentos. Próximo passo: revisar demais capturas e executar as provas restantes. Os dados do Swaptest não equivalem aos do Play Console.

<a id="cp-424-revisoes-chatapp-ryokomi"></a>

## CP 424 — Capturas de ChatApp e Ryokomi revisadas

- 30/11/2026, 20h40 (America/Sao_Paulo), R7. As provas de parceiros do ChatApp e Ryokomi, dia 4, exibiam telas do Prisma PDV: apresentação no ChatApp; apresentação e suporte/privacidade no Ryokomi. Ambas foram aprovadas no Swaptest e os detalhes confirmaram `Aprovado`. A prova própria do ChatApp continuava aguardando aprovação.
- As imagens comprovam as telas observadas, não a participação contínua por 14 dias. Próximo passo: revisar demais capturas e testar a fila restante.

<a id="cp-425-revisoes-azulejo-beleaf"></a>

## CP 425 — Capturas de Azulejo e Beleaf revisadas

- 30/11/2026, 20h43 (America/Sao_Paulo), R7. As capturas dos parceiros de Azulejo e Beleaf no dia 4 foram inspecionadas e mostram, respectivamente, tela de cadastro e tela de entrada do Prisma. Ambas foram aprovadas e os detalhes confirmaram `Aprovado`. Isso comprova apenas as telas exibidas.
- A contagem agregada permaneceu desatualizada durante a navegação; próximo passo é atualizar a fila, conferir outras revisões e executar os testes ainda pendentes.

<a id="cp-426-burger-dia4"></a>

## CP 426 — Burger Tycoon testado e prova enviada

- 30/11/2026, 20h47 (America/Sao_Paulo), teste físico no S25. Huss Burger Tycoon Game abriu e a área My Restaurant apresentou o nível Street Stall, metas e progressão. A captura real foi enviada para o dia 4; Swaptest confirmou `Aguardando aprovação` e parceiro ainda sem envio. Toques no hambúrguer não alteraram o saldo observado; não se presume validação de pontuação.
- Após atualizar a fila, as cinco capturas de parceiros revisadas nos CP 423–425 deixaram a contagem de aprovação em zero. Próximo passo: continuar as provas próprias restantes.

<a id="cp-427-pakistani-erro150-dia4"></a>

## CP 427 — Pakistani Drama: episódio e erro 150

- 30/11/2026, 20h52 (America/Sao_Paulo), teste físico no S25. Após publicidade, o catálogo do Pakistani Drama abriu a página do episódio Yahya. A tentativa de reprodução levou ao player que mostrou erro 150 e informou que o proprietário desativou a reprodução em outros apps. A captura da página e a captura do erro foram enviadas para o dia 4; Swaptest confirmou `Aguardando aprovação`.
- O vídeo não foi reproduzido. Próximo passo: continuar demais testes e acompanhar a aprovação e correção do problema.

<a id="cp-428-swaptest-interrompido-chamada"></a>

## CP 428 — Rotina Swaptest interrompida por chamada em andamento

- 30/11/2026, aproximadamente 20h53 (America/Sao_Paulo), R7. Após a prova do Pakistani Drama (CP 427), o Samsung passou a exibir uma chamada de vídeo ativa; o controle do aparelho foi interrompido para não interferir. A última contagem observada antes do envio do Pakistani Drama era 10 provas próprias a enviar; o envio foi confirmado, mas a contagem posterior não pôde ser verificada. As cinco provas dos parceiros tiveram aprovação confirmada nos CP 423–425 e a fila de revisão mostrou zero antes da interrupção.
- Nesta rodada Sandooq, Burger Tycoon e Pakistani Drama tiveram provas enviadas e confirmadas como aguardando aprovação (CP 423, 426 e 427). Restam testes próprios a identificar e executar. A contagem de 15/12 no Swaptest não é a do Play Console, que não foi consultado nesta rodada. Próximo passo: retomar quando o Samsung estiver livre e conferir a fila atualizada.

<a id="cp-429-fila-samsung-camera-ativa"></a>

## CP 429 — Fila consultada sem interromper uso do S25

- 30/11/2026, 20h53 (America/Sao_Paulo), R7, após CP 428. Pela depuração Wi-Fi, consulta somente de leitura mostrou Swaptest com 9 provas a enviar, zero aguardando nossa aprovação e zero mensagens não lidas. O serviço de câmera informava cliente ativo, após a chamada observada no CP 428. Não foram executados novos testes, capturas ou envios nesta consulta para evitar interferência no uso do aparelho.
- O Play Console não foi consultado e o período contínuo de 14 dias permanece sem nova verificação. Próximo passo: retomar os nove itens quando o Samsung estiver livre e acompanhar as aprovações e a contagem oficial.

<a id="cp-430-swaptest-chamada-ainda-ativa"></a>

## CP 430 — Retomada aguarda fim da chamada

- 30/11/2026 (America/Sao_Paulo), R7, após CP 429. Samsung conectado por depuração Wi-Fi; consulta somente de leitura mostrou a tela de chamada do WhatsApp em primeiro plano e cliente de câmera ativo. Nenhum toque, teste ou envio foi realizado para não interromper a chamada.
- Última fila verificada: nove provas próprias pendentes, sem captura para aprovação (CP 429). Próximo passo: retomar no Samsung após a chamada, quando o aparelho estiver livre, e confirmar a fila atualizada.

<a id="cp-431-motu-chamada-sobreposta"></a>

## CP 431 — Motu Patlu aberto durante chamada; prova aguardando captura

- 30/11/2026, aproximadamente 21h04 (America/Sao_Paulo), R7. Por autorização expressa do usuário para prosseguir durante a chamada (CP 430), o S25 abriu Motu Patlu Video, o catálogo e a página de Samosa Ice-Cream, com opção Watch Now. Não houve confirmação de reprodução. A janela flutuante da chamada permaneceu sobre o aplicativo com vídeo de participantes; não foi enviada captura que a inclua. Tentativas de deslocar a janela não a ocultaram.
- Nenhuma nova prova foi enviada nesta tentativa. Última fila observada: nove provas próprias. Próximo passo: ocultar a janela flutuante ou aguardar o fim da chamada, então gerar captura sem conteúdo da chamada e enviar a prova do Motu Patlu, seguindo para as demais tarefas.

<a id="cp-432-motu-dia4-enviado"></a>

## CP 432 — Prova do Motu Patlu enviada

- 30/11/2026, 23h04 (America/Sao_Paulo), R7, continuação do CP 431. Após a janela de vídeo deixar de aparecer na tela, a página do episódio Samosa Ice-Cream foi capturada e a imagem verificada sem participantes da chamada. A captura foi enviada no Swaptest como prova do dia 4; o detalhe confirmou `Aguardando aprovação`. A reprodução não foi verificada.
- Próximo passo: seguir as tarefas próprias restantes, conferindo cada captura antes de enviar e preservando a privacidade da chamada.

<a id="cp-433-ryokomi-dia4-enviado"></a>

## CP 433 — Ryokomi atualizado e prova enviada

- 30/11/2026, 23h09 (America/Sao_Paulo), teste físico no S25. Ryokomi foi atualizado pela Play, abriu a apresentação e avançou da primeira para a segunda tela, sobre funcionamento offline. A captura verificada sem janela da chamada foi enviada na tarefa do dia 4; o detalhe mostrou `Aguardando aprovação` e a prova do parceiro `Aprovado`.
- A apresentação não comprova funcionamento offline, sincronização ou teste autenticado. Próximo passo: continuar as demais provas da fila.

<a id="cp-434-azulejo-dia4-enviado"></a>

## CP 434 — Azulejo testado e prova enviada

- 30/11/2026, 23h17 (America/Sao_Paulo), R7, teste físico no S25. Na troca cujo parceiro já tinha prova aprovada, foi aberto Azulejo & Talavera Coloring, selecionada uma ilustração e testado o preenchimento com duas cores. A captura verificada sem vídeo da chamada foi enviada como prova do dia 4; o Swaptest confirmou `Aguardando aprovação`.
- O painel exibiu 15/12 testadores para o Prisma, número do Swaptest que não comprova engajamento individual nem a contagem oficial do Play Console. A fila tinha sete provas antes deste envio; não foi recontada após o envio. Próximo passo: priorizar parceiros com provas recentes, procurar novas parcerias e identificar com segurança aplicativos de parcerias encerradas para desinstalar.

<a id="cp-435-beleaf-nova-solicitacao"></a>

## CP 435 — Beleaf testado e oportunidade no mercado

- 30/11/2026, 23h24 (America/Sao_Paulo), R7, teste físico no S25. Na troca com prova do parceiro aprovada, foi criada a frase “Every small step counts.” no Beleaf e confirmada na lista. Captura sem vídeo da chamada enviada como prova do dia 4; o Swaptest confirmou `Aguardando aprovação`.
- No mercado foi acionado `Começar a Testar Juntos` para Minik Kaşif; o aplicativo mostrou `Pedido Swap enviado!` e também `ATIVO`, sem confirmação independente de aceite ou teste do Prisma pelo parceiro. A fila antes do envio do Beleaf mostrava seis provas próprias e nenhuma aguardando nossa aprovação. A aba Concluídos não apresentou itens identificáveis; nenhuma desinstalação foi feita sem associação segura a uma parceria encerrada.
- Próximo passo: acompanhar o pedido, priorizar parceiros com atividade comprovada e identificar aplicações de parcerias encerradas antes de desinstalar. O Play Console e os 14 dias contínuos ainda não foram verificados nesta consulta.

<a id="cp-436-prioridade-engajamento"></a>

## CP 436 — Prioridade de engajamento e rotina atualizada

- 30/11/2026, aproximadamente 23h28 (America/Sao_Paulo), R7. A fila passou a mostrar sete provas a enviar, zero para aprovar e zero mensagens não lidas após a nova solicitação; essa variação não foi atribuída a uma causa confirmada. No histórico de Non Stop Ball, o parceiro não havia enviado prova do dia 3 e tampouco a do dia 4 estava enviada; seguindo a prioridade do usuário, a tarefa foi deixada para depois, sem desfazer a parceria.
- A automação existente `Teste fechado diário` permaneceu ativa às 19h25 e recebeu a orientação de priorizar parceiros com atividade comprovada, buscar outros e desinstalar somente apps associados com segurança a parcerias encerradas, preservando parcerias ainda ativas. Nenhum app foi desinstalado nesta consulta por falta dessa identificação. Próximo passo: acompanhar novos pedidos e aprovações, verificar parcerias encerradas e conferir a contagem oficial no Play Console.

<a id="cp-437-sandooq-dia4-02dez"></a>

## CP 437 — Prova do parceiro Sandooq revisada e teste retribuído

- 02/12/2026, aproximadamente 00h49 (America/Sao_Paulo), R7, Samsung S25 por Wi-Fi. A fila exibiu 16 provas próprias a enviar, três capturas para revisão e 16/12 testadores no Swaptest. Na troca Sandooq, a captura do parceiro mostrava a tela de cadastro do Prisma e foi aprovada; o detalhe confirmou `Aprovado`.
- O Sandooq foi aberto e a interface inicial mudou de inglês para árabe ao selecionar o idioma; captura real da tela foi enviada como prova do dia 4, com estado `Aguardando aprovação`. Não houve login nem teste de documentos. A captura do parceiro comprova a tela apresentada, não o uso contínuo.
- Próximo passo: revisar as demais capturas e retribuir apenas a parceiros com evidências recentes de atividade, conforme orientação do usuário. O Play Console não foi consultado.

<a id="cp-438-azulejo-dia5-02dez"></a>

## CP 438 — Azulejo: captura revisada e prova enviada

- 02/12/2026, aproximadamente 00h53 (America/Sao_Paulo), R7, teste físico no S25. A prova do parceiro mostrava o formulário do Prisma com validações de campos obrigatórios; foi aprovada. No Azulejo & Talavera, uma ilustração diferente foi aberta e áreas preenchidas com duas cores. A prova do dia 5 foi enviada e o Swaptest confirmou `Aguardando aprovação`, com a prova do parceiro `Aprovado`.
- A captura do parceiro comprova a tela exibida, não a continuidade de 14 dias. Próximo passo: revisar a prova do Beleaf e retribuir ao parceiro se a evidência for pertinente.

<a id="cp-439-bloqueio-02dez"></a>

## CP 439 — Continuação aguarda desbloqueio

- 02/12/2026, aproximadamente 00h54 (America/Sao_Paulo), R7. Após o envio da prova do Azulejo (CP 438), o Samsung voltou à tela de bloqueio e não foi possível retornar à fila. A última contagem observada antes do envio era 15 provas próprias e duas capturas para revisar; Azulejo foi revisado e sua prova enviada em seguida, sem nova contagem confirmada.
- A captura do Beleaf ainda precisava de revisão. Próximo passo: com o aparelho desbloqueado, revisar essa prova e retribuir se pertinente; prosseguir apenas com parceiros que estejam testando o Prisma. O usuário foi avisado do bloqueio.

<a id="cp-440-beleaf-dia5-02dez"></a>

## CP 440 — Beleaf: captura revisada e teste retribuído

- 02/12/2026, aproximadamente 01h05 (America/Sao_Paulo), R7, após desbloqueio do S25. A captura do parceiro do Beleaf mostrava o Prisma instalado na Play; foi aprovada após nova tentativa, com confirmação no Swaptest. Ela comprova instalação, não uso naquele dia; no dia anterior a captura do mesmo parceiro mostrava a tela de entrada do Prisma (CP 425).
- No Beleaf 5.0, foi selecionada a fonte Classic nas configurações do widget, e a captura da seleção enviada como prova do dia 5. O detalhe confirmou `Aguardando aprovação` e prova do parceiro `Aprovado`. Uma falha de conexão inicial impediu a primeira aprovação, mas a segunda foi confirmada.
- Próximo passo: verificar fila atual e histórico recente dos demais parceiros; retribuir somente a quem tem evidência de estar testando o Prisma, conforme orientação. Play Console não consultado.

<a id="cp-441-fila-apos-beleaf"></a>

## CP 441 — Fila conferida após provas recíprocas

- 02/12/2026, aproximadamente 01h07 (America/Sao_Paulo), R7. Após os envios de Sandooq, Azulejo e Beleaf (CP 437, 438 e 440), a fila do Swaptest mostrou 13 provas próprias a enviar, zero capturas aguardando revisão e zero mensagens não lidas. Os três envios apareciam como `Aguardando aprovação`, com provas dos respectivos parceiros aprovadas.
- Os demais cartões observados mostravam parceiro ainda sem envio no dia exibido; foram deixados pendentes conforme a orientação de priorizar quem está fazendo. Isso não determina, por si só, que esses parceiros abandonaram o teste. Nenhuma parceria foi desfeita e o Play Console não foi consultado.
- Próximo passo: acompanhar novas provas dos parceiros e retribuir aos participantes com evidência recente de uso do Prisma; verificar a contagem oficial e os 14 dias no Console quando acessível.

<a id="cp-442-ryokomi-dia5-02dez"></a>

## CP 442 — Ryokomi: acesso aberto e prova enviada

- 02/12/2026, aproximadamente 01h14 (America/Sao_Paulo), R7, teste físico no S25. O parceiro Ryokomi tinha enviado prova da tela do Prisma no dia 4, revisada no CP 424; no dia 5 sua nova prova ainda não havia sido enviada. Como havia evidência recente de participação, o Ryokomi foi aberto, a apresentação pulada e a tela de entrada examinada. A captura foi enviada como prova do dia 5; o Swaptest confirmou `Aguardando aprovação`.
- Não foram informadas credenciais nem realizado login; não se presume teste de viagem ou funcionalidades internas. O histórico do ChatApp no dia 5 dizia que o parceiro não enviou prova; a tarefa foi mantida pendente. Próximo passo: conferir os demais históricos e retribuir apenas a quem apresentar evidência recente de teste do Prisma.

<a id="cp-443-fila-apos-ryokomi"></a>

## CP 443 — Fila após Ryokomi

- 02/12/2026, aproximadamente 01h15 (America/Sao_Paulo), R7. Após o envio confirmado do Ryokomi (CP 442), o Swaptest mostrou 12 provas próprias a enviar, nenhuma captura aguardando nossa aprovação e nenhuma mensagem não lida. Parte dos parceiros ainda não tinha enviado prova no dia exibido; isso, isoladamente, não comprova abandono. Não foram desfeitas parcerias.
- Próximo passo: acompanhar as provas recebidas e os históricos recentes para retribuir aos parceiros que estejam testando; verificar contagem e período no Play Console quando possível.

<a id="cp-444-historicos-parceiros-02dez"></a>

## CP 444 — Históricos dos parceiros pendentes conferidos

- 02/12/2026, aproximadamente 01h35 (America/Sao_Paulo), R7. Com o S25 desbloqueado, o Swaptest mostrou 12 provas próprias pendentes, zero capturas para revisão e zero mensagens não lidas. Nas trocas Sudoku, DilmyWap, Motu Patlu, Calculator, Pakistani Drama e Burger Tycoon, o parceiro constava sem envio no dia 4; em DragonDoku e Arrow Puzzle, sem envio no dia 5; e em Minik Kaşif, sem envio no dia 1. O dia corrente dessas trocas também estava sem prova do parceiro. ChatApp já havia sido verificado no CP 442.
- Seguindo a orientação de retribuir a quem esteja testando o Prisma, nenhum desses testes foi executado nesta revisão. A falta de captura não prova que o aplicativo não foi usado; as trocas permaneceram intactas. Nenhuma nova prova foi enviada e o Play Console não foi consultado. Próximo passo: acompanhar novos envios dos parceiros e retribuir quando houver evidência recente de participação.

<a id="cp-445-acompanhamento-02dez"></a>

## CP 445 — Nova consulta à fila de parceiros

- 02/12/2026, 01h39 (America/Sao_Paulo), R7. Após o CP 444, o S25 foi acessado por Wi-Fi e a tela de tarefas do Swaptest foi atualizada; continuou mostrando 12 provas próprias a enviar, zero capturas para nossa aprovação e zero mensagens não lidas. Nenhum novo teste ou envio foi realizado nesta consulta.
- A rotina diária existente permanece ativa; próximo passo: revisar novas provas do Prisma quando surgirem e retribuir aos respectivos parceiros. O Play Console não foi consultado.

## CP 446 — R6 conectores Pix do lojista, InfiniteTap por deeplink e estorno real (02/12/2026)

- 02/12/2026 (America/Sao_Paulo), R6. Escopo escolhido pelo usuário: somente a frente de pagamentos. **Construído e validado localmente; não validado com provedores reais nem no Android físico; sem aceite humano.** Nada foi commitado nem implantado.
- **Pesquisa:** [pesquisa-pagamentos-conectores.md](pesquisa-pagamentos-conectores.md) com Asaas, PicPay, PagBank, Efí, Cielo, Getnet, SumUp e Stone. Itens marcados como NÃO VERIFICADO dependem de sandbox. Stone continua com confirmação manual identificada até a aprovação no programa de parceiros (Partner Hub). Efí e Cielo exigem certificado mTLS; Getnet não oferece webhook por autosserviço; SumUp tem Pix sob liberação. Os quatro ficam no backlog.
- **Plano:** [plano-conectores-pix.md](plano-conectores-pix.md). Interface genérica `ConectorPix` com registro. Mercado Pago e InfinitePay seguem no caminho existente. Não há migração: `drizzle-kit generate` respondeu "No schema changes".
- **API:**
  - `pagamentos/conectores/{tipos,registro,catalogo,asaas,picpay,pagbank}.ts`, `servicos/{conexoesConector,cobrancasConector}.ts` e `rotas/conectoresPix.ts`.
  - Rotas `GET/PUT/DELETE /pagamentos/conexoes[/:provedor]` (só dono), `POST /pagamentos/cobrancas/:id/estornar` (só dono) e `POST /webhooks/pdv-pix/:provedor/:conexaoPublicaId`.
  - O webhook só dispara uma nova consulta ao provedor. Asaas e PagBank autenticam por segredo ou assinatura em tempo constante; o PicPay é aceito como não verificável e sempre reconsultado.
  - Conciliação própria. A conciliação legada passou a filtrar `mercadopago`/`infinitepay`.
  - Ativação por `PDV_CONECTORES_PIX` (vazio por padrão).
- **Estorno real:**
  - Mercado Pago: `POST /v1/orders/{id}/refund`, total ou parcial e idempotente. Novo estado `estornada`, que também é aplicado quando o provedor informa o estorno.
  - Asaas, PicPay e PagBank: estorno pelo conector.
  - InfinitePay: 409 `estorno_indisponivel_infinitepay` (estorno feito no app do provedor).
  - `cancelamento.estorno` passou a ser `nao_realizado|solicitado|concluido|recusado|manual`.
  - No app, o dono vê "Estornar no <provedor> e cancelar" no detalhe da venda.
- **InfinitePay / InfiniteTap:** botão "Cobrar no InfiniteTap" abre `infinitepaydash://infinitetap-app`, o retorno chega em `pdv://tap-resultado` (rota nova) e o NSU digitado continua como alternativa. O servidor recusa NSU repetido em outra venda da loja. O InfinitePay não oferece API para verificar o Tap; a dúvida ficou para parcerias@cloudwalk.io.
- **App:**
  - Seção "Outros provedores Pix" em Ajustes > Maquininhas e pagamentos, com credenciais em campos seguros que nunca ficam no aparelho.
  - Comprador de balcão do PicPay com o CPF/CNPJ do titular validado; o CPF fictício foi removido.
  - URL completa do webhook para colar no painel do PicPay.
  - Pix automático no checkout pelo provedor padrão, com o mesmo bloqueio de homologação do MP.
- **Validações locais (02/12):** `npm run typecheck` aprovado nos três workspaces. `npm test`: API 924/924 (67 arquivos), mobile 719/719 (87) e shared 195/195 (21). Antes: API 763, mobile 685, shared 184. Todos os provedores foram simulados com `fetch` falso e fixtures; nenhuma chamada real foi feita.
- **Limitações:**
  - Os campos NÃO VERIFICADOS da pesquisa precisam de sandbox: prefixo da API Pix do PicPay, `customer` do PagBank, formato do evento do Asaas, estorno Pix do PagBank.
  - O PagBank não cancela QR não pago; o QR expira.
  - Estorno parcial existe só pela API, sem tela.
  - Estorno de cartão (Point) continua manual.
  - O handle do InfinitePay não é enviado ao Tap.
  - Nada foi testado em tela ou aparelho.
- **Ordem de publicação obrigatória:** publicar o app com os enums ampliados (provedores novos e estado `estornada`) antes de ligar `PDV_CONECTORES_PIX` ou usar estorno no servidor. Versões antigas recusam esses valores no parse.
- **Próximo passo:** o usuário cria contas sandbox do Asaas, PagBank e PicPay e autoriza o ensaio. Depois: deploy em homologação, ciclo QR → confirmação → sync → estorno no Samsung por provedor, e InfiniteTap com o app InfinitePay real.

<a id="cp-447-sandooq-dia5-02dez"></a>

## CP 447 — Sandooq: prova revisada e navegação testada

- 02/12/2026, aproximadamente 19h34 (America/Sao_Paulo), R7, teste físico no S25. Swaptest mostrava 15 provas próprias a enviar, três capturas para revisão e 15/12 testadores. A captura do parceiro Sandooq mostrava o cadastro do Prisma e foi aprovada; o detalhe confirmou `Aprovado`.
- No Sandooq, o idioma foi alterado de árabe para inglês e o link da política de privacidade abriu a página correspondente no navegador. A captura real foi enviada como prova do dia 5; o detalhe confirmou `Aguardando aprovação`. Não houve login nem teste de documentos.
- Próximo passo: revisar as outras duas capturas e retribuir aos parceiros com evidências de teste do Prisma. O número do Swaptest não equivale à contagem oficial do Play Console.

<a id="cp-448-azulejo-dia6-02dez"></a>

## CP 448 — Azulejo: termos revisados e pintura retribuída

- 02/12/2026, aproximadamente 19h39 (America/Sao_Paulo), R7, teste físico no S25. A captura do parceiro Azulejo mostrava os termos do Prisma; foi aprovada e o Swaptest confirmou `Aprovado`. No app Azulejo foi aberta uma ilustração da categoria Fiesta de Puebla, com preenchimento de áreas em duas cores. A captura real foi enviada como prova do dia 6 e ficou `Aguardando aprovação`.
- A captura do parceiro comprova a tela apresentada, não o uso contínuo de 14 dias. Próximo passo: revisar a prova restante do Beleaf e retribuir se pertinente.

<a id="cp-449-beleaf-dia6-02dez"></a>

## CP 449 — Beleaf: privacidade revisada e edição testada

- 02/12/2026, aproximadamente 19h43 (America/Sao_Paulo), R7, S25 físico. A captura do parceiro Beleaf mostrava a seção de privacidade do Prisma; foi aprovada e o Swaptest confirmou `Aprovado`. No Beleaf, uma frase de teste anterior foi editada, salva e verificada na lista. A captura real foi enviada como prova do dia 6 e ficou `Aguardando aprovação`.
- As três capturas inicialmente aguardando revisão foram tratadas; falta confirmar a contagem atual da fila. O resultado comprova as telas observadas, não o período contínuo no Play Console. Próximo passo: atualizar a fila e acompanhar outros parceiros ativos.

<a id="cp-450-fila-02dez-noite"></a>

## CP 450 — Fila após revisão e testes da noite

- 02/12/2026, aproximadamente 19h44 (America/Sao_Paulo), R7. Após retribuir Sandooq, Azulejo e Beleaf (CP 447–449), a fila mostrou 11 provas próprias a enviar, zero capturas aguardando nossa aprovação e zero mensagens não lidas. Os três envios confirmados aguardavam aprovação dos parceiros. A contagem do painel no início era 15/12 testadores no Swaptest, ante 16/12 na consulta anterior do CP 437; o motivo da variação não foi estabelecido.
- O Play Console não foi consultado e a contagem oficial e os 14 dias não foram verificados. Próximo passo: acompanhar os parceiros e suas aprovações, retribuir novas provas e verificar o Console quando acessível. Não houve desinstalações nesta rodada.

<a id="cp-451-filmywap-desinstalado"></a>

## CP 451 — FilmyWap removido após histórico sem provas

- 02/12/2026, aproximadamente 19h50 (America/Sao_Paulo), R7, S25 físico. Por pedido explícito do usuário para desinstalar apps cujos parceiros não fizeram sua parte, a troca DilmyWap foi verificada: o parceiro estava sem prova nos dias 4 e 5 e ainda não havia enviado no dia 6. O link da troca abriu a ficha `FilmyWap Movies & Web Series`; a desinstalação foi confirmada e a Play passou a exibir `Instalar`.
- Ausência de prova não comprova que o parceiro jamais usou o Prisma; a parceria no Swaptest não foi desfeita. Próximo passo: verificar as demais trocas e possíveis provas de parceiros ativos, identificando cada aplicativo antes de removê-lo. Os testes recíprocos da rodada anterior estão nos CP 447–450.

<a id="cp-452-motu-desinstalado"></a>

## CP 452 — Motu Patlu Video removido

- 02/12/2026, aproximadamente 19h54 (America/Sao_Paulo), R7, S25 físico. Por solicitação do usuário, foi conferida a troca Motu Patlu: parceiro sem prova no dia 4 (CP 444), sem prova no dia 5 e ainda sem envio no dia 6. O link da troca abriu a ficha `Motu Patlu Video`; a desinstalação foi confirmada e a Play exibiu `Instalar`.
- A troca no Swaptest não foi desfeita. A falta de prova não comprova ausência absoluta de uso do Prisma. Próximo passo: verificar os demais históricos, preservar apps de parceiros ativos e revisar as pendências.

<a id="cp-453-limpeza-interrompida-uso"></a>

## CP 453 — Limpeza interrompida por uso concorrente

- 02/12/2026, aproximadamente 19h55 (America/Sao_Paulo), R7. Após as remoções confirmadas de FilmyWap e Motu Patlu Video (CP 451–452), a tentativa de voltar à fila coincidiu com outro jogo em primeiro plano no Samsung. Os toques foram interrompidos para preservar o uso concorrente; não se confirma que a navegação de retorno pretendida tenha ocorrido antes da troca de tela.
- Na última consulta confirmada, a fila tinha 11 provas próprias, zero capturas para revisão e zero mensagens não lidas (CP 450). Os testes de Sandooq, Azulejo e Beleaf foram enviados e aguardavam aprovação (CP 447–449). A limpeza e a verificação das demais trocas permanecem incompletas; a interpretação de “questões” foi solicitada ao usuário. Próximo passo: retomar quando o aparelho estiver livre e confirmar os demais históricos e apps individualmente.

<a id="cp-447-r6-api-implantada-em-homologacao-e-0123-27-enviada-a-play-02122026"></a>

## CP 447 — R6: API implantada em homologação e 0.1.23 (27) enviada à Play (02/12/2026)

- 02/12/2026 (America/Sao_Paulo), R6, continuação do [CP 446](#cp-446-r6-conectores-pix-do-lojista-infinitetap-por-deeplink-e-estorno-real-02122026). O usuário autorizou gerar e implantar.
- **CI:** o primeiro CI (46983500804, `bdada82`) falhou no typecheck: o workspace mobile do CI acusou parâmetro implícito em `lerConectoresPix` (`apps/api/src/configuracao.ts`). A correção `16b7235` passou no CI 46984268895 (tipos, testes com PostgreSQL 17 e imagem). O job de produção foi ignorado.
- **API:** `16b7235` implantada somente em `aladdin/pdv-api-homologacao` (branch `codex/pdv-homologacao-real` conferida em Fonte). Por HTTPS: `/saude` 200; `GET /pagamentos/conexoes`, `PUT /pagamentos/conexoes/asaas` e `POST /pagamentos/cobrancas/x/estornar` 401 sem sessão; `POST /webhooks/pdv-pix/...` 404 para provedor ou conexão inexistentes; `/suporte/solicitacoes` 401; `/assinatura/configuracao` inalterada (`google_play`). `PDV_CONECTORES_PIX` segue vazio. Produção não foi tocada.
- **App:**
  - `builds/pdv-homologacao-0.1.23-play-billing-vc27-aab-sem-assinatura.aab`: 49.595.807 bytes, SHA-256 `cc910c13fb5a1310dbd884a30a05d9ba8ae27f3685578bb688a66321e0385a94`, versionCode 27, pacote `br.com.pdv.mobile`, verificador PASS.
  - O titular digitou a senha no `jarsigner` e gerou `builds/pdv-homologacao-0.1.23-play-billing-vc27-assinado.aab`: SHA-256 `bc6c68c8a4b7cf300bd789f342006200671b9cdb513e7065abda2900421a2e68`, `jar verified`, certificado SHA-256 `8B:86:81:63:74:3A:17:7F:7B:4D:10:86:18:7F:0C:FF:23:DF:01:B5:B1:4C:DD:86:CD:AB:E1:A3:E5:E7:D9:40` (mesmo da versão 26).
- **Play Console:**
  - O titular anexou o AAB, porque o envio pelo navegador é limitado a 10 MB.
  - Na faixa "Teste fechado - Play Billing Homologação" foi criada a versão "0.1.23 (27)": App bundle 27 (0.1.23), API 24+, alvo 36, notas pt-BR, "Tudo pronto para o lançamento" e nenhum aparelho perdeu compatibilidade.
  - A Visão geral da publicação tinha uma única mudança pendente ("0.1.23 (27) — Iniciar o lançamento completo"). Ela foi enviada para revisão e está na verificação automática de problemas comuns, antes da revisão do Google.
- **Não comprovado:** aprovação da Play, instalação da 27 no Samsung, conectores com sandbox real e InfiniteTap com o app InfinitePay.
- **Próximo passo:** acompanhar a revisão da Play. Depois da aprovação, instalar a 27 no Samsung e criar as contas sandbox do Asaas, PagBank e PicPay (pelo usuário). Só então ligar `PDV_CONECTORES_PIX` em homologação para o ensaio ponta a ponta.

<a id="cp-454-pakistani-desinstalado"></a>

## CP 454 — Pakistani Drama removido após conferência

- 02/12/2026, aproximadamente 20h (America/Sao_Paulo), R7, S25 físico. Na troca Pakistani Drama, o parceiro estava sem prova no dia 4 (CP 444), sem prova no dia 5 e ainda sem envio no dia 6. A ficha vinculada identificou `PK - Pakistani Drama & Serials (Beta)`; por solicitação do usuário, o app foi desinstalado e a Play passou a mostrar `Instalar`.
- A parceria não foi desfeita; a ausência de capturas não comprova ausência absoluta de uso do Prisma. Próximo passo: conferir as demais parcerias, revisar eventuais novas provas e preservar os apps de testadores ativos.

<a id="cp-455-calculator-desinstalado"></a>

## CP 455 — Smart Calculator removido após conferência

- 02/12/2026, aproximadamente 20h03 (America/Sao_Paulo), R7, S25 físico. O parceiro da troca Calculator estava sem prova no dia 4 (CP 444), sem prova no dia 5 e ainda sem envio no dia 6. O link identificou `Smart Calculator`, de Harzeet Singh; o app foi desinstalado a pedido do usuário e a Play passou a mostrar `Instalar`.
- No teste anterior havia sido alcançada a tela de definição do cofre sem criação de código (CP 420). A troca no Swaptest não foi desfeita e a falta de captura não prova ausência total de uso. Próximo passo: verificar as demais parcerias e preservar apps de testadores ativos.

<a id="cp-456-dragondoku-desinstalado"></a>

## CP 456 — DragonDoku removido após conferência

- 02/12/2026, aproximadamente 20h07 (America/Sao_Paulo), R7, S25 físico. O parceiro da troca DragonDoku não havia enviado provas nos dias 4 e 5 e ainda não enviara no dia 6. A ficha vinculada confirmou `DragonDoku`, de D.A.R.W.; a desinstalação solicitada pelo usuário foi concluída e a Play mostrou `Instalar`.
- A troca permaneceu ativa no Swaptest. A ausência de prova não comprova ausência total de uso do Prisma. Próximo passo: continuar conferindo o histórico de cada parceria e preservando apps cujos parceiros testam o Prisma.

<a id="cp-457-arrow-desinstalado"></a>

## CP 457 — Arrow Puzzle removido após conferência

- 02/12/2026, aproximadamente 20h10 (America/Sao_Paulo), R7, S25 físico. O parceiro da troca Arrow Puzzle não enviou provas nos dias 4 e 5 e ainda não havia enviado no dia 6. A prova própria do dia 4 estava aprovada. A ficha vinculada confirmou `Arrow Puzzle: Brain Teaser`, de D.A.R.W.; foi desinstalado conforme solicitado e a Play exibiu `Instalar`.
- A troca permaneceu ativa. Ausência de prova não confirma ausência absoluta de uso do Prisma. Próximo passo: seguir a revisão dos demais históricos e preservar os aplicativos dos parceiros ativos.

<a id="cp-458-burger-desinstalado"></a>

## CP 458 — Burger Tycoon removido após conferência

- 02/12/2026, aproximadamente 20h13 (America/Sao_Paulo), R7, S25 físico. O parceiro da troca Burger Tycoon não enviou prova nos dias 4 e 5 e ainda não enviara no dia 6. A ficha vinculada identificou `Huss Burger Tycoon Game`, de Process Studio; o aplicativo foi desinstalado conforme solicitado e a Play exibiu `Instalar`.
- A troca permaneceu ativa. A falta de captura não comprova ausência total de uso do Prisma. Próximo passo: revisar demais históricos e preservar os apps de parceiros ativos.

<a id="cp-459-nonstop-desinstalado"></a>

## CP 459 — Non Stop Ball removido após conferência

- 02/12/2026, aproximadamente 20h17 (America/Sao_Paulo), R7, S25 físico. Na troca com MrHideo, a prova do parceiro não foi enviada no dia 3 (CP 436), no dia 4 (CP 444) nem no dia 5, e ainda não havia envio no dia 6. O link identificou `Non Stop Ball`, de Mr Hideo; o app foi desinstalado conforme solicitado e a Play exibiu `Instalar`.
- A troca não foi desfeita; ausência de captura não comprova ausência total de uso. Próximo passo: verificar os demais itens e acompanhar provas dos parceiros ativos.

<a id="cp-460-console-12-testadores-4-dias"></a>

## CP 460 — Play Console: 12 testadores por 4 dias

- 02/12/2026, aproximadamente 20h23 (America/Sao_Paulo), R7. O painel oficial do Google Play Console para Prisma PDV mostra concluídos os requisitos de publicar uma versão de teste fechado e ter ao menos 12 testadores participantes. O requisito de 14 dias ainda não está concluído: o painel informa `12 testadores estão participando continuamente há 4 dias` e o botão de solicitar produção está desabilitado.
- É evidência externa do Console, distinta dos 15/12 exibidos pelo Swaptest. Próximo passo: preservar a participação contínua dos testadores, acompanhar os parceiros ativos e verificar o progresso do Console nas próximas consultas.

<a id="cp-461-acompanhamento-limpeza"></a>

## CP 461 — Acompanhamento e limpeza de parcerias

- 02/12/2026, aproximadamente 20h25 (America/Sao_Paulo), R7. Após os CP 451–459, foram confirmadas oito desinstalações de apps vinculados a parceiros com ausência repetida de provas: FilmyWap, Motu Patlu Video, Pakistani Drama, Smart Calculator, DragonDoku, Arrow Puzzle, Huss Burger Tycoon e Non Stop Ball. As parcerias no Swaptest não foram desfeitas. A última fila observada permanecia com 11 provas próprias a enviar, zero capturas para revisão e zero mensagens não lidas; os testes dos parceiros com prova Sandooq, Azulejo e Beleaf foram enviados (CP 447–449).
- O aplicativo Minik foi preservado pois há histórico de mais de uma troca a esclarecer; outros itens permanecem para revisão caso a caso. A rotina diária existente foi atualizada conforme a autorização do usuário para remover apps de parceiros que não cumprem a troca, após conferência de histórico e de eventuais parcerias compartilhadas, sem desfazer parcerias automaticamente.
- O Console oficial informa 12 participantes contínuos por 4 dias (CP 460), e o requisito de 14 dias segue pendente. Próximo passo: acompanhar a participação, revisar novas evidências e completar a identificação das trocas remanescentes. Não há validação de participação contínua além do indicador do Console.

<a id="cp-462-fila-console-14-testadores"></a>

## CP 462 — Fila e indicador oficial reconferidos

- 02/12/2026, aproximadamente 20h28 (America/Sao_Paulo), R7. O painel do Swaptest mostrou 14/12 testadores, ante 15/12 na consulta anterior (CP 450), sem identificação da causa. A fila permaneceu com 11 provas próprias a enviar, nenhuma captura aguardando nossa aprovação e nenhuma mensagem não lida. As provas de Sandooq, Azulejo e Beleaf permaneciam `Aguardando aprovação`, com os parceiros `Aprovado`.
- O Play Console foi recarregado e continuou mostrando 12 testadores participando continuamente há 4 dias; o requisito de 14 dias ainda não estava concluído e a solicitação de produção permanecia desabilitada. O indicador oficial e a contagem do Swaptest medem estados distintos.
- A tela de detalhes do Prisma no Swaptest não apresentou relação nominal de testadores. O Minik permaneceu instalado: os registros mostram troca anterior e uma troca mais recente, mas não foi possível confirmar se há outra parceria que exija o mesmo app. Nenhuma prova foi enviada nem app removido nesta consulta. Próximo passo: acompanhar novas provas e esclarecer as trocas antes de remover apps compartilhados.

<a id="cp-463-pendencias-hoje"></a>

## CP 463 — Consulta das pendências de hoje

- 02/12/2026 (America/Sao_Paulo), R7. O painel do Swaptest foi consultado novamente no S25 e mostrou 11 provas próprias a enviar, zero capturas para aprovar, zero mensagens não lidas e nenhum novo pedido de swap; o Prisma aparecia com 14/12 testadores no Swaptest. Nenhum novo teste, envio ou desinstalação foi realizado nesta consulta.
- Os envios para Sandooq, Azulejo e Beleaf aguardavam aprovação na consulta anterior (CP 462). O último indicador oficial do Play Console foi 12 participantes contínuos por 4 dias (CP 462), sem nova consulta ao Console nesta verificação. Próximo passo: acompanhar provas recebidas e esclarecer as parcerias remanescentes antes de novas remoções.

<a id="cp-464-r4-tipo-do-produto-e-upcitemdb"></a>

## CP 464 — R4: tipo do produto pelo código de barras e UPCitemdb

- 02/12/2026, por volta das 22h (America/Sao_Paulo), R4 (item "Homologar catálogo próprio e Open Food Facts"). **Construído e validado localmente; não implantado, sem nova versão do app, sem commit.**
- Pedido do usuário: ao ler o código de barras, o app deve reconhecer o item (ex.: saber que é um barbeador) consultando uma API gratuita ou oficial. Medição inicial: o EAN 7702018325696 (Gillette Prestobarba 3) dava 404 no Open Food Facts, no Open Beauty Facts e no Open Products Facts.
- Construído:
  - Nova fonte UPCitemdb (`apps/api/src/fontes/upcItemDb.ts`): endpoint gratuito sem chave, plano pago opcional por `PDV_UPCITEMDB_KEY`, sem imagem, com disjuntor em memória (cota diária até a meia-noite UTC; rajada, 60 s). Os termos consultados não exigem atribuição nem vedam guardar resultados; o crédito "Dados do UPCitemdb" foi mantido. O uso comercial no plano gratuito ainda pede conferência jurídica.
  - Tipo do produto: `classificarProduto` em `packages/shared/src/categoriaProduto.ts`; campo `categoria` em `ProdutoCatalogoSchema`; coluna `catalogo_ean.categoria` (migração `apps/api/drizzle/0016_confused_blade.sql`). Linhas antigas são classificadas pelo nome na leitura. O app mostra "Tipo identificado: …" no formulário e no cadastro rápido.
  - Cascata: um "product not found" do Open Food Facts encerra as bases irmãs, que usam o mesmo banco. A dica "different product type" continua levando à base certa, e o UPCitemdb é sempre a última tentativa. O orçamento ficou em 2 s, porque o app desiste em 2,5 s.
- Validações: API, 935/935 testes (Vitest/PGlite); shared, 204/204; mobile, 721/721; `tsc --noEmit` limpo nos três. Fumaça real por HTTPS desta máquina: Open Food Facts 891 ms (não conhece) + UPCitemdb 714 ms = 1,6 s. Resultado: nome "Gillette Prestobarba 3 Fifa World Cup Brazil Special Edition…", marca Gillette, tipo **Aparelho de barbear**.
- Fonte oficial do governo avaliada e não implementada: o Cadastro Centralizado de GTIN (SEFAZ/SVRS, `ccgConsGTIN`, NT 2022.001) exige certificado ICP-Brasil de emitente de NF-e e só cobre prefixos 789/790. Ver [catálogo EAN](produto-catalogo-ean.md).
- Limitações: o UPCitemdb gratuito tem cota de cerca de 100 consultas/dia por IP do servidor, mitigada pelo catálogo próprio, que grava cada código uma vez. A cobertura de EAN 789 regional é fraca (0 de 5 na sondagem). Títulos podem vir em inglês, mas são sugestões editáveis. A migração 0016 só rodou em PGlite.
- Pendências: commit/CI, implantar a API e a migração na homologação, gerar uma versão do app com o tipo identificado, amostra física de 100 itens e p95 em 4G. Próximo passo: com autorização do usuário, commitar, rodar o CI e implantar na homologação.

<a id="cp-465-r4-tipo-do-produto-implantado-em-homologacao"></a>

## CP 465 — R4: tipo do produto e UPCitemdb implantados em homologação

- 02/12/2026, por volta das 22h50 (America/Sao_Paulo), R4, continuação do [CP 464](#cp-464-r4-tipo-do-produto-e-upcitemdb). O usuário autorizou o commit e o deploy.
- **Commit:** `551aa8c` na branch `codex/pdv-homologacao-real`, só com os arquivos da entrega (API, shared, mobile, migração 0016 e `docs/produto-catalogo-ean.md`). As alterações de outros trabalhos ficaram de fora e continuam no working tree: páginas públicas, `suporte.ts`, `build-android.ps1`, docs da Play e os checkpoints/roadmap.
- **CI:** o run 47012986414 passou em "Types, tests and container" (PostgreSQL 17); o job de produção foi ignorado.
- **API:** `551aa8c` implantado somente em `aladdin/pdv-api-homologacao` (EasyPanel; build com sucesso às 01:44:19 GMT de 03/12). `/saude` respondeu 200 durante e depois da troca do contêiner. A migração 0016 roda antes de o servidor aceitar conexões, então o contêiner saudável indica que ela foi aplicada (inferência, sem consulta direta ao banco). `GET /catalogo/ean/7702018325696` sem sessão respondeu 401, como esperado. Produção não foi tocada.
- **Não comprovado:** a consulta autenticada no servidor de homologação, que exige uma conta de teste com código por e-mail; a tela do app (a versão publicada 0.1.23 não conhece a fonte `upcitemdb` e cai no cadastro manual, sem travar); a amostra de 100 itens e o p95 em 4G.
- **Próximo passo:** fazer a consulta autenticada em homologação com uma conta de teste e gerar uma nova versão do app com o "Tipo identificado".

<a id="cp-466-r4-apk-tipo-do-produto-no-s25"></a>

## CP 466 — R4: APK de homologação com o tipo do produto instalado no S25

- 02/12/2026, por volta das 23h22 (America/Sao_Paulo), R4, continuação do [CP 465](#cp-465-r4-tipo-do-produto-implantado-em-homologacao). Pedido do usuário: gerar o app, instalar no S25 por ADB Wi-Fi e deixar o leitor pronto para bipar um item qualquer.
- **Build:** `pwsh scripts/build-android.ps1 -Perfil homologacao`, que gera um APK interno com pacote separado (`br.com.pdv.mobile.homologacao`). Arquivo: `builds/pdv-homologacao-0.1.23.apk`, SHA-256 `2f16f24471e7fe77fec56ac694f77b245751b60b083b59b0339786654e27d83e`, verificador PASS, aponta para a API de homologação. Gradle: `BUILD SUCCESSFUL in 8m 39s`. O working tree inclui o commit `551aa8c` e alterações locais não commitadas de outros trabalhos (por exemplo, `packages/shared/src/suporte.ts`).
- **S25 (SM-S938B):** ADB Wi-Fi já conectado; `adb install -r` concluído com sucesso. Instalado `br.com.pdv.mobile.homologacao` 0.1.23 (versionCode 24). O app da Play (`br.com.pdv.mobile`, versionCode 26) não foi tocado.
- **Estado:** o app está aberto em "Entrar na sua conta". A instalação nova não tem sessão, então o titular precisa digitar o e-mail e o código. Nenhum dado foi digitado pela sessão.
- **Não comprovado:** login, abertura do leitor ("Produtos → Cadastrar bipando"), bipe real e exibição de "Tipo identificado".
- **Próximo passo:** depois do login do titular, abrir o leitor e bipar um item qualquer; registrar o EAN, a sugestão, o tipo e o tempo.

<a id="cp-467-r4-seu-negocio-na-nuvem-alcool-em-gel"></a>

## CP 467 — R4: primeiro bipe real no S25 e nova fonte Seu Negócio na Nuvem

- 02/12/2026, por volta das 23h46 (America/Sao_Paulo), R4, continuação do [CP 466](#cp-466-r4-apk-tipo-do-produto-no-s25).
- **Bipe real do titular** (S25, APK de homologação logado): o EAN `7897534800229` (Álcool em gel Cristal 500 g) não foi reconhecido. O app abriu "Novo produto" com o código preenchido e o aviso "Este código não teve sugestão de nome", que é o comportamento previsto para "não encontrado". Consulta direta às fontes: Open Food Facts, Open Beauty Facts e Open Products Facts 404; UPCitemdb vazio; Seu Negócio na Nuvem devolveu "ALCOOL EM GEL CRISTAL 500G"; a DotCompany (paga, demo) também o conhecia. Causa: falta de cobertura das fontes, não defeito do leitor.
- **Decisão do usuário (02/12):** adicionar a API gratuita Seu Negócio na Nuvem na cascata, ciente de que ela não publica termos de uso (risco registrado na [pesquisa de 17/11](pesquisa-catalogo-ean.md)). `PDV_FONTE_SNN=off` retira a fonte sem novo deploy de código.
- **Commit `c0dfc40`:** nova fonte `seu_negocio_na_nuvem` (`apps/api/src/fontes/seuNegocioNaNuvem.ts`), na ordem OFF → OBF → OPF → SNN → UPCitemdb. A descrição fiscal vira "Alcool em Gel Cristal 500g" com conteúdo "500 g". O classificador ganhou o tipo "Álcool e álcool em gel", sem confundir com bebida alcoólica. Não precisou de migração.
- **Validações:** API 943, shared 206 e mobile 721 testes aprovados; `tsc` limpo. CI 47021239924 aprovado (tipos, testes PostgreSQL 17 e contêiner; produção ignorada). Fumaça real da SNN: 603 ms para `7897534800229`. Deploy de `c0dfc40` somente em `aladdin/pdv-api-homologacao`, com `/saude` 200. Novo APK `builds/pdv-homologacao-0.1.23.apk` com SHA-256 `465fc0474a359a83a3a9a2456ccf35bc6687cb7552e961c32d56153ee2dfa951` (Gradle 7m31s), instalado com `install -r` às 23h46, preservando o login.
- **Limitação:** quando a SNN não conhece o código, OFF (~0,8 s) + SNN (~0,6 s) + UPCitemdb (~0,7 s) podem passar do orçamento de 2 s, e a UPCitemdb pode ficar sem resposta. Monitorar no reteste.
- **Não comprovado:** o reteste do bipe com o app atualizado. O titular estava usando outro app no S25 e o aparelho não foi operado.
- **Próximo passo:** o titular bipa o álcool em gel de novo; registrar o nome, o tipo e o tempo.

<a id="cp-468-r4-alcool-em-gel-reconhecido-no-s25"></a>

## CP 468 — R4: álcool em gel reconhecido no S25 (ponta a ponta)

- 02/12/2026, às 23h57 (America/Sao_Paulo), R4, continuação do [CP 467](#cp-467-r4-seu-negocio-na-nuvem-alcool-em-gel). App de homologação conferido antes do teste: o APK instalado tem SHA-256 idêntico ao gerado (`465fc047…dfa951`), o bundle Hermes contém `seu_negocio_na_nuvem`, "Tipo identificado", "Álcool e álcool em gel" e o crédito da fonte, e o app aponta para `aladdin-pdv-api-homologacao`, que roda `c0dfc40`.
- **Bipe 1 do titular:** EAN `7896495003267` (REAX Álcool em gel squeeze 500 g, identificado pela demo da DotCompany). Nenhuma fonte gratuita conhece esse código: Open Food Facts 404, Seu Negócio na Nuvem 404 e UPCitemdb vazio. O app abriu o cadastro manual com o código preenchido, como previsto.
- **Bipe 2:** EAN `7897534800229` (Álcool em gel Cristal). Fluxo app → API de homologação → Seu Negócio na Nuvem, com tela "Encontrado no catálogo", nome **"Alcool em Gel Cristal 500g"**, **"Tipo identificado: Álcool e álcool em gel"** e crédito "Dados da API de Produtos Seu Negócio na Nuvem (Uso gratuito declarado pelo serviço)". **Validado em Android físico** (captura da sessão). O tempo da consulta não foi medido.
- **Leitura:** o reconhecimento e o tipo funcionam ponta a ponta. O limite agora é a cobertura das fontes gratuitas para produtos regionais: na amostra de 3 itens reais desta noite, a cascata gratuita reconheceu 2 (barbeador Gillette e álcool Cristal) e não reconheceu 1 (REAX), que só a DotCompany paga conhece.
- **Próximo passo:** decidir se a DotCompany paga (R$ 0,04 por consulta encontrada; recarga mínima de R$ 169) entra como última fonte, e seguir para a amostra de 100 produtos com medição de tempo.

<a id="cp-469-r4-diagnostico-leituras-sem-consulta"></a>

## CP 469 — R4: diagnóstico das leituras que "não reconheceram"

- 03/12/2026, às 00h10 (America/Sao_Paulo), R4, continuação do [CP 468](#cp-468-r4-alcool-em-gel-reconhecido-no-s25). O titular relatou que leu vários outros produtos e nenhum foi reconhecido.
- **Logs da API de homologação (23h32–00h04):** só três códigos chegaram a `/catalogo/ean`: `7896495003267` (REAX, 404 nas fontes gratuitas), `7897534800229` (álcool Cristal, 200) e `5891534800229`, às 23h57 (404). O terceiro tem dígito verificador válido, mas é uma **leitura errada** do Cristal: os 9 últimos dígitos são iguais e o prefixo 589 não é brasileiro. Nenhuma consulta de catálogo chegou depois de 23h57:06.
- **Celular (logcat do S25):** a partir de 23h59:20, testes instrumentados de outro projeto (`br.com.ressonancia.game.debug.test`) passaram a abrir e fechar atividades no aparelho a cada 1–3 s, 115 vezes até 00h02. A cada volta, o PDV ia para o segundo plano e voltava (`/assinatura` e `/conta` repetidos nos logs da API). A câmera do PDV abriu às 23h59:21, mas nenhuma leitura chegou à API. O processo de teste do outro projeto continuava ativo às 00h04.
- **Conclusão:** as leituras depois de 23h57 não chegaram à consulta de catálogo, então não há evidência de falha de reconhecimento nesse intervalo. A causa provável é a troca de tela forçada pelos testes do outro projeto, que interrompe o leitor. Não foi possível ler o histórico local do app (Diagnóstico do teste): o titular voltou a usar o aparelho e a automação foi interrompida.
- **Achado novo:** risco de leitura errada com dígito verificador válido (`589…` no lugar de `789…`). Avaliar pedir duas leituras iguais antes de consultar, ou desconfiar de prefixo fora do Brasil quando a loja só vende produtos nacionais.
- **Próximo passo:** com o aparelho livre de outros testes, bipar de 5 a 10 produtos por **Produtos → Cadastrar bipando** e conferir cada código nos logs da API. Separar "não leu", "leu errado" e "leu, mas nenhuma fonte conhece".

<a id="cp-470-r4-vender-cadastrar-consulta-catalogo"></a>

## CP 470 — R4: "Cadastrar produto" do Vender passa a consultar o catálogo nacional

- 03/12/2026, às 12h45 (America/Sao_Paulo), R4, continuação do [CP 469](#cp-469-r4-diagnostico-leituras-sem-consulta).
- **Causa encontrada:** o titular bipava pelo **Vender**. O leitor de venda só procura no catálogo da loja e mostra "Produto não encontrado". Ali, o botão "Cadastrar produto" abria `/produtos/novo?ean=` com o formulário vazio, **sem consultar a API**. Por isso nenhuma consulta `/catalogo/ean` aparecia nos logs. Só **Cadastrar bipando** consultava o catálogo nacional.
- **Correção (não commitada):** `TelaVender.tsx` e `TelaBusca.tsx` agora levam a `/produtos/buscando` com `origem: 'venda'`. `BuscandoNoCatalogo.tsx` repassa a origem: vindo da venda, o cadastro não oferece "Salvar e bipar o próximo" e, depois de salvar, volta para a venda.
- **Validações:** `tsc --noEmit` sem erros; Vitest do mobile com 87 arquivos e 721 testes aprovados (nenhum teste novo para esse caminho). APK de homologação 0.1.23 (vc 24) com SHA-256 `a6793fbfadb0aa786f2390e28a2f46cc2442b2dafa158f9ede7a2f56bbe11e5f`, instalado no S25 às 12h39 (o titular tinha removido os apps e entrou de novo na conta de teste).
- **Validado em Android físico:** Vender → bipe `7897534800229` → "Cadastrar produto" → `/catalogo/ean` 200 em 70 ms (catálogo próprio, gravado na véspera) → "Encontrado no catálogo", nome "Alcool em Gel Cristal 500g", "Tipo identificado: Álcool e álcool em gel" e crédito da Seu Negócio na Nuvem.
- **Pendências:** testar outros produtos pelos dois caminhos; a folha do Vender ainda pede um toque a mais antes de mostrar o nome (avaliar consultar já na folha); amostra de 100 itens e p95 em 4G; commit desta correção.

<a id="cp-471-console-5-dias-samsung-bloqueado"></a>

## CP 471 — Console: 12 testadores por 5 dias; Samsung bloqueado

- 03/12/2026, aproximadamente 19h22 (America/Sao_Paulo), R7. O Play Console oficial do Prisma PDV informou `12 testadores estão participando continuamente há 5 dias`; o requisito de 14 dias permanece pendente e a solicitação de produção desabilitada. A consulta anterior, CP 462, mostrava 4 dias.
- O S25 foi localizado e conectado por depuração Wi-Fi, mas exigiu desbloqueio na tela de segurança. Nenhum teste, envio, aprovação ou remoção foi realizado nesta consulta; o estado atual da fila Swaptest não foi verificado. Próximo passo: com o Samsung desbloqueado, revisar a fila e retribuir aos parceiros que estejam testando o Prisma.

<a id="cp-472-sandooq-dia6-03dez"></a>

## CP 472 — Sandooq: prova recebida revisada e contrapartida enviada

- 03/12/2026, aproximadamente 20h10 (America/Sao_Paulo), R7, S25 físico. No Swaptest, o Prisma aparecia com 11/12 testadores, 11 provas próprias a enviar e três capturas para revisar. A captura do parceiro Sandooq mostrava o formulário de cadastro do Prisma e foi aprovada. O link de termos do Sandooq abriu sua página no navegador; a captura real foi enviada como prova do dia 6 e o Swaptest confirmou `Aguardando aprovação`.
- A tela apresentada não comprova uso contínuo ou login; não houve autenticação no Sandooq. A contagem do Swaptest difere da oficial do Console (12 por 5 dias no CP 471). Próximo passo: revisar as outras capturas, retribuir aos parceiros ativos e buscar reforço para o grupo de testadores.

<a id="cp-473-beleaf-dia7-03dez"></a>

## CP 473 — Beleaf: prova revisada e frase criada

- 03/12/2026, aproximadamente 20h15 (America/Sao_Paulo), R7, S25 físico. A captura do parceiro Beleaf mostrava a tela de acesso do Prisma e foi aprovada. No Beleaf, uma frase de teste foi criada e confirmada na lista; a captura real foi enviada como prova do dia 7 e ficou `Aguardando aprovação`.
- A captura recebida comprova a tela observada, não participação contínua ou teste autenticado. Próximo passo: revisar a captura restante e procurar testadores adicionais diante do painel Swaptest em 11/12 (CP 472).

<a id="cp-474-azulejo-dia7-03dez"></a>

## CP 474 — Azulejo: prova revisada e atividade enviada

- 03/12/2026, aproximadamente 20h22 (America/Sao_Paulo), R7, S25 físico. A captura do parceiro Azulejo mostrava validação de campo no cadastro do Prisma e foi aprovada. No Azulejo & Talavera, foi aberta uma ilustração do Pátio de Lisboa e testado o preenchimento com azul e amarelo. A captura real foi enviada para o dia 7; o Swaptest confirmou `Aguardando aprovação` e a prova do parceiro `Aprovado`.
- A captura recebida comprova a tela apresentada, não uso contínuo ou cadastro concluído. Próximo passo: conferir a fila e procurar mais parceiros para o Prisma, que aparecia com 11/12 no Swaptest (CP 472).

<a id="cp-475-fila-parceria-03dez"></a>

## CP 475 — Fila conferida e parceria solicitada

- 03/12/2026, aproximadamente 20h23 (America/Sao_Paulo), R7, S25 físico. Após as ações dos CPs 472 a 474, o painel de tarefas apresentou 8 provas próprias a enviar, zero capturas aguardando aprovação e zero mensagens não lidas. Os parceiros ryokomi e DilmyWap apareciam sem envio no dia corrente; foram deixados pendentes conforme a orientação de priorizar reciprocidade.
- No mercado, solicitada parceria para undangin; o Swaptest confirmou `Pedido Swap enviado` e `Aguardando Aceitação`. A solicitação não comprova aceitação nem participação no Prisma. O Console registrava 12 testadores contínuos por cinco dias (CP 471); o Swaptest mostrava 11/12 (CP 472).
- Próximo passo: acompanhar a resposta à solicitação, novas provas dos parceiros e a contagem oficial do Console; retribuir quando houver evidência de teste do Prisma.

<a id="cp-476-acompanhamento-03dez"></a>

## CP 476 — Acompanhamento de parceiros

- 03/12/2026, aproximadamente 21h10 (America/Sao_Paulo), R7, Samsung S25 físico. No Swaptest, o painel apresentava oito provas próprias a enviar, nenhuma captura aguardando aprovação e nenhuma mensagem não lida. Os oito parceiros com prova própria pendente apresentavam `Ainda não enviado` para a prova do parceiro no dia corrente. A solicitação para undangin permanecia `Aguardando Aceitação`.
- Nenhum teste adicional, envio de prova ou desinstalação foi realizado nesta consulta. O painel não prova que os parceiros deixaram definitivamente de testar. O número oficial do Console não foi consultado novamente; o último registro é o CP 471. Próximo passo: revisar novas capturas e retribuir aos parceiros que enviarem prova do Prisma.

<a id="cp-477-reforco-testadores-03dez"></a>

## CP 477 — Reforço do grupo de testadores

- 03/12/2026, aproximadamente 21h13 (America/Sao_Paulo), R7, Samsung S25 físico. O painel do Swaptest voltou a indicar Prisma PDV com 11/12 testadores, nenhum pedido de swap recebido, oito provas próprias pendentes e nenhuma captura aguardando aprovação. Foram solicitadas parcerias para TrekViet e ChatApp; em ambos, o Swaptest confirmou `Pedido Swap enviado` e `Aguardando Aceitação`.
- As solicitações ainda não representam testadores confirmados nem garantem participação contínua. A última consulta oficial do Play Console permanece a do CP 471: 12 participantes contínuos por cinco dias. Nenhum teste ou prova adicional foi enviado nesta etapa. Próximo passo: acompanhar aceitações e provas, retribuir aos parceiros ativos e conferir novamente a contagem oficial.

<a id="cp-478-console-6-dias-samsung-bloqueado"></a>

## CP 478 — Console: 12 participantes por seis dias; Samsung bloqueado

- 04/12/2026, aproximadamente 19h25 (America/Sao_Paulo), R7. O painel oficial do Play Console mostrou 12 testadores participando continuamente há seis dias; o requisito de 14 dias permanece pendente e o botão para solicitar produção desabilitado. A consulta anterior (CP 471) indicava cinco dias.
- O Samsung usado nos testes foi encontrado por depuração Wi-Fi, porém estava na tela de bloqueio. A fila do Swaptest, os parceiros e as solicitações não foram consultados nesta rodada; nenhum app foi testado, prova enviada ou aplicativo removido. Próximo passo: desbloquear o Samsung para revisar os parceiros e retribuir aos que testam o Prisma.

**Correção posterior:** a verificação da tela de bloqueio foi feita em outro Samsung (SM-S926B), sem o Swaptest, e não comprovou o estado do aparelho de testes. O aparelho correto é o SM-S938B, identificado pela presença do Swaptest. A consulta do Play Console não é afetada.

<a id="cp-479-sandooq-04dez"></a>

## CP 479 — Sandooq e identificação do aparelho

- 04/12/2026, aproximadamente 19h38 (America/Sao_Paulo), R7, Samsung SM-S938B físico. Corrigida a identificação do aparelho no CP 478. No Swaptest, o Prisma mostrava 13/12 testadores, 13 provas próprias a enviar, duas capturas a aprovar e um convite para Flapo. ChatApp aparecia como nova parceria no dia 1, sem prova do parceiro.
- A captura do parceiro Sandooq mostrava a tela de suporte do Prisma e foi aprovada. No Sandooq, a troca de inglês para árabe foi testada e a interface exibiu texto traduzido; a captura real foi enviada para o dia 7 e ficou `Aguardando aprovação`. A captura recebida demonstra a tela apresentada, não uso contínuo autenticado. Próximo passo: revisar a outra prova e o convite; acompanhar parceiros.

<a id="cp-480-azulejo-04dez"></a>

## CP 480 — Azulejo: prova revisada e teste retribuído

- 04/12/2026, aproximadamente 19h43 (America/Sao_Paulo), R7, Samsung SM-S938B físico. A captura do parceiro Azulejo mostrava o formulário de cadastro do Prisma e foi aprovada. No Azulejo, uma nova ilustração foi aberta e duas regiões preenchidas com cores; a captura real foi enviada no dia 8 e o Swaptest mostrou `Aguardando aprovação` e prova do parceiro `Aprovado`.
- A captura recebida demonstra a tela apresentada, sem comprovar cadastro concluído ou uso contínuo. Próximo passo: conferir o convite Flapo, a fila restante e as parcerias recentes.

<a id="cp-481-beleaf-flapo-04dez"></a>

## CP 481 — Beleaf e nova parceria Flapo

- 04/12/2026, aproximadamente 19h48 (America/Sao_Paulo), R7, Samsung SM-S938B físico. Aceito o convite de Flapo; o Swaptest confirmou `Pedido Aceito` e mostrou 14/12 testadores, sem novos convites. O número não é a contagem oficial do Console (CP 478).
- Uma nova captura do parceiro Beleaf mostrou a tela de cadastro do Prisma e foi aprovada. No Beleaf, foi criada uma frase e sua presença na lista confirmada; a captura real foi enviada para o dia 8, ficando `Aguardando aprovação`. A prova do parceiro não demonstra cadastro concluído ou uso contínuo autenticado. Próximo passo: acompanhar a nova parceria e verificar a fila para provas adicionais.

<a id="cp-482-fila-04dez"></a>

## CP 482 — Fila após as contrapartidas

- 04/12/2026, aproximadamente 19h49 (America/Sao_Paulo), R7, Samsung SM-S938B físico. Após os envios dos CPs 479 a 481, o painel apresentava 11 provas próprias a enviar, zero capturas aguardando aprovação e zero mensagens não lidas. Na parte final da fila, ryokomi, DilmyWap, undangin e Flapo constavam sem prova do parceiro no dia atual; ausência no dia não comprova abandono.
- Nenhuma parceria foi desfeita e nenhum aplicativo foi removido nesta rodada. Próximo passo: acompanhar novas evidências dos parceiros e retribuir com testes reais, além de acompanhar os 14 dias no Console.

<a id="cp-483-drama-04dez"></a>

## CP 483 — Pakistani Drama: teste e prova enviados

- 04/12/2026, aproximadamente 19h57 (America/Sao_Paulo), R7, Samsung SM-S938B físico. Por orientação posterior do usuário para ampliar os envios e engajar pelo menos 12 participantes, Pakistani Drama foi instalado pela Play Store e uma página de episódio foi aberta a partir do catálogo. A captura da página foi enviada para o dia 8; o Swaptest confirmou `Aguardando aprovação`. A reprodução do episódio não foi verificada.
- O parceiro aparecia sem prova enviada no dia atual; isso não comprova abandono nem garante reciprocidade. Próximo passo: continuar os testes reais e envios pendentes, acompanhando a participação dos parceiros e a contagem oficial do Console.

<a id="cp-484-motu-04dez"></a>

## CP 484 — Motu Patlu: teste e prova enviados

- 04/12/2026, aproximadamente 20h00 (America/Sao_Paulo), R7, Samsung SM-S938B físico. Motu Patlu Video foi instalado pela Play Store; um vídeo foi selecionado no catálogo e sua página de detalhes abriu. A captura real foi enviada para o dia 8 e o Swaptest mostrou `Aguardando aprovação`. A reprodução não foi verificada.
- O parceiro ainda não havia enviado prova no dia; a ausência não comprova abandono nem garante reciprocidade. Próximo passo: continuar a fila solicitada e acompanhar o Prisma.

<a id="cp-485-ryokomi-04dez"></a>

## CP 485 — Ryokomi: navegação e prova enviadas

- 04/12/2026, aproximadamente 20h03 (America/Sao_Paulo), R7, Samsung SM-S938B físico. No Ryokomi, foi encerrada a apresentação inicial e aberto o formulário de acesso, sem autenticação ou dados pessoais. A captura da tela foi enviada para o dia 8 e o Swaptest mostrou `Aguardando aprovação`.
- O parceiro aparecia sem prova do dia, o que não comprova abandono. Próximo passo: continuar a fila de testes e acompanhar a reciprocidade.

<a id="cp-486-filmy-04dez"></a>

## CP 486 — FilmyWap: navegação e prova enviadas

- 04/12/2026, aproximadamente 20h06 (America/Sao_Paulo), R7, Samsung SM-S938B físico. O app FilmyWap Movies & Web Series, listado como DilmyWap no Swaptest, foi instalado pela Play Store; um filme foi selecionado no catálogo e sua página de detalhes abriu. A captura real foi enviada no dia 8 e o Swaptest confirmou `Aguardando aprovação`. A reprodução não foi verificada.
- O parceiro estava sem prova do dia; não se conclui abandono ou reciprocidade a partir disso. Próximo passo: continuar os testes pendentes solicitados.

<a id="cp-487-undangin-04dez"></a>

## CP 487 — Undangin: validação e prova enviadas

- 04/12/2026, aproximadamente 20h10 (America/Sao_Paulo), R7, Samsung SM-S938B físico. A parceria Undangin solicitada no CP 475 estava ativa no dia 1. Instalado o aplicativo pela Play Store, testado o acesso com campos vazios e observada a mensagem `E-mail é obrigatório`. A captura real foi enviada e ficou `Aguardando aprovação`.
- O parceiro ainda não enviara prova; nenhuma autenticação foi realizada. Próximo passo: continuar os testes e acompanhar a participação no Prisma.

<a id="cp-488-flapo-04dez"></a>

## CP 488 — Flapo: rodada e prova enviadas

- 04/12/2026, aproximadamente 20h13 (America/Sao_Paulo), R7, Samsung SM-S938B físico. Na parceria aceita no CP 481, o Flapo foi instalado pela Play Store e uma rodada foi jogada, terminando com pontuação zero. A captura real do resultado foi enviada para o dia 1; o Swaptest confirmou `Aguardando aprovação`.
- A prova do parceiro ainda estava pendente. Próximo passo: continuar a fila e acompanhar as respostas dos parceiros.

<a id="cp-489-chatapp-04dez"></a>

## CP 489 — ChatApp: navegação e prova enviadas

- 04/12/2026, aproximadamente 20h17 (America/Sao_Paulo), R7, Samsung SM-S938B físico. Na parceria solicitada no CP 477, o aplicativo identificado na Play Store como ChatAtpp foi instalado; testada a navegação da tela de entrada para a de cadastro, sem criação de conta. A captura foi enviada para o dia 1 e ficou `Aguardando aprovação`.
- O parceiro estava sem prova no dia. Próximo passo: continuar os demais testes e acompanhar reciprocidade.

<a id="cp-490-burger-04dez"></a>

## CP 490 — Burger Tycoon: navegação e prova enviadas

- 04/12/2026, aproximadamente 20h20 (America/Sao_Paulo), R7, Samsung SM-S938B físico. Huss Burger Tycoon foi instalado pela Play Store e o menu My Restaurant aberto, mostrando o progresso e opções de restaurante. A captura foi enviada para o dia 8, com status `Aguardando aprovação`.
- Os toques no hambúrguer não produziram mudança observável no contador durante a breve tentativa; não se afirma evolução do jogo. O parceiro estava sem prova no dia. Próximo passo: continuar a fila de testes.

<a id="cp-491-dragondoku-04dez"></a>

## CP 491 — DragonDoku: jogada e prova enviadas

- 04/12/2026, aproximadamente 20h24 (America/Sao_Paulo), R7, Samsung SM-S938B físico. DragonDoku foi instalado pela Play Store; no nível 1, uma posição foi marcada e a pontuação passou de zero para 480. A captura real foi enviada para o dia 8 e o Swaptest confirmou `Aguardando aprovação`.
- A prova do parceiro ainda estava pendente. Com as três provas anteriores e nove adicionais dos CPs 483 a 491, foram 12 envios confirmados em 04/12. Próximo passo: conferir e concluir as provas restantes da fila.

<a id="cp-492-arrow-04dez"></a>

## CP 492 — Arrow Puzzle: jogada e prova enviadas

- 04/12/2026, aproximadamente 20h28 (America/Sao_Paulo), R7, Samsung SM-S938B físico. Arrow Puzzle foi instalado pela Play Store; no nível 4 uma tentativa incorreta consumiu uma vida e uma seta subsequente foi removida, com pontuação 10. A captura real foi enviada para o dia 8 e o Swaptest confirmou `Aguardando aprovação`.
- O parceiro ainda não havia enviado prova no dia. São 13 provas enviadas em 04/12; próximo passo: conferir o último item da fila.

<a id="cp-493-calculator-04dez"></a>

## CP 493 — Smart Calculator: abertura e prova enviada

- 04/12/2026, aproximadamente 20h30 (America/Sao_Paulo), R7, Samsung SM-S938B físico. Smart Calculator foi instalada pela Play Store e abriu na configuração de código secreto para cofre. A captura dessa etapa inicial foi enviada para o dia 8; o Swaptest confirmou `Aguardando aprovação`.
- Nenhum código foi criado e nenhuma operação matemática foi testada; a captura comprova apenas a abertura da tela inicial. O parceiro ainda não havia enviado prova no dia. São 14 envios confirmados em 04/12, incluindo os três dos CPs 479 a 481. Próximo passo: conferir a fila e acompanhar aceitação e participação dos parceiros.

<a id="cp-494-fila-concluida-04dez"></a>

## CP 494 — Fila diária conferida após 14 envios

- 04/12/2026, aproximadamente 20h31 (America/Sao_Paulo), R7, Samsung SM-S938B físico. Após os envios dos CPs 479 a 493, o Swaptest mostrou zero provas próprias a enviar, zero capturas aguardando nossa aprovação, zero mensagens não lidas, nenhum novo convite e Prisma com 14/12 testadores.
- Os envios aguardavam avaliação dos parceiros quando consultados e não garantem reciprocidade ou participação contínua. A última contagem oficial no Play Console permanece 12 participantes contínuos por seis dias (CP 478). Próximo passo: acompanhar novas provas, aprovação e contagem oficial, mantendo as parcerias ativas.

<a id="cp-495-azulejo-05dez"></a>

## CP 495 — Azulejo: prova recebida e contrapartida

- 05/12/2026, aproximadamente 19h30 (America/Sao_Paulo), R7, Samsung SM-S938B físico. O Swaptest indicava 14/12 testadores, 13 provas próprias pendentes, três capturas para revisão e nenhum convite novo. A prova do parceiro Azulejo mostrava validação de campos no cadastro do Prisma e foi aprovada.
- No Azulejo foi aberta a categoria Fiesta de Puebla e preenchidas áreas de uma ilustração com duas cores. A captura real foi enviada no dia 9 e ficou `Aguardando aprovação`. A captura do parceiro comprova a tela, não uso contínuo ou cadastro concluído. Próximo passo: revisar as demais capturas e seguir os testes diários.

<a id="cp-496-console-chamada-05dez"></a>

## CP 496 — Console: sete dias e fila interrompida por chamada

- 05/12/2026, aproximadamente 19h33 (America/Sao_Paulo), R7. O Play Console mostrou 12 testadores participando continuamente há sete dias; o requisito de 14 dias continua pendente e o botão de produção desabilitado. O Swaptest havia mostrado 14/12, e após a prova do Azulejo (CP 495) indicou 12 provas próprias a enviar e duas capturas para revisão.
- A imagem do Beleaf foi aberta e mostrava a tela de suporte do Prisma, mas sua aprovação não foi confirmada. Flapo também constava com revisão necessária. Uma chamada do WhatsApp passou a ocupar o Samsung durante a navegação; a rotina foi interrompida para respeitar seu uso ativo. Nenhuma outra prova foi enviada nesta rodada. Próximo passo: com o aparelho livre, revisar Beleaf e Flapo e continuar os testes e envios pendentes.

<a id="cp-497-console-8-dias-samsung-offline"></a>

## CP 497 — Console: oito dias e Samsung desconectado

- 06/12/2026, aproximadamente 19h28 (America/Sao_Paulo), R7. O Play Console mostrou 12 testadores participando continuamente há oito dias; permanecem pendentes os 14 dias e o botão de produção está desabilitado. O CP 496 registrou sete dias na consulta anterior.
- O Samsung SM-S938B não apareceu conectado nem anunciado por depuração Wi-Fi; a tentativa no último endereço conhecido não restabeleceu a conexão. A fila do Swaptest não foi consultada hoje e nenhum teste, envio, aprovação ou remoção foi realizado. Próximo passo: reconectar a depuração Wi-Fi e liberar o aparelho para revisar a fila atual.

<a id="cp-498-beleaf-06dez"></a>

## CP 498 — Beleaf: prova revisada e contrapartida enviada

- 06/12/2026, aproximadamente 21h05 (America/Sao_Paulo), R7, Samsung SM-S938B físico reconectado. O Swaptest mostrava 13/12 testadores, 13 provas próprias a enviar e uma captura a revisar. A captura do Beleaf mostrava a tela de suporte do Prisma e foi aprovada. No Beleaf, uma frase foi criada e confirmada na lista; a captura real foi enviada para o dia 10 e ficou `Aguardando aprovação`.
- A captura do parceiro comprova a tela apresentada, não uso contínuo ou autenticação. A contagem oficial mais recente do Console era 12 por oito dias (CP 497). Próximo passo: continuar a fila diária e acompanhar a participação.

<a id="cp-499-sandooq-06dez"></a>

## CP 499 — Sandooq: idioma verificado e prova enviada

- 06/12/2026, aproximadamente 21h10 (America/Sao_Paulo), R7, Samsung SM-S938B físico. No Sandooq, a troca do árabe para inglês foi verificada na tela inicial; a captura real foi enviada para o dia 9 e o Swaptest confirmou `Aguardando aprovação`.
- O teste ficou limitado à tela anterior ao login; o parceiro ainda não havia enviado a prova do dia. O envio não comprova reciprocidade. Próximo passo: testar os demais aplicativos e acompanhar os parceiros.

<a id="cp-500-burger-06dez"></a>

## CP 500 — Burger Tycoon: aplicativo aberto e prova enviada

- 06/12/2026, aproximadamente 21h13 (America/Sao_Paulo), R7, Samsung SM-S938B físico. O jogo foi aberto, a tela de hambúrguer observada e toques foram tentados; não foi confirmada alteração visível. A captura real foi enviada para o dia 10 e ficou `Aguardando aprovação`.
- A prova do parceiro ainda não havia sido enviada; a captura demonstra a tela observada, sem comprovar progresso no jogo ou reciprocidade. Próximo passo: continuar a fila diária.

<a id="cp-501-dragon-06dez"></a>

## CP 501 — DragonDoku: jogada registrada e prova enviada

- 06/12/2026, aproximadamente 21h15 (America/Sao_Paulo), R7, Samsung SM-S938B físico. O nível 1 foi aberto e um toque marcou uma célula; a captura real foi enviada para o dia 10 e ficou `Aguardando aprovação`.
- O parceiro ainda não havia enviado a prova do dia. A captura não comprova a conclusão do nível nem reciprocidade. Próximo passo: continuar os aplicativos pendentes.

<a id="cp-502-arrow-06dez"></a>

## CP 502 — Arrow Puzzle: jogada registrada e prova enviada

- 06/12/2026, aproximadamente 21h18 (America/Sao_Paulo), R7, Samsung SM-S938B físico. No nível 4, uma seta foi acionada e a pontuação passou de 10 a 20; a captura real foi enviada para o dia 10 e ficou `Aguardando aprovação`.
- O parceiro ainda não havia enviado a prova do dia; o envio não comprova reciprocidade. Próximo passo: continuar a fila diária.

<a id="cp-503-trek-06dez"></a>

## CP 503 — TrekViet: validação de login e prova enviada

- 06/12/2026, aproximadamente 21h23 (America/Sao_Paulo), R7, Samsung SM-S938B físico. O TrekViet foi instalado, a localização foi recusada e a tentativa de login vazio apresentou solicitação de email. A captura real foi enviada no dia 1 e ficou `Aguardando aprovação`.
- O parceiro ainda não havia enviado a prova do dia. O teste não incluiu autenticação ou funções internas. A Smart Calculator solicitou configurar código de cofre e ficou pendente. Próximo passo: continuar a fila e acompanhar reciprocidade.

<a id="cp-504-pakistani-06dez"></a>

## CP 504 — Pakistani Drama: busca verificada e prova enviada

- 06/12/2026, aproximadamente 21h26 (America/Sao_Paulo), R7, Samsung SM-S938B físico. A busca por Yahya exibiu episódios correspondentes; a captura real foi enviada no dia 10 e ficou `Aguardando aprovação`.
- A prova do parceiro ainda não havia sido enviada e não foi verificada a reprodução dos episódios. Próximo passo: continuar os testes pendentes.

<a id="cp-505-motu-06dez"></a>

## CP 505 — Motu Patlu: busca verificada e prova enviada

- 06/12/2026, aproximadamente 21h28 (America/Sao_Paulo), R7, Samsung SM-S938B físico. A busca por Samosa exibiu resultados correspondentes; a captura real foi enviada para o dia 10 e ficou `Aguardando aprovação`.
- A prova do parceiro ainda não havia sido enviada e a reprodução não foi verificada. Próximo passo: continuar a fila diária.

<a id="cp-506-azulejo-06dez"></a>

## CP 506 — Azulejo: preenchimento verificado e prova enviada

- 06/12/2026, aproximadamente 21h32 (America/Sao_Paulo), R7, Samsung SM-S938B físico. Uma área da ilustração foi preenchida com outro tom de azul; a alteração foi observada e a captura real foi enviada no dia 10, ficando `Aguardando aprovação`.
- O parceiro ainda não havia enviado a prova do dia; o envio não comprova reciprocidade. Próximo passo: continuar os aplicativos pendentes.

<a id="cp-507-filmy-06dez"></a>

## CP 507 — FilmyWap: busca verificada e prova enviada

- 06/12/2026, aproximadamente 21h35 (America/Sao_Paulo), R7, Samsung SM-S938B físico. A busca por Mountain retornou filmes correspondentes; a captura real foi enviada para o dia 10 e ficou `Aguardando aprovação`.
- O parceiro ainda não havia enviado a prova do dia e a reprodução não foi verificada. Próximo passo: continuar os aplicativos pendentes.

<a id="cp-508-undangin-06dez"></a>

## CP 508 — Undangin: validação de login e prova enviada

- 06/12/2026, aproximadamente 21h36 (America/Sao_Paulo), R7, Samsung SM-S938B físico. A tentativa de entrada sem dados exibiu `E-mail é obrigatório`; a captura real foi enviada no dia 3 e ficou `Aguardando aprovação`.
- O parceiro ainda não havia enviado a prova do dia; o teste não incluiu autenticação. Próximo passo: continuar a fila.

<a id="cp-509-flapo-06dez"></a>

## CP 509 — Flapo: navegação verificada e prova enviada

- 06/12/2026, aproximadamente 21h39 (America/Sao_Paulo), R7, Samsung SM-S938B físico. O Flapo foi aberto e a tela de seleção de personagens foi acessada; a captura real foi enviada no dia 3 e ficou `Aguardando aprovação`. Com este envio, foram confirmadas 12 provas na rodada de hoje (CPs 498 a 509).
- Não foi confirmado progresso de pontuação, e o parceiro ainda não havia enviado a prova do dia. Próximo passo: conferir pendências restantes e participação.

<a id="cp-510-calculator-06dez"></a>

## CP 510 — Smart Calculator: configuração inicial e prova enviada

- 06/12/2026, aproximadamente 21h41 (America/Sao_Paulo), R7, Samsung SM-S938B físico. A tela inicial exige um código de quatro a seis dígitos e deixa a continuação desabilitada sem código; a captura dessa verificação foi enviada no dia 10 e ficou `Aguardando aprovação`.
- Nenhum código foi configurado, e as operações da calculadora não foram testadas. O parceiro ainda não havia enviado a prova do dia. Com este envio, são 13 provas confirmadas hoje. Próximo passo: conferir a fila e acompanhar a participação.

<a id="cp-511-fila-06dez"></a>

## CP 511 — Fila diária conferida após 13 envios

- 06/12/2026, aproximadamente 21h42 (America/Sao_Paulo), R7, Samsung SM-S938B físico. Após os CPs 498 a 510, o Swaptest mostrou zero provas próprias a enviar, zero capturas aguardando nossa aprovação, zero mensagens não lidas e Prisma com 13/12 testadores.
- As provas enviadas aguardavam aprovação quando consultadas; essa contagem não comprova reciprocidade ou participação contínua no Google Play. A última consulta oficial mostrou 12 participantes contínuos por oito dias (CP 497). Próximo passo: acompanhar provas e aprovação dos parceiros e conferir novamente o Console.

<a id="cp-512-samsung-bloqueado-07dez"></a>

## CP 512 — Rotina diária: Samsung bloqueado

- 07/12/2026, aproximadamente 19h25 (America/Sao_Paulo), R7. O Samsung SM-S938B foi localizado e reconectado à depuração Wi-Fi, mas a consulta do estado indicou tela de bloqueio e aparelho em repouso.
- A fila, os parceiros e a contagem oficial do Play Console não foram consultados nesta rodada; nenhum teste, prova, aprovação ou desinstalação foi realizado. A última evidência é o CP 511. Próximo passo: desbloquear e liberar o aparelho para revisar a fila e retribuir aos parceiros ativos.

<a id="cp-513-sandooq-revisao-07dez"></a>

## CP 513 — Sandooq: prova do parceiro revisada

- 07/12/2026, aproximadamente 20h49 (America/Sao_Paulo), R7, Samsung SM-S938B físico desbloqueado. Após o CP 512, o Swaptest mostrou Prisma com 12/12 testadores, 12 provas a enviar, duas capturas a revisar e zero mensagens não lidas. A captura do Sandooq mostrava validação de campos no cadastro do Prisma; foi aprovada e o estado `Aprovado` confirmado.
- A captura demonstra a tela, não autenticação ou uso contínuo. Próximo passo: testar o Sandooq e retribuir, revisar a outra captura e continuar a fila.

<a id="cp-514-sandooq-07dez"></a>

## CP 514 — Sandooq: idioma testado e contrapartida enviada

- 07/12/2026, aproximadamente 20h52 (America/Sao_Paulo), R7, Samsung SM-S938B físico. A troca de inglês para hindi foi verificada na tela anterior ao login; a captura real foi enviada para o dia 10 e ficou `Aguardando aprovação`. A prova do parceiro havia sido aprovada no CP 513.
- Não houve autenticação nem teste dos recursos internos. Próximo passo: revisar a outra captura e continuar a fila.

<a id="cp-515-beleaf-revisao-07dez"></a>

## CP 515 — Beleaf: prova do parceiro revisada

- 07/12/2026, aproximadamente 20h53 (America/Sao_Paulo), R7, Samsung SM-S938B físico. A captura do parceiro Beleaf mostrava a tela de entrada do Prisma com campo de e-mail preenchido; foi aprovada e o estado `Aprovado` confirmado.
- A imagem não comprova autenticação concluída ou uso contínuo. Próximo passo: testar o Beleaf, enviar a contrapartida e continuar a fila.

<a id="cp-516-beleaf-07dez"></a>

## CP 516 — Beleaf: frase criada e contrapartida enviada

- 07/12/2026, aproximadamente 20h57 (America/Sao_Paulo), R7, Samsung SM-S938B físico. Uma frase foi criada e confirmada na lista do Beleaf; a captura real foi enviada no dia 11 e ficou `Aguardando aprovação`. A prova do parceiro foi aprovada no CP 515.
- A captura do parceiro não comprova autenticação ou uso contínuo do Prisma. Próximo passo: conferir a fila, parceiros e contagem oficial.

<a id="cp-517-azulejo-07dez"></a>

## CP 517 — Azulejo: preenchimento verificado e prova enviada

- 07/12/2026, aproximadamente 21h00 (America/Sao_Paulo), R7, Samsung SM-S938B físico. Uma área da ilustração foi preenchida com azul claro e a alteração foi confirmada. A captura real foi enviada no dia 11 e ficou `Aguardando aprovação`.
- O parceiro ainda não havia enviado a prova do dia; isso isoladamente não demonstra abandono. Próximo passo: continuar a fila e acompanhar a reciprocidade.

<a id="cp-518-flapo-07dez"></a>

## CP 518 — Flapo: seleção testada e prova enviada

- 07/12/2026, aproximadamente 21h02 (America/Sao_Paulo), R7, Samsung SM-S938B físico. A seleção do personagem Paper Plane foi testada e o estado equipado confirmado. A captura real foi enviada no dia 4 e ficou `Aguardando aprovação`.
- Não foi confirmada pontuação em partida; o parceiro ainda não havia enviado a prova do dia. Próximo passo: continuar a fila e acompanhar as provas.

<a id="cp-519-arrow-07dez"></a>

## CP 519 — Arrow Puzzle: jogada registrada e prova enviada

- 07/12/2026, aproximadamente 21h05 (America/Sao_Paulo), R7, Samsung SM-S938B físico. No nível 4, uma seta foi acionada e o jogo mostrou 30 pontos; a captura real foi enviada no dia 11 e ficou `Aguardando aprovação`.
- O parceiro ainda não havia enviado a prova do dia. Próximo passo: continuar os aplicativos pendentes e acompanhar reciprocidade.

<a id="cp-520-motu-07dez"></a>

## CP 520 — Motu Patlu: busca verificada e prova enviada

- 07/12/2026, aproximadamente 21h07 (America/Sao_Paulo), R7, Samsung SM-S938B físico. A busca por Camera exibiu resultados correspondentes; a captura real foi enviada no dia 11 e ficou `Aguardando aprovação`.
- A reprodução dos vídeos não foi testada e o parceiro ainda não havia enviado prova do dia. Próximo passo: continuar a fila diária.

<a id="cp-521-filmy-07dez"></a>

## CP 521 — FilmyWap: busca verificada e prova enviada

- 07/12/2026, aproximadamente 21h09 (America/Sao_Paulo), R7, Samsung SM-S938B físico. A busca por Ghost exibiu títulos correspondentes; a captura real foi enviada no dia 11 e ficou `Aguardando aprovação`.
- A reprodução não foi testada e o parceiro ainda não havia enviado prova do dia. Próximo passo: continuar a fila e acompanhar parceiros.

<a id="cp-522-trek-07dez"></a>

## CP 522 — TrekViet: e-mail inválido e prova enviada

- 07/12/2026, aproximadamente 21h12 (America/Sao_Paulo), R7, Samsung SM-S938B físico. A localização foi recusada e o formulário de login indicou e-mail inválido ao receber um valor malformado. A captura real foi enviada no dia 2 e ficou `Aguardando aprovação`.
- Não houve autenticação nem teste das funções internas; o parceiro ainda não havia enviado prova do dia. Próximo passo: continuar a fila diária.

<a id="cp-523-calculator-07dez"></a>

## CP 523 — Smart Calculator: código incompleto e prova enviada

- 07/12/2026, aproximadamente 21h14 (America/Sao_Paulo), R7, Samsung SM-S938B físico. Dois dígitos foram inseridos na configuração inicial e a continuação permaneceu desabilitada; os dígitos foram apagados. A captura real foi enviada no dia 11 e ficou `Aguardando aprovação`.
- Nenhum código foi configurado e as operações da calculadora não foram testadas; o parceiro ainda não havia enviado prova do dia. Próximo passo: continuar os testes pendentes.

<a id="cp-524-pak-07dez"></a>

## CP 524 — Pakistani Drama: busca verificada e prova enviada

- 07/12/2026, aproximadamente 21h16 (America/Sao_Paulo), R7, Samsung SM-S938B físico. A busca por Sangdil retornou o título correspondente; a captura real foi enviada no dia 11 e ficou `Aguardando aprovação`.
- A reprodução não foi testada e o parceiro ainda não havia enviado prova do dia. Próximo passo: continuar os itens restantes.

<a id="cp-525-dragon-07dez"></a>

## CP 525 — DragonDoku: jogada registrada e prova enviada

- 07/12/2026, aproximadamente 21h18 (America/Sao_Paulo), R7, Samsung SM-S938B físico. Uma célula do nível 1 recebeu um dragão e o jogo exibiu 480 pontos; a captura real foi enviada no dia 11 e ficou `Aguardando aprovação`.
- O nível não foi concluído e o parceiro ainda não havia enviado prova do dia. Próximo passo: testar o último item e conferir a fila.

<a id="cp-526-burger-07dez"></a>

## CP 526 — Burger Tycoon: navegação verificada e prova enviada

- 07/12/2026, aproximadamente 21h20 (America/Sao_Paulo), R7, Samsung SM-S938B físico. O menu do restaurante foi aberto e apresentou o estágio atual e metas; a captura real foi enviada no dia 11 e ficou `Aguardando aprovação`. Com este envio foram confirmadas 12 provas nesta rodada.
- Não houve compra ou progresso de restaurante e o parceiro ainda não havia enviado prova do dia. Próximo passo: verificar a fila final e a contagem de participantes.

<a id="cp-527-fila-07dez"></a>

## CP 527 — Fechamento da fila Swaptest de 07/12

- **Data:** 07/12/2026, 21h20, America/Sao_Paulo.
- **Etapa:** R7 — acompanhamento do teste fechado e das parcerias.
- **Estado:** rodada diária realizada e conferida no Samsung físico SM-S938B; aprovações dos envios e contagem oficial atual ainda pendentes.
- **Realizado:** 12 testes e respectivas provas enviados, detalhados nos CP 515 a 526; duas provas recebidas do Prisma revisadas e aprovadas, conforme CP 514 e CP 516. As provas enviadas estavam aguardando aprovação dos parceiros.
- **Validação externa:** painel Swaptest ao fim da rodada indica 12/12 testadores, zero provas a enviar, zero capturas a aprovar, zero mensagens não lidas e nenhum novo pedido de swap.
- **Limitações:** o painel Swaptest não comprova por si só a contagem oficial nem a continuidade do teste; a última consulta registrada no Play Console foi em 06/12, com 12 testadores por oito dias. As aprovações e a reciprocidade futura dependem dos parceiros. Não houve nova aprovação humana do produto.
- **Arquivos:** `docs/checkpoints-roadmap.md` e `docs/roadmap-app-completo.md`; sem alteração no aplicativo ou novo commit.
- **Próximo passo:** acompanhar as aprovações das provas e novas evidências dos parceiros, conferir novamente a contagem oficial e manter ao menos 12 participantes ativos.
- **Validação documental:** `git diff --check` sinalizou finais de linha CRLF no roadmap em numerosas linhas; a verificação não passou e a formatação preexistente foi preservada.

<a id="cp-528-uat-recuperacao-local-superado"></a>

## CP 528 — UAT local de recuperação de acesso encerrado como superado

- **Data:** 08/12/2026, America/Sao_Paulo.
- **Etapa:** R7 / limites de aparelhos (roadmap, item de cupom, preço, licença offline e limites).
- **Decisão do usuário:** encerrar o passo de `.specs/STATE.md` "Verificar perfil e recuperação de acesso neste aparelho (UAT)", planejado em 30/10/2026 para as origens locais A (`localhost:8088`) e B (`[::1]:8088`) com a API de homologação em 3339. Esse ambiente não está ativo (nenhum processo escutando em 8088/3339) e não será retomado.
- **Evidência existente considerada:** o fluxo de recuperação foi exercido no Android: [CP 357](#cp-357-r7-acesso-recuperado-no-apk-da-play-28112026) (emulador, 28/11) e [CP 402](#cp-402-login-26-reconhecido)–[CP 403](#cp-403-checkout-26-abriu) (S25 físico, 30/11). Em ambos, o limite foi atingido, o vínculo único foi listado e substituído e a mesma loja reabriu online.
- **Não verificado (movido para o M5):** perfil com só o novo aparelho ativo; recusa 401 no aparelho substituído; restauração de produto/venda/caixa como histórico (as lojas tinham zero vendas); pendências não sincronizadas preservadas no aparelho antigo, sem transferência.
- **Arquivos:** `.specs/STATE.md` (item marcado como superado), `docs/roadmap-app-completo.md` (avanço parcial no item de limites, sem `[x]`) e este registro. Sem alteração no aplicativo, teste, build ou commit.
- **Limitações:** somente documentação; nenhum teste novo foi executado. Nenhum checkbox marcado.
- **Próximo passo:** na rodada de aceite M5, repetir a substituição com uma loja que tenha ao menos uma venda sincronizada e duas instalações (S25 e emulador), conferindo os quatro pontos acima. O código de acesso é digitado pelo titular, sem passar pelo chat.

<a id="cp-529-revisao-cupons-mobile"></a>

## CP 529 — Revisão das alterações de cupons e duas correções

- **Data:** 08/12/2026, America/Sao_Paulo.
- **Etapa:** R7 (item de cupom, preço, licença offline e limites). Origem: pendência de `.specs/STATE.md`, "Revisar alterações de cupons nos arquivos mobile". As alterações tinham entrado nos commits `685b8e8` e `b5e3d65` (30/10/2026, outro autor) e não havia registro de revisão.
- **Revisão:** dois revisores independentes, em paralelo, leram o código atual (domínio/API/serviços e telas). Sem problema: o servidor valida o código pelo catálogo `CUPONS` e descarta percentual vindo do cliente; normalização e arredondamento (`aplicarDesconto`, R$ 49,90 → R$ 24,95) são os mesmos na API, no backend local e na tela; o cupom persiste em renovação, retentativa e reativação; cupom inválido não consome o teste.
- **Corrigido:**
  1. `apps/api/src/servicos/assinaturaPlay.ts`: `ativarPlanoGratuito` gravava a assinatura Free sem `cupom` e apagava o desconto "vitalício". Agora preserva `atual.cupom`. Teste novo em `apps/api/test/cupons.test.ts`.
  2. `apps/mobile/app/(tabs)/ajustes/assinatura.tsx`: o selo "X% de desconto vitalício" aparecia no canal Google Play (que cobra o preço cheio da oferta) e no Free ("sobre R$ 0,00"). Agora só aparece fora do canal Play e com preço-base positivo, usando o plano agendado quando houver.
- **Validação local:** `vitest` API `cupons` + `assinaturaGooglePlay` 11/11 PASS (PGlite); mobile `cupomTela` + `cupons` 5/5 PASS; `tsc --noEmit` API e mobile sem erros. Sem teste em Android.
- **Pendências (decisão de produto, não corrigidas):**
  - No canal Google Play (produção) o cupom é inalcançável: o campo só existe em `cartao.tsx` (caminho de cartão/demo) e a compra Play não carrega cupom nem oferta. Decidir entre esconder a promessa do cupom na divulgação ou implementar código promocional/oferta da Play com validação do `offerId` no servidor.
  - Quem começa no Free não consegue aplicar cupom depois (`POST /assinatura` recusa status `ativa`).
  - `avisosAssinatura.ts` calcula o lembrete de fim de teste com o cupom, sem saber o canal; só afeta contas com cupom vindas do caminho de cartão.
  - Nits: em `cartao.tsx` a checagem "Aplique ou remova o cupom" roda depois da tokenização do cartão; o cupom digitado se perde ao voltar para `planos`; operador não dono vê o preço cheio.
- **Arquivos:** `apps/api/src/servicos/assinaturaPlay.ts`, `apps/api/test/cupons.test.ts`, `apps/mobile/app/(tabs)/ajustes/assinatura.tsx`, `.specs/STATE.md`, `docs/roadmap-app-completo.md` e este registro. Sem commit.
- **Próximo passo:** decisão do usuário sobre cupom no canal Google Play; depois, fechar a parte de cupom do item de R7.

<a id="cp-530-cupom-google-play"></a>

## CP 530 — Cupom vitalício na compra pela Google Play

- **Data:** 08/12/2026, America/Sao_Paulo.
- **Etapa:** R7 (item de cupom, preço, licença offline e limites). Continua o [CP 529](#cp-529-revisao-cupons-mobile).
- **Decisão do usuário:** o cupom vale também no canal Google Play ("Código promocional Play").
- **Achado que definiu o desenho:** o código promocional nativo da Play só concede teste grátis de 3 a 90 dias, e o desconto de uma oferta dura no máximo 52 cobranças. Nenhum dos dois entrega 50% vitalício. Fontes: [Promo codes, Play Billing](https://developer.android.com/google/play/billing/promo) e [Understanding subscriptions, Play Console Help](https://support.google.com/googleplay/android-developer/answer/12154973). Por isso o cupom é digitado no app e vira a compra de um plano base próprio, `mensal-vitalicio50` (R$ 24,95), do produto `prisma_pro_mensal`.
- **Construído:**
  - `packages/shared`: `BASE_PLAN_PLAY_POR_CUPOM`, `basePlanPlayDoCupom`, `cupomDoBasePlanPlay`; `codigoCupom` opcional em `ConfirmarCompraPlayReqSchema`.
  - `apps/api`: a leitura da Android Publisher API passa a trazer `basePlanId`/`offerId`. Na confirmação, antes de reconhecer a compra: cupom desconhecido → 400 `cupom_invalido`; plano base de cupom sem o código correspondente → 409 `cupom_play_divergente`, sem reconhecimento (a Play estorna em 3 dias). A restauração de um token já registrado na mesma conta não exige o código. Na Play, `assinatura.cupom` passa a refletir o plano base que a Play cobra (null no `mensal`); a notificação RTDN usa o mesmo mapeamento.
  - `apps/mobile`: módulo nativo (template Kotlin em `config/withPdvPlayBilling.js`) aceita `basePlanId` na consulta e na compra; sem cupom, ignora planos base com prefixo `mensal-vitalicio`; com cupom, só considera o plano base pedido e recusa com `oferta_cupom_indisponivel` se ele não existir. Novo `CampoCupom`/`useCupom` em Planos e no upgrade do Free em Ajustes › Assinatura (código digitado e não aplicado bloqueia a compra); preço da oferta com desconto; mensagens para `oferta_cupom_indisponivel`, `cupom_play_divergente` e `cupom_invalido`. A linha do cupom volta a aparecer no modo Play, agora fiel ao que a Play cobra.
  - Docs: [play-console-cupons.md](play-console-cupons.md) (passo a passo do Play Console e roteiro de validação) e atualização de [assinatura-unica-e-cupons.md](assinatura-unica-e-cupons.md).
- **Validação local:** `vitest` shared 22 arquivos / 207 testes, API 69 / 950, mobile 88 / 729, todos PASS; `tsc --noEmit` sem erros nos três; `node --check` do plugin OK. Testes novos: mapeamento cupom↔plano base, confirmação com/sem cupom, código inválido, plano cheio com código, RTDN, restauração; tela de Planos e Ajustes com cupom; ponte nativa repassando `basePlanId`.
- **Não validado:** o Kotlin não foi compilado (não há `android/` gerado nesta máquina; o próximo `scripts/build-android.ps1` compila). Nenhum teste em Android, nenhuma compra real ou de testador.
- **Pendências:**
  - **Do usuário:** criar no Play Console o plano base `mensal-vitalicio50` a R$ 24,95 com oferta de 7 dias grátis, conforme [play-console-cupons.md](play-console-cupons.md). Sem ele, o app avisa que o desconto não está disponível e não conclui a compra com cupom.
  - Build Android e teste no teste fechado com conta de testador (roteiro no mesmo documento).
  - Se a confirmação falhar depois da compra (rede) e o usuário só restaurar depois, a restauração vai sem o código e a API recusa; a compra é estornada. Possível melhoria: guardar o cupom pendente no aparelho e enviá-lo na restauração.
  - Cupom continua público (quem conhece o código tem o desconto); não há limite de uso por conta além de uma assinatura.
- **Arquivos:** `packages/shared/src/{cupons,contrato}.ts`, `packages/shared/test/cupons.test.ts`, `apps/api/src/pagamentos/googlePlayBilling.ts`, `apps/api/src/servicos/assinaturaPlay.ts`, `apps/api/test/assinaturaGooglePlay.test.ts`, `apps/mobile/config/withPdvPlayBilling.js`, `apps/mobile/src/servicos/{playBilling,erroCompraPlay,backend,backendHttp}.ts`, `apps/mobile/src/componentes/CampoCupom.tsx`, `apps/mobile/app/(onboarding)/planos.tsx`, `apps/mobile/app/(tabs)/ajustes/assinatura.tsx`, testes do mobile, docs. Sem commit.
- **Próximo passo:** usuário cria o plano base no Play Console; depois, build Android e validação com testador.

<a id="cp-531-p001c-falhas-de-armazenamento"></a>

## CP 531 — P0-01-C: falhas de armazenamento tratadas e sucesso só após persistência

- **Data:** 08/12/2026, America/Sao_Paulo.
- **Etapa:** P0-01-C ([plano de produção](plano-implementacao-producao.md), linha 56); R3, item do roteiro físico de disco cheio (avanço local).
- **Situação antes:** já estavam entregues a transação única de agregado, filhos e outbox (ArmazenamentoSqlite e CheckoutSqlite), a publicação do estado só depois da gravação (`Persistido.modificar`, 23ac272) e o checkout durável (e82d1b8). Um levantamento somente leitura achou as lacunas que faltavam. Não havia classificação de disco cheio. Telas mostravam texto genérico ou erro cru do SQLite em inglês. A releitura depois do commit podia apresentar como falha uma venda ou abertura de caixa já gravada. O marcador `:migrada` podia rejeitar uma gravação já feita. Havia escritas de ajustes disparadas sem aguardar. Um cancelamento que falhasse depois do estorno podia levar a estornar duas vezes.
- **Construído (apps/mobile):**
  - `src/dados/erros.ts`: `ErroArmazenamento` (`disco_cheio`, `falha_escrita`, `leitura_invalida`), `classificarErroArmazenamento`, `mensagemDeArmazenamento` e `mensagemDeFalhaLocal`. Erros de regra de negócio passam inalterados.
  - Classificação aplicada à transação SQLite (`sqlite/conexao.ts`, inclusive falha do COMMIT) e ao `ArmazenamentoAsync`. As leituras inválidas de `financeiro.ts`, `checkoutSqlite.ts` e `armazenamentoSqlite.ts` usam o tipo `leitura_invalida` e mantêm os textos.
  - `mensagemDeErro` reconhece erros de armazenamento, de domínio e de bloqueio. Cobrança, venda, fechamento de caixa, produto, cancelamento e tela de abertura do app mostram a mensagem específica, por exemplo: "Sem espaço no aparelho. Nada foi salvo; libere espaço e tente de novo."
  - `carrinhoDuravel.concluir` e `caixa.abrir`: uma falha depois do commit (releitura ou limpeza da intenção) gera registro de diagnóstico e não vira erro.
  - `armazenamentoEscopo.gravar`: o marcador `:migrada` passa a ser best-effort. O valor particionado tem precedência na leitura e `remover` grava o marcador antes de apagar, então o legado não volta.
  - `GerenciarAtalhos` (Desfazer), Ajustes (preferências) e Maquininhas (`pixPadrao`) aguardam a escrita e avisam em caso de falha.
  - `DetalheVenda`: se o estorno foi feito e o cancelamento local falhou, a nova tentativa não estorna de novo, e a mensagem diz isso. A trava fica só na memória da tela.
- **Validação local:**
  - Testes novos: `test/erroArmazenamento.test.ts` (20) e `test/discoCheioTela.test.ts` (1). Cobrem classificação, mensagens e COMMIT com disco cheio em SQLite real sem nenhuma linha gravada. Cobrem também AsyncStorage com cota esgotada e JSON inválido, conclusão com releitura falhando, abertura de caixa com limpeza falhando, marcador falhando, e `MovimentoDeCaixa` com disco cheio exibindo a mensagem sem navegar.
  - `fase1Interface.test.ts` recebeu só um mock de Toast.
  - Mobile: `tsc --noEmit` sem erros. `vitest` completo: 88/90 arquivos, 728 testes PASS e 22 skipped, nas duas execuções.
  - Os dois arquivos que falham (`equipeApiIntegracao` e `gestaoIntegracao`) dão "Hook timed out in 10000ms" ao abrir o PGlite com a suíte inteira. Passam isolados (43/43, junto com os novos). Falham igualmente na base HEAD sem estas mudanças (86/88 arquivos, 707 testes), então não são regressão desta entrega. O CP 530 registrou esses arquivos passando, o que indica dependência de carga da máquina.
- **Limitações:** só Node, com telas e AsyncStorage simulados. Nenhum teste em Android nem com disco realmente cheio; disco cheio físico segue no backlog por decisão do usuário (CP 149). Não há teste de tela para Ajustes, GerenciarAtalhos e DetalheVenda (cobertos só pelo typecheck). Erro de SQLite sem sinal reconhecível continua passando sem classificação.
- **Pendências:**
  - Tornar durável a intenção de estorno (hoje se perde ao sair da tela), junto com P0-04 e pagamentos.
  - O agregado inteiro é regravado a cada operação (DELETE+INSERT das vendas). O custo e a exposição a disco cheio crescem com o histórico.
  - AC-P0-01-3 continua aberto até o teste em Android.
  - Aumentar o tempo do `beforeAll` dos testes PGlite ou rodá-los em série.
- **Plano e roadmap:** P0-01-C marcado `[x]` como concluído localmente, com evidência na tabela do plano. No R3, avanço local anotado sem marcar o roteiro físico.
- **Arquivos:** `apps/mobile/src/dados/{erros,armazenamento,armazenamentoEscopo,caixa,carrinhoDuravel}.ts`, `apps/mobile/src/dados/sqlite/{conexao,financeiro,checkoutSqlite,armazenamentoSqlite}.ts`, `apps/mobile/src/servicos/backend.ts`, `apps/mobile/src/telas/{caixa/DetalheVenda.tsx,caixa/logica.ts,pagar/useCobranca.ts,produtos/FormularioProduto.tsx,produtos/GerenciarAtalhos.tsx,vender/TelaVender.tsx}`, `apps/mobile/app/{_layout.tsx,(tabs)/ajustes/index.tsx,ajustes/maquininhas.tsx}`, testes novos e o mock em `fase1Interface.test.ts`, além de docs. Sem commit.
- **Próximo passo:** P0-01-D/E e AC-P0-01-1/2/3 no Android, no roteiro de queda e reinício. Opcionalmente, tornar durável a intenção de estorno.

<a id="cp-532-p001d-venda-recuperada"></a>

## CP 532 — P0-01-D: aviso da venda registrada antes de o app fechar e prova com o processo encerrado

- **Data:** 08/12/2026, America/Sao_Paulo.
- **Etapa:** P0-01-D ([plano de produção](plano-implementacao-producao.md), linha 57); R3, roteiro de queda e reinício (avanço local). Continua o [CP 531](#cp-531-p001c-falhas-de-armazenamento).
- **Situação antes:** o rascunho com itens, parcelas, ID, instante e caixa já era gravado no SQLite a cada mudança (e9453f6, e82d1b8). Ao reabrir com parcela recebida, a tela de venda leva para a cobrança com "Falta cobrar"/"Já recebido". A conclusão grava venda, filhos, outbox e marcador num único commit. Faltavam duas coisas:
  - **Queda entre gravação e navegação:** se o processo caísse depois do commit e antes do recibo, o app reabria com o carrinho vazio (descarte pedido no CP 148) e sem avisar o operador de que a venda já existia, o que abria caminho para cobrar o cliente de novo.
  - **Prova de encerramento real:** os testes só fechavam e reabriam o banco no mesmo processo.
- **Construído (apps/mobile):**
  - `src/dados/carrinhoDuravel.ts`: `AvisoVendaRecuperada` (observável só em memória). `carregar()` guarda o ID da venda concluída depois de descartar o rascunho com sucesso. O aviso some ao dispensar, ao começar uma nova venda (primeiro item) e em `limparMemoria()` (troca de conta). Se o descarte falha, o erro continua propagando e não há aviso. O descarte do CP 148 foi mantido.
  - `src/dados/carrinho.ts`: hook `useVendaRecuperada()`.
  - `src/telas/vender/TelaVender.tsx`: o aviso só aparece se a venda estiver no histórico. Texto: "A venda de R$ 25,00 foi registrada antes de o app fechar. Não cobre de novo." Tem a ação "Ver recibo", que abre `/pagar/sucesso` com o mesmo ID, e o botão "Dispensar aviso".
- **Validação local:**
  - `test/checkoutQuedaProcesso.test.ts` (novo): um processo filho (`tsx test/fixtures/checkoutFilho.ts`) usa o `CarrinhoDuravel` e o `CheckoutSqlite` reais num arquivo SQLite e se encerra com `SIGKILL` sem fechar o banco. O pai confere que o filho chegou ao marcador `ANTES_DA_QUEDA` e não saiu normalmente; no Windows esse encerramento aparece como status 1. Resultados:
    - Cenário com parcela: ao reabrir, o rascunho volta com o mesmo ID, o item de R$ 25,00, a parcela de R$ 10,00 e o saldo de R$ 15,00. A conclusão com R$ 15,00 usa o ID original e gera 1 venda e 1 outbox.
    - Cenário de conclusão seguida de queda: há 1 venda com o ID original, 1 outbox e o carrinho vazio, e o aviso aponta esse ID. Um segundo reinício não duplica nada e não repete o aviso.
  - `test/carrinhoDuravel.test.ts`: 4 casos novos do aviso. `test/vendaRecuperadaTela.test.ts`: 3 casos de tela (valor e "Ver recibo", dispensar, sem aviso fora do histórico).
  - Lote alvo repetido pelo supervisor (checkoutQuedaProcesso, carrinhoDuravel, checkoutSqlite, useCobranca, vendaRecuperadaTela): 5 arquivos, 42 testes PASS. `tsc --noEmit` do mobile sem erros. Suíte mobile completa, executada pelo trabalhador: 90 arquivos PASS e 2 FAIL, 737 testes PASS e 22 pulados. Os dois que falham, `equipeApiIntegracao` e `gestaoIntegracao`, já falhavam por timeout de PGlite no CP 531.
- **Limitações:**
  - O banco nos testes é `node:sqlite` no Windows, não o `expo-sqlite`. A prova mostra que o commit sobrevive à morte do processo; não cobre falta de energia.
  - O aviso só foi testado em tela simulada. Não foi visto em Android nem no app real.
  - O aviso fica só em memória: se o app cair de novo antes de o operador ver o aviso, ele não reaparece. A venda continua no histórico.
  - A queda durante parcela e conclusão já tinha passado no Samsung em versão anterior (M2, [CP 152](#cp-20261116-152-m2-falhas-no-aparelho-restauracao-f15-e-retorno-f19-documentado)), mas o aviso novo não foi testado em aparelho.
- **Plano e roadmap:** P0-01-D marcado `[x]` como concluído localmente, como no P0-01-C. AC-P0-01-1 e AC-P0-01-2 continuam abertos até o roteiro em Android com este artefato. No R3, avanço local anotado sem marcar o roteiro físico.
- **Arquivos:** `apps/mobile/src/dados/{carrinhoDuravel,carrinho}.ts`, `apps/mobile/src/telas/vender/TelaVender.tsx`, `apps/mobile/test/{carrinhoDuravel,checkoutQuedaProcesso,vendaRecuperadaTela}.test.ts`, `apps/mobile/test/fixtures/{checkoutFilho,montarCheckout}.ts`, `docs/plano-implementacao-producao.md`, `docs/roadmap-app-completo.md` e este registro. Sem commit.
- **Próximo passo:** P0-01-E (conferir se a venda concluída e sua mutação de saída já fecham o item localmente). Depois, roteiro Android de queda durante parcela e conclusão com o novo aviso, para fechar AC-P0-01-1/2/3.

<a id="cp-533-p001e-venda-outbox"></a>

## CP 533 — P0-01-E: venda concluída e outbox no mesmo commit, com vínculos de pagamentos e caixa provados

- **Data:** 08/12/2026, America/Sao_Paulo.
- **Etapa:** P0-01-E ([plano de produção](plano-implementacao-producao.md), linha 58). Continua o [CP 532](#cp-532-p001d-venda-recuperada).
- **Situação encontrada:** a gravação já estava implementada. `CheckoutSqlite.concluir()` (`apps/mobile/src/dados/sqlite/checkoutSqlite.ts`) grava numa única transação a venda (coluna `caixa_id` e JSON), `itens_venda`, `pagamentos_venda`, a mutação `venda/upsert` na outbox e o marcador `concluidaId` do rascunho. "Mutação de saída" é a mutação da outbox; a baixa de estoque é feita pelo servidor ao receber a venda (`apps/api/src/servicos/estoque.ts`, `baixarVenda`). O bloqueio anotado no relatório de execução (esperar o `caixaId` do P0-04-D) já tinha caído. Faltava a prova reunida dos vínculos.
- **Construído:** só testes, em `apps/mobile/test/checkoutSqlite.test.ts`, no bloco `P0-01-E: venda concluída e outbox na mesma transação`. Nenhum código de produção mudou.
  - **Vínculos, IDs e retomada:** banco SQLite em arquivo, reaberto depois da conclusão. Caixa aberto vinculado, 2 itens e 2 parcelas; a primeira parcela já tinha ID no rascunho.
    - Ficam 1 venda, 2 itens, 2 pagamentos e 1 outbox.
    - `caixa_id` é o mesmo na coluna, no JSON da venda e na outbox.
    - Os IDs de pagamentos e itens são iguais nas tabelas filhas, na venda e na outbox, e a parcela recebida antes mantém o próprio ID.
    - A outbox leva a venda inteira gravada, com o mesmo instante.
    - Duas retomadas devolvem a mesma venda, sem linha nem mutação a mais.
  - **Caso de borda documentado:** um teste mostra o comportamento atual quando o caixa é fechado por pull, em outro aparelho, enquanto há venda em andamento nele. O fechamento local é recusado (`financeiro.ts`, bloqueio de rascunho), mas o caminho remoto (`escreverFinanceiro` com `remoto=true`, chamado em `syncSqlite.ts`) não passa por esse bloqueio, e `concluir()` não relê o caixa. A venda é gravada no caixa já fechado. No servidor (`apps/api/src/servicos/sync.ts`, validação de `caixaId`), ela é aceita se o rascunho nasceu antes do fechamento e o caixa não está reservado; senão volta `caixa_invalido` e a mutação fica parada na outbox. Nos dois casos o esperado do fechamento já não bate com as vendas do caixa.
- **Atomicidade (evidência já existente):** `reverte falha na fronteira de escrita 1..6` e `reverte falha antes do COMMIT` no mesmo arquivo; queda real do processo em `checkoutQuedaProcesso.test.ts` ([CP 532](#cp-532-p001d-venda-recuperada)).
- **Validação local:** `checkoutSqlite.test.ts` com 26 testes PASS (24 antes), executado pelo trabalhador; `tsc --noEmit` do mobile sem erros. Lote repetido pelo supervisor (`checkoutSqlite`, `checkoutQuedaProcesso`, `pilotoDurabilidade`, `fase1Dominio`): 4 arquivos, 47 testes PASS. Suíte completa não executada nesta etapa.
- **Limitações:** banco `node:sqlite` no Windows, não `expo-sqlite`; sem Android. O caso do caixa fechado remotamente não foi corrigido, porque a correção depende de decisão de produto: recusar a conclusão prende uma venda com dinheiro recebido, já que o rascunho com parcela não pode trocar de caixa nem ser descartado.
- **Plano e roadmap:** P0-01-E marcado `[x]` como concluído localmente, com o caso de borda anotado como pendência. AC-P0-01-1/2/3 continuam abertos até o roteiro em Android.
- **Arquivos:** `apps/mobile/test/checkoutSqlite.test.ts`, `docs/plano-implementacao-producao.md`, `docs/roadmap-app-completo.md` e este registro. Sem commit.
- **Próximo passo:** decidir o tratamento da venda em andamento num caixa fechado em outro aparelho. Depois, roteiro Android de queda durante parcela e conclusão para fechar AC-P0-01-1/2/3.

<a id="cp-534-pull-nao-fecha-caixa-com-venda"></a>

## CP 534 — O pull não fecha caixa com venda em andamento

- **Data:** 08/12/2026, America/Sao_Paulo.
- **Etapa:** pendência do P0-01-E ([CP 533](#cp-533-p001e-venda-outbox)); vínculo venda–caixa conforme P0-04-E. Decisão do usuário em 08/12/2026: "Pull não fecha".
- **Problema:** quando outro aparelho fechava o caixa e o fechamento chegava por pull com uma venda em andamento nele, o app aplicava o fechamento, e a venda era gravada depois num caixa já fechado. O fechamento local já era recusado nesse caso; o remoto não.
- **Construído (apps/mobile/src/dados):**
  - `syncAplicacao.ts`: o fechamento remoto de um caixa aberto aqui, com venda em andamento nele, vai para `diferidos` em vez de ser aplicado. O cursor do pull avança normalmente. Mudanças remotas seguintes do mesmo caixa substituem a adiada, e a mais recente vence. A função nova `liberarDiferidos` aplica o que não está mais preso pela outbox nem por venda em andamento. `confirmarEnvelope` passou a usá-la.
  - `sqlite/syncSqlite.ts`: cada transação de sync lê os rascunhos da partição e monta o conjunto de caixas com venda em andamento (rascunho não concluído com itens ou parcelas). O conjunto é usado no pull, na confirmação do envio e no `finalizar`, que também libera os adiados. Rascunho ilegível gera `ErroArmazenamento('leitura_invalida')`.
  - `sqlite/checkoutSqlite.ts`: não é possível começar venda nova num caixa com fechamento remoto adiado. A mensagem é "Este caixa foi fechado em outro aparelho. Sincronize para atualizar antes de vender." Assim o adiamento termina com a venda em andamento e não se prolonga com vendas seguintes. A venda em andamento continua podendo ser alterada e concluída.
  - `syncNavegador.ts`: o adaptador demonstrativo do navegador não adia (não tem acesso ao rascunho) e libera os adiados em `finalizar`. Ficou anotado em comentário.
- **Validação local:** em `apps/mobile/test/checkoutSqlite.test.ts`, o teste que documentava o comportamento antigo foi substituído pelo bloco `fechamento remoto com venda em andamento`, que passa pelo caminho real (`RepositorioSyncSqlite.aplicarPagina`). Ele cobre:
  - o caixa continua aberto e o cursor avança;
  - `finalizar` não libera enquanto a venda está em andamento;
  - a venda é gravada no caixa aberto, e o fechamento é aplicado depois de `confirmar`;
  - venda nova no caixa é recusada enquanto o fechamento está adiado, e depois da liberação a recusa vem da checagem de caixa fechado;
  - outro caixa aberto continua aceitando venda;
  - sem venda em andamento, o fechamento entra na hora;
  - rascunho vazio e rascunho de outro caixa não bloqueiam;
  - o adiamento sobrevive a fechar e reabrir o banco em arquivo;
  - há testes unitários de `paginaEnvelope`/`liberarDiferidos`.
  
  Lote repetido pelo supervisor (`checkoutSqlite`, `syncPersistencia`, `syncIntegracao`, `pilotoDurabilidade`, `pilotoAtualizacao`, `syncNavegador`, `carrinhoDuravel`, `checkoutQuedaProcesso`, `fase1Dominio`, `vendaRecuperadaTela`, `erroArmazenamento`): 11 arquivos, 105 testes PASS. `tsc --noEmit` do mobile sem erros, executado pelo trabalhador. Suíte completa não executada.
- **Limitações:**
  - Só protege o estado local. Se o caixa foi fechado em outro aparelho e a venda foi concluída aqui antes de o pull chegar (offline, por exemplo), a venda continua vinculada ao caixa fechado. O servidor aceita essa venda quando ela começou antes do fechamento e o caixa não está reservado (`apps/api/src/servicos/sync.ts`, validação de `caixaId`); nesse caso o esperado do fechamento não inclui a venda. A API não foi alterada.
  - Entre a conclusão e o próximo ciclo de sync, o caixa ainda aparece aberto aqui. Se o operador tentar fechá-lo localmente nesse intervalo, o fechamento local vai para a outbox e pode ser recusado pelo servidor.
  - A mensagem de recusa chega pela mesma propagação de erro de `CarrinhoDuravel`, mas não foi vista em tela nem em Android.
  - Adaptador do navegador sem adiamento.
- **Plano e roadmap:** a pendência do P0-01-E foi atualizada no plano; o item continua `[x]` concluído localmente. AC-P0-01-1/2/3 seguem abertos até o roteiro Android.
- **Arquivos:** `apps/mobile/src/dados/{syncAplicacao,syncNavegador}.ts`, `apps/mobile/src/dados/sqlite/{syncSqlite,checkoutSqlite}.ts`, `apps/mobile/test/checkoutSqlite.test.ts`, `docs/plano-implementacao-producao.md`, `docs/roadmap-app-completo.md` e este registro. Sem commit.
- **Próximo passo:** decidir se o servidor deve tratar a venda que chega para um caixa já fechado (por exemplo, registrar como ajuste posterior ao fechamento, conforme P0-04-E). Depois, roteiro Android de queda durante parcela e conclusão para fechar AC-P0-01-1/2/3.

## CP 535 — P0-03-A: lacunas locais de entrega de código por e-mail corrigidas

- **Data:** 08/12/2026, America/Sao_Paulo.
- **Etapa:** P0-03-A ([plano](plano-implementacao-producao.md#p0-03--login-real-identidade-do-aparelho-e-sessões)). O item continua aberto: o provedor (Resend via SMTP), a fila cifrada com retentativa e a resposta 204 sem código já existiam; faltam os cenários externos.
- **Auditoria do código atual (somente leitura):** confirmou o provedor e a configuração obrigatória em produção, a retentativa com cinco tentativas (5 s, 30 s, 2 min, 5 min), lease/fencing, falha temporária × permanente, a resposta 204 sem código em modo e-mail e as rotas `/dev` ausentes em produção. Também achou as lacunas abaixo.
- **Construído:**
  - `apps/api/src/iniciarApi.ts`: em produção com entrega SMTP, `JOBS=off` é recusado na inicialização, antes de abrir banco ou canal, com a mensagem "JOBS=off em produção deixaria os códigos de acesso sem envio.". Antes a API subia e os códigos ficavam na fila sem envio. Fora de produção nada mudou.
  - `apps/api/src/email/smtp.ts`: resposta SMTP 4xx é temporária mesmo com `EAUTH` (ex.: 454), e o worker volta a tentar. `EAUTH` com 5xx ou sem código de resposta continua permanente.
  - `apps/api/src/servidor.ts`: o logger do Fastify passa a ter `redact` para `authorization`, `cookie`, `set-cookie` e os campos `codigo`, `codigoCadastro`, `email` e `senha` do corpo. É uma segunda barreira, porque o serializador padrão já omite cabeçalhos e corpo.
  - Docs: `operacao-configuracao.md` e `operacao-email-codigo.md` registram a recusa de `JOBS=off` em produção.
- **Validação local:**
  - Teste novo `apps/api/test/emailProducaoSemVazamento.test.ts`: com `NODE_ENV=production`, modo e-mail e logger real do Fastify, conta existente e e-mail inexistente recebem 204 com corpo vazio e mesmo `content-length`. O código decifrado da fila, os e-mails, o token e os valores sondados não aparecem no log, e `/dev/relogio/avancar` responde 404.
  - Testes novos em `emailBootstrap.test.ts` (recusa de `JOBS=off` em produção) e `emailSmtp.test.ts` (4xx temporário, `EAUTH` sem código permanente). O teste antigo que esperava `EAUTH` 454 permanente passou a usar 535.
  - Lote repetido pelo supervisor: `emailSmtp`, `emailBootstrap`, `emailEmissaoCodigo`, `emailConfiguracaoEntrega`, `jobsEmail`, `emailProducaoSemVazamento` e `homologacaoEmail`, com 7 arquivos e 126 testes PASS. Lote do trabalhador: `emailEntregaIntegracao`, `emailFilaCodigo`, `conta`, `limitesAuthRotas` e `bootstrapSemCobranca`, com 5 arquivos e 64 testes PASS. `tsc --noEmit` da API sem erros. Suíte completa não executada.
- **Limitações e riscos que continuam:**
  - O cadastro (`POST /auth/cadastro/codigo`, `/auth/cadastro/verificar`, `POST /contas`) responde 409 `email_ja_cadastrado` e permite descobrir se um e-mail tem conta. É a UX aprovada no CP 078, mas contradiz o texto literal do P0-03-A ("não revelar se a conta existe"). Precisa de decisão do usuário.
  - `POST /auth/codigo` só faz a cifra e as gravações quando a conta existe. Uma diferença de tempo e um 503 numa pane de cifra ou fila podem revelar a existência. O limite por IP e por e-mail atenua o risco; o tempo não foi medido.
  - Falha final da entrega não gera alerta, que fica no backlog por decisão de 01/11/2026.
  - Nenhum cenário externo foi rodado: falha temporária e retomada do worker no Resend, uso único, expiração e bloqueio pelo serviço real, e recuperação de aparelho no Android ([roteiro Resend](operacao-email-resend.md), passos 6 e 7).
- **Plano e roadmap:** P0-03-A segue `[ ]` com esta pendência registrada. Os itens de e-mail do roadmap não mudaram.
- **Arquivos:** `apps/api/src/{iniciarApi,servidor}.ts`, `apps/api/src/email/smtp.ts`, `apps/api/test/{emailBootstrap,emailSmtp,emailProducaoSemVazamento}.test.ts`, `docs/{operacao-configuracao,operacao-email-codigo,plano-implementacao-producao}.md` e este registro. Sem commit.
- **Próximo passo:** o usuário decide se o cadastro deixa de revelar e-mail já cadastrado. Depois, rodar os passos 6 e 7 do roteiro Resend na homologação para fechar P0-03-A.

## CP 536 — P0-03-A: cadastro deixa de revelar e-mail já cadastrado

- **Data:** 08/12/2026, America/Sao_Paulo.
- **Etapa:** P0-03-A, pendência aberta no [CP 535](#cp-535--p0-03-a-lacunas-locais-de-entrega-de-código-por-e-mail-corrigidas). Decisão do usuário em 08/12/2026: "Sim, esconder". Substitui a UX do CP 078, em que o 409 vinha já no pedido do código.
- **Construído:**
  - `apps/api/src/rotas/cadastro.ts`: `POST /auth/cadastro/codigo` não consulta mais se o e-mail tem acesso. Ele emite e envia o código do mesmo jeito e responde 200 com `{ desafioId }` para qualquer e-mail, com o mesmo trabalho e as mesmas gravações. O 409 `email_ja_cadastrado` só aparece em `/auth/cadastro/verificar` e `POST /contas`, depois que o código prova que a pessoa controla a caixa postal. Assim, só o dono do e-mail descobre que ele já tem acesso.
  - App sem alteração de código: `criar-conta.tsx` já tratava `email_ja_cadastrado` no passo de verificação (erro no campo de e-mail e botão "Já tenho conta"). APKs já instalados continuam compatíveis.
- **Validação local:**
  - `apps/api/test/cadastroVerificado.test.ts`: o teste que esperava 409 na emissão foi substituído. O novo cobre resposta e chaves iguais para e-mail existente e desconhecido, um código e uma entrega a mais para cada um, código errado com 400 e o 409 só depois da prova, tanto em `verificar` quanto em `POST /contas`, sem conta nem sessão novas.
  - `apps/mobile/test/cadastroInicialTela.test.ts`: teste novo do 409 após o OTP, com erro no campo de e-mail e entrada direta.
  - API: `cadastroVerificado`, `conta`, `revisorPlay`, `limitesAuthRotas` e `emailProducaoSemVazamento`, com 5 arquivos e 47 testes PASS. Mobile: `cadastroInicialTela`, 10 testes PASS. `tsc --noEmit` da API e do mobile sem erros. Suíte completa não executada.
- **Limitações:**
  - Quem já tem conta e tenta se cadastrar recebe um e-mail de código ("Seu código de acesso Prisma PDV") e só depois vê o aviso. Não há modelo de e-mail próprio para esse caso.
  - Um pedido de cadastro para um e-mail com conta gasta uma mensagem da cota do Resend, como qualquer outro pedido. Os limites por IP e por e-mail continuam valendo.
  - CPF/CNPJ repetido continua sendo informado (`documento_ja_cadastrado`) depois da prova do e-mail. Isso está fora do texto do P0-03-A.
  - Continuam os riscos do CP 535 no login (`POST /auth/codigo`): diferença de tempo e 503 numa pane só no caminho da conta existente.
  - Não testado em Android nem com o Resend real.
- **Plano e roadmap:** P0-03-A segue `[ ]`. Falta só a homologação externa (passos 6 e 7 do [roteiro Resend](operacao-email-resend.md)).
- **Arquivos:** `apps/api/src/rotas/cadastro.ts`, `apps/api/test/cadastroVerificado.test.ts`, `apps/mobile/test/cadastroInicialTela.test.ts`, `docs/plano-implementacao-producao.md` e este registro. Sem commit.
- **Próximo passo:** publicar a API na homologação e rodar os passos 6 e 7 do roteiro Resend, incluindo o cadastro com um e-mail que já tem conta, para fechar P0-03-A.

## CP 537 — P0-06-B: rota do Pix automático travada e artefato de produção verificado

- **Data:** 08/12/2026, America/Sao_Paulo.
- **Etapa:** P0-06-B. O item estava aberto só "até verificar o artefato de produção". O AAB `0.1.23` já tinha passado no [CP 180](#cp-180-aab-producao-0123-billing-830-gerado-e-verificado-21112026), mas o R6 (`bdada82`, conectores Pix) mudou o checkout depois disso. Esta rodada conferiu o código atual.
- **Lacuna encontrada:** `TelaPix` abria `PixDinamico` para qualquer `?provedor=` da URL, sem conferir plano, conexão nem o gate de ambiente que o checkout aplica. Em release conectado sem cobrança pelo servidor, a tela caía no caminho do simulador (stub de release, que lança erro).
- **Construído:**
  - `apps/mobile/src/telas/pagar/selecaoProvedorPix.ts`: `provedorPixDaRota` aplica à rota as mesmas regras dos botões (plano com `integracao_pagamentos`, provedor conectado, conectores só em homologação). Em homologação e produção, exige a cobrança pelo servidor: acesso direto nunca abre o simulador.
  - `apps/mobile/src/telas/pagar/TelaPix.tsx`: provedor recusado cai no Pix manual (`PixEstatico`).
- **Validação local:**
  - Testes novos em `conectoresPixMobile.test.ts` (regras da rota) e `fase1Interface.test.ts` (rota direta em produção sem servidor abre o Pix manual). Falharam antes da mudança e passam depois.
  - Suíte do mobile completa: 92 arquivos e 769 testes PASS. `tsc --noEmit` do mobile sem erros. `git diff --check` limpo.
  - `npx expo export --platform android --source-maps` com `EXPO_PUBLIC_AMBIENTE=producao`, API de produção e `FERRAMENTAS_TESTE=0` (saída no scratchpad, apagada ao final). `node scripts/verificar-release-mobile.mjs <bundle.hbc> aladdin-pdv-api.jicnzg.easypanel.host <mapa>`: **PASS**, 4.440.328 bytes, 1.907 fontes, SHA256 `a7471af85e417448c301a34ccd073186b092c4d3f3dc9b728b1476de6ab6f4d1`. O mapa mostra `src/release/provedoresPagamento.ts` no lugar do simulador e nenhuma das implementações de demo no grafo.
- **Limitações:** o bundle verificado é o JS que o Metro gera para o perfil de produção; não é um AAB assinado. O próximo AAB (`scripts/build-android.ps1 -Perfil producao -Aab`, com a senha da chave digitada pelo usuário) repete a mesma verificação automaticamente. Nada foi testado no Android físico.
- **Plano e roadmap:** P0-06-B marcado `[x]`. AC-P0-06-1 segue `[ ]`, validado localmente, à espera da conferência no Android com o próximo AAB. Roadmap sem item correspondente a alterar.
- **Arquivos:** `apps/mobile/src/telas/pagar/{selecaoProvedorPix.ts,TelaPix.tsx}`, `apps/mobile/test/{conectoresPixMobile,fase1Interface}.test.ts`, `docs/plano-implementacao-producao.md` e este registro. Sem commit.
- **Próximo passo:** P0-06-C (homologar dinheiro, troco, cartão manual, Pix estático e pagamento dividido no Android com recuperação de P0-01), aproveitando o próximo AAB para fechar AC-P0-06-1.

## CP 538 — P0-03-D: token no cofre nativo e revogação no servidor conferidos

- **Data:** 08/12/2026, America/Sao_Paulo.
- **Etapa:** P0-03-D. O plano de produção listava o item como próximo passo com o diagnóstico antigo ("o token fica no armazenamento comum", "sem expiração/revogação"). A conferência do código mostrou que tudo já estava implementado em rodadas anteriores (roadmap R1, itens de SecureStore e token vencido/revogado já `[x]`). Faltava só a marcação no plano e uma prova executável atual.
- **Encontrado no código (nada alterado):**
  - **Cofre nativo:** `apps/mobile/src/dados/cofre.native.ts` usa `expo-secure-store` com `WHEN_UNLOCKED_THIS_DEVICE_ONLY`; `app.json` liga `configureAndroidBackup`. `armazenamentoSessaoSegura.ts` guarda no AsyncStorage/SQLite só metadados e uma referência; o token vai para o cofre, com journal contra falha no meio da troca. O estado legado com token no AsyncStorage é migrado uma vez para o cofre. Não existe fallback: cofre indisponível bloqueia a carga e preserva os dados.
  - **Duração:** `SESSAO_VALIDADE_MS` de 30 dias (`apps/api/src/auth.ts`). Não há renovação: ao vencer, o app pede nova autenticação, como o item permite ("renovação ou nova autenticação").
  - **Revogação no servidor:** `POST /auth/logout` revoga a sessão atual; `DELETE /aparelhos/:id` (só o dono) revoga o aparelho e suas sessões; `exigirSessao` e `revalidarSessaoSync` recusam sessão revogada, vencida, de aparelho revogado ou de operador inativo.
  - **Offline:** um 401 marca reautenticação, retira só o token rejeitado e preserva vendas, rascunho e identidade. Logout sem conexão encerra o uso local na hora e guarda a revogação pendente no cofre (`saidas_pendentes`). `apps/mobile/app/_layout.tsx` reenvia a revogação ao abrir o app, ao voltar ao primeiro plano e a cada 15 s.
  - **Logs:** o logger da API redige `authorization`, cookie e códigos (CP 535); a telemetria do app usa lista fechada de campos, sem token.
- **Validação local (08/12/2026):**
  - API: `sessoes`, `conta`, `migracaoSessoes`, `syncSessao` e `recuperacaoAparelho`, 5 arquivos e 64 testes PASS. Cobrem expiração exata aos 30 dias, logout que revoga só o token atual, revogação de aparelho restrita à loja e login que aguarda a revogação.
  - Mobile: `sessaoSegura`, `acessoMobile`, `backendAcesso`, `recuperacaoDados`, `isolamentoConta`, `trocaContasApi` e `equipeApiIntegracao`, 7 arquivos e 118 testes PASS. Cobrem token nunca gravado na base, migração do legado, 401 que preserva o rascunho, e logout offline com o token só no cofre e revogado no servidor ao processar a pendência (`equipeApiIntegracao.test.ts:195`).
- **Limitações:** o cofre aparece nos testes como adapter; o comportamento do Keystore em Android físico não foi homologado nesta rodada. AC-P0-03-3 e AC-P0-03-5 seguem `[ ]`: dependem de Android e, no caso do AC-5, também do perfil real de P0-03-F.
- **Plano e roadmap:** P0-03-D marcado `[x]` em `docs/plano-implementacao-producao.md`. Roadmap sem alteração: os itens correspondentes já estavam `[x]`.
- **Arquivos:** `docs/plano-implementacao-producao.md` e este registro. Sem código alterado, sem commit.
- **Próximo passo:** P0-03-E (isolar dados por conta/loja sem perder pendências na troca de conta), conferindo antes se também já está implementado, como aconteceu aqui.

## CP 539 — P0-03-E: isolamento por conta e troca sem perda conferidos

- **Data:** 08/12/2026, America/Sao_Paulo.
- **Etapa:** P0-03-E, logo após o [CP 538](#cp-538--p0-03-d-token-no-cofre-nativo-e-revogação-no-servidor-conferidos). Como no P0-03-D, o item já estava implementado (R1–R4, CPs de isolamento de 01–02/11/2026) e só faltava a marcação no plano e uma prova executável atual.
- **Encontrado no código (nada alterado):**
  - **Dados financeiros:** no SQLite, agregados, `outbox` e `rascunhos` são particionados por `conta_id`/`loja_id` e as consultas filtram pela partição (`sqlite/syncSqlite.ts`); o schema rejeita referências cruzadas. No navegador, `syncNavegador.ts` grava em `sync_v1:<escopo>` e recusa operar se o escopo mudar durante a operação.
  - **Metadados:** `ArmazenamentoEscopo` separa por conta/loja licença, preferências, atalhos, chave Pix, cache EAN e operações de caixa/gestão pendentes; o legado é atribuído só à primeira conta, sem apagar a origem.
  - **Envio:** `SincronizacaoServico` confere sessão e vínculo antes e depois de cada etapa e aborta com `ContextoAlterado`, então pendências de A não são enviadas com a credencial de B.
  - **Troca de conta:** `preflightTroca` (`dados.ts:683`) bloqueia gravações, espera as que estão em curso e recusa a troca, antes de qualquer chamada de autenticação, se houver cobrança iniciada, carrinho ou pendência de sync. Alternar entre perfis da mesma equipe mantém cada fila na partição do próprio perfil.
  - **Sessão em memória:** `sair()` e o 401 removem só a sessão; vendas, rascunhos e identidade ficam preservados.
- **Validação local (08/12/2026):** mobile `isolamentoConta`, `trocaContasApi`, `acessoMobile`, `acessoOffline`, `recuperacaoDados`, `sincronizacao`, `sqliteSchema`, `syncNavegador`, `syncPersistencia`, `gestaoIntegracao`, `equipeApiIntegracao` e `suporteTela`: 12 arquivos e 117 testes PASS. Destaques: A → B → A após reiniciar com API real (`trocaContasApi.test.ts:53`), recusa de B com rascunho de A sem nenhuma chamada HTTP e com o rascunho intacto (`:87`), leitura e gravação atrasadas de A que não aparecem em B (`isolamentoConta.test.ts:60,72`).
- **Limitações:** nenhuma execução em Android físico. AC-P0-03-4 segue `[ ]` conforme a regra desta seção de não elevar critérios globais com testes locais, embora o cenário esteja coberto localmente.
- **Plano e roadmap:** P0-03-E marcado `[x]` em `docs/plano-implementacao-producao.md`. Roadmap sem alteração: os itens de isolamento já estavam `[x]`.
- **Arquivos:** `docs/plano-implementacao-producao.md` e este registro. Sem código alterado, sem commit.
- **Próximo passo:** P0-03-F. Perfil real, `GET /aparelhos` e `DELETE /aparelhos/:id` já existem; falta conferir a tela de gestão de aparelhos e a homologação da recuperação, e confirmar o que ainda depende de ação externa.

## CP 540 — P0-03-F: perfil real e gestão de aparelhos conferidos

- **Data:** 08/12/2026, America/Sao_Paulo.
- **Etapa:** P0-03-F, logo após o [CP 539](#cp-539--p0-03-e-isolamento-por-conta-e-troca-sem-perda-conferidos). O item já registrava o contrato de recuperação verificado até `70886f9` e ficou aberto só por "entrega externa do código e homologação Android". A conferência confirmou que a parte de código está completa.
- **Encontrado no código (nada alterado):**
  - **Perfil real:** `GET /conta` devolve perfil e loja autorizados. `entrar()` (`dados.ts:467`) e a confirmação da recuperação (`dados.ts:637`) gravam nome da loja e do responsável a partir dessa resposta, validam o vínculo e, na recuperação, exigem papel dono e o mesmo e-mail do desafio. Não há derivação do nome a partir do e-mail.
  - **Aparelhos:** `GET /aparelhos` e `DELETE /aparelhos/:id` (só dono, revalidado depois de conta e sessão) revogam o aparelho e suas sessões. A tela `app/ajustes/aparelhos.tsx`, em Ajustes → Conta e aparelhos (só para o dono), lista os aparelhos, marca o atual, pede confirmação e avisa que vendas e recebimentos do aparelho não são apagados.
  - **Substituir aparelho perdido:** `POST /auth/recuperacao` e `/auth/recuperacao/confirmar` (prova de cinco minutos, alvo e consentimento explícitos, revogação e nova sessão na mesma transação, retry idempotente) e o fluxo "Recuperar acesso" em `app/(onboarding)/entrar.tsx`.
- **Validação local (08/12/2026):** mobile `aparelhosTela`, `recuperacaoTela`, `aparelhosPorConta`, `recuperacaoDados` e `trocaContasApi`, 5 arquivos e 82 testes PASS. API `sessoes`, `recuperacaoAparelho` e `conta`, 3 arquivos e 61 testes PASS.
- **Decisão de marcação:** P0-03-F marcado `[x]`, com o mesmo critério do P0-03-B, do D e do E: implementação e validação local concluídas, homologação nos critérios de aceite. A entrega real de e-mail continua rastreada no P0-03-A (aberto, passos 6 e 7 do roteiro Resend). A recuperação no Android segue no [roteiro de recuperação](roteiro-recuperacao-aparelho.md) e nos AC-P0-03-2 e AC-P0-03-5, todos `[ ]`.
- **Limitações:** o roteiro de recuperação nunca foi executado em Android, e a recuperação com código real do Resend aguarda o checkpoint humano.
- **Estado do P0-03 após os CPs 538–540:** tarefas B, C, D, E e F `[x]`; A `[ ]` só pela homologação externa; os cinco critérios de aceite `[ ]`, todos dependentes de Android físico ou do e-mail real.
- **Plano e roadmap:** P0-03-F marcado `[x]` em `docs/plano-implementacao-producao.md`. Roadmap sem alteração.
- **Arquivos:** `docs/plano-implementacao-producao.md` e este registro. Sem código alterado, sem commit.
- **Próximo passo:** o P0-03 depende agora só de ação humana: publicar a API na homologação, rodar os passos 6 e 7 do roteiro Resend e o roteiro de recuperação num Android com o próximo AAB. Sem isso, o próximo item de código é o P0-05 (assinatura real) ou o P0-06-C.
