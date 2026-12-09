import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, readdir, rm, stat, utimes, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  agendar, avaliarSaude, conferirManifesto, ErroPdv, executarBackup, lerConfiguracao, mesmoBanco, prepararConexao,
  proximoAlinhado, restaurarBackup, sanear, validarRecipients,
} from '../pdv-backup/pdv-backup.mjs';
import { chaveDia, chaveHora, chaveSemana, nomeBackup, parciaisOrfaos, selecionarRetencao } from '../pdv-backup/retencao.mjs';

const RECIPIENT = `age1${'q'.repeat(58)}`;
const URL_ORIGEM = 'postgres://usuario_x:segredo123@db.interno:5432/pdv_prod';
const URL_DESTINO = 'postgres://postgres:senhadestino9@127.0.0.1:5432/pdv_restaurado';
const nome = (iso, banco = 'pdv_prod') => nomeBackup(banco, new Date(iso));

// ------------------------------------------------------------------ retenção

test('retenção horária: mantém o mais recente de cada uma das N horas mais recentes', () => {
  const nomes = ['10:00', '10:30', '11:00', '11:30', '12:00', '12:30'].map(h => nome(`2026-12-09T${h}:00Z`));
  const { manter, apagar } = selecionarRetencao({ nomes, banco: 'pdv_prod', politica: { horarios: 2, diarios: 0, semanais: 0 } });
  assert.deepEqual(manter.sort(), [nome('2026-12-09T11:30:00Z'), nome('2026-12-09T12:30:00Z')]);
  assert.equal(apagar.length, 4);
});

test('retenção diária e semanal usam o fuso de São Paulo, inclusive na virada de dia e de semana', () => {
  // 02:59Z = 23:59 de 08/12 em São Paulo; 03:00Z = 00:00 de 09/12.
  const a = nome('2026-12-09T02:59:00Z'), b = nome('2026-12-09T03:00:00Z'), c = nome('2026-12-09T03:30:00Z');
  const dia = selecionarRetencao({ nomes: [a, b, c], banco: 'pdv_prod', politica: { horarios: 0, diarios: 2, semanais: 0 } });
  assert.deepEqual(dia.manter.sort(), [a, c].sort());
  assert.deepEqual(dia.apagar, [b]);
  assert.equal(chaveDia(new Date('2026-12-09T02:59:00Z')), '2026-12-08');
  assert.equal(chaveHora(new Date('2026-12-09T02:59:00Z')), '2026-12-08T23');
  // 06/12 (domingo) ainda é a semana ISO 49; 07/12 00:00 em SP (segunda) abre a 50.
  const dom = nome('2026-12-07T02:00:00Z'), seg = nome('2026-12-07T03:00:00Z');
  assert.equal(chaveSemana(new Date('2026-12-07T02:00:00Z')), '2026-W49');
  assert.equal(chaveSemana(new Date('2026-12-07T03:00:00Z')), '2026-W50');
  assert.equal(selecionarRetencao({ nomes: [dom, seg], banco: 'pdv_prod', politica: { horarios: 0, diarios: 0, semanais: 2 } }).apagar.length, 0);
  assert.deepEqual(selecionarRetencao({ nomes: [dom, seg], banco: 'pdv_prod', politica: { horarios: 0, diarios: 0, semanais: 1 } }).apagar, [dom]);
});

test('retenção mantém sempre o mais recente, mesmo com política zerada, e ignora arquivos estranhos', () => {
  const novo = nome('2026-12-09T12:00:00Z'), velho = nome('2026-12-08T12:00:00Z');
  const estranhos = [
    'notas.txt', 'estado.json', `${novo}.json`, `${novo}.partial`, nome('2026-12-01T00:00:00Z', 'outro_banco'),
    'pdv-pdv_prod-20261340T120000Z.dump.age', 'pdv-pdv_prod-20261209T120000Z.dump.age.bak', 'xpdv-pdv_prod-20261209T120000Z.dump.age',
  ];
  const r = selecionarRetencao({ nomes: [velho, novo, ...estranhos], banco: 'pdv_prod', politica: { horarios: 0, diarios: 0, semanais: 0 } });
  assert.deepEqual(r.manter, [novo]);
  assert.deepEqual(r.apagar, [velho]);
  assert.deepEqual(selecionarRetencao({ nomes: estranhos, banco: 'pdv_prod', politica: { horarios: 5, diarios: 5, semanais: 5 } }), { manter: [], apagar: [] });
});

