// Maqueta: no instala, no pide permisos y no guarda nada. El orbe y las pantallas del tutorial son los de la app.
import '@fontsource/urbanist/latin-400.css';
import '@fontsource/urbanist/latin-500.css';
import './bienvenida.css';
import { mountOrb } from '../../../../src/ui/halo/orb.js';
import icono from './icono.png';
import hoy from './hoy.jpg';
import abajo from './hoy-abajo.jpg';
import partes from './partes.jpg';
import elegir from './elegir.jpg';

const ph = document.querySelector('[data-ph]');
const scr = document.querySelector('[data-scr]');
const orb = mountOrb(document.querySelector('[data-orb]'));
const S = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const SHARE = S('<path d="M12 15V3.5M8 7.2l4-3.9 4 3.9"/><path d="M7.5 10.5H6A1.5 1.5 0 004.5 12v7A1.5 1.5 0 006 20.5h12a1.5 1.5 0 001.5-1.5v-7a1.5 1.5 0 00-1.5-1.5h-1.5"/>');
const PLUS = S('<rect x="4" y="4" width="16" height="16" rx="4.5"/><path d="M12 8.5v7M8.5 12h7"/>');
const DOTS = S('<path d="M6 12v.01M12 12v.01M18 12v.01" stroke-width="3"/>');
const BACK = S('<path d="M15 5l-7 7 7 7"/>');
const FWD = S('<path d="M9 5l7 7-7 7"/>');
const TABS = S('<rect x="4" y="8" width="12" height="12" rx="3"/><path d="M9 4h8a3 3 0 013 3v8"/>');
const BOOK = S('<path d="M12 6.5C10 5 7 5 4 5.5v13c3-.5 6-.5 8 1 2-1.5 5-1.5 8-1v-13c-3-.5-6-.5-8 1zM12 6.5v13"/>');
const page = '<div class="ghost" style="top:70px;right:120px"></div><div class="ghost" style="top:96px;right:60px"></div><div class="ghost" style="top:122px;right:90px"></div>';
const blank = (n) => Array.from({ length: n }, () => '<div class="row"><i></i><span class="ghost2"></span></div>').join('');
const back = `<header><button class="back" data-go="-1" aria-label="Volver">${BACK}</button></header>`;
const step = (n, of, h, p, where, art, next = 'Ya está, sigue') => `${back}<h2>${h}</h2><p>${n} de ${of}. ${p}</p><div class="draw ${where}"><div class="ip" role="img" aria-label="Dibujo de un iPhone con el sitio marcado">${art}</div></div><button class="go" data-go="1">${next}</button>`;
const bar26 = (hit) => `<div class="bar"><span class="r">${BACK}</span><span class="url">konsta-app.pages.dev</span><span class="r ${hit ? 'hit' : ''}">${DOTS}</span></div>`;
const add = (n, of) => step(n, of, 'Elige «Añadir a pantalla de inicio»', ph.dataset.ios === '26' ? 'Si no lo ves, toca «Ver más» y baja por la lista.' : 'Baja un poco por la lista.', 'low', `${page}<div class="sheet"><div class="apps"><i></i><i></i><i></i><i></i></div><div class="list">${blank(2)}<div class="row hit">${PLUS}<span>Añadir a pantalla de inicio</span></div>${blank(2)}</div></div>`);
const ok = (n, of) => step(n, of, 'Toca «Añadir»', 'Arriba a la derecha. No cambies nada más.', 'top', `<div class="dlg"><div class="h"><span>Cancelar</span><b>Añadir a inicio</b><span class="hit">Añadir</span></div><div class="k"><img src="${icono}" alt=""><span>Konsta<small>konsta-app.pages.dev</small></span></div></div>`, 'La he añadido');
const tip = (n, img, spot, pos, h, p, next = 'Siguiente') => `<img src="${img}" alt="Pantalla de Hoy"><div class="spot" data-spot="${spot}"></div><div class="tip" data-pos="${pos}"><small>${n} de 5</small><b>${h}</b><p>${p}</p><div><button data-to="fin">Saltar</button><button class="n" data-go="1">${next}</button></div></div>`;

