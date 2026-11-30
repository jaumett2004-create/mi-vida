// Reglas de los stats: cómo se convierte la experiencia (XP) en un valor de 0 a 100.

export const STATS = [
  { key: 'fisico', name: 'Físico', icon: '💪' },
  { key: 'mente', name: 'Mente', icon: '🧘' },
  { key: 'intelecto', name: 'Intelecto', icon: '📚' },
  { key: 'disciplina', name: 'Disciplina', icon: '⏰' },
  { key: 'social', name: 'Social', icon: '🤝' },
  { key: 'finanzas', name: 'Finanzas', icon: '💶' },
];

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

/** Rangos de la media global. */
export function rankOf(media) {
  if (media >= 85) return { name: 'Leyenda', color: '#e8d29a' };
  if (media >= 70) return { name: 'Oro', color: '#d9b26f' };
  if (media >= 50) return { name: 'Plata', color: '#c8c6c0' };
  return { name: 'Bronce', color: '#b07a4f' };
}
