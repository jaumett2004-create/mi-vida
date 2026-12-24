// Solo hay un orbe. En Hoy está arriba, en grande; al ir a otra pantalla encoge y baja volando al botón «Hoy» de la
// barra (en lugar de la casita), y al volver sube a su sitio. Es el mismo lienzo, que cambia de sitio: no se copia nada.
import { RM } from '../motion.js';

const REACH = 1.5; // el lienzo es 1,5 veces la bola (orb.js)
const MINI = 26;

/** nav: la barra de abajo · orb: lo que devuelve mountOrb · btn: el orbe grande de Hoy */
export function mountOrbDock(app, nav, orb, btn) {
  if (!orb.host) return; // sin WebGL se queda la casita
  const slot = document.createElement('i');
  slot.className = 'ob orb-h';
  slot.setAttribute('aria-hidden', 'true');
  nav.querySelector('[data-g="0"]').prepend(slot);

  let trip = null; // el viaje en marcha: { layer, anims }
  const can = () => nav.offsetWidth > 0 && orb.ok(); // en ordenador no hay barra: el orbe no se mueve de Hoy
  /** Centro y diámetro de una bola. */
  const ball = (el, k = 1) => {
    const r = el.getBoundingClientRect();
    return r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2, d: r.width / k } : null;
  };

  function stop() {
    if (!trip) return;
    const t = trip;
    trip = null;
    t.anims.forEach((a) => a.cancel());
    t.layer.remove();
  }

  /** Lo deja donde toca, sin viaje. */
  function rest() {
    const down = app.tab !== 'hoy' && can();
    if (down) orb.host(slot, MINI);
    else orb.host(null);
    stop();
    nav.classList.toggle('docked', down);
    btn.classList.toggle('away', down);
  }

  function go(from) {
    const down = app.tab !== 'hoy';
    const to = ball(down ? slot : btn);
    if (RM || !from || !to || !can() || document.hidden) return rest();
    const big = Math.max(from.d, to.d);
    // si Hoy está bajada, el orbe queda por encima de la pantalla: sale (o entra) justo por el borde
    for (const p of [from, to]) p.y = Math.max(p.y, -big * 0.6);
    const layer = document.createElement('div');
    layer.className = 'orb-fly';
    layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = '<div><div class="orb-h"></div></div>';
    const mid = layer.firstChild;
    const ball2 = mid.firstChild;
    layer.style.width = layer.style.height = `${big}px`;
    layer.style.left = layer.style.top = `${-big / 2}px`;
    document.body.append(layer);
    // de lado, de arriba abajo y el tamaño van cada uno a su ritmo: por eso hace una curva
    const o = { duration: down ? 620 : 680, fill: 'both' };
    const anims = [
      layer.animate([{ transform: `translateX(${from.x}px)` }, { transform: `translateX(${to.x}px)` }], { ...o, easing: down ? 'cubic-bezier(.45,0,.25,1)' : 'cubic-bezier(.3,0,.2,1)' }),
      mid.animate([{ transform: `translateY(${from.y}px)` }, { transform: `translateY(${to.y}px)` }], { ...o, easing: down ? 'cubic-bezier(.6,-.12,.35,1)' : 'cubic-bezier(.2,.75,.25,1.04)' }),
      ball2.animate([{ transform: `scale(${from.d / big})` }, { transform: `scale(${to.d / big})` }], { ...o, easing: down ? 'cubic-bezier(.3,0,.2,1)' : 'cubic-bezier(.4,0,.2,1.08)' }),
    ];
    orb.host(ball2, big);
    stop();
    const me = (trip = { layer, anims });
    nav.classList.toggle('docked', down);
    btn.classList.add('away');
    Promise.all(anims.map((a) => a.finished))
      .then(() => {
        if (trip !== me) return;
        rest();
        if (down) slot.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.28,.8)' }, { transform: 'scale(.92,1.1)' }, { transform: 'none' }], { duration: 420, easing: 'ease-out' });
        else orb.pulse();
      })
      .catch(() => {}); // otro viaje lo ha cortado
  }

  const set = app.setTab.bind(app);
  app.setTab = (tab) => {
    const was = app.tab;
    const from = ball(orb.canvas, REACH); // antes de que Hoy se esconda
    set(tab);
    if ((was === 'hoy') !== (app.tab === 'hoy')) go(was ? from : null);
    else if (!trip) rest();
  };
  addEventListener('resize', () => !trip && rest());
  for (const n of ['webglcontextlost', 'webglcontextrestored']) orb.canvas.addEventListener(n, () => rest());
  rest();
}
