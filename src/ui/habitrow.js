// Una sola «fila de hábito» para toda la app (Hábitos, botón rápido de Hoy y «Por hacer»),
// y la ficha de cada hábito. Así se ve y se usa igual en todas partes.
//  · Círculo de la izquierda: tocar = hecho / deshacer. En los de cantidad, cada toque suma
//    (p. ej. +1 vaso) y mantener pulsado abre la cantidad exacta.
//  · El resto de la fila abre la ficha: fuerza, cuadrícula, qué día te cuesta más, Saltar hoy…
import * as G from '../state/game.js';
import { habitLook } from '../state/stats.js';
import { addDays, weekStart, shortDate } from '../state/dates.js';
import { habitStats } from '../state/habits.js';
import { strengthOf, missedYesterday, weekdayRates, recentCells, groupByWhen, whenOf, AUTO_DAYS, labelOf, nowPart } from '../state/habitplus.js';
import { $, esc, fmt, toast, openSheet, closeSheet } from './dom.js';
import { ic } from './icons.js';
import { pop, haptic, sfx, floatText } from './fx.js';
import { bindSteppers } from './views/hoy.js';

const R = 15; // radio del aro de la fila
const CIRC = 2 * Math.PI * R;
const rectOf = (el) => {
  const r = el?.getBoundingClientRect();
  return r ? { getBoundingClientRect: () => r } : null;
};

/** Aro SVG (fila y ficha). frac 0…1. */
export function ringSvg(frac, { r = R, w = 3.2, cls = '' } = {}) {
  const c = 2 * Math.PI * r;
  const f = Math.max(0, Math.min(1, frac || 0));
  const s = r + w;
  return `<svg class="hr-ring ${cls}" viewBox="${-s} ${-s} ${2 * s} ${2 * s}" aria-hidden="true"><circle r="${r}" class="rb" style="stroke-width:${w}"/>${f > 0 ? `<circle r="${r}" class="rf" transform="rotate(-90)" style="stroke-width:${w};stroke-dasharray:${(c * f).toFixed(1)} ${c.toFixed(1)}"/>` : ''}</svg>`;
}

/** Estado de un hábito hoy, para pintar su fila. */
export function habitState(app, ch, idx = G.doneIndex(app.state)) {
  const st = app.state;
  const day = app.day;
  if (ch.type === 'dejar') {
    const n = G.quitDays(ch, day);
    const next = G.QUIT_MILESTONES.find((m) => m > n) ?? null;
    const prev = [...G.QUIT_MILESTONES].reverse().find((m) => m <= n) ?? 0;
    return { kind: 'dejar', n, next, frac: next ? (n - prev) / (next - prev) : 1 };
  }
  const p = G.progressOf(st, ch, day);
  const done = G.isDone(st, ch, day);
  const comp = G.completionFor(st, ch, day);
  return {
    kind: ch.type === 'diario' && ch.goal?.amount > 0 ? 'count' : p ? 'multi' : 'check',
    done,
    p,
    frac: p ? Math.min(1, p.done / p.goal) : done ? 1 : 0,
    skip: G.skipped(st, ch.id, day),
    mini: !!comp?.mini && comp.date === day,
    locked: comp && comp.date !== day ? comp.date : null,
    warn: !done && missedYesterday(st, ch, day, idx),
  };
}

const CELLS_N = 14;

