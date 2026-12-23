// Normas de los Fundadores (docs/legal/fundadores.md), en un solo sitio.
// Lo usan el robot (index.ts) y las pruebas (tests/legal.test.mjs).
export const FOUNDERS = 50; // norma 1: los Nº 1 al 50 (eran 100 hasta el 23 dic 2026)
export const DAYS_TO_JOIN = 30; // norma 2: 30 días para crear la cuenta tras la invitación
const DAY = 864e5;

/** Norma 2: ¿perdió la plaza? Invitado hace más de 30 días y sin cuenta (o la creó tarde). */
export function lostPlace(r, now = Date.now()) {
  if (r.founder || !r.invited_at) return false;
  const limit = Date.parse(r.invited_at) + DAYS_TO_JOIN * DAY;
  return r.joined_at ? Date.parse(r.joined_at) > limit : now > limit;
}

/** Los Nº que ocupan hoy las 50 plazas: primero quien ya es Fundador; luego, por orden, quien no ha perdido la plaza.
 *  Así, si el Nº 40 pierde la suya, la ocupa el Nº 51. */
export function founderNos(rows, now = Date.now()) {
  const list = rows.filter((r) => r.no).sort((a, b) => a.no - b.no);
  const out = new Set(list.filter((r) => r.founder).map((r) => r.no));
  for (const r of list) {
    if (out.size >= FOUNDERS) break;
    if (!lostPlace(r, now)) out.add(r.no);
  }
  return out;
}

/** Fecha límite para entrar (hoy + 30 días), escrita como en el correo: «10 de enero de 2027». */
export function deadlineText(from = new Date()) {
  const d = new Date(from.getTime() + DAYS_TO_JOIN * DAY);
  return new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Madrid' }).format(d);
}
