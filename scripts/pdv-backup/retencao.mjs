// Retenção GFS (horários / diários / semanais) do serviço pdv-backup. Funções puras, sem I/O.
// Dia, hora e semana são calculados em America/Sao_Paulo.

export const FUSO = 'America/Sao_Paulo';
export const POLITICA_PADRAO = Object.freeze({ horarios: 48, diarios: 14, semanais: 8 });
export const LIMITE_PARCIAL_MS = 6 * 60 * 60 * 1000;

/** Nome de banco seguro para compor nome de arquivo. */
export function bancoParaArquivo(banco) {
  return String(banco).replace(/[^A-Za-z0-9_]/g, '_');
}

function dois(n) { return String(n).padStart(2, '0'); }

/** AAAAMMDDTHHMMSSZ (UTC). */
export function carimbo(data) {
  const d = data instanceof Date ? data : new Date(data);
  return `${d.getUTCFullYear()}${dois(d.getUTCMonth() + 1)}${dois(d.getUTCDate())}T${dois(d.getUTCHours())}${dois(d.getUTCMinutes())}${dois(d.getUTCSeconds())}Z`;
}

export function nomeBackup(banco, data) {
  return `pdv-${bancoParaArquivo(banco)}-${carimbo(data)}.dump.age`;
}

function escaparRegex(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

/** Padrão exato dos backups do mesmo banco; grupo 1 é o carimbo. */
export function padraoBackup(banco, sufixo = '') {
  return new RegExp(`^pdv-${escaparRegex(bancoParaArquivo(banco))}-(\\d{8}T\\d{6}Z)\\.dump\\.age${escaparRegex(sufixo)}$`);
}

/** Instante UTC do carimbo, ou null se for inválido (ex.: mês 13). */
export function instanteDoCarimbo(texto) {
  const m = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z$/.exec(texto);
  if (!m) return null;
  const [a, mes, d, h, mi, s] = m.slice(1).map(Number);
  const data = new Date(Date.UTC(a, mes - 1, d, h, mi, s));
  if (data.getUTCFullYear() !== a || data.getUTCMonth() !== mes - 1 || data.getUTCDate() !== d || data.getUTCHours() !== h) return null;
  return data;
}

const formatador = new Intl.DateTimeFormat('en-CA', {
  timeZone: FUSO, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit',
});

export function partesSaoPaulo(data) {
  const p = Object.fromEntries(formatador.formatToParts(data).map(x => [x.type, x.value]));
  return { ano: Number(p.year), mes: Number(p.month), dia: Number(p.day), hora: Number(p.hour) % 24 };
}

export function chaveHora(data) {
  const p = partesSaoPaulo(data);
  return `${p.ano}-${dois(p.mes)}-${dois(p.dia)}T${dois(p.hora)}`;
}
export function chaveDia(data) {
  const p = partesSaoPaulo(data);
  return `${p.ano}-${dois(p.mes)}-${dois(p.dia)}`;
}
/** Semana ISO 8601 (segunda a domingo) do dia local de São Paulo. */
export function chaveSemana(data) {
  const p = partesSaoPaulo(data);
  const d = new Date(Date.UTC(p.ano, p.mes - 1, p.dia));
  const diaSemana = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - diaSemana); // quinta-feira da semana
  const inicioAno = Date.UTC(d.getUTCFullYear(), 0, 1);
  const semana = Math.ceil(((d.getTime() - inicioAno) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${dois(semana)}`;
}

export function validarPolitica(politica) {
  for (const k of ['horarios', 'diarios', 'semanais']) {
    if (!Number.isInteger(politica?.[k]) || politica[k] < 0 || politica[k] > 10000) throw new Error(`Política de retenção inválida: ${k}`);
  }
  return politica;
}

/**
 * Seleciona o que manter e o que apagar.
 * @param {{nomes: string[], banco: string, politica: {horarios:number,diarios:number,semanais:number}, agora?: Date}} entrada
 * Só entram na decisão os nomes que casam exatamente com o padrão do banco; os demais não aparecem em `manter` nem em `apagar`.
 * Em cada janela (hora, dia, semana) vale o backup mais recente; contam-se as N janelas mais recentes que têm backup.
 * O backup mais recente é sempre mantido.
 */
export function selecionarRetencao({ nomes, banco, politica }) {
  validarPolitica(politica);
  const re = padraoBackup(banco);
  const itens = [];
  for (const nome of nomes) {
    const m = re.exec(nome);
    if (!m) continue;
    const instante = instanteDoCarimbo(m[1]);
    if (instante) itens.push({ nome, instante });
  }
  itens.sort((a, b) => b.instante - a.instante || (a.nome < b.nome ? 1 : -1)); // mais recente primeiro
  const manter = new Set();
  if (itens.length > 0) manter.add(itens[0].nome);
  const escolher = (chave, limite) => {
    const vistas = new Set();
    for (const it of itens) {
      const k = chave(it.instante);
      if (vistas.has(k)) continue;
      if (vistas.size >= limite) break;
      vistas.add(k);
      manter.add(it.nome);
    }
  };
  escolher(chaveHora, politica.horarios);
  escolher(chaveDia, politica.diarios);
  escolher(chaveSemana, politica.semanais);
  return {
    manter: itens.filter(i => manter.has(i.nome)).map(i => i.nome),
    apagar: itens.filter(i => !manter.has(i.nome)).map(i => i.nome),
  };
}

/** Arquivos `.partial` do mesmo banco com mais de `limiteMs` desde a última modificação. */
export function parciaisOrfaos({ arquivos, banco, agora, limiteMs = LIMITE_PARCIAL_MS }) {
  const re = padraoBackup(banco, '.partial');
  return arquivos.filter(a => re.test(a.nome) && agora.getTime() - a.mtimeMs > limiteMs).map(a => a.nome);
}
