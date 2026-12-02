# Plano: conectores Pix genéricos do lojista (R6, 02/12/2026)

Especificações dos provedores: [pesquisa-pagamentos-conectores.md](pesquisa-pagamentos-conectores.md).

**Decisão:** Mercado Pago e InfinitePay ficam exatamente como estão. Um registro de conectores atende apenas os provedores novos (Asaas, PicPay, PagBank). Os ramos antigos continuam, com o mínimo de guarda para não pegar linhas dos novos provedores. Webhook é só gatilho: o motor sempre reconsulta o provedor. Nenhuma credencial volta em resposta. Sem migração de banco (os enums de `provedor` são só TypeScript; conferir com `drizzle-kit generate` que o diff é vazio).

## 1. Interface — `apps/api/src/pagamentos/conectores/tipos.ts`

```ts
export type ProvedorConector = 'asaas' | 'picpay' | 'pagbank';
export type StatusNormalizado = 'pendente'|'paga'|'expirada'|'cancelada'|'estornada'|'contestada'|'falhou'|'desconhecido';
export interface CobrancaNoProvedor {
  idProvedor: string; referenciaExterna: string | null;           // deve ser igual a cobranca.id
  status: StatusNormalizado; statusBruto: string; detalheBruto: string | null;
  valorCentavos: number | null; valorPagoCentavos: number | null;
  pix: { qrCode: string; qrCodeBase64: string | null; ticketUrl: string | null } | null;
  expiraEm: Date | null; contaRecebedoraId: string | null;
}
export interface CtxChamada { fetch: typeof fetch; agora: () => Date; timeoutMs: number; cacheTokens: CacheTokens /* só memória */ }
export interface EntradaCobranca { cobrancaId: string; chaveIdempotencia: string; valorCentavos: number; expiraEm: Date; descricao?: string; urlAviso: string | null }
export type FalhaConector = 'credencial_invalida'|'acesso_negado'|'nao_encontrado'|'limite'|'indisponivel'|'invalido'|'nao_cancelavel'|'idempotencia_conflito'|'resposta_invalida';
export class ErroConector extends Error { constructor(readonly tipo: FalhaConector, readonly status: number|null = null, readonly codigo: string|null = null, readonly repetirEmMs: number|null = null) { super(tipo); } }
export interface AvisoBruto { cabecalhos: Record<string, string|undefined>; corpoBruto: string; corpo: unknown; consulta: Record<string, unknown> }
export interface ConectorPix<C = unknown, R = unknown> {
  readonly provedor: ProvedorConector;
  readonly schemaConexao: z.ZodType<R>;                       // de @pdv/shared
  readonly capacidades: { cancelar: boolean; estornar: boolean; webhook: 'automatico'|'manual'|'nenhum'; expiracaoMaximaMs: number };
  montarCredencial(req: R, atual: C | null): C;              // campos omitidos mantêm os atuais
  validarCredencial(cred: C, ctx: CtxChamada): Promise<{ contaProvedorId: string; ambiente: 'producao'|'sandbox'; rotulo: string|null }>;
  registrarWebhook?(cred: C, url: string, segredo: string, ctx: CtxChamada): Promise<void>;
  criarCobranca(cred: C, e: EntradaCobranca, ctx: CtxChamada): Promise<CobrancaNoProvedor>;
  consultarCobranca(cred: C, ref: { idProvedor: string|null; referenciaExterna: string }, ctx: CtxChamada): Promise<CobrancaNoProvedor|null>;
  cancelarCobranca(cred: C, idProvedor: string, ctx: CtxChamada): Promise<CobrancaNoProvedor>;
  estornarCobranca?(cred: C, idProvedor: string, e: { valorCentavos: number; chaveIdempotencia: string }, ctx: CtxChamada): Promise<{ estornoId: string; status: 'pendente'|'concluido'|'recusado' }>;
  autenticarAviso(a: AvisoBruto, segredo: string|null, cred: C): 'valido'|'invalido'|'nao_verificavel';
  extrairReferencia(a: AvisoBruto): { idProvedor?: string; referenciaExterna?: string } | null;
}
```

Webhook: Asaas compara `asaas-access-token` em tempo constante com segredo aleatório gerado e registrado pelo PDV; PagBank `x-authenticity-token` = sha256(`token-corpoBruto`); PicPay `nao_verificavel` (aceito, com consulta limitada por `consultaMinimaMs`).