test('retenção com a política padrão (48/14/8) conserva o recente e poda o excesso', () => {
  const base = Date.parse('2026-12-09T12:00:00Z');
  const nomes = Array.from({ length: 24 * 40 }, (_, i) => nomeBackup('pdv_prod', new Date(base - i * 3600_000)));
  const { manter, apagar } = selecionarRetencao({ nomes, banco: 'pdv_prod', politica: { horarios: 48, diarios: 14, semanais: 8 } });
  assert.ok(manter.includes(nomes[0]) && manter.includes(nomes[47]));
  assert.ok(!manter.includes(nomes[48 + 24 * 20]));
  assert.ok(manter.length >= 48 && manter.length <= 48 + 14 + 8, `mantidos: ${manter.length}`);
  assert.equal(manter.length + apagar.length, nomes.length);
  assert.throws(() => selecionarRetencao({ nomes, banco: 'pdv_prod', politica: { horarios: -1, diarios: 1, semanais: 1 } }), /Política/);
});

test('.partial órfão só vale com mais de 6 h e do mesmo banco', () => {
  const agora = new Date('2026-12-09T12:00:00Z');
  const velho = `${nome('2026-12-09T01:00:00Z')}.partial`, recente = `${nome('2026-12-09T11:00:00Z')}.partial`;
  const outro = `${nome('2026-12-09T01:00:00Z', 'outro')}.partial`;
  const arquivos = [velho, recente, outro, 'x.partial'].map((n, i) => ({ nome: n, mtimeMs: agora.getTime() - [7, 1, 9, 9][i] * 3600_000 }));
  assert.deepEqual(parciaisOrfaos({ arquivos, banco: 'pdv_prod', agora }), [velho]);
});

// ------------------------------------------------------------------ configuração e chaves

test('chaves age: aceita públicas, rejeita privada, lixo e lista vazia sem ecoar o valor', () => {
  assert.deepEqual(validarRecipients(`${RECIPIENT}, ${RECIPIENT}`).recipients, [RECIPIENT]);
  assert.equal(validarRecipients(`${RECIPIENT},age1curta`).recipients.length, 0);
  const privada = validarRecipients('AGE-SECRET-KEY-1QQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQ');
  assert.match(privada.erro, /chave privada/);
  assert.ok(!privada.erro.includes('QQQQ'));
  assert.ok(validarRecipients('  ').erro);
});

test('configuração: valida por subcomando, aplica padrões e cita só nomes de variáveis', () => {
  const ok = lerConfiguracao('executar', { DATABASE_URL: URL_ORIGEM, PDV_BACKUP_AGE_RECIPIENT: RECIPIENT });
  assert.equal(ok.dir, '/backups');
  assert.deepEqual(ok.politica, { horarios: 48, diarios: 14, semanais: 8 });
  assert.equal(ok.intervaloMin, 60);
  assert.deepEqual(lerConfiguracao('executar', { DATABASE_URL: URL_ORIGEM, PDV_BACKUP_AGE_RECIPIENT: RECIPIENT, PDV_BACKUP_RETER_HORARIOS: '5' }).politica.horarios, 5);
  assert.equal(lerConfiguracao('saude', {}).intervaloMin, 60);
  assert.throws(() => lerConfiguracao('executar', { DATABASE_URL: 'mysql://u:senhaMysql7@h/db', PDV_BACKUP_AGE_RECIPIENT: 'lixo-age', PDV_BACKUP_RETER_DIARIOS: 'abc' }), e => {
    assert.ok(e instanceof ErroPdv);
    for (const v of ['DATABASE_URL', 'PDV_BACKUP_AGE_RECIPIENT', 'PDV_BACKUP_RETER_DIARIOS']) assert.ok(e.message.includes(v), v);
    assert.ok(!/senhaMysql7|lixo-age|abc/.test(e.message));
    return true;
  });
  assert.throws(() => lerConfiguracao('restaurar', { DATABASE_URL: URL_ORIGEM }), /PDV_RESTAURACAO_DATABASE_URL/);
  assert.throws(() => lerConfiguracao('agendar', { DATABASE_URL: URL_ORIGEM, PDV_BACKUP_AGE_RECIPIENT: RECIPIENT, PDV_BACKUP_INTERVALO_MIN: '0' }), /PDV_BACKUP_INTERVALO_MIN/);
});

