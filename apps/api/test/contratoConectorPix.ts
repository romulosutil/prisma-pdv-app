import { describe, expect, it } from 'vitest';
import { PROVEDORES_CONECTOR_PIX } from '@pdv/shared';
import {
  ErroConector, criarCacheTokens, type AvisoBruto, type CobrancaNoProvedor, type ConectorPix, type CtxChamada, type EntradaCobranca,
} from '../src/pagamentos/conectores/tipos';

/**
 * Suíte de contrato que toda implementação de `ConectorPix` roda (`contratoConectorPix(...)`). Cada cliente real entrega:
 * - `preparar(cenario)`: um conector novo + um `fetch` falso que responde, com as fixtures do provedor, às chamadas HTTP que o
 *   cenário provoca; nenhuma chamada real é feita;
 * - `reqConexao`: corpo válido do `schemaConexao`;
 * - `segredos`: tudo que é credencial nos testes (nunca pode aparecer em mensagem de erro);
 * - `aviso` (opcional): avisos de exemplo para `autenticarAviso`/`extrairReferencia`.
 * As constantes abaixo fixam o que as fixtures devem refletir (ids, valor, referência).
 */

export const AGORA_CONTRATO = new Date('2026-12-02T12:00:00.000Z');
export const ID_PROVEDOR_CONTRATO = 'id-contrato-0001';
export const CONTA_CONTRATO = 'conta-contrato-0001';
export const ENTRADA_CONTRATO: EntradaCobranca = {
  cobrancaId: '00000000-0000-4000-8000-0000000000c1',
  chaveIdempotencia: 'pdv-contrato-00000000-0000-4000-8000-0000000000c1',
  valorCentavos: 1234,
  expiraEm: new Date('2026-12-02T12:30:00.000Z'),
  descricao: 'Venda de teste',
  urlAviso: 'https://api.exemplo.com.br/webhooks/pdv-pix/teste/aviso',
};

/**
 * Cenários (cada um é independente; as fixtures usam `ID_PROVEDOR_CONTRATO`, a referência `ENTRADA_CONTRATO.cobrancaId`,
 * o valor 1234 e a conta `CONTA_CONTRATO` quando aplicável):
 * - validar_ok: credencial aceita pelo provedor, na conta `CONTA_CONTRATO`;
 * - criar_ok: cobrança criada, pendente, com QR;
 * - consultar_pendente / consultar_paga (valor pago 1234) / consultar_inexistente (provedor responde "não existe");
 * - cancelar_ok: cobrança pendente cancelada; cancelar_paga: provedor recusa porque já foi paga;
 * - estornar_ok: estorno aceito;
 * - credencial_invalida: o provedor responde 401 a qualquer chamada;
 * - limite: 429 (com ou sem Retry-After); indisponivel: erro de rede, timeout e 5xx; json_invalido: corpo 200 ilegível.
 */
export type CenarioContrato =
  | 'validar_ok' | 'criar_ok' | 'consultar_pendente' | 'consultar_paga' | 'consultar_inexistente'
  | 'cancelar_ok' | 'cancelar_paga' | 'estornar_ok' | 'credencial_invalida' | 'limite' | 'indisponivel' | 'json_invalido';

export interface PreparoContrato {
  conector: ConectorPix<any, any>;
  fetch: typeof fetch;
}

export interface FixturesContrato {
  nome: string;
  preparar(cenario: CenarioContrato): PreparoContrato;
  reqConexao: unknown;
  segredos: string[];
  aviso?: {
    /** Autenticação esperada do aviso válido: `nao_verificavel` para provedores sem autenticação. */
    valido: { aviso: AvisoBruto; segredo: string | null; esperado: 'valido' | 'nao_verificavel' };
    /** Aviso com autenticação errada; omitir quando o provedor não autentica avisos. */
    invalido?: { aviso: AvisoBruto; segredo: string | null };
    /** Aviso que o provedor enviaria para a cobrança do contrato, e a referência que `extrairReferencia` deve devolver. */
    referencia: { aviso: AvisoBruto; esperada: { idProvedor?: string; referenciaExterna?: string } };
  };
}

const ctxDe = (fetchFalso: typeof fetch): CtxChamada => ({ fetch: fetchFalso, agora: () => AGORA_CONTRATO, timeoutMs: 2000, cacheTokens: criarCacheTokens() });