## 2. Registro e despacho

- `pagamentos/conectores/registro.ts`: `criarRegistro(cs) → { obter(p), provedores() }`.
- `ConfigPagamentos` (`deps.ts`) ganha `conectoresPix?: readonly ConectorPix[]`; produção monta a lista em `iniciarApi.ts` conforme `PDV_CONECTORES_PIX=asaas,picpay,pagbank` (vazio por padrão); testes injetam o simulado.
- Motor genérico `servicos/cobrancasConector.ts`, copiando os padrões do MP: arrendamento de criação + `chaveIdempotencia = pdv-<prov>-<pagamentoId>`; em `erro_provedor`, consultar por `referenciaExterna` antes de recriar; `aplicarResultado` com a mesma guarda otimista "estado + alerta"; `decidirTransicaoConector` reaproveita as regras `FINAIS`/`ENCERRADAS` e confere referência, `idProvedor`, valor e `contaRecebedoraId == conexao.contaProvedorId`; reaproveita `proximaConsulta` de `cobrancasPix.ts`. Exporta `conectar`, `desconectar`, `estado`, `criar`, `acompanhar`, `cancelar`, `estornar`, `receberAviso`, `conciliarCobrancasConector`, `validarPagamentoConector`.
- Credenciais em `servicos/conexoesConector.ts`: JSON único em `tokenEnvelope`, segredo do webhook em `segredoWebhookEnvelope`, `modo:'token'` (o job de renovação OAuth do MP ignora). Limite de 2048 do cifrador: campos com no máximo 400 caracteres.
- Rotas de cobrança (`/pagamentos/cobrancas` POST, GET/:id, cancelar): consultar `registro.obter(provedor)` primeiro; MP/InfinitePay seguem sem mudança.
- Sync (`sync.ts`, antes da linha ~215): provedor com conector + meio pix + confirmação não manual → `validarPagamentoConector`.
- Conciliação: job próprio filtrado por `registro.provedores()`. Correção obrigatória no legado: em `cobrancasPix.ts:~588` filtrar `inArray(cp.provedor, ['mercadopago','infinitepay'])`; `listarCobrancasPix` (~489) usa o serializador do conector quando houver.

## 3. Contratos compartilhados

- Novo `packages/shared/src/conectoresPix.ts`: `PROVEDORES_CONECTOR_PIX`; `ConectarAsaasReqSchema {apiKey}` (ambiente pelo prefixo `$aact_prod_`/`$aact_hmlg_`); `ConectarPicPayReqSchema {clientId, clientSecret?, ambiente}`; `ConectarPagBankReqSchema {token, ambiente}`; `SCHEMAS_CONEXAO_PIX`; `ConexaoProvedorPixSchema {provedor, conectada, ambiente, contaRotulo (mascarado), webhook:{modo, path, configurado}, credencialRecusadaDesde, capacidades:{cancelar, estornar}, conectadaEm, atualizadaEm}`; `ConexoesProvedorPixSchema`. Tudo `.strict()`.
- `contrato.ts`: incluir os três valores em `ProvedorPagamentoSchema`, `CriarCobrancaPixReqSchema.provedor`, `CobrancaPixSchema.provedor`; `terminalPointId` só com provedor ausente ou `mercadopago`; provedor de conector exige `meio === 'pix'`.
- `capacidades.ts` / `rotulos.ts`: motivos de confirmação manual dos novos provedores.
- **Compatibilidade:** apps antigos fazem `SyncPullResSchema.parse`; uma venda com `provedor:'asaas'` quebraria o sync deles. Publicar o app com o enum ampliado antes de ligar `PDV_CONECTORES_PIX` no servidor.

## 4. Rotas genéricas — `rotas/conectoresPix.ts`

- `GET /pagamentos/conexoes` (dono): estado de cada conector registrado.
- `PUT /pagamentos/conexoes/:provedor` (dono): valida corpo com `SCHEMAS_CONEXAO_PIX[provedor]`, `validarCredencial`, `registrarWebhook?`; 201/200.
- `DELETE /pagamentos/conexoes/:provedor`: 204.
- `POST /pagamentos/cobrancas/:id/estornar` (quando `capacidades.estornar`).
- `POST /webhooks/pdv-pix/:provedor/:conexaoPublicaId` (público): provedor/conexão desconhecidos → 404; `invalido` → 401; senão registra evento, reconsulta e devolve 200.
- Corpo bruto: `servidor.ts` já recebe JSON como string; guardar em `request.corpoBruto` para o PagBank.

