// Sueño y rendimiento: compara los días que duermes bien con los que duermes poco.
//
// log[día].sleep = horas dormidas la noche ANTERIOR a ese día (lo que contestas por la mañana).
// Para cada día con sueño apuntado (y ya terminado) se mira: % de hábitos hechos, minutos de
// foco (estudio/trabajo), energía (1-5) y la nota del día SIN la parte del sueño (para no hacer trampa).
import { addDays } from './dates.js';
import { noteOfDay } from './dayscore.js';
import { dayScore } from './habits.js';

export const SLEEP_TH = 7; // horas: "dormir bien" a partir de aquí
export const MIN_DAYS = 6; // días con sueño apuntado para empezar a sacar conclusiones
const MIN_GROUP = 2; // días como mínimo en cada lado de la comparación

export const BUCKETS = [
  { key: 'lt6', name: 'menos de 6 h', test: (h) => h < 6 },
  { key: '6-7', name: '6–7 h', test: (h) => h >= 6 && h < 7 },
  { key: '7-8', name: '7–8 h', test: (h) => h >= 7 && h < 8 },
  { key: '8+', name: '8 h o más', test: (h) => h >= 8 },
];

const avg = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

/** Lo que se mide de un día. */
export function dayMetrics(state, date) {
  const hs = dayScore(state, date);
  const note = noteOfDay(state, date);
  const sl = note.parts.sueno;
  const rest = 100 - sl.max;
  return {
    date,
    sleep: +state.log[date]?.sleep || 0,
    habits: hs.total ? (hs.n / hs.total) * 100 : null,
    focus: state.atpl.sessions.filter((s) => s.date === date).reduce((a, s) => a + s.minutes, 0),
    energy: +state.log[date]?.energy || null,
    score: rest > 0 ? ((note.score - sl.pts) / rest) * 100 : null,
  };
}

/** Días con sueño apuntado en los últimos `days` días (sin contar hoy, que aún no ha terminado). */
export function sleepDays(state, now, days = 60) {
  const out = [];
  for (let i = 1; i <= days; i++) {
    const d = addDays(now, -i);
    if (+state.log[d]?.sleep > 0) out.push(dayMetrics(state, d));
  }
  return out;
}

function group(rows) {
  const pick = (k) => rows.map((r) => r[k]).filter((v) => v !== null && v !== undefined);
  return { n: rows.length, sleep: avg(pick('sleep')), habits: avg(pick('habits')), focus: avg(pick('focus')), energy: avg(pick('energy')), nEnergy: pick('energy').length, score: avg(pick('score')) };
}

const r0 = (x) => Math.round(x);

/**
 * Conclusiones: { ready, n, need, th, good, bad, best, lines: [{ icon, text, kind: 'up'|'down'|'same' }] }
 */
