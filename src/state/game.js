// Reglas del juego: XP, nivel, monedas, racha, desgaste, logros, misiones, historial y briefing.
// Todo lo "calculable" sale de un único libro de cuentas (ledger) que se rehace a partir
// del historial. Así deshacer cualquier cosa deja las cuentas exactas.
import { STATS, statOf, valueFromXp, average, rankOf, levelFromXp } from './stats.js';
import { today, addDays, weekStart, dayOfYear, diffDays } from './dates.js';
import { uid } from './store.js';
import { logXp, logComplete } from './daylog.js';
import { studyXp } from './atpl.js';
import { workoutXp } from './training.js';
import { eventXp, typeOf } from './agenda.js';
import { MISSIONS, missionOfDay, missionReward, missionProgress, missionContext } from './missions.js';
import { LEARN_XP } from './learn.js';

export const DISCIPLINE_BONUS = 5; // +5 XP a Disciplina por cada desafío
export const ACHIEVEMENT_COINS = 25;
export const REVIEW_XP_CAP = 50; // XP máxima al día por repasar tarjetas
const GRACE_DAYS = 3; // días sin sumar XP antes de empezar a perder

export const TYPES = [
  { key: 'diario', name: 'Diarios', single: 'Diario' },
  { key: 'semanal', name: 'Semanales', single: 'Semanal' },
  { key: 'epico', name: 'Épicos', single: 'Épico' },
];

// ---------- Libro de cuentas ----------

/** Todas las ganancias de XP y monedas: [{ date, stat, xp, coins, source }]. */
export function ledger(state) {
  const L = [];
  const add = (date, stat, xp, coins, source) => xp > 0 && L.push({ date, stat, xp, coins: coins ?? xp, source });
  for (const c of state.completions) {
    add(c.date, c.stat, c.xp, c.coins, 'desafio');
    if (c.bonus) add(c.date, 'disciplina', c.bonus, 0, 'bonus');
  }
  for (const [date, entry] of Object.entries(state.log)) for (const x of logXp(entry)) add(date, x.stat, x.xp, x.xp, 'registro');
  for (const s of state.atpl.sessions) add(s.date, 'intelecto', studyXp(s.minutes), undefined, 'estudio');
  for (const [date, n] of Object.entries(state.reviews)) add(date, 'intelecto', Math.min(REVIEW_XP_CAP, n), undefined, 'tarjetas');
  for (const w of state.workouts) {
    const sport = state.sports.find((s) => s.id === w.sportId);
    for (const x of workoutXp(sport, w)) add(w.date, x.stat, x.xp, undefined, 'entreno');
  }
  for (const ev of state.events) {
    if (ev.done && !ev.deleted && !ev.challengeId) add(ev.doneDate || ev.date, typeOf(ev.type).stat, eventXp(ev), undefined, 'agenda');
  }
  for (const date of Object.keys(state.learned || {})) add(date, 'intelecto', LEARN_XP, undefined, 'concepto');
  for (const [date, m] of Object.entries(state.missions)) {
    const def = MISSIONS.find((x) => x.id === m.id);
    if (m.done && def) add(date, def.stat, missionReward(def), undefined, 'mision');
  }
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

export function streakOf(state, now = today()) {
  const days = new Set(state.completions.map((c) => c.date));
  let d = days.has(now) ? now : addDays(now, -1);
  let n = 0;
  while (days.has(d)) {
    n++;
    d = addDays(d, -1);
  }
  return n;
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
    state.redemptions.reduce((a, r) => a + r.cost, 0);
  const dailies = state.challenges.filter((c) => c.type === 'diario');
  const doneToday = dailies.filter((c) => isDone(state, c, now)).length;
  const idle = {};
  for (const s of STATS) idle[s.key] = diffDays(last[s.key] && last[s.key] > state.createdAt ? last[s.key] : state.createdAt, now);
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
  };
}

/** La marca de un desafío en su periodo actual (hoy, esta semana o para siempre). */
export function completionFor(state, challenge, now = today()) {
  const from = challenge.type === 'diario' ? now : challenge.type === 'semanal' ? weekStart(now) : '0000-00-00';
  for (let i = state.completions.length - 1; i >= 0; i--) {
    const c = state.completions[i];
    if (c.challengeId === challenge.id && c.date >= from && c.date <= now) return c;
  }
  return null;
}

export const isDone = (state, ch, now) => !!completionFor(state, ch, now);

// ---------- Acciones ----------

/**
 * Marca o desmarca un desafío.
 * Devuelve { done } o { locked: fecha } si se hizo otro día y ya no se puede desmarcar.
 */
