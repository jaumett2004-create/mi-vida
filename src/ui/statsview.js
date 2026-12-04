// Stats: hexágono, cambios de la semana y el editor de "qué sube cada stat".
import * as G from '../state/game.js';
import { STATS, statOf } from '../state/stats.js';
import { HEX_ORDER, SOURCES, FOCUS, focusOf, statsFor, statsOfChallenge, legacy } from '../state/statmap.js';
import { typesOf, EVENT_TYPES } from '../state/agenda.js';
import { workoutXp } from '../state/training.js';
import { addDays } from '../state/dates.js';
import { radarSvg } from './radar.js';
import { sleepCardHtml } from './sleepview.js';
import { esc, fmt, openSheet, toast } from './dom.js';

/** Hexágono con los valores de ahora y los de hace 7 días. */
export function hexagonHtml(app, { size = 260, prevDays = 7 } = {}) {
  const now = app.d.values;
  const old = G.snapAt(app.state, addDays(app.day, -prevDays))?.values;
  return radarSvg({
    labels: HEX_ORDER.map((k) => statOf(k).name),
    values: HEX_ORDER.map((k) => now[k]),
    prev: old ? HEX_ORDER.map((k) => old[k] ?? now[k]) : null,
    size,
  });
}

export function statsTabHtml(app) {
  const now = app.d.values;
  const old = G.snapAt(app.state, addDays(app.day, -7))?.values || {};
  const rows = HEX_ORDER.map((k) => {
    const s = statOf(k);
    const d = old[k] !== undefined ? now[k] - old[k] : null;
    return `<div class="sx-row" style="--c:${s.color}"><span class="sx-ic">${s.icon}</span><b>${esc(s.name)}</b><span class="sx-bar"><i style="width:${now[k]}%"></i></span><span class="sx-v">${Math.round(now[k])}</span><em class="${d === null ? '' : d > 0.05 ? 'up' : d < -0.05 ? 'down' : ''}">${d === null ? '' : d > 0.05 ? `▲ ${fmt(d, 1)}` : d < -0.05 ? `▼ ${fmt(-d, 1)}` : '='}</em></div>`;
  }).join('');
  return `
    <div class="sx-focus"><span>Tu stat de ${esc(focusOf(app.state).icon)} es para…</span><div class="chips">${FOCUS.map((f) => `<button type="button" data-focus="${f.key}" class="${focusOf(app.state).key === f.key ? 'on' : ''}">${f.icon} ${f.label}</button>`).join('')}</div></div>
    <div class="sx-hex">${hexagonHtml(app)}<small class="sx-leg"><i class="now"></i>Ahora <i class="old"></i>Hace una semana</small></div>
    <div class="sx-rows">${rows}</div>
    <div class="sx-actions"><button class="btn primary" data-statmap>⚙︎ Qué sube cada stat</button><button class="btn" data-statnames>✎ Nombres</button></div>
    <p class="note">Cada stat va de 0 a 100. Sube con lo que haces (hábitos, estudio, entreno, sueño…) y baja un poco si la dejas quieta más de 3 días.</p>
    ${sleepCardHtml(app)}`;
}

/** Lista de todo lo que da puntos, con las stats a las que va. */
function sourcesList(state) {
  const out = [];
  for (const c of state.challenges) out.push({ key: `ch:${c.id}`, ch: c, icon: '✅', name: c.title, group: 'Hábitos', cur: statsOfChallenge(c) });
  for (const s of SOURCES) out.push({ key: s.key, icon: s.icon, name: s.name, group: 'Registro y estudio', cur: statsFor(state, s.key, s.def) });
  for (const sp of state.sports) {
    const def = [...new Set(workoutXp(sp, { minutes: 60, intensity: 'media' }).map((x) => legacy(x.stat)))];
    out.push({ key: `sport:${sp.id}`, icon: sp.icon, name: sp.name, group: 'Deportes', cur: statsFor(state, `sport:${sp.id}`, def) });
  }
  for (const t of typesOf(state)) {
    const builtIn = EVENT_TYPES.includes(t);
    out.push({ key: `ambito:${t.key}`, icon: '📅', name: `Evento de ${t.name}`, group: 'Agenda', cur: statsFor(state, `ambito:${t.key}`, [builtIn ? legacy(t.stat) : t.stat]) });
  }
  return out;
}

export function openStatMap(app) {
  const paint = () => {
    const list = sourcesList(app.state);
    let group = '';
    return list
      .map((r) => {
        const head = r.group !== group ? `<h4>${r.group}</h4>` : '';
        group = r.group;
        return `${head}<div class="sm-row"><span class="sm-name">${r.icon} ${esc(r.name)}</span><span class="sm-stats">${STATS.map((s) => `<button type="button" class="${r.cur.includes(s.key) ? 'on' : ''}" style="--c:${s.color}" data-src="${esc(r.key)}" data-st="${s.key}" title="${s.name}">${s.icon}</button>`).join('')}</span></div>`;
      })
      .join('');
  };
  const box = openSheet({
    title: '⚙︎ Qué sube cada stat',
    footer: false,
    wide: true,
    body: `<p class="note">Toca los iconos para elegir qué stats sube cada cosa (puede ser más de una: los puntos se reparten). ${STATS.map((s) => `${s.icon} ${s.name}`).join(' · ')}</p><div class="sm-list">${paint()}</div>`,
  });
  box.querySelector('.sm-list').addEventListener('click', (e) => {
    const b = e.target.closest('[data-src]');
    if (!b) return;
    const key = b.dataset.src;
    const st = b.dataset.st;
    const row = sourcesList(app.state).find((r) => r.key === key);
    let next = row.cur.includes(st) ? row.cur.filter((x) => x !== st) : [...row.cur, st];
    if (!next.length) return toast('Tiene que subir al menos una stat');
    app.act(
      (s) => {
        if (key.startsWith('ch:')) {
          const c = s.challenges.find((x) => x.id === key.slice(3));
          c.stats = next;
          c.stat = next[0];
        } else s.statMap = { ...(s.statMap || {}), [key]: next };
      },
      { undoable: false, silent: true, label: null },
    );
    box.querySelector('.sm-list').innerHTML = paint();
  });
}

export function openStatNames(app) {
  const cur = app.state.settings.statNames || {};
  openSheet({
    title: '✎ Nombres de tus stats',
    body: `${STATS.map((s) => `<label class="field">${s.icon} ${s.key === 'social' ? 'Energía' : s.key === 'intelecto' ? 'Estudio / Trabajo' : s.name}<input name="${s.key}" maxlength="16" value="${esc(cur[s.key] || '')}" placeholder="${esc(s.name)}" /></label>`).join('')}<p class="note">Déjalo vacío para usar el nombre de serie.</p>`,
    submitLabel: 'Guardar',
    onSubmit: (f) => {
      const names = {};
      for (const s of STATS) {
        const v = String(f.get(s.key) || '').trim();
        if (v) names[s.key] = v.slice(0, 16);
      }
      app.act((st) => void (st.settings.statNames = names), { undoable: false, label: 'Nombres guardados.' });
    },
  });
}