export function sleepInsights(state, now, { days = 60 } = {}) {
  const rows = sleepDays(state, now, days);
  const base = { ready: false, n: rows.length, need: MIN_DAYS, lines: [] };
  if (rows.length < MIN_DAYS) return base;
  // umbral: 7 h; si casi siempre duermes más (o menos), se usa tu mediana
  let th = SLEEP_TH;
  const split = (t) => [rows.filter((r) => r.sleep >= t), rows.filter((r) => r.sleep < t)];
  let [hi, lo] = split(th);
  if (hi.length < MIN_GROUP || lo.length < MIN_GROUP) {
    const sorted = rows.map((r) => r.sleep).sort((a, b) => a - b);
    th = sorted[Math.floor(sorted.length / 2)];
    [hi, lo] = split(th);
    if (hi.length < MIN_GROUP || lo.length < MIN_GROUP) return { ...base, ready: true, even: true, avg: avg(rows.map((r) => r.sleep)), lines: [{ icon: '😴', kind: 'same', text: `Duermes casi siempre lo mismo (unas ${fmtH(avg(rows.map((r) => r.sleep)))}), así que aún no se puede comparar.` }] };
  }
  const good = group(hi);
  const bad = group(lo);
  const thTxt = `${fmtH(th)} o más`;
  const lines = [];
  // hábitos
  if (good.habits !== null && bad.habits !== null) {
    const d = good.habits - bad.habits;
    lines.push(
      Math.abs(d) < 5
        ? { icon: '✅', kind: 'same', text: `Tus hábitos van igual duermas lo que duermas (${r0(good.habits)} % frente a ${r0(bad.habits)} %).` }
        : { icon: '✅', kind: d > 0 ? 'up' : 'down', text: `Los días que duermes ${thTxt} completas el ${r0(good.habits)} % de tus hábitos; si duermes menos, el ${r0(bad.habits)} %.` },
    );
  }
  // foco
  {
    const d = good.focus - bad.focus;
    if (good.focus + bad.focus >= 10)
      lines.push(
        Math.abs(d) < 10
          ? { icon: '🎯', kind: 'same', text: `Tus minutos de foco casi no cambian (${r0(good.focus)} frente a ${r0(bad.focus)} min).` }
          : { icon: '🎯', kind: d > 0 ? 'up' : 'down', text: `Durmiendo ${thTxt} haces ${r0(Math.abs(d))} min ${d > 0 ? 'más' : 'menos'} de foco al día (${r0(good.focus)} frente a ${r0(bad.focus)}).` },
      );
  }
  // energía
  if (good.nEnergy >= MIN_GROUP && bad.nEnergy >= MIN_GROUP) {
    const d = good.energy - bad.energy;
    lines.push(
      Math.abs(d) < 0.3
        ? { icon: '⚡', kind: 'same', text: `Tu energía es parecida (${fmt1(good.energy)} frente a ${fmt1(bad.energy)} sobre 5).` }
        : { icon: '⚡', kind: d > 0 ? 'up' : 'down', text: `Tu energía: ${fmt1(good.energy)} sobre 5 cuando duermes ${thTxt}, ${fmt1(bad.energy)} cuando duermes menos.` },
    );
  }
  // nota del día (sin la parte del sueño)
  if (good.score !== null && bad.score !== null) {
    const d = good.score - bad.score;
    if (Math.abs(d) >= 4) lines.push({ icon: '⭐', kind: d > 0 ? 'up' : 'down', text: `Tu nota del día (sin contar el sueño) es ${r0(Math.abs(d))} puntos ${d > 0 ? 'más alta' : 'más baja'} cuando duermes ${thTxt}.` });
  }
  // mejor rango
  let best = null;
  for (const b of BUCKETS) {
    const rs = rows.filter((r) => b.test(r.sleep));
    if (rs.length < MIN_GROUP) continue;
    const g = group(rs);
    if (g.score !== null && (!best || g.score > best.score)) best = { ...b, score: g.score, n: rs.length };
  }
  const bucketsWithData = BUCKETS.filter((b) => rows.filter((r) => b.test(r.sleep)).length >= MIN_GROUP).length;
  if (best && bucketsWithData >= 2) lines.push({ icon: '🏆', kind: 'up', text: `Tus mejores días llegan después de dormir ${best.name} (nota media ${r0(best.score)}).` });
  return { ready: true, n: rows.length, th, good, bad, best, lines };
}

/** Una frase corta para enseñar justo después de apuntar el sueño. */
export function sleepTip(state, now, hours) {
  const ins = sleepInsights(state, now);
  if (!ins.ready) {
    const left = Math.max(0, ins.need - ins.n);
    return left > 0 ? `Apunta tu sueño ${left} ${left === 1 ? 'día' : 'días'} más y empezaré a decirte cómo te afecta.` : '';
  }
  if (ins.even) return ins.lines[0]?.text || '';
  const main = ins.lines.find((l) => l.kind !== 'same') || ins.lines[0];
  if (!main) return '';
  const low = hours > 0 && hours < ins.th;
  return low ? `Hoy vas corto de sueño. Ojo: ${lowerFirst(main.text)}` : main.text;
}

const lowerFirst = (s) => s.charAt(0).toLowerCase() + s.slice(1);
const fmt1 = (x) => String(Math.round(x * 10) / 10).replace('.', ',');
export const fmtH = (h) => `${fmt1(h)} h`;