/** Fila de un hábito. opts: { cells: mostrar cuadritos, tools: modo editar (↑↓✎) } */
export function habitRow(app, ch, { idx = G.doneIndex(app.state), cells = true, tools = false } = {}) {
  const s = habitLook(ch);
  const h = habitState(app, ch, idx);
  const unit = ch.goal?.unit || '';
  let left;
  let meta = [];
  if (h.kind === 'dejar') {
    left = `<span class="hr-check is-quit" data-hopen>${ringSvg(h.frac)}<b>${h.n}</b></span>`;
    meta.push(`<b>${h.n} ${h.n === 1 ? 'día' : 'días'} sin</b>${h.next ? ` · próximo hito: ${h.next}` : ' · ¡más de un año!'}`);
  } else {
    const inner = h.kind === 'count' || h.kind === 'multi' ? `<b>${fmt(h.p.done)}<small>/${fmt(h.p.goal)}</small></b>` : h.skip ? '<i class="hr-dash"></i>' : ic('check', 'hr-tick');
    const label = h.kind === 'count' ? `Sumar ${fmt(G.stepOf(ch))} ${esc(unit)} a ${esc(ch.title)}` : `${h.done ? 'Desmarcar' : 'Marcar hecho'}: ${esc(ch.title)}`;
    left = `<button type="button" class="hr-check${h.kind === 'count' ? ' is-count' : ''}" data-hcheck aria-label="${label}">${ringSvg(h.frac)}${inner}</button>`;
    if (h.kind === 'count') meta.push(`${fmt(h.p.done)} de ${fmt(h.p.goal)} ${esc(unit)}${h.done ? '' : ` · toca +${fmt(G.stepOf(ch))}`}`);
    else if (h.kind === 'multi') meta.push(`${h.p.done} de ${h.p.goal} esta semana`);
    if (h.skip) meta = ['Saltado hoy · día libre, no cuenta'];
    else if (h.mini) meta.push('Plan B hecho');
    else if (h.locked) meta.push(`Hecho el ${shortDate(h.locked)}`);
    if (ch.cue && !h.done && !h.skip) meta.push(esc(ch.cue));
  }
  const warn = h.warn
    ? `<span class="hr-warn"><span>${ic('bolt')} Ayer no: que no sean dos</span>${ch.mini ? ` <button type="button" class="hr-mini" data-hmini>Plan B: ${esc(ch.mini)}</button>` : ''}</span>`
    : '';
  const strip =
    cells && ch.type !== 'dejar' && ch.type !== 'epico'
      ? `<span class="hr-cells" aria-hidden="true">${recentCells(app.state, ch, app.day, CELLS_N, idx)
          .map((c) => `<i class="${c.st}"></i>`)
          .join('')}</span>`
      : '';
  const side = tools
    ? `<span class="ch-tools"><button type="button" data-up aria-label="Subir">↑</button><button type="button" data-down aria-label="Bajar">↓</button><button type="button" data-edit aria-label="Editar">✎</button></span>`
    : h.kind === 'dejar'
      ? `<span class="hr-side" data-hopen>${ic('arrow')}</span>`
      : `<span class="hr-side" data-hopen><em>+${ch.xp}</em></span>`;
  const cls = [h.done && 'done', h.skip && 'skip', h.warn && 'warn', h.kind === 'dejar' && 'quit'].filter(Boolean).join(' ');
  return `<div class="hr ${cls}" data-hid="${ch.id}" style="--c:${s.color}">
    ${left}
    <span class="hr-main" data-hopen><span class="hr-title">${esc(ch.title)}</span>${meta.length ? `<span class="hr-meta">${meta.join(' · ')}</span>` : ''}${warn}${strip}</span>
    ${side}
  </div>`;
}

/**
 * Lista de hábitos. Diarios y semanales se agrupan por momento del día (lo de ahora, primero);
 * dentro de cada grupo, lo pendiente arriba. Un grupo ya hecho que no es el de ahora se pliega.
 */
export function habitList(app, list, { group = true, cells = true, tools = false, open = new Set() } = {}) {
  const idx = G.doneIndex(app.state);
  const row = (c) => habitRow(app, c, { idx, cells, tools });
  const sortDone = (arr) => (tools ? arr : [...arr.filter((c) => !G.isDone(app.state, c, app.day)), ...arr.filter((c) => G.isDone(app.state, c, app.day))]);
  const timed = list.some((c) => c.when);
  if (!group || !timed || tools) return `<div class="hr-list">${sortDone(list).map(row).join('')}</div>`;
  return groupByWhen(list, nowPart())
    .map((g) => {
      const done = g.list.filter((c) => G.isDone(app.state, c, app.day) || G.skipped(app.state, c.id, app.day)).length;
      const all = done === g.list.length;
      const folded = all && !g.now && !open.has(g.when.key);
      return `<section class="hr-group${g.now ? ' is-now' : ''}${folded ? ' folded' : ''}">
        <button type="button" class="hr-gh" data-hgroup="${g.when.key}"><span>${g.when.icon} ${g.when.name}</span>${g.now ? '<em>Ahora</em>' : ''}<small>${all ? '✓ ' : ''}${done}/${g.list.length}</small></button>
        ${folded ? '' : `<div class="hr-list">${sortDone(g.list).map(row).join('')}</div>`}
      </section>`;
    })
    .join('');
}

// ---------- Acciones ----------