test('saneamento: URL com senha, usuário e senha avulsa nunca aparecem', () => {
  const texto = `falha ao conectar em ${URL_ORIGEM}; password=segredo123 usuario usuario_x PGPASSWORD=outra AGE-SECRET-KEY-1ABCDEF`;
  const limpo = sanear(texto, prepararConexao(URL_ORIGEM).segredos);
  for (const proibido of ['segredo123', 'usuario_x', 'postgres://', 'outra', 'AGE-SECRET-KEY']) assert.ok(!limpo.includes(proibido), `vazou: ${proibido} em ${limpo}`);
  const c = prepararConexao(URL_ORIGEM);
  assert.ok(!c.dbname.includes('segredo123'));
  assert.deepEqual(c.env, { PGPASSWORD: 'segredo123' });
  assert.equal(c.banco, 'pdv_prod');
});

test('origem e destino iguais são reconhecidos após normalizar host, porta e banco', () => {
  assert.ok(mesmoBanco('postgres://a:b@Localhost/pdv', 'postgresql://x:y@127.0.0.1:5432/pdv?sslmode=disable'));
  assert.ok(!mesmoBanco('postgres://a:b@h1:5432/pdv', 'postgres://a:b@h1:5433/pdv'));
  assert.ok(!mesmoBanco('postgres://a:b@h1/pdv', 'postgres://a:b@h1/pdv_copia'));
  assert.ok(!mesmoBanco('postgres://a:b@h1/pdv', 'postgres://a:b@h2/pdv'));
});

test('saúde e agendamento: janela de 2 intervalos + 15 min e alinhamento ao relógio', () => {
  const agora = new Date('2026-12-09T12:00:00Z');
  const estado = min => ({ ultimoSucesso: { fim: new Date(agora.getTime() - min * 60_000).toISOString() } });
  assert.equal(avaliarSaude(estado(135), agora, 60).ok, true);
  assert.equal(avaliarSaude(estado(136), agora, 60).ok, false);
  assert.equal(avaliarSaude({ ultimoSucesso: null }, agora, 60).ok, false);
  assert.equal(proximoAlinhado(Date.parse('2026-12-09T12:17:00Z'), 60), Date.parse('2026-12-09T13:00:00Z'));
  assert.equal(proximoAlinhado(Date.parse('2026-12-09T13:00:00Z'), 60), Date.parse('2026-12-09T14:00:00Z'));
});

test('agendar roda um logo ao iniciar, um por vez, e encerra no sinal', async () => {
  const ac = new AbortController();
  let rodando = 0, maximo = 0, total = 0;
  const executar = async () => { rodando++; maximo = Math.max(maximo, rodando); total++; await new Promise(r => setTimeout(r, 5)); rodando--; };
  const esperar = async () => { if (total >= 3) ac.abort(); };
  await agendar({ intervaloMin: 60 }, { executar, esperar, sinal: ac.signal, log: () => {} });
  assert.equal(total, 3);
  assert.equal(maximo, 1);
});

// ------------------------------------------------------------------ fluxo com executáveis falsos

const FALSO = `
import { readFileSync, writeFileSync } from 'node:fs';
const [cmd, ...args] = process.argv.slice(2);
const modo = process.env.FAKE_MODE || 'ok';
const lerStdin = () => { try { return readFileSync(0); } catch { return Buffer.alloc(0); } };
if (cmd === 'psql') { process.stdout.write('17.0 (Debian)\\n'); }
else if (cmd === 'pg_dump') {
  if (args.includes('--version')) { process.stdout.write('pg_dump (PostgreSQL) 17.0\\n'); }
  else if (modo === 'dump-falha') { process.stderr.write('pg_dump: erro ao conectar em postgres://usuario_x:segredo123@db.interno:5432/pdv_prod\\n'); process.exit(3); }
  else { process.stdout.write(Buffer.from('PGDMP-conteudo-de-teste-' + 'x'.repeat(5000))); }
}
else if (cmd === 'age' && args.includes('-d')) {
  const dados = readFileSync(args[args.length - 1]);
  const marca = Buffer.from('age-encryption.org/v1\\n');
  if (!dados.subarray(0, marca.length).equals(marca) || process.env.FAKE_CHAVE_ERRADA) { process.stderr.write('age: no identity matched any of the file recipients\\n'); process.exit(1); }
  process.stdout.write(dados.subarray(marca.length));
}
else if (cmd === 'age') { const dados = lerStdin(); process.stdout.write(modo === 'age-texto-puro' ? dados : Buffer.concat([Buffer.from('age-encryption.org/v1\\n'), dados])); }
else if (cmd === 'pg_restore') { writeFileSync(process.env.FAKE_RESTORE_OUT, lerStdin()); }
else process.exit(9);
`;

