// A los 7 días de empezar: una sola pregunta. La respuesta se queda con los datos de la persona;
// solo sale de aquí si decide escribir un correo.
import { openSheet, closeSheet } from './dom.js';
import { diffDays } from '../state/dates.js';
import { MODULES, uses } from '../state/store.js';

export function wantsWeek1(state, day) {
  const n = diffDays(state.createdAt, day);
  return !!state.settings.onboarded && !state.settings.week1 && n >= 7 && n <= 30 && state.completions.length > 0;
}

export function openWeek1(app) {
  const save = (v) => app.act((s) => void (s.settings.week1 = { a: v, at: app.day }), { undoable: false, silent: true });
  const box = openSheet({
    title: 'Llevas una semana',
    footer: false,
    body: `<div class="hc" data-w1><p>¿Konsta te ayuda a ser más constante?</p>
      <button type="button" class="btn" data-a="si">Sí</button><button type="button" class="btn" data-a="poco">Un poco</button><button type="button" class="btn" data-a="no">No</button></div>`,
  });
  box.querySelector('[data-close]').addEventListener('click', () => app.state.settings.week1 || save('sin'));
  box.querySelector('[data-w1]').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.a) {
      save(b.dataset.a);
      const off = MODULES.some((m) => !uses(app.state, m.key));
      box.querySelector('[data-w1]').innerHTML = `<p>${b.dataset.a === 'no' ? 'Gracias por decirlo. Contarnos qué falla ayuda mucho.' : 'Gracias. Nos alegra.'}</p>
        <a class="btn primary" href="mailto:usadatum.support@gmail.com?subject=Mi%20primera%20semana%20con%20Konsta">Contar algo más por correo</a>
        ${off ? '<button type="button" class="btn" data-parts>Encender otra parte de la app</button>' : ''}<button type="button" class="btn" data-ok>Seguir</button>`;
      return;
    }
    closeSheet();
    if (b.dataset.parts !== undefined) app.setTab('ajustes');
  });
}
