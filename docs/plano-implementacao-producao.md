# Plano de implementação para produção

Data de referência: 28/10/2026.

Ampliação de escopo em 01/11/2026: o [roadmap do app completo com caixa por usuário](roadmap-app-completo.md) inclui vários usuários por loja, empresas isoladas e caixas individuais com entrada, sangria e retirada. Ele orienta as próximas entregas; o escopo de operador único abaixo descreve a etapa inicial, e os registros de aceite anteriores permanecem como histórico.

Status: implementação local em andamento sob Goal persistente. Checkpoints, decisões e retomada em .specs/STATE.md. Somente itens com evidências estão verificados; homologação externa e critérios globais permanecem pendentes. O projeto ainda não está pronto para produção.

## Objetivo e escopo

Colocar o PDV Android em operação comercial com vendas duráveis, recuperação de dados, autenticação real, assinatura validada e uma versão de produção homologada.

Escopo inicial autorizado para a primeira versão: uma loja, um operador, um aparelho, cadastro de produtos, venda por unidade/peso/valor avulso, caixa, histórico, exportação, sincronização e recuperação. Pagamentos iniciais: dinheiro, cartão registrado manualmente e Pix estático confirmado pelo operador. Decisão AD-001 registrada; aplicar às capacidades e à oferta em P0-06-B/P1-10-A.

Manter Fastify, Drizzle/PostgreSQL, Expo/React Native e o domínio em `packages/shared`. Evoluir os contratos compartilhados e os repositórios existentes. Recursos não entregues devem ficar fora da oferta e da navegação de produção.

### Como acompanhar

Execução reorganizada em30/10/2026 em [fases com checkpoints no app](fases-e-checkpoints.md). Fases1–2 aprovadas pelo usuário. Fase3 implementada localmente em `d30ea9f`/`8a0b3e5`/`985c9b1`, com revisão técnica PASS e checkpoint3 entregue. Posteriormente, o usuário autorizou avançar localmente enquanto o domínio verifica no Resend; fase4A local iniciada em `79fe157`. Essa autorização não presume aceite de Android, e-mail externo ou produção. Os blocos reduzidos continuam sujeitos aos checkpoints registrados.

- IDs `P0-01-A` identificam tarefas; IDs `AC-P0-01-1` identificam critérios de aceite.
- A cada entrega ou avanço parcial, atualizar o roadmap e registrar o que foi construído, validado e ainda pendente no [histórico de checkpoints](checkpoints-roadmap.md), antes de encerrar a resposta ou iniciar o próximo lote. A regra persistente está no `AGENTS.md` da raiz.
- Marcar uma tarefa apenas quando o resultado correspondente estiver implementado e verificado.
- Marcar um critério apenas com evidência: teste, comando e resultado, ou roteiro manual com versão do artefato e aparelho/ambiente.
- Registrar evidências na seção final; a existência de testes antigos não comprova os novos critérios.
- Rotas identificadas como propostas ainda precisam ser implementadas. Detalhar schemas Zod, erros e compatibilidade na tarefa correspondente.
- Usar erros estáveis com mensagens em português, conforme o padrão da API.

## P0 — bloqueadores de produção

### Ordem de execução e dependências

Os números preservam a lista priorizada original. A sequência abaixo respeita as dependências técnicas.

| Etapa | Bloco | Dependências para concluir | Resultado |
|---|---|---|---|
| 1 | P0-01 — Persistência e recuperação | Nenhuma | Operação local durável |
| 2 | P0-03 — Acesso, aparelho e sessão | P0-01 para integração local | Conta e credenciais reais |
| 3 | P0-04 — Integridade financeira e autorização | P0-03 para identidade e permissões | Servidor valida operações |
| 4 | P0-02 — Sincronização e restauração | P0-01, P0-03 e P0-04 | Dados recuperáveis no servidor |
| 5 | P0-05 — Assinatura real | P0-03 e contratos de licença | Acesso vinculado à compra real |
| 6 | P0-06 — Pagamentos e escopo comercial | P0-01, P0-04 e decisão de escopo | Nenhum recebimento simulado |
| 7 | P0-07 — Implantação e operação | Pode começar antes; homologação depende dos blocos anteriores | Ambiente recuperável e monitorado |
| 8 | P0-08 — Publicação e homologação | Todos os P0; mínimos de P1-10 e P1-11 | Artefato apto ao lançamento |

### P0-01 — Persistência transacional e recuperação da venda

**Diagnóstico inicial:** os repositórios gravam JSON no AsyncStorage; `Persistido.modificar` muda a memória antes de confirmar a gravação. Carrinho e parcelas recebidas ficam em memória.

**Arquivos de referência:** `apps/mobile/src/dados/{armazenamento,observavel,vendas,carrinho,dados}.ts`, `apps/mobile/src/telas/pagar/useCobranca.ts` e `apps/mobile/test/{repositorios,carrinho,fluxo}.test.ts`.

**Tarefas**

