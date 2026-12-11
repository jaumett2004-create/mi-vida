// Lo que hacen las mejores apps de hábitos, en cálculos:
//  · Fuerza del hábito (como Loop): sube con la constancia y no se hunde por fallar un día.
//  · Momento del día (como Habitify): mañana, tarde, noche o cuando sea.
//  · «Nunca falles dos veces» (James Clear): aviso si ayer no pudo ser.
//  · Qué día de la semana te cuesta más (como Way of Life).
import { today, addDays, weekStart, diffDays } from './dates.js';
import { pauseOn, skipped, doneIndex, toggleChallenge, setAmount } from './game.js';

export const WHEN = [
  { key: 'manana', name: 'Mañana', icon: '☀️', from: 5, to: 12 },
  { key: 'tarde', name: 'Tarde', icon: '🌤️', from: 12, to: 18 },
  { key: 'noche', name: 'Noche', icon: '🌙', from: 18, to: 29 },
  { key: '', name: 'Cuando sea', icon: '🕓' },
];
export const whenOf = (k) => WHEN.find((w) => w.key === (k || '')) ?? WHEN[3];

/** Momento del día ahora mismo ('manana' | 'tarde' | 'noche'). */
let NIGHT_H = 18; // a qué hora empieza la «Noche» (la elige cada persona en Ajustes)
export const setNightHour = (h) => (NIGHT_H = Number.isFinite(h) ? h : 18);
export function nowPart(h = new Date().getHours()) {
  return h >= 5 && h < 12 ? 'manana' : h >= 12 && h < NIGHT_H ? 'tarde' : 'noche';
}

/** Orden de los grupos: primero lo que toca ahora, luego «cuando sea» y después el resto en orden del día. */
export function whenOrder(part = nowPart()) {
  const seq = ['manana', 'tarde', 'noche'];
  const i = seq.indexOf(part);
  return [part, '', ...seq.slice(i + 1), ...seq.slice(0, i)];
}

/** Agrupa hábitos por momento del día: [{ when, list }] en el orden de arriba (sin grupos vacíos). */
export function groupByWhen(list, part = nowPart()) {
  return whenOrder(part)
    .map((k) => ({ when: whenOf(k), now: k === part, list: list.filter((c) => (c.when || '') === k) }))
    .filter((g) => g.list.length);
}

/** Día en que empieza a contar un hábito: cuando lo creaste (o tu primera marca, en los antiguos). */
export function startOf(state, ch) {
  if (ch.createdAt) return ch.createdAt > state.createdAt ? ch.createdAt : state.createdAt;
  let first = null;
  for (const c of state.completions) if (c.challengeId === ch.id && (!first || c.date < first)) first = c.date;
  return first && first > state.createdAt ? first : state.createdAt;
}

const neutralDay = (state, ch, d) => !!(state.freezeDays?.[d] || pauseOn(state, d) || skipped(state, ch.id, d));

/** Cuánto de un día cumpliste ese hábito (0…1). */
function valueOn(ch, e) {
  if (!e) return 0;
  if (ch.goal?.amount > 0) return Math.min(1, e.amount / ch.goal.amount);
  return 1;
}

export const AUTO_DAYS = 66; // media del estudio de Lally (UCL, 2010) para que un hábito sea automático

/**
 * Fuerza del hábito (0…1), con suavizado exponencial como Loop Habit Tracker:
 * cada día pesa un poco y los recientes más. Hecho a diario: ~80 % al mes, ~96 % a los dos meses.
 * Un día saltado, en pausa o con comodín no cambia nada. Los semanales se miden por semanas.
 * Devuelve { pct, series: [{date, pct}] (últimos `keep` días), reps (veces hecho), label }.
 */
export function strengthOf(state, ch, now = today(), { keep = 90, idx = doneIndex(state) } = {}) {
  const start = startOf(state, ch);
  let score = 0;
  let reps = 0;
  const series = [];
  if (ch.type === 'semanal') {
    const m = 0.5 ** (1 / 4); // ~80 % tras 6 semanas cumplidas
    const target = ch.target || 1;
    for (let ws = weekStart(start); ws <= now; ws = addDays(ws, 7)) {
      let n = 0;
      for (let i = 0; i < 7; i++) n += idx.get(addDays(ws, i))?.get(ch.id) ? 1 : 0;
      reps += n;
      const ended = addDays(ws, 6) < now;
      if (ended) score = score * m + Math.min(1, n / target) * (1 - m);
      else if (n >= target) score = score * m + (1 - m); // semana en curso: solo si ya la has cumplido
      series.push({ date: ws, pct: score });
    }
    return { pct: score, series: series.slice(-Math.ceil(keep / 7)), reps, label: labelOf(score) };
  }
  const m = 0.5 ** (1 / 13);
  for (let d = start; d <= now; d = addDays(d, 1)) {
    const e = idx.get(d)?.get(ch.id);
    const v = valueOn(ch, e);
    if (e) reps++;
    if (d === now && v < 1) {
      // hoy aún no ha terminado: no se descuenta
    } else if (!v && neutralDay(state, ch, d)) {
      // descanso: igual que ayer
    } else score = score * m + v * (1 - m);
    if (diffDays(d, now) < keep) series.push({ date: d, pct: score });
  }
  return { pct: score, series, reps, label: labelOf(score) };
}

export function labelOf(p) {
  return p >= 0.9 ? 'Automático' : p >= 0.7 ? 'Fuerte' : p >= 0.4 ? 'Formándose' : p > 0.05 ? 'Empezando' : 'Sin empezar';
}

