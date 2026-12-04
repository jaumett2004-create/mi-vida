// Registro diario rápido: sueño, ánimo, peso, gastos y agua.
// Cada dato apuntado da un poco de XP al stat que le corresponde.

export const MOODS = [
  { v: 1, icon: '😞', name: 'Mal' },
  { v: 2, icon: '😕', name: 'Regular' },
  { v: 3, icon: '😐', name: 'Normal' },
  { v: 4, icon: '🙂', name: 'Bien' },
  { v: 5, icon: '😄', name: 'Genial' },
];

export const WATER_GOAL = 8; // vasos

/** XP que da el registro de un día. Devuelve [{ stat, xp, why }]. */
export function logXp(entry) {
  if (!entry) return [];
  const out = [];
  const sleep = +entry.sleep;
  if (sleep >= 7) out.push({ src: 'sueno', stat: 'social', xp: 30, why: 'Dormir 7 h o más' });
  else if (sleep >= 6) out.push({ src: 'sueno', stat: 'social', xp: 14, why: 'Dormir 6 h' });
  if (entry.mood) out.push({ src: 'animo', stat: 'mente', xp: 5, why: 'Apuntar el ánimo' });
  if (+entry.energy >= 1) out.push({ src: 'energia', stat: 'social', xp: Math.min(5, Math.round(+entry.energy)) * 3, why: 'Tu energía del día' });
  if (entry.spend !== null && entry.spend !== undefined && entry.spend !== '') out.push({ src: 'gastos', stat: 'finanzas', xp: 15, why: 'Apuntar los gastos' });
  const water = +entry.water || 0;
  if (water >= WATER_GOAL) out.push({ src: 'agua', stat: 'social', xp: 10, why: 'Beber 8 vasos de agua' });
  else if (water >= 5) out.push({ src: 'agua', stat: 'social', xp: 5, why: 'Beber 5 vasos de agua' });
  if (+entry.weight > 0) out.push({ src: 'peso', stat: 'fisico', xp: 3, why: 'Apuntar el peso' });
  if (entry.note && String(entry.note).trim()) out.push({ src: 'diario', stat: 'mente', xp: 5, why: 'Escribir en el diario' });
  return out;
}

/** ¿Está completo el registro (los 4 datos principales)? */
export const logComplete = (e) =>
  !!e && e.sleep > 0 && !!e.mood && e.spend !== null && e.spend !== undefined && e.spend !== '' && (+e.water || 0) > 0;