## 5. Testes

- `test/conectorPixSimulado.ts`: conector em memória (replay idempotente, status e valores programáveis, falhas 429/401/timeout após criação, assinador de webhook).
- `test/conectoresPix.test.ts` (PGlite): criação repetida devolve a mesma cobrança; arrendamento concorrente; resposta perdida recuperada pela referência; webhook "pago" forjado com provedor pendente continua aguardando; assinatura inválida → 401 sem mudança; valor/conta divergente → `divergente`; pagamento tardio/estorno → `alerta`; conciliação só pega linhas de conector e o job do MP as ignora; sync só aceita `paga`; reconexão mantém webhook.
- Por cliente (`test/asaas.test.ts`, `picpay.test.ts`, `pagbank.test.ts`): `fetch` falso com fixtures em `test/fixtures/<provedor>/` e suíte de contrato comum `test/contratoConectorPix.ts`.

## 6. Pacotes de trabalho

| Pacote | Conteúdo | Depende de |
|---|---|---|
| WP0 | Contratos compartilhados | — |
| WP1 | Núcleo da API (tipos, registro, conexões, motor, simulado, testes do motor, enums do schema) | WP0 |
| WP2 | Ligação (rotas, servidor, sync, filtro no legado, iniciarApi, configuração, ajuda de teste) | WP1 |
| WP3a/b/c | Clientes Asaas / PicPay / PagBank + testes (arquivos próprios) | WP1 (tipos congelados) |
| WP4a/b | Mobile: dados e backend; tela de conexão e checkout | WP0 |
| WP5 | Estorno Mercado Pago (`estornarPedido`, `estornarCobrancaPix`, rota, `cancelamento.estorno` como enum) | WP2 |
| WP6 | README, flag e ordem de publicação | todos |
| WP7 | InfinitePay: InfiniteTap por deeplink com retorno automático e verificação no servidor quando possível; estorno registrado como solicitação manual (sem API do provedor) | WP0 |

InfinitePay já está integrado (Checkout com `payment_check`, webhook e conciliação; InfiniteTap com NSU digitado) e não entra no registro de conectores genéricos nesta rodada.

### WP7 — InfiniteTap por deeplink (fonte: https://www.infinitepay.io/checkout-tap)

- Início: `infinitepaydash://infinitetap-app?amount=<centavos, mín. 100>&payment_method=credit|debit&installments=<1–12, crédito>&order_id=<pagamentoId>&result_url=pdv://tap-resultado&app_client_referrer=prisma-pdv&handle=<handle da loja, opcional>`. Pix não é aceito pelo Tap. Requer o app InfinitePay instalado; no primeiro uso o operador faz uma transação de valor baixo.
- Retorno em `result_url` com `order_id`, `nsu` (UUID), `aut`, `card_brand`, `user_id`, `access_id`, `handle`, `merchant_document` e, em erro, `warning`. Não há campo de status: aprovado somente se `order_id` confere com o pagamento pendente, `nsu` e `aut` presentes e sem `warning` (**NÃO VERIFICADO** se essa regra cobre todos os erros).
- Sem API, webhook ou sandbox para verificar o Tap no servidor (`payment_check` é só para links do Checkout). No servidor: NSU em formato UUID, `aut` obrigatório no fluxo automático e recusa de NSU repetido em outra venda da mesma loja. Confirmação no servidor fica pendente de resposta do InfinitePay (parcerias@cloudwalk.io).
- O campo manual de NSU continua como alternativa. Estorno do InfinitePay: sem API; o PDV registra a solicitação e o lojista estorna no app do provedor.
- Arquivos: `apps/mobile/src/telas/pagar/TelaCartao.tsx`, nova rota `apps/mobile/app/tap-resultado.tsx`, utilitário de montagem/leitura do deeplink com testes em `apps/mobile/test`, `apps/api/src/servicos/sync.ts` (validação do Tap) e `apps/api/test/syncPagamentosManuais.test.ts`.
