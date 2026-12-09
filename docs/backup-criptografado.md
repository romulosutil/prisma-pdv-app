# Backup criptografado do PDV (P0-07-D)

Runbook do serviço `pdv-backup`. Estado em 09/12/2026: construído e aprovado no CI 48330388165 com PostgreSQL 17 e dados sintéticos (imagem, backup cifrado, recusas, restauração e `verificar` PASS). Nada foi implantado no Easypanel e nenhuma chave do dono foi gerada. Ver [CP 573](checkpoints-roadmap.md#cp-573-p0-07-d-backup-criptografado) e [CP 574](checkpoints-roadmap.md#cp-574-p0-07-d-ci-backup-restauracao).

## Etapas no roadmap

As etapas com caixa de seleção ficam no item P0-07-D do [plano](plano-implementacao-producao.md#p0-07--implantação-backups-e-operação). Este runbook traz o procedimento de cada uma.

| Etapa | Estado | Procedimento |
|---|---|---|
| D1 — construir e validar em CI | Concluída (CP 574) | Passo "Encrypted backup and timed restore" do CI |
| D2 — chaves da homologação (dono) | Pendente, depende do usuário | [Gerar o par de chaves](#gerar-o-par-de-chaves-dono-fora-do-servidor) |
| D3 — implantar `pdv-backup-homologacao` | Pendente | [Implantação no Easypanel](#implantação-no-easypanel) |
| D4 — observar 24 h | Pendente | [Verificação diária manual](#verificação-diária-manual) |
| D5 — restauração cronometrada com aparelho substituto | Pendente | [Restauração passo a passo](#restauração-passo-a-passo) |
| D6 — produção com chave própria, 7 dias sem falha | Pendente | Repetir D2–D4 para `pdv-backup` |
| D7 — decisão sobre o agendamento diário do Easypanel | Decisão do usuário, após D5 e D6 | [Agendamento diário atual](#agendamento-diário-atual-do-easypanel) |

Fora da P0-07-D (backlog decidido pelo usuário em 01/11/2026): cópia externa à VPS e alertas de falha/atraso.

## Objetivo e metas

- **RPO (perda máxima): 1 hora** dos dados já sincronizados com o servidor. O serviço gera um backup por hora.
- **RTO (recuperação): 4 horas**, do início da restauração até a API isolada responder `/saude` 200 sobre a cópia.
- Ambas as metas são propostas e precisam ser confirmadas em exercício cronometrado com dados reais da homologação. Até lá, não são garantia.
- Backup do servidor não recupera vendas que nunca saíram do aparelho. Essas continuam na fila local do app e são reenviadas pela sincronização depois da recuperação.

## Arquitetura

- Serviço `pdv-backup`, imagem própria a partir de `scripts/pdv-backup/Dockerfile`: Node 24.23.0 (mesma versão da API), `postgresql-client-17` do repositório PGDG e `age`.
- A cada `PDV_BACKUP_INTERVALO_MIN` minutos (padrão 60, alinhado ao relógio) e uma vez na partida, executa `pg_dump --format=custom --no-owner --no-privileges` e cifra o fluxo com `age` direto para o arquivo, sem gravar o dump em claro.
- A cifra usa só chaves **públicas** (`PDV_BACKUP_AGE_RECIPIENT`, uma ou mais, separadas por vírgula). A chave privada nunca vai ao servidor de backup. Chave privada colada na variável é recusada.
- Arquivos em `/backups`:
  - `pdv-<banco>-<AAAAMMDDTHHMMSSZ>.dump.age` (horário em UTC no nome);
  - `pdv-<banco>-<carimbo>.dump.age.json`: manifesto com `sha256`, `bytes`, duração, versões do servidor e do `pg_dump`, número de destinatários (sem URL, usuário ou senha);
  - `estado.json`: último sucesso e última falha.
- O arquivo é gravado como `.partial`, conferido (cabeçalho `age`), movido e só então aparece no manifesto. Dump com falha, vazio ou acima de `PDV_BACKUP_TIMEOUT_MIN` é descartado e registrado em `estado.json`; os backups anteriores não são tocados.
- **Retenção GFS** em America/Sao_Paulo, aplicada só depois de um backup bem-sucedido: por padrão 48 horários, 14 diários e 8 semanais. Parciais órfãos com mais de 6 horas são removidos.
- `saude` é o `HEALTHCHECK` da imagem: falha se não houver sucesso ou se o último sucesso for mais antigo que `2 x intervalo + 15 min`.
- Subcomandos de `node /app/scripts/pdv-backup/pdv-backup.mjs`:
  - `agendar` (padrão da imagem), `executar` (um backup), `saude`;
  - `restaurar --arquivo <x.dump.age> --identidade <chave-privada>`: recusa destino igual à origem, destino não vazio (tabelas em `public` ou `drizzle`), manifesto ausente (salvo `--sem-manifesto`) e `sha256` divergente; restaura em transação única (falha não deixa nada aplicado) e informa a duração;
  - `verificar --origem-env <VAR> --destino-env <VAR> --saida <pasta>`: compara origem e cópia com `verificar-restauracao-r5.sql` e `comparar-restauracao.mjs`; `PASS` esperado.
- Os logs são JSON de uma linha e passam por saneamento: URL, senha e chave privada não aparecem.

## Gerar o par de chaves (dono, fora do servidor)

1. No computador do dono, com o `age` instalado: `age-keygen -o pdv-backup-homologacao.key`. O comando imprime a chave pública (`age1...`).
2. Guardar `pdv-backup-<ambiente>.key` (a privada, linha `AGE-SECRET-KEY-...`) offline, em **dois lugares** controlados pelo dono. Sem ela, nenhum backup é recuperável; com ela, qualquer backup é legível.
3. Só a pública `age1...` vai ao painel, em `PDV_BACKUP_AGE_RECIPIENT`.
4. Um par por ambiente: `homologacao` e `producao`, nunca compartilhados.
5. Recomendado: um segundo destinatário de contingência (outro par, guardado em outro lugar) na mesma variável, separado por vírgula. Qualquer uma das privadas decifra.
6. Nunca colar a chave privada em chat, repositório, variável do painel ou log. A perda da privada é irrecuperável.

## Implantação no Easypanel

Ordem: primeiro `pdv-backup-homologacao`; só depois `pdv-backup`, quando a homologação tiver 24 h de backups e uma restauração aprovada.

1. Criar o serviço de aplicativo no projeto `aladdin` (nome com prefixo `pdv-`).
2. Fonte: repositório `romulosutil/prisma-pdv-app`, contexto `/` (raiz), builder Dockerfile com o caminho `scripts/pdv-backup/Dockerfile`. Desativar o auto deploy nativo, como nos demais serviços. O filtro de contexto é `scripts/pdv-backup/Dockerfile.dockerignore`.
3. Variáveis (tabela abaixo). `DATABASE_URL` é a URL interna do banco do mesmo ambiente.
4. Volume persistente montado em `/backups`. A imagem roda como usuário `node` (uid 1000): conferir que o volume é gravável por ele. Se o primeiro backup falhar com `EACCES`, ajustar a posse do volume para o uid 1000 e reiniciar.
5. Sem domínio e sem porta pública. O serviço só precisa alcançar o Postgres pela rede interna.
6. Uma réplica apenas. Conferir nos logs `agendador_iniciado` e `backup_concluido`, e o healthcheck `saudável`.

### Variáveis

| Variável | Obrigatória | Padrão | Uso |
| --- | --- | --- | --- |
| `DATABASE_URL` | sim (`agendar`, `executar`) | - | URL interna do banco a copiar. Segredo. |
| `PDV_BACKUP_AGE_RECIPIENT` | sim (`agendar`, `executar`) | - | Uma ou mais chaves públicas `age1...`, separadas por vírgula. |
| `PDV_BACKUP_DIR` | não | `/backups` | Pasta dos arquivos. Montar o volume aqui. |
| `PDV_BACKUP_INTERVALO_MIN` | não | `60` | Intervalo entre backups, 1 a 1440 min. Define o RPO. |
| `PDV_BACKUP_RETER_HORARIOS` | não | `48` | Backups horários mantidos. |
| `PDV_BACKUP_RETER_DIARIOS` | não | `14` | Backups diários mantidos. |
| `PDV_BACKUP_RETER_SEMANAIS` | não | `8` | Backups semanais mantidos. |
| `PDV_BACKUP_TIMEOUT_MIN` | não | `120` | Tempo máximo de um backup, 1 a 1440 min. |
| `PDV_RESTAURACAO_DATABASE_URL` | só em `restaurar`/`verificar` | - | URL do banco novo e vazio de destino. Usar só no exercício de restauração. |

Configuração inválida impede a partida e a mensagem cita só nomes de variáveis, nunca valores.

## Verificação diária manual

Alertas automáticos seguem no backlog (decisão do usuário em 01/11/2026). Até lá, uma vez por dia:

1. Conferir o estado do contêiner `pdv-backup` no painel: `healthy`. O healthcheck falha sozinho se o último sucesso for mais velho que `2 x intervalo + 15 min`.
2. Ler `estado.json` em `/backups` (console do serviço): `ultimoSucesso.fim` com menos de 2 horas e `ultimaFalha` ausente ou anterior ao último sucesso. Conferir `bytes` e `duracaoMs` sem salto anormal e `retencaoErro` vazio.
3. Conferir nos logs `backup_concluido` e ausência de `backup_falhou`. Investigar qualquer falha antes do próximo ciclo; os backups anteriores permanecem.
4. Registrar o resultado conforme [operacao-backup-suporte.md](operacao-backup-suporte.md#verificação-diária-sem-novos-alertas).

## Restauração passo a passo

Uso: incidente ou exercício. Sempre num banco **novo e vazio**; nunca sobre produção, homologação ou volumes preservados. Cronometrar do passo 1 ao passo 7.

1. Anotar o horário de início. Escolher o arquivo `.dump.age` desejado (normalmente o mais recente, conferido pelo manifesto) e confirmar que o manifesto `.json` está ao lado.
2. Criar o Postgres `pdv-postgres-restauracao-<data>` (PostgreSQL 17, volume próprio, credencial própria, sem porta pública) e um banco vazio.
3. No console do serviço `pdv-backup` (ou num serviço temporário com a mesma imagem e o volume `/backups`), definir `PDV_RESTAURACAO_DATABASE_URL` para o banco novo. Manter `DATABASE_URL` da origem, para a recusa de destino igual à origem funcionar e para a verificação.
4. Trazer a chave privada do dono só para esta operação (arquivo temporário, por exemplo `/tmp/id.key`, nunca no volume `/backups`). Executar:
   `node /app/scripts/pdv-backup/pdv-backup.mjs restaurar --arquivo /backups/<arquivo>.dump.age --identidade /tmp/id.key`
   A saída informa `restaurado`, `sha256`, se o manifesto foi conferido e a duração. Em falha nada é aplicado (transação única).
5. Apagar a chave privada do contêiner imediatamente (`rm /tmp/id.key`) e confirmar que ela não ficou em volume, log ou histórico do console.
6. Verificar: `node /app/scripts/pdv-backup/pdv-backup.mjs verificar --origem-env DATABASE_URL --destino-env PDV_RESTAURACAO_DATABASE_URL --saida /tmp/verificacao`. Esperado: `"resultado": "PASS"`. Numa recuperação real, em que a origem está perdida, comparar com os totais conhecidos e registrar a diferença esperada (dados posteriores ao backup).
7. Subir uma API isolada (serviço temporário `pdv-api-restauracao-<data>`, mesma imagem validada, `DATABASE_URL` da cópia, sem domínio de produção, `JOBS` e e-mails conforme o exercício) e medir até `/saude` 200. Parar o cronômetro e registrar o RTO.
8. Reconectar e reconciliar aparelhos conforme [roteiro-recuperacao-aparelho.md](roteiro-recuperacao-aparelho.md): o aparelho reenvia a fila local; conferir vendas, caixa e estoque contra o que havia no aparelho. Dados posteriores ao backup só voltam se ainda estiverem no aparelho.
9. Em exercício, desativar os serviços temporários, manter a evidência e **não** apagar os backups existentes. Em incidente real, a decisão de apontar a API de produção para a cópia é do dono.

## Agendamento diário atual do Easypanel

O agendamento diário já existente continua ativo. Mantê-lo até o `pdv-backup` correspondente ter pelo menos 7 dias de sucesso e uma restauração aprovada (passos acima, com `verificar` PASS e RTO registrado). Só então decidir a desativação, sem apagar os backups existentes. Registrar a troca no checkpoint.

## Limites conhecidos

- A cópia fica no volume da mesma VPS: perder a VPS ou o volume perde os backups. A cópia externa continua exigida e está no backlog, decisão do usuário em 01/11/2026; este serviço não a substitui.
- Não há alertas automáticos de falha de backup ou saúde (também no backlog). A verificação diária é manual.
- RPO e RTO não foram medidos: dependem do ensaio com dados reais.
- Sem a chave privada, os backups são ilegíveis; a guarda das chaves é responsabilidade do dono.
- O dump é lógico (`pg_dump`): restaura um banco inteiro, não pontos no tempo dentro da hora.
