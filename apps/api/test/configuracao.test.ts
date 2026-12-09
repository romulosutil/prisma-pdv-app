import { generateKeyPairSync } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { lerConfiguracaoGooglePlay, lerConfiguracaoRevisorPlay, validarConfiguracao, validarConfiguracaoProducao } from '../src/configuracao';
import { criarBilling } from '../src/billing';

const producao = { NODE_ENV: 'production', DATABASE_URL: 'postgresql://usuario:senha@localhost/banco', PORT: '3333' };

describe('configuração da API', () => {
  it.each([
    [{ NODE_ENV: 'production', PORT: '3333' }, 'DATABASE_URL é obrigatória'],
    [{ ...producao, DATABASE_URL: 'https://usuario:segredo@localhost/banco' }, 'DATABASE_URL deve ser'],
    [{ ...producao, DATABASE_URL: 'invalida-segredo' }, 'DATABASE_URL deve ser'],
    [{ ...producao, BILLING_PROVIDER: 'mock', JOBS: 'off' }, 'Nenhum provedor'],
    [{ ...producao, BILLING_PROVIDER: 'provedor-segredo' }, 'BILLING_PROVIDER não é suportado'],
    [{ ...producao, PORT: '' }, 'PORT deve ser'],
    [{ ...producao, PORT: '0' }, 'PORT deve ser'],
    [{ ...producao, PORT: '65536' }, 'PORT deve ser'],
    [{ ...producao, PORT: '1.5' }, 'PORT deve ser'],
    [{ ...producao, PORT: undefined }, 'PORT deve ser'],
    [{ NODE_ENV: 'prodution' }, 'NODE_ENV deve ser'],
    [{ NODE_ENV: 'test', DATABASE_URL: '' }, 'DATABASE_URL deve ser'],
  ])('rejeita configuração inválida sem revelar valores', (env, mensagem) => {
    try {
      validarConfiguracao(env);
      throw new Error('configuração aceita indevidamente');
    } catch (erro) {
      expect((erro as Error).message).toContain(mensagem);
      expect((erro as Error).message).not.toContain('segredo');
      expect((erro as Error).message).not.toContain(producao.DATABASE_URL);
    }
  });

  it.each(['development', 'test'])('mantém defaults e aceita PostgreSQL em %s', (ambiente) => {
    expect(validarConfiguracao({ NODE_ENV: ambiente })).toEqual({ ambiente, porta: 3333, databaseUrl: undefined, billingProvider: 'disabled', migracoes: 'aplicar' });
    expect(validarConfiguracao({ NODE_ENV: ambiente, PORT: '8080', BILLING_PROVIDER: 'mock', DATABASE_URL: 'postgres://localhost/banco' }))
      .toEqual({ ambiente, porta: 8080, databaseUrl: 'postgres://localhost/banco', billingProvider: 'mock', migracoes: 'aplicar' });
  });

  it('assume development quando NODE_ENV está ausente', () => {
    expect(validarConfiguracao({}).ambiente).toBe('development');
  });

  it('sanitiza nomes desconhecidos também na fábrica de billing', () => {
    expect(() => criarBilling('provedor-segredo')).toThrow('BILLING_PROVIDER não é suportado. Valores aceitos: disabled, mock.');
    try { criarBilling('provedor-segredo'); } catch (erro) { expect((erro as Error).message).not.toContain('segredo'); }
  });

  it('produção sem seleção de gateway não simula verificação, cobrança ou estorno', async () => {
    expect(validarConfiguracao(producao).billingProvider).toBe('disabled');
    expect(validarConfiguracao({ ...producao, BILLING_PROVIDER: 'google_play' }).billingProvider).toBe('google_play');
    const billing = criarBilling();
    await expect(billing.verificarCartao('qualquer-token')).rejects.toMatchObject({ codigo: 'cobranca_desativada' });
    await expect(billing.cobrar({ clienteRef: 'cliente', valorCentavos: 100, descricao: 'Teste', chaveIdempotencia: 'pedido' })).rejects.toMatchObject({ codigo: 'cobranca_desativada' });
    await expect(billing.estornar('transacao')).rejects.toMatchObject({ codigo: 'cobranca_desativada' });
  });

  it('lê e valida PDV_PLAY_REVIEW_EMAIL e PDV_PLAY_REVIEW_CODE sem expor valores', () => {
    expect(lerConfiguracaoRevisorPlay({})).toBeNull();
    expect(lerConfiguracaoRevisorPlay({
      PDV_PLAY_REVIEW_EMAIL: '  Revisor.Play@Exemplo.COM.BR ',
      PDV_PLAY_REVIEW_CODE: ' 049281 ',
    })).toEqual({
      email: 'revisor.play@exemplo.com.br',
      codigo: '049281',
    });

    const invalidos: Array<[NodeJS.ProcessEnv, string, string]> = [
      [{ PDV_PLAY_REVIEW_EMAIL: 'segredo@exemplo.com' }, 'definidas juntas', 'segredo@exemplo.com'],
      [{ PDV_PLAY_REVIEW_CODE: '654321' }, 'definidas juntas', '654321'],
      [{ PDV_PLAY_REVIEW_EMAIL: 'invalido-segredo', PDV_PLAY_REVIEW_CODE: '654321' }, 'e-mail válido', 'invalido-segredo'],
      [{ PDV_PLAY_REVIEW_EMAIL: 'revisor@exemplo.com', PDV_PLAY_REVIEW_CODE: '12345' }, '6 dígitos numéricos', '12345'],
      [{ PDV_PLAY_REVIEW_EMAIL: 'revisor@exemplo.com', PDV_PLAY_REVIEW_CODE: '12ab56' }, '6 dígitos numéricos', '12ab56'],
      [{ PDV_PLAY_REVIEW_EMAIL: 'revisor@exemplo.com', PDV_PLAY_REVIEW_CODE: '1234567' }, '6 dígitos numéricos', '1234567'],
    ];

    for (const [env, trechoEsperado, segredo] of invalidos) {
      let mensagem = '';
      try {
        lerConfiguracaoRevisorPlay(env);
        throw new Error('configuração inválida aceita');
      } catch (erro) {
        mensagem = (erro as Error).message;
      }
      expect(mensagem).toContain(trechoEsperado);
      expect(mensagem).not.toContain(segredo);
    }
  });
});

