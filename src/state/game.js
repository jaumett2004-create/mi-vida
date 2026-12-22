import { today, addDays, weekStart, dayOfYear, diffDays, shortDate } from './dates.js';
import { uid } from './store.js';
import { routineProgress } from './routines.js';
export const TYPES = [
  { key: 'diario', name: 'Diarios', single: 'Diario' },
  { key: 'semanal', name: 'Semanales', single: 'Semanal' },
  { key: 'epico', name: 'Épicos', single: 'Épico' },
  { key: 'dejar', name: 'A dejar', single: 'A dejar' },
];

// ---------- Rachas con perdón ----------
// Un día está "cumplido" si llegas al mínimo de hábitos diarios (de serie, el 80 %).
// Cada semana completa sin fallar gana 1 comodín (máximo 2). Si fallas un día y tienes
// comodín, se gasta solo y la racha sigue; ese día queda marcado con 🧊.

export const FREEZE_MAX = 2; // como mucho puedes guardar 2
export const STREAK_MIN = 0.8; // mínimo de hábitos del día para que cuente
export const streakMin = (state) => Math.min(1, Math.max(0.05, state.settings?.streak?.min ?? STREAK_MIN));

export const PAUSE_REASONS = [
  { key: 'vacaciones', name: 'Vacaciones', icon: '🏖️' },
  { key: 'enfermedad', name: 'Enfermedad', icon: '🤒' },
  { key: 'otro', name: 'Descanso', icon: '🛋️' },
];

/** ¿Ese día estaba en modo vacaciones o enfermedad? */
export const pauseOn = (state, date) => (state.pauses || []).find((p) => date >= p.from && date <= p.to) ?? null;

/** Un día "neutro" no suma a la racha pero tampoco la rompe. */
export const neutral = (state, d) => !!(state.freezeDays?.[d] || pauseOn(state, d));

/** ¿Ese hábito se saltó ese día? (día libre de un hábito suelto: no suma ni resta) */
export const skipped = (state, chId, date) => !!state.skips?.[date]?.[chId];

/** Hábitos diarios que cuentan ese día (los saltados no cuentan). */
export const dailiesOn = (state, date) => state.challenges.filter((c) => c.type === 'diario' && !skipped(state, c.id, date));

/** Índice rápido: fecha → (hábito → { n, amount }). */
export function doneIndex(state) {
  const idx = new Map();
  for (const c of state.completions) {
    if (!idx.has(c.date)) idx.set(c.date, new Map());
    const m = idx.get(c.date);
    const e = m.get(c.challengeId) || { n: 0, amount: 0 };
    e.n++;
    e.amount += +c.amount || 0;
    m.set(c.challengeId, e);
  }
  return idx;
}

/** ¿Día cumplido? (llega al mínimo de hábitos diarios; si no hay diarios, basta con uno hecho) */
export function dayOk(state, date, idx = doneIndex(state)) {
  const m = idx.get(date);
  if (!m) return false;
  const dailies = dailiesOn(state, date);
  if (!dailies.length) return m.size > 0;
  const n = dailies.filter((c) => {
    const e = m.get(c.id);
    if (!e) return false;
    return c.goal?.amount > 0 ? e.amount >= c.goal.amount : true;
  }).length;
  return n / dailies.length >= streakMin(state) - 1e-9;
}

export function streakOf(state, now = today()) {
  const idx = doneIndex(state);
  let d = dayOk(state, now, idx) ? now : addDays(now, -1);
  let n = 0;
  while (d >= state.createdAt) {
    if (dayOk(state, d, idx)) n++;
    else if (!neutral(state, d)) break;
    d = addDays(d, -1);
  }
  return n;
}

