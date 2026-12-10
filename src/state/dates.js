// Fechas como texto "AAAA-MM-DD" en la hora local del dispositivo.

export function dayKey(d = new Date()) {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${dd}`;
}

export const today = () => dayKey(new Date());

export function parseDay(k) {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(k, n) {
  const d = parseDay(k);
  d.setDate(d.getDate() + n);
  return dayKey(d);
}

/** Días que van de a hasta b (b − a). */
export function diffDays(a, b) {
  return Math.round((parseDay(b) - parseDay(a)) / 86400000);
}

/** Lunes de la semana de ese día. */
export function weekStart(k) {
  const d = parseDay(k);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return dayKey(d);
}

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

export function shortDate(k) {
  const d = parseDay(k);
  return `${d.getDate()} ${MESES[d.getMonth()]}`;
}

export function longToday() {
  const d = new Date();
  const dia = DIAS[d.getDay()];
  return `${dia[0].toUpperCase()}${dia.slice(1)}, ${d.getDate()} ${MESES[d.getMonth()]}`;
}

export function dayOfYear(k) {
  const d = parseDay(k);
  return Math.round((d - new Date(d.getFullYear(), 0, 0)) / 86400000); // round: en verano un día «dura» 23 h contando desde enero
}