const V = {
  0: () => `<header><span class="logo">Konsta<i></i></span></header><div class="sp"></div><h1>Lo primero: ponme en tu pantalla de inicio</h1><p>Así puedo avisarte y tienes todo en un solo sitio. Es menos de un minuto y te lo enseño con dibujos.</p><button class="go" data-go="1">Enséñame</button><button class="alt" data-to="avisos">Ahora no</button>`,
  p1: () => (ph.dataset.ios === '26' ? step(1, 4, 'Toca los tres puntos', 'Abajo a la derecha, en Safari.', 'low', page + bar26(1)) : step(1, 3, 'Toca «Compartir»', 'Abajo, en el centro. En el iPad está arriba.', 'low', `${page}<div class="oldurl">konsta-app.pages.dev</div><div class="bar old"><span>${BACK}</span><span>${FWD}</span><span class="hit">${SHARE}</span><span>${BOOK}</span><span>${TABS}</span></div>`)),
  p2: () => step(2, 4, 'Toca «Compartir»', 'Sale al tocar los tres puntos.', 'low', `${page}<div class="pop"><div class="row hit">${SHARE}<span>Compartir</span></div>${blank(3)}</div>${bar26(0)}`),
  p3: () => (ph.dataset.ios === '26' ? add(3, 4) : add(2, 3)),
  p4: () => (ph.dataset.ios === '26' ? ok(4, 4) : ok(3, 3)),
  abrir: () => `${back}<h2>Ahora ábreme desde mi icono</h2><p>Sal de Safari y búscame en tu pantalla. Entra con el mismo correo y la misma contraseña: lo tuyo ya está ahí.</p><div class="draw top"><div class="ip"><div class="home">${'<i></i>'.repeat(5)}<span class="kon"><img src="${icono}" alt="Icono de Konsta"><small>Konsta</small></span>${'<i></i>'.repeat(6)}</div></div></div><button class="go" data-go="1">Abrir desde el icono</button>`,
  avisos: () => `<div class="nots">${[['Tu día, 7:00', 'Clase a las 9 y dos hábitos.', ''], ['Racha en peligro, 20:30', 'Solo si hoy te falta algo para mantenerla.', ''], ['Mañana, 22:00', 'Lo que te espera al levantarte.', '']].map(([a, b]) => `<div class="not"><img src="${icono}" alt=""><span><b>${a}</b><small>${b}</small></span></div>`).join('')}</div><div class="sp"></div><h2>¿Te aviso?</h2><p>Las horas las cambias cuando quieras en Ajustes.</p><button class="go" data-ask>Sí, avísame</button><button class="alt" data-go="1">Ahora no</button>`,
  elegir: () => `<img src="${elegir}" alt="Pantalla de elegir qué mejorar"><div class="cap"><span>Aquí eliges qué mejorar y tus hábitos, como ahora.</span><button data-go="1">Seguir</button></div>`,
  t1: () => tip(1, hoy, '83,116,228,228', 360, 'Tu nota del día', 'De 0 a 100. Sube al marcar hábitos.'),
  t2: () => tip(2, hoy, '283,10,54,54', 80, 'Apunta desde aquí', 'Un hábito, un gasto, un evento… Y mira cómo cambia tu nota.'),
  t3: () => tip(3, hoy, '4,12,140,48', 76, 'Cambia de pantalla', 'Toca un nombre o desliza el dedo hacia los lados.'),
  t4: () => tip(4, abajo, 'mas', -236, 'Añade más ámbitos', 'Tareas, Estudios, Entreno, Sueño o Dinero. Empiezas con lo justo y enciendes lo que quieras.', 'Enséñamelos'),
  t5: () => tip(5, partes, 'hoja', 40, 'Enciende el que quieras', 'Tócalo y aparece en tu menú. Si lo apagas en Ajustes, tus datos no se borran.', 'Entendido'),
  fin: () => `<img src="${hoy}" alt="Pantalla de Hoy"><div class="cap"><span>Ya está dentro. Cada pantalla se explica la primera vez que entras.</span><button data-to="0">Otra vez</button></div>`,
};
const order = () => ['0', 'p1', ...(ph.dataset.ios === '26' ? ['p2'] : []), 'p3', 'p4', 'abrir', 'avisos', 'elegir', 't1', 't2', 't3', 't4', 't5', 'fin'];
const SPOT = { mas: '12,656,369,70', hoja: '10,330,373,470' };
let cur = '0';
function show(k) {
  cur = k;
  ph.dataset.step = k;
  scr.className = `scr${/^t|elegir|fin/.test(k) ? ' full' : ''}`;
  scr.innerHTML = V[k]();
  const f = ph.clientWidth / 393;
  const sp = scr.querySelector('.spot');
  if (sp) {
    const [x, y, w, h] = (SPOT[sp.dataset.spot] || sp.dataset.spot).split(',').map((n) => n * f);
    Object.assign(sp.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px` });
    if (sp.dataset.spot === 'hoja') sp.style.borderRadius = '34px';
    if (w === h && w > 100) sp.style.borderRadius = '50%';
    const t = scr.querySelector('.tip');
    const pos = +t.dataset.pos * f;
    t.style.top = pos >= 0 ? `${pos}px` : `${y + pos}px`;
    // en pantallas bajas, la foto sube para que se vea lo marcado
    const over = Math.max(y + h, pos >= 0 ? pos + t.offsetHeight : 0) + 12 - ph.clientHeight;
    if (over > 0 && sp.dataset.spot !== 'hoja') for (const e of scr.children) e.style.marginTop = `${-over}px`;
  }
  if (k === 'abrir') {
    const r = scr.querySelector('.kon').getBoundingClientRect(), o = ph.getBoundingClientRect();
    ph.style.setProperty('--ix', `${r.left - o.left + r.width / 2 - ph.clientWidth / 2}px`);
    ph.style.setProperty('--iy', `${r.top - o.top + r.height / 2 - 180}px`);
  }
  orb?.set?.({ score: k === 'avisos' ? 70 : 84, colors: ['#7b6bff', '#ff5fd0', '#ff8a3d'], sparks: [] });
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const l = order();
  if (b.dataset.to) show(b.dataset.to);
  else if (b.dataset.go) show(l[Math.max(0, l.indexOf(cur) + +b.dataset.go)]);
  else if (b.dataset.again !== undefined) show('0');
  else if (b.dataset.ask !== undefined) scr.insertAdjacentHTML('beforeend', '<div class="ask"><div role="dialog"><b>«Konsta» quiere enviarte notificaciones</b><p>Esta pregunta la hace el iPhone. Toca «Permitir».</p><div class="two"><button data-go="1">No permitir</button><button class="hit" data-go="1">Permitir</button></div></div></div>');
  else if (b.dataset.ios) {
    ph.dataset.ios = b.dataset.ios;
    document.querySelectorAll('.tool [data-ios]').forEach((x) => x.classList.toggle('on', x === b));
    show(cur === 'p2' || /^p/.test(cur) ? 'p1' : cur);
  }
});
show('0');