/** Marcar / desmarcar (antes «toggle» de hoy.js). */
export function toggleHabit(app, id, el) {
  const ch = app.state.challenges.find((c) => c.id === id);
  if (!ch) return;
  const s = habitLook(ch);
  const rect = rectOf(el);
  let r;
  app.act(
    (st) => {
      r = G.toggleChallenge(st, id, app.day);
      if (r.locked) return false;
    },
    { label: null },
  );
  if (r.locked) return toast(`Ya lo hiciste el ${shortDate(r.locked)}. Solo se puede desmarcar el mismo día.`);
  if (r.full) return toast(`💪 Ya has hecho «${esc(ch.title)}» ${ch.target} veces esta semana. ¡Meta cumplida!`);
  const undo = { label: 'Deshacer', onClick: () => app.undo() };
  if (r.done) {
    app.smallWin(rect, `+${ch.xp} XP`, s.color);
    const prog = r.progress ? ` · ${r.progress.done}/${r.progress.goal} esta semana${r.progress.done >= r.progress.goal ? ' 🎯' : ''}` : '';
    toast(`✅ +${ch.xp} XP ${s.icon} ${s.name} · +${G.DISCIPLINE_BONUS} ⏰ · +${ch.xp} <span class="coin"></span>${prog}`, { kind: 'ok', action: undo });
  } else toast('Desmarcado: se han devuelto la XP y las monedas.', { action: undo });
}

/** Contador de un toque: +1 paso. Al llegar a la meta, premio completo. */
export function bumpHabit(app, id, el) {
  const ch = app.state.challenges.find((c) => c.id === id);
  if (!ch) return;
  const rect = rectOf(el);
  let r;
  app.act((st) => void (r = G.bumpAmount(st, id, app.day)), { label: null, silent: true });
  if (!r) return;
  if (r.justDone) {
    app.smallWin(rect, `+${r.completion.xp} XP`, habitLook(ch).color);
    toast(`✅ ¡Meta cumplida! ${fmt(r.amount)} ${esc(ch.goal.unit)}`, { kind: 'ok', action: { label: 'Deshacer', onClick: () => app.undo() } });
  } else {
    sfx.tap?.();
    haptic(8);
    pop(rect, 'var(--accent)');
    floatText(rect, `+${fmt(G.stepOf(ch))}`, 'var(--accent2)');
  }
}

/** Plan B: la versión mínima cuenta como hecho (con la mitad de XP). */
export function miniHabit(app, id, el) {
  const ch = app.state.challenges.find((c) => c.id === id);
  let r;
  app.act((st) => void (r = G.doMini(st, id, app.day)), { label: null });
  if (r?.done) {
    app.smallWin(rectOf(el), `+${r.completion.xp} XP`, habitLook(ch).color);
    toast(`🪶 <b>Plan B hecho</b>: «${esc(ch.mini)}». Lo importante es no romper la cadena.`, { kind: 'ok', action: { label: 'Deshacer', onClick: () => app.undo() } });
  }
}

export function skipHabit(app, id) {
  const ch = app.state.challenges.find((c) => c.id === id);
  let r;
  app.act((st) => void (r = G.toggleSkip(st, id, app.day)), { label: null, silent: true });
  if (r?.done) return toast('Ya está hecho hoy: no hace falta saltarlo.');
  toast(r?.skipped ? `⏭ «${esc(ch.title)}» saltado hoy: no suma ni resta, y tu racha sigue a salvo.` : 'Vuelve a contar hoy.', { action: { label: 'Deshacer', onClick: () => app.undo() } });
}