/** Cada semana completa (lunes a domingo) con todos los días cumplidos gana 1 comodín (máx. 2). */
export function awardFreezes(state, now = today()) {
  state.freezeWeeks ??= {};
  const idx = doneIndex(state);
  let won = 0;
  const first = weekStart(state.createdAt) < state.createdAt ? addDays(weekStart(state.createdAt), 7) : weekStart(state.createdAt);
  for (let ws = first; addDays(ws, 6) < now; ws = addDays(ws, 7)) {
    if (state.freezeWeeks[ws]) continue;
    let perfect = true;
    for (let i = 0; i < 7 && perfect; i++) {
      const d = addDays(ws, i);
      if (!dayOk(state, d, idx) && !pauseOn(state, d)) perfect = false;
    }
    if (!perfect) continue;
    state.freezeWeeks[ws] = true;
    if ((state.freezes || 0) < FREEZE_MAX) {
      state.freezes = (state.freezes || 0) + 1;
      won++;
    }
  }
  return won;
}

/**
 * Al abrir la app: si ayer (o algunos días) no llegaste al mínimo y tienes comodines
 * suficientes para tapar todo el hueco, se gastan solos y la racha sigue. Devuelve cuántos se usaron.
 */
export function useFreezes(state, now = today()) {
  const idx = doneIndex(state);
  let before = null;
  for (let d = addDays(now, -1); d >= state.createdAt; d = addDays(d, -1)) {
    if (dayOk(state, d, idx)) {
      before = d;
      break;
    }
    if (diffDays(d, now) > 60) break;
  }
  if (!before || !state.freezes) return 0;
  const missing = [];
  for (let d = addDays(now, -1); d > before; d = addDays(d, -1)) if (!dayOk(state, d, idx) && !neutral(state, d)) missing.push(d);
  if (!missing.length || missing.length > state.freezes) return 0;
  for (const d of missing) state.freezeDays[d] = true;
  state.freezes -= missing.length;
  return missing.length;
}
/** Empieza una pausa desde hoy hasta "to" (incluido). */
export function startPause(state, { to, reason = 'vacaciones' }, now = today()) {
  endPause(state, now);
  state.pauses.push({ id: uid('pa'), from: now, to: to < now ? now : to, reason });
}

/** Termina la pausa activa: hoy ya cuenta como un día normal. */
export function endPause(state, now = today()) {
  const p = pauseOn(state, now);
  if (!p) return;
  if (p.from >= now) state.pauses = state.pauses.filter((x) => x !== p);
  else p.to = addDays(now, -1);
}

/** Todo lo que se muestra en pantalla, calculado a partir del estado. */
export function derive(state, now = today()) {
  const dailies = dailiesOn(state, now);
  const doneToday = dailies.filter((c) => isDone(state, c, now)).length;
  return {
    streak: streakOf(state, now),
    doneToday,
    dailyCount: dailies.length,
    totalDone: state.completions.length,
    pause: pauseOn(state, now),
    freezes: state.freezes || 0,
  };
}

/** La marca de un desafío en su periodo actual (hoy, esta semana o para siempre). */
export function completionFor(state, challenge, now = today()) {
  if (challenge.type === 'dejar') return null; // los hábitos a dejar no se marcan: cuentan días
  const from = challenge.type === 'diario' ? now : challenge.type === 'semanal' ? weekStart(now) : '0000-00-00';
  for (let i = state.completions.length - 1; i >= 0; i--) {
    const c = state.completions[i];
    if (c.challengeId === challenge.id && c.date >= from && c.date <= now) return c;
  }
  return null;
}

/** Veces que se ha hecho un desafío semanal esta semana. */
export function weekCount(state, ch, now = today()) {
  const ws = weekStart(now);
  return state.completions.filter((c) => c.challengeId === ch.id && c.date >= ws && c.date <= now).length;
}

/** Progreso de un desafío con meta: { done, goal, unit } o null si es de "hecho / no hecho". */
export function progressOf(state, ch, now = today()) {
  if (ch.type === 'semanal' && (ch.target || 1) > 1) return { done: weekCount(state, ch, now), goal: ch.target, unit: 'esta semana' };
  if (ch.type === 'diario' && ch.goal?.amount > 0) {
    const c = state.completions.find((x) => x.challengeId === ch.id && x.date === now);
    return { done: c?.amount ?? 0, goal: ch.goal.amount, unit: ch.goal.unit || '' };
  }
  return null;
}

export function isDone(state, ch, now = today()) {
  if (ch.type === 'dejar') return false;
  const p = progressOf(state, ch, now);
  return p ? p.done >= p.goal : !!completionFor(state, ch, now);
}

