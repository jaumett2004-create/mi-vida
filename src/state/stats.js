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

export const RANKS = [
  { name: 'Bronce', min: 0, color: '#d08a52' },
  { name: 'Plata', min: 50, color: '#d9dde6' },
  { name: 'Oro', min: 70, color: '#ffc94a' },
  { name: 'Leyenda', min: 85, color: '#c78bff' },
];

/** Rangos de la media global. */
export function rankOf(media) {
  let r = RANKS[0];
  for (const x of RANKS) if (media >= x.min) r = x;
  return r;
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
