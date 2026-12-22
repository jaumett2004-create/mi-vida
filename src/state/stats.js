// Colores validados para daltonismo y fondo oscuro (comprobados con un script de contraste y
// separación de colores). No cambies el orden sin volver a validarlos.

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

export const average = values => Object.values(values).reduce((a,b)=>a+b,0)/Object.keys(values).length;
