// Stats: hexágono, cambios de la semana y el editor de "qué sube cada stat".
import * as G from '../state/game.js';
import { STATS, statOf, nextRank } from '../state/stats.js';
import { HEX_ORDER, SOURCES, FOCUS, focusOf, statsFor, statsOfChallenge, legacy } from '../state/statmap.js';
import { typesOf } from '../state/agenda.js';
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
    colors: HEX_ORDER.map((k) => statOf(k).color),
  });
}

export function statsTabHtml(app) {
  const d = app.d;
  const now = d.values;
  const old = G.snapAt(app.state, addDays(app.day, -7))?.values || {};
  const game = app.game;
  // Cabecera: tu rango en grande (o tu media, sin modo juego), lo que falta y tus números
  const nx = nextRank(d.media);
  const pct = nx ? Math.max(0, Math.min(1, (d.media - d.rank.min) / (nx.rank.min - d.rank.min))) : 1;
  const got = Object.keys(app.state.achievements).length;
  const hero = `
    <button type="button" class="sx-hero" data-ranks style="--rc:${game ? d.rank.color : 'var(--accent2)'}">
      <span class="sx-gem" aria-hidden="true"></span>
      <span class="sx-hero-main">
        <small>${game ? `Tu rango · ${esc(d.rank.rarity)}` : 'Tu media'}</small>
        <b>${game ? esc(d.rank.name) : `${Math.round(d.media)} de 100`}</b>
        ${game ? `<span class="sx-next">${nx ? `${Math.ceil(nx.missing) <= 1 ? 'Te falta 1 punto' : `Te faltan ${Math.ceil(nx.missing)} puntos`} para <em style="color:${nx.rank.color}">${esc(nx.rank.name)}</em>` : '👑 Lo más alto. A defenderlo.'}</span>
        <span class="sx-rbar"><i style="width:${(pct * 100).toFixed(1)}%"></i></span>` : ''}
      </span>
      <span class="sx-media"><b>${Math.round(d.media)}</b><small>media</small></span>
    </button>
    ${game ? `<div class="sx-kpis">
      <span><b>${d.level.level}</b><small>nivel</small></span>
      <span><b>🔥 ${d.streak}</b><small>racha</small></span>
      <span><b>🏅 ${got}</b><small>de ${G.ACHIEVEMENTS.length} logros</small></span>
      <span><b>${fmt(d.totalDone)}</b><small>hechos</small></span>
    </div>` : ''}
    <button type="button" class="sx-weekly" data-weekly><span>📊</span><span><b>Tu resumen semanal</b><small>Lo mejor de la semana, en 1 minuto</small></span><em>›</em></button>`;
  const tiles = HEX_ORDER.map((k) => {
    const s = statOf(k);
    const v = now[k];
    const dd = old[k] !== undefined ? v - old[k] : null;
    const cls = dd === null ? '' : dd > 0.05 ? 'up' : dd < -0.05 ? 'down' : '';
    const delta = dd === null ? '' : dd > 0.05 ? `▲ ${fmt(dd, 1)}` : dd < -0.05 ? `▼ ${fmt(-dd, 1)}` : '= igual';
    // solo avisa si de verdad se está desgastando (ya había subido y lleva 3 días quieta)
    const idle = d.idle?.[k] >= 3 && v > 30.5;
    return `<div class="sx-tile" style="--c:${s.color}"><span class="sx-tic">${s.icon}</span><span class="sx-tname">${esc(s.name)}</span><b class="sx-tv">${Math.round(v)}</b>${idle ? '<em class="sx-idle">⚠️ quieta, baja</em>' : `<em class="${cls}">${delta}</em>`}<span class="sx-tbar"><i style="width:${v}%"></i></span></div>`;
  }).join('');
  return `
    ${hero}
    <div class="sx-hex">${hexagonHtml(app)}<small class="sx-leg"><i class="now"></i>Ahora <i class="old"></i>Hace una semana</small></div>
    <div class="sx-tiles">${tiles}</div>
    <div class="sx-focus"><span>Tu stat de ${esc(focusOf(app.state).icon)} es para…</span><div class="chips">${FOCUS.map((f) => `<button type="button" data-focus="${f.key}" class="${focusOf(app.state).key === f.key ? 'on' : ''}">${f.icon} ${f.label}</button>`).join('')}</div></div>
    <div class="sx-actions"><button class="btn" data-statmap>⚙︎ Qué sube cada stat</button><button class="btn" data-statnames>✎ Nombres</button></div>
    <p class="note">Cada stat va de 0 a 100. Sube con lo que haces (hábitos, estudio, entreno, sueño…) y baja un poco si la dejas quieta más de 3 días. Tu rango sale de la media de las 6.</p>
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
    const builtIn = !!t.builtIn;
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