/** Apunta la cantidad de hoy en un desafío con cantidad (p. ej. 12 de 20 páginas). */
export function setAmount(state, id, amount, now = today()) {
  const ch = state.challenges.find((c) => c.id === id);
  if (!ch?.goal?.amount) return null;
  state.completions = state.completions.filter((c) => !(c.challengeId === id && c.date === now));
  const a = Math.max(0, +amount || 0);
  if (!a) return { done: false, amount: 0 };
  const frac = Math.min(1, a / ch.goal.amount);
  const c = { id: uid('c'), challengeId: ch.id, title: ch.title, type: ch.type, date: now, amount: a };
  state.completions.push(c);
  return { done: frac >= 1, amount: a, completion: c };
}

// ---------- Acciones ----------

/**
 * Marca o desmarca un desafío.
 * Devuelve { done } o { locked: fecha } si se hizo otro día y ya no se puede desmarcar.
 */
export function toggleChallenge(state, id, now = today()) {
  const ch = state.challenges.find((c) => c.id === id);
  if (!ch || ch.type === 'dejar') return { done: false };
  if (state.skips?.[now]?.[id]) delete state.skips[now][id]; // si lo haces, deja de estar saltado
  // semanal con varias veces: una marca por día, hasta llegar a la meta
  if (ch.type === 'semanal' && (ch.target || 1) > 1) {
    const mine = state.completions.find((c) => c.challengeId === id && c.date === now);
    if (mine) {
      state.completions = state.completions.filter((c) => c !== mine);
      return { done: false, undone: mine };
    }
    if (weekCount(state, ch, now) >= ch.target) return { full: true };
    const c = { id: uid('c'), challengeId: ch.id, title: ch.title, type: ch.type, date: now };
    state.completions.push(c);
    return { done: true, completion: c, progress: { done: weekCount(state, ch, now), goal: ch.target } };
  }
  const existing = completionFor(state, ch, now);
  if (existing) {
    if (existing.date !== now) return { locked: existing.date };
    state.completions = state.completions.filter((c) => c !== existing);
    return { done: false, undone: existing };
  }
  const c = { id: uid('c'), challengeId: ch.id, title: ch.title, type: ch.type, date: now };
  state.completions.push(c);
  return { done: true, completion: c };
}

/** Saltar (o des-saltar) un hábito un día concreto: descanso, enfermedad… No rompe su racha ni baja tu nota. */
export function toggleSkip(state, id, now = today()) {
  state.skips ??= {};
  const day = (state.skips[now] ??= {});
  if (day[id]) {
    delete day[id];
    if (!Object.keys(day).length) delete state.skips[now];
    return { skipped: false };
  }
  if (state.completions.some((c) => c.challengeId === id && c.date === now)) return { done: true }; // ya está hecho
  day[id] = true;
  return { skipped: true };
}

/** «Plan B»: la versión mínima del hábito cuenta como hecho. */
export function doMini(state, id, now = today()) {
  const ch = state.challenges.find((c) => c.id === id);
  if (!ch || completionFor(state, ch, now)) return { done: false };
  if (state.skips?.[now]?.[id]) delete state.skips[now][id];
  const c = { id: uid('c'), challengeId: ch.id, title: ch.title, type: ch.type, date: now, mini: true };
  state.completions.push(c);
  return { done: true, completion: c };
}

/** Paso de un contador (cuánto suma cada toque): el elegido, o uno razonable según la meta. */
export const stepOf = (ch) => Math.max(1, +ch.goal?.step || (ch.goal?.amount <= 20 ? 1 : ch.goal?.amount <= 200 ? Math.round(ch.goal.amount / 10) : Math.round(ch.goal.amount / 8)));

/** Contador de un toque: suma un paso a lo de hoy (p. ej. +1 vaso). */
export function bumpAmount(state, id, now = today()) {
  const ch = state.challenges.find((c) => c.id === id);
  if (!ch?.goal?.amount) return null;
  const cur = state.completions.find((c) => c.challengeId === id && c.date === now)?.amount ?? 0;
  const before = cur >= ch.goal.amount;
  const r = setAmount(state, id, cur + stepOf(ch), now);
  return { ...r, justDone: !before && r?.done };
}

