#!/usr/bin/env node
// Serviço pdv-backup: backup criptografado (pg_dump | age), retenção GFS, restauração e verificação.
// Sem dependências npm. Chama pg_dump, pg_restore, psql e age por spawn, sem shell.
// Nunca imprime URL, usuário ou senha de banco. A chave PRIVADA age nunca fica neste serviço:
// o backup usa só destinatários públicos (age1...); a restauração recebe o arquivo de identidade por argumento.
import { spawn as spawnReal } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createReadStream, createWriteStream } from 'node:fs';
import { mkdir, open, readdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises';
import { basename, join, resolve } from 'node:path';
import { Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { nomeBackup, parciaisOrfaos, POLITICA_PADRAO, selecionarRetencao, padraoBackup } from './retencao.mjs';

export const VERSAO_MANIFESTO = 1;
export const FORMATO = 'pg_dump-custom+age';
const ASSINATURA_AGE = 'age-encryption.org/v1';
const RECIPIENT_AGE = /^age1[qpzry9x8gf2tvdw0s3jn54khce6mua7l]{58}$/;
const NOME_ENV = /^[A-Z_][A-Z0-9_]*$/;

export class ErroPdv extends Error {
  constructor(mensagem) { super(mensagem); this.name = 'ErroPdv'; }
}

// ---------------------------------------------------------------- saneamento e conexão

/** Remove URLs, senhas e segredos conhecidos de um texto antes de logar ou gravar. */
export function sanear(texto, segredos = []) {
  let t = String(texto ?? '');
  const lista = [...new Set(segredos.filter(s => typeof s === 'string' && s.length >= 3))].sort((a, b) => b.length - a.length);
  for (const s of lista) t = t.split(s).join('***');
  t = t.replace(/[a-z][a-z0-9+.-]*:\/\/[^\s'"<>]+/gi, '[url]');
  t = t.replace(/(password|senha|pgpassword)\s*[=:]\s*\S+/gi, '$1=***');
  t = t.replace(/AGE-SECRET-KEY-[A-Z0-9]+/g, '[chave-privada]');
  return t.length > 600 ? `${t.slice(0, 600)}...` : t;
}

/**
 * Separa a URL em argumento sem senha (`dbname`) e ambiente (`PGPASSWORD`), para a senha não aparecer na lista de processos.
 * Devolve também host/porta/banco normalizados para comparar origem e destino.
 */
export function prepararConexao(urlTexto) {
  let u;
  try { u = new URL(urlTexto); } catch { throw new ErroPdv('URL de banco inválida.'); }
  if (!['postgres:', 'postgresql:'].includes(u.protocol) || !u.hostname) throw new ErroPdv('URL de banco inválida (esperado postgres://).');
  const senha = u.password ? decodeURIComponent(u.password) : '';
  const usuario = u.username ? decodeURIComponent(u.username) : '';
  const banco = decodeURIComponent(u.pathname.replace(/^\//, ''));
  if (!banco) throw new ErroPdv('URL de banco sem nome de banco.');
  const semSenha = new URL(urlTexto);
  semSenha.password = '';
  return {
    dbname: semSenha.toString(),
    env: senha ? { PGPASSWORD: senha } : {},
    banco,
    host: normalizarHost(u.hostname),
    porta: u.port || '5432',
    segredos: [urlTexto, senha, usuario].filter(Boolean),
  };
}

function normalizarHost(h) {
  const host = h.toLowerCase().replace(/^\[|\]$/g, '');
  return ['localhost', '::1', '0:0:0:0:0:0:0:1', '127.0.0.1'].includes(host) ? '127.0.0.1' : host;
}

/** Mesmo servidor e mesmo banco (host+porta+banco normalizados). */
export function mesmoBanco(urlA, urlB) {
  const a = prepararConexao(urlA), b = prepararConexao(urlB);
  return a.host === b.host && a.porta === b.porta && a.banco === b.banco;
}

// ---------------------------------------------------------------- configuração

export function validarRecipients(texto) {
  const partes = String(texto ?? '').split(',').map(s => s.trim()).filter(Boolean);
  if (partes.length === 0) return { recipients: [], erro: 'sem destinatário' };
  const recipients = [];
  for (let i = 0; i < partes.length; i++) {
    if (partes[i].startsWith('AGE-SECRET-KEY-')) return { recipients: [], erro: `item ${i + 1} é uma chave privada (só chaves públicas age1... são aceitas)` };
    if (!RECIPIENT_AGE.test(partes[i])) return { recipients: [], erro: `item ${i + 1} não é uma chave pública age1... válida` };
    if (!recipients.includes(partes[i])) recipients.push(partes[i]);
  }
  return { recipients, erro: null };
}

function inteiro(env, nome, padrao, min, max, erros) {
  const bruto = env[nome];
  if (bruto === undefined || bruto === '') return padrao;
  const n = Number(bruto);
  if (!Number.isInteger(n) || n < min || n > max) { erros.push(`${nome} deve ser um inteiro entre ${min} e ${max}`); return padrao; }
  return n;
}

function urlDe(env, nome, erros, obrigatoria) {
  const v = env[nome];
  if (!v) { if (obrigatoria) erros.push(`${nome} é obrigatória`); return null; }
  try { return { texto: v, conexao: prepararConexao(v) }; } catch { erros.push(`${nome} não é uma URL postgres:// válida`); return null; }
}

/** Valida a configuração do subcomando. A mensagem de erro cita só nomes de variáveis, nunca valores. */
export function lerConfiguracao(comando, env = process.env) {
  const erros = [];
  const cfg = { comando };
  if (['executar', 'agendar', 'saude'].includes(comando)) {
    cfg.dir = env.PDV_BACKUP_DIR || '/backups';
    cfg.intervaloMin = inteiro(env, 'PDV_BACKUP_INTERVALO_MIN', 60, 1, 1440, erros);
  }
  if (['executar', 'agendar'].includes(comando)) {
    const origem = urlDe(env, 'DATABASE_URL', erros, true);
    cfg.origem = origem?.texto ?? null;
    const { recipients, erro } = validarRecipients(env.PDV_BACKUP_AGE_RECIPIENT);
    if (!env.PDV_BACKUP_AGE_RECIPIENT) erros.push('PDV_BACKUP_AGE_RECIPIENT é obrigatória');
    else if (erro) erros.push(`PDV_BACKUP_AGE_RECIPIENT inválida: ${erro}`);
    cfg.recipients = recipients;
    cfg.politica = {
      horarios: inteiro(env, 'PDV_BACKUP_RETER_HORARIOS', POLITICA_PADRAO.horarios, 0, 10000, erros),
      diarios: inteiro(env, 'PDV_BACKUP_RETER_DIARIOS', POLITICA_PADRAO.diarios, 0, 10000, erros),
      semanais: inteiro(env, 'PDV_BACKUP_RETER_SEMANAIS', POLITICA_PADRAO.semanais, 0, 10000, erros),
    };
    cfg.timeoutMin = inteiro(env, 'PDV_BACKUP_TIMEOUT_MIN', 120, 1, 1440, erros);
  }
  if (comando === 'restaurar') {
    const destino = urlDe(env, 'PDV_RESTAURACAO_DATABASE_URL', erros, true);
    cfg.destino = destino?.texto ?? null;
    const origem = urlDe(env, 'DATABASE_URL', erros, false);
    cfg.origem = origem?.texto ?? null;
  }
  if (erros.length) throw new ErroPdv(`Configuração inválida: ${erros.join('; ')}.`);
  return cfg;
}

// ---------------------------------------------------------------- processos

function ambienteFilho(env, extra = {}) {
  const base = { ...env };
  for (const k of ['DATABASE_URL', 'PDV_RESTAURACAO_DATABASE_URL', 'PDV_BACKUP_AGE_RECIPIENT']) delete base[k];
  return { ...base, ...extra };
}

function iniciar(spawnFn, cmd, args, env, stdio) {
  const proc = spawnFn(cmd, args, { env, stdio, shell: false, windowsHide: true });
  let stderr = '';
  proc.stderr?.setEncoding?.('utf8');
  proc.stderr?.on('data', c => { if (stderr.length < 8192) stderr += c; });
  const fim = new Promise(res => {
    proc.once('error', erro => res({ code: -1, erro, stderr }));
    proc.once('close', (code, signal) => res({ code, signal, stderr }));
  });
  return { proc, fim };
}

async function capturar(spawnFn, cmd, args, env) {
  const { proc, fim } = iniciar(spawnFn, cmd, args, env, ['ignore', 'pipe', 'pipe']);
  let stdout = '';
  proc.stdout?.setEncoding?.('utf8');
  proc.stdout?.on('data', c => { if (stdout.length < 1_000_000) stdout += c; });
  const r = await fim;
  return { ...r, stdout };
}

function descreverFalha(nome, r, segredos) {
  if (r.erro) return `${nome} não pôde ser executado (${r.erro.code ?? 'erro'}).`;
  const detalhe = sanear(r.stderr.trim().split(/\r?\n/).slice(-3).join(' | '), segredos);
  return `${nome} terminou com ${r.signal ? `sinal ${r.signal}` : `código ${r.code}`}${detalhe ? `: ${detalhe}` : ''}.`;
}

function consultarPsql(spawnFn, env) {
  return async (url, sql) => {
    const c = prepararConexao(url);
    const r = await capturar(spawnFn, 'psql', ['-X', '-A', '-t', '-v', 'ON_ERROR_STOP=1', '--dbname', c.dbname, '-c', sql], ambienteFilho(env, c.env));
    if (r.code !== 0) throw new ErroPdv(`Consulta ao banco falhou: ${descreverFalha('psql', r, c.segredos)}`);
    return r.stdout.trim();
  };
}

// ---------------------------------------------------------------- arquivos

async function sha256Arquivo(caminho) {
  const h = createHash('sha256');
  let bytes = 0;
  for await (const c of createReadStream(caminho)) { h.update(c); bytes += c.length; }
  return { sha256: h.digest('hex'), bytes };
}

async function gravarJsonAtomico(caminho, objeto) {
  const tmp = `${caminho}.tmp`;
  await writeFile(tmp, `${JSON.stringify(objeto, null, 2)}\n`, { mode: 0o600 });
  await rename(tmp, caminho);
}

async function fsyncDiretorio(dir) {
  try { const fh = await open(dir, 'r'); try { await fh.sync(); } finally { await fh.close(); } } catch { /* Windows ou FS sem suporte */ }
}

export async function lerEstado(dir) {
  try { return JSON.parse(await readFile(join(dir, 'estado.json'), 'utf8')); } catch { return { versao: 1, ultimoSucesso: null, ultimaFalha: null }; }
}

async function atualizarEstado(dir, mutar, agora) {
  const atual = await lerEstado(dir);
  const novo = { versao: 1, ...mutar(atual), atualizadoEm: agora.toISOString() };
  await gravarJsonAtomico(join(dir, 'estado.json'), novo);
  return novo;
}

// ---------------------------------------------------------------- retenção (I/O)

export async function aplicarRetencao({ dir, banco, politica, agora }) {
  const nomes = await readdir(dir);
  const { apagar } = selecionarRetencao({ nomes, banco, politica });
  for (const nome of apagar) {
    await rm(join(dir, nome), { force: true });
    await rm(join(dir, `${nome}.json`), { force: true });
  }
  const re = padraoBackup(banco, '.partial');
  const candidatos = [];
  for (const nome of nomes.filter(n => re.test(n))) {
    try { candidatos.push({ nome, mtimeMs: (await stat(join(dir, nome))).mtimeMs }); } catch { /* sumiu */ }
  }
  const parciais = parciaisOrfaos({ arquivos: candidatos, banco, agora });
  for (const nome of parciais) await rm(join(dir, nome), { force: true });
  return { dumps: apagar.length, parciais: parciais.length };
}

// ---------------------------------------------------------------- backup

function completar(deps = {}) {
  const env = deps.env ?? process.env;
  const spawnFn = deps.spawn ?? spawnReal;
  return {
    env,
    spawn: spawnFn,
    agora: deps.agora ?? (() => new Date()),
    log: deps.log ?? logJson,
    sinal: deps.sinal,
    consultar: deps.consultar ?? consultarPsql(spawnFn, env),
  };
}

export function logJson(nivel, evento, campos = {}) {
  console.log(JSON.stringify({ ts: new Date().toISOString(), nivel, evento, ...campos }));
}

/** Um backup completo + retenção. Devolve o resumo; lança ErroPdv em falha (estado.json já registrado). */
export async function executarBackup(cfg, deps = {}) {
  const d = completar(deps);
  const conexao = prepararConexao(cfg.origem);
  const segredos = conexao.segredos;
  const inicio = d.agora();
  const nome = nomeBackup(conexao.banco, inicio);
  const final = join(cfg.dir, nome);
  const parcial = `${final}.partial`;
  const envFilho = ambienteFilho(d.env, conexao.env);
  const procs = [];
  let abortado = false;
  const matar = () => { for (const p of procs) { try { p.kill('SIGTERM'); } catch { /* já saiu */ } } };
  const aoAbortar = () => { abortado = true; matar(); };
  d.sinal?.addEventListener('abort', aoAbortar, { once: true });
  const temporizador = setTimeout(() => { abortado = 'timeout'; matar(); }, cfg.timeoutMin * 60_000);
  temporizador.unref?.();

  try {
    if (d.sinal?.aborted) throw new ErroPdv('Backup interrompido antes de começar.');
    await mkdir(cfg.dir, { recursive: true });
    const versao = {};
    const vs = await capturar(d.spawn, 'psql', ['-X', '-A', '-t', '--dbname', conexao.dbname, '-c', 'SHOW server_version'], envFilho).catch(() => null);
    versao.servidor = vs && vs.code === 0 ? vs.stdout.trim().split(/\s+/)[0] || null : null;
    const vd = await capturar(d.spawn, 'pg_dump', ['--version'], envFilho).catch(() => null);
    versao.pgDump = vd && vd.code === 0 ? vd.stdout.trim() || null : null;

    const ws = createWriteStream(parcial, { flags: 'wx', mode: 0o600 });
    const hash = createHash('sha256');
    let bytes = 0;
    const medidor = new Transform({ transform(c, _e, cb) { hash.update(c); bytes += c.length; cb(null, c); } });

    const dump = iniciar(d.spawn, 'pg_dump', ['--format=custom', '--no-owner', '--no-privileges', '--dbname', conexao.dbname], envFilho, ['ignore', 'pipe', 'pipe']);
    const age = iniciar(d.spawn, 'age', cfg.recipients.flatMap(r => ['-r', r]), ambienteFilho(d.env), ['pipe', 'pipe', 'pipe']);
    procs.push(dump.proc, age.proc);
    const protegido = p => p.catch(e => { matar(); throw e; });
    const [p1, p2, rDump, rAge] = await Promise.allSettled([
      protegido(pipeline(dump.proc.stdout, age.proc.stdin)),
      protegido(pipeline(age.proc.stdout, medidor, ws)),
      dump.fim,
      age.fim,
    ]);
    if (abortado === 'timeout') throw new ErroPdv(`Backup excedeu o tempo limite de ${cfg.timeoutMin} min.`);
    if (abortado) throw new ErroPdv('Backup interrompido por sinal de encerramento.');
    const rd = rDump.value, ra = rAge.value;
    const falhas = [];
    if (rd.code !== 0) falhas.push(descreverFalha('pg_dump', rd, segredos));
    if (ra.code !== 0) falhas.push(descreverFalha('age', ra, segredos));
    if (!falhas.length && (p1.status === 'rejected' || p2.status === 'rejected')) falhas.push(`Falha no fluxo de dados do backup: ${sanear((p1.reason ?? p2.reason)?.message, segredos)}`);
    if (falhas.length) throw new ErroPdv(falhas.join(' '));
    if (bytes === 0) throw new ErroPdv('Backup vazio.');

    const sincronizar = await open(parcial, 'r+');
    try { await sincronizar.sync(); } finally { await sincronizar.close(); }
    const cabecalho = Buffer.alloc(ASSINATURA_AGE.length);
    const leitura = await open(parcial, 'r');
    try { await leitura.read(cabecalho, 0, cabecalho.length, 0); } finally { await leitura.close(); }
    if (cabecalho.toString('latin1') !== ASSINATURA_AGE) throw new ErroPdv('Saída do backup não está no formato age; arquivo descartado.');

    const sha256 = hash.digest('hex');
    await rename(parcial, final);
    await fsyncDiretorio(cfg.dir);
    const fim = d.agora();
    const manifesto = {
      versaoManifesto: VERSAO_MANIFESTO,
      formato: FORMATO,
      arquivo: nome,
      sha256,
      bytes,
      inicio: inicio.toISOString(),
      fim: fim.toISOString(),
      duracaoMs: fim.getTime() - inicio.getTime(),
      banco: conexao.banco,
      versaoServidor: versao.servidor,
      versaoPgDump: versao.pgDump,
      destinatarios: cfg.recipients.length,
    };
    await gravarJsonAtomico(`${final}.json`, manifesto);

    let removidos = { dumps: 0, parciais: 0 };
    let retencaoErro = null;
    try { removidos = await aplicarRetencao({ dir: cfg.dir, banco: conexao.banco, politica: cfg.politica, agora: fim }); } catch (e) { retencaoErro = sanear(e.message, segredos); }
    await atualizarEstado(cfg.dir, atual => ({
      ...atual,
      ultimoSucesso: { inicio: manifesto.inicio, fim: manifesto.fim, arquivo: nome, bytes, duracaoMs: manifesto.duracaoMs, sha256, removidos, retencaoErro },
    }), fim);
    d.log('info', 'backup_concluido', { arquivo: nome, bytes, duracaoMs: manifesto.duracaoMs, removidos, ...(retencaoErro ? { retencaoErro } : {}) });
    return { arquivo: nome, bytes, sha256, duracaoMs: manifesto.duracaoMs, removidos };
  } catch (e) {
    await rm(parcial, { force: true }).catch(() => {});
    const interrompido = abortado === true || (d.sinal?.aborted && !(abortado === 'timeout'));
    const mensagem = sanear(e instanceof Error ? e.message : String(e), segredos);
    if (!interrompido) {
      await atualizarEstado(cfg.dir, atual => ({ ...atual, ultimaFalha: { em: d.agora().toISOString(), mensagem } }), d.agora()).catch(() => {});
    }
    d.log(interrompido ? 'aviso' : 'erro', interrompido ? 'backup_interrompido' : 'backup_falhou', { mensagem });
    const erro = new ErroPdv(mensagem);
    erro.interrompido = interrompido;
    throw erro;
  } finally {
    clearTimeout(temporizador);
    d.sinal?.removeEventListener('abort', aoAbortar);
  }
}

// ---------------------------------------------------------------- agendamento e saúde

/** Próximo instante alinhado ao relógio (múltiplo do intervalo desde a época UTC) estritamente depois de `agoraMs`. */
export function proximoAlinhado(agoraMs, intervaloMin) {
  const passo = intervaloMin * 60_000;
  return (Math.floor(agoraMs / passo) + 1) * passo;
}

function esperarPadrao(ms, sinal) {
  return new Promise(res => {
    if (sinal?.aborted) return res();
    const t = setTimeout(fim, ms);
    function fim() { sinal?.removeEventListener('abort', fim); clearTimeout(t); res(); }
    sinal?.addEventListener('abort', fim, { once: true });
  });
}

/** Roda um backup ao iniciar e depois a cada intervalo alinhado ao relógio, um por vez. Retorna ao receber o sinal. */
export async function agendar(cfg, deps = {}) {
  const d = completar(deps);
  const executar = deps.executar ?? executarBackup;
  const esperar = deps.esperar ?? esperarPadrao;
  d.log('info', 'agendador_iniciado', { intervaloMin: cfg.intervaloMin });
  while (!d.sinal?.aborted) {
    try { await executar(cfg, { ...deps, sinal: d.sinal }); } catch (e) { if (!(e instanceof ErroPdv)) d.log('erro', 'ciclo_inesperado', { mensagem: sanear(e?.message) }); }
    if (d.sinal?.aborted) break;
    const alvo = proximoAlinhado(d.agora().getTime(), cfg.intervaloMin);
    await esperar(Math.max(0, alvo - d.agora().getTime()), d.sinal);
  }
  d.log('info', 'agendador_encerrado');
}

export function avaliarSaude(estado, agora, intervaloMin) {
  const limite = (2 * intervaloMin + 15) * 60_000;
  const fim = Date.parse(estado?.ultimoSucesso?.fim ?? '');
  if (!Number.isFinite(fim)) return { ok: false, motivo: 'nenhum backup concluído' };
  const idade = agora.getTime() - fim;
  if (idade > limite) return { ok: false, motivo: `último sucesso há ${Math.round(idade / 60_000)} min (limite ${limite / 60_000} min)` };
  return { ok: true, motivo: `último sucesso há ${Math.max(0, Math.round(idade / 60_000))} min` };
}

// ---------------------------------------------------------------- restauração

/** Confere sha256/bytes do arquivo contra o manifesto. Sem manifesto, exige `semManifesto`. */
export async function conferirManifesto(arquivo, { semManifesto = false } = {}) {
  let manifesto = null;
  try { manifesto = JSON.parse(await readFile(`${arquivo}.json`, 'utf8')); } catch (e) {
    if (e.code !== 'ENOENT') throw new ErroPdv('Manifesto ilegível ou inválido; restauração recusada.');
  }
  if (!manifesto) {
    if (!semManifesto) throw new ErroPdv('Manifesto ausente; use --sem-manifesto para restaurar sem conferir o sha256.');
    return { conferido: false, ...(await sha256Arquivo(arquivo)) };
  }
  if (!/^[a-f0-9]{64}$/.test(String(manifesto.sha256 ?? ''))) throw new ErroPdv('Manifesto sem sha256 válido; restauração recusada.');
  const real = await sha256Arquivo(arquivo);
  if (real.sha256 !== manifesto.sha256 || (manifesto.bytes !== undefined && manifesto.bytes !== real.bytes)) {
    throw new ErroPdv('O sha256 do arquivo difere do manifesto (arquivo corrompido ou adulterado); restauração recusada.');
  }
  return { conferido: true, ...real };
}

const SQL_DESTINO_VAZIO = "SELECT count(*) FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname IN ('public','drizzle') AND c.relkind IN ('r','p','v','m','f','S')";

export async function destinoVazio(consultar, urlDestino) {
  const resposta = await consultar(urlDestino, SQL_DESTINO_VAZIO);
  if (!/^\d+$/.test(String(resposta).trim())) throw new ErroPdv('Resposta inesperada ao checar se o banco de destino está vazio.');
  return Number(resposta) === 0;
}

export async function restaurarBackup({ arquivo, identidade, semManifesto = false }, cfg, deps = {}) {
  const d = completar(deps);
  const destino = prepararConexao(cfg.destino);
  const segredos = destino.segredos;
  if (cfg.origem && mesmoBanco(cfg.origem, cfg.destino)) throw new ErroPdv('O destino da restauração é o mesmo banco da origem (DATABASE_URL); restauração recusada.');
  if (!arquivo) throw new ErroPdv('Informe --arquivo.');
  if (!identidade) throw new ErroPdv('Informe --identidade (arquivo da chave privada age).');
  const caminho = resolve(arquivo);
  try { await stat(caminho); } catch { throw new ErroPdv('Arquivo de backup não encontrado.'); }
  try { await stat(resolve(identidade)); } catch { throw new ErroPdv('Arquivo de identidade age não encontrado.'); }
  const verificado = await conferirManifesto(caminho, { semManifesto });
  if (!(await destinoVazio(d.consultar, cfg.destino))) throw new ErroPdv('O banco de destino não está vazio (há tabelas nos schemas public ou drizzle); restauração recusada.');

  const envFilho = ambienteFilho(d.env, destino.env);
  const t0 = Date.now();
  const age = iniciar(d.spawn, 'age', ['-d', '-i', resolve(identidade), caminho], ambienteFilho(d.env), ['ignore', 'pipe', 'pipe']);
  const rest = iniciar(d.spawn, 'pg_restore', ['--exit-on-error', '--no-owner', '--no-privileges', '--single-transaction', '--dbname', destino.dbname], envFilho, ['pipe', 'ignore', 'pipe']);
  const matar = () => { for (const p of [age.proc, rest.proc]) { try { p.kill('SIGTERM'); } catch { /* já saiu */ } } };
  const protegido = p => p.catch(e => { matar(); throw e; });
  const [p1, rAge, rRest] = await Promise.allSettled([protegido(pipeline(age.proc.stdout, rest.proc.stdin)), age.fim, rest.fim]);
  const falhas = [];
  if (rAge.value.code !== 0) falhas.push(descreverFalha('age (decifrar)', rAge.value, segredos));
  if (rRest.value.code !== 0) falhas.push(descreverFalha('pg_restore', rRest.value, segredos));
  if (!falhas.length && p1.status === 'rejected') falhas.push(`Falha no fluxo de dados da restauração: ${sanear(p1.reason?.message, segredos)}`);
  if (falhas.length) throw new ErroPdv(`Restauração falhou (nada foi aplicado: transação única). ${falhas.join(' ')}`);
  const duracaoMs = Date.now() - t0;
  return {
    resultado: 'restaurado',
    arquivo: basename(caminho),
    bytes: verificado.bytes,
    sha256: verificado.sha256,
    manifestoConferido: verificado.conferido,
    duracaoMs,
    duracaoSegundos: Math.round(duracaoMs / 100) / 10,
  };
}

// ---------------------------------------------------------------- verificação

export async function verificarRestauracao({ origemEnv, destinoEnv, saida }, deps = {}) {
  const d = completar(deps);
  const erros = [];
  for (const [rotulo, nome] of [['--origem-env', origemEnv], ['--destino-env', destinoEnv]]) {
    if (!nome || !NOME_ENV.test(nome)) erros.push(`${rotulo} deve nomear uma variável de ambiente`);
    else if (!d.env[nome]) erros.push(`${nome} é obrigatória`);
  }
  if (!saida) erros.push('--saida é obrigatório');
  if (erros.length) throw new ErroPdv(`Configuração inválida: ${erros.join('; ')}.`);
  const origem = prepararConexao(d.env[origemEnv]);
  const destino = prepararConexao(d.env[destinoEnv]);
  const sql = fileURLToPath(new URL('../verificar-restauracao-r5.sql', import.meta.url));
  const { compararRestauracao } = await import('../comparar-restauracao.mjs');
  await mkdir(saida, { recursive: true });
  const coletar = async (conn, nomeArquivo, rotulo) => {
    const r = await capturar(d.spawn, 'psql', ['-X', '-v', 'ON_ERROR_STOP=1', '--dbname', conn.dbname, '-f', sql], ambienteFilho(d.env, conn.env));
    if (r.code !== 0) throw new ErroPdv(`Snapshot do banco ${rotulo} falhou: ${descreverFalha('psql', r, conn.segredos)}`);
    await writeFile(join(saida, nomeArquivo), r.stdout);
    return r.stdout;
  };
  try {
    const a = await coletar(origem, 'origem.txt', 'de origem');
    const b = await coletar(destino, 'destino.txt', 'restaurado');
    const resultado = compararRestauracao(a, b);
    await writeFile(join(saida, 'resultado.json'), `${JSON.stringify(resultado, null, 2)}\n`);
    return resultado;
  } catch (e) {
    const resultado = { resultado: 'FAIL', erro: sanear(e?.message, [...origem.segredos, ...destino.segredos]) };
    await writeFile(join(saida, 'resultado.json'), `${JSON.stringify(resultado, null, 2)}\n`).catch(() => {});
    return resultado;
  }
}

// ---------------------------------------------------------------- CLI

const USO = `Uso: pdv-backup.mjs <executar|agendar|saude|restaurar|verificar> [opções]
  restaurar --arquivo <x.dump.age> --identidade <chave-privada-age> [--sem-manifesto]
  verificar --origem-env <VAR> --destino-env <VAR> --saida <pasta>`;

export async function principal(argv, env = process.env, deps = {}) {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      arquivo: { type: 'string' }, identidade: { type: 'string' }, 'sem-manifesto': { type: 'boolean' },
      'origem-env': { type: 'string' }, 'destino-env': { type: 'string' }, saida: { type: 'string' },
    },
  });
  const comando = positionals[0];
  if (!['executar', 'agendar', 'saude', 'restaurar', 'verificar'].includes(comando)) throw new ErroPdv(USO);
  const d = { ...deps, env };
  if (comando === 'verificar') {
    const r = await verificarRestauracao({ origemEnv: values['origem-env'], destinoEnv: values['destino-env'], saida: values.saida }, d);
    console.log(JSON.stringify(r, null, 2));
    return r.resultado === 'PASS' ? 0 : 1;
  }
  const cfg = lerConfiguracao(comando, env);
  if (comando === 'saude') {
    const r = avaliarSaude(await lerEstado(cfg.dir), new Date(), cfg.intervaloMin);
    console.log(r.ok ? `saudavel: ${r.motivo}` : `nao saudavel: ${r.motivo}`);
    return r.ok ? 0 : 1;
  }
  if (comando === 'executar') {
    try { await executarBackup(cfg, d); return 0; } catch (e) { if (e instanceof ErroPdv) return 1; throw e; }
  }
  if (comando === 'agendar') {
    const ac = new AbortController();
    const parar = () => ac.abort();
    process.once('SIGTERM', parar);
    process.once('SIGINT', parar);
    await agendar(cfg, { ...d, sinal: ac.signal });
    return 0;
  }
  const r = await restaurarBackup({ arquivo: values.arquivo, identidade: values.identidade, semManifesto: values['sem-manifesto'] }, cfg, d);
  console.log(JSON.stringify(r, null, 2));
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  principal(process.argv.slice(2)).then(
    codigo => { process.exitCode = codigo; },
    erro => {
      console.error(sanear(erro instanceof Error ? erro.message : String(erro), [process.env.DATABASE_URL, process.env.PDV_RESTAURACAO_DATABASE_URL]));
      process.exitCode = 1;
    },
  );
}