async function falha(promessa: Promise<unknown>): Promise<ErroConector> {
  try {
    await promessa;
  } catch (erro) {
    expect(erro, 'toda falha do conector deve ser ErroConector').toBeInstanceOf(ErroConector);
    return erro as ErroConector;
  }
  throw new Error('Esperava uma falha do conector.');
}

function verificarCobranca(c: CobrancaNoProvedor): void {
  expect(c.idProvedor).toBeTruthy();
  expect(c.referenciaExterna).toBe(ENTRADA_CONTRATO.cobrancaId);
  expect(typeof c.statusBruto).toBe('string');
  expect(['pendente', 'paga', 'expirada', 'cancelada', 'estornada', 'contestada', 'falhou', 'desconhecido']).toContain(c.status);
  expect(c.valorCentavos === null || Number.isInteger(c.valorCentavos)).toBe(true);
  expect(c.valorPagoCentavos === null || Number.isInteger(c.valorPagoCentavos)).toBe(true);
}

export function contratoConectorPix(fx: FixturesContrato): void {
  describe(`contrato do conector Pix: ${fx.nome}`, () => {
    const preparar = (c: CenarioContrato) => {
      const { conector, fetch } = fx.preparar(c);
      const cred = conector.montarCredencial(conector.schemaConexao.parse(fx.reqConexao), null);
      return { conector, cred, ctx: ctxDe(fetch) };
    };

    it('declara provedor e capacidades coerentes e valida o corpo da conexão', () => {
      const { conector } = fx.preparar('validar_ok');
      expect(PROVEDORES_CONECTOR_PIX).toContain(conector.provedor);
      expect(conector.capacidades.expiracaoMaximaMs).toBeGreaterThanOrEqual(30 * 60_000);
      expect(['automatico', 'manual', 'nenhum']).toContain(conector.capacidades.webhook);
      if (conector.capacidades.estornar) expect(conector.estornarCobranca).toBeTypeOf('function');
      if (conector.capacidades.webhook === 'automatico' && conector.registrarWebhook === undefined) {
        // Webhook automático sem registro próprio = URL enviada a cada cobrança (`urlAviso`); nada a verificar aqui.
      }
      expect(conector.schemaConexao.safeParse(fx.reqConexao).success).toBe(true);
      expect(conector.schemaConexao.safeParse({ ...(fx.reqConexao as object), campoDesconhecido: 1 }).success).toBe(false);
    });

    it('monta a credencial sem alterar a requisição e mantém campos omitidos', () => {
      const { conector } = fx.preparar('validar_ok');
      const req = conector.schemaConexao.parse(fx.reqConexao);
      const antes = JSON.stringify(req);
      const cred = conector.montarCredencial(req, null);
      expect(JSON.stringify(req)).toBe(antes);
      expect(cred).toBeTruthy();
      expect(JSON.stringify(conector.montarCredencial({} as never, cred))).toBe(JSON.stringify(cred));
    });

    it('valida a credencial e identifica a conta e o ambiente', async () => {
      const { conector, cred, ctx } = preparar('validar_ok');
      const r = await conector.validarCredencial(cred, ctx);
      expect(r.contaProvedorId).toBeTruthy();
      expect(['producao', 'sandbox']).toContain(r.ambiente);
    });

    it('cria a cobrança pendente com QR e a referência do PDV', async () => {
      const { conector, cred, ctx } = preparar('criar_ok');
      const c = await conector.criarCobranca(cred, ENTRADA_CONTRATO, ctx);
      verificarCobranca(c);
      expect(c.status).toBe('pendente');
      expect(c.pix?.qrCode).toBeTruthy();
      expect(c.valorCentavos === null || c.valorCentavos === ENTRADA_CONTRATO.valorCentavos).toBe(true);
    });

    it('consulta pendente e paga com valor e conta recebedora', async () => {
      const ref = { idProvedor: ID_PROVEDOR_CONTRATO, referenciaExterna: ENTRADA_CONTRATO.cobrancaId };
      const pendente = preparar('consultar_pendente');
      const p = await pendente.conector.consultarCobranca(pendente.cred, ref, pendente.ctx);
      expect(p).not.toBeNull();
      verificarCobranca(p!);
      expect(p!.status).toBe('pendente');
      const paga = preparar('consultar_paga');
      const c = await paga.conector.consultarCobranca(paga.cred, ref, paga.ctx);
      verificarCobranca(c!);
      expect(c!.status).toBe('paga');
      expect(c!.valorPagoCentavos).toBe(ENTRADA_CONTRATO.valorCentavos);
      expect(c!.contaRecebedoraId, 'preencher com a conta dona da credencial quando a API não a devolve').toBeTruthy();
    });

    it('consulta por referência quando o id do provedor é desconhecido; inexistente devolve null', async () => {
      const { conector, cred, ctx } = preparar('consultar_inexistente');
      expect(await conector.consultarCobranca(cred, { idProvedor: null, referenciaExterna: ENTRADA_CONTRATO.cobrancaId }, ctx)).toBeNull();
    });

    it('cancela a cobrança pendente; recusa cancelar a já paga', async () => {
      const { conector } = fx.preparar('cancelar_ok');
      if (!conector.capacidades.cancelar) return;
      const ok = preparar('cancelar_ok');
      const c = await ok.conector.cancelarCobranca(ok.cred, ID_PROVEDOR_CONTRATO, ok.ctx);
      verificarCobranca(c);
      expect(['cancelada', 'expirada']).toContain(c.status);
      const paga = preparar('cancelar_paga');
      expect((await falha(paga.conector.cancelarCobranca(paga.cred, ID_PROVEDOR_CONTRATO, paga.ctx))).tipo).toBe('nao_cancelavel');
    });

    it('estorna quando declara a capacidade', async () => {
      const { conector } = fx.preparar('estornar_ok');
      if (!conector.capacidades.estornar) return;
      const { cred, ctx } = preparar('estornar_ok');
      const r = await conector.estornarCobranca!(cred, ID_PROVEDOR_CONTRATO, { valorCentavos: 500, chaveIdempotencia: 'pdv-estorno-contrato-500' }, ctx);
      expect(r.estornoId).toBeTruthy();
      expect(['pendente', 'concluido', 'recusado']).toContain(r.status);
    });

    it('traduz 401, 429, indisponibilidade e resposta ilegível em ErroConector sem vazar credencial', async () => {
      const ref = { idProvedor: ID_PROVEDOR_CONTRATO, referenciaExterna: ENTRADA_CONTRATO.cobrancaId };
      const erros: ErroConector[] = [];
      const inv = preparar('credencial_invalida');
      const e401 = [
        await falha(inv.conector.validarCredencial(inv.cred, inv.ctx)),
        await falha(inv.conector.criarCobranca(inv.cred, ENTRADA_CONTRATO, inv.ctx)),
        await falha(inv.conector.consultarCobranca(inv.cred, ref, inv.ctx)),
      ];
      for (const e of e401) expect(e.tipo).toBe('credencial_invalida');
      erros.push(...e401);
      const lim = preparar('limite');
      const e429 = await falha(lim.conector.consultarCobranca(lim.cred, ref, lim.ctx));
      expect(e429.tipo).toBe('limite');
      expect(e429.repetirEmMs === null || e429.repetirEmMs > 0).toBe(true);
      erros.push(e429);
      const ind = preparar('indisponivel');
      const eInd = await falha(ind.conector.consultarCobranca(ind.cred, ref, ind.ctx));
      expect(eInd.tipo).toBe('indisponivel');
      erros.push(eInd);
      const jso = preparar('json_invalido');
      const eJson = await falha(jso.conector.consultarCobranca(jso.cred, ref, jso.ctx));
      expect(eJson.tipo).toBe('resposta_invalida');
      erros.push(eJson);
      for (const e of erros) {
        const texto = `${e.message} ${e.stack ?? ''} ${JSON.stringify(e)} ${String(e.codigo)}`;
        for (const segredo of fx.segredos) expect(texto).not.toContain(segredo);
      }
    });

    it('autentica avisos e extrai a referência', () => {
      if (!fx.aviso) return;
      const { conector, cred } = preparar('validar_ok');
      const { valido, invalido, referencia } = fx.aviso;
      expect(conector.autenticarAviso(valido.aviso, valido.segredo, cred)).toBe(valido.esperado);
      if (invalido) expect(conector.autenticarAviso(invalido.aviso, invalido.segredo, cred)).toBe('invalido');
      expect(conector.extrairReferencia(referencia.aviso)).toMatchObject(referencia.esperada);
      expect(conector.extrairReferencia({ cabecalhos: {}, corpoBruto: '', corpo: null, consulta: {} })).toBeNull();
    });
  });
}
