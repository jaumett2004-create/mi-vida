// «Perfil» y «Ajustes» de Halo. Los botones llevan los mismos data-* que los de siempre y se los pasan a
// views/perfil.js (.halo.act / .halo.change), así que hacen exactamente lo mismo. Lo de dentro de Perfil
// (rueda e historial) lo pinta la pestaña de siempre. Clases «pq-» y «aq-».
import { ic as dib } from '../icons.js';
import * as G from '../../state/game.js';
import { MODULES, uses } from '../../state/store.js';
import { weekStart, shortDate } from '../../state/dates.js';
import { esc, fmt, hm } from '../dom.js';
import { cloudStatusText } from '../cloud.js';
import { notifyStatusText } from '../notify.js';
import { openStreak } from '../streak.js';
import { buzz } from '../motion.js';
import { haloMode, setHaloMode } from './mode.js';
import { askHealth, stopHealth, healthOk, HEALTH_TEXT } from '../health.js';
import { openInstall } from '../install.js';

const ic = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const BACK = ic('<path d="M15 6l-6 6 6 6"/>');
const GEAR = document.querySelector('.menu-gear svg, .tab-gear svg')?.outerHTML || ic('<circle cx="12" cy="12" r="3.2"/><circle cx="12" cy="12" r="8"/>');
const TITLES = { rueda: 'Rueda de la vida', historial: 'Historial' };

export function mountPerfilH(app) {
  const view = document.getElementById('view-perfil');
  const V = app.views.perfil;
  const [baseRender, baseShow, baseGoto] = [V.render, V.onShow, V.goto];
  const root = document.createElement('div');
  root.id = 'pfh';
  const old = document.createElement('div');
  old.id = 'pd-old';
  old.innerHTML = `<div class="ax-top"><button class="ax-cb" aria-label="Volver a Perfil">${BACK}</button><b></b></div>`;
  old.append(...view.childNodes);
  view.append(root, old);
  root.innerHTML = `
    <div class="ax-top"><button class="ax-cb" data-home aria-label="Volver a Hoy">${BACK}</button><b>Perfil</b><button class="ax-cb" data-aj aria-label="Ajustes">${GEAR}</button></div>
    <div class="pq-me"><div class="pq-av" data-av aria-hidden="true"></div><h2 data-n></h2><p data-l></p></div>
    <div class="pq-sec">Tu semana<button data-weekly>Resumen ›</button></div><div class="pq-g" data-wk></div>
    <div class="pq-sec">Y además</div><div class="pq-g" data-more></div>`;
  const q = (s) => root.querySelector(s);
  root.addEventListener('click', (e) => e.stopPropagation());

  let inner = null; // null = portada
  const place = () => {
    view.classList.toggle('pd-in', !!inner);
    old.querySelector('b').textContent = TITLES[inner] || '';
  };
  const go = (s) => {
    inner = s;
    place();
    if (s) baseGoto(s);
    if (!inner) draw();
    view.scrollTo({ top: 0, behavior: 'instant' });
  };
  V.goto = (s) => (s === 'ajustes' ? baseGoto(s) : go(TITLES[s] ? s : null));

  function draw() {
    const st = app.state;
    const name = st.settings.name || app.cloud?.username || 'Tú';
    q('[data-av]').textContent = [...name][0].toUpperCase();
    q('[data-n]').textContent = name;
    q('[data-l]').textContent = `En la app desde el ${shortDate(st.createdAt)}`;

    const w = G.weeklySummary(st, weekStart(app.day));
    const n1 = (v, u) => `<b>${v}<em>${u}</em></b>`;
    const W = [
      ['habitos', 'lime', 'Hábitos', n1(fmt(w.challenges), w.challenges === 1 ? 'hecho' : 'hechos')],
      uses(st, 'estudios') && ['atpl', 'plum', 'Estudio', n1(w.studyHours ? fmt(w.studyHours, 1) : 0, 'h')],
      uses(st, 'entreno') && ['entreno', 'ice', 'Entreno', n1(w.workouts, w.workouts === 1 ? 'sesión' : 'sesiones')],
      uses(st, 'sueno') && ['sueno', 'cyan', 'Sueño medio', w.sleepAvg ? `<b>${hm(Math.round(w.sleepAvg * 60)).replace(/ ?(h|min)/g, '<em>$1</em> ')}</b>` : n1('–', '')],
      uses(st, 'dinero') && ['dinero', 'mint', 'Gastado', n1(fmt(w.spend || 0), '€')],
    ].filter(Boolean);
    q('[data-wk]').innerHTML = W.map(([t, c, l, v], i) => `<button class="hh ${c}${W.length % 2 && !i ? ' w' : ''}" data-tab="${t}"><small>${l}</small>${v}</button>`).join('');

    const M = [
      ['rueda', 'violet', 'Tu rueda', '¿Cómo va cada área?'],
      MODULES.some((m) => !uses(st, m.key)) && ['partes', 'lime', 'Añadir partes', 'Lo que aún no usas'],
      ['historial', 'ice', 'Historial', 'Tus últimos 30 días'],
      ['racha', 'fire', app.d.streak ? `${app.d.streak} ${app.d.streak === 1 ? 'día seguido' : 'días seguidos'}` : 'Tu racha', 'Comodines y vacaciones'],
    ].filter(Boolean);
    q('[data-more]').innerHTML = M.map(([k, c, a, b], i) => `<button class="hh ${c} t${M.length % 2 && !i ? ' w' : ''}" data-in="${k}"><b>${a}</b><small>${b}</small></button>`).join('');
  }

  root.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    buzz(5);
    if (b.dataset.in === 'partes') return app.setTab('ajustes'), document.querySelector('#ajh [data-parts]')?.scrollIntoView({ block: 'center' });
    if (b.dataset.in === 'racha') return openStreak(app);
    if (b.dataset.in) return go(b.dataset.in);
    if (b.dataset.tab) return app.setTab(b.dataset.tab);
    if (b.dataset.aj !== undefined) return app.setTab('ajustes');
    if (b.dataset.home !== undefined) return app.setTab('hoy');
    V.halo.act(e); // resumen semanal
  });
  old.querySelector('.ax-cb').addEventListener('click', () => {
    buzz(5);
    go(null);
  });

  return {
    render() {
      baseRender();
      place();
      if (!inner && app.tab === 'perfil') draw();
    },
    show() {
      place();
      if (inner) baseShow();
      else draw();
    },
  };
}

