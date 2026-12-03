# Reconhecimento de produto por código de barras — v0.1

Dono: Produto · Status: **API e app conectados com catálogo próprio + Open Food Facts; fumaça HTTPS de três produtos aprovada em R4; cobertura de campo/4G pendente; fonte adicional somente após medir cobertura** · Decisão de 24/10/2026

## 1. Duas capacidades diferentes

| Capacidade | O que é | Status |
|---|---|---|
| **Ler o código** | A câmera decodifica qualquer EAN-13, EAN-8, UPC-A, UPC-E ou Code 128, de qualquer produto, usando o ML Kit embutido no app (funciona offline) | **Pronta na versão de testes.** Tem que funcionar sempre: é bloqueante para qualquer build |
| **Reconhecer o produto** | A partir do código, sugerir nome, marca, conteúdo e foto para preencher o cadastro | **Conectada:** API própria + Open Food Facts, com timeout e cadastro manual. **Demo:** pequena base simulada. Ver [evidência R4](r4-gestao-catalogo-fiado-lojas.md). |

O reconhecimento só **acelera o cadastro**. Venda e cadastro funcionam sem ele: o código não reconhecido vira um formulário com o código já preenchido.

## 2. Regras de produto

1. **Sugestão, nunca imposição.** Nome, marca e conteúdo vêm preenchidos e editáveis. O lojista confirma antes de salvar.
2. **Preço nunca vem de fora.** Cada loja define o próprio preço. O catálogo não guarda preço de ninguém.
3. **Rápido ou nada.** Se a consulta passar de 2,5 s ou o aparelho estiver offline, o formulário abre com o código preenchido e o campo de nome livre. Ninguém fica esperando no balcão.
4. **Catálogo que aprende.** Quando um lojista cadastra um código que nenhuma fonte conhece, o par código + nome confirmado alimenta o nosso catálogo. O próximo lojista já recebe a sugestão. Só o nome é compartilhado: preço, estoque e dados da loja ficam fora.
5. **Disponível em todos os planos.** É o que faz o cadastro bipando funcionar de verdade e reduz o abandono no primeiro dia. Não é diferencial de plano.

## 3. Fontes (em ordem de consulta)

| Ordem | Fonte | Custo | Cobertura no Brasil | Uso |
|---|---|---|---|---|
| 1 | **Catálogo próprio** (tabela `catalogo_ean` na nossa API) | Zero | Cresce com o uso | Sempre primeiro |
| 2 | **Open Food Facts** | Grátis e aberta (exige `User-Agent` identificado) | Boa em alimentos e bebidas de marca; fraca em limpeza, bazar e marcas regionais | Segunda consulta |
| 2b | **Open Beauty Facts** (`world.openbeautyfacts.org`) | Grátis, sem chave, mesma API e mesmo banco/licença (ODbL) do OFF | Higiene e cosméticos; dados esparsos (muitos registros sem nome) | Terceira consulta (17/11/2026) |
| 2c | **Open Products Facts** (`world.openproductsfacts.org`) | Idem | Limpeza, bazar e outros não alimentícios; esparsa | Quarta consulta (17/11/2026) |
| 2d | **UPCitemdb** (`api.upcitemdb.com/prod/trial/lookup`) | Grátis sem chave (cerca de 100/dia por IP; rajada curta dá 429). Plano pago opcional por `PDV_UPCITEMDB_KEY` | Mundial; boa em marcas internacionais (barbear, higiene, eletrônicos); fraca em EAN 789 regional | Última consulta (02/12/2026). Grava nome, marca, conteúdo e categoria, sem imagem. Disjuntor: cota diária esgotada até a meia-noite UTC; rajada, 60 s |