- [x] **P0-01-A:** definir schema SQLite versionado para produtos, caixas, vendas, itens, pagamentos, venda em andamento e outbox, com partição por conta/loja e IDs estáveis.
- [x] **P0-01-B:** implementar migração idempotente dos dados atuais, preservando a origem até validar contagens e totais; manter um adaptador explícito para testes/navegador sem fallback silencioso no Android de produção.
- [x] **P0-01-C:** substituir a gravação de agregados críticos por transações; confirmar sucesso na interface somente após persistência e tratar disco cheio, falha de escrita e leitura inválida. Concluído localmente em 08/12/2026 ([CP 531](checkpoints-roadmap.md#cp-531-p001c-falhas-de-armazenamento)): agregados, filhos e outbox já gravavam em transação única (23ac272, e82d1b8, P0-02-A). Agora as falhas de I/O são classificadas (`ErroArmazenamento`: disco cheio, falha de escrita e leitura inválida) e aparecem em português nas telas. A releitura feita depois do commit não transforma mais em erro uma venda ou abertura de caixa já gravada, e as escritas de ajustes deixaram de ser disparadas sem aguardar. Sem teste em Android; disco cheio físico segue no backlog (CP 149).
- [x] **P0-01-D:** persistir venda em andamento e cada parcela recebida; retomar o checkout após reinício e concluir com o mesmo ID, inclusive se o processo cair entre gravação e navegação. Concluído localmente em 08/12/2026 ([CP 532](checkpoints-roadmap.md#cp-532-p001d-venda-recuperada)). Rascunho, parcelas e ID já eram duráveis (e9453f6, e82d1b8). Agora, se o processo cai depois do commit e antes do recibo, a tela de venda avisa que a venda com aquele ID já foi registrada, com acesso ao recibo. Um processo filho encerrado com SIGKILL comprova a retomada com o mesmo ID e a conclusão única. Sem teste em Android desta versão.
- [x] **P0-01-E:** gravar a venda concluída e sua mutação de saída na mesma transação; conservar vínculos com pagamentos e caixa, conforme P0-04. Concluído localmente em 08/12/2026 ([CP 533](checkpoints-roadmap.md#cp-533-p001e-venda-outbox)). `CheckoutSqlite.concluir()` já gravava venda, itens, pagamentos, outbox e marcador num único commit. Agora um teste com banco em arquivo reaberto prova `caixa_id` e IDs de itens e pagamentos iguais nas tabelas, na venda e na outbox, preserva o ID da parcela recebida e mostra que a retomada não duplica nada. Pendência tratada no [CP 534](checkpoints-roadmap.md#cp-534-pull-nao-fecha-caixa-com-venda), por decisão do usuário: o pull adia o fechamento remoto de um caixa com venda em andamento e o aplica depois da conclusão; venda nova nesse caixa é recusada enquanto o fechamento está adiado. Venda concluída offline antes de o pull chegar ainda pode ficar num caixa fechado no servidor. Sem teste em Android.

**Critérios de aceite**

- [ ] **AC-P0-01-1:** ao reiniciar o app depois de receber uma parcela de R$ 10,00 numa venda de R$ 25,00, ele recupera itens, parcela e saldo de R$ 15,00.
- [ ] **AC-P0-01-2:** ao interromper a conclusão em cada fronteira de escrita, existe uma única venda concluída com sua outbox, ou um rascunho recuperável; não há venda parcial nem duplicada.
- [ ] **AC-P0-01-3:** ao falhar a persistência, a tela informa a falha, preserva a possibilidade de recuperação e não apresenta a venda como concluída.
- [ ] **AC-P0-01-4:** executar a migração duas vezes preserva IDs, quantidades, valores e vínculos; dados inválidos geram diagnóstico e recuperação, sem limpeza automática da origem.

**Verificação:** testes de repositório com falhas de armazenamento e migração; integração com SQLite real; reinício forçado em Android durante pagamento dividido e conclusão.

### P0-02 — Sincronização completa e recuperação em outro aparelho

**Diagnóstico inicial:** a API tem push/pull e idempotência; o cliente ainda não envia produtos, vendas e caixas. A regra atual rejeita vendas com mais de sete dias.

**Arquivos de referência:** `apps/api/src/{rotas,servicos}/sync.ts`, `packages/shared/src/contrato.ts`, `apps/mobile/src/servicos/backend{,Http}.ts`, `apps/mobile/src/dados/dados.ts`, `apps/mobile/src/telas/caixa/StatusSincronizacao.tsx` e `apps/api/test/sync.test.ts`. Novos módulos: serviço de sincronização e repositório da outbox no mobile.

**Tarefas**

- [x] **P0-02-A:** integrar todas as mutações locais à outbox de P0-01, incluindo exclusão de produto, cancelamento de venda e movimentos/fechamento do caixa. Fase3 local8a0b3e5: transação SQLite/envelope navegador, bootstrap idempotente, sem eco de pull e colisão de ID rejeitada com rollback. Testes de falha/reabertura e HTTP/PG; sem homologação Android.
- [x] **P0-02-B:** implementar envio ordenado com IDs estáveis, confirmação individual, timeout e retentativas com espera progressiva; não remover pendências antes da confirmação do servidor. Fase3 local: conjunto/cobertura de ACK validado, resposta perdida após commit e replay sem duplicação, backoff1/5/30/60s, conta/token conferidos dentro da aplicação local. Sensor e revisão em fase-3-sync/validation.md.
- [x] **P0-02-C:** implementar pull paginado, aplicação transacional das mudanças e avanço do cursor somente após gravação local; não usar o cursor do push para saltar mudanças não recebidas. Fase3 local:503 alterações por HTTP/PG, página+cursor em mesmo commit, rollback com reabertura e proteção de cursor; fonte8a0b3e5.
- [x] **P0-02-D:** definir e testar resolução de conflitos, inclusive a divergência entre a documentação de conflito por campo e o upsert atual por produto; proteger mutações locais ainda não confirmadas durante o pull. Política documentada: LWW do agregado por atualizadoEm; remoto diferido até último ACK da entidade e convergência da edição antiga ignorada comprovada em HTTP/PG. Não há merge por campo.
- [x] **P0-02-E:** implementar restauração autenticada num aparelho autorizado, execução ao abrir/retomar o app e indicação real de pendências, falhas e última sincronização concluída. Fase3 local8a0b3e5/985c9b1: nova sessão API em instalação limpa de teste restaura entidades/vínculos/eventos; caixa aberto anterior permanece histórico, nova instalação abre caixa próprio e envia nova venda sem misturar. UI com fila/erros/data reais e ciclo ativo15s. Artefato Android/aparelho físico ainda pendentes.
- [ ] **P0-02-F:** criar tratamento recuperável para rejeições permanentes e vendas antigas: manter conteúdo local, mostrar motivo e disponibilizar exportação/procedimento autenticado de revisão, sem aceitar qualquer retroação de data automaticamente. Parte local entregue na fase3: motivo, exportação sem credenciais, retry autenticado mantendo ID/data/payload e [procedimento preparado](revisao-pendencias-sync.md). [CP 550](checkpoints-roadmap.md#cp-550--p0-02-f-revisão-autenticada-e-aceite-excepcional-de-venda-antiga), validação local: o aparelho de origem pede a revisão (`POST /sync/revisoes`) e o dono decide (`POST /sync/revisoes/:id/decisao`), com justificativa e confirmação literal. O aceite dispensa só a janela de 7 dias e grava venda, ACK e decisão numa transação. A recusa é definitiva (`venda_recusada_na_revisao`). O push nunca aceita sozinho. `revisoes_venda` é a auditoria, com gatilho de imutabilidade. Telas: Sincronização e Gestão › Revisões de vendas. Validado em API 74/1006 e mobile 105/916, com integração HTTP em PGlite. Repetido contra PostgreSQL 17.8 local ([CP 551](checkpoints-roadmap.md#cp-551--p0-02-f-validação-contra-postgresql-178-real)): API completa 74/1065, integração mobile/API 2/8. Pendentes: API implantada e Android físico. Não marcar como fluxo operacional homologado.

**Critérios de aceite**

- [x] **AC-P0-02-1:** após criar produto, vender, cancelar outra venda e fechar caixa offline, reiniciar e reconectar, o servidor recebe cada evento uma única vez, mesmo com perda da resposta e reenvio. Fase3 syncIntegracao: HTTP real/SQLite/PG, ACKs exatos e mudanças inalteradas no reenvio. Assinatura/OTP são fixtures declaradas; pagamentos manuais.
- [x] **AC-P0-02-2:** um pull com mais de 500 mudanças recupera todas as entidades; queda entre aplicação e atualização do cursor não causa perda ou duplicação.503 mudanças e cursor503 em HTTP/PG; falha estado_local com rollback e reabertura SQLite, sem eco/outbox.
- [x] **AC-P0-02-3:** o aparelho autorizado de recuperação recebe os dados confirmados no servidor; a UI distingue esses dados das operações ainda pendentes no aparelho de origem. Instalação limpa de teste com login API restaura exatamente os agregados; UI distingue confirmado/local/rejeitado. Seguimento985c9b1 prova caixa histórico separado do atual. Android físico não foi usado.
- [x] **AC-P0-02-4:** uma venda legítima enviada após oito dias continua preservada e acessível para recuperação; a rejeição não elimina a venda nem bloqueia todas as outras pendências. Payload/data/ID/exportação intactos, produto vizinho confirmado em HTTP/PG. Não equivale a aceite excepcional da venda antiga no servidor.
- [x] **AC-P0-02-5:** edição concorrente de produto e fechamento/cancelamento repetidos seguem a regra documentada e mantêm os mesmos totais após reconexão. LWW do agregado, remoto diferido e snapshots/IDs/fechamento/evento/replay verificados em fase3, sensor cumulativo6/6. Fonte8a0b3e5/985c9b1; revisão amostral dos caminhos críticos e gates do gestor, sem alegar auditoria integral.

**Verificação:** testes integrados mobile/API com desconexão, respostas perdidas, paginação e conflitos; repetir contra PostgreSQL real e restaurar em instalação limpa autorizada.

### P0-03 — Login real, identidade do aparelho e sessões

Preparação4A local em30/10/2026, commit79fe157: launcher isolado para homologar Resend, relógio real, banco exclusivo emloopback, somente worker de e-mail e rotas `/dev` ausentes. Posteriormente, domínio Verified, chave configurada pelo usuário e primeiro envio Resend/Gmail com login real confirmados: aceiteSMTP tentativa1, código consumido às22:37:09 (São Paulo) e nova sessão ativa, aprovação humana “Testei, deu certo”. Demais cenários externos e Android seguem pendentes; não concluir P0-03-A/aceites globais só por esse caminho. Ver [roteiro Resend](operacao-email-resend.md) e [fase4 reduzida/checkpoints](fases-e-checkpoints.md).

Seguimento autorizado em `adcda6e`: sete casos integrados novos em SMTP TCP local/PG e tempo controlado verificam erro, bloqueio, prazo, reuso, falha permanente, retomada após recriar API e recuperação por OTP com consentimento/revogação/finanças preservadas. Gate128casos aprovado emexecuções separadas por memória; tipos e revisão independente segura PASS locais. Checkpointweb A/B preparado com produto/venda confirmados por sync e rascunho10/15 emA; nova recuperação via Resend ainda depende da ação humana. Não elevar critérios globais/Android com base nesses testes locais; incidente da primeira revisão e recuperação documentados no checkpoint.

**Diagnóstico inicial:** o envio de código por e-mail não existe; o login gera um novo `aparelhoId`; a sessão não tem expiração/revogação no fluxo atual e o token fica no armazenamento comum.

**Arquivos de referência:** `apps/api/src/{auth.ts,rotas/conta.ts,db/schema.ts}`, `apps/mobile/src/dados/{conta,dados,instancia}.ts`, `apps/mobile/src/servicos/backend{,Http}.ts` e `apps/api/test/conta.test.ts`.

**Tarefas**

- [ ] **P0-03-A:** integrar provedor de e-mail transacional, entrega com retentativa e tratamento de falhas; não retornar/logar o código em produção nem revelar se a conta existe. Fluxo local integrado até5651212: fila cifrada, emissão atômica, worker com lease/fencing/retentativa, configuração e shutdown;9ACs locais PASS em entrega-codigo/validation.md. SMTP TCP de loopback recebeu código que autenticou uma vez e comprovou retry após resposta perdida. Resend configurado em ambiente isolado e primeiro recebimento Gmail/login real confirmados pelo usuário e metadados em30/10/2026; credencial não exposta. Falhas/retentativas e demais cenários externos continuam pendentes; roteiros operacao-email-codigo.md e operacao-email-resend.md. O primeiro caminho real aprovado não substitui a homologação externa completa. Em 08/12/2026 ([CP 535](checkpoints-roadmap.md#cp-535--p0-03-a-lacunas-locais-de-entrega-de-código-por-e-mail-corrigidas)): `JOBS=off` passou a ser recusado em produção, SMTP 4xx com `EAUTH` passou a ser temporário, o logger ganhou `redact` e um teste em modo produção prova 204 sem código e sem segredos no log (126+64 testes e tipos PASS). Em 08/12/2026, por decisão do usuário ([CP 536](checkpoints-roadmap.md#cp-536--p0-03-a-cadastro-deixa-de-revelar-e-mail-já-cadastrado)), o pedido de código do cadastro responde igual para qualquer e-mail e o 409 `email_ja_cadastrado` só vem depois da prova do código. Pendência: cenários externos 6 e 7 do roteiro Resend.
- [x] **P0-03-B:** limitar emissão e tentativas por e-mail/IP, com armazenamento compartilhado entre instâncias, respostas estáveis e proteção contra reenvio contínuo que reinicie a contagem de tentativas. Implementação local verificada com duas instâncias Fastify e PostgreSQL17; proxy/relógios do ambiente de implantação e cenários externos de P0-03-A permanecem pendentes. Primeiro recebimento/login real Resend confirmado em30/10/2026, sem inferir validação desses limites em produção.
- [x] **P0-03-C:** criar uma identidade persistente por instalação, reutilizada no cadastro/login; documentar reinstalação, substituição de aparelho e recuperação quando o limite estiver atingido.
- [x] **P0-03-D:** proteger o token no armazenamento nativo; implementar duração, renovação ou nova autenticação, logout e revogação no servidor, compatíveis com a operação offline. Conferido em 08/12/2026 ([CP 538](checkpoints-roadmap.md#cp-538--p0-03-d-token-no-cofre-nativo-e-revogação-no-servidor-conferidos)): o item já estava implementado, só não marcado. Token só no `expo-secure-store` (`WHEN_UNLOCKED_THIS_DEVICE_ONLY`, fora do backup Android), com migração única do legado do AsyncStorage; sessão de 30 dias sem renovação, seguida de nova autenticação; `POST /auth/logout` e `DELETE /aparelhos/:id` revogam no servidor; 401 pede nova entrada e preserva vendas e rascunhos; logout offline bloqueia o uso local na hora e guarda a revogação no cofre, reenviada ao abrir o app, ao voltar ao primeiro plano e a cada 15 s. API 64/64 e mobile 118/118 PASS. Cofre real no Android físico não homologado.
- [x] **P0-03-E:** isolar os dados por conta/loja e impedir troca de conta com perda de operações pendentes; limpar a sessão em memória sem apagar vendas por efeito colateral. Conferido em 08/12/2026 ([CP 539](checkpoints-roadmap.md#cp-539--p0-03-e-isolamento-por-conta-e-troca-sem-perda-conferidos)): o item já estava implementado (R1–R4), só não marcado. Agregados, outbox e rascunhos do SQLite são particionados por `conta_id`/`loja_id` (no navegador, por escopo); metadados por conta em `ArmazenamentoEscopo`; o envio aborta se a conta mudar no meio. A troca para outra conta é recusada antes de qualquer chamada de autenticação quando há cobrança, carrinho ou pendência de sync; sair e 401 limpam só a sessão. 12 arquivos e 117 testes do mobile PASS. Android físico não homologado.
- [x] **P0-03-F:** adicionar consulta de perfil real e gestão mínima de aparelhos/sessões para substituir aparelho perdido; não gerar o nome da loja a partir do e-mail após login. Contrato local de recuperação sem aparelho autorizado verificado até70886f9: desafio restrito, escolha/consentimento, substituição transacional e retry idempotente; perfil real e dados da origem preservados. Entrega externa do código e homologação Android continuam pendentes; ver roteiro-recuperacao-aparelho.md. Conferido em 08/12/2026 ([CP 540](checkpoints-roadmap.md#cp-540--p0-03-f-perfil-real-e-gestão-de-aparelhos-conferidos)): login e recuperação gravam nome da loja e do responsável vindos de `GET /conta`, sem derivar do e-mail; a tela Conta e aparelhos (só dono) lista os aparelhos, marca o atual e revoga com confirmação; mobile 82/82 e API 61/61 PASS. O que falta é externo e segue rastreado no P0-03-A (e-mail real), no roteiro de recuperação e nos AC-P0-03-2/5 (Android).

**Contratos propostos:** `POST /auth/logout` revoga a sessão atual; `GET /conta` devolve perfil e loja autorizados; `GET /aparelhos` lista aparelhos da conta; `DELETE /aparelhos/:id` revoga o aparelho e suas sessões, com autorização do dono. Definir schemas e erros no shared. Cadastro e login existentes passam a reutilizar o ID persistente.

Contrato local implementado para perda do único aparelho: `POST /auth/recuperacao` valida OTP/orçamentos existentes e emite prova restrita de cinco minutos; `POST /auth/recuperacao/confirmar` exige alvo exibido e consentimento literal, revoga origem/sessões e cria um acesso em uma transação. Retry idêntico devolve a mesma sessão válida, sem renovar prazo ou ressuscitar acesso revogado. Recuperar acesso não restaura vendas; restauração depende de P0-02.

**Critérios de aceite**

- [ ] **AC-P0-03-1:** um código recebido no e-mail autentica uma vez, expira após dez minutos e bloqueia após cinco erros; emissão abusiva recebe limitação também com duas instâncias da API.
- [ ] **AC-P0-03-2:** três logins na mesma instalação consomem um único aparelho; revogar o aparelho invalida seu acesso ao servidor.
- [ ] **AC-P0-03-3:** token expirado/revogado é rejeitado pelo servidor; o app solicita autenticação sem perder as operações locais pendentes.
- [ ] **AC-P0-03-4:** ao trocar da conta A para B, produtos, vendas, carrinho, licença e pendências de A não aparecem nem são enviados como dados de B.
- [ ] **AC-P0-03-5:** os fluxos de login e substituição de aparelho recuperam nome da loja e perfil reais; o token não é gravado no AsyncStorage ou nos logs.

**Verificação:** testes de autenticação, limites, revogação e isolamento; entrega de e-mail em homologação; login repetido e substituição de aparelho em Android.

### P0-04 — Integridade financeira, caixa e autorização no servidor

**Diagnóstico inicial:** os schemas validam campos, mas o push recebe totais do cliente sem recalcular toda a consistência financeira. As vendas não têm vínculo explícito com caixa e o cálculo local usa a data de abertura.

**Arquivos de referência:** `packages/shared/src/{contrato,dinheiro}.ts`, `apps/api/src/{servicos/sync.ts,auth.ts,db/schema.ts}`, `apps/mobile/src/dados/{vendas,caixa}.ts`, `apps/api/test/sync.test.ts` e `apps/mobile/test/caixaLogica.test.ts`.

**Tarefas**

- [x] **P0-04-A:** validar no servidor preços, quantidades, arredondamento, totais dos itens e da venda, parcelas e troco, rejeitando inconsistências com código estável. Verificado localmente em610afad/933db20: venda_inconsistente antes da escrita, pagamentos líquidos, histórico imutável;5ACs PASS em valores-venda/validation.md,9mutações detectadas. Autorização de origem/recursos e caixa/ajustes continuam nos itens seguintes.
- [x] **P0-04-A2 — seguimento local:** corrigir multiplicarPreco compartilhado para evitar soma intermediária insegura no arredondamento; preço9007199254740499 e quantidade1 resultam9007199254740. Fonte e582c09,3ACs PASS e5/5mutações detectadas em arredondamento-seguro/validation.md. SQLite de arquivo preserva pai/filhos/outbox e retomada; API/PGlite/PostgreSQL aceita valor exato e rejeita centavo excedente. Sem BigInt novo no runtime mobile; sem homologação Android.
- [x] **P0-04-B:** validar vínculo de loja, aparelho e operador e permissões da operação; restringir a identidade de origem conforme sessão e distinguir restauração/reenvio de criação indevida por outro aparelho. Sessão transacional aceita em `66a63b6`, quatro ACs e sete mutações; origem e papel do push aceitos em `4e71729`, cinco ACs e oito mutações. Só dono cria alterações no escopo inicial; nova origem deve coincidir com a sessão e histórico confirmado conserva origem antiga. Ver sessao-sync/validation.md e origem-sync/validation.md. Rotas privilegiadas aceitas em c055910: quatro ACs PASS e10/10mutações em rotas-dono/validation.md. Cinco escritas de assinatura, confirmação de catálogo e revogação de aparelho exigem dono atual; DELETE revalida após conta/sessão. AC-P0-04-2 aceito localmente após os recursos de C, conforme auditoria.
- [x] **P0-04-C:** revalidar recursos e limites do plano na API, incluindo sangria/suprimento; manter o comportamento recuperável para vendas concluídas offline e para downgrade. Parte caixa aceita em7d264f6: recurso_plano para movimentos novos sem capacidade, histórico idêntico/omitido preservado, conflito de ID/vínculo/conteúdo rejeitado e corrida tardia409 com rollback integral. Cinco ACs PASS/7mutações em recursos-caixa/validation.md. Estoque/limites aceitos em f5195ad: seis ACs PASS/5mutações em recursos-produto/validation.md. Valores confirmados preservados no downgrade, limite e licença corrente verificados após espera emPG; venda manual offline preservada. Corte API de Tap/provedor aceito em1b960b2:4ACs PASS/5mutações em pagamentos-manuais-api/validation.md. Auditoria em auditoria-autorizacao-capacidades-api.md confrontada com rotas pelo revisor; C concluído localmente no escopo inicial. P0-06-B completo, oferta e homologações continuam pendentes.
- [x] **P0-04-D:** introduzir `caixaId` no contrato, bancos e checkout; definir migração de vendas antigas sem inventar associação quando houver ambiguidade; ordenar a sincronização para resolver os vínculos. Fase2 local:74d2c3a/574e232, PostgreSQL0006 nullable, checkout/coluna/JSON/outbox concordantes, recuperação de coluna conhecida e legado sem vínculo preservado, API resolve lote invertido com validação loja/origem/intervalo. API443/PGlite e alvo6/6PG, mobile461 e revisão independente PASS. Envio automático/outbox completa do app é P0-02, ainda pendente; Android não homologado.
- [x] **P0-04-E:** preservar o fechamento e registrar cancelamentos/ajustes posteriores como eventos auditáveis; não recalcular retroativamente o caixa fechado nem confundir cancelamento comercial com estorno bancário. Fase2 local: evento único imutável com motivo/operador/instante/estado nao_realizado, retry e outbox transacionais, fechamento preservado no banco e interface. Correção temporal6681882, sensor cumulativo8/8 e revisão PASS em fase-2-caixa/validation.md; smoke web #233 com fecho20/20 e ajuste25 separado. Homologação Android/produção e avaliação humana checkpoint2 pendentes.

**Critérios de aceite**

- [x] **AC-P0-04-1:** dois itens de R$ 10,00 e um de R$ 5,00 exigem total de R$ 25,00 e pagamentos líquidos de R$ 25,00; payload com R$ 24,99 é rejeitado sem escrita parcial. Fastify/PGlite/PostgreSQL reais locais, snapshots completos e retry; ver valores-venda/validation.md. Não equivale à homologação de pagamento ou Android.
- [x] **AC-P0-04-2:** chamadas diretas com operador/aparelho de outra loja ou recurso não autorizado são rejeitadas, mesmo que a interface tenha sido contornada. Verificado localmente por sessao-sync/origem-sync/rotas-dono/recursos-caixa/recursos-produto/pagamentos-manuais-api, com SQL real e auditoria das rotas. Não equivale a produção ou homologação de Android/provider.
- [x] **AC-P0-04-3:** vendas de dois caixas/aparelhos não se misturam no fechamento; reenviar a mesma operação não altera o resultado já consolidado. Provas locais fase2: repositorios.test.ts dois turnos e sem vínculo; syncCaixaVenda.test.ts duas caixas, origem histórica incorreta, snapshots e replay/pull; SQLite valida esperado durável em transação. Sem alegar teste físico com dois aparelhos.
- [x] **AC-P0-04-4:** cancelar uma venda após o fechamento mantém o fechamento histórico e cria ajuste rastreável; eventual estorno financeiro tem estado próprio. SQLite/API/evento/retry e smoke web verificados na fase2, revisão PASS/sensor8/8. Cancelamento comercial conserva origem e fechamento; estado explícito nao_realizado não representa estorno bancário executado.

**Verificação:** testes de contratos, aritmética e autorização com payloads inválidos; integração de caixa/sync com PostgreSQL; conferência manual dos totais antes/depois de cancelamento.

### P0-05 — Assinatura real e licença

**Diagnóstico inicial:** só existe `MockBillingProvider`. O documento de produto registra Google Play Billing no Android e Asaas em sandbox; o papel do Asaas em site/desktop permanece aberto.

**Arquivos de referência:** `docs/produto-planos-e-cobranca.md`, `packages/shared/src/{assinatura,billing,licenca,contrato}.ts`, `apps/api/src/{billing.ts,jobs.ts,rotas/assinatura.ts,servicos/assinatura.ts,servicos/cobranca.ts}`, `apps/mobile/src/servicos/assinatura.ts` e telas de onboarding/assinatura.

**Tarefas**

- [x] **P0-05-A:** detalhar o mapeamento de plano/produto/período do Google para assinatura/licença interna; compatibilizar trial, upgrade, downgrade, cancelamento, carência e política comercial com o canal real. CP 541 (08/12/2026): especificação em [google-play-licenca.md](google-play-licenca.md); mapeamento explícito em `packages/shared/src/googlePlay.ts` (`resolverProdutoPlay`, `aplicarCompraPlay`), usado na confirmação e na RTDN. Produto/plano base fora do catálogo recusados com 409 antes do acknowledge; EXPIRED/revogação vira `cancelada` sem acesso (antes `suspensa`); carência sem retentativa interna; início do ciclo derivado do `expiryTime`. Shared 226 e API Play 39 testes PASS, typecheck API/mobile limpo. Validação local. Elegibilidade do teste na Play decidida pelo Google, aceita pelo usuário em 08/12 (CP 542). Pendem a revisão jurídica do arrependimento e a conferência da carência no Console.
- [ ] **P0-05-B:** integrar compra e restauração no Android, incluindo compra pendente, cancelada pelo usuário e indisponibilidade do serviço; substituir o formulário de cartão mock no fluxo Play. CP 548 (08/12/2026): a ponte nativa passa a mapear `BillingResponseCode` em códigos estáveis (cancelada, indisponível, já assinada, produto indisponível) e devolve compra pendente com `estado`/`reconhecida` em vez de descartá-la. As telas classificam a falha (toast neutro na cancelada, aviso persistente com "Verificar pagamento" na pendente, orientação e "Tentar de novo" na indisponível, restauração automática na já assinada). Reconciliador sem guardar token: a cada abertura/volta ao app, confirma no servidor as compras da Play compradas e não reconhecidas (confirmação idempotente por token e conta) e acompanha a pendente. `/cartao`, `/atualizar-cartao`, "Atualizar cartão" e avisos não oferecem cartão no canal Play. Mobile 101 arquivos/885 testes PASS e `tsc` limpo. Validação local; Kotlin não compilado aqui. Falta a build e o roteiro P05B-01 a 09 em [roteiro-piloto-android.md](roteiro-piloto-android.md) com conta de teste de licença.
- [x] **P0-05-C:** implementar validação da compra no backend, vínculo exclusivo à conta e confirmação da compra no provedor; nunca liberar assinatura paga com base apenas no estado enviado pelo cliente. CP 545 (08/12/2026): estado, produto e período vêm sempre da Android Publisher API (o cliente só envia o token), com acknowledge pela API. Vínculo exclusivo: `obfuscatedExternalAccountId` (o `contaId` que o app já envia na compra) diferente da conta → 409 `compra_de_outra_conta`; `linkedPurchaseToken` de outra conta → 409 `token_em_outra_conta`; token já vinculado a outra conta continua recusado. RTDN de compra não confirmada pelo app vincula sozinha à conta do identificador, pelo mesmo caminho da confirmação. API 73 arquivos/995 testes PASS. Validação local; homologação com a Play real pendente.
- [x] **P0-05-D:** receber notificações autenticadas do provedor, consultar o estado oficial e aplicar renovação, suspensão, cancelamento, expiração e reembolso de forma idempotente e tolerante a eventos fora de ordem. CP 544 (08/12/2026): webhook já autenticado por `PDV_PLAY_WEBHOOK_TOKEN` (tempo constante, obrigatório em produção) conferido sem mudança. RTDN e reconciliação compartilham `sincronizarCompraPlay` (reconsulta oficial, acknowledge pendente, token vigente, evento com chave única); RTDN duplicada não duplica efeito e evento antigo é descartado. Token de compra guardado cifrado (migração `0017`) e reconciliação horária das assinaturas suspeitas sem depender de RTDN ou do app. Free com vínculo `play:` legado nunca é alterado. API 72 arquivos/984 testes PASS. Validação local; homologação com a Play real e `PDV_PAGAMENTOS_CHAVE` em produção pendentes.
- [x] **P0-05-E:** separar a cobrança gerenciada pelo Google do job de cobranças próprias; impedir débito adicional pelo mock/Asaas para uma assinatura Play e manter a licença offline coerente. CP 543 (08/12/2026): assinatura Play reconhecida por `cliente_ref` `play:` (por assinatura, não pelo provedor do servidor). O job só espelha a carência e nunca cobra; rotas de cartão respondem 409 `gerenciado_pela_google_play`; Free bloqueado com Play viva e limpa o vínculo; RTDN de token substituído não altera a licença; compra Play com cartão ativo é recusada sem acknowledge (`assinatura_cartao_ativa`). API 71 arquivos/967 testes PASS e typecheck API/shared/mobile limpo. Validação local; reconciliação de renovação sem RTDN segue no P0-05-D. Ver seção 9 de [google-play-licenca.md](google-play-licenca.md).
- [ ] **P0-05-F:** atualizar regras/textos e testar cenários com contas de teste da Play; documentar o fluxo de atendimento para compra não refletida no acesso. CP 549 (08/12/2026): textos do canal Play atribuem cobrança, renovação, carência, cancelamento e reembolso à Google Play. Na Play saem o "cobraremos" do Início e a "Próxima cobrança" com preço local, "Reative" sem caminho e "Na renovação o plano muda". O preço vem da oferta da Play ou aparece como "valor de referência". A folha de upgrade não cita mais o Negócio. O erro de compra não confirmada pede o ID do pedido (GPA…). As políticas, versão `2026-12-08`, explicam preço, teste, renovação, cancelamento e reembolso pela Play, sem prazo de arrependimento. Regras na seção 10 de [google-play-licenca.md](google-play-licenca.md). Atendimento em [atendimento-compra-play.md](atendimento-compra-play.md): dados a pedir, autoatendimento, Console, consultas de leitura, casos A–H, prazo de 3 dias, reembolso e escalonamento, sem liberação manual. Mobile 102 arquivos/896 testes PASS, shared 226, `tsc` limpo. Validação local. Falta a matriz P05F-01 a 10 em [roteiro-piloto-android.md](roteiro-piloto-android.md) com contas de teste de licença.

**Contratos propostos:** endpoint autenticado de verificação/restauração da compra, com token de compra e identificação do produto; endpoint de notificações com autenticação do provedor. Definir nomes e schemas na tarefa P0-05-A, preservando `GET /assinatura` como leitura do estado consolidado. Nomes registrados no CP 541: `POST /assinatura/google-play/confirmar` e `/restaurar` (`ConfirmarCompraPlayReqSchema`), `POST /webhooks/pdv-google-play` (RTDN por Pub/Sub) e `GET /assinatura/configuracao`.

**Critérios de aceite**

- [ ] **AC-P0-05-1:** compra pendente, token inválido ou compra vinculada a outra conta não liberam licença; compra válida é confirmada e libera o plano correto uma única vez.
- [ ] **AC-P0-05-2:** renovação, cancelamento, expiração, reembolso e restauração atualizam a licença sem depender de o app estar aberto; notificações repetidas não duplicam efeitos.
- [ ] **AC-P0-05-3:** nenhuma assinatura Play dispara cobrança própria; os textos mostram preço, período e cancelamento do canal efetivamente usado.
- [ ] **AC-P0-05-4:** perder conexão preserva o acesso dentro da validade da licença; vencer a janela exige conexão antes de nova venda, sem interromper venda já iniciada ou apagar dados.

**Verificação:** testes da máquina de estados e dos adapters; homologação Play com compra, restauração e eventos; revisão de duplicidade e licença offline.

### P0-06 — Pagamentos de produção e corte de escopo

**Diagnóstico inicial:** Pix dinâmico e aproximação usam `SimuladorProvedores`, mesmo que os botões de simulação sejam escondidos.

**Arquivos de referência:** `apps/mobile/src/servicos/provedoresPagamento.ts`, `apps/mobile/src/telas/pagar/{meiosDisponiveis,PixEstatico,PixDinamico,TelaTap,useCobranca}.tsx` ou `.ts` conforme o módulo, e `apps/mobile/test/provedoresPagamento.test.ts`.

**Tarefas**

- [x] **P0-06-A:** registrar o escopo de lançamento. Recomendação: começar com recebimentos manuais/Pix estático e retirar integrações simuladas da oferta; integração real é obrigatória antes de anunciar confirmação automática ou Tap.
- [x] **P0-06-B:** implementar configuração de capacidades e bloquear simuladores em produção, também por acesso direto à rota; conectar as capacidades às telas de planos, onboarding, ajustes e checkout. API aceita em1b960b2; corte mobile/UI/adapters implementado em `b105d1d`, revisão técnica PASS19/19 e sensor6/6; métodos manuais e legado preservados, singleton indisponível, rotas integradas redirecionam. AAB de produção `0.1.23` verificado no CP 180. CP 537 (08/12/2026): `/pagar/pix?provedor=` passou a aplicar plano, conexão e gate de ambiente e nunca abre o simulador em homologação/produção; bundle Android do perfil `producao` do código atual verificado por `scripts/verificar-release-mobile.mjs` (PASS, simulador fora do grafo). Validação local; o próximo AAB assinado repete a verificação automaticamente em `build-android.ps1`.
- [ ] **P0-06-C:** homologar dinheiro, troco, cartão manual, Pix estático e pagamento dividido, com confirmação explícita pelo operador e recuperação de P0-01. Fase1: testes locais de split/troco/retry e smoke web R$25=R$10dinheiro+R$15Pix manual, recibo/reload/histórico PASS; Android e recuperação completa continuam pendentes. CP 546 (08/12/2026): auditoria das exigências; troco passa a ser recusado fora de dinheiro no domínio (carrinho, checkout SQLite e VendasRepo, só parcelas novas); testes de R$30 em R$25, split 15 Pix + 20 dinheiro, confirmação sem temporizador em Pix/cartão manual e telas após reinício; mobile 94 arquivos/798 testes PASS. Roteiro Android P06C-01 a 08 em [roteiro-piloto-android.md](roteiro-piloto-android.md). CP 547: "Desfazer recebimento" para parcelas manuais de venda não concluída, com motivo obrigatório e auditoria local imutável (SQLite schema 3), roteiro P06C-09; mobile 96 arquivos/819 testes PASS. Falta executar P06C-01 a 09 num aparelho físico com a próxima build; sincronizar a auditoria com o servidor fica para depois.
- [ ] **P0-06-D — condicional à oferta integrada:** escolher um provedor e implementar vínculo da cobrança à venda, referências persistentes, iniciação, consulta/retorno, confirmação confiável, expiração e conciliação após reinício.
- [ ] **P0-06-E — condicional à oferta integrada:** implementar cancelamento/estorno quando suportado e tratamento de cobrança paga sem venda concluída, resposta perdida e evento duplicado; homologar antes de habilitar.

**Critérios de aceite**

- [ ] **AC-P0-06-1:** com capacidades integradas desabilitadas, nenhum fluxo/rota de produção aprova recebimento por temporizador ou simulador; planos e telas não prometem os recursos desabilitados. Validado localmente no CP 537 (testes de rota e bundle de produção); falta conferir no Android físico com o próximo AAB.
- [ ] **AC-P0-06-2:** dinheiro recebido de R$ 30,00 numa venda de R$ 25,00 registra R$ 25,00 líquidos e R$ 5,00 de troco; Pix estático e cartão manual exigem confirmação do operador.
- [ ] **AC-P0-06-3:** pagamento dividido recuperado após reinício não solicita novamente uma parcela já recebida e não permite concluir com saldo em aberto.
- [ ] **AC-P0-06-4 — se integração for habilitada:** somente confirmação verificável do provedor marca recebimento; interrupção entre pagamento e venda é conciliada sem cobrar ou registrar duas vezes.

**Verificação:** testes dos meios e capacidades; tentativa de abrir rotas desabilitadas; roteiro Android com pagamentos divididos; sandbox e transação controlada para qualquer integração habilitada.

### P0-07 — Implantação, backups e operação

**Diagnóstico inicial:** há conexão PostgreSQL, migrações na inicialização e job em `setInterval`; não foi encontrada configuração de CI/implantação no repositório. A existência de serviços externos ainda precisa ser inventariada.

**Arquivos de referência:** `apps/api/src/{index.ts,jobs.ts,billing.ts,db/conexao.ts}`, `apps/api/drizzle/`, `apps/api/README.md` e `package.json`. Novos artefatos: configuração de build/deploy, CI, exemplo de ambiente sem segredos e runbook em `docs/`.

**Tarefas**

- [ ] **P0-07-A:** inventariar ambiente existente e documentar homologação/produção no Easypanel, versões de runtime, domínio, HTTPS, rede do banco, credenciais e configurações obrigatórias.
- [ ] **P0-07-B:** criar build/deploy reproduzível do monorepo com `npm ci`, shared e migrações; separar migração controlada da subida concorrente das réplicas e definir compatibilidade para atualização/retorno da API. CP 571 (09/12/2026): migração com `pg_advisory_lock`, `PDV_MIGRACOES=aplicar|verificar`, CLI `db:migrar`/`db:verificar`, guarda expand/contract a partir da 0019, Node 24.23.0 fixado na imagem/CI e passo de migração da imagem no CI; runbook em [deploy-easypanel.md](deploy-easypanel.md#migrações-e-réplicas). Validado só em PGlite (API 1032 testes PASS); faltam CI com PostgreSQL/Docker, deploy na homologação e ensaio de duas réplicas e de retorno.
- [ ] **P0-07-C:** falhar de forma explícita em produção com API/billing/configuração inválidos; manter segredos fora do repositório, logs e variáveis públicas do app. CP 572 (09/12/2026): `validarConfiguracaoProducao` agrega os problemas e impede a partida; em produção exige `BILLING_PROVIDER` explícito e `PDV_API_PUBLIC_URL`, e com `google_play` exige credencial válida, token do webhook e `PDV_PAGAMENTOS_CHAVE`; credencial Play parcial é recusada em qualquer ambiente; a query string sai redigida no log; o build do app recusa `EXPO_PUBLIC_*` fora da lista permitida. Validado localmente (API 1045 testes PASS, typecheck PASS). Falta conferir as variáveis no Easypanel, implantar na homologação e ensaiar uma partida com configuração inválida. [CP 572](checkpoints-roadmap.md#cp-572-p0-07-c-configuracao-producao)
- [ ] **P0-07-D:** configurar backup criptografado, retenção e restauração; meta inicial proposta: perda máxima de uma hora dos dados já sincronizados e recuperação do serviço em até quatro horas, a validar em exercício. CP 573 (09/12/2026): serviço `pdv-backup` (imagem com Node 24.23.0, `postgresql-client-17` e `age`) faz `pg_dump` cifrado em fluxo para chaves públicas `age` a cada `PDV_BACKUP_INTERVALO_MIN` (padrão 60), com manifesto `sha256`, `estado.json`, retenção GFS em São Paulo (48/14/8), `saude` como healthcheck e `restaurar`/`verificar` (recusa destino igual à origem ou não vazio e `sha256` divergente; transação única); runbook em [backup-criptografado.md](backup-criptografado.md) e passo "Encrypted backup and timed restore" no CI. Validado localmente (30 testes de scripts PASS, 20 novos, com ida e volta com `age` real; typecheck PASS). Sem PostgreSQL/Docker nesta máquina: imagem, `pg_dump`/`pg_restore` reais e o passo do CI nunca rodaram, e nada foi implantado. Falta para `[x]`: CI verde com o passo novo (PostgreSQL 17 + Docker); implantar `pdv-backup-homologacao` com chave pública do dono; 24 h de backups horários com a retenção observada; restauração cronometrada dos dados da homologação em banco isolado com `verificar` PASS e reconexão de aparelho; só então produção. AC-P0-07-2 não é marcado. [CP 573](checkpoints-roadmap.md#cp-573-p0-07-d-backup-criptografado). CP 574 (09/12/2026): CI 48330388165 PASS com PostgreSQL 17 — imagem construída, backup cifrado, quatro recusas comprovadas, restauração em banco vazio e `verificar` PASS (46 verificações) com dados sintéticos; faltam as etapas de homologação acima. [CP 574](checkpoints-roadmap.md#cp-574-p0-07-d-ci-backup-restauracao)
  Etapas da P0-07-D, em ordem. O item pai só recebe `[x]` quando D1–D6 estiverem concluídas. Procedimento de cada uma em [backup-criptografado.md](backup-criptografado.md).
  - [x] **P0-07-D1 — construir e validar em CI:** serviço `pdv-backup` (dump cifrado com `age`, manifesto `sha256`, retenção GFS 48/14/8, `saude`, `restaurar`, `verificar`), runbook e passo de CI. Validado no CI 48330388165 com PostgreSQL 17 e dados sintéticos: backup cifrado, recusas de sha256 divergente, destino igual à origem, chave errada e destino não vazio; restauração e `verificar` PASS (46 verificações). [CP 573](checkpoints-roadmap.md#cp-573-p0-07-d-backup-criptografado) · [CP 574](checkpoints-roadmap.md#cp-574-p0-07-d-ci-backup-restauracao)
  - [ ] **P0-07-D2 — chaves da homologação (dono):** gerar o par com `age-keygen` fora do servidor, guardar a chave privada offline em dois locais controlados pelo dono e entregar só a pública (`age1...`). Recomendado: segundo destinatário de contingência. Ver [Gerar o par de chaves](backup-criptografado.md#gerar-o-par-de-chaves-dono-fora-do-servidor). Depende de ação do usuário.
  - [ ] **P0-07-D3 — implantar `pdv-backup-homologacao`:** serviço no projeto `aladdin`, Dockerfile `scripts/pdv-backup/Dockerfile`, contexto raiz, `DATABASE_URL` interna do `pdv-postgres-homologacao`, `PDV_BACKUP_AGE_RECIPIENT`, volume em `/backups` gravável pelo usuário `node`, sem porta pública. Pronto quando o primeiro backup concluir e o healthcheck ficar saudável. Ver [Implantação no Easypanel](backup-criptografado.md#implantação-no-easypanel).
  - [ ] **P0-07-D4 — observar 24 h em homologação:** backups de hora em hora sem falha em `estado.json`, manifestos presentes e retenção aplicada sem apagar fora da política. Registrar tamanho e duração típicos. Ver [Verificação diária manual](backup-criptografado.md#verificação-diária-manual).
  - [ ] **P0-07-D5 — restauração cronometrada da homologação (AC-P0-07-2):** restaurar o backup mais recente num banco novo e vazio (`pdv-postgres-restauracao-<data>`), `verificar` PASS contra a origem pausada, API isolada sobre a cópia com `/saude` 200, recuperar uma conta num aparelho substituto e conferir IDs, quantidades e centavos. Medir o tempo total (meta de RTO 4 h) e a idade do backup usado (meta de RPO 1 h). Apagar a chave privada do ambiente temporário ao fim. Ver [Restauração passo a passo](backup-criptografado.md#restauração-passo-a-passo).
  - [ ] **P0-07-D6 — produção:** repetir D2–D4 para `pdv-backup` com par de chaves próprio de produção, sem reutilizar a chave da homologação. Pronto com 7 dias de backups horários sem falha.
  - [ ] **P0-07-D7 — trocar o agendamento diário do Easypanel (decisão do usuário):** só depois de D5 aprovado e D6 com 7 dias de sucesso, o usuário decide se desativa o agendamento diário. Não apagar backups existentes. Ver [Agendamento diário atual](backup-criptografado.md#agendamento-diário-atual-do-easypanel). Não bloqueia o `[x]` de P0-07-D.
  - Fora desta tarefa, no [backlog após validação](roadmap-app-completo.md#backlog-apos-validacao-do-produto) por decisão do usuário em 01/11/2026: cópia dos arquivos `.dump.age` para destino externo à VPS e alertas de falha/atraso de backup. Os arquivos já saem cifrados e podem ser copiados sem expor dados.
- [ ] **P0-07-E:** adicionar logs estruturados sem dados sensíveis, rastreio de erros de app/API e alertas de indisponibilidade, falha de login, sync e eventos de assinatura; testar o recebimento de alertas.
- [ ] **P0-07-F:** tornar os jobs necessários recuperáveis após reinício e coordenados entre réplicas, com idempotência no banco/provedor; documentar desligamento, retomada e conciliação de execução interrompida.

**Critérios de aceite**

- [ ] **AC-P0-07-1:** uma implantação limpa sobe API e PostgreSQL reais com `/saude` funcional; configuração de produção inválida impede a inicialização em vez de ativar mock.
- [ ] **AC-P0-07-2:** restaurar um backup em ambiente isolado recupera contas, produtos, vendas, caixas e assinaturas dentro das metas registradas; o procedimento inclui reconectar/reconciliar aparelhos. Comprovado pela etapa P0-07-D5; o CI 48330388165 (CP 574) só valida o mecanismo com dados sintéticos.
- [ ] **AC-P0-07-3:** executar duas instâncias e reiniciar uma durante um job não duplica cobranças/efeitos; falhas acionam um alerta verificável.
- [ ] **AC-P0-07-4:** atualização e retorno da versão da API são ensaiados com o schema correspondente, sem presumir que reverter código desfaz migração de banco.

**Verificação:** deploy em homologação, migração PostgreSQL real, restauração cronometrada, ensaio de duas réplicas e injeção de indisponibilidade. Backups do servidor não recuperam operações que nunca saíram do aparelho; a interface deve indicar pendências.

### P0-08 — Artefato de produção e homologação final

**Diagnóstico inicial:** `eas.json` tem somente perfil de testes. O README documenta assinatura debug no APK local e histórico de falha do scanner com minificação.

**Arquivos de referência:** `apps/mobile/{eas.json,app.json}`, `apps/mobile/src/{dados/instancia.ts,util/ferramentasTeste.ts}`, `apps/mobile/test/flagFerramentasTeste.test.ts`, `README.md` e `docs/produto-catalogo-ean.md`.

**Tarefas**

- [ ] **P0-08-A:** criar perfil de produção com assinatura definitiva, artefato de distribuição, versionamento e API real; exigir configuração explícita para impedir demo por ausência de URL.
- [ ] **P0-08-B:** garantir que ferramentas de teste e adapters simulados não sejam alcançáveis em produção; verificar bundle e comportamento, não apenas ausência de botões.
- [ ] **P0-08-C:** adicionar CI com testes e checagem de tipos de todos os workspaces e integração PostgreSQL para os fluxos críticos; impedir liberação se houver falha.
- [ ] **P0-08-D:** executar a matriz final em aparelhos reais, incluindo um aparelho de menor capacidade, rede instável, permissão de câmera negada, reinício, atualização sobre dados antigos e recuperação de conta.
- [ ] **P0-08-E:** concluir os mínimos de oferta verdadeira, privacidade, suporte e ciclo de conta definidos em P1-10/P1-11; preencher os dados da publicação conforme o comportamento final do app.
- [ ] **P0-08-F:** fazer piloto controlado com lojistas, registrar defeitos por impacto e liberar gradualmente apenas com todos os critérios obrigatórios e evidências anexados.

**Critérios de aceite**

- [ ] **AC-P0-08-1:** o artefato final tem assinatura definitiva, aponta para a API correta e não permite cartões mock, relógio de teste, reset de dados ou aprovações simuladas.
- [ ] **AC-P0-08-2:** o scanner lê código real fora da base demo no APK/AAB final instalado em Android, sem `Failed to initialize BarcodeAnalyzer`; o teste é repetido após mudança de minificação.
- [ ] **AC-P0-08-3:** atualizar a versão anterior conserva vendas, caixas, parcelas pendentes e identidade; os testes automatizados e a checagem de tipos passam no commit do artefato.
- [ ] **AC-P0-08-4:** a matriz final e o piloto não deixam defeitos abertos de perda/duplicação de venda, acesso entre contas, cobrança incorreta ou impossibilidade de login/recuperação; pendências menores têm responsável e impacto documentados.

**Verificação:** CI, inspeção do bundle e execução no artefato exato de distribuição. Registrar versão, commit, aparelho, ambiente e resultados.

## P1 — recursos condicionados à oferta e operação

P1 não significa que todos os itens podem esperar após o lançamento. Oferta verdadeira, privacidade e suporte mínimo são requisitos de P0-08; os demais blocos devem estar prontos antes de comercializar o recurso correspondente.

### P1-09 — Estoque e operação com múltiplos aparelhos

**Depende de:** P0-01, P0-02 e P0-04. O vínculo mínimo venda/caixa e a preservação do fechamento já pertencem ao P0-04.

**Referências:** `apps/mobile/src/dados/{produtos,vendas,caixa}.ts`, `apps/api/src/servicos/sync.ts`, `packages/shared/src/contrato.ts` e testes de caixa/sync.

**Tarefas**

- [ ] **P1-09-A:** modelar movimentos de estoque com origem e idempotência; implementar baixa na venda, reversão por cancelamento e ajustes/entradas com histórico.
- [ ] **P1-09-B:** definir estoque negativo e venda concorrente offline; sincronizar movimentos em vez de sobrescrever saldo absoluto entre aparelhos.
- [ ] **P1-09-C:** implementar operadores, permissões e seleção/escopo de caixa quando esses recursos forem ofertados; testar abertura/fechamento simultâneos.

**Critérios de aceite**

- [ ] **AC-P1-09-1:** estoque de 10 unidades, venda de 2 e cancelamento resultam em 10; reenviar os eventos não altera o saldo.
- [ ] **AC-P1-09-2:** dois aparelhos vendem offline e convergem para o saldo correto, sinalizando eventual saldo negativo conforme a política definida.
- [ ] **AC-P1-09-3:** cada operador/aparelho enxerga e movimenta somente os caixas autorizados; totais consolidados não contaminam a gaveta individual.

**Verificação:** testes de movimentos, concorrência e permissões; dois aparelhos em homologação.

### P1-10 — Planos coerentes e recursos de gestão

**Depende de:** P0-05 e P0-06; P1-09 quando houver oferta de estoque/múltiplos operadores.

**Referências:** `packages/shared/src/planos.ts`, `apps/mobile/src/util/planos.ts`, telas de onboarding/assinatura e `docs/produto-planos-e-cobranca.md`.

**Tarefas**

- [ ] **P1-10-A — obrigatório antes da publicação:** montar matriz recurso × implementado × plano × habilitado e revisar textos, preços e capacidades para que a oferta corresponda à versão entregue.
- [ ] **P1-10-B:** implementar downgrade com escolha de aparelhos, bloqueio de novas inclusões acima do limite e acesso preservado aos dados existentes, exportação e regularização.
- [ ] **P1-10-C — antes de ofertar:** implementar relatórios por período/produto, fiado, multiloja e permissões em entregas separadas, cada uma com contrato, autorização e critérios próprios.

**Critérios de aceite**

- [ ] **AC-P1-10-1 — obrigatório antes da publicação:** nenhum plano anuncia integração, estoque, fiado ou gestão avançada indisponível; testes verificam as capacidades efetivamente habilitadas.
- [ ] **AC-P1-10-2:** downgrade com 600 produtos para limite de 500 não apaga registros e permite consulta/exportação; novas inclusões e aparelhos seguem os limites publicados.
- [ ] **AC-P1-10-3:** relatórios, quando habilitados, conciliam totais com vendas/cancelamentos; fiado e multiloja só ficam disponíveis após aceite das respectivas entregas.

**Verificação:** revisão da oferta no artefato final, testes dos limites e conciliação dos relatórios habilitados.

### P1-11 — Comunicação, privacidade e suporte

**Depende de:** P0-03 e P0-05 para comunicações reais. Os mínimos abaixo entram no aceite de P0-08.

**Referências:** `apps/api/src/servicos/cobranca.ts`, `apps/mobile/app/(tabs)/ajustes/index.tsx`, `apps/mobile/src/diagnostico/` e `docs/produto-planos-e-cobranca.md`.

**Tarefas**

- [ ] **P1-11-A — obrigatório antes da publicação:** publicar textos de privacidade/termos, canal de suporte e informações da cobrança real; disponibilizar acesso dentro do app e revisar obrigações aplicáveis ao canal escolhido.
- [ ] **P1-11-B — obrigatório antes da publicação:** implementar solicitação e tratamento de exclusão da conta, revogação de acesso e regras documentadas de retenção/exclusão; alertar e resolver operações não sincronizadas antes de qualquer descarte.
- [ ] **P1-11-C:** entregar lembretes e avisos de assinatura pelo canal definido, com retentativa, idempotência e estado de entrega; substituir o lembrete que hoje apenas grava log.
- [ ] **P1-11-D — obrigatório antes da publicação:** oferecer exportação acessível e diagnóstico de produção sanitizado para atendimento; definir procedimento de recuperação, incidente e cobrança contestada.

**Critérios de aceite**

- [ ] **AC-P1-11-1 — obrigatório antes da publicação:** usuário encontra suporte, termos, privacidade, exportação e solicitação de exclusão sem ferramentas de desenvolvimento.
- [ ] **AC-P1-11-2 — obrigatório antes da publicação:** solicitação de exclusão é rastreável, aplica a política de retenção e revoga acessos; a UI informa o destino das pendências e o estado da solicitação.
- [ ] **AC-P1-11-3:** lembrete de assinatura chega uma única vez por evento/canal ou fica pendente para retentativa; falha de entrega não impede cobrança/licença conforme regra publicada.
- [ ] **AC-P1-11-4 — obrigatório antes da publicação:** diagnóstico compartilhado não contém token, código de login, número completo de cartão ou CVV e mascara os dados pessoais definidos pela política.

**Verificação:** roteiro de suporte/exclusão/exportação, inspeção de diagnóstico e teste do canal de comunicação em homologação.

## P2 — expansão após estabilização

### P2-12 — Catálogo, desktop e novas capacidades

**Depende de:** P0 homologado; medir o catálogo pode começar antes, mas adicionar outra fonte não bloqueia cadastro manual.

**Referências:** `docs/produto-catalogo-ean.md`, `apps/api/src/fontes/openFoodFacts.ts`, `apps/api/src/servicos/catalogoEan.ts`, `apps/mobile/src/servicos/catalogoEan.ts` e `docs/arquitetura.md`.

**Tarefas**

- [ ] **P2-12-A:** medir reconhecimento e latência em 100 produtos reais, com resultados por categoria/fonte, conforme os critérios já documentados.
- [ ] **P2-12-B:** avaliar Cosmos pelo ganho de cobertura e custo por loja; integrar somente se necessário, mantendo cadastro manual e funcionamento offline.
- [ ] **P2-12-C:** planejar desktop e expansões de gestão após o piloto; criar critérios específicos antes de implementar cada entrega.
- [ ] **P2-12-D:** reavaliar emissão fiscal para o segmento/canal de venda pretendido; manter NFC-e fora deste escopo até haver decisão de produto e validação aplicável.

**Critérios de aceite**

- [ ] **AC-P2-12-1:** relatório identifica acertos, erros e latência; a meta documentada é pelo menos 70% de nomes corretos e p95 de até 1,5 s em 4G; resultado abaixo da meta gera ajuste da promessa de produto ou tarefa de melhoria.
- [ ] **AC-P2-12-2:** catálogo indisponível ou aparelho offline não impedem cadastro/venda manual, e eventual fonte paga respeita o orçamento aprovado para o plano.
- [ ] **AC-P2-12-3:** desktop e fiscal têm escopo e critérios próprios antes de serem anunciados como disponíveis.

**Verificação:** amostra reproduzível de catálogo, testes de indisponibilidade e revisão da oferta publicada.

## Validação e registro das entregas

Comandos existentes, a executar durante a implementação e antes da liberação:

```powershell
rtk proxy npm ci
rtk npm run test
rtk npm run typecheck
```

Os comandos atuais não substituem os testes de integração PostgreSQL, SQLite real, Google Play, restauração e aparelho físico definidos neste plano. Registrar novos comandos reproduzíveis no README e no CI quando forem implementados.

### Matriz mínima de homologação

| Cenário | Critérios relacionados | Evidência exigida |
|---|---|---|
| Queda no pagamento dividido e na conclusão | P0-01, P0-06 | Testes com falhas + roteiro no Android |
| Offline, reenvio, mais de 500 mudanças e venda antiga | P0-02 | Integração + contagens/totais finais |
| Troca de conta, revogação e substituição de aparelho | P0-03 | Testes de isolamento + roteiro de recuperação |
| Totais adulterados, plano e identidades indevidas | P0-04 | Testes de API sem depender da UI |
| Renovação, cancelamento, reembolso e restauração | P0-05 | Eventos de homologação + licença resultante |
| Reinício de job, réplicas e backup | P0-07 | Logs sanitizados + tempos de restauração |
| Atualização e scanner no artefato final | P0-08 | Versão/commit + aparelho + resultado |
| Oferta, suporte, privacidade e exclusão | P1-10, P1-11 | Roteiro executado no artefato final |

### Registro de evidências

Evidências locais, com escopo limitado ao resultado descrito. Homologação Android, integração externa e critérios globais continuam pendentes. Revisões independentes e testes de regressão estão em .specs/.

| Tarefa/critério | Commit ou versão | Teste/comando/roteiro | Ambiente/aparelho | Resultado e evidência |
|---|---|---|---|---|
| P0-01-A | f0bd5a4 | sqliteSchema: 4 testes; typecheck mobile; revisao-t1-t2.md | Node 24, SQLite real | Schema v1, FKs, reabertura, rollback, versão futura |
| Parte P0-01-C | 23ac272 | persistidoDuravel: 6 testes na entrega; revisão T1/T2 | Node, storage fake explícito | Snapshot após escrita, falhas/fila/JSON inválido; não conclui bloco global |
| P0-01-B | 62d1d6d | sqliteArmazenamento: 13 testes; 23 específicos; revisão persistencia-base/validation.md | SQLite real, arquivo reaberto | Migração repetível, igualdade de contagens/totais/filhos, rollback, origem preservada e partição; Android pendente |
| Parte P0-07-C | fbd1a3c | configuracao: 17 testes e typecheck API; reviews/configuracao-api.md | Node | API valida antes de efeitos; produção bloqueada enquanto só existe billing mock |
| Parte P0-01-D/E, serviço | e9453f6 | checkoutSqlite: 17 testes; revisao-servico.md | SQLite real | R/R/saldoR, seis fronteiras de escrita, falha de COMMIT, outbox e conclusão únicas; caixa local preservado, contrato remoto P0-04 pendente |
| Parte P0-01-C/D, integração | e82d1b8 | 252 testes mobile; typecheck todos; checkout-duravel/validation.md | Node/SQLite; hook com adaptadores UI simulados | Fachada aguarda gravações; recuperação antes de liberar app; retry sem duplicar parcela; navegação inspecionada, Android ainda não executado |
| P0-01-C, falhas de armazenamento | sem commit (CP 531) | erroArmazenamento:20, discoCheioTela:1; mobile 88/90 arquivos, 728 PASS, typecheck mobile | Node; SQLite real (node:sqlite) no COMMIT; AsyncStorage e telas simulados | Disco cheio, falha de escrita e leitura inválida classificados, com mensagem pt-BR; COMMIT com disco cheio não grava nada; sucesso pós-commit preservado. Dois arquivos PGlite falham por timeout também na base HEAD; Android não executado |
| P0-01-D, queda e aviso | sem commit (CP 532) | checkoutQuedaProcesso:2, carrinhoDuravel +4, vendaRecuperadaTela:3; lote alvo 42 PASS; typecheck mobile; suíte mobile 737 PASS | Node; SQLite real (node:sqlite) em processo filho encerrado com SIGKILL; tela simulada | Mesmo ID e saldo R$ 15,00 após a queda com parcela; 1 venda e 1 outbox após a queda pós-commit, aviso com o ID original e segundo reinício sem duplicação. Não é expo-sqlite nem Android |
| P0-03-C | 9a122f2 | 12 testes identidade + 7 storage; typecheck mobile; reviews/identidade-instalacao.md PASS local | Backend simulado explicitamente | UUID salvo antes do request e reutilizado; migração legada; corrupção/falhas não geram novo ID silenciosamente; reinstalação documentada, Android/API real pendentes |
| Parte P0-03-D/F, API | a0be2d2 | 125 testes API; 12 sessões repetidos pelo revisor + sensor sem lock; typecheck todos | PostgreSQL17 local; backfill legado em PGlite | Expiração30dias/logout/perfil/revogação, locks e autorização; credencial protegida e integração mobile ainda pendentes |
| Parte P0-03-D, cofre | c1f879c | sessaoSegura:19 casos no estado final; revisao-cofre.md e validation.md | Cofre simulado, plugin/fábrica nativos por inspeção | Migração/journal/rotação, token fora da base comum; Android físico pendente |
| Parte P0-03-D/F, transporte | 5484025 | backendAcesso e assinatura; revisão independente | Fetch simulado | Perfil/aparelhos/logout e 401 condicionado ao token, deadline de corpo e erros sanitizados |
| Parte P0-03-D/E, dados | 41185d8 | acessoMobile/isolamento/assinaturaEscopo/catalogoEscopo; revisão-dados | SQLite real, HTTP/cofre simulados | Reauth preserva identidade/finanças/licença, respostas antigas descartadas e troca bloqueada com pendências |
| Parte P0-03-F, UI | cd9b513 | aparelhosTela:9, fluxoAcesso:4; revisão-ui | React real, hosts nativos simulados | Revogação somente após confirmação, corridas de tela bloqueadas; UI/Android físico pendente |
| Parte P0-03-C/E, duas contas | cdb09b3 | trocaContasApi:2, aparelhosPorConta:14, instalação:12; revisão-vinculo | API Fastify/PGlite em processo, SQLite real, cofre simulado | UUID global e aparelho lógico por conta, retorno A/B e bloqueio de escrita durante handshake |
| Contrato local de acesso | cdb09b3 | verificador novo:351 mobile,125 API,136 shared,typecheck; sensor:3 falhas sem guarda de token | Node, API local/SQLite; sem homologação externa | PASS local em acesso-mobile/validation.md; não conclui P0-03 global |
| P0-03-B, orçamento no banco | 3325a48 | 12 testes PGlite e14 PostgreSQL; revisão-banco PASS | PostgreSQL17 local; reabertura PGlite | Criação concorrente, prazos inclusivos, recuo e primeiro consumo; migração0003 só cria limites_auth |
| P0-03-B, rotas e operação | fe56478 | API149 PGlite/153 PostgreSQL; revisão-rotas PASS | Duas instâncias Fastify em processo; PostgreSQL real local | Emissão3/email e20/IP, falhas5/email sem reset, login50/IP; código anterior e contadores preservados; retenção preparada/testada localmente |
| P0-03-B, orientação cliente | 355b89a | Mobile353,shared136,typecheck; dois casos novos red/green | Fetch simulado explícito | 429 mostra mensagem local, preserva token e permite retentativa; não homologa Android |
| P0-03-B, verificação final | 1fb5255 | API152 PGlite/156 PostgreSQL; verificador27/31 alvos e6/6 mutações detectadas | Triggers reais de falha no banco local; scratch isolado | AC6 inicialmente rejeitado por duas provas ausentes, corrigidas; limites-auth/validation.md PASS. Nenhum e-mail entregue ou proxy externo homologado |
| Parte P0-03-F, prova e servidor | b717dfc,4a7184d,82970f6 | API185 PGlite/193 PostgreSQL, recuperação33/37; revisão final13ACs PASS | PostgreSQL17 local e duas instâncias Fastify | Prova5min/hash, OTP compartilhado, consentimento, rollback5fronteiras, replay e disputaUUID; sem alterações financeiras |
| Parte P0-03-D/E/F, cliente | 235363b,a47cc81,2f62ffb,70886f9 | Mobile433/shared148,typecheck;80 alvos repetidos pelo gestor | React, duas SQLite reais, Fastify/PGlite em processo; cofre/hosts simulados | Geração/preflight durável, perfil antes do cofre, retry após aplicação parcial, escolha e aviso explícitos; origem2500/1000/1500 intacta |
| Recuperação, verificação final | 70886f9 | recuperacao-aparelho/validation.md PASS;5/5 mutações detectadas na fonte2f62ffb | Gates completos locais; sensor em scratch isolado | Gaps de prova corrigidos, nenhuma mutação na árvore real; Android/SMTP/restauração remota permanecem pendentes |
| Triagem de dependências | 04c4922 | npm audit completo13/omit-dev9; árvore e advisories | Somente leitura | Classificação em triagem-dependencias.md; nenhuma remediação ou prova de alcance do APK |
| Parte P0-03-A, base do canal | 1252ad8,bf7b07f,daa8af5 | 74 alvos e revisão independente8ACs; sensor5/5; gate completo259API PGlite/433mobile/148shared | AES256GCM real; SMTP TCP127.0.0.1; TLS+AUTH em filho com CA só de teste | Config explícita, envelope/texto/ID,4xx/5xx/TLS/timeout, segredo cifrado/AAD; sem fila ou integração da emissão e sem entrega externa |
| Parte P0-03-A, fila e ciclo | facef7f,80da210,c7cbee0 | Alvo fila48 comURL/23PGlite, scheduler/config36; revisão nova | PostgreSQL17 local, PGlite, promises/timers controlados | Lease60s/fencing,5tentativas, domínio fixo/rotação/fairness, erroSQL no ACK e payload limpo; canal de fronteira simulado, não SMTP externo |
| Parte P0-03-A, emissão e consumo | b3bed4d | API333PGlite/363comPostgreSQL na etapa;6falhas de emissão/3de consumo com triggers e retry | Bancos locais reais; cifra de teste | OTP/fila/rate/desafio no mesmo commit,204 uniforme, código antigo utilizável após falha, logs sem OTP; nenhum envio externo |
| Parte P0-03-A, integração final | 5651212 | Final92PGlite/117comPG/13UI; suites amplas351API PGlite/384comPG,433mobile,148shared,typecheck;5/5 mutações | Fastify inject + SMTP TCP loopback + PG dedicado; bootstrap/migrador com mocks declarados |9ACs locais PASS; código recebido autentica uma vez, ACK perdido mantém código/ID/prazo,5tabelas financeiras preenchidas intactas. Artefato/Android/sinais de processo/serviço externo não homologados |
| P0-04-A e AC-P0-04-1 | 610afad,933db20 | valores-venda/validation.md5ACsPASS;9/9mutações; broad359API/PGlite ou392comPG,433mobile,148shared,typecheck todos em610afad; quick25porbanco/typeAPI após reforço933db20 | Fastify inject e PGlite/PostgreSQL17 dedicados reais; scratch de sensores | Pagamentos líquidos/troco, fórmula exata, duplicatas, rejeição sem parcial e lote misto/retry, legado/imutabilidade e lojas. Fronteira shared corrigida no lote seguinte P0-04-A2; origem/recursos/caixaId/ajustes pendentes |
| P0-04-A2 cálculo compartilhado | e582c09 | arredondamento-seguro/validation.md3ACsPASS;5/5mutações;361API/PGlite ou394PG,434mobile,150shared,typecheck todos | Oráculo BigInt sóteste, SQLite de arquivo real, API/Fastify e bancos locais reais | Quociente/resto conservam faixa/sinais/zero, valores exatos em venda/filhos/outbox/pull após reabrir. Nenhuma migração/reescrita histórica; Android não executado |
| Parte P0-04-B: sessão na transação | 66a63b6 | sessao-sync/validation.md: 4 ACs PASS e 7/7 mutações; API 363/PGlite ou 411/com PG, mobile 434, shared 150 e typecheck todos | Duas instâncias Fastify, PostgreSQL 17 dedicado, observador de locks em autocommit; PGlite nas provas sem concorrência | Vencimento/revogação/vínculos após esperas, logout nas duas ordens, relógio em licença/metadados e isolamento SQL comprovados. Origem/papéis do push aceitos no lote seguinte; billing/catálogo pendentes |
| Parte P0-04-B: origem e papel do push | 4e71729 | origem-sync/validation.md: 5 ACs PASS e 8/8 mutações; API 369/PGlite ou 418/com PG, mobile 434, shared 150 e typecheck todos | Fastify e bancos locais reais, troca/revogação por rotas existentes, papel alterado durante espera PostgreSQL | Nova origem atual, permissão de dono, ACK anterior, caixa histórico com suprimento efetivo e credenciais preservadas. Operador e código de desenvolvimento são fixtures; sem prova física, Android ou provisionamento de operadores oferecido |

### Condição de liberação

- [ ] Todos os critérios P0 aplicáveis estão atendidos; condicionais de integração ficam explicitamente desabilitados e fora da oferta quando não implementados.
- [ ] Os mínimos obrigatórios de P1-10/P1-11 estão atendidos; recursos adicionais só são ofertados após seu aceite.
- [ ] O commit homologado corresponde ao artefato distribuído e ao contrato da API implantada.
- [ ] Restauração, monitoramento, recuperação de conta e suporte foram exercitados.
- [ ] Não há defeito aberto de perda/duplicação de dados, acesso entre contas, cobrança incorreta ou bloqueio de recuperação.
- [ ] A lista de pendências menores e o procedimento de resposta a incidente estão registrados.

## Referências

- [Arquitetura](arquitetura.md)
- [Planos e cobrança](produto-planos-e-cobranca.md)
- [Catálogo EAN e homologação do scanner](produto-catalogo-ean.md)
- [API](../apps/api/README.md)
- [Execução e APK de testes](../README.md)
- [Integração Google Play Billing](https://developer.android.com/google/play/billing/integrate)
- [Armazenamento protegido no Expo](https://docs.expo.dev/versions/latest/sdk/securestore/)
