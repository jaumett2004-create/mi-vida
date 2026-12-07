// Bienvenida (solo la primera vez): 3 pasos cortos que explican la idea.
import { save, uid } from '../state/store.js';
import { TEMPLATES, addCourse } from '../state/courses.js';
import { showOverlay, hideOverlay } from './dom.js';
import { sfx, confetti } from './fx.js';

const STEPS = [
  {
    art: '<div class="ob-art"><img class="ob-logo" src="./icons/datum-icon-192.png" alt="" /><span class="ob-orb" style="--c:#ff5f57">💪</span><span class="ob-orb" style="--c:#a98bff">🧠</span><span class="ob-orb" style="--c:#4fa8ff">📚</span></div>',
    title: 'Bienvenido a Datum',
    text: 'Tu vida en datos: tienes 6 stats (Físico, Mental, Estudio, Disciplina, Energía y Dinero) que suben con lo que haces cada día. Si dejas una quieta más de 3 días, se desgasta.',
  },
  {
    art: '<div class="ob-art"><span class="ob-big">✅</span><span class="ob-pill">+60 XP</span><span class="ob-pill gold">🪙 +60</span></div>',
    title: 'Cumple, gana y sube de nivel',
    text: 'Cada desafío te da XP (puntos de experiencia) y monedas. Con la XP subes de nivel; con las monedas te das premios reales. Cada día hay una misión sorpresa que vale el doble.',
  },
  {
    art: '<div class="ob-art"><span class="ob-big">🗓️</span><span class="ob-pill">📅 Agenda</span><span class="ob-pill">🏋️ Entreno</span></div>',
    title: 'Todo tu día, en un sitio',
    text: 'Estudia con plan automático, temas, test y tarjetas; apunta tus entrenos y tu dinero, y organízate en la agenda. Todo se guarda solo en tu cuenta: entra con ella en el iPhone y el iPad y tendrás lo mismo en los dos.',
  },
  {
    pick: true,
    art: '<div class="ob-art"><span class="ob-big">📚</span></div>',
    title: '¿Qué estás estudiando?',
    text: 'Elige y te preparo las asignaturas. Luego lo cambias todo a tu gusto (y puedes tener varios cursos).',
  },
];

export function showOnboarding(app) {
  let i = 0;
  let picked = app.state.atpl.courses.length ? '' : 'oposicion';
  const asks = !app.state.atpl.courses.length; // solo si aún no tiene ningún curso
  const steps = asks ? STEPS : STEPS.filter((x) => !x.pick);
  const paint = (o) => {
    const s = steps[i];
    o.querySelector('.ob-card').innerHTML = `
      ${s.art}
      <h2>${s.title}</h2>
      <p>${s.text}</p>
      ${s.pick ? `<div class="ob-tpls">${TEMPLATES.map((t) => `<button data-tpl="${t.key}" class="${t.key === picked ? 'on' : ''}"><span>${t.icon}</span>${t.name}</button>`).join('')}<button data-tpl="" class="${picked === '' ? 'on' : ''}"><span>🙅</span>Nada por ahora</button></div>` : ''}
      <div class="ob-dots">${steps.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>
      <div class="ob-actions">
        ${i > 0 ? '<button class="btn" data-back>Atrás</button>' : '<button class="btn ghost" data-skip>Saltar</button>'}
        <button class="btn primary big" data-next>${i === steps.length - 1 ? '¡Empezar!' : 'Siguiente'}</button>
      </div>`;
  };
  const finish = () => {
    if (asks && picked) app.act((st) => void addCourse(st, uid, { template: picked }), { undoable: false, silent: true });
    app.state.settings.onboarded = true;
    save(app.state);
    hideOverlay();
    sfx.levelUp();
    confetti({ count: 120 });
  };
  showOverlay(
    `<div class="ob"><div class="ob-card"></div></div>`,
    (o) => {
      paint(o);
      o.addEventListener('click', (e) => {
        const tp = e.target.closest('[data-tpl]');
        if (tp) {
          picked = tp.dataset.tpl;
          sfx.tap();
          return paint(o);
        }
        if (e.target.closest('[data-next]')) {
          sfx.tap();
          if (i === steps.length - 1) return finish();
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