async function ambiente(t) {
  const dir = await mkdtemp(join(tmpdir(), 'pdv-backup-teste-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const script = join(dir, 'falso.mjs');
  await writeFile(script, FALSO);
  const backups = join(dir, 'backups');
  const ligar = (extra = {}, real = []) => ({
    env: { ...process.env, ...extra },
    spawn: (cmd, args, opts) => real.includes(cmd) ? spawn(cmd, args, opts) : spawn(process.execPath, [script, cmd, ...args], opts),
  });
  return { dir, backups, ligar };
}

function relogio(inicio = '2026-12-09T12:00:00Z') {
  let t = Date.parse(inicio);
  return () => new Date((t += 1000));
}

const cfgExecutar = (backups, extra = {}) => ({
  dir: backups, origem: URL_ORIGEM, recipients: [RECIPIENT], timeoutMin: 5, intervaloMin: 60,
  politica: { horarios: 1, diarios: 1, semanais: 1 }, ...extra,
});

async function semear(backups, nomes) {
  await mkdir(backups, { recursive: true });
  for (const n of nomes) { await writeFile(join(backups, n), 'x'); await writeFile(join(backups, `${n}.json`), '{}'); }
}

test('executar: cifra, grava manifesto e estado, aplica retenção e não vaza segredos', async t => {
  const { backups, ligar } = await ambiente(t);
  const velhos = ['2026-12-01T12:00:00Z', '2026-12-02T12:00:00Z', '2026-12-03T12:00:00Z'].map(i => nome(i));
  await semear(backups, velhos);
  await writeFile(join(backups, 'notas.txt'), 'meu');
  await writeFile(join(backups, nome('2026-12-01T12:00:00Z', 'outro')), 'x');
  const logs = [];
  const r = await executarBackup(cfgExecutar(backups), { ...ligar(), agora: relogio(), log: (...a) => logs.push(a) });

  assert.match(r.arquivo, /^pdv-pdv_prod-20261209T1200\d\dZ\.dump\.age$/);
  const conteudo = await readFile(join(backups, r.arquivo));
  assert.ok(conteudo.subarray(0, 21).toString('latin1') === 'age-encryption.org/v1');
  assert.ok(!conteudo.subarray(0, 5).equals(Buffer.from('PGDMP')));
  const manifesto = JSON.parse(await readFile(join(backups, `${r.arquivo}.json`), 'utf8'));
  assert.equal(manifesto.sha256, createHash('sha256').update(conteudo).digest('hex'));
  assert.equal(manifesto.bytes, conteudo.length);
  assert.equal(manifesto.banco, 'pdv_prod');
  assert.equal(manifesto.versaoServidor, '17.0');
  assert.equal(manifesto.versaoManifesto, 1);
  assert.equal(manifesto.formato, 'pg_dump-custom+age');
  assert.ok(manifesto.duracaoMs > 0 && manifesto.inicio && manifesto.fim);

  const arquivos = await readdir(backups);
  assert.ok(!arquivos.some(a => a.endsWith('.partial')));
  // Política 1/1/1: só o novo sobrevive entre os backups do banco; estranhos ficam.
  for (const v of velhos) assert.ok(!arquivos.includes(v) && !arquivos.includes(`${v}.json`), v);
  assert.ok(arquivos.includes('notas.txt') && arquivos.includes(nome('2026-12-01T12:00:00Z', 'outro')));
  assert.deepEqual(r.removidos, { dumps: 3, parciais: 0 });

  const estado = JSON.parse(await readFile(join(backups, 'estado.json'), 'utf8'));
  assert.equal(estado.ultimoSucesso.arquivo, r.arquivo);
  assert.equal(estado.ultimoSucesso.bytes, conteudo.length);
  assert.deepEqual(estado.ultimoSucesso.removidos, { dumps: 3, parciais: 0 });

  const tudo = JSON.stringify([logs, manifesto, estado]);
  for (const proibido of ['segredo123', 'usuario_x', 'postgres://']) assert.ok(!tudo.includes(proibido), proibido);
});

test('executar: falha do pg_dump não deixa arquivo final nem .partial, registra a falha e pula a retenção', async t => {
  const { backups, ligar } = await ambiente(t);
  const velho = nome('2026-12-01T12:00:00Z');
  await semear(backups, [velho]);
  const logs = [];
  await assert.rejects(
    executarBackup(cfgExecutar(backups), { ...ligar({ FAKE_MODE: 'dump-falha' }), agora: relogio(), log: (...a) => logs.push(a) }),
    e => { assert.ok(e instanceof ErroPdv); assert.match(e.message, /pg_dump terminou com código 3/); assert.ok(!e.message.includes('segredo123')); return true; },
  );
  const arquivos = (await readdir(backups)).sort();
  assert.deepEqual(arquivos, [velho, `${velho}.json`, 'estado.json'].sort());
  const estado = JSON.parse(await readFile(join(backups, 'estado.json'), 'utf8'));
  assert.equal(estado.ultimoSucesso ?? null, null);
  assert.match(estado.ultimaFalha.mensagem, /pg_dump/);
  const tudo = JSON.stringify([logs, estado]);
  for (const proibido of ['segredo123', 'usuario_x', 'postgres://']) assert.ok(!tudo.includes(proibido), proibido);
});

test('executar: saída que não é age é descartada (nunca fica backup em texto puro)', async t => {
  const { backups, ligar } = await ambiente(t);
  await assert.rejects(executarBackup(cfgExecutar(backups), { ...ligar({ FAKE_MODE: 'age-texto-puro' }), agora: relogio(), log: () => {} }), /formato age/);
  assert.deepEqual((await readdir(backups)).filter(n => n !== 'estado.json'), []);
});

test('executar: sinal de encerramento aborta limpo e não conta como falha', async t => {
  const { backups, ligar } = await ambiente(t);
  const ac = new AbortController();
  ac.abort();
  await assert.rejects(executarBackup(cfgExecutar(backups), { ...ligar(), agora: relogio(), log: () => {}, sinal: ac.signal }), e => e.interrompido === true);
  await mkdir(backups, { recursive: true });
  assert.deepEqual((await readdir(backups)).filter(n => n !== 'estado.json'), []);
});

// ------------------------------------------------------------------ restauração

async function preparar(t, { manifesto = true, conteudo = 'age-encryption.org/v1\nDADOS' } = {}) {
  const amb = await ambiente(t);
  await mkdir(amb.backups, { recursive: true });
  const arquivo = join(amb.backups, nome('2026-12-09T12:00:00Z'));
  await writeFile(arquivo, conteudo);
  const sha256 = createHash('sha256').update(conteudo).digest('hex');
  if (manifesto) await writeFile(`${arquivo}.json`, JSON.stringify({ sha256, bytes: Buffer.byteLength(conteudo) }));
  const identidade = join(amb.dir, 'id.txt');
  await writeFile(identidade, '# identidade falsa\n');
  return { ...amb, arquivo, identidade, saida: join(amb.dir, 'restaurado.bin') };
}
const cfgRest = (extra = {}) => ({ destino: URL_DESTINO, origem: URL_ORIGEM, ...extra });

test('restaurar: recusa destino igual à origem antes de qualquer outra coisa', async t => {
  const p = await preparar(t);
  const consultar = async () => assert.fail('não deveria consultar o destino');
  await assert.rejects(
    restaurarBackup({ arquivo: p.arquivo, identidade: p.identidade }, cfgRest({ destino: 'postgresql://x:y@db.interno/pdv_prod' }), { ...p.ligar(), consultar }),
    /mesmo banco da origem/,
  );
});

test('restaurar: recusa destino com tabelas em public/drizzle e não executa pg_restore', async t => {
  const p = await preparar(t);
  const consultas = [];
  const consultar = async (url, sql) => { consultas.push(sql); return '4'; };
  await assert.rejects(
    restaurarBackup({ arquivo: p.arquivo, identidade: p.identidade }, cfgRest(), { ...p.ligar({ FAKE_RESTORE_OUT: p.saida }), consultar }),
    e => { assert.match(e.message, /não está vazio/); assert.ok(!e.message.includes('senhadestino9')); return true; },
  );
  assert.match(consultas[0], /'public','drizzle'/);
  await assert.rejects(stat(p.saida), { code: 'ENOENT' });
});

test('restaurar: confere sha256 do manifesto, exige --sem-manifesto sem manifesto e restaura o fluxo decifrado', async t => {
  const p = await preparar(t);
  const consultar = async () => '0';
  const r = await restaurarBackup({ arquivo: p.arquivo, identidade: p.identidade }, cfgRest(), { ...p.ligar({ FAKE_RESTORE_OUT: p.saida }), consultar });
  assert.equal(r.resultado, 'restaurado');
  assert.equal(r.manifestoConferido, true);
  assert.ok(Number.isFinite(r.duracaoMs) && r.duracaoMs >= 0);
  assert.equal((await readFile(p.saida, 'utf8')), 'DADOS');
  assert.ok(!JSON.stringify(r).includes('senhadestino9'));

  await writeFile(p.arquivo, 'age-encryption.org/v1\nDADOS-ADULTERADOS');
  await assert.rejects(restaurarBackup({ arquivo: p.arquivo, identidade: p.identidade }, cfgRest(), { ...p.ligar(), consultar }), /sha256 do arquivo difere do manifesto/);
  await assert.rejects(conferirManifesto(p.arquivo, { semManifesto: true }), /difere do manifesto/);

  const q = await preparar(t, { manifesto: false });
  await assert.rejects(restaurarBackup({ arquivo: q.arquivo, identidade: q.identidade }, cfgRest(), { ...q.ligar(), consultar }), /--sem-manifesto/);
  const livre = await restaurarBackup({ arquivo: q.arquivo, identidade: q.identidade, semManifesto: true }, cfgRest(), { ...q.ligar({ FAKE_RESTORE_OUT: q.saida }), consultar });
  assert.equal(livre.manifestoConferido, false);
});

test('restaurar: chave errada falha e informa que nada foi aplicado', async t => {
  const p = await preparar(t);
  await assert.rejects(
    restaurarBackup({ arquivo: p.arquivo, identidade: p.identidade }, cfgRest(), { ...p.ligar({ FAKE_CHAVE_ERRADA: '1', FAKE_RESTORE_OUT: p.saida }), consultar: async () => '0' }),
    /age \(decifrar\) terminou com código 1/,
  );
});

// ------------------------------------------------------------------ age real (opcional)

const temAge = spawnSync('age', ['--version'], { stdio: 'ignore' }).status === 0 && spawnSync('age-keygen', ['--version'], { stdio: 'ignore' }).status === 0;

test('age real: ida e volta com chave pública no backup e privada só na restauração', { skip: !temAge && 'age/age-keygen ausentes no PATH' }, async t => {
  const { dir, backups, ligar } = await ambiente(t);
  const gerar = nomeArq => {
    const id = join(dir, nomeArq);
    assert.equal(spawnSync('age-keygen', ['-o', id], { stdio: 'ignore' }).status, 0);
    const pub = spawnSync('age-keygen', ['-y', id], { encoding: 'utf8' }).stdout.trim();
    assert.deepEqual(validarRecipients(pub).recipients, [pub], 'formato de chave pública age real aceito pela validação');
    return { id, pub };
  };
  const certa = gerar('certa.txt'), outra = gerar('outra.txt');
  const real = ['age'];
  const r = await executarBackup(cfgExecutar(backups, { recipients: [certa.pub] }), { ...ligar({}, real), agora: relogio(), log: () => {} });
  const arquivo = join(backups, r.arquivo);
  assert.equal((await readFile(arquivo)).subarray(0, 21).toString('latin1'), 'age-encryption.org/v1');

  const saida = join(dir, 'ok.bin'), saidaErrada = join(dir, 'errada.bin');
  const consultar = async () => '0';
  const ok = await restaurarBackup({ arquivo, identidade: certa.id }, cfgRest(), { ...ligar({ FAKE_RESTORE_OUT: saida }, real), consultar });
  assert.equal(ok.resultado, 'restaurado');
  assert.ok((await readFile(saida)).toString().startsWith('PGDMP-conteudo-de-teste-'));
  await assert.rejects(restaurarBackup({ arquivo, identidade: outra.id }, cfgRest(), { ...ligar({ FAKE_RESTORE_OUT: saidaErrada }, real), consultar }), /age \(decifrar\)/);
});
