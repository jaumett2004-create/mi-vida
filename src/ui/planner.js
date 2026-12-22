// Organizador: "Organizar mi día" / "Organizar mi semana", tus tareas y tu horario base.
// Nunca cambia nada sin que confirmes: primero ves la propuesta y la aceptas o la descartas.
import * as P from '../state/planner.js';
import * as O from '../state/organizer.js';
import { itemsInRange, toMin, typeOf } from '../state/agenda.js';
import { shortDate } from '../state/dates.js';
import { uid } from '../state/store.js';
import { esc, toast, openSheet, closeSheet } from './dom.js';
import { sfx, confetti } from './fx.js';
import { ic } from './icons.js';
import { evTitle, evName, evParts } from './evart.js';

const FR_IC = { manana: 'sun', tarde: 'cloudSun', noche: 'moon' };
const prio = (k) => `<i class="pr-dot p-${k}" aria-hidden="true"></i>`;

const nowMin = () => {
  const d = new Date();
  return d.getHours() * 60 + d.getMinutes();
};
const dur = (m) => (m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60}` : ''}` : `${m} min`);
const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const dayLabel = (d, today) => (d === today ? 'Hoy' : `${DIAS[new Date(`${d}T12:00`).getDay()]} ${shortDate(d)}`);

/** Texto corto para la tarjeta de Hoy. */
export function planSummary(app) {
  const st = app.state;
  const day = app.day;
  if (P.hasPlan(st, day)) {
    const ev = st.events.filter((e) => e.planned && e.date === day && !e.deleted).sort((a, b) => toMin(a.start) - toMin(b.start));
    const done = ev.filter((e) => e.done).length;
    const next = ev.find((e) => !e.done && toMin(e.end) > nowMin());
    return { has: true, title: next ? `Ahora: ${evParts(next, st)[1]}` : done === ev.length ? '¡Día completado!' : 'Te quedan cosas por cerrar', sub: next ? `${next.start}–${next.end} · ${done}/${ev.length} hechos` : `${done}/${ev.length} hechos`, pct: ev.length ? done / ev.length : 0 };
  }
  const n = O.flexTasks(st, [day]).length;
  return { has: false, title: 'Organizar mi día', sub: n ? `${n} por colocar` : '', pct: 0 };
}

