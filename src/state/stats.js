// Colores validados para daltonismo y fondo oscuro (comprobados con un script de contraste y
// separación de colores). No cambies el orden sin volver a validarlos.
// Reglas de los stats: cómo se convierte la experiencia (XP) en un valor de 0 a 100.

export const STATS = [
  { key: 'fisico', name: 'Físico', icon: '💪', color: '#e76624' },
  { key: 'mente', name: 'Mental', icon: '🧠', color: '#9887ef' },
  { key: 'intelecto', name: 'Estudio', icon: '📚', color: '#00a888' },
  { key: 'disciplina', name: 'Disciplina', icon: '⏰', color: '#d28e05' },
  { key: 'social', name: 'Energía', icon: '⚡', color: '#e24d8b' }, // la clave "social" se mantiene para no perder datos
  { key: 'finanzas', name: 'Dinero', icon: '💶', color: '#338ced' },
];

export const statOf = (k) => STATS.find((s) => s.key === k) ?? STATS[0];
/** Colores que puedes elegir para un hábito (si no eliges, usa el de su stat). */
export const HABIT_COLORS = ['#f97316', '#ef4444', '#ec4899', '#a855f7', '#6366f1', '#3b82f6', '#06b6d4', '#14b8a6', '#22c55e', '#84cc16', '#eab308', '#94a3b8'];
/** El color de un hábito: el que elegiste o, si no, el de su stat. */
export const habitColor = (ch) => ch?.color || statOf(ch?.stat).color;
/** La stat del hábito, pero con su color propio. */
export const habitLook = (ch) => ({ ...statOf(ch?.stat), color: habitColor(ch) });

export const BASE = 30; // todos empiezan aquí
const SPAN = 69; // como máximo se sube a 99
const CURVE = 1500; // cuanto más alto, más cuesta subir

/** valor = 30 + 69 · (1 − e^(−xp/1500)) */
export function valueFromXp(xp) {
  return BASE + SPAN * (1 - Math.exp(-Math.max(0, xp) / CURVE));
}

/** Lo contrario: cuánta XP hace falta para llegar a un valor. */
export function xpFromValue(value) {
  const f = Math.min(0.9999, Math.max(0, (value - BASE) / SPAN));
  return -CURVE * Math.log(1 - f);
}

export function average(values) {
  const list = STATS.map((s) => values[s.key] ?? BASE);
  return list.reduce((a, b) => a + b, 0) / list.length;
}

// Escalera de rangos por tu media: 5 categorías con peldaños (I, II, III) para que siempre haya
// uno cerca. La rareza es la de los videojuegos (no un % inventado: eso se calculará con usuarios reales).
const TIERS = [
  { tier: 'Bronce', color: '#d08a52', rarity: 'Común', mins: [0, 38, 44] },
  { tier: 'Plata', color: '#d9dde6', rarity: 'Poco común', mins: [50, 57, 64] },
  { tier: 'Oro', color: '#ffc94a', rarity: 'Raro', mins: [70, 75, 80] },
  { tier: 'Diamante', color: '#6fd3ff', rarity: 'Épico', mins: [85, 89, 93] },
  { tier: 'Leyenda', color: '#c78bff', rarity: 'Legendario', mins: [96] },
];
export const RANKS = TIERS.flatMap((t) =>
  t.mins.map((min, i) => ({ name: t.mins.length > 1 ? `${t.tier} ${'I'.repeat(i + 1)}` : t.tier, tier: t.tier, min, color: t.color, rarity: t.rarity })),
);

/** Rangos de la media global. */
export function rankOf(media) {
  let r = RANKS[0];
  for (const x of RANKS) if (media >= x.min) r = x;
  return r;
}

/** El siguiente peldaño (o null si ya eres Leyenda) y cuánta media te falta. */
export function nextRank(media) {
  const n = RANKS.find((x) => x.min > media);
  return n ? { rank: n, missing: n.min - media } : null;
}

// ---------- Nivel de jugador ----------
// Cada nivel cuesta un poco más que el anterior: 100, 140, 180, 220…

export const levelCost = (level) => 100 + 40 * (level - 1);

/** Nivel a partir de toda la XP ganada en la vida (nunca baja). */
export function levelFromXp(total) {
  let level = 1;
  let rest = Math.max(0, total);
  while (rest >= levelCost(level)) {
    rest -= levelCost(level);
    level++;
  }
  const need = levelCost(level);
  return { level, into: rest, need, pct: rest / need };
}
