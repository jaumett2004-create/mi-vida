// Calendario de hábitos ("año en píxeles") y estadísticas de cada hábito.
import { today, addDays, weekStart, diffDays } from './dates.js';
import { pauseOn, dailiesOn, skipped } from './game.js';

const doneOn = (state, ch, date) => {
  if (ch.type === 'diario' && ch.goal?.amount > 0) {
    const c = state.completions.find((x) => x.challengeId === ch.id && x.date === date);
    return !!c && (c.amount ?? 0) >= ch.goal.amount;
  }
  return state.completions.some((x) => x.challengeId === ch.id && x.date === date);
};

/** Cómo fue un día: cuántos de tus desafíos diarios hiciste. */
export function dayScore(state, date) {
  const dailies = dailiesOn(state, date);
  const n = dailies.filter((c) => doneOn(state, c, date)).length;
  return { n, total: dailies.length, frac: dailies.length ? n / dailies.length : 0 };
}

/** Nivel de color del 0 al 4 (0 = nada, 4 = casi todo o todo). */
export const level = (frac, n) => (n === 0 ? 0 : frac >= 0.85 ? 4 : frac >= 0.55 ? 3 : frac >= 0.3 ? 2 : 1);

/** Rejilla de semanas (de lunes a domingo) que termina en la semana actual. */
export function yearGrid(state, now = today(), weeks = 53) {
  const end = addDays(weekStart(now), 6);
  const start = addDays(weekStart(now), -(weeks - 1) * 7);
  const out = [];
  for (let w = 0; w < weeks; w++) {
    const col = [];
    for (let d = 0; d < 7; d++) {
      const date = addDays(start, w * 7 + d);
      const future = date > now;
      const before = date < state.createdAt;
      const s = future || before ? { n: 0, total: 0, frac: 0 } : dayScore(state, date);
      col.push({ date, ...s, level: future || before ? -1 : level(s.frac, s.n), paused: !!pauseOn(state, date), frozen: !!state.freezeDays?.[date] });
    }
    out.push(col);
  }
  return { weeks: out, start, end };
}

/** Racha, mejor racha y % de un hábito (diario por días; semanal por semanas). */
export function habitStats(state, ch, now = today()) {
  const neutral = (d) => !!(state.freezeDays?.[d] || pauseOn(state, d));
  if (ch.type === 'semanal') {
    const target = ch.target || 1;
    const met = (ws) => state.completions.filter((c) => c.challengeId === ch.id && c.date >= ws && c.date <= addDays(ws, 6)).length >= target;
    const thisWs = weekStart(now);
    let streak = 0;
    let ws = met(thisWs) ? thisWs : addDays(thisWs, -7);
    while (ws >= weekStart(state.createdAt) && met(ws)) {
      streak++;
      ws = addDays(ws, -7);
    }
    let best = 0;
    let run = 0;
    for (let w = weekStart(state.createdAt); w <= thisWs; w = addDays(w, 7)) {
      run = met(w) ? run + 1 : 0;
      best = Math.max(best, run);
    }
    const strip = [];
    for (let i = 11; i >= 0; i--) {
      const w = addDays(thisWs, -7 * i);
      strip.push({ date: w, done: met(w), na: addDays(w, 6) < state.createdAt });
    }
    const counted = strip.filter((s) => !s.na && s.date < thisWs);
    return { unit: 'semanas', streak, best, pct: counted.length ? counted.filter((s) => s.done).length / counted.length : null, strip };
  }
  // diario (un día saltado de este hábito tampoco rompe su racha)
  const neutralD = (x) => neutral(x) || skipped(state, ch.id, x);
  let d = doneOn(state, ch, now) ? now : addDays(now, -1);
  let streak = 0;
  while (d >= state.createdAt) {
    if (doneOn(state, ch, d)) streak++;
    else if (!neutralD(d)) break;
    d = addDays(d, -1);
  }
  let best = 0;
  let run = 0;
  for (let x = state.createdAt; x <= now; x = addDays(x, 1)) {
    if (doneOn(state, ch, x)) best = Math.max(best, ++run);
    else if (!neutralD(x) && x < now) run = 0;
  }
  const strip = [];
  for (let i = 29; i >= 0; i--) {
    const x = addDays(now, -i);
    strip.push({ date: x, done: doneOn(state, ch, x), na: x < state.createdAt, paused: neutralD(x) });
  }
  const counted = strip.filter((s) => !s.na && !s.paused);
  return { unit: 'días', streak, best, pct: counted.length ? counted.filter((s) => s.done).length / counted.length : null, strip };
}