/** Cantidad exacta de un hábito con meta (p. ej. 12 de 20 páginas). */
export function openAmount(app, ch, el, after = null) {
  const p = G.progressOf(app.state, ch, app.day);
  const goal = ch.goal.amount;
  const step = G.stepOf(ch);
  const s = habitLook(ch);
  openSheet({
    title: esc(ch.title),
    body: `
      <p class="note" style="margin:0 0 10px">Meta de hoy: <b>${fmt(goal)} ${esc(ch.goal.unit)}</b>. La XP es proporcional a lo que hagas (${ch.xp} XP al completarla).</p>
      <div class="stepper big-step" data-step="${step}" data-min="0" data-max="${goal * 5}"><button type="button" data-d="-1" aria-label="Menos">−</button><output>${fmt(p.done)} ${esc(ch.goal.unit)}</output><button type="button" data-d="1" aria-label="Más">+</button><input type="hidden" name="amount" value="${p.done}" /></div>
      <div class="chips quick-min">${[Math.round(goal / 4), Math.round(goal / 2), goal].filter((x, i, a) => x > 0 && a.indexOf(x) === i).map((x) => `<button type="button" data-set="${x}">${fmt(x)}</button>`).join('')}</div>`,
    submitLabel: 'Guardar',
    onMount: (box) => {
      bindSteppers(box);
      box.addEventListener('click', (e) => {
        const b = e.target.closest('[data-set]');
        if (!b) return;
        box.querySelector('[name=amount]').value = b.dataset.set;
        box.querySelector('output').textContent = `${fmt(+b.dataset.set)} ${ch.goal.unit}`;
      });
    },
    onSubmit: (f) => {
      const before = G.isDone(app.state, ch, app.day);
      let r;
      app.act((st) => void (r = G.setAmount(st, ch.id, +f.get('amount'), app.day)), { label: null });
      const undo = { label: 'Deshacer', onClick: () => app.undo() };
      if (r?.done && !before) {
        app.smallWin(rectOf(el), `+${r.completion.xp} XP`, s.color);
        toast(`✅ ¡Meta cumplida! ${fmt(r.amount)} ${esc(ch.goal.unit)} · +${r.completion.xp} XP ${s.icon}`, { kind: 'ok', action: undo });
      } else if (r?.amount) toast(`${fmt(r.amount)} de ${fmt(goal)} ${esc(ch.goal.unit)} · +${r.completion.xp} XP ${s.icon}`, { action: undo });
      else toast('Cantidad borrada.', { action: undo });
      if (after) setTimeout(after, 260);
    },
  });
}

/**
 * Conecta una lista de filas: toques, «mantener pulsado» en los contadores y abrir la ficha.
 * after(): repintar (en hojas que la app no repinta sola). opts.onTools(e, id) para el modo editar.
 */
export function bindHabitList(app, el, { after = null, onTools = null, onGroup = null } = {}) {
  let hold = null;
  let held = false;
  const refresh = () => after && after();
  el.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('.hr-check.is-count, [data-hcount]');
    if (!b) return;
    held = false;
    hold = setTimeout(() => {
      held = true;
      haptic(20);
      const ch = app.state.challenges.find((c) => c.id === b.closest('[data-hid]').dataset.hid);
      if (ch) openAmount(app, ch, b, after);
    }, 480);
  });
  const cancel = () => clearTimeout(hold);
  el.addEventListener('pointerup', cancel);
  el.addEventListener('pointercancel', cancel);
  el.addEventListener('pointerleave', cancel);
  el.addEventListener('contextmenu', (e) => e.target.closest('.hr-check, [data-hcount]') && e.preventDefault());
  el.addEventListener('click', (e) => {
    const g = e.target.closest('[data-hgroup]');
    if (g) return onGroup?.(g.dataset.hgroup);
    const row = e.target.closest('[data-hid]');
    if (!row) return;
    const id = row.dataset.hid;
    if (onTools && el.classList.contains('editing')) return onTools(e, id);
    if (e.target.closest('[data-hmini]')) {
      miniHabit(app, id, e.target.closest('[data-hmini]'));
      return refresh();
    }
    const chk = e.target.closest('[data-hcheck]');
    if (chk) {
      if (held) return (held = false);
      const ch = app.state.challenges.find((c) => c.id === id);
      if (ch?.type === 'diario' && ch.goal?.amount > 0) bumpHabit(app, id, chk);
      else toggleHabit(app, id, chk);
      return refresh();
    }
    if (e.target.closest('[data-hopen]')) openHabitCard(app, id, { back: after });
  });
  el.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.hr-main')) {
      e.preventDefault();
      e.target.click();
    }
  });
}

// ---------- Ficha de un hábito ----------

const DOWS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

