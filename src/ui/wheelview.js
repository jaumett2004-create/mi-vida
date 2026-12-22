// Rueda de la vida: puntuar el mes, ver la rueda (este mes y el anterior) y las conclusiones.
import { ic, emoIc } from './icons.js';
import * as W from '../state/wheel.js';
import { radarSvg } from './radar.js';
import { esc, openSheet, toast } from './dom.js';
import { uid } from '../state/store.js';

/** Nombre corto para el gráfico en pantallas pequeñas: "Crecimiento personal" → "Crecimiento". */
const short = (n) => (n.length > 11 ? n.split(' ')[0].slice(0, 12) : n);

const areaArt = (a) => (W.ownArea(a) ? esc(a.icon) : emoIc(a.icon || '⭐'));

/** Último mes puntuado (o null). */
function lastRated(state) {
  const ms = Object.keys(state.wheel?.scores || {}).sort();
  return ms.pop() || null;
}

export function wheelTabHtml(app) {
  const st = app.state;
  const due = W.dueMonth(st, app.day);
  const m = lastRated(st);
  const areas = W.areasOf(st);
  if (!m) {
    return `<div class="wh-empty"><span>${ic('wheel')}</span><b>Tu rueda de la vida</b><p>Una vez al mes te pones nota del 1 al 10 en cada área: salud, deporte, estudio, dinero, pareja, amigos y familia, ocio y crecimiento. Así ves qué va bien y qué cambia de un mes a otro.</p>
      <button class="btn primary" data-wheel-rate="${due || W.monthKey(app.day)}">Puntuar ${W.monthName(due || W.monthKey(app.day))}</button>
      <button class="link" data-wheel-areas>✎ Cambiar las áreas</button></div>`;
  }
  const sc = W.scoresOf(st, m);
  const prev = W.scoresOf(st, W.shiftMonth(m, -1));
  const ins = W.wheelInsights(st, m, app.day);
  return `
    <div class="wh-head"><b>${W.monthName(m)}</b>${due && due !== m ? `<button class="btn small primary" data-wheel-rate="${due}">Puntuar ${W.monthName(due)}</button>` : `<button class="btn small" data-wheel-rate="${m}">✎ Cambiar notas</button>`}</div>
    <div class="wh-radar">${radarSvg({ labels: areas.map((a) => (innerWidth <= 560 ? short(a.name) : a.name)), values: areas.map((a) => sc[a.key] || 0), prev: prev ? areas.map((a) => prev[a.key] || 0) : null, max: 10, size: 300, rings: 5 })}
      ${prev ? '<small class="sx-leg"><i class="now"></i>Este mes <i class="old"></i>Mes anterior</small>' : ''}</div>
    ${ins.length ? `<div class="wh-ins">${ins.map((x) => `<div class="wh-i wk-${x.kind}"><span>${emoIc(x.icon)}</span><p>${esc(x.text)}</p></div>`).join('')}</div>` : '<p class="note">Cuando pase otro mes, verás cómo cambia cada área.</p>'}
    <button class="link" data-wheel-areas>✎ Cambiar las áreas</button>`;
}

export function openWheelRate(app, month) {
  const areas = W.areasOf(app.state);
  const cur = W.scoresOf(app.state, month) || {};
  const box = openSheet({
    title: `${ic('wheel')} ¿Qué tal ${W.monthName(month)}?`,
    body: `<p class="note">Del 1 (muy mal) al 10 (genial). Sé sincero: nadie más lo ve.</p>
      ${areas
        .map(
          (a) => `<div class="wh-rate"><span>${areaArt(a)} <b>${esc(a.name)}</b></span><div class="wh-nums" data-area="${a.key}">${Array.from({ length: 10 }, (_, i) => i + 1)
            .map((n) => `<button type="button" data-n="${n}" class="${cur[a.key] === n ? 'on' : ''}">${n}</button>`)
            .join('')}</div></div>`,
        )
        .join('')}`,
    submitLabel: 'Guardar mi rueda',
    onSubmit: (f, form) => {
      const scores = {};
      form.querySelectorAll('.wh-nums').forEach((g) => {
        const on = g.querySelector('.on');
        if (on) scores[g.dataset.area] = +on.dataset.n;
      });
      if (Object.keys(scores).length < Math.min(3, areas.length)) return toast('Puntúa al menos 3 áreas'), false;
      app.act(
        (st) => {
          st.wheel = { ...(st.wheel || {}), scores: { ...(st.wheel?.scores || {}), [month]: scores } };
        },
        { label: `${ic('wheel')} Rueda de ${W.monthName(month)} guardada` },
      );
      app.views.perfil.goto?.('rueda');
    },
  });
  box.querySelector('.sheet-body').addEventListener('click', (e) => {
    const b = e.target.closest('.wh-nums [data-n]');
    if (!b) return;
    b.parentElement.querySelectorAll('[data-n]').forEach((x) => x.classList.toggle('on', x === b));
  });
}

export function openWheelAreas(app) {
  const areas = W.areasOf(app.state).map((a) => ({ ...a, auto: W.ownArea(a) ? '⭐' : a.icon || '⭐' }));
  const paint = () =>
    areas
      .map(
        (a, i) => `<div class="wa-row" data-i="${i}"><label class="wa-ib"><input value="${W.ownArea(a) ? esc(a.icon) : ''}" class="wa-ic" maxlength="8" data-f="icon" placeholder=" " aria-label="Emoji (opcional)" /><i>${areaArt({ ...a, icon: a.auto })}</i></label><input value="${esc(a.name)}" maxlength="24" data-f="name" />
          <button type="button" class="icon-btn" data-del aria-label="Quitar">✕</button></div>`,
      )
      .join('');
  const box = openSheet({
    title: '✎ Áreas de tu rueda',
    wide: true,
    body: `<div class="wa-list">${paint()}</div><button type="button" class="btn small" data-add>＋ Área</button>`,
    submitLabel: 'Guardar áreas',
    onSubmit: () => {
      const clean = areas.filter((a) => a.name.trim()).map(({ auto, ...a }) => ({ ...a, icon: a.icon.trim() || auto, name: a.name.trim().slice(0, 24) }));
      if (clean.length < 3) return toast('Deja al menos 3 áreas'), false;
      app.act((st) => void (st.wheel = { ...(st.wheel || {}), areas: clean }), { label: 'Áreas guardadas.' });
    },
  });
  const list = box.querySelector('.wa-list');
  list.addEventListener('input', (e) => {
    const row = e.target.closest('[data-i]');
    if (row && e.target.dataset.f) areas[+row.dataset.i][e.target.dataset.f] = e.target.value;
  });
  box.querySelector('.sheet-body').addEventListener('click', (e) => {
    const row = e.target.closest('[data-i]');
    if (e.target.closest('[data-add]')) {
      areas.push({ key: uid('ar'), name: 'Nueva área', icon: '⭐', auto: '⭐' });
      list.innerHTML = paint();
    } else if (row && e.target.closest('[data-del]')) {
      areas.splice(+row.dataset.i, 1);
      list.innerHTML = paint();
    }
  });
}
