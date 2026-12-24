// Solo hay un orbe. En Hoy está arriba, en grande; al ir a otra pantalla encoge, baja volando a la barra y hace de
// selector: va de botón en botón y toma el color de cada ámbito. Al volver a Hoy sube a su sitio.
// Es el mismo lienzo, que cambia de sitio: no se copia nada.
import { RM } from '../motion.js';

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
    if (down) dye();
    else orb.tint(null);
    btn.classList.add('away');
    Promise.all(anims.map((a) => a.finished))
      .then(() => {
        if (trip !== me) return;
        rest();
        if (down) slot.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.16,.84)' }, { transform: 'scale(.95,1.06)' }, { transform: 'none' }], { duration: 420, easing: 'ease-out' });
        else orb.pulse();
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
        slot.animate([{ transform: 'none' }, { transform: 'scale(1.3,.8)', offset: 0.35 }, { transform: 'scale(.94,1.07)', offset: 0.75 }, { transform: 'none' }], { duration: 620, easing: 'ease-out' });
    }
  };
  addEventListener('resize', () => !trip && rest());
  for (const n of ['webglcontextlost', 'webglcontextrestored']) orb.canvas.addEventListener(n, () => rest());
  rest();
}
