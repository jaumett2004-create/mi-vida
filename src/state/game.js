// Reglas del juego: XP, nivel, monedas, racha, desgaste, logros, misiones, historial y briefing.
// Todo lo "calculable" sale de un único libro de cuentas (ledger) que se rehace a partir
// del historial. Así deshacer cualquier cosa deja las cuentas exactas.
import { BREATH_XP } from './breath.js';
import { STATS, statOf, valueFromXp, average, rankOf, levelFromXp } from './stats.js';
import { today, addDays, weekStart, dayOfYear, diffDays, shortDate } from './dates.js';
import { uid } from './store.js';
import { logXp, logComplete } from './daylog.js';
import { savingXp, goalSaved } from './money.js';
import { studyKindsXp } from './courses.js';
import { studyXp } from './atpl.js';
import { workoutXp } from './training.js';
import { eventXp, typeOf, eventGivesXp } from './agenda.js';
import { MISSIONS, missionOfDay, missionReward, missionProgress, missionContext } from './missions.js';
import { LEARN_XP } from './learn.js';
import { ROUTINE_BONUS, routineProgress } from './routines.js';
import { statsFor, statsOfChallenge, legacy } from './statmap.js';

export const DISCIPLINE_BONUS = 5; // +5 XP a Disciplina por cada desafío
export const ACHIEVEMENT_COINS = 25;
export const REVIEW_XP_CAP = 50; // XP máxima al día por repasar tarjetas
const GRACE_DAYS = 3; // días sin sumar XP antes de empezar a perder

export const TYPES = [
  { key: 'diario', name: 'Diarios', single: 'Diario' },
  { key: 'semanal', name: 'Semanales', single: 'Semanal' },
  { key: 'epico', name: 'Épicos', single: 'Épico' },
  { key: 'dejar', name: 'A dejar', single: 'A dejar' },
];

// ---------- Libro de cuentas ----------

/** Todas las ganancias de XP y monedas: [{ date, stat, xp, coins, source }].
 *  Cada fuente va a una o varias stats (ver statmap.js); si son varias, la XP se reparte. */
export function ledger(state) {
  const L = [];
  const add = (date, stat, xp, coins, source) => xp > 0 && L.push({ date, stat, xp, coins: coins ?? xp, source });
  // reparte xp entre varias stats (las monedas, enteras, van con la primera)
  const spread = (date, stats, xp, coins, source) => stats.forEach((st, i) => add(date, st, xp / stats.length, i === 0 ? coins ?? xp : 0, source));
  const byId = new Map(state.challenges.map((c) => [c.id, c]));
  for (const c of state.completions) {
    const ch = byId.get(c.challengeId);
    spread(c.date, ch ? statsOfChallenge(ch) : [legacy(c.stat)], c.xp, c.coins, 'desafio');
    if (c.bonus) spread(c.date, statsFor(state, 'bonus', ['disciplina']), c.bonus, 0, 'bonus');
  }
  for (const [date, entry] of Object.entries(state.log)) for (const x of logXp(entry)) spread(date, statsFor(state, x.src, [x.stat]), x.xp, x.xp, 'registro');
  const est = statsFor(state, 'estudio', ['intelecto']);
  for (const s of state.atpl.sessions) spread(s.date, est, studyXp(s.minutes), undefined, 'estudio');
  for (const x of savingXp(state)) spread(x.date, statsFor(state, 'ahorro', ['finanzas']), x.xp, undefined, 'ahorro');
  for (const x of studyKindsXp(state)) spread(x.date, statsFor(state, x.source, ['intelecto']), x.xp, undefined, x.source);
  const tar = statsFor(state, 'tarjetas', ['intelecto']);
  for (const [date, n] of Object.entries(state.reviews)) spread(date, tar, Math.min(REVIEW_XP_CAP, n), undefined, 'tarjetas');
  for (const w of state.workouts) {
    const sport = state.sports.find((s) => s.id === w.sportId);
    const parts = workoutXp(sport, w);
    const own = statsFor(state, `sport:${w.sportId}`, null);
    if (own) spread(w.date, own, parts.reduce((a, x) => a + x.xp, 0), undefined, 'entreno');
    else for (const x of parts) add(w.date, legacy(x.stat), x.xp, undefined, 'entreno');
  }
  for (const ev of state.events) {
    if (!ev.done || ev.deleted || ev.challengeId || !eventGivesXp(ev, state)) continue;
    const t = typeOf(ev.type, state);
    const builtIn = ['estudio', 'entreno', 'social', 'personal'].includes(ev.type);
    spread(ev.doneDate || ev.date, statsFor(state, `ambito:${ev.type}`, [builtIn ? legacy(t.stat) : t.stat]), eventXp(ev), undefined, 'agenda');
  }
  for (const date of Object.keys(state.breaths || {})) spread(date, statsFor(state, 'respirar', ['mente']), BREATH_XP, undefined, 'respirar');
  for (const date of Object.keys(state.learned || {})) spread(date, statsFor(state, 'estudio', ['intelecto']), LEARN_XP, undefined, 'concepto');
  for (const [date, rs] of Object.entries(state.routineDone || {})) for (const id of Object.keys(rs)) add(date, 'disciplina', ROUTINE_BONUS, undefined, 'rutina');
  for (const [date, m] of Object.entries(state.missions)) {
    const def = MISSIONS.find((x) => x.id === m.id);
    if (m.done && def) add(date, legacy(def.stat), missionReward(def), undefined, 'mision');
  }
  // día cumplido (llegar al mínimo de hábitos) → Disciplina
  const idx = doneIndex(state);
  const dia = statsFor(state, 'dia', ['disciplina']);
  for (const date of idx.keys()) if (dayOk(state, date, idx)) spread(date, dia, DAY_OK_XP, undefined, 'dia');
  return L;
}

