// «Tu nota de hoy»: el mismo orbe en grande, de dónde salen los puntos y qué la sube más ahora.
// Todo se tiñe con los colores que tiene el orbe en ese momento.
import { noteOfDay, activeParts, PARTS, scoreCfg, SCORE_DEFAULT } from '../../state/dayscore.js';
import { openSheet, closeSheet, toast } from '../dom.js';
import { ic, PART_IC } from '../icons.js';
import { dm } from './dots.js';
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
/** Lo que cuenta de verdad cada parte, en % (redondeado igual que los puntos de la lista). */
export function shares(weights) {
  const tot = PARTS.reduce((a, p) => a + (+weights[p.key] || 0), 0);
  return tot ? Object.fromEntries(PARTS.map((p) => [p.key, Math.round(((+weights[p.key] || 0) / tot) * 100)])) : null;
}

export function openScoreSheet(app, orb) {
  const st = app.state;
  const nd = noteOfDay(st, app.day);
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
  const row = (p) => {
    const x = nd.parts[p.key];
    return `<button type="button" class="nk-r${x.frac ? '' : ' z'}" data-go="${p.key}" style="--p:${Math.round(x.frac * 100)}%">
        <i>${ic(PART_IC[p.key])}</i><span><b>${p.name}</b><small>${now[p.key]}</small></span><em>${Math.round(x.pts)}<small>de ${Math.round(x.max)}</small></em></button>`;
  };
  const box = openSheet({
    title: 'Tu nota de hoy',
    body: `<div class="nk">
        <div class="nk-orb"><canvas aria-hidden="true"></canvas><span class="hx-dm" data-n></span></div>
        <p class="nk-say">${hint ? `Lo que más la sube ahora: <b>${hint.p.name.toLowerCase()}</b>, hasta ${hint.left} ${hint.left === 1 ? 'punto' : 'puntos'}.` : 'Día redondo: lo tienes todo.'}</p>
        <div class="nk-list">${on.map(row).join('')}</div>
        <button type="button" class="btn nk-share" data-share-day>Compartir mi día</button>
        <button type="button" class="nk-more" data-more aria-expanded="false">Ajustar mi nota <span aria-hidden="true">›</span></button>
        <div class="nk-cfg" hidden>
          <h4>Cuánto cuenta cada cosa</h4>
          ${on.map((p) => `<label class="nk-w"><span>${p.name}</span><output data-share="${p.key}"></output><input type="range" name="w_${p.key}" min="0" max="100" step="1" value="${cfg.weights[p.key]}" /></label>`).join('')}
          ${onGoals.length ? '<h4>Tu objetivo de cada día</h4>' : ''}
          ${onGoals.map((g) => `<div class="nk-g"><span>${g.name}</span><button type="button" data-g="${g.key}" data-d="-1" aria-label="Menos ${g.name.toLowerCase()}">−</button><output data-goal="${g.key}"></output><button type="button" data-g="${g.key}" data-d="1" aria-label="Más ${g.name.toLowerCase()}">+</button></div>`).join('')}
        </div></div>`,
    submitLabel: 'Guardar',
    onSubmit: (f) => {
      const mine = Object.fromEntries(on.map((p) => [p.key, Math.max(0, Math.min(100, +f.get(`w_${p.key}`) || 0))]));
      const weights = { ...cfg.weights, ...mine }; // lo apagado guarda su peso por si lo vuelves a encender
      if (!shares(mine)) return toast('Algo tiene que contar: sube al menos una barra'), false;
      app.act((s) => void (s.settings.score = { weights, goals }), { undoable: false, label: 'Nota del día ajustada.' });
    },
  });
  const goals = { ...SCORE_DEFAULT.goals, ...cfg.goals };
  orbTone(nd.score).forEach((c, i) => box.style.setProperty(`--o${i + 1}`, c));
  box.classList.add('nk-box');
  const q = (s) => box.querySelector(s);
  dm(q('[data-n]'), nd.score);
  if (orb?.mirror?.(q('.nk-orb canvas'))) q('.nk-orb').classList.add('gl');

  const paint = () => {
    const w = Object.fromEntries(on.map((p) => [p.key, +q(`[name="w_${p.key}"]`).value]));
    const sh = shares(w);
    for (const p of on) {
      q(`[data-share="${p.key}"]`).textContent = `${sh ? sh[p.key] : 0} %`;
      q(`[name="w_${p.key}"]`).style.setProperty('--v', `${w[p.key]}%`);
    }
    for (const g of onGoals) q(`[data-goal="${g.key}"]`).textContent = dur(g.key === 'suenoH' ? goals[g.key] * 60 : goals[g.key]);
  };
  paint();
  box.addEventListener('input', paint);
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
      const open = q('.nk-cfg').hidden;
      q('.nk-cfg').hidden = !open;
      t.setAttribute('aria-expanded', open);
      box.classList.toggle('cfg', open);
      if (open) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