Cascata gratuita (17/11/2026): timeout total de 2 s e 1,2 s por fonte; para na primeira resposta com nome; falha de uma fonte não impede as seguintes. O 404 "found with a different product type: X" do banco compartilhado faz o servidor pular direto para a base certa. EAN que nenhuma fonte conhece fica 10 min em cache negativo (em memória, por instância; falha/timeout não entra). As novas fontes gravam só nome, marca e conteúdo (sem imagem). A resposta traz `atribuicao` (texto, `ODbL-1.0`, link da página do produto) para fontes ODbL; `null` no catálogo próprio.
| 3 | **Cosmos (Bluesoft)** | **Só plano pago.** Pelos Termos de Uso, o acesso gratuito à API foi desativado em 01/10/2026 e o período de teste não inclui consultas. Cada requisição (e cada página) conta na franquia diária do plano. Preços e franquias: `cosmos.bluesoft.com.br/api-pricings` (conferir no navegador) | A mais completa do varejo brasileiro | Avaliar somente se a cobertura medida de 1 e 2 justificar; não contratado |
| — | GS1 Brasil | Contrato | Oficial | Avaliar depois, se a qualidade de 2 e 3 não bastar |

O resultado de qualquer fonte externa é gravado no catálogo próprio. Assim cada código é pago no máximo uma vez.

**Tipo do produto (02/12/2026).** Cada sugestão traz `categoria`, um rótulo em português de uma lista fechada (ex.: "Aparelho de barbear", "Detergente", "Refrigerante"). O rótulo é deduzido pela função `classificarProduto` (`packages/shared/src/categoriaProduto.ts`) a partir do nome e da categoria da fonte (taxonomia do UPCitemdb ou `categories_tags` das Open Facts). Serve como dica ao operador, não como classificação fiscal.

**Fonte oficial do governo avaliada (02/12/2026, não implementada).** O Cadastro Centralizado de GTIN da SEFAZ (webservice `ccgConsGTIN` da SVRS, NT 2022.001) devolve descrição, NCM e CEST. Ele exige certificado ICP-Brasil em TLS mútuo de um CNPJ/CPF emitente de NF-e/NFC-e (do contrário, retorna cStat 9493). Só aceita prefixos 789/790 (estrangeiro: 9492), e a marca pode não autorizar a publicação (9496). Fica como conector opcional por loja, quando houver certificado. A tabela oficial de NCM (Siscomex, JSON público de cerca de 3 MB) pode traduzir NCM em descrição (ex.: 8212.10.20, "Navalhas e aparelhos, de barbear").

## 4. Arquitetura (App e Desktop iguais)

- **`GET /catalogo/ean/:ean`** na API: valida o dígito verificador, consulta as fontes na ordem acima e devolve `{ ean, nome, marca, conteudo, imagemUrl, fonte, confianca }` ou 404. Timeout total de 2 s no servidor.
- **`POST /catalogo/ean/:ean/confirmacao`**: chamado quando o lojista salva o produto. Registra o nome confirmado. Um nome só vira sugestão padrão depois de confirmado por **2 lojas diferentes**, para evitar erro ou abuso.
- **Cliente**: `catalogoEan.ts` passa a chamar a API, mantendo a mesma interface de hoje. Cache local dos últimos 500 códigos consultados.
- **Limites**: rate limit por loja (ex.: 300 consultas/hora). Chave do Cosmos só no servidor, nunca no app.
- **Contrato** em `packages/shared/contrato.ts` (`ProdutoCatalogoSchema`), como todo o resto.

## 5. Critérios de pronto (pré-produção)

- Em uma amostra de **100 produtos reais** de mercadinho (alimentos, bebidas, limpeza, higiene, bazar): ≥ 70% reconhecidos com nome correto. Medir por fonte.
- p95 da consulta ≤ 1,5 s em 4G.
- Offline e fonte fora do ar não bloqueiam o cadastro (teste automatizado).
- Custo do Cosmos por loja ativa dentro do orçamento do plano Essencial (ver risco 3 em `produto-planos-e-cobranca.md`).

## 6. Garantia do leitor (vale para toda build)

Toda build Android, de teste ou de produção, só é liberada se passar no **teste de fumaça do leitor** num aparelho real:

1. Abrir "Cadastrar bipando" e bipar um produto qualquer fora da base de demonstração. Tem que bipar e abrir o cadastro com o código preenchido.
2. No log (`adb logcat`), não pode aparecer `Failed to initialize BarcodeAnalyzer` nem erros de ML Kit.

Origem da regra: o APK 0.1.0 saiu com a minificação (R8) ligada, que quebrou a inicialização do ML Kit. A câmera abria, mas nada era lido. Desde a 0.1.1, o APK de testes sai sem minificação e já tem regras de proteção (keep) do ML Kit para quando a minificação for religada em produção. Religar exige repetir este teste.