/** Curva de fuerza (últimos 90 días). */
function curveSvg(series) {
  if (series.length < 2) return '';
  const W = 300;
  const H = 70;
  const pts = series.map((p, i) => `${((i / (series.length - 1)) * W).toFixed(1)},${(H - 4 - p.pct * (H - 8)).toFixed(1)}`);
  return `<div class="hc-curve-wrap"><small>Automático</small><svg class="hc-curve" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id="hcg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--accent)" stop-opacity=".35"/><stop offset="1" stop-color="var(--accent)" stop-opacity="0"/></linearGradient></defs>
    <line x1="0" x2="${W}" y1="${(H - 4 - 0.9 * (H - 8)).toFixed(1)}" y2="${(H - 4 - 0.9 * (H - 8)).toFixed(1)}" class="hc-auto"/>
    <polygon points="0,${H} ${pts.join(' ')} ${W},${H}" fill="url(#hcg)"/>
    <polyline points="${pts.join(' ')}" fill="none" stroke="var(--accent)" stroke-width="2.4" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
  </svg></div>`;
}

/** Cuadrícula tipo GitHub: columnas = semanas (lunes arriba), las últimas `weeks`. */
function gridHtml(app, ch, weeks = 18) {
  const end = addDays(weekStart(app.day), 6);
  const n = weeks * 7;
  const cells = recentCells(app.state, ch, end, n).map((c) => (c.date > app.day ? { ...c, st: 'future' } : c));
  return `<div class="hc-grid" style="--w:${weeks}">${cells.map((c) => `<i class="${c.st}${c.date === app.day ? ' is-now' : ''}" title="${c.date}"></i>`).join('')}</div>`;
}

