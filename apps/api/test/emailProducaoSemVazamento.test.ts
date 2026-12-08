import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Conexao } from '../src/db/conexao';
import { entregasCodigo } from '../src/db/schema';
import { criarApp } from '../src/servidor';
import { abrirBanco, criarAmbiente, criarConta, type Ambiente } from './ajuda';
import { emissaoTeste } from './emailFixture';

let banco: Conexao, amb: Ambiente;
beforeAll(async () => { banco = await abrirBanco(); });
beforeEach(async () => { amb = await criarAmbiente(banco); });
afterEach(async () => { vi.unstubAllEnvs(); await amb.fechar(); });
afterAll(async () => { await banco.fechar(); });

describe('produção com e-mail: sem vazamento de código ou existência de conta', () => {
  it('204 vazio para conta existente e inexistente, sem código no corpo nem nos logs, e /dev inexistente', async () => {
    const conta = await criarConta(amb);
    vi.stubEnv('NODE_ENV', 'production');
    const linhas: string[] = [];
    const app = await criarApp({
      db: amb.db, relogio: amb.relogio, billing: amb.billing, fontesEan: [], emissaoCodigo: emissaoTeste,
      logger: { level: 'trace', stream: { write: (l: string) => { linhas.push(l); } } },
    });
    try {
      const respostas = [];
      for (const email of [conta.email, 'ausente@example.com']) {
        respostas.push(await app.inject({ method: 'POST', url: '/auth/codigo', payload: { email }, headers: { authorization: 'Bearer token-secreto-xyz' } }));
      }
      for (const r of respostas) { expect([r.statusCode, r.body]).toEqual([204, '']); expect(r.body).not.toContain('codigo'); }
      expect(respostas[0]!.headers['content-length'] ?? '0').toBe(respostas[1]!.headers['content-length'] ?? '0');

      const [entrega] = await amb.db.select().from(entregasCodigo);
      if (!entrega || emissaoTeste.modo !== 'email') throw new Error('Sem entrega.');
      const mensagem = emissaoTeste.chaves.cifradores.get('teste')!.decifrar(entrega.envelope, { id: entrega.id, codigoId: entrega.codigoId });
      expect(mensagem.codigo).toMatch(/^\d{6}$/);

      // O serializador de req/res do Fastify já omite cabeçalhos e corpo; o redact é a segunda barreira. Ausente ou redigido, o segredo não aparece.
      app.log.info({ req: { headers: { authorization: 'Bearer outro-segredo', cookie: 'sid=abc' }, body: { codigo: mensagem.codigo, email: conta.email, senha: 's3nha' } }, res: { headers: { 'set-cookie': 'sid=xyz' } } }, 'sonda');
      const todas = linhas.join('\n');
      expect(linhas.length).toBeGreaterThan(0);
      expect(todas).toContain('sonda');
      // Limites de dígito: o código não pode casar por acaso dentro de timestamps ou pids do log.
      expect(todas).not.toMatch(new RegExp(`(?<!\\d)${mensagem.codigo}(?!\\d)`));
      for (const proibido of [conta.email, 'ausente@example.com', 'token-secreto-xyz', 'outro-segredo', 'sid=abc', 'sid=xyz', 's3nha']) expect(todas).not.toContain(proibido);

      expect((await app.inject({ method: 'POST', url: '/dev/relogio/avancar', payload: {} })).statusCode).toBe(404);
      expect((await app.inject({ method: 'GET', url: '/dev/relogio/avancar' })).statusCode).toBe(404);
    } finally { await app.close(); }
  });
});