// ---------- Hábitos a dejar ("días sin…") ----------
export const QUIT_MILESTONES = [1, 3, 7, 14, 30, 60, 90, 180, 365];

/** Días seguidos sin caer (desde que empezaste o desde la última recaída). */
export const quitDays = (ch, now = today()) => Math.max(0, diffDays(ch.quitFrom || now, now));

/** Recaída: el contador vuelve a 0 (se guarda tu récord). */
export function relapse(state, id, now = today()) {
  const ch = state.challenges.find((c) => c.id === id);
  if (!ch) return;
  ch.quitBest = Math.max(ch.quitBest || 0, quitDays(ch, now));
  ch.relapses = [...(ch.relapses || []), now];
  ch.quitFrom = now;
}

/** Sube o baja un desafío en la lista (dir = -1 sube, +1 baja) dentro de su tipo. */
export function moveChallenge(state, id, dir) {
  const list = state.challenges;
  const i = list.findIndex((c) => c.id === id);
  if (i < 0) return;
  let j = i + dir;
  while (j >= 0 && j < list.length && list[j].type !== list[i].type) j += dir;
  if (j < 0 || j >= list.length) return;
  [list[i], list[j]] = [list[j], list[i]];
}

export const progressOfRoutine = (state, r, now = today()) => routineProgress(state, r, isDone, now);

/**
 * Apunta las rutinas que se completan hoy (y quita las que dejan de estarlo si desmarcas un paso).
 * Devuelve las rutinas recién completadas, para celebrarlo.
 */
export function checkRoutines(state, now = today()) {
  const fresh = [];
  const rec = (state.routineDone[now] ??= {});
  for (const r of state.routines || []) {
    const p = progressOfRoutine(state, r, now);
    if (p.complete && !rec[r.id]) {
      rec[r.id] = true;
      fresh.push(r);
    } else if (!p.complete && rec[r.id]) delete rec[r.id];
  }
  if (!Object.keys(rec).length) delete state.routineDone[now];
  return fresh;
}

export function perfectDays(state) {
  const idx = doneIndex(state);
  const out = [];
  for (const [date, m] of idx) {
    const dailies = dailiesOn(state, date);
    if (!dailies.length) continue;
    const all = dailies.every((c) => {
      const e = m.get(c.id);
      if (!e) return false;
      return c.goal?.amount > 0 ? e.amount >= c.goal.amount : true;
    });
    if (all) out.push(date);
  }
  return out.sort();
}

/** La serie más larga de días perfectos seguidos. */
export function perfectRun(state) {
  const days = perfectDays(state);
  let best = 0;
  let run = 0;
  let prev = null;
  for (const d of days) {
    run = prev && addDays(prev, 1) === d ? run + 1 : 1;
    best = Math.max(best, run);
    prev = d;
  }
  return best;
}

const savedTotal = (s) => (s.money?.goals || []).reduce((a, g) => a + goalSaved(g), 0);


export function weeklySummary(state, ws) {
  const to = addDays(ws, 6);
  const inRange = (d) => d >= ws && d <= to;
  const logs = Object.entries(state.log).filter(([d]) => inRange(d)).map(([, e]) => e);
  const sleeps = logs.map((e) => +e.sleep).filter((x) => x > 0);
  const spends = logs.map((e) => +e.spend).filter((x) => !Number.isNaN(x) && x >= 0);
  const workouts = state.workouts.filter((w) => inRange(w.date));
  return {
    from: ws,
    to,
    challenges: state.completions.filter((c) => inRange(c.date)).length,
    studyHours: state.atpl.sessions.filter((s) => inRange(s.date)).reduce((a, s) => a + s.minutes, 0) / 60,
    workouts: workouts.length,
    kcal: workouts.reduce((a, w) => a + (w.kcal || 0), 0),
    sleepAvg: sleeps.length ? sleeps.reduce((a, b) => a + b, 0) / sleeps.length : null,
    spend: spends.length ? spends.reduce((a, b) => a + b, 0) : null,
  };
}