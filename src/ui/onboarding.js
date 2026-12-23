// Bienvenida (solo la primera vez): pasos cortos que explican la idea, tu nombre y qué partes usas.
import { save, uid, MODULES } from '../state/store.js';
import { maybeTour } from './tour.js';
import { TEMPLATES, addCourse } from '../state/courses.js';
import { showOverlay, hideOverlay, esc } from './dom.js';
import { sfx, confetti } from './fx.js';
import { ic } from './icons.js';

// Dibujos de línea propios (los emojis de los cursos y de las partes se quedan solo en los datos)
const big = (n) => `<div class="ob-art"><span class="ob-big">${ic(n)}</span></div>`;
const MOD_IC = { tareas: 'list', notas: 'journal', estudios: 'book', entreno: 'dumbbell', sueno: 'moon', dinero: 'euro' };
const TPL_IC = { clase: 'school', oposicion: 'temple', selectividad: 'cap', carrera: 'book', idioma: 'speak', carnet: 'car', atpl: 'plane' };

const STEPS = [
  {
    art: '<div class="ob-art"><img class="ob-logo" src="./icons/konsta-icon-192.png" alt="" /></div>',
    title: 'Te damos la bienvenida',
    text: 'Tu agenda, tus hábitos, tu estudio, tu descanso y tu dinero en un solo sitio, para tener el día claro de un vistazo.',
  },
  {
    art: big('check'),
    title: 'Apunta en segundos',
    text: 'Marca lo que haces y la nota del día sube sola: mezcla hábitos, foco, entreno y sueño. Con el tiempo verás qué te funciona.',
  },
  {
    name: true,
    art: big('user'),
    title: '¿Cómo te llamas?',
    text: 'Para saludarte cada día. Si prefieres, déjalo en blanco.',
  },
  {
    mods: true,
    art: big('parts'),
    title: '¿Qué quieres llevar aquí?',
    text: 'Hábitos, agenda y diario van siempre. Elige el resto: lo que no marques no saldrá (y lo puedes activar cuando quieras en Ajustes).',
  },
  {
    pick: true,
    art: big('cap'),
    title: '¿Qué estás estudiando?',
    text: 'Elige y te preparo las asignaturas. Luego lo cambias todo a tu gusto (y puedes tener varios cursos).',
  },
];

export function showOnboarding(app) {
  let i = 0;
  let picked = app.state.atpl.courses.length ? '' : 'oposicion';
  const asks = !app.state.atpl.courses.length; // solo si aún no tiene ningún curso
  let name = app.state.settings.name || '';
  const mods = Object.fromEntries(MODULES.map((m) => [m.key, app.state.settings.modules?.[m.key] !== false]));
  // el paso del curso solo si va a usar Estudios
  const steps = () => STEPS.filter((x) => !x.pick || (asks && mods.estudios));
  const paint = (o) => {
    const all = steps();
    const s = all[i];
    o.querySelector('.ob-card').innerHTML = `
      ${s.art}
      <h2>${s.title}</h2>
      <p>${s.text}</p>
      ${s.name ? `<input class="ob-name" data-obname maxlength="24" value="${esc(name)}" placeholder="Tu nombre" autocomplete="given-name" enterkeyhint="next" />` : ''}
      ${s.mods ? `<div class="ob-mods">${MODULES.map((m) => `<button data-obmod="${m.key}" class="${mods[m.key] ? 'on' : ''}"><span>${ic(MOD_IC[m.key]) || m.icon}</span><b>${m.name}</b><small>${m.desc}</small><i>${mods[m.key] ? '✓' : ''}</i></button>`).join('')}</div>` : ''}
      ${s.pick ? `<div class="ob-tpls">${TEMPLATES.map((t) => `<button data-tpl="${t.key}" class="${t.key === picked ? 'on' : ''}"><span>${ic(TPL_IC[t.key]) || t.icon}</span>${t.name}</button>`).join('')}<button data-tpl="" class="${picked === '' ? 'on' : ''}"><span>${ic('later')}</span>Nada por ahora</button></div>` : ''}
      <div class="ob-dots">${all.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>
      <div class="ob-actions">
        ${i > 0 ? '<button class="btn" data-back>Atrás</button>' : '<button class="btn ghost" data-skip>Saltar</button>'}
        <button class="btn primary big" data-next>${i === all.length - 1 ? '¡Empezar!' : 'Siguiente'}</button>
      </div>`;
  };
  const finish = () => {
    const course = asks && mods.estudios && picked;
    app.act(
      (st) => {
        if (course) addCourse(st, uid, { template: picked });
        st.settings.name = name.trim().slice(0, 24);
        st.settings.modules = { ...mods };
        st.settings.sleepAsked = app.day; // el primer día no se pregunta por una noche en la que aún no tenías la app
      },
      { undoable: false, silent: true },
    );
    app.state.settings.onboarded = true;
    save(app.state);
    hideOverlay();
    sfx.achievement();
    confetti({ count: 120 });
    setTimeout(() => maybeTour(app, app.tab), 1200); // y ahora, el tutorial del apartado en el que estás
  };
  showOverlay(
    `<div class="ob"><div class="ob-card"></div></div>`,
    (o) => {
      paint(o);
      o.addEventListener('input', (e) => {
        if (e.target.matches('[data-obname]')) name = e.target.value;
      });
      o.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && e.target.matches('[data-obname]')) o.querySelector('[data-next]').click();
      });
      o.addEventListener('click', (e) => {
        const md = e.target.closest('[data-obmod]');
        if (md) {
          mods[md.dataset.obmod] = !mods[md.dataset.obmod];
          sfx.tap();
          return paint(o);
        }
        const tp = e.target.closest('[data-tpl]');
        if (tp) {
          picked = tp.dataset.tpl;
          sfx.tap();
          return paint(o);
        }
        if (e.target.closest('[data-next]')) {
          sfx.tap();
          if (i === steps().length - 1) return finish();
          i++;
          paint(o);
        } else if (e.target.closest('[data-back]')) {
          i--;
          paint(o);
        } else if (e.target.closest('[data-skip]')) finish();
      });
    },
    'onboarding',
  );
}
