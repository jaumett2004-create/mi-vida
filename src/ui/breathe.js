// Respirar 1 minuto: un círculo que crece y se encoge para seguir el ritmo.
// 4 s tomar aire · 4 s mantener · 6 s soltar (soltar más despacio calma), 4 veces ≈ 1 minuto.
// La primera vez de cada día da un poco de XP de Mental.
import { showOverlay, hideOverlay, toast } from './dom.js';
import { sfx, haptic } from './fx.js';
import { BREATH_XP } from '../state/breath.js';

const PHASES = [
  { key: 'in', text: 'Toma aire', secs: 4, scale: 1 },
  { key: 'hold', text: 'Mantén', secs: 4, scale: 1 },
  { key: 'out', text: 'Suelta despacio', secs: 6, scale: 0.45 },
];
const ROUNDS = 4;

export function openBreathe(app) {
  let timers = [];
  const clear = () => {
    timers.forEach(clearTimeout);
    timers = [];
  };
  const already = !!app.state.breaths?.[app.day];
  showOverlay(
    `<div class="br" role="dialog" aria-label="Respirar un minuto">
      <button class="br-x" data-close aria-label="Cerrar">✕</button>
      <p class="br-kicker">Respira 1 minuto</p>
      <div class="br-stage"><div class="br-glow"></div><div class="br-ball"></div></div>
      <p class="br-text" aria-live="polite">Ponte cómodo</p>
      <p class="br-count"></p>
      <button class="btn primary big" data-start>Empezar</button>
      <p class="br-note">${already ? 'Hoy ya has sumado tu XP, pero puedes repetir cuando quieras.' : `Al terminar: +${BREATH_XP} XP de 🧠 Mental`}</p>
    </div>`,
    (o) => {
      const ball = o.querySelector('.br-ball');
      const glow = o.querySelector('.br-glow');
      const text = o.querySelector('.br-text');
      const count = o.querySelector('.br-count');
      const start = o.querySelector('[data-start]');
      const close = () => {
        clear();
        hideOverlay();
      };
      o.querySelector('[data-close]').addEventListener('click', close);
      start.addEventListener('click', () => {
        start.hidden = true;
        let t = 0;
        for (let r = 0; r < ROUNDS; r++) {
          for (const ph of PHASES) {
            timers.push(
              setTimeout(() => {
                text.textContent = ph.text;
                count.textContent = `${r + 1} de ${ROUNDS}`;
                ball.style.transitionDuration = glow.style.transitionDuration = `${ph.secs}s`;
                ball.style.transform = `scale(${ph.scale})`;
                glow.style.opacity = ph.key === 'out' ? 0.25 : 0.9;
                haptic(ph.key === 'hold' ? 8 : 15);
              }, t * 1000),
            );
            t += ph.secs;
          }
        }
        timers.push(
          setTimeout(() => {
            text.textContent = '¡Bien hecho!';
            count.textContent = '';
            ball.style.transform = 'scale(0.7)';
            sfx.complete();
            const first = !app.state.breaths?.[app.day];
            if (first) app.act((st) => void (st.breaths = { ...(st.breaths || {}), [app.day]: 1 }), { undoable: false, silent: true });
            timers.push(
              setTimeout(() => {
                hideOverlay();
                toast(first ? `🫁 Un minuto para ti · <b>+${BREATH_XP} XP</b> 🧠 Mental` : '🫁 Un minuto para ti', { kind: 'ok' });
              }, 1400),
            );
          }, t * 1000),
        );
      });
    },
    'breathe',
  );
}