export function openPlanner(app, { mode = 'dia' } = {}) {
  const day = app.day;
  let view = mode; // 'dia' | 'semana'
  let proposal = null;
  const skipped = new Set();

  // en la propuesta, los eventos que se pueden mover salen como bloques nuevos (pueden cambiar de hora)
  const fixedOf = (d, proposal = false) =>
    itemsInRange(app.state, d, d)
      .filter((i) => !i.allDay && i.source !== 'study' && !(i.source === 'app' && i.ref?.planned && !i.done) && !(proposal && i.source === 'app' && i.ref?.movable && !i.done))
      .map((i) => ({ source: i.source, ref: i.ref, title: i.title, start: i.start, end: i.end, color: i.color, fixed: true, movable: !!i.ref?.movable }));

  const line = (items) =>
    `<ol class="pl-line">${items
      .sort((a, b) => toMin(a.start) - toMin(b.start))
      .map((b) =>
        b.fixed
          ? `<li class="pl-fixed" style="--c:${b.color}"><span class="pl-time">${b.start}</span><span class="pl-main"><b>${evTitle(b, app.state)}</b><small>${b.start}–${b.end} · ${b.movable ? 'se puede mover' : 'fijo'}</small></span><span class="pl-lock">${ic(b.movable ? 'swap' : 'lock')}</span></li>`
          : b.id
            ? `<li class="pl-acc ${b.done ? 'done' : ''}" style="--c:${typeOf(b.type, app.state).color}"><span class="pl-time">${b.start}</span><span class="pl-main"><b>${evTitle(b, app.state)}</b><small>${b.start}–${b.end} · ${dur(toMin(b.end) - toMin(b.start))}</small></span><button class="pl-check" data-done="${b.id}" ${b.done ? 'disabled' : ''} aria-label="Hecho">${b.done ? '✓' : ''}</button></li>`
            : `<li class="pl-new ${skipped.has(b.key) ? 'skip' : ''}" style="--c:${typeOf(b.type, app.state).color}"><span class="pl-time">${b.start}</span><span class="pl-main"><b>${b.priority === 'alta' && !b.movable ? prio('alta') : ''}${evTitle(b, app.state)}${b.part ? ' <small>(parte)</small>' : ''}</b><small>${b.start}–${b.end} · ${b.movable ? (b.moved ? 'movido de hora' : 'se queda a su hora') : dur(b.minutes)}</small></span><button class="pl-x" data-skip="${esc(b.key)}" aria-label="${skipped.has(b.key) ? 'Volver a incluir' : 'Quitar'}">${skipped.has(b.key) ? '↺' : '✕'}</button></li>`,
      )
      .join('')}</ol>`;

  const header = () => {
    const pend = (app.state.tasks || []).filter((t) => !t.done).length;
    return `<div class="pl-top"><div class="seg pl-seg"><button data-view="dia" class="${view === 'dia' ? 'on' : ''}">Mi día</button><button data-view="semana" class="${view === 'semana' ? 'on' : ''}">Mi semana</button></div>
      <button class="btn small" data-tasks>${ic('list')} Tareas${pend ? ` · ${pend}` : ''}</button></div>`;
  };

  function compute() {
    proposal = O.organize(app.state, view === 'dia' ? { from: day, days: 1, nowMin: nowMin() } : { from: day, days: 7, nowMin: nowMin() });
  }

  function proposedHtml() {
    const r = proposal;
    const total = Object.values(r.plan).flat().filter((b) => !skipped.has(b.key)).reduce((a, b) => a + b.minutes, 0);
    const daysHtml = r.dates
      .map((d) => {
        const bl = r.plan[d];
        if (view === 'semana' && !bl.length) return '';
        return `${view === 'semana' ? `<h4 class="pl-day">${dayLabel(d, day)}</h4>` : ''}${line([...fixedOf(d, true), ...bl])}`;
      })
      .join('');
    const empty = !Object.values(r.plan).some((x) => x.length);
    return `
      ${header()}
      ${empty ? `<div class="pl-empty"><span>${ic('cloudSun')}</span><b>No hay nada que colocar${view === 'dia' ? ' hoy' : ' esta semana'}.</b><p>Añade tareas con su duración, prioridad, fecha límite y franja, y te las coloco en tus huecos libres.</p></div>` : `<p class="pl-intro">Propuesta (${dur(total)}). Nada cambia hasta que aceptes. Quita lo que no quieras con ✕.</p>${daysHtml}`}
      ${r.left.length ? `<div class="pl-out"><b>Ha quedado fuera:</b>${r.left.map((x) => `<p>• <b>${esc(x.title)}</b>: ${esc(x.reason)}.</p>`).join('')}</div>` : ''}
      ${empty ? '' : `<div class="pl-actions2"><button class="btn primary big" data-accept>✓ Aceptar</button><button class="btn big" data-discard>Descartar</button></div>`}
      ${hoursBtn()}`;
  }

  function acceptedHtml() {
    const ev = app.state.events.filter((e) => e.planned && e.date === day && !e.deleted);
    const done = ev.filter((e) => e.done).length;
    const lo = O.leftovers(app.state, day);
    return `
      ${header()}
      ${lo.length ? `<div class="pl-out">${ic('list')} Quedaron sin hacer: ${lo.map((e) => evName(e, app.state)).join(', ')}. <button class="link" data-replan>Recolocarlas</button></div>` : ''}
      <div class="pl-progress"><span class="pl-bar"><i style="width:${ev.length ? (done / ev.length) * 100 : 0}%"></i></span><b>${done}/${ev.length}</b></div>
      ${line([...fixedOf(day), ...ev])}
      <div class="pl-actions"><button class="btn" data-replan>↻ Reorganizar lo que queda</button><button class="btn" data-clear>Quitar el plan</button></div>
      ${hoursBtn()}`;
  }

  const hoursBtn = () => {
    const c = P.dayCfg(app.state);
    const dow = P.isoDow(day);
    return `<button class="pl-hours-card" data-hours><span class="phc-top"><b>${ic('clock')} Mi horario base</b><small>Cambiar ›</small></span>${dayBarHtml(c, dow)}<small class="phc-sub">Libre hoy: ${hhmm(P.baseFreeMin(c, dow))} · comidas, sueño${c.blocked?.length ? ` y ${c.blocked.length} ${c.blocked.length === 1 ? 'franja fija' : 'franjas fijas'}` : ''} protegidos</small></button>`;
  };

  const box = openSheet({ title: `${ic('calendar')} Organizador`, footer: false, wide: true, body: '<div class="pl"></div>' });
  const el = box.querySelector('.pl');
  const paint = (fresh = false) => {
    if (view === 'dia' && P.hasPlan(app.state, day) && !fresh) {
      proposal = null;
      el.innerHTML = acceptedHtml();
    } else {
      if (!proposal || fresh) compute();
      el.innerHTML = proposedHtml();
    }
  };
  paint();

  el.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.view) {
      view = b.dataset.view;
      skipped.clear();
      return paint(view === 'semana');
    }
    if (b.dataset.tasks !== undefined) return openTasks(app, () => openPlanner(app, { mode: view }));
    if (b.dataset.skip) {
      skipped.has(b.dataset.skip) ? skipped.delete(b.dataset.skip) : skipped.add(b.dataset.skip);
      el.innerHTML = proposedHtml();
      return;
    }
    if (b.dataset.discard !== undefined) {
      closeSheet();
      return toast('Propuesta descartada: no se ha cambiado nada.');
    }
    if (b.dataset.accept !== undefined) {
      const r = { ...proposal, plan: Object.fromEntries(Object.entries(proposal.plan).map(([d, bl]) => [d, bl.filter((x) => !skipped.has(x.key))])) };
      const n = Object.values(r.plan).flat().length;
      app.act((s) => void O.acceptOrganized(s, r, uid), { label: `${ic('calendar')} ${view === 'dia' ? 'Día' : 'Semana'} organizado: ${n} bloques en tu agenda` });
      sfx.complete?.();
      confetti({ count: 60 });
      skipped.clear();
      if (view === 'dia') return paint();
      return closeSheet();
    }
    if (b.dataset.done) {
      let res = null;
      app.act((s) => void (res = P.completeBlock(s, b.dataset.done, day)), { label: '✓ Hecho' });
      if (res?.completed) app.smallWin(b, 'var(--accent)');
      if (!app.state.events.some((x) => x.planned && x.date === day && !x.done && !x.deleted)) {
        confetti({ count: 160 });
        toast(`${ic('sparkle')} <b>¡Has completado tu día!</b>`, { kind: 'gold' });
      }
      return paint();
    }
    if (b.dataset.replan !== undefined) {
      skipped.clear();
      return paint(true); // nueva propuesta desde ahora (lo hecho se queda)
    }
    if (b.dataset.clear !== undefined) {
      app.act((s) => void (s.events = s.events.filter((x) => !(x.planned && x.date === day && !x.done))), { label: 'Plan quitado (lo hecho se queda).' });
      return paint(true);
    }
    if (b.dataset.hours !== undefined) return openHours(app, () => openPlanner(app, { mode: view }));
  });
}

