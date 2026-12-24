// «Tu nota de hoy»: el mismo orbe en grande, de dónde salen los puntos y qué la sube más ahora.
// Todo se tiñe con los colores que tiene el orbe en ese momento.
import { noteOfDay, activeParts, scoreCfg, split100, wholePoints, SCORE_DEFAULT } from '../../state/dayscore.js';
import { openSheet, closeSheet } from '../dom.js';
import { ic, PART_IC } from '../icons.js';
import { dm } from './dots.js';
import { buzz } from '../motion.js';
import { orbTone } from './orb.js';
import { openShare } from '../share.js';

const GO = { habitos: 'habitos', foco: 'atpl', entreno: 'entreno', sueno: 'sueno' };
const GOALS = [
  { key: 'focoMin', part: 'foco', name: 'Foco / estudio', step: 15, min: 15, max: 900 },
  { key: 'entrenoMin', part: 'entreno', name: 'Entreno', step: 5, min: 5, max: 600 },
  { key: 'suenoH', part: 'sueno', name: 'Sueño', step: 0.5, min: 3, max: 14 },
];

/** 45 → «45 min» · 300 → «5 h» · 495 → «8 h 15 min» */
export function dur(min) {
  const m = Math.round(min);
  const r = m % 60;
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${r ? ` ${r} min` : ''}`;
}

export function openScoreSheet(app, orb) {
  const st = app.state;
  const nd = noteOfDay(st, app.day);
  if (!st.settings.noteSeen) app.act((s) => void (s.settings.noteSeen = true), { undoable: false, silent: true }); // ya sabe de dónde sale
  const cfg = scoreCfg(st);
  const on = activeParts(st); // lo apagado en Ajustes ni cuenta ni sale
  const onGoals = GOALS.filter((g) => on.some((p) => p.key === g.part));
  const hint = on.map((p) => ({ p, left: Math.round(nd.parts[p.key].max - nd.parts[p.key].pts) }))
    .filter((x) => x.left > 0)
    .sort((a, b) => b.left - a.left)[0];
  const now = {
    habitos: nd.parts.habitos.detail.replace(/^(\d+) de (\d+).*/, '$1 de $2'),
    foco: `${dur(nd.parts.foco.mins)} de ${dur(cfg.goals.focoMin)}`,
    entreno: `${dur(nd.parts.entreno.mins)} de ${dur(cfg.goals.entrenoMin)}`,
    sueno: nd.parts.sueno.mins ? `${dur(nd.parts.sueno.mins)} de ${dur(cfg.goals.suenoH * 60)}` : 'Sin apuntar',
  };
  const wp = wholePoints(nd, on.map((p) => p.key)); // los mismos números que las barritas de Hoy
  const row = (p) => {
    const x = nd.parts[p.key];
    return `<button type="button" class="nk-r${x.frac ? '' : ' z'}" data-go="${p.key}" style="--p:${Math.round(x.frac * 100)}%">
        <i>${ic(PART_IC[p.key])}</i><span><b>${p.name}</b><small>${now[p.key]}</small></span><em>${wp.pts[p.key]}<small>de ${wp.max[p.key]}</small></em></button>`;
  };
  const box = openSheet({
    title: 'Tu nota de hoy',
    body: `<div class="nk">
        <div class="nk-orb"><canvas aria-hidden="true"></canvas><span class="hx-dm" data-n></span></div>
        <p class="nk-say">${hint ? `Lo que más la sube ahora: <b>${hint.p.name.toLowerCase()}</b>, hasta ${hint.left} ${hint.left === 1 ? 'punto' : 'puntos'}.` : 'Día redondo: lo tienes todo.'}</p>
        <button type="button" class="nk-ed" data-more>Cambiar cuánto cuenta cada cosa ${ic('pencil')}</button>
        <div class="nk-list">${on.map(row).join('')}</div>
        <button type="button" class="btn nk-share" data-share-day>Compartir mi día</button>
        <div class="nk-cfg" hidden>
          <p class="nk-left" data-left aria-live="polite"></p>
          ${on.map((p) => `<div class="nk-e" data-w="${p.key}"><i>${ic(PART_IC[p.key])}</i><b>${p.name}</b><em></em><div class="nk-t"></div><input type="range" min="0" max="100" step="1" aria-label="Cuánto cuenta ${p.name.toLowerCase()}, en %"></div>`).join('')}
          ${onGoals.length ? '<h4>Tu objetivo de cada día</h4>' : ''}
          ${onGoals.map((g) => `<div class="nk-g"><span>${g.name}</span><button type="button" data-g="${g.key}" data-d="-1" aria-label="Menos ${g.name.toLowerCase()}">−</button><output data-goal="${g.key}"></output><button type="button" data-g="${g.key}" data-d="1" aria-label="Más ${g.name.toLowerCase()}">+</button></div>`).join('')}
        </div></div>`,
    submitLabel: 'Guardar',
    onSubmit: () => {
      if (left()) return false;
      const weights = moved ? { ...cfg.weights, ...share } : cfg.weights; // lo apagado guarda su peso por si lo vuelves a encender
      app.act((s) => void (s.settings.score = { weights, goals }), { undoable: false, label: 'Nota del día ajustada.' });
    },
  });
  const goals = { ...SCORE_DEFAULT.goals, ...cfg.goals };
  orbTone(nd.score).forEach((c, i) => box.style.setProperty(`--o${i + 1}`, c));
  box.classList.add('nk-box');
  const q = (s) => box.querySelector(s);
  dm(q('[data-n]'), nd.score);
  if (orb?.mirror?.(q('.nk-orb canvas'))) q('.nk-orb').classList.add('gl');

  // ---- reparto: 100 puntos entre todo. Para subir uno hay que quitar de otro ----
  const share = split100(cfg.weights, on.map((p) => p.key));
  const left = () => 100 - on.reduce((a, p) => a + share[p.key], 0);
  const save = q('.sheet-actions [type="submit"]');
  const rowOf = (k) => q(`[data-w="${k}"]`);
  const paint = () => {
    const n = left();
    for (const p of on) {
      const el = rowOf(p.key);
      el.style.setProperty('--p', `${share[p.key]}%`);
      el.querySelector('em').textContent = `${share[p.key]} %`;
      el.querySelector('input').value = share[p.key];
    }
    q('[data-left]').innerHTML = n ? `<span>Te queda un</span><b>${n} %</b><span>por repartir</span>` : '<b>100 % repartido</b><span>Para subir uno, baja otro</span>';
    q('[data-left]').classList.toggle('go', n > 0);
    save.disabled = n > 0;
    save.textContent = n ? `Reparte el ${n} % que queda` : 'Guardar';
    if (!q('.nk-cfg').hidden) dm(q('[data-n]'), Math.round(on.reduce((a, p) => a + nd.parts[p.key].frac * share[p.key], 0)));
    for (const g of onGoals) q(`[data-goal="${g.key}"]`).textContent = dur(g.key === 'suenoH' ? goals[g.key] * 60 : goals[g.key]);
  };
  let moved = false; // si solo cambias un objetivo, el reparto se queda como estaba
  let hit = false; // ya ha avisado de que no puede subir más
  /** Pone una parte en v %, sin pasar de lo que queda libre. */
  const put = (k, v) => {
    const max = share[k] + left();
    const to = Math.round(Math.max(0, Math.min(max, v)));
    if (v > max + 1.5 && max < 100) {
      if (!hit) {
        buzz(12);
        rowOf(k).animate([{ translate: '0' }, { translate: '5px' }, { translate: '-3px' }, { translate: '0' }], { duration: 240 });
        q('[data-left]').animate([{ scale: '1' }, { scale: '1.06' }, { scale: '1' }], { duration: 300 });
      }
      hit = true;
    } else hit = false;
    if (share[k] !== to) moved = true;
    share[k] = to;
    paint();
  };
  paint();
  // se arrastra desde cualquier punto de la barra; de arriba abajo sigue moviendo la hoja
  for (const p of on) {
    const el = rowOf(p.key);
    let d = null;
    el.addEventListener('pointerdown', (e) => {
      if (e.button > 0) return;
      d = { id: e.pointerId, x: e.clientX, v: share[p.key] };
      hit = false;
      el.setPointerCapture(e.pointerId);
    });
    el.addEventListener('pointermove', (e) => {
      if (d?.id !== e.pointerId) return;
      el.classList.add('drag');
      put(p.key, d.v + ((e.clientX - d.x) / el.querySelector('.nk-t').clientWidth) * 100);
    });
    for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, () => ((d = null), el.classList.remove('drag')));
    el.querySelector('input').addEventListener('input', (e) => put(p.key, +e.target.value)); // teclado y lector de pantalla
  }
  box.addEventListener('click', (e) => {
    const t = e.target.closest('button');
    if (!t) return;
    if (t.dataset.shareDay !== undefined) {
      const cv = q('.nk-orb.gl canvas');
      let snap = null; // copia de este instante: la hoja se cierra al abrir la imagen
      if (cv?.width) {
        snap = document.createElement('canvas');
        snap.width = snap.height = cv.width;
        snap.getContext('2d').drawImage(cv, 0, 0);
      }
      return void openShare(app, snap);
    }
    if (t.dataset.more !== undefined) {
      q('.nk-cfg').hidden = false;
      box.classList.add('cfg');
      q('.sheet-title h3').textContent = 'Reparte tu nota';
      q('.sheet-body').scrollTop = 0;
      paint();
    } else if (t.dataset.g) {
      const g = GOALS.find((x) => x.key === t.dataset.g);
      goals[g.key] = Math.max(g.min, Math.min(g.max, +goals[g.key] + g.step * +t.dataset.d));
      paint();
    } else if (t.dataset.go) {
      closeSheet();
      app.setTab(GO[t.dataset.go]);
    }
  });
}
