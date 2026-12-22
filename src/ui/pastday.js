// «¿Se te olvidó apuntar algo ayer?» — marcar hábitos en un día pasado reciente.
import { ic } from './icons.js';
import { habitLook } from '../state/habitlook.js';
import { addDays } from '../state/dates.js';
import { pastDayItems, toggleOn, canMarkOn, PAST_DAYS } from '../state/habitplus.js';
import { esc, toast, openSheet } from './dom.js';
import { haptic, sfx } from './fx.js';

const DIAS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const dayLabel = (d, now) => {
  const n = Math.round((new Date(`${now}T12:00`) - new Date(`${d}T12:00`)) / 864e5);
  if (n === 1) return 'Ayer';
  if (n === 2) return 'Anteayer';
  const x = new Date(`${d}T12:00`);
  return `${DIAS[x.getDay()]} ${x.getDate()}`;
};

/** Días que se pueden apuntar (de más reciente a más antiguo). */
export const pastDays = (app) => Array.from({ length: PAST_DAYS }, (_, i) => addDays(app.day, -(i + 1))).filter((d) => canMarkOn(app.state, d, app.day));

/** Resumen corto de ayer para el botón: { n, total } o null si no hay nada que apuntar. */
export function yesterdayInfo(app) {
  const y = addDays(app.day, -1);
  if (!canMarkOn(app.state, y, app.day)) return null;
  const items = pastDayItems(app.state, y).filter((x) => !x.skipped && x.ch.type === 'diario');
  if (!items.length) return null;
  return { n: items.filter((x) => x.st === 'done').length, total: items.length };
}

export function pastDayButton(app) {
  const info = yesterdayInfo(app);
  if (!info) return '';
  const all = info.n >= info.total;
  return `<button type="button" class="pd-btn${all ? ' ok' : ''}" data-pastday><span class="pd-ic">${ic('calendar')}</span><span><b>Ayer: ${info.n} de ${info.total}</b><small>${all ? '¡Día completo! Toca para revisarlo' : '¿Se te olvidó apuntar algo?'}</small></span><em>Apuntar ›</em></button>`;
}

export function openPastDay(app, date = addDays(app.day, -1)) {
  const days = pastDays(app);
  if (!days.length) return toast('Todavía no hay días anteriores para apuntar.');
  if (!days.includes(date)) date = days[0];
  const body = () => {
    const items = pastDayItems(app.state, date);
    const rows = items
      .map(({ ch, st, skipped }) => {
        const s = habitLook(ch);
        const note = st === 'other' ? 'Ya hecho otro día de esa semana' : skipped ? 'Ese día lo saltaste (descanso)' : ch.type === 'semanal' ? 'Semanal' : ch.goal?.amount ? `Meta: ${ch.goal.amount} ${esc(ch.goal.unit || '')}` : 'Diario';
        return `<button type="button" class="pd-row ${st}" style="--c:${s.color}" data-pdid="${ch.id}" ${st === 'other' ? 'disabled' : ''} aria-pressed="${st === 'done'}">
          <i class="pd-check">${st === 'done' ? '✓' : ''}</i><span><b>${esc(ch.title)}</b><small>${note}</small></span></button>`;
      })
      .join('');
    const daily = items.filter((x) => x.ch.type === 'diario' && !x.skipped);
    const done = daily.filter((x) => x.st === 'done').length;
    return `
      <div class="pd-days">${days.map((d) => `<button type="button" data-pdday="${d}" class="${d === date ? 'on' : ''}">${dayLabel(d, app.day)}</button>`).join('')}</div>
      <p class="pd-sum">${done} de ${daily.length} hábitos diarios hechos ese día</p>
      <div class="pd-list">${rows || '<p class="empty">No había hábitos ese día.</p>'}</div>
      <p class="note">Puedes apuntar hasta ${PAST_DAYS} días atrás. Tu racha se recalcula sola.</p>`;
  };
  openSheet({
    title: `${ic('calendar')} Apuntar otro día`,
    body: body(),
    footer: false,
    onMount: (box) => {
      const form = box.querySelector('form'); // la caja se reutiliza; el formulario es nuevo cada vez
      const paint = () => (form.querySelector('.sheet-body').innerHTML = body());
      form.addEventListener('click', (e) => {
        const dd = e.target.closest('[data-pdday]');
        if (dd) {
          date = dd.dataset.pdday;
          sfx.tap?.();
          return paint();
        }
        const b = e.target.closest('[data-pdid]');
        if (!b || b.disabled) return;
        let r;
        app.act((st) => void (r = toggleOn(st, b.dataset.pdid, date, app.day)), { label: null });
        if (r?.refused) return toast('Ese día ya no se puede cambiar.');
        if (r?.other) return toast('Ese hábito ya lo hiciste otro día de esa semana.');
        haptic?.();
        if (r?.done) {
          sfx.tap?.();
          toast(`${ic('checkCircle')} Apuntado en ${dayLabel(date, app.day).toLowerCase()}`, { kind: 'ok', action: { label: 'Deshacer', onClick: () => (app.undo(), paint()) } });
        }
        paint();
      });
    },
  });
}