// ---------------- Tareas ----------------
export function openTasks(app, back = null) {
  const paintList = () => {
    const list = [...(app.state.tasks || [])].sort((a, b) => (a.done ? 1 : 0) - (b.done ? 1 : 0) || (a.deadline || '9999').localeCompare(b.deadline || '9999'));
    if (!list.length) return '<p class="empty small">Aún no tienes tareas. Crea una: el organizador la colocará en tus huecos libres.</p>';
    return list
      .map((t) => {
        const pr = O.PRIORITIES.find((x) => x.key === t.priority) || O.PRIORITIES[1];
        const fr = O.FRANJAS.find((x) => x.key === t.pref);
        const rest = O.remainingOf(t);
        return `<div class="tk ${t.done ? 'done' : ''}" data-task="${t.id}"><button class="tk-check" data-tdone="${t.id}" aria-label="Hecha">${t.done ? '✓' : ''}</button>
          <span class="tk-main"><b>${prio(t.priority)}${esc(t.title)}</b><small>${dur(t.minutes)}${t.doneMin && !t.done ? ` · quedan ${dur(rest)}` : ''}${t.deadline ? ` · antes del ${shortDate(t.deadline)}` : ''}${fr ? ` · ${ic(FR_IC[fr.key])} ${fr.name.toLowerCase()}` : ''}${t.split ? ' · se puede partir' : ''}</small></span><span class="tk-edit">✎</span></div>`;
      })
      .join('');
  };
  const box = openSheet({
    title: `${ic('list')} Tus tareas`,
    footer: false,
    wide: true,
    body: `<div class="tk-list">${paintList()}</div>
      <div class="pl-actions"><button class="btn primary" data-tnew>＋ Nueva tarea</button>${back ? `<button class="btn" data-back>${ic('calendar')} Organizar</button>` : ''}</div>`,
  });
  box.querySelector('.sheet-body').addEventListener('click', (e) => {
    const b = e.target.closest('[data-tdone], [data-task], [data-tnew], [data-back]');
    if (!b) return;
    if (b.dataset.tdone) {
      const id = b.dataset.tdone;
      app.act(
        (s) => {
          const t = s.tasks.find((x) => x.id === id);
          t.done = !t.done;
          t.doneDate = t.done ? app.day : null;
        },
        { silent: true, label: null },
      );
      box.querySelector('.tk-list').innerHTML = paintList();
      return;
    }
    if (b.dataset.tnew !== undefined) return openTaskEditor(app, null, () => openTasks(app, back));
    if (b.dataset.back !== undefined) return back();
    if (b.dataset.task) return openTaskEditor(app, b.dataset.task, () => openTasks(app, back));
  });
}

