// «Perfil» y «Ajustes» de Halo. Los botones llevan los mismos data-* que los de siempre y se los pasan a
// views/perfil.js (.halo.act / .halo.change), así que hacen exactamente lo mismo. Lo de dentro de Perfil
// (hexágono, rueda, premios, logros, historial) lo pinta la pestaña de siempre. Clases «pq-» y «aq-».
import * as G from '../../state/game.js';
import { nextRank, statOf } from '../../state/stats.js';
import { HEX_ORDER } from '../../state/statmap.js';
import { MODULES, uses } from '../../state/store.js';
import { addDays, weekStart, shortDate } from '../../state/dates.js';
import { esc, fmt, hm } from '../dom.js';
import { cloudStatusText } from '../cloud.js';
import { notifyStatusText } from '../notify.js';
import { getDesign, buzz } from '../motion.js';
import { haloMode, setHaloMode } from './mode.js';

const ic = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const BACK = ic('<path d="M15 6l-6 6 6 6"/>');
const GEAR = document.querySelector('.menu-gear svg, .tab-gear svg')?.outerHTML || ic('<circle cx="12" cy="12" r="3.2"/><circle cx="12" cy="12" r="8"/>');
const tint = (c) => `--c1:color-mix(in srgb,${c} 62%,#fff);--c2:${c}`;
const TITLES = { stats: 'Tus stats', rueda: 'Rueda de la vida', premios: 'Premios', logros: 'Logros', historial: 'Historial' };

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
    <div class="ax-top"><b>Perfil</b><button class="ax-cb" data-aj aria-label="Ajustes">${GEAR}</button></div>
    <div class="pq-me"><div class="pq-av" data-av aria-hidden="true"></div><h2 data-n></h2><p data-l></p></div>
    <button class="hh pq-rk" data-ranks data-rk></button>
    <div class="pq-sec">Tus stats<button data-in="stats">Hexágono ›</button></div><div data-st></div>
    <div class="pq-sec">Tu semana<button data-weekly>Resumen ›</button></div><div class="pq-g" data-wk></div>
    <div data-lgb><div class="pq-sec">Logros<button data-in="logros" data-lgn></button></div><div class="pq-lg" data-lg></div></div>
    <div class="pq-sec">Y además</div><div class="pq-g" data-more></div>`;
  const q = (s) => root.querySelector(s);
  root.addEventListener('click', (e) => e.stopPropagation());

  let inner = null; // null = portada
  const place = () => {
    if (inner && !app.game && ['premios', 'logros'].includes(inner)) inner = null;
    view.classList.toggle('pd-in', !!inner);
    old.querySelector('b').textContent = TITLES[inner] || '';
  };
  const go = (s) => {
    inner = s;
    place();
    baseGoto(s || 'stats');
    if (!inner) draw();
    view.scrollTo({ top: 0, behavior: 'instant' });
  };
  V.goto = (s) => (s === 'ajustes' ? baseGoto(s) : go(s === 'stats' ? null : s));

  function draw() {
    const st = app.state;
    const d = app.d;
    const game = app.game;
    const name = st.settings.name || app.cloud?.username || 'Tú';
    q('[data-av]').textContent = [...name][0].toUpperCase();
    q('[data-n]').textContent = name;
    q('[data-l]').textContent = game ? `Nivel ${d.level.level} · te faltan ${fmt(Math.ceil(d.level.need - d.level.into))} puntos para el ${d.level.level + 1}` : `Media de ${Math.round(d.media)} sobre 100`;

    const rk = q('[data-rk]');
    rk.hidden = !game;
    if (game) {
      const nx = nextRank(d.media);
      const p = nx ? Math.max(0, Math.min(1, (d.media - d.rank.min) / (nx.rank.min - d.rank.min))) : 1;
      const left = nx ? Math.max(1, Math.ceil(nx.missing)) : 0;
      rk.style.cssText = tint(d.rank.color);
      rk.innerHTML = `<small>Tu rango</small><b>${esc(d.rank.name)}</b><span class="bar"><i style="width:${(p * 100).toFixed(1)}%"></i></span><small>${nx ? `A ${left} ${left === 1 ? 'punto' : 'puntos'} de ${esc(nx.rank.name)}` : 'Lo más alto. A defenderlo.'}</small>`;
    }

    const prev = G.snapAt(st, addDays(app.day, -7))?.values || {};
    q('[data-st]').innerHTML = HEX_ORDER.map((k) => {
      const s = statOf(k);
      const v = d.values[k];
      const up = prev[k] === undefined ? 0 : v - prev[k];
      const idle = d.idle?.[k] >= 3 && v > 30.5;
      const note = idle ? 'Quieta, está bajando' : prev[k] === undefined ? '' : up > 0.05 ? `Sube ${fmt(up, 1)} esta semana` : up < -0.05 ? `Baja ${fmt(-up, 1)} esta semana` : 'Igual que hace una semana';
      return `<div class="pq-s" style="${tint(s.color)}"><i aria-hidden="true">${s.icon}</i><span><b>${esc(s.name)}</b><small class="${idle || up < -0.05 ? 'w' : ''}">${note}</small></span><em>${Math.round(v)}</em><span class="bar"><i style="width:${v}%"></i></span></div>`;
    }).join('');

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

    const got = st.achievements;
    const mine = G.ACHIEVEMENTS.filter((a) => got[a.id]).sort((a, b) => String(got[b.id]).localeCompare(String(got[a.id]))).slice(0, 3);
    const next = G.ACH_TIERS.flatMap((t) => G.ACHIEVEMENTS.filter((a) => (a.tier || 'media') === t.key && !got[a.id])).slice(0, 6 - mine.length);
    q('[data-lgb]').hidden = !game;
    q('[data-lgn]').textContent = `${Object.keys(got).length} de ${G.ACHIEVEMENTS.length} ›`;
    q('[data-lg]').innerHTML = [...mine, ...next].map((a) => {
      const t = G.ACH_TIERS.find((x) => x.key === (a.tier || 'media'));
      return `<div class="${got[a.id] ? '' : 'off'}" style="${tint(t.color)}"><i aria-hidden="true">${a.icon}</i><b>${esc(a.name)}</b><small>${got[a.id] ? shortDate(got[a.id]) : esc(a.desc)}</small></div>`;
    }).join('');

    const M = [
      game && ['premios', 'sand', 'Premios', `${fmt(d.coins)} monedas`],
      ['rueda', 'violet', 'Tu rueda', '¿Cómo va cada área?'],
      ['historial', 'ice', 'Historial', 'Tus últimos 30 días'],
    ].filter(Boolean);
    q('[data-more]').innerHTML = M.map(([k, c, a, b], i) => `<button class="hh ${c} t${M.length % 2 && !i ? ' w' : ''}" data-in="${k}"><b>${a}</b><small>${b}</small></button>`).join('');
  }

  root.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    buzz(5);
    if (b.dataset.in) return go(b.dataset.in);
    if (b.dataset.tab) return app.setTab(b.dataset.tab);
    if (b.dataset.aj !== undefined) return app.setTab('ajustes');
    V.halo.act(e); // rangos y resumen semanal
  });
  old.querySelector('.ax-cb').addEventListener('click', () => {
    buzz(5);
    go(null);
  });

  return {
    render() {
      baseRender(app.d);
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

export function mountAjustesH(app) {
  const view = document.getElementById('view-ajustes');
  const H = app.views.perfil.halo;
  const root = document.createElement('div');
  root.id = 'ajh';
  view.append(root); // el panel de siempre sigue debajo, oculto: de ahí sale el «elegir archivo» de la copia
  for (const ev of ['click', 'change']) root.addEventListener(ev, (e) => e.stopPropagation());

  const go = (attr, c, t, v = '', s = '') => `<button class="aq-r" ${attr}><i class="${c}"></i><span>${t}${s ? `<small>${s}</small>` : ''}</span><em>${v} ›</em></button>`;
  const sw = (attr, c, t, s, on) => `<button class="aq-r${on ? ' on' : ''}" ${attr} role="switch" aria-checked="${on}"><i class="${c}"></i><span>${t}${s ? `<small>${s}</small>` : ''}</span><span class="aq-sw"></span></button>`;
  const field = (c, t, s, input) => `<label class="aq-r"><i class="${c}"></i><span>${t}${s ? `<small>${s}</small>` : ''}</span>${input}</label>`;
  const chips = (list, on, attr) => `<div class="aq-c">${list.map(([k, n]) => `<button ${attr}="${k}" class="${on(k) ? 'on' : ''}" aria-pressed="${on(k)}">${n}</button>`).join('')}</div>`;
  const link = (href, t, s) => `<a class="aq-r" href="${href}" target="_blank" rel="noopener"><i class="off"></i><span>${t}<small>${s}</small></span><em>›</em></a>`;
  const box = (t, html) => `<section><h3>${t}</h3><div class="aq-b">${html}</div></section>`;

  function draw() {
    if (root.contains(document.activeElement) && document.activeElement.matches('input')) return; // no cortar lo que escribes
    const st = app.state;
    const S = st.settings;
    root.innerHTML = `
      <div class="ax-top"><button class="ax-cb" data-back aria-label="Volver a Perfil">${BACK}</button><b>Ajustes</b></div>
      ${box('Tú', field('plum', 'Tu nombre', '', `<input data-name maxlength="24" value="${esc(S.name || '')}" placeholder="Escríbelo" autocomplete="off" enterkeyhint="done">`) +
        go('data-account', 'ice', 'Tu cuenta', app.cloud?.user ? 'Ver' : 'Entrar', `<span data-cloud-status>${cloudStatusText(app.cloud)}</span>`) +
        go('data-export', 'mint', 'Guardar una copia', '', S.lastBackup ? `Última: ${shortDate(S.lastBackup)}` : 'Aún no has guardado ninguna') +
        go('data-import', 'mint', 'Recuperar una copia'))}
      ${box('Tu día', go('data-hours', 'sand', 'Mi horario base', '', 'Dormir, comer, trabajar…') +
        go('data-ambitos', 'lime', 'Ámbitos de la agenda', '', 'Nombre, color y emoji') +
        go('data-notify', 'fire', 'Avisos', '', notifyStatusText(app)) +
        field('sand', 'Empieza el día', '', `<input type="time" data-dayfrom value="${esc(S.dayFrom || '06:00')}">`) +
        field('violet', 'Empieza la noche', '', `<input type="time" data-nightfrom value="${esc(S.nightFrom || '18:00')}">`))}
      ${box('Aspecto', `<p>Fondo, en este aparato</p>${chips([['noche', '🌙 Noche'], ['papel', '☀️ Papel']], (k) => haloMode() === k, 'data-look')}
        <p>Diseño de la app, en este aparato</p>${chips([['halo', '✨ Halo'], ['cristal', '🔮 Cristal'], ['clasico', 'Clásico']], (k) => getDesign() === k, 'data-design')}`)}
      ${box('Partes de la app', `<p>Apaga lo que no uses. Desaparece del menú y tus datos se quedan.</p>` + MODULES.map((m) => sw(`data-mod="${m.key}"`, 'e" data-e="' + m.icon, m.name, '', uses(st, m.key))).join(''))}
      ${box('Extras', sw('data-game', 'lime', 'Modo juego', 'Niveles, monedas, premios y logros', S.game !== false) + sw('data-sound', 'plum', 'Sonidos', 'Al completar o subir de nivel', !!S.sound))}
      ${box('Ayuda', go('data-tours', 'cyan', 'Volver a ver los tutoriales') + go('data-onboarding', 'cyan', 'Ver la bienvenida') + link('./privacidad.html', 'Privacidad', 'Qué datos se guardan y cómo borrarlos') + link('./terminos.html', 'Términos de uso', 'Las normas de Datum'))}
      <div class="aq-n">${document.querySelector('#aj-panel > .note')?.innerHTML || ''}</div>`;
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