function chavePrivadaValida(): string {
  const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  return privateKey.export({ type: 'pkcs8', format: 'pem' }).toString();
}
const mensagemDe = (env: NodeJS.ProcessEnv): string => {
  try { validarConfiguracaoProducao(env); } catch (erro) { return (erro as Error).message; }
  throw new Error('configuração aceita indevidamente');
};

describe('validarConfiguracaoProducao', () => {
  const url = 'https://api.exemplo.invalid';
  const chavePagamentos = Buffer.alloc(32, 5).toString('base64');
  const playCompleto = (): NodeJS.ProcessEnv => ({
    ...producao, BILLING_PROVIDER: 'google_play', PDV_API_PUBLIC_URL: url,
    PDV_PLAY_SERVICE_ACCOUNT_EMAIL: 'conta@projeto.iam.gserviceaccount.com',
    PDV_PLAY_PRIVATE_KEY: chavePrivadaValida().replace(/\n/g, '\\n'),
    PDV_PLAY_WEBHOOK_TOKEN: 'token-webhook-longo', PDV_PAGAMENTOS_CHAVE: chavePagamentos,
  });

  it('não faz nada fora de produção', () => {
    for (const NODE_ENV of ['development', 'test', undefined]) expect(() => validarConfiguracaoProducao({ NODE_ENV })).not.toThrow();
    expect(() => validarConfiguracaoProducao({ NODE_ENV: 'test', BILLING_PROVIDER: 'google_play' })).not.toThrow();
  });

  it('aceita disabled e google_play completos', () => {
    expect(() => validarConfiguracaoProducao({ ...producao, BILLING_PROVIDER: 'disabled', PDV_API_PUBLIC_URL: url })).not.toThrow();
    expect(() => validarConfiguracaoProducao(playCompleto())).not.toThrow();
    const json = JSON.stringify({ client_email: 'conta@projeto.iam.gserviceaccount.com', private_key: chavePrivadaValida() });
    const { PDV_PLAY_SERVICE_ACCOUNT_EMAIL, PDV_PLAY_PRIVATE_KEY, ...resto } = playCompleto();
    void PDV_PLAY_SERVICE_ACCOUNT_EMAIL; void PDV_PLAY_PRIVATE_KEY;
    expect(() => validarConfiguracaoProducao({ ...resto, PDV_PLAY_SERVICE_ACCOUNT_JSON: json })).not.toThrow();
  });

  it('exige BILLING_PROVIDER explícita e PDV_API_PUBLIC_URL', () => {
    expect(mensagemDe({ ...producao, PDV_API_PUBLIC_URL: url })).toContain('BILLING_PROVIDER');
    expect(mensagemDe({ ...producao, BILLING_PROVIDER: '  ', PDV_API_PUBLIC_URL: url })).toContain('BILLING_PROVIDER');
    expect(mensagemDe({ ...producao, BILLING_PROVIDER: 'disabled' })).toContain('PDV_API_PUBLIC_URL');
    expect(mensagemDe({ ...producao, BILLING_PROVIDER: 'disabled', PDV_API_PUBLIC_URL: 'http://api.exemplo.invalid' })).toContain('PDV_API_PUBLIC_URL deve usar https');
  });

  it('google_play exige credencial, token do webhook e chave de pagamentos', () => {
    const { PDV_PLAY_SERVICE_ACCOUNT_EMAIL, PDV_PLAY_PRIVATE_KEY, PDV_PLAY_WEBHOOK_TOKEN, PDV_PAGAMENTOS_CHAVE, ...base } = playCompleto();
    void PDV_PLAY_SERVICE_ACCOUNT_EMAIL; void PDV_PLAY_PRIVATE_KEY; void PDV_PLAY_WEBHOOK_TOKEN; void PDV_PAGAMENTOS_CHAVE;
    const completo = playCompleto();
    expect(mensagemDe({ ...completo, PDV_PLAY_SERVICE_ACCOUNT_EMAIL: undefined, PDV_PLAY_PRIVATE_KEY: undefined })).toContain('credencial da conta de serviço');
    expect(mensagemDe({ ...completo, PDV_PLAY_WEBHOOK_TOKEN: undefined })).toContain('PDV_PLAY_WEBHOOK_TOKEN');
    expect(mensagemDe({ ...completo, PDV_PAGAMENTOS_CHAVE: undefined })).toContain('PDV_PAGAMENTOS_CHAVE');
    expect(mensagemDe({ ...base, PDV_PLAY_SERVICE_ACCOUNT_EMAIL: 'conta@projeto.iam.gserviceaccount.com', PDV_PLAY_PRIVATE_KEY: completo.PDV_PLAY_PRIVATE_KEY })).toContain('PDV_PLAY_WEBHOOK_TOKEN');
  });

  it('recusa chave privada inválida e e-mail da conta malformado sem citar valores', () => {
    const msgChave = mensagemDe({ ...playCompleto(), PDV_PLAY_PRIVATE_KEY: 'chave-falsa-segredo' });
    expect(msgChave).toContain('chave privada');
    expect(msgChave).not.toContain('chave-falsa-segredo');
    const msgEmail = mensagemDe({ ...playCompleto(), PDV_PLAY_SERVICE_ACCOUNT_EMAIL: 'sem-arroba-segredo' });
    expect(msgEmail).toContain('e-mail');
    expect(msgEmail).not.toContain('sem-arroba-segredo');
    const json = JSON.stringify({ client_email: 'invalido', private_key: chavePrivadaValida() });
    const { PDV_PLAY_SERVICE_ACCOUNT_EMAIL, PDV_PLAY_PRIVATE_KEY, ...resto } = playCompleto();
    void PDV_PLAY_SERVICE_ACCOUNT_EMAIL; void PDV_PLAY_PRIVATE_KEY;
    expect(mensagemDe({ ...resto, PDV_PLAY_SERVICE_ACCOUNT_JSON: json })).toContain('e-mail');
  });

  it('junta todos os problemas numa só mensagem, só com nomes', () => {
    const segredos = ['segredo-token espaco', 'chave-falsa-segredo'];
    const msg = mensagemDe({
      ...producao, BILLING_PROVIDER: 'google_play', PDV_PLAY_SERVICE_ACCOUNT_EMAIL: 'x@y.zz', PDV_PLAY_PRIVATE_KEY: segredos[1],
    });
    for (const nome of ['PDV_API_PUBLIC_URL', 'chave privada', 'PDV_PLAY_WEBHOOK_TOKEN', 'PDV_PAGAMENTOS_CHAVE']) expect(msg).toContain(nome);
    for (const s of [...segredos, producao.DATABASE_URL, 'senha']) expect(msg).not.toContain(s);
    expect(msg.split('\n').length).toBeGreaterThanOrEqual(5);
  });

  it('erros de formato dos leitores entram na mesma mensagem sem revelar valores', () => {
    const msg = mensagemDe({ ...playCompleto(), PDV_PAGAMENTOS_CHAVE: 'curta-segredo', PDV_PLAY_WEBHOOK_TOKEN: 'com espaco-segredo' });
    expect(msg).toContain('PDV_PLAY_WEBHOOK_TOKEN');
    expect(msg).toContain('PDV_PAGAMENTOS_CHAVE');
    expect(msg).not.toContain('segredo');
  });
});

