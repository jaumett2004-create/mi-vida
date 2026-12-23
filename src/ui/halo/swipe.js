// Deslizar de lado para pasar a la pantalla vecina del mismo ámbito (Hoy · Hábitos · Tareas…).
// La pantalla sigue al dedo; si no llegas, vuelve a su sitio. Lo que ya se mueve de lado
// (el orbe, las filas de chips, las barras) y el borde del móvil (volver atrás) se respetan.
import { buzz, RM } from '../motion.js';

const EDGE = 24;
const OUT = 'cubic-bezier(.2,.8,.2,1)';

/** ¿El dedo ha empezado sobre algo que ya usa el gesto de lado? */
function busy(el, view) {
  if (el.closest('.hx-orb, input, textarea, select, [contenteditable="true"]')) return true;
  for (let n = el; n && n !== view; n = n.parentElement)
    if (n.scrollWidth > n.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(n).overflowX)) return true;
  return false;
}

/** next(±1) devuelve la pantalla vecina o undefined; go(tab) la abre. */
export function mountSwipe(view, { next, go }) {
  const body = () => [...view.children].filter((x) => x.offsetParent);
  let s = null;
  let mute = 0;
  const move = (x) => body().forEach((n) => { n.style.translate = x ? `${x}px 0` : ''; n.style.opacity = x ? String(1 - Math.min(0.5, Math.abs(x) / 420)) : ''; });
  const slide = (from, to, ms) => Promise.all(body().map((n) => n.animate([{ translate: `${from}px 0`, opacity: 1 - Math.min(0.9, Math.abs(from) / 420) }, { translate: `${to}px 0`, opacity: 1 - Math.min(0.9, Math.abs(to) / 420) }], { duration: ms, easing: OUT }).finished)).catch(() => {});

  view.addEventListener('touchstart', (e) => {
    const t = e.touches[0];
    if (s?.on) move(0);
    s = null;
    if (e.touches.length > 1 || innerWidth > 999 || t.clientX < EDGE || t.clientX > innerWidth - EDGE || busy(e.target, view)) return;
    s = { x: t.clientX, y: t.clientY, at: e.timeStamp, el: e.target, dx: 0, on: false };
  }, { passive: true });

  view.addEventListener('touchmove', (e) => {
    if (!s) return;
    const t = e.touches[0];
    const dx = t.clientX - s.x;
    const dy = t.clientY - s.y;
    if (!s.on) {
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
      if (Math.abs(dx) < Math.abs(dy) * 1.4 || !e.cancelable) return void (s = null); // va de arriba abajo
      s.on = true;
      s.x += Math.sign(dx) * 10;
      s.el.dispatchEvent(new PointerEvent('pointercancel', { bubbles: true })); // que no salte el «mantener pulsado»
    }
    e.preventDefault();
    s.to = next(dx < 0 ? 1 : -1);
    s.dx = t.clientX - s.x;
    s.v = (s.dx - (s.px ?? 0)) / Math.max(1, e.timeStamp - (s.pt ?? s.at));
    s.px = s.dx;
    s.pt = e.timeStamp;
    if (!RM) move(s.dx * (s.to ? 0.85 : 0.18));
  }, { passive: false });

  const end = async (e) => {
    const g = s;
    s = null;
    if (!g?.on) return;
    mute = e.timeStamp + 350;
    const x = RM ? 0 : g.dx * (g.to ? 0.85 : 0.18);
    const dir = Math.sign(g.dx);
    const ok = e.type === 'touchend' && g.to && (Math.abs(g.dx) > innerWidth * 0.28 || (Math.abs(g.dx) > 30 && g.v * dir > 0.45));
    move(0);
    if (!ok) return void (x && slide(x, 0, 320));
    buzz(5);
    go(g.to, RM ? 0 : -dir);
  };
  view.addEventListener('touchend', end);
  view.addEventListener('touchcancel', end);
  // al soltar no se pulsa lo que había debajo
  view.addEventListener('click', (e) => { if (e.timeStamp < mute) { e.preventDefault(); e.stopPropagation(); } }, true);
}

/** La pantalla que llega entra desde el lado del que tiras. */
export function enter(view, dir) {
  if (!dir || RM) return;
  for (const n of view.children) if (n.offsetParent) n.animate([{ translate: `${dir * 90}px 0`, opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 340, easing: OUT });
}