function summarize(state, upTo = '9999-99-99') {
  const earned = Object.fromEntries(STATS.map((s) => [s.key, 0]));
  const last = {};
  let lifetime = 0;
  let coins = 0;
  for (const e of ledger(state)) {
    if (e.date > upTo) continue;
    earned[e.stat] += e.xp;
    lifetime += e.xp;
    coins += e.coins;
    if (!last[e.stat] || e.date > last[e.stat]) last[e.stat] = e.date;
  }
  return { earned, last, lifetime, coins };
}

// ---------- Rachas con perdón ----------
// Un día está "cumplido" si llegas al mínimo de hábitos diarios (de serie, el 80 %).
// Cada semana completa sin fallar gana 1 comodín (máximo 2). Si fallas un día y tienes
// comodín, se gasta solo y la racha sigue; ese día queda marcado con 🧊.

export const FREEZE_COST = 150; // monedas que cuesta un comodín (con el modo juego)
export const FREEZE_MAX = 2; // como mucho puedes guardar 2
export const STREAK_MIN = 0.8; // mínimo de hábitos del día para que cuente
export const DAY_OK_XP = 15; // XP por día cumplido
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

export function buyFreeze(state, now = today()) {
  if (state.freezes >= FREEZE_MAX) return { ok: false, reason: 'max' };
  if (derive(state, now).coins < FREEZE_COST) return { ok: false, reason: 'coins' };
  state.purchases.push({ id: uid('b'), item: 'comodin', cost: FREEZE_COST, date: now });
  state.freezes += 1;
  return { ok: true };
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
  const { earned, last, lifetime, coins: earnedCoins } = summarize(state);
  const xp = {};
  const values = {};
  for (const s of STATS) {
    xp[s.key] = Math.max(0, earned[s.key] - (state.decay[s.key]?.xp ?? 0));
    values[s.key] = valueFromXp(xp[s.key]);
  }
  const media = average(values);
  const coins =
    earnedCoins +
    Object.keys(state.achievements).length * ACHIEVEMENT_COINS -
    state.redemptions.reduce((a, r) => a + r.cost, 0) -
    (state.purchases || []).reduce((a, p) => a + p.cost, 0);
  const dailies = dailiesOn(state, now);
  const doneToday = dailies.filter((c) => isDone(state, c, now)).length;
  const idle = {};
  for (const s of STATS) {
    let n = 0;
    for (let d = addDays(last[s.key] && last[s.key] > state.createdAt ? last[s.key] : state.createdAt, 1); d <= now; d = addDays(d, 1)) if (!pauseOn(state, d)) n++;
    idle[s.key] = n;
  }
  return {
    xp,
    values,
    media,
    rank: rankOf(media),
    lifetime,
    level: levelFromXp(lifetime),
    coins,
    streak: streakOf(state, now),
    doneToday,
    dailyCount: dailies.length,
    totalDone: state.completions.length,
    idle,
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

/** Apunta la cantidad de hoy en un desafío con cantidad (p. ej. 12 de 20 páginas). La XP es proporcional. */
export function setAmount(state, id, amount, now = today()) {
  const ch = state.challenges.find((c) => c.id === id);
  if (!ch?.goal?.amount) return null;
  state.completions = state.completions.filter((c) => !(c.challengeId === id && c.date === now));
  const a = Math.max(0, +amount || 0);
  if (!a) return { done: false, amount: 0 };
  const frac = Math.min(1, a / ch.goal.amount);
  const xp = Math.max(1, Math.round(ch.xp * frac));
  const c = { id: uid('c'), challengeId: ch.id, title: ch.title, stat: ch.stat, xp, bonus: frac >= 1 ? DISCIPLINE_BONUS : 0, coins: xp, type: ch.type, date: now, amount: a };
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
    const c = { id: uid('c'), challengeId: ch.id, title: ch.title, stat: ch.stat, xp: ch.xp, bonus: DISCIPLINE_BONUS, coins: ch.xp, type: ch.type, date: now };
    state.completions.push(c);
    return { done: true, completion: c, progress: { done: weekCount(state, ch, now), goal: ch.target } };
  }
  const existing = completionFor(state, ch, now);
  if (existing) {
    if (existing.date !== now) return { locked: existing.date };
    state.completions = state.completions.filter((c) => c !== existing);
    return { done: false, undone: existing };
  }
  const c = { id: uid('c'), challengeId: ch.id, title: ch.title, stat: ch.stat, xp: ch.xp, bonus: DISCIPLINE_BONUS, coins: ch.xp, type: ch.type, date: now };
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

/** «Plan B»: la versión mínima del hábito cuenta como hecho, con la mitad de XP. */
export function doMini(state, id, now = today()) {
  const ch = state.challenges.find((c) => c.id === id);
  if (!ch || completionFor(state, ch, now)) return { done: false };
  if (state.skips?.[now]?.[id]) delete state.skips[now][id];
  const xp = Math.max(5, Math.round(ch.xp / 2));
  const c = { id: uid('c'), challengeId: ch.id, title: ch.title, stat: ch.stat, xp, bonus: DISCIPLINE_BONUS, coins: xp, type: ch.type, date: now, mini: true };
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
const QUIT_XP = { 1: 10, 3: 15, 7: 30, 14: 40, 30: 60, 60: 80, 90: 100, 180: 150, 365: 300 };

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

/** Premios por hitos (1, 3, 7, 14, 30… días sin). Cada hito se premia una sola vez por hábito. */
export function awardQuit(state, now = today()) {
  const won = [];
  for (const ch of state.challenges) {
    if (ch.type !== 'dejar' || !ch.quitFrom) continue;
    const n = quitDays(ch, now);
    ch.quitAwarded ??= [];
    for (const m of QUIT_MILESTONES) {
      if (n < m || ch.quitAwarded.includes(m)) continue;
      ch.quitAwarded.push(m);
      const xp = QUIT_XP[m];
      state.completions.push({ id: uid('c'), challengeId: ch.id, title: ch.title, stat: ch.stat, xp, bonus: 0, coins: xp, type: 'dejar', date: now, milestone: m });
      won.push({ ch, m, xp });
    }
  }
  return won;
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

export function redeemReward(state, id, now = today()) {
  const r = state.rewards.find((x) => x.id === id);
  if (!r) return { ok: false };
  if (derive(state, now).coins < r.cost) return { ok: false, reason: 'coins' };
  state.redemptions.push({ id: uid('x'), rewardId: r.id, title: r.title, cost: r.cost, date: now });
  return { ok: true };
}

/**
 * Desgaste: si pasan más de 3 días sin sumar XP en un stat, cada día siguiente
 * pierde un poco (10 XP + 2,5 % de lo que tenga). Se calcula al abrir la app.
 */
export function applyDecay(state, now = today()) {
  const { earned, last } = summarize(state);
  const lost = {};
  for (const s of STATS) {
    const k = s.key;
    const d = (state.decay[k] ??= { xp: 0, until: state.createdAt });
    const lastDay = last[k] && last[k] > state.createdAt ? last[k] : state.createdAt;
    let day = lastDay;
    for (let free = 0; free <= GRACE_DAYS && day <= now; ) {
      day = addDays(day, 1);
      if (!pauseOn(state, day)) free++;
    }
    if (addDays(d.until, 1) > day) day = addDays(d.until, 1);
    while (day <= now) {
      if (pauseOn(state, day)) {
        d.until = day;
        day = addDays(day, 1);
        continue;
      }
      const current = Math.max(0, earned[k] - d.xp);
      const p = Math.min(current, 10 + current * 0.025);
      d.xp += p;
      lost[k] = (lost[k] ?? 0) + p;
      d.until = day;
      day = addDays(day, 1);
    }
  }
  return lost;
}

// ---------- Rutinas ----------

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

// ---------- Misiones ----------

export function todayMission(state, now = today(), d = derive(state, now)) {
  const def = missionOfDay(now);
  const rec = state.missions[now];
  const ctx = missionContext(state, now, d.doneToday);
  return { def, done: !!(rec && rec.done && rec.id === def.id), progress: missionProgress(def, ctx), reward: missionReward(def) };
}

/** Marca la misión como hecha si se ha cumplido sola (o si manual = true). Devuelve true si es nueva. */
export function completeMission(state, now = today(), manual = false) {
  const m = todayMission(state, now);
  if (m.done) return false;
  if (!manual && !m.progress?.complete) return false;
  if (manual && m.progress && !m.progress.complete) return false; // las automáticas no se marcan a mano
  state.missions[now] = { id: m.def.id, done: true, at: Date.now() };
  return true;
}

export function undoMission(state, now = today()) {
  const m = todayMission(state, now);
  if (m.done && !m.progress) delete state.missions[now];
}

// ---------- Logros ----------

const sumMinutes = (s) => s.atpl.sessions.reduce((a, x) => a + x.minutes, 0);
const sumReviews = (s) => Object.values(s.reviews).reduce((a, n) => a + n, 0);

export const ACHIEVEMENTS = [
  { id: 'primer', tier: 'facil', icon: '🌱', name: 'Primer paso', desc: 'Completa tu primer desafío', test: (c) => c.d.totalDone >= 1 },
  { id: 'racha3', tier: 'facil', icon: '🔥', name: 'Constante', desc: 'Racha de 3 días', test: (c) => c.d.streak >= 3 },
  { id: 'racha7', tier: 'facil', icon: '📅', name: 'Una semana', desc: 'Racha de 7 días', test: (c) => c.d.streak >= 7 },
  { id: 'racha30', tier: 'media', icon: '🏅', name: 'Un mes entero', desc: 'Racha de 30 días', test: (c) => c.d.streak >= 30 },
  { id: 'racha66', tier: 'dificil', icon: '⚓', name: 'Hábito forjado', desc: 'Racha de 66 días', test: (c) => c.d.streak >= 66 },
  { id: 'cien', tier: 'media', icon: '💯', name: 'Centenario', desc: '100 desafíos completados', test: (c) => c.d.totalDone >= 100 },
  { id: 'perfecto', tier: 'facil', icon: '✨', name: 'Día perfecto', desc: 'Todos los diarios en un mismo día', test: (c) => c.d.dailyCount > 0 && c.d.doneToday === c.d.dailyCount },
  { id: 'media40', tier: 'facil', icon: '🛫', name: 'Despegando', desc: 'Media de 40', test: (c) => c.d.media >= 40 },
  { id: 'media50', tier: 'media', icon: '🥈', name: 'Plata', desc: 'Media de 50', test: (c) => c.d.media >= 50 },
  { id: 'media70', tier: 'dificil', icon: '🥇', name: 'Oro', desc: 'Media de 70', test: (c) => c.d.media >= 70 },
  { id: 'media85', tier: 'leyenda', icon: '💎', name: 'Diamante', desc: 'Media de 85', test: (c) => c.d.media >= 85 },
  { id: 'fisico70', tier: 'media', icon: '💪', name: 'Cuerpo fuerte', desc: 'Físico 70', test: (c) => c.d.values.fisico >= 70 },
  { id: 'mente70', tier: 'media', icon: '🧘', name: 'Mente en calma', desc: 'Mente 70', test: (c) => c.d.values.mente >= 70 },
  { id: 'intelecto80', tier: 'dificil', icon: '🧑‍✈️', name: 'Cabeza de piloto', desc: 'Intelecto 80', test: (c) => c.d.values.intelecto >= 80 },
  { id: 'epico', tier: 'media', icon: '⚔️', name: 'Hazaña', desc: 'Completa tu primer desafío épico', test: (c) => c.s.completions.some((x) => x.type === 'epico') },
  { id: 'recompensa', tier: 'facil', icon: '🎁', name: 'Te lo has ganado', desc: 'Canjea tu primera recompensa', test: (c) => c.s.redemptions.length > 0 },
  { id: 'estudio1', tier: 'facil', icon: '⏱️', name: 'Motores en marcha', desc: 'Primera sesión de estudio', test: (c) => c.s.atpl.sessions.length > 0 },
  { id: 'estudio10h', tier: 'media', icon: '🛩️', name: '10 horas de estudio', desc: '10 h de estudio con el temporizador', test: (c) => sumMinutes(c.s) >= 600 },
  { id: 'estudio100h', tier: 'dificil', icon: '🌍', name: '100 horas de estudio', desc: '100 h de estudio con el temporizador', test: (c) => sumMinutes(c.s) >= 6000 },
  { id: 'tarjetas100', tier: 'media', icon: '🧠', name: 'Memoria de acero', desc: '100 tarjetas repasadas', test: (c) => sumReviews(c.s) >= 100 },
  { id: 'entreno10', tier: 'media', icon: '🏃', name: 'Deportista', desc: '10 entrenos registrados', test: (c) => c.s.workouts.length >= 10 },
  { id: 'mision1', tier: 'facil', icon: '🎯', name: 'Misión cumplida', desc: 'Completa una misión sorpresa', test: (c) => Object.values(c.s.missions).some((m) => m.done) },
  { id: 'registro7', tier: 'media', icon: '📓', name: 'Diario constante', desc: '7 registros diarios completos', test: (c) => Object.values(c.s.log).filter(logComplete).length >= 7 },
  { id: 'nivel10', tier: 'media', icon: '⭐', name: 'Nivel 10', desc: 'Llega al nivel 10', test: (c) => c.d.level.level >= 10 },
  // ---- Para los que van en serio ----
  { id: 'perfectos10', tier: 'media', icon: '🌟', name: 'Diez de diez', desc: '10 días perfectos', test: (c) => perfectDays(c.s).length >= 10 },
  { id: 'racha100', tier: 'dificil', icon: '☄️', name: 'Imparable', desc: 'Racha de 100 días', test: (c) => c.d.streak >= 100 },
  { id: 'mil', tier: 'dificil', icon: '🏛️', name: 'Mil hechos', desc: '1.000 desafíos completados', test: (c) => c.d.totalDone >= 1000 },
  { id: 'semanaperfecta', tier: 'dificil', icon: '🗓️', name: 'Semana perfecta', desc: '7 días perfectos seguidos', test: (c) => perfectRun(c.s) >= 7 },
  { id: 'perfectos50', tier: 'dificil', icon: '🌠', name: 'Coleccionista de estrellas', desc: '50 días perfectos', test: (c) => perfectDays(c.s).length >= 50 },
  { id: 'equilibrio', tier: 'dificil', icon: '⚖️', name: 'Equilibrio', desc: 'Las 6 stats a 60 o más a la vez', test: (c) => STATS.every((x) => c.d.values[x.key] >= 60) },
  { id: 'nivel25', tier: 'dificil', icon: '🎖️', name: 'Nivel 25', desc: 'Llega al nivel 25', test: (c) => c.d.level.level >= 25 },
  { id: 'entreno100', tier: 'dificil', icon: '🏋️', name: 'Hierro', desc: '100 entrenos registrados', test: (c) => c.s.workouts.length >= 100 },
  { id: 'tarjetas1000', tier: 'dificil', icon: '🧬', name: 'Memoria de elefante', desc: '1.000 tarjetas repasadas', test: (c) => sumReviews(c.s) >= 1000 },
  { id: 'registro100', tier: 'dificil', icon: '📚', name: 'Cronista', desc: '100 registros diarios completos', test: (c) => Object.values(c.s.log).filter(logComplete).length >= 100 },
  { id: 'ahorro1000', tier: 'dificil', icon: '💰', name: 'Colchón', desc: '1.000 € guardados en tus huchas', test: (c) => savedTotal(c.s) >= 1000 },
  { id: 'misiones30', tier: 'dificil', icon: '🎯', name: 'Agente especial', desc: '30 misiones sorpresa cumplidas', test: (c) => Object.values(c.s.missions).filter((m) => m.done).length >= 30 },
  { id: 'mesperfecto', tier: 'leyenda', icon: '🏆', name: 'Mes perfecto', desc: '30 días perfectos seguidos', test: (c) => perfectRun(c.s) >= 30 },
  { id: 'racha365', tier: 'leyenda', icon: '👑', name: 'Un año entero', desc: 'Racha de 365 días', test: (c) => c.d.streak >= 365 },
  { id: 'renacentista', tier: 'leyenda', icon: '🔱', name: 'Renacentista', desc: 'Las 6 stats a 80 o más a la vez', test: (c) => STATS.every((x) => c.d.values[x.key] >= 80) },
  { id: 'leyenda', tier: 'leyenda', icon: '🐉', name: 'Leyenda', desc: 'Media de 96', test: (c) => c.d.media >= 96 },
  { id: 'nivel50', tier: 'leyenda', icon: '🚀', name: 'Nivel 50', desc: 'Llega al nivel 50', test: (c) => c.d.level.level >= 50 },
  { id: 'estudio500h', tier: 'leyenda', icon: '🎓', name: '500 horas de estudio', desc: '500 h de estudio con el temporizador', test: (c) => sumMinutes(c.s) >= 30000 },
  { id: 'cincomil', tier: 'leyenda', icon: '🗿', name: 'Monumento', desc: '5.000 desafíos completados', test: (c) => c.d.totalDone >= 5000 },
];

/** Dificultad de los logros (de más fácil a más difícil). */
export const ACH_TIERS = [
  { key: 'facil', name: 'Para empezar', color: '#d08a52' },
  { key: 'media', name: 'Constancia', color: '#d9dde6' },
  { key: 'dificil', name: 'Difíciles', color: '#ffc94a' },
  { key: 'leyenda', name: 'Legendarios', color: '#c78bff' },
];

/** Días en que hiciste TODOS tus hábitos diarios (los saltados no cuentan), ordenados. */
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

/** Desbloquea los logros nuevos (cada uno da +25 monedas). Devuelve la lista de nuevos. */
export function checkAchievements(state, now = today()) {
  const fresh = [];
  const d = derive(state, now);
  for (const a of ACHIEVEMENTS) {
    if (!state.achievements[a.id] && a.test({ d, s: state })) {
      state.achievements[a.id] = now;
      fresh.push(a);
    }
  }
  return fresh;
}

// ---------- Historial ----------

/** Guarda la foto del día (stats, nivel y media) para los gráficos. */
export function snapshot(state, now = today(), d = derive(state, now)) {
  const values = {};
  for (const s of STATS) values[s.key] = Math.round(d.values[s.key] * 10) / 10;
  state.history[now] = { values, level: d.level.level, media: Math.round(d.media * 10) / 10 };
}

/** Serie de los últimos n días (rellena los huecos con el último valor conocido). */
export function historySeries(state, days = 30, now = today()) {
  const dates = Object.keys(state.history).sort();
  const out = [];
  let lastKnown = null;
  const start = addDays(now, -(days - 1));
  for (const d of dates) if (d < start) lastKnown = state.history[d];
  for (let i = 0; i < days; i++) {
    const d = addDays(start, i);
    if (state.history[d]) lastKnown = state.history[d];
    out.push({ date: d, snap: d < state.createdAt && !state.history[d] ? null : lastKnown });
  }
  return out;
}

export function snapAt(state, date) {
  let best = null;
  for (const d of Object.keys(state.history).sort()) if (d <= date) best = state.history[d];
  return best;
}

// ---------- Resumen semanal ----------

export function weeklySummary(state, ws) {
  const to = addDays(ws, 6);
  const inRange = (d) => d >= ws && d <= to;
  const start = snapAt(state, addDays(ws, -1)) ?? { values: Object.fromEntries(STATS.map((s) => [s.key, 30])), level: 1, media: 30 };
  const end = snapAt(state, to) ?? start;
  const deltas = STATS.map((s) => ({ ...s, from: start.values[s.key], to: end.values[s.key], delta: end.values[s.key] - start.values[s.key] }));
  const logs = Object.entries(state.log).filter(([d]) => inRange(d)).map(([, e]) => e);
  const sleeps = logs.map((e) => +e.sleep).filter((x) => x > 0);
  const spends = logs.map((e) => +e.spend).filter((x) => !Number.isNaN(x) && x >= 0);
  const workouts = state.workouts.filter((w) => inRange(w.date));
  const L = ledger(state).filter((e) => inRange(e.date));
  const worst = [...deltas].sort((a, b) => a.to - b.to)[0];
  return {
    from: ws,
    to,
    deltas,
    levelFrom: start.level,
    levelTo: end.level,
    challenges: state.completions.filter((c) => inRange(c.date)).length,
    studyHours: state.atpl.sessions.filter((s) => inRange(s.date)).reduce((a, s) => a + s.minutes, 0) / 60,
    workouts: workouts.length,
    kcal: workouts.reduce((a, w) => a + (w.kcal || 0), 0),
    sleepAvg: sleeps.length ? sleeps.reduce((a, b) => a + b, 0) / sleeps.length : null,
    spend: spends.length ? spends.reduce((a, b) => a + b, 0) : null,
    xp: L.reduce((a, e) => a + e.xp, 0),
    tip: { stat: worst, text: TIPS[worst.key][0] },
  };
}

// ---------- Briefing diario ----------

export const TIPS = {
  fisico: [
    'Hoy toca moverse: 20 minutos de paseo rápido ya cuentan.',
    'Deja preparada la ropa de entrenar para no tener excusa luego.',
    'Escaleras en vez de ascensor y 5 minutos de estiramientos antes de dormir.',
  ],
  mente: [
    'Acuéstate 30 minutos antes esta noche: la cabeza lo agradece.',
    'Cinco minutos sin pantalla, respirando despacio, antes de comer.',
    'Lee unas páginas de algo que te guste solo por placer.',
  ],
  intelecto: [
    'Un bloque de 25 minutos de estudio con el móvil en otra habitación. Solo uno para arrancar.',
    'Repasa 20 tarjetas en los ratos muertos del día.',
    'Explica en voz alta un tema que estés estudiando como si se lo contaras a alguien.',
  ],
  disciplina: [
    'Haz antes de las 12 la tarea que más pereza te da.',
    'Primera hora del día sin móvil: empieza tú, no las notificaciones.',
    'Planifica mañana en 5 minutos antes de cenar.',
  ],
  social: [
    'Escribe a alguien con quien hace tiempo que no hablas.',
    'Llama a tu familia, aunque sean 10 minutos.',
    'Propón un plan con tu pareja para esta semana.',
  ],
  finanzas: [
    'Apunta todos los gastos de hoy, también el café.',
    'Revisa si pagas alguna suscripción que ya no usas.',
    'Aparta hoy una pequeña cantidad para tu objetivo de ahorro.',
  ],
};

export function briefing(d, now = today()) {
  if (d.pause) {
    const r = PAUSE_REASONS.find((x) => x.key === d.pause.reason) ?? PAUSE_REASONS[0];
    const msg = d.pause.reason === 'enfermedad' ? 'Cuídate y descansa' : 'Disfruta';
    return { stat: STATS[1], warn: false, pause: true, icon: r.icon, text: `Modo ${r.name.toLowerCase()} hasta el ${shortDate(d.pause.to)}: tu racha y tus stats están a salvo. ${msg}.` };
  }
  // 1) Aviso de desgaste: el stat que más tiempo lleva parado (3 días o más)
  let stale = null;
  for (const s of STATS) if (d.idle[s.key] >= GRACE_DAYS && (!stale || d.idle[s.key] > d.idle[stale.key])) stale = s;
  let low = STATS[0];
  for (const s of STATS) if (d.values[s.key] < d.values[low.key]) low = s;
  const focus = stale ?? low;
  const tips = TIPS[focus.key];
  const tip = tips[dayOfYear(now) % tips.length];
  if (stale) {
    const days = d.idle[stale.key];
    const warn = days > GRACE_DAYS ? 'y ya se está desgastando' : 'y mañana empezará a desgastarse';
    return { stat: stale, warn: true, text: `${stale.name} lleva ${days} días sin moverse ${warn}. ${tip}` };
  }
  const allBase = STATS.every((s) => Math.round(d.values[s.key]) === 30);
  const lead = allBase ? 'Empieza por aquí:' : `Hoy flojea ${low.name} (${Math.round(d.values[low.key])}).`;
  return { stat: low, warn: false, text: `${lead} ${tip}` };
}

export { statOf };
