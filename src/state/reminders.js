// Recordatorios: se exportan a un archivo de calendario (.ics) que el Calendario del
// iPhone/iPad importa con sus propias alarmas. Así suenan aunque la app esté cerrada,
// sin servidores ni pagos (una web no puede programar avisos locales en iOS por sí sola).
import { today, addDays } from './dates.js';
import { isoWeekday } from './agenda.js';

export const WEEKDAYS = [
  { n: 1, short: 'L', ics: 'MO' },
  { n: 2, short: 'M', ics: 'TU' },
  { n: 3, short: 'X', ics: 'WE' },
  { n: 4, short: 'J', ics: 'TH' },
  { n: 5, short: 'V', ics: 'FR' },
  { n: 6, short: 'S', ics: 'SA' },
  { n: 7, short: 'D', ics: 'SU' },
];

export const REMINDER_PRESETS = [
  { title: 'Registro del día en Mi vida', time: '21:30', days: [1, 2, 3, 4, 5, 6, 7] },
  { title: 'Bloque de estudio ATPL', time: '09:00', days: [1, 2, 3, 4, 5] },
  { title: 'Repasar tarjetas', time: '19:00', days: [1, 2, 3, 4, 5, 6, 7] },
  { title: 'Guardar copia de seguridad de Mi vida', time: '20:00', days: [7] },
];

const esc = (t) => String(t).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
const dt = (date, hhmm) => `${date.replace(/-/g, '')}T${(hhmm || '00:00').replace(':', '')}00`;
const stamp = () => new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');

/** Primera fecha (desde hoy) que cae en uno de los días elegidos. */
function firstDate(days, from) {
  for (let i = 0; i < 7; i++) {
    const d = addDays(from, i);
    if (days.includes(isoWeekday(d))) return d;
  }
  return from;
}

/**
 * Genera el texto .ics.
 *  - reminders: [{ id, title, time, days }] → eventos semanales de 5 min con alarma a la hora exacta.
 *  - events: [{ id, title, date, start, end, allDay }] → eventos sueltos con alarma 10 min antes.
 */
export function buildIcs({ reminders = [], events = [] }, now = today()) {
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Mi vida//ES', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
  for (const r of reminders) {
    if (!r.days?.length) continue;
    const start = firstDate(r.days, now);
    const [h, m] = r.time.split(':').map(Number);
    const endMin = h * 60 + m + 5;
    const end = `${String(Math.floor(endMin / 60) % 24).padStart(2, '0')}:${String(endMin % 60).padStart(2, '0')}`;
    L.push(
      'BEGIN:VEVENT',
      `UID:${r.id}@mi-vida`,
      `DTSTAMP:${stamp()}`,
      `DTSTART:${dt(start, r.time)}`,
      `DTEND:${dt(start, end)}`,
      `RRULE:FREQ=WEEKLY;BYDAY=${r.days.map((d) => WEEKDAYS[d - 1].ics).join(',')}`,
      `SUMMARY:${esc(r.title)}`,
      'DESCRIPTION:Recordatorio de Mi vida',
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${esc(r.title)}`,
      'TRIGGER:PT0M',
      'END:VALARM',
      'END:VEVENT',
    );
  }
  for (const e of events) {
    L.push('BEGIN:VEVENT', `UID:${e.id}@mi-vida`, `DTSTAMP:${stamp()}`);
    if (e.allDay) L.push(`DTSTART;VALUE=DATE:${e.date.replace(/-/g, '')}`, `DTEND;VALUE=DATE:${addDays(e.date, 1).replace(/-/g, '')}`);
    else L.push(`DTSTART:${dt(e.date, e.start)}`, `DTEND:${dt(e.date, e.end)}`);
    L.push(`SUMMARY:${esc(e.title)}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(e.title)}`, 'TRIGGER:-PT10M', 'END:VALARM', 'END:VEVENT');
  }
  L.push('END:VCALENDAR');
  return L.join('\r\n') + '\r\n';
}
