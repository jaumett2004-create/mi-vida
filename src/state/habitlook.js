// Icono y color de cada hábito. «stat» es su tipo por dentro (se conserva la clave de siempre para no
// perder datos): solo sirve para el icono, el color automático y para colocarlo en la agenda.
export const KINDS = [
  { key: 'fisico', icon: '💪', color: '#e76624' },
  { key: 'mente', icon: '🧠', color: '#9887ef' },
  { key: 'intelecto', icon: '📚', color: '#00a888' },
  { key: 'disciplina', icon: '⏰', color: '#d28e05' },
  { key: 'social', icon: '💬', color: '#e24d8b' },
  { key: 'finanzas', icon: '💶', color: '#338ced' },
];
const kindOf = (k) => KINDS.find((s) => s.key === k) ?? KINDS[3];

/** Colores que puedes elegir para un hábito (si no eliges, usa el de su tipo). */
export const HABIT_COLORS = ['#f97316', '#ef4444', '#ec4899', '#a855f7', '#6366f1', '#3b82f6', '#06b6d4', '#14b8a6', '#22c55e', '#84cc16', '#eab308', '#94a3b8'];
export const HABIT_ICONS = ['💪', '🏃', '🚶', '🧘', '🧠', '📖', '📚', '✍️', '⏰', '😴', '💧', '🥗', '💊', '🦷', '🧹', '💬', '💶', '📵', '🚭', '🌱'];

/** Icono y color con los que se pinta un hábito. */
export const habitLook = (ch) => {
  const k = kindOf(ch?.stat);
  return { key: k.key, icon: ch?.icon || k.icon, color: ch?.color || k.color };
};

/** Tipo que sugiere el nombre de un hábito nuevo (la persona ya no lo elige). */
export function guessKind(title) {
  const t = String(title || '').toLowerCase();
  if (/entren|gimnas|gym|corr(er|o)|pasos|andar|camin|nadar|bici|pesas|flexion|estir|deporte|agua|fruta|verdura|comer|proteín/.test(t)) return 'fisico';
  if (/estudi|tarjeta|temario|apuntes|oposi|repas|examen|ingl[eé]s|idioma/.test(t)) return 'intelecto';
  if (/leer|medit|respir|dormir|diario|gratitud|terapia/.test(t)) return 'mente';
  if (/amig|famili|pareja|llamar|hablar|quedar/.test(t)) return 'social';
  if (/gasto|ahorr|dinero|presupuesto|factura/.test(t)) return 'finanzas';
  return 'disciplina';
}

/** Los dos colores del brillo «halo» a partir de uno: el mismo tono, girado un poco a cada lado y más vivo. */
export function haloPair(hex) {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map((x) => x / 255);
  const max = Math.max(r, g, b);
  const d = max - Math.min(r, g, b);
  if (d < 0.14) return ['hsl(220 18% 80%)', 'hsl(225 14% 52%)']; // los grises se quedan grises
  const h = 60 * (max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4);
  return [`hsl(${Math.round(h + 16) % 360} 96% 68%)`, `hsl(${Math.round(h + 352) % 360} 86% 54%)`];
}
