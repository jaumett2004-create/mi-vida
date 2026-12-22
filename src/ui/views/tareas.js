// Pestaña TAREAS: apuntas lo que tienes que hacer y la app te PREGUNTA dónde meterlo
// («He encontrado 5 huecos donde encaja X. ¿Lo añado?»). Nada se coloca solo.
import * as O from '../../state/organizer.js';
import { uid } from '../../state/store.js';
import { peakWindow } from '../../state/sleepplus.js';
import { shortDate, addDays } from '../../state/dates.js';
import { $, esc, toast } from '../dom.js';
import { sfx } from '../fx.js';
import { ic } from '../icons.js';
import { openTaskEditor, openPlanner } from '../planner.js';

const QUICK_MIN = [15, 30, 60, 90, 120];
const dur = (m) => (m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60}` : ''}` : `${m} min`);
const cap = (x) => x.charAt(0).toUpperCase() + x.slice(1);
const nowMin = () => {
  const d = new Date();
  return d.getHours() * 60 + d.getMinutes();
};

export function createTareas(app) {
  const peak = (d) => peakWindow(app.state, d); // ⚡ solo si sabemos tu hora de despertar
  const root = $('view-tareas');
  let quickMin = 30;
  let lastNew = null;
  const snoozed = (id) => app.state.settings.taskSnooze?.[id] === app.day;

  function card(x) {
    const t = x.task;
    const slots = O.slotsForTask(app.state, t, { from: app.day, days: 7, nowMin: nowMin(), max: 5, peak });
    const pr = O.PRIORITIES.find((p) => p.key === t.priority);
    const intro = x.missed ? `Se te quedó sin hacer ${O.dayName(x.missed.date, app.day)}. ` : '';
    const partTxt = t.split && x.minutes > slots[0]?.minutes ? ` (un bloque de ${dur(slots[0].minutes)}; luego te busco hueco para el resto)` : '';
    const body = slots.length
      ? `<p class="tq-q">${intro}${ic('search')} He encontrado <b>${slots.length} ${slots.length === 1 ? 'hueco' : 'huecos'}</b> donde encaja${partTxt}. <b>¿Lo añado a tu agenda?</b></p>
        <div class="tq-slots">${slots.map((s, i) => `<button data-pick="${t.id}|${i}" class="${i === 0 ? 'best' : ''}">${i === 0 ? `<i>${ic('star')} Mejor</i>` : ''}<small>${cap(O.dayName(s.date, app.day).replace(/^el /, ''))}</small><b>${s.peak ? ic('bolt') : ''}${s.start}</b><small>hasta las ${s.end}</small></button>`).join('')}</div>${slots.some((s) => s.peak) ? `<small class="tq-peak">${ic('bolt')} = tu hora de más energía (2-5 h después de despertarte): buena para lo difícil.</small>` : ''}`
      : `<p class="tq-q">${intro}No encuentro un hueco de ${dur(x.minutes)} seguidos ${t.deadline ? `antes del ${shortDate(t.deadline)}` : 'en los próximos 7 días'}. Puedes partirla en bloques, cambiar la fecha o liberar algo en tu horario.</p>`;
    return `<div class="tq-card${t.id === lastNew ? ' new' : ''}" data-card="${t.id}">
      <div class="tq-head"><span class="tq-dot p-${t.priority}"></span><span><b>${esc(t.title)}</b><small>Prioridad ${pr.name.toLowerCase()} · ${dur(x.minutes)} · ${x.why}</small></span></div>
      ${body}
      <div class="tq-foot">${slots.length ? `<button class="link" data-snooze="${t.id}">Ahora no</button>` : ''}<button class="link" data-edit="${t.id}">✎ Editar</button></div></div>`;
  }

  function row(t, block) {
    const pr = O.PRIORITIES.find((p) => p.key === t.priority);
    const when = block ? `${ic('calendar')} ${O.dayName(block.date, app.day)} ${block.start}–${block.end}` : t.done ? `✓ ${t.doneDate ? shortDate(t.doneDate) : ''}` : 'Sin hueco todavía';
    return `<div class="tk tq-row ${t.done ? 'done' : ''}"><button class="tk-check" data-tdone="${t.id}" aria-label="${t.done ? 'Desmarcar' : 'Hecha'}">${t.done ? '✓' : ''}</button>
      <span class="tk-main" data-edit="${t.id}" role="button" tabindex="0"><b><i class="pr-dot p-${t.priority}" aria-hidden="true"></i>${esc(t.title)}</b><small>${when} · ${dur(t.minutes)}${t.deadline && !t.done ? ` · antes del ${shortDate(t.deadline)}` : ''}</small></span>
      ${block ? `<button class="btn small ghost" data-unplan="${block.id}">Cambiar</button>` : ''}</div>`;
  }

  function render() {
    const st = app.state;
    const nm = nowMin();
    const pend = (st.tasks || []).filter((t) => !t.done);
    const uns = O.unscheduled(st, app.day, nm);
    let ask = uns.filter((x) => !snoozed(x.task.id));
    if (lastNew) ask.sort((a, b) => (b.task.id === lastNew ? 1 : 0) - (a.task.id === lastNew ? 1 : 0));
    ask = ask.slice(0, 3);
    const planned = pend.map((t) => ({ t, b: O.scheduledBlock(st, t.id, app.day, nm) })).filter((x) => x.b).sort((a, b) => (a.b.date + a.b.start).localeCompare(b.b.date + b.b.start));
    const waiting = uns.filter((x) => !ask.includes(x));
    const done = (st.tasks || []).filter((t) => t.done && t.doneDate && t.doneDate >= addDays(app.day, -7)).sort((a, b) => b.doneDate.localeCompare(a.doneDate));
    root.innerHTML = `<div class="page tq-page">
      <div class="page-head"><h2>Tareas</h2>${pend.length ? `<span class="sub-title">${pend.length} pendientes</span>` : ''}</div>
      <form class="tq-new" data-new>
        <input name="title" maxlength="80" placeholder="¿Qué tienes que hacer? Ej.: Llamar al banco" autocomplete="off" />
        <div class="tq-new-row"><div class="chips">${QUICK_MIN.map((m) => `<button type="button" data-qmin="${m}" class="${m === quickMin ? 'on' : ''}">${dur(m)}</button>`).join('')}</div>
        <button type="submit" class="btn primary">Añadir</button></div>
        <button type="button" class="link" data-more>Más opciones (prioridad, fecha límite, mañana o tarde…)</button>
      </form>
      ${ask.length ? `<h4>${ic('chat')} Te pregunto</h4>${ask.map(card).join('')}` : pend.length ? '<div class="tq-zen">Todas tus tareas tienen su hueco en la agenda.</div>' : ''}
      ${planned.length ? `<h4>${ic('calendar')} En tu agenda</h4><div class="tk-list">${planned.map((x) => row(x.t, x.b)).join('')}</div>` : ''}
      ${waiting.length ? `<h4>${ic('inbox')} Sin hueco todavía</h4><div class="tk-list">${waiting.map((x) => row(x.task, null)).join('')}</div>` : ''}
      ${done.length ? `<details class="tq-done"><summary>${ic('checkCircle')} Hechas esta semana (${done.length})</summary><div class="tk-list">${done.map((t) => row(t, null)).join('')}</div></details>` : ''}
      ${pend.length > 1 ? `<button class="btn tq-org" data-organize>${ic('calendar')} Organizar todo mi día o mi semana de una vez</button>` : ''}
      ${!(st.tasks || []).length ? `<div class="tq-how"><b>¿Cómo funciona?</b><ol><li>Apunta una tarea y cuánto te va a llevar.</li><li>Miro tu agenda, tus comidas y tu horario y busco huecos libres.</li><li>Te pregunto: «He encontrado 5 huecos, ¿cuál?». Tú eliges; nada se pone solo.</li></ol></div>` : ''}
    </div>`;
  }

  const back = () => setTimeout(() => app.setTab('tareas'), 0);

  root.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const title = String(f.get('title') || '').trim();
    if (!title) return toast('Escribe qué tienes que hacer.');
    let id = null;
    app.act(
      (s) => {
        const t = O.newTask(uid, { title, minutes: quickMin, created: app.day });
        s.tasks.push(t);
        id = t.id;
      },
      { label: `${ic('list')} Tarea apuntada. Mira dónde encaja` },
    );
    lastNew = id;
    render();
    root.querySelector('.tq-card.new')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  });

  root.addEventListener('click', (e) => {
    const t = e.target.closest('button, [data-edit]');
    if (!t) return;
    const d = t.dataset;
    if (d.qmin) {
      quickMin = +d.qmin;
      root.querySelectorAll('[data-qmin]').forEach((b) => b.classList.toggle('on', b === t));
    } else if (d.more !== undefined) {
      openTaskEditor(app, null, back);
    } else if (d.pick) {
      const [id, i] = d.pick.split('|');
      const task = app.state.tasks.find((x) => x.id === id);
      const slot = O.slotsForTask(app.state, task, { from: app.day, days: 7, nowMin: nowMin(), max: 5, peak })[+i];
      if (!slot) return render();
      app.act((s) => void O.scheduleTask(s, id, slot, uid), { label: `${ic('calendar')} «${esc(task.title)}» en tu agenda: ${O.dayName(slot.date, app.day)} a las ${slot.start}` });
      sfx.complete();
      if (lastNew === id) lastNew = null;
    } else if (d.snooze) {
      app.act((s) => void (s.settings.taskSnooze = { ...Object.fromEntries(Object.entries(s.settings.taskSnooze || {}).filter(([, v]) => v === app.day)), [d.snooze]: app.day }), { undoable: false, silent: true });
      if (lastNew === d.snooze) lastNew = null;
      render();
    } else if (d.edit) {
      openTaskEditor(app, d.edit, back);
    } else if (d.unplan) {
      const ev = app.state.events.find((x) => x.id === d.unplan);
      app.act((s) => void (s.events = s.events.filter((x) => x.id !== d.unplan)), { label: 'Quitado de la agenda. Elige otro hueco' });
      if (ev) {
        lastNew = ev.taskId;
        app.act((s) => s.settings.taskSnooze && delete s.settings.taskSnooze[ev.taskId], { undoable: false, silent: true });
        render();
      }
    } else if (d.tdone) {
      const id = d.tdone;
      const task = app.state.tasks.find((x) => x.id === id);
      const wasDone = task.done;
      app.act(
        (s) => {
          const x = s.tasks.find((y) => y.id === id);
          x.done = !x.done;
          x.doneDate = x.done ? app.day : null;
          // al terminarla, sus bloques futuros sin hacer se quitan de la agenda
          if (x.done) s.events = s.events.filter((ev) => !(ev.taskId === id && ev.planned && !ev.done && ev.date >= app.day));
        },
        { label: wasDone ? 'Tarea pendiente otra vez.' : `${ic('checkCircle')} «${esc(task.title)}» hecha` },
      );
      if (!wasDone) sfx.complete();
    } else if (d.organize !== undefined) {
      openPlanner(app, { mode: 'dia' });
    }
  });

  return { render };
}
