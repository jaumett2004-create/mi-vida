// Reglas del juego: XP, monedas, racha, desgaste, logros y briefing.
// Todo lo "calculable" (stats, monedas, racha) se recalcula a partir del historial,
// así deshacer un desafío siempre deja las cuentas exactas.
import { STATS, BASE, valueFromXp, average, rankOf } from './stats.js';
import { today, addDays, weekStart, dayOfYear } from './dates.js';
import { uid } from './store.js';

export const DISCIPLINE_BONUS = 5; // +5 XP a Disciplina por cada desafío
export const ACHIEVEMENT_COINS = 25;
const GRACE_DAYS = 3; // días sin sumar XP antes de empezar a perder

export const TYPES = [
  { key: 'diario', name: 'Diarios', single: 'Diario' },
  { key: 'semanal', name: 'Semanales', single: 'Semanal' },
  { key: 'epico', name: 'Épicos', single: 'Épico' },
];

// ---------- Cálculos ----------

function earnedXp(state) {
  const earned = Object.fromEntries(STATS.map((s) => [s.key, 0]));
  const last = {};
  for (const c of state.completions) {
    earned[c.stat] = (earned[c.stat] ?? 0) + c.xp;
    earned.disciplina += c.bonus ?? 0;
    if (!last[c.stat] || c.date > last[c.stat]) last[c.stat] = c.date;
    if (c.bonus && (!last.disciplina || c.date > last.disciplina)) last.disciplina = c.date;
  }
  return { earned, last };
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
  const { earned } = earnedXp(state);
  const xp = {};
  const values = {};
  for (const s of STATS) {
    xp[s.key] = Math.max(0, earned[s.key] - (state.decay[s.key]?.xp ?? 0));
    values[s.key] = valueFromXp(xp[s.key]);
  }
  const media = average(values);
  const coins =
    state.completions.reduce((a, c) => a + (c.coins ?? 0), 0) +
    Object.keys(state.achievements).length * ACHIEVEMENT_COINS -
    state.redemptions.reduce((a, r) => a + r.cost, 0);
  const dailies = state.challenges.filter((c) => c.type === 'diario');
  const doneToday = dailies.filter((c) => isDone(state, c, now)).length;
  return {
    xp,
    values,
    media,
    rank: rankOf(media),
    coins,
    streak: streakOf(state, now),
    doneToday,
    dailyCount: dailies.length,
    totalDone: state.completions.length,
  };
}

/** La marca de un desafío en su periodo actual (hoy, esta semana o para siempre). */
export function completionFor(state, challenge, now = today()) {
  const from = challenge.type === 'diario' ? now : challenge.type === 'semanal' ? weekStart(now) : '0000-00-00';
  for (let i = state.completions.length - 1; i >= 0; i--) {
    const c = state.completions[i];
    if (c.challengeId === challenge.id && c.date >= from) return c;
  }
  return null;
}

export const isDone = (state, ch, now) => !!completionFor(state, ch, now);

// ---------- Acciones ----------

/**
 * Marca o desmarca un desafío.
 * Devuelve { done: bool } o { locked: fecha } si se hizo otro día y ya no se puede desmarcar.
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
  const c = {
    id: uid('c'),
    challengeId: ch.id,
    title: ch.title,
    stat: ch.stat,
    xp: ch.xp,
    bonus: DISCIPLINE_BONUS,
    coins: ch.xp,
    type: ch.type,
    date: now,
  };
  state.completions.push(c);
  return { done: true, completion: c };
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
  const { earned, last } = earnedXp(state);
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

// ---------- Logros ----------

export const ACHIEVEMENTS = [
  { id: 'primer', icon: '🌱', name: 'Primer paso', desc: 'Completa tu primer desafío', test: (c) => c.d.totalDone >= 1 },
  { id: 'racha3', icon: '🔥', name: 'Constante', desc: 'Racha de 3 días', test: (c) => c.d.streak >= 3 },
  { id: 'racha7', icon: '📅', name: 'Una semana', desc: 'Racha de 7 días', test: (c) => c.d.streak >= 7 },
  { id: 'racha30', icon: '🏅', name: 'Un mes entero', desc: 'Racha de 30 días', test: (c) => c.d.streak >= 30 },
  { id: 'racha66', icon: '⚓', name: 'Hábito forjado', desc: 'Racha de 66 días', test: (c) => c.d.streak >= 66 },
  { id: 'cien', icon: '💯', name: 'Centenario', desc: '100 desafíos completados', test: (c) => c.d.totalDone >= 100 },
  {
    id: 'perfecto',
    icon: '✨',
    name: 'Día perfecto',
    desc: 'Todos los diarios en un mismo día',
    test: (c) => c.d.dailyCount > 0 && c.d.doneToday === c.d.dailyCount,
  },
  { id: 'media40', icon: '🛫', name: 'Despegando', desc: 'Media de 40', test: (c) => c.d.media >= 40 },
  { id: 'media50', icon: '🥈', name: 'Plata', desc: 'Media de 50', test: (c) => c.d.media >= 50 },
  { id: 'media70', icon: '🥇', name: 'Oro', desc: 'Media de 70', test: (c) => c.d.media >= 70 },
  { id: 'media85', icon: '👑', name: 'Leyenda', desc: 'Media de 85', test: (c) => c.d.media >= 85 },
  { id: 'fisico70', icon: '💪', name: 'Cuerpo fuerte', desc: 'Físico 70', test: (c) => c.d.values.fisico >= 70 },
  { id: 'mente70', icon: '🧘', name: 'Mente en calma', desc: 'Mente 70', test: (c) => c.d.values.mente >= 70 },
  { id: 'intelecto80', icon: '🧑‍✈️', name: 'Cabeza de piloto', desc: 'Intelecto 80', test: (c) => c.d.values.intelecto >= 80 },
  {
    id: 'epico',
    icon: '⚔️',
    name: 'Hazaña',
    desc: 'Completa tu primer desafío épico',
    test: (c) => c.s.completions.some((x) => x.type === 'epico'),
  },
  {
    id: 'recompensa',
    icon: '🎁',
    name: 'Te lo has ganado',
    desc: 'Canjea tu primera recompensa',
    test: (c) => c.s.redemptions.length > 0,
  },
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

// ---------- Briefing diario ----------

const TIPS = {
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
  let low = STATS[0];
  for (const s of STATS) if (d.values[s.key] < d.values[low.key]) low = s;
  const tips = TIPS[low.key];
  const tip = tips[dayOfYear(now) % tips.length];
  const allEqual = STATS.every((s) => Math.round(d.values[s.key]) === Math.round(d.values[low.key]));
  const lead = allEqual && Math.round(d.values[low.key]) === BASE ? 'Empieza por aquí:' : `Hoy flojea ${low.name} (${Math.round(d.values[low.key])}).`;
  return { stat: low, text: `${lead} ${tip}` };
}
