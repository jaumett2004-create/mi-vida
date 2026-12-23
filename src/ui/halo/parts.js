// «Añadir más»: enseña las partes de la app que aún no usas y las enciende con un toque.
// Es lo mismo que Ajustes → «Partes de la app», pero a mano: sin esto, nadie sabía que existían.
import { MODULES, uses } from '../../state/store.js';
import { askHealth, healthOk } from '../health.js';
import { openSheet, closeSheet } from '../dom.js';
import { ic } from '../icons.js';
import { buzz } from '../motion.js';

const LOOK = {
  tareas: ['list', 'Lo que tienes que hacer, y te busco un hueco'],
  notas: ['journal', 'Ideas, listas y tu diario'],
  estudios: ['book', 'Asignaturas, exámenes y un cronómetro'],
  entreno: ['dumbbell', 'Tus deportes y lo que levantas'],
  sueno: ['moon', 'Cuánto duermes y a qué hora acostarte'],
  dinero: ['euro', 'En qué se va y cuánto te queda'],
};

export const partsOff = (st) => MODULES.filter((m) => !uses(st, m.key));

export function openParts(app) {
  const list = partsOff(app.state); // la lista no se mueve mientras eliges
  const box = openSheet({ title: 'Añadir más', footer: false, body: '<div class="pts" data-pts></div>' });
  const el = box.querySelector('[data-pts]');
  const draw = () => {
    el.innerHTML = `<p>Toca para encenderla. La quitas cuando quieras en Ajustes y no se borra nada.</p>${list
      .map((m) => {
        const on = uses(app.state, m.key);
        return `<button type="button" class="pts-r${on ? ' on' : ''}" data-on="${m.key}"><i aria-hidden="true">${ic(LOOK[m.key][0])}</i><span><b>${m.name}</b><small>${LOOK[m.key][1]}</small></span><em>${on ? 'Abrir ›' : 'Añadir'}</em></button>`;
      })
      .join('')}`;
  };
  draw();
  el.addEventListener('click', (e) => {
    const m = MODULES.find((x) => x.key === e.target.closest('[data-on]')?.dataset.on);
    if (!m) return;
    if (uses(app.state, m.key)) {
      buzz(5);
      closeSheet();
      return void setTimeout(() => app.setTab(m.tab), 240);
    }
    const on = () => app.act((s) => void (s.settings.modules = { ...(s.settings.modules || {}), [m.key]: true }), { undoable: false, silent: true });
    // el sueño son datos de salud: antes hace falta su sí
    if (m.key === 'sueno' && !healthOk(app.state)) {
      closeSheet();
      return void setTimeout(() => askHealth(app, () => app.setTab('sueno')), 300);
    }
    buzz([6, 30, 10]);
    on();
    draw();
  });
}
