// Bienvenida (solo la primera vez): 3 pasos cortos que explican la idea.
import { save } from '../state/store.js';
import { showOverlay, hideOverlay } from './dom.js';
import { sfx, confetti } from './fx.js';

const STEPS = [
  {
    art: '<div class="ob-art"><span class="ob-big">🪵</span><span class="ob-orb" style="--c:#ff5f57">💪</span><span class="ob-orb" style="--c:#a98bff">🧘</span><span class="ob-orb" style="--c:#4fa8ff">📚</span></div>',
    title: 'El maniquí eres tú',
    text: 'Tienes 6 stats: Físico, Mente, Intelecto, Disciplina, Social y Finanzas. Cuando suben, tu maniquí se endereza, se pule y tu salón se ordena. Si los dejas más de 3 días quietos, se desgastan.',
  },
  {
    art: '<div class="ob-art"><span class="ob-big">✅</span><span class="ob-pill">+60 XP</span><span class="ob-pill gold">🪙 +60</span></div>',
    title: 'Cumple, gana y sube de nivel',
    text: 'Cada desafío te da XP (puntos de experiencia) y monedas. Con la XP subes de nivel; con las monedas te das premios reales. Cada día hay una misión sorpresa que vale el doble.',
  },
  {
    art: '<div class="ob-art"><span class="ob-big">✈️</span><span class="ob-pill">📅 Agenda</span><span class="ob-pill">🏋️ Entreno</span></div>',
    title: 'Todo tu día, en un sitio',
    text: 'Estudia el ATPL con temporizador y tarjetas de repaso, apunta tus entrenos y organízate en la agenda. Todo se guarda solo en este dispositivo: de vez en cuando guarda una copia en Perfil → Ajustes.',
  },
];

export function showOnboarding(app) {
  let i = 0;
  const paint = (o) => {
    const s = STEPS[i];
    o.querySelector('.ob-card').innerHTML = `
      ${s.art}
      <h2>${s.title}</h2>
      <p>${s.text}</p>
      <div class="ob-dots">${STEPS.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>
      <div class="ob-actions">
        ${i > 0 ? '<button class="btn" data-back>Atrás</button>' : '<button class="btn ghost" data-skip>Saltar</button>'}
        <button class="btn primary big" data-next>${i === STEPS.length - 1 ? '¡Empezar!' : 'Siguiente'}</button>
      </div>`;
  };
  const finish = () => {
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
        if (e.target.closest('[data-next]')) {
          sfx.tap();
          if (i === STEPS.length - 1) return finish();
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