/** Resumen del año: días con algo hecho, días perfectos y media. */
export function yearSummary(state, now = today()) {
  let days = 0;
  let any = 0;
  let perfect = 0;
  let sum = 0;
  for (let d = state.createdAt; d <= now && diffDays(d, now) < 366; d = addDays(d, 1)) {
    if (pauseOn(state, d)) continue;
    const s = dayScore(state, d);
    days++;
    sum += s.frac;
    if (s.n) any++;
    if (s.total && s.n === s.total) perfect++;
  }
  return { days, any, perfect, avg: days ? sum / days : 0 };
}

/**
 * Puntitos de un hábito entre dos fechas: un estado por día.
 *  'done' (hecho) · 'miss' (fallado) · 'part' (algo, sin llegar a la meta) · 'off' (pausa o comodín) · 'skip' (saltado)
 *  'future' (aún no ha llegado) · 'na' (antes de empezar a usar la app)
 * En los semanales, un día sin marca no es un fallo (solo cuenta la semana).
 */
export function habitDots(state, ch, from, to, now = today()) {
  const out = [];
  for (let d = from; d <= to; d = addDays(d, 1)) {
    let st;
    if (d > now) st = 'future';
    else if (d < state.createdAt) st = 'na';
    else if (doneOn(state, ch, d)) st = 'done';
    else if (skipped(state, ch.id, d)) st = 'skip';
    else if (state.freezeDays?.[d]) st = 'frozen';
    else if (pauseOn(state, d)) st = 'off';
    else if (ch.type === 'diario' && ch.goal?.amount > 0 && state.completions.some((x) => x.challengeId === ch.id && x.date === d)) st = 'part';
    else st = ch.type === 'diario' ? (d === now ? 'future' : 'miss') : 'na';
    out.push({ date: d, st });
  }
  return out;
}

/** Cuántas veces se hizo un hábito semanal en la semana de `date` (y su meta). */
export function weekCountOf(state, ch, date) {
  const ws = weekStart(date);
  const n = state.completions.filter((c) => c.challengeId === ch.id && c.date >= ws && c.date <= addDays(ws, 6)).length;
  return { n, target: ch.target || 1 };
}

/** Racha de días seguidos que cumplen algo (si hoy aún no, cuenta desde ayer). */
export function dayStreak(dates, now = today()) {
  const set = new Set(dates);
  let d = set.has(now) ? now : addDays(now, -1);
  let n = 0;
  while (set.has(d)) {
    n++;
    d = addDays(d, -1);
  }
  return n;
}

/** Racha de semanas seguidas con al menos un día (para el entreno: no hace falta entrenar a diario). */
export function weekStreak(dates, now = today()) {
  const weeks = new Set(dates.map((d) => weekStart(d)));
  let w = weeks.has(weekStart(now)) ? weekStart(now) : addDays(weekStart(now), -7);
  let n = 0;
  while (weeks.has(w)) {
    n++;
    w = addDays(w, -7);
  }
  return n;
}

// ---------- Mes por colores (tabla tipo Franklin) ----------
/** Tramo de color de un día según lo cumplido: perfecto, ≥80 %, ≥50 %, algo o nada. */
export function tierOf(s) {
  if (!s.total) return 'none';
  if (s.n >= s.total) return 'perfect';
  if (s.frac >= 0.8) return 'p80';
  if (s.frac >= 0.5) return 'p50';
  return s.n > 0 ? 'low' : 'zero';
}

/** Días de un mes ('aaaa-mm') con su tramo de color y un resumen. */
export function monthGrid(state, month, now = today()) {
  const [y, m] = month.split('-').map(Number);
  const n = new Date(y, m, 0).getDate();
  const days = [];
  const count = { perfect: 0, p80: 0, p50: 0, low: 0, zero: 0 };
  let sum = 0;
  let counted = 0;
  for (let i = 1; i <= n; i++) {
    const date = `${month}-${String(i).padStart(2, '0')}`;
    let tier;
    let s = { n: 0, total: 0, frac: 0 };
    if (date > now) tier = 'future';
    else if (date < state.createdAt) tier = 'na';
    else if (state.freezeDays?.[date]) tier = 'frozen';
    else if (pauseOn(state, date)) tier = 'paused';
    else {
      s = dayScore(state, date);
      tier = tierOf(s);
      // hoy aún no ha acabado: si va a medias no se pinta como «nada»
      if (date === now && tier === 'zero') tier = 'today';
      if (count[tier] !== undefined && date !== now) {
        count[tier]++;
        sum += s.frac;
        counted++;
      }
    }
    days.push({ date, day: i, ...s, tier });
  }
  return { days, lead: (new Date(y, m - 1, 1).getDay() + 6) % 7, count, avg: counted ? sum / counted : 0, counted };
}