describe('lerConfiguracaoGooglePlay', () => {
  const email = 'conta@projeto.iam.gserviceaccount.com';
  it('recusa só um dos dois do par EMAIL/PRIVATE_KEY em qualquer ambiente', () => {
    for (const NODE_ENV of ['development', 'test', 'production']) {
      expect(() => lerConfiguracaoGooglePlay({ NODE_ENV, PDV_PLAY_SERVICE_ACCOUNT_EMAIL: email })).toThrow('devem ser definidas juntas');
      expect(() => lerConfiguracaoGooglePlay({ NODE_ENV, PDV_PLAY_PRIVATE_KEY: 'chave-segredo' })).toThrow('PDV_PLAY_SERVICE_ACCOUNT_EMAIL e PDV_PLAY_PRIVATE_KEY');
    }
    try { lerConfiguracaoGooglePlay({ PDV_PLAY_PRIVATE_KEY: 'chave-segredo' }); } catch (erro) { expect((erro as Error).message).not.toContain('chave-segredo'); }
  });

  it('recusa JSON junto com o par', () => {
    const json = JSON.stringify({ client_email: email, private_key: 'x' });
    expect(() => lerConfiguracaoGooglePlay({ PDV_PLAY_SERVICE_ACCOUNT_JSON: json, PDV_PLAY_SERVICE_ACCOUNT_EMAIL: email, PDV_PLAY_PRIVATE_KEY: 'k' })).toThrow('não pode ser definida junto');
    expect(() => lerConfiguracaoGooglePlay({ PDV_PLAY_SERVICE_ACCOUNT_JSON: json, PDV_PLAY_SERVICE_ACCOUNT_EMAIL: email })).toThrow('não pode ser definida junto');
  });

  it('recusa token do webhook com espaços sem citá-lo', () => {
    expect(() => lerConfiguracaoGooglePlay({ PDV_PLAY_WEBHOOK_TOKEN: 'abc def-segredo' })).toThrow('PDV_PLAY_WEBHOOK_TOKEN não pode conter espaços');
    try { lerConfiguracaoGooglePlay({ PDV_PLAY_WEBHOOK_TOKEN: 'abc\tdef-segredo' }); } catch (erro) { expect((erro as Error).message).not.toContain('segredo'); }
  });

  it('mantém aceitos: nenhuma credencial, par completo com chave falsa e JSON', () => {
    expect(lerConfiguracaoGooglePlay({}).credencial).toBeNull();
    expect(lerConfiguracaoGooglePlay({ PDV_PLAY_SERVICE_ACCOUNT_EMAIL: email, PDV_PLAY_PRIVATE_KEY: 'a\\nb' }).credencial).toEqual({ clientEmail: email, privateKey: 'a\nb' });
    expect(lerConfiguracaoGooglePlay({ PDV_PLAY_SERVICE_ACCOUNT_JSON: JSON.stringify({ client_email: email, private_key: 'k' }), PDV_PLAY_WEBHOOK_TOKEN: ' tok ' }))
      .toMatchObject({ credencial: { clientEmail: email, privateKey: 'k' }, webhookToken: 'tok' });
  });
});

describe('PDV_MIGRACOES', () => {
  it('padrão é aplicar e aceita verificar', () => {
    expect(validarConfiguracao({ NODE_ENV: 'test' }).migracoes).toBe('aplicar');
    expect(validarConfiguracao({ NODE_ENV: 'test', PDV_MIGRACOES: ' verificar ' }).migracoes).toBe('verificar');
    expect(validarConfiguracao({ NODE_ENV: 'test', PDV_MIGRACOES: 'aplicar' }).migracoes).toBe('aplicar');
  });

  it.each(['VERIFICAR', 'nao', 'true', 'pular'])('rejeita o valor inválido %s sem citá-lo', (valor) => {
    expect(() => validarConfiguracao({ NODE_ENV: 'test', PDV_MIGRACOES: valor })).toThrow('PDV_MIGRACOES deve ser aplicar ou verificar.');
  });
});
