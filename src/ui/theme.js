// Día y noche: las horas las eliges tú en Ajustes (de serie: la noche a las 18:00 y el día a las 6:00).
const toMin = (t, def) => {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(t || ''));
  return m ? +m[1] * 60 + +m[2] : def;
};
let NIGHT = 18 * 60;
let DAY = 6 * 60;
/** Horas de día y noche elegidas en Ajustes ("18:00", "6:00"). */
export function setDayNight(nightFrom, dayFrom) {
  NIGHT = toMin(nightFrom, 18 * 60);
  DAY = toMin(dayFrom, 6 * 60);
}
/** ¿Es de noche? Acepta una hora (0–23) o una fecha. */
export function isNight(t = new Date()) {
  const m = t instanceof Date ? t.getHours() * 60 + t.getMinutes() : t * 60;
  return NIGHT > DAY ? m >= NIGHT || m < DAY : m >= NIGHT && m < DAY;
}