/** «Nunca falles dos veces»: lo venías haciendo, ayer no pudo ser (y no era día libre) y hoy aún no. */
export function missedYesterday(state, ch, now = today(), idx = doneIndex(state)) {
  if (ch.type !== 'diario') return false;
  const y = addDays(now, -1);
  if (y < startOf(state, ch)) return false;
  if (valueOn(ch, idx.get(now)?.get(ch.id)) >= 1) return false;
  if (neutralDay(state, ch, y) || neutralDay(state, ch, now)) return false;
  if (valueOn(ch, idx.get(y)?.get(ch.id)) >= 1) return false;
  // solo si venías haciéndolo: el último día «que cuenta» antes de ayer, hecho (si no, avisar en todo agobia)
  let d = addDays(y, -1);
  for (let i = 0; i < 7 && d >= startOf(state, ch) && neutralDay(state, ch, d); i++) d = addDays(d, -1);
  return d >= startOf(state, ch) && valueOn(ch, idx.get(d)?.get(ch.id)) >= 1;
}

const DOW = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábados', 'domingos'];

/** % cumplido por día de la semana (últimas 12 semanas) y el día que más cuesta (si se nota). */
export function weekdayRates(state, ch, now = today(), idx = doneIndex(state)) {
  const made = Array(7).fill(0);
  const poss = Array(7).fill(0);
  const start = startOf(state, ch);
  for (let i = 1; i <= 84; i++) {
    const d = addDays(now, -i);
    if (d < start) break;
    if (neutralDay(state, ch, d)) continue;
    const k = (new Date(`${d}T12:00`).getDay() + 6) % 7;
    poss[k]++;
    made[k] += valueOn(ch, idx.get(d)?.get(ch.id)) >= 1 ? 1 : 0;
  }
  const rates = poss.map((p, i) => (p ? made[i] / p : null));
  const known = rates.map((r, i) => ({ r, i })).filter((x) => x.r !== null && poss[x.i] >= 3);
  let worst = null;
  if (known.length >= 4) {
    const avg = known.reduce((a, x) => a + x.r, 0) / known.length;
    const w = known.reduce((a, x) => (x.r < a.r ? x : a));
    if (avg - w.r >= 0.2) worst = { day: DOW[w.i], rate: w.r };
  }
  return { rates, worst };
}

/** Últimos `n` días de un hábito en cuadritos: 'done' | 'part' | 'skip' | 'off' | 'miss' | 'na' | 'today'. */
export function recentCells(state, ch, now = today(), n = 14, idx = doneIndex(state)) {
  const start = startOf(state, ch);
  const out = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = addDays(now, -i);
    const e = idx.get(d)?.get(ch.id);
    const v = valueOn(ch, e);
    let st;
    if (d < start) st = 'na';
    else if (v >= 1) st = 'done';
    else if (skipped(state, ch.id, d)) st = 'skip';
    else if (state.freezeDays?.[d] || pauseOn(state, d)) st = 'off';
    else if (v > 0) st = 'part';
    else if (d === now) st = 'today';
    else st = ch.type === 'diario' ? 'miss' : 'na';
    out.push({ date: d, st });
  }
  return out;
}

// ---------- Apuntar otro día (se te olvidó marcar ayer) ----------

export const PAST_DAYS = 3; // hasta cuántos días atrás se puede apuntar (ayer, anteayer y uno más)

/** ¿Se puede apuntar en esa fecha? Solo días pasados recientes y desde que existe la app. */
export function canMarkOn(state, date, now = today()) {
  return date < now && date >= addDays(now, -PAST_DAYS) && date >= state.createdAt;
}

/**
 * Lista de hábitos para apuntar en un día pasado, con su estado ese día:
 * 'done' hecho ese día · 'other' hecho otro día de esa semana (semanal de 1 vez) · 'todo' sin hacer.
 */
export function pastDayItems(state, date, idx = doneIndex(state)) {
  const ws = weekStart(date);
  return state.challenges
    .filter((c) => (c.type === 'diario' || c.type === 'semanal') && startOf(state, c) <= date)
    .map((c) => {
      const mine = idx.get(date)?.get(c.id);
      let st = mine && valueOn(c, mine) >= 1 ? 'done' : 'todo';
      if (st === 'todo' && c.type === 'semanal' && (c.target || 1) <= 1) {
        const other = state.completions.find((x) => x.challengeId === c.id && x.date >= ws && x.date <= addDays(ws, 6) && x.date !== date);
        if (other) st = 'other';
      }
      return { ch: c, st, skipped: skipped(state, c.id, date) };
    });
}

/** Marca o desmarca un hábito en un día pasado. Los de cantidad se apuntan completos. */
export function toggleOn(state, id, date, now = today()) {
  if (!canMarkOn(state, date, now)) return { refused: true };
  const ch = state.challenges.find((c) => c.id === id);
  if (!ch) return { refused: true };
  if (ch.goal?.amount > 0 && ch.type === 'diario') {
    const cur = state.completions.find((c) => c.challengeId === id && c.date === date);
    const r = setAmount(state, id, cur && cur.amount >= ch.goal.amount ? 0 : ch.goal.amount, date);
    return { done: !!r?.done, completion: r?.completion };
  }
  // semanal de 1 vez hecho otro día de esa semana: no se duplica
  if (ch.type === 'semanal' && (ch.target || 1) <= 1) {
    const ws = weekStart(date);
    const other = state.completions.find((x) => x.challengeId === id && x.date >= ws && x.date <= addDays(ws, 6) && x.date !== date);
    if (other) return { other: other.date };
  }
  const r = toggleChallenge(state, id, date);
  return r;
}
