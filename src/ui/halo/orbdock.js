// Solo hay un orbe. En Hoy está arriba, en grande; al ir a otra pantalla baja al botón «Hoy» y rueda por la barra,
// donde hace de selector: va de botón en botón y toma el color de cada ámbito. Al volver pasa por «Hoy» y sube (orbpath.js).
// Es el mismo lienzo, que cambia de sitio: no se copia nada.
import { RM } from '../motion.js';
import { orbPath, pickWay } from './orbpath.js';

const REACH = 1.5; // el lienzo es 1,5 veces la bola (orb.js)
const MINI = 50;

/** nav: la barra de abajo · sync: la pone al día · orb: lo que devuelve mountOrb · btn: el orbe grande de Hoy */
export function mountOrbDock(app, nav, sync, orb, btn) {
  if (!orb.host) return; // sin WebGL se queda el selector de color liso
  const slot = document.createElement('i');
  slot.className = 'ob orb-h';
  slot.setAttribute('aria-hidden', 'true');
  const blob = nav.querySelector('.blob');
  blob.append(slot);
  const mix = (h) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(h.slice(i, i + 2), 16) * 0.55 + 255 * 0.45).toString(16).padStart(2, '0')).join('');
  /** El color del ámbito en el que estás. */
  function dye() {
    const cs = getComputedStyle(blob);
    const [a, b] = ['--c1', '--c2'].map((n) => cs.getPropertyValue(n).trim());
    if (/^#[0-9a-f]{6}$/i.test(a) && /^#[0-9a-f]{6}$/i.test(b)) orb.tint([b, a, mix(a)]);
  }

  let trip = null; // el viaje en marcha: { layer, anim }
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
    t.anim.cancel();
    t.layer.remove();
  }

  /** Lo deja donde toca, sin viaje. */
  function rest() {
    const down = app.tab !== 'hoy' && can();
    if (down) orb.host(slot, MINI), dye();
    else orb.host(null), orb.tint(null);
    stop();
    nav.classList.toggle('orbsel', can());
    nav.classList.toggle('docked', down);
    nav.classList.remove('fly');
    btn.classList.toggle('away', down);
  }

  function go(from) {
    const down = app.tab !== 'hoy';
    // el selector se coloca ya en su botón, sin deslizarse: quien viaja es el orbe
    nav.classList.add('fly');
    const to = ball(down ? slot : btn);
    const home = ball(nav.querySelector('[data-g="0"]'));
    if (RM || !from || !to || !home || !can() || document.hidden) return rest();
    const big = Math.max(from.d, to.d);
    // si Hoy está bajada, el orbe queda por encima de la pantalla: sale (o entra) justo por el borde
    for (const p of [from, to]) p.y = Math.max(p.y, -big * 0.6);
    const layer = document.createElement('div');
    layer.className = 'orb-fly';
    layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = '<div class="orb-h"></div>';
    const ball2 = layer.firstChild;
    layer.style.width = layer.style.height = `${big}px`;
    layer.style.left = layer.style.top = `${-big / 2}px`;
    nav.append(layer); // dentro de la barra: por encima de la pantalla y por debajo de los iconos
    const o = nav.getBoundingClientRect();
    // el camino va siempre de la barra a su sitio; al bajar se recorre al revés
    const path = orbPath(down ? to : from, home, down ? from : to, pickWay(), innerWidth, { down, pace: down ? 1.2 : 1.8 });
    const n = Math.round(path.ms / 20);
    const steps = Array.from({ length: n + 1 }, (_, i) => {
      const s = path.at(down ? 1 - i / n : i / n);
      return { transform: `translate(${(s.x - o.left - nav.clientLeft).toFixed(1)}px, ${(s.y - o.top - nav.clientTop).toFixed(1)}px) scale(${((s.d / big) * s.sx).toFixed(4)}, ${((s.d / big) * s.sy).toFixed(4)})`, opacity: 0.82 + 0.18 * Math.min(1, s.k * 3) };
    });
    const anim = layer.animate(steps, { duration: path.ms, fill: 'both' });
    orb.host(ball2, big);
    stop();
    const me = (trip = { layer, anim });
    nav.classList.toggle('docked', down);
    // en la barra lleva el color del ámbito; al despegar de «Hoy» va tomando los del día
    setTimeout(() => trip === me && (down ? dye() : orb.tint(null)), down ? path.ms * (1 - path.turn) - 220 : path.ms * path.turn);
    btn.classList.add('away');
    anim.finished
      .then(() => {
        if (trip === me) rest();
      })
      .catch(() => {}); // otro viaje lo ha cortado
  }

  const set = app.setTab.bind(app);
  app.setTab = (tab) => {
    const was = app.tab;
    const from = ball(orb.canvas, REACH); // antes de que Hoy se esconda
    const x0 = blob.style.getPropertyValue('--k');
    set(tab);
    sync();
    if ((was === 'hoy') !== (app.tab === 'hoy')) go(was ? from : null);
    else if (trip) go(from); // ha cambiado de botón a medio vuelo
    else {
      rest();
      // de un botón a otro se estira como una gota
      if (!RM && nav.classList.contains('docked') && x0 !== blob.style.getPropertyValue('--k'))
        slot.animate([{ transform: 'none' }, { transform: 'scale(1.1,.94)', offset: 0.35 }, { transform: 'scale(.98,1.02)', offset: 0.75 }, { transform: 'none' }], { duration: 620, easing: 'ease-out' });
    }
  };
  addEventListener('resize', () => !trip && rest());
  for (const n of ['webglcontextlost', 'webglcontextrestored']) orb.canvas.addEventListener(n, () => rest());
  rest();
}