export function openTaskEditor(app, id, back) {
  const t = id ? app.state.tasks.find((x) => x.id === id) : null;
  const v = t || { title: '', minutes: 60, priority: 'media', deadline: '', pref: null, split: false };
  const chips = (name, list, cur) => `<div class="chips" data-radio="${name}">${list.map(([k, l]) => `<button type="button" data-v="${k}" class="${String(k) === String(cur) ? 'on' : ''}">${l}</button>`).join('')}</div><input type="hidden" name="${name}" value="${cur ?? ''}" />`;
  openSheet({
    title: t ? `${ic('pencil')} Tarea` : '＋ Nueva tarea',
    body: `
      <label class="field">Qué hay que hacer<input name="title" maxlength="80" required value="${esc(v.title)}" placeholder="Ej.: Preparar la presentación" /></label>
      <div class="field">Duración${chips('minutes', [15, 30, 45, 60, 90, 120, 180, 240].map((m) => [m, dur(m)]), [15, 30, 45, 60, 90, 120, 180, 240].includes(v.minutes) ? v.minutes : '')}
        <label class="qk-exact"><span>O escribe los minutos</span><input name="exact" inputmode="numeric" maxlength="3" value="${[15, 30, 45, 60, 90, 120, 180, 240].includes(v.minutes) ? '' : v.minutes}" placeholder="50" /><span>min</span></label></div>
      <div class="field">Prioridad${chips('priority', O.PRIORITIES.map((p) => [p.key, `${prio(p.key)}${p.name}`]), v.priority)}</div>
      <div class="row2"><label class="field">Fecha límite (opcional)<input name="deadline" type="date" value="${v.deadline || ''}" /></label>
      <div class="field">Mejor por la…${chips('pref', [['', 'Cualquiera'], ...O.FRANJAS.map((f) => [f.key, `${ic(FR_IC[f.key])} ${f.name}`])], v.pref || '')}</div></div>
      <label class="check"><input type="checkbox" name="split" ${v.split ? 'checked' : ''} /> Se puede partir en bloques (mínimo 30 min)</label>`,
    submitLabel: t ? 'Guardar' : 'Crear tarea',
    onMount: (box) => {
      box.querySelectorAll('[data-radio]').forEach((g) =>
        g.addEventListener('click', (e) => {
          const b = e.target.closest('[data-v]');
          if (!b) return;
          g.querySelectorAll('[data-v]').forEach((x) => x.classList.toggle('on', x === b));
          box.querySelector(`[name=${g.dataset.radio}]`).value = b.dataset.v;
          if (g.dataset.radio === 'minutes') box.querySelector('[name=exact]').value = '';
        }),
      );
    },
    onSubmit: (f) => {
      const title = String(f.get('title') || '').trim();
      const minutes = parseInt(f.get('exact'), 10) || +f.get('minutes') || 0;
      if (!title) return toast('Ponle un nombre'), false;
      if (!(minutes > 0)) return toast('Elige o escribe la duración'), false;
      const data = { title, minutes, priority: f.get('priority') || 'media', deadline: f.get('deadline') || null, pref: f.get('pref') || null, split: !!f.get('split') };
      app.act(
        (s) => {
          s.tasks = s.tasks || [];
          if (t) Object.assign(s.tasks.find((x) => x.id === t.id), O.newTask(() => t.id, data), { id: t.id, done: t.done, doneMin: t.doneMin || 0, created: t.created });
          else s.tasks.push(O.newTask(uid, { ...data, created: app.day }));
        },
        { label: t ? 'Tarea guardada.' : `${ic('list')} Tarea creada` },
      );
      setTimeout(back, 260);
    },
    onDelete: t
      ? () => {
          app.act((s) => void (s.tasks = s.tasks.filter((x) => x.id !== t.id)), { label: 'Tarea borrada.' });
          setTimeout(back, 260);
        }
      : null,
  });
}