export function toggleChallenge(state, id, now = today()) {
  const ch = state.challenges.find((c) => c.id === id);
  if (!ch) return { done: false };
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
    let day = addDays(lastDay, GRACE_DAYS + 1);
    if (addDays(d.until, 1) > day) day = addDays(d.until, 1);
    while (day <= now) {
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
  { id: 'primer', icon: '🌱', name: 'Primer paso', desc: 'Completa tu primer desafío', test: (c) => c.d.totalDone >= 1 },
  { id: 'racha3', icon: '🔥', name: 'Constante', desc: 'Racha de 3 días', test: (c) => c.d.streak >= 3 },
  { id: 'racha7', icon: '📅', name: 'Una semana', desc: 'Racha de 7 días', test: (c) => c.d.streak >= 7 },
  { id: 'racha30', icon: '🏅', name: 'Un mes entero', desc: 'Racha de 30 días', test: (c) => c.d.streak >= 30 },
  { id: 'racha66', icon: '⚓', name: 'Hábito forjado', desc: 'Racha de 66 días', test: (c) => c.d.streak >= 66 },
  { id: 'cien', icon: '💯', name: 'Centenario', desc: '100 desafíos completados', test: (c) => c.d.totalDone >= 100 },
  { id: 'perfecto', icon: '✨', name: 'Día perfecto', desc: 'Todos los diarios en un mismo día', test: (c) => c.d.dailyCount > 0 && c.d.doneToday === c.d.dailyCount },
  { id: 'media40', icon: '🛫', name: 'Despegando', desc: 'Media de 40', test: (c) => c.d.media >= 40 },
  { id: 'media50', icon: '🥈', name: 'Plata', desc: 'Media de 50', test: (c) => c.d.media >= 50 },
  { id: 'media70', icon: '🥇', name: 'Oro', desc: 'Media de 70', test: (c) => c.d.media >= 70 },
  { id: 'media85', icon: '👑', name: 'Leyenda', desc: 'Media de 85', test: (c) => c.d.media >= 85 },
  { id: 'fisico70', icon: '💪', name: 'Cuerpo fuerte', desc: 'Físico 70', test: (c) => c.d.values.fisico >= 70 },
  { id: 'mente70', icon: '🧘', name: 'Mente en calma', desc: 'Mente 70', test: (c) => c.d.values.mente >= 70 },
  { id: 'intelecto80', icon: '🧑‍✈️', name: 'Cabeza de piloto', desc: 'Intelecto 80', test: (c) => c.d.values.intelecto >= 80 },
  { id: 'epico', icon: '⚔️', name: 'Hazaña', desc: 'Completa tu primer desafío épico', test: (c) => c.s.completions.some((x) => x.type === 'epico') },
  { id: 'recompensa', icon: '🎁', name: 'Te lo has ganado', desc: 'Canjea tu primera recompensa', test: (c) => c.s.redemptions.length > 0 },
  { id: 'estudio1', icon: '⏱️', name: 'Motores en marcha', desc: 'Primera sesión de estudio ATPL', test: (c) => c.s.atpl.sessions.length > 0 },
  { id: 'estudio10h', icon: '🛩️', name: '10 horas de vuelo', desc: '10 h de estudio ATPL', test: (c) => sumMinutes(c.s) >= 600 },
  { id: 'estudio100h', icon: '🌍', name: '100 horas de vuelo', desc: '100 h de estudio ATPL', test: (c) => sumMinutes(c.s) >= 6000 },
  { id: 'tarjetas100', icon: '🧠', name: 'Memoria de acero', desc: '100 tarjetas repasadas', test: (c) => sumReviews(c.s) >= 100 },
  { id: 'entreno10', icon: '🏃', name: 'Deportista', desc: '10 entrenos registrados', test: (c) => c.s.workouts.length >= 10 },
  { id: 'mision1', icon: '🎯', name: 'Misión cumplida', desc: 'Completa una misión sorpresa', test: (c) => Object.values(c.s.missions).some((m) => m.done) },
  { id: 'registro7', icon: '📓', name: 'Diario constante', desc: '7 registros diarios completos', test: (c) => Object.values(c.s.log).filter(logComplete).length >= 7 },
  { id: 'nivel10', icon: '⭐', name: 'Nivel 10', desc: 'Llega al nivel 10', test: (c) => c.d.level.level >= 10 },
];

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

function snapAt(state, date) {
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
    'Un bloque de 25 minutos de ATPL con el móvil en otra habitación. Solo uno para arrancar.',
    'Repasa 20 tarjetas en los ratos muertos del día.',
    'Explica en voz alta un tema del ATPL como si se lo contaras a alguien.',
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
