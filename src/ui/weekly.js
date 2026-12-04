// Resumen semanal en "historias" (como Instagram o Spotify Wrapped): tarjetas a pantalla
// completa que pasan solas. Solo salen las que tienen algo que contar: nada de relleno.
import { buildStories } from '../state/stories.js';
import { showOverlay, hideOverlay } from './dom.js';
import { sfx, confetti } from './fx.js';

const STORY_MS = 5200;

export function showWeekly(app, ws) {
  const { cards } = buildStories(app.state, ws, { game: app.game, now: app.day });
  let i = 0;
  let timer = null;
  sfx.achievement();
  showOverlay(
    `<div class="sy" role="dialog" aria-label="Resumen de tu semana">
      <div class="sy-bars">${cards.map(() => '<span><i></i></span>').join('')}</div>
      <button class="sy-close" data-close aria-label="Cerrar">✕</button>
      <div class="sy-card"></div>
      <button class="sy-prev" data-prev aria-label="Anterior"></button><button class="sy-next" data-next aria-label="Siguiente"></button>
    </div>`,
    (o) => {
      const root = o.querySelector('.sy');
      const show = (n) => {
        clearTimeout(timer);
        if (n >= cards.length) return close();
        i = Math.max(0, n);
        const c = cards[i];
        root.className = `sy sy-${c.bg}`;
        root.querySelector('.sy-card').innerHTML = c.html;
        root.querySelectorAll('.sy-bars span').forEach((b, k) => {
          b.className = k < i ? 'done' : k === i ? 'now' : '';
          b.querySelector('i').style.animationDuration = `${STORY_MS}ms`;
        });
        if (i === cards.length - 1) confetti({ count: 80 });
        else timer = setTimeout(() => show(i + 1), STORY_MS);
      };
      const close = () => {
        clearTimeout(timer);
        hideOverlay();
      };
      root.addEventListener('click', (e) => {
        if (e.target.closest('[data-close], [data-ok]')) return close();
        if (e.target.closest('[data-prev]')) return show(i - 1);
        if (e.target.closest('[data-next]')) return show(i + 1);
      });
      show(0);
    },
    'weekly-wrap',
  );
}