// ---------------- Horario base ----------------
const DOW = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
const PRESETS = [
  { icon: 'coffee', label: 'Desayuno', from: '08:00', to: '08:30', days: [1, 2, 3, 4, 5, 6, 7] },
  { icon: 'car', label: 'Trayecto', from: '08:30', to: '09:00', days: [1, 2, 3, 4, 5] },
  { icon: 'case', label: 'Trabajo', from: '09:00', to: '17:00', days: [1, 2, 3, 4, 5] },
  { icon: 'cap', label: 'Clase', from: '16:00', to: '18:00', days: [1, 3] },
  { icon: 'dumbbell', label: 'Gimnasio', from: '19:00', to: '20:15', days: [1, 3, 5] },
  { icon: 'moon', label: 'Siesta', from: '15:00', to: '15:30', days: [6, 7] },
  { icon: 'lotus', label: 'Rato para mí', from: '22:00', to: '22:30', days: [1, 2, 3, 4, 5, 6, 7] },
];
const hhmm = (m) => `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60}` : ''}`;

/** Barra de 24 h con lo que ya está ocupado (sueño, comidas, franjas) y lo que queda libre. */
function dayBarHtml(cfg, dow) {
  const bands = P.baseBands(cfg, dow);
  const pct = (m) => (m / 1440) * 100;
  return `<div class="hb-bar">${bands
    .map((b) => `<i class="hb-${b.kind}" style="left:${pct(b.from)}%;width:${pct(Math.min(1440, b.to) - b.from)}%" title="${esc(b.label)}"></i>`)
    .join('')}</div>
    <div class="hb-ticks"><span>0</span><span>6</span><span>12</span><span>18</span><span>24</span></div>`;
}

export function openHours(app, back = null) {
  const c = P.dayCfg(app.state);
  const cfg = { ...c, weekend: { ...c.weekend }, blocked: (c.blocked || []).map((b) => ({ ...b, days: [...(b.days || [])] })) };
  let dow = 1;
  const paintBlocked = () =>
    cfg.blocked.length
      ? cfg.blocked
          .map(
            (b, i) => `<div class="hb-blk" data-i="${i}"><input data-f="label" maxlength="20" value="${esc(b.label || '')}" placeholder="Trabajo, clase…" />
          <input type="time" data-f="from" value="${b.from}" /><input type="time" data-f="to" value="${b.to}" />
          <span class="hb-days">${DOW.map((l, k) => `<button type="button" data-day="${k + 1}" class="${b.days.includes(k + 1) ? 'on' : ''}">${l}</button>`).join('')}</span>
          <button type="button" class="icon-btn" data-del aria-label="Quitar">✕</button></div>`,
          )
          .join('')
      : '<p class="note">Aún no tienes ninguna. Toca una de arriba para añadirla y luego ajusta la hora.</p>';
  const paintBar = () => {
    const free = P.baseFreeMin(cfg, dow);
    box.querySelector('.hb-view').innerHTML = `
      <div class="hb-dows">${DOW.map((l, k) => `<button type="button" data-view="${k + 1}" class="${dow === k + 1 ? 'on' : ''}">${l}</button>`).join('')}</div>
      ${dayBarHtml(cfg, dow)}
      <div class="hb-leg"><span><i class="hb-sueno"></i>Dormir</span><span><i class="hb-comida"></i>Comer</span><span><i class="hb-bloque"></i>Bloqueado</span><span><i class="hb-libre"></i>Libre</span></div>
      <p class="hb-free">Te quedan <b>${hhmm(free)}</b> libres ese día para lo que organice la app.</p>`;
  };
  const box = openSheet({
    title: `${ic('clock')} Mi horario base`,
    wide: true,
    body: `
      <p class="note">Lo que pongas aquí es tuyo: el organizador nunca colocará tareas encima.</p>
      <div class="hb-view"></div>
      <h4>${ic('moon')} Sueño</h4>
      <div class="row2"><label class="field">Me despierto<input data-c="start" type="time" value="${cfg.start}" /></label><label class="field">Me acuesto<input data-c="end" type="time" value="${cfg.end}" /></label></div>
      <label class="check"><input type="checkbox" data-we ${cfg.weekend.on ? 'checked' : ''} /> El fin de semana duermo distinto</label>
      <div class="row2 hb-we" ${cfg.weekend.on ? '' : 'hidden'}><label class="field">Sáb. y dom. me despierto<input data-w="start" type="time" value="${cfg.weekend.start}" /></label><label class="field">Me acuesto<input data-w="end" type="time" value="${cfg.weekend.end}" /></label></div>
      <h4>${ic('food')} Comidas</h4>
      <div class="row2"><label class="field">Comida<input data-c="lunch" type="time" value="${cfg.lunch}" /></label><label class="field">Dura (min)<input data-c="lunchMin" type="number" inputmode="numeric" min="0" max="180" value="${cfg.lunchMin}" /></label></div>
      <div class="row2"><label class="field">Cena<input data-c="dinner" type="time" value="${cfg.dinner}" /></label><label class="field">Dura (min)<input data-c="dinnerMin" type="number" inputmode="numeric" min="0" max="180" value="${cfg.dinnerMin}" /></label></div>
      <h4>${ic('lock')} Franjas fijas</h4>
      <p class="note">Trabajo, clases, el trayecto, el gimnasio… Toca para añadir y elige los días en que se repite.</p>
      <div class="chips hb-presets">${PRESETS.map((p, i) => `<button type="button" data-preset="${i}">${ic(p.icon)} ${p.label}</button>`).join('')}<button type="button" data-preset="-1">＋ Otra</button></div>
      <div class="hb-blks">${paintBlocked()}</div>`,
    submitLabel: 'Guardar horario',
    onSubmit: () => {
      const next = { ...cfg, lunchMin: Math.max(0, +cfg.lunchMin || 0), dinnerMin: Math.max(0, +cfg.dinnerMin || 0), blocked: cfg.blocked.filter((b) => b.from && b.to && b.to > b.from) };
      app.act((s) => void (s.settings.day = next), { label: `${ic('clock')} Horario guardado: el organizador lo respetará.`, undoable: false });
      if (back) setTimeout(back, 260);
    },
  });
  paintBar();
  const list = box.querySelector('.hb-blks');
  const body = box.querySelector('.sheet-body');
  body.addEventListener('input', (e) => {
    const t = e.target;
    const row = t.closest('[data-i]');
    if (row && t.dataset.f) cfg.blocked[+row.dataset.i][t.dataset.f] = t.value;
    else if (t.dataset.c) cfg[t.dataset.c] = t.type === 'number' ? +t.value || 0 : t.value || cfg[t.dataset.c];
    else if (t.dataset.w) cfg.weekend[t.dataset.w] = t.value || cfg.weekend[t.dataset.w];
    else if (t.dataset.we !== undefined) {
      cfg.weekend.on = t.checked;
      box.querySelector('.hb-we').hidden = !t.checked;
      if (t.checked) dow = 6;
    }
    paintBar();
  });
  body.addEventListener('change', (e) => e.target.dataset.we !== undefined && body.dispatchEvent(new Event('input')));
  body.addEventListener('click', (e) => {
    const row = e.target.closest('[data-i]');
    const pre = e.target.closest('[data-preset]');
    const view = e.target.closest('[data-view]');
    if (view) dow = +view.dataset.view;
    else if (pre) {
      const p = PRESETS[+pre.dataset.preset];
      cfg.blocked.push(p ? { label: p.label, from: p.from, to: p.to, days: [...p.days] } : { label: '', from: '09:00', to: '10:00', days: [1, 2, 3, 4, 5] });
      list.innerHTML = paintBlocked();
      list.lastElementChild?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    } else if (row && e.target.closest('[data-del]')) {
      cfg.blocked.splice(+row.dataset.i, 1);
      list.innerHTML = paintBlocked();
    } else if (row && e.target.closest('[data-day]')) {
      const d = +e.target.closest('[data-day]').dataset.day;
      const b = cfg.blocked[+row.dataset.i];
      b.days = b.days.includes(d) ? b.days.filter((x) => x !== d) : [...b.days, d];
      list.innerHTML = paintBlocked();
    } else return;
    paintBar();
  });
}

export { closeSheet };