export function openHabitCard(app, id, { back = null } = {}) {
  const box = openSheet({ title: '', footer: false, body: '<div class="hc"></div>' });
  const el = box.querySelector('.hc');
  const paint = () => {
    const st = app.state;
    const ch = st.challenges.find((c) => c.id === id);
    if (!ch) return closeSheet();
    const s = habitLook(ch);
    el.style.setProperty('--c', s.color);
    box.querySelector('.sheet-title h3').innerHTML = esc(ch.title);
    const idx = G.doneIndex(st);
    const head = `${ch.identity ? `<p class="hc-id">«${esc(ch.identity)}»</p>` : ''}${ch.cue || ch.when ? `<p class="hc-cue">${ch.when ? `${whenOf(ch.when).icon} ${whenOf(ch.when).name}` : ''}${ch.cue && ch.when ? ' · ' : ''}${ch.cue ? esc(ch.cue) : ''}</p>` : ''}`;
    if (ch.type === 'dejar') {
      const h = habitState(app, ch, idx);
      const best = Math.max(ch.quitBest || 0, h.n);
      el.innerHTML = `${head}
        <div class="hc-hero"><span class="hc-ring">${ringSvg(h.frac, { r: 40, w: 7 })}<b class="hero-num">${h.n}</b></span>
          <div><span class="sc-kick">Días sin «${esc(ch.title)}»</span><p class="hc-big">${h.next ? `Próximo hito: <b>${h.next} días</b> (faltan ${h.next - h.n})` : '¡Más de un año!'}</p><p class="hc-sub">Desde el ${shortDate(ch.quitFrom || app.day)}</p></div></div>
        <div class="hc-kpis"><div><b>${h.n}</b><small>días ahora</small></div><div><b>${best}</b><small>récord</small></div><div><b>${(ch.relapses || []).length}</b><small>recaídas</small></div></div>
        <h4>Hitos</h4>
        <div class="hc-miles">${G.QUIT_MILESTONES.map((m) => `<span class="${(ch.quitAwarded || []).includes(m) || h.n >= m ? 'on' : ''}">${m}</span>`).join('')}</div>
        <p class="note">Cada hito da XP una vez. Si un día caes, no pasa nada: se guarda tu récord y vuelves a empezar.</p>
        <div class="hc-actions"><button type="button" class="btn" data-relapse>He recaído</button><button type="button" class="btn" data-hedit>${ic('tag')}Editar</button></div>`;
      return;
    }
    const str = strengthOf(st, ch, app.day, { idx });
    const hs = habitStats(st, ch, app.day);
    const h = habitState(app, ch, idx);
    const wd = ch.type === 'diario' ? weekdayRates(st, ch, app.day, idx) : null;
    const pct = Math.round(str.pct * 100);
    const ago = str.series.length > 14 ? str.series[str.series.length - 15].pct : null;
    const trend = ago === null ? '' : str.pct - ago >= 0.05 ? '<span class="hc-pill up">▲ subiendo</span>' : ago - str.pct >= 0.08 ? '<span class="hc-pill down">▼ necesita atención</span>' : '';
    const autoN = Math.min(AUTO_DAYS, str.reps);
    const todayBtns =
      h.kind === 'count'
        ? `<button type="button" class="btn primary" data-hc-amount>Apuntar cantidad</button>`
        : `<button type="button" class="btn ${h.done ? '' : 'primary'}" data-hc-toggle>${h.done ? 'Desmarcar hoy' : `${ic('check')}Hecho hoy`}</button>`;
    el.innerHTML = `${head}
      <div class="hc-hero"><span class="hc-ring">${ringSvg(str.pct, { r: 40, w: 7 })}<b class="hero-num">${pct}<small>%</small></b></span>
        <div><span class="sc-kick">Fuerza del hábito</span><p class="hc-big"><b>${labelOf(str.pct)}</b> ${trend}</p>
        <p class="hc-sub">Sube con la constancia y no se hunde por fallar un día.</p>
        <span class="hc-auto-bar"><i style="width:${(autoN / AUTO_DAYS) * 100}%"></i></span><small class="hc-sub">${str.reps >= AUTO_DAYS ? `✓ Más de ${AUTO_DAYS} veces: ya debería salirte solo` : `${autoN} de ${AUTO_DAYS} veces hacia «automático»`}</small></div></div>
      ${curveSvg(str.series)}
      <div class="hc-kpis"><div><b>${hs.streak}</b><small>racha (${hs.unit})</small></div><div><b>${hs.best}</b><small>mejor racha</small></div><div><b>${hs.pct === null ? '—' : `${Math.round(hs.pct * 100)}%`}</b><small>${ch.type === 'semanal' ? '12 semanas' : '30 días'}</small></div><div><b>${str.reps}</b><small>veces en total</small></div></div>
      <h4>Tus últimas semanas</h4>
      ${gridHtml(app, ch, innerWidth >= 700 ? 22 : 18)}
      <div class="st-legend hb-legend"><span><i class="done"></i>Hecho</span><span><i class="part"></i>A medias</span><span><i class="skip"></i>Saltado</span><span><i class="miss"></i>Fallado</span></div>
      ${
        wd
          ? `<h4>Por día de la semana</h4><div class="hc-dow">${wd.rates.map((r, i) => `<span><i style="height:${r === null ? 0 : Math.max(4, r * 100)}%"></i><small>${DOWS[i]}</small></span>`).join('')}</div>
             <p class="note">${wd.worst ? `📉 Te cuesta más los <b>${wd.worst.day}</b> (${Math.round(wd.worst.rate * 100)} %). ¿Le pones un recordatorio o una versión mínima ese día?` : 'Sin un día flojo claro: vas parejo toda la semana.'}</p>`
          : ''
      }
      ${ch.mini ? `<p class="hc-plan">🪶 <b>Plan B</b>: ${esc(ch.mini)} <small>(cuenta como hecho, con la mitad de XP)</small></p>` : ''}
      <div class="hc-actions">${h.skip ? '' : todayBtns}
        ${!h.done && ch.mini && ch.type === 'diario' ? '<button type="button" class="btn" data-hc-mini>Plan B</button>' : ''}
        ${!h.done || h.skip ? `<button type="button" class="btn" data-hc-skip>${h.skip ? 'Quitar salto' : '⏭ Saltar hoy'}</button>` : ''}
        <button type="button" class="btn" data-hedit>${ic('tag')}Editar</button></div>`;
  };
  paint();
  let sure = false;
  el.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const ch = app.state.challenges.find((c) => c.id === id);
    if (b.dataset.hedit !== undefined) {
      closeSheet();
      return setTimeout(() => app.views.hoy.openChallengeEditor(id), 240);
    }
    if (b.dataset.relapse !== undefined) {
      if (!sure) {
        sure = true;
        b.textContent = '¿Seguro? Toca otra vez';
        b.classList.add('danger');
        return;
      }
      app.act((st) => G.relapse(st, id, app.day), { label: 'Contador a 0. Tu récord queda guardado. ¡A por ello otra vez!' });
      sure = false;
      return paint();
    }
    if (b.dataset.hcToggle !== undefined) toggleHabit(app, id, b);
    else if (b.dataset.hcMini !== undefined) miniHabit(app, id, b);
    else if (b.dataset.hcSkip !== undefined) skipHabit(app, id);
    else if (b.dataset.hcAmount !== undefined) return openAmount(app, ch, b, () => openHabitCard(app, id, { back }));
    paint();
    back?.();
  });
}
