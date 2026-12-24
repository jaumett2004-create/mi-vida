// Nota del día (0-100): mezcla hábitos, foco/estudio, entreno y sueño.
// Pesos y objetivos de serie (se cambian en Ajustes):
//   hábitos 40 % · foco 25 % (objetivo 120 min) · entreno 20 % (objetivo 45 min) · sueño 15 % (objetivo 8 h)
import { dayScore } from './habits.js';
import { uses } from './store.js';

export const SCORE_DEFAULT = {
  weights: { habitos: 40, foco: 25, entreno: 20, sueno: 15 },
  goals: { focoMin: 120, entrenoMin: 45, suenoH: 8 },
};

export const PARTS = [
  { key: 'habitos', name: 'Hábitos', icon: '✅' },
  { key: 'foco', name: 'Foco / estudio', icon: '📚' },
  { key: 'entreno', name: 'Entreno', icon: '🏋️' },
  { key: 'sueno', name: 'Sueño', icon: '😴' },
];

/** Apartado del que sale cada parte (los hábitos no se pueden apagar). */
const MOD = { foco: 'estudios', entreno: 'entreno', sueno: 'sueno' };
/** Partes que cuentan: las de los apartados que usas. Lo apagado reparte sus puntos entre el resto. */
export const activeParts = (state) => PARTS.filter((p) => !MOD[p.key] || uses(state, MOD[p.key]));

export function scoreCfg(state) {
  const c = state.settings?.score || {};
  return { weights: { ...SCORE_DEFAULT.weights, ...(c.weights || {}) }, goals: { ...SCORE_DEFAULT.goals, ...(c.goals || {}) } };
}

/** Los pesos de esas partes en % enteros que suman justo 100 (lo que falta por redondear va a los que más se quedaron cortos). */
export function split100(weights, keys) {
  const raw = keys.map((k) => Math.max(0, +weights[k] || 0));
  const tot = raw.reduce((a, b) => a + b, 0);
  const ex = raw.map((v) => (tot ? (v / tot) * 100 : 100 / keys.length));
  const out = ex.map(Math.floor);
  const order = ex.map((v, i) => [v - out[i], i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
  for (let n = 100 - out.reduce((a, b) => a + b, 0), i = 0; n > 0; n--, i++) out[order[i % order.length][1]]++;
  return Object.fromEntries(keys.map((k, i) => [k, out[i]]));
}

/** Nota de un día: { score, parts: { habitos: { frac, pts, max, detail }, … } } */
export function noteOfDay(state, date) {
  const { weights: saved, goals } = scoreCfg(state);
  const weights = Object.fromEntries(activeParts(state).map((p) => [p.key, +saved[p.key] || 0]));
  let total = Object.values(weights).reduce((a, b) => a + b, 0);
  if (!total) total = weights.habitos = 1; // solo contaban cosas apagadas: quedan los hábitos
  const hs = dayScore(state, date);
  const focusMin = state.atpl.sessions.filter((s) => s.date === date).reduce((a, s) => a + s.minutes, 0);
  const trainMin = state.workouts.filter((w) => w.date === date).reduce((a, w) => a + (+w.minutes || 0), 0);
  const sleep = +state.log[date]?.sleep || 0;
  const frac = {
    habitos: hs.total ? hs.n / hs.total : 0,
    foco: goals.focoMin > 0 ? Math.min(1, focusMin / goals.focoMin) : 0,
    entreno: goals.entrenoMin > 0 ? Math.min(1, trainMin / goals.entrenoMin) : 0,
    sueno: goals.suenoH > 0 ? Math.min(1, sleep / goals.suenoH) : 0,
  };
  const detail = {
    habitos: `${hs.n} de ${hs.total} hábitos`,
    foco: `${focusMin} de ${goals.focoMin} min`,
    entreno: `${trainMin} de ${goals.entrenoMin} min`,
    sueno: sleep ? `${sleep} de ${goals.suenoH} h` : 'sin apuntar',
  };
  const mins = { foco: focusMin, entreno: trainMin, sueno: sleep * 60 };
  const parts = {};
  let score = 0;
  for (const p of PARTS) {
    const max = ((+weights[p.key] || 0) / total) * 100;
    const pts = frac[p.key] * max;
    parts[p.key] = { frac: frac[p.key], pts, max, detail: detail[p.key], mins: mins[p.key] || 0 };
    score += pts;
  }
  return { score: Math.round(score), parts };
}

/** Los puntos de cada parte en números enteros que suman justo la nota (y sus topes, 100). */
export function wholePoints(nd, keys) {
  const max = split100(Object.fromEntries(keys.map((k) => [k, nd.parts[k].max])), keys);
  const raw = keys.map((k) => nd.parts[k].pts);
  const pts = Object.fromEntries(keys.map((k, i) => [k, Math.min(max[k], Math.floor(raw[i] + 1e-9))]));
  const order = keys.map((k, i) => [raw[i] - pts[k], k]).sort((a, b) => b[0] - a[0]).map(([, k]) => k);
  let left = nd.score - Object.values(pts).reduce((a, b) => a + b, 0);
  for (const pass of [1, 0]) // primero a las que ya tienen algo: 0 minutos son 0 puntos
    for (const k of order) if (left > 0 && pts[k] < max[k] && (!pass || nd.parts[k].pts > 0)) pts[k]++, left--;
  return { pts, max };
}

/** Color de la nota (para el calendario): 0 nada · 1 flojo · 2 regular · 3 bien · 4 muy bien. */
export const scoreLevel = (s) => (s <= 0 ? 0 : s < 35 ? 1 : s < 60 ? 2 : s < 80 ? 3 : 4);