const MOD_DOT = { tareas: 'cyan:list', notas: 'plum:journal', estudios: 'lime:book', entreno: 'ice:dumbbell', sueno: 'violet:moon', dinero: 'mint:euro' };

export function mountAjustesH(app) {
  const view = document.getElementById('view-ajustes');
  const H = app.views.perfil.halo;
  const root = document.createElement('div');
  root.id = 'ajh';
  root.className = 'pc-cols';
  view.append(root); // el panel de siempre sigue debajo, oculto: de ahí sale el «elegir archivo» de la copia
  for (const ev of ['click', 'change']) root.addEventListener(ev, (e) => e.stopPropagation());

  const dot = (c) => ((k, n) => `<i class="${k}" aria-hidden="true">${dib(n)}</i>`)(...c.split(':')); // «color:dibujo»
  const go = (attr, c, t, v = '', s = '') => `<button class="aq-r" ${attr}>${dot(c)}<span>${t}${s ? `<small>${s}</small>` : ''}</span><em>${v} ›</em></button>`;
  const sw = (attr, c, t, s, on) => `<button class="aq-r${on ? ' on' : ''}" ${attr} role="switch" aria-checked="${on}">${dot(c)}<span>${t}${s ? `<small>${s}</small>` : ''}</span><span class="aq-sw"></span></button>`;
  const field = (c, t, s, input) => `<label class="aq-r">${dot(c)}<span>${t}${s ? `<small>${s}</small>` : ''}</span>${input}</label>`;
  const chips = (list, on, attr) => `<div class="aq-c">${list.map(([k, n]) => `<button ${attr}="${k}" class="${on(k) ? 'on' : ''}" aria-pressed="${on(k)}">${n}</button>`).join('')}</div>`;
  const link = (href, t, s, n = 'doc') => `<a class="aq-r" href="${href}" target="_blank" rel="noopener">${dot(`off:${n}`)}<span>${t}<small>${s}</small></span><em>›</em></a>`;
  const box = (t, html) => `<section><h3>${t}</h3><div class="aq-b">${html}</div></section>`;

  function draw() {
    if (root.contains(document.activeElement) && document.activeElement.matches('input')) return; // no cortar lo que escribes
    const st = app.state;
    const S = st.settings;
    root.innerHTML = `
      <div class="ax-top"><button class="ax-cb" data-back aria-label="Volver a Perfil">${BACK}</button><b>Ajustes</b></div>
      ${box('Tú', field('plum:user', 'Tu nombre', '', `<input data-name maxlength="24" value="${esc(S.name || '')}" placeholder="Escríbelo" autocomplete="off" enterkeyhint="done">`) +
        go('data-account', 'ice:cloud', 'Tu cuenta', app.cloud?.user ? 'Ver' : 'Entrar', `<span data-cloud-status>${cloudStatusText(app.cloud)}</span>`) +
        go('data-export', 'mint:down', 'Guardar una copia', '', S.lastBackup ? `Última: ${shortDate(S.lastBackup)}` : 'Aún no has guardado ninguna') +
        go('data-import', 'mint:up', 'Recuperar una copia'))}
      ${box('Tu día', go('data-hours', 'sand:clock', 'Mi horario base', '', 'Dormir, comer, trabajar…') +
        go('data-ambitos', 'lime:tag', 'Ámbitos de la agenda', '', 'Nombre, color y emoji') +
        go('data-notify', 'fire:bell', 'Avisos', '', notifyStatusText(app)) +
        field('sand:sun', 'Empieza el día', '', `<input type="time" data-dayfrom value="${esc(S.dayFrom || '06:00')}">`) +
        field('violet:moon', 'Empieza la noche', '', `<input type="time" data-nightfrom value="${esc(S.nightFrom || '18:00')}">`))}
      ${box('Aspecto', `<p>En este aparato</p>${chips([['noche', `${dib('moon')} Noche`], ['papel', `${dib('sun')} Papel`]], (k) => haloMode() === k, 'data-look')}`)}
      ${box('Partes de la app', `<p data-parts>Apaga lo que no uses. Desaparece del menú y tus datos se quedan.</p>` + MODULES.map((m) => sw(`data-mod="${m.key}"`, MOD_DOT[m.key], m.name, '', uses(st, m.key))).join(''))}
      ${box('Bienestar', sw('data-health', 'violet:heart', 'Apuntar bienestar', 'Sueño, ánimo, agua y peso. Solo si tú quieres', healthOk(st)) + `<p>${HEALTH_TEXT} Konsta no es una app médica.</p>`)}
      ${box('Sonidos', sw('data-sound', 'plum:sound', 'Sonidos', 'Al completar algo', !!S.sound))}
      ${box('Ayuda', go('data-tours', 'cyan:cap', 'Volver a ver los tutoriales') + go('data-install', 'cyan:phone', 'Ponerla en tu pantalla de inicio') + link('./privacidad.html', 'Privacidad', 'Qué datos se guardan y cómo borrarlos') + link('./terminos.html', 'Términos de uso', 'Las normas de Konsta'))}
      <div class="aq-n">Las calorías son una estimación: tipo de ejercicio × peso × tiempo.</div>`;
  }

  root.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    buzz(b.getAttribute('role') === 'switch' ? [6, 30, 10] : 5);
    if (b.dataset.back !== undefined) return app.setTab('perfil');
    if (b.dataset.look) {
      setHaloMode(b.dataset.look);
      return draw();
    }
    if (b.dataset.install !== undefined) return openInstall();
    if (b.dataset.health !== undefined) return healthOk(app.state) ? stopHealth(app, draw) : askHealth(app, draw);
    if (b.dataset.mod === 'sueno' && !uses(app.state, 'sueno') && !healthOk(app.state)) return askHealth(app, draw);
    H.act(e);
    if (b.dataset.sound !== undefined) draw();
  });
  root.addEventListener('change', (e) => {
    H.change(e);
    e.target.blur();
    draw();
  });

  return { render: () => app.tab === 'ajustes' && draw(), show: draw };
}
