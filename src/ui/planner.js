// Hoja "Planifícame el día": propuesta en una línea del tiempo, aceptar con un toque,
// marcar bloques hechos y rehacer el resto del día si algo se tuerce.
import * as P from '../state/planner.js';
import { itemsInRange, toMin, typeOf } from '../state/agenda.js';
import { uid } from '../state/store.js';
import { esc, toast, openSheet, closeSheet } from './dom.js';
import { sfx, confetti } from './fx.js';

const nowMin = () => {
  const d = new Date();
  return d.getHours() * 60 + d.getMinutes();
};
const dur = (m) => (m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60}` : ''}` : `${m} min`);

/** Texto corto para la tarjeta de Hoy. */
export function planSummary(app) {
  const st = app.state;
  const day = app.day;
  if (P.hasPlan(st, day)) {
    const ev = st.events.filter((e) => e.planned && e.date === day && !e.deleted).sort((a, b) => toMin(a.start) - toMin(b.start));
    const done = ev.filter((e) => e.done).length;
    const next = ev.find((e) => !e.done && toMin(e.end) > nowMin());
    return { has: true, title: next ? `Ahora: ${next.title}` : done === ev.length ? '¡Día completado! 🎉' : 'Te quedan cosas por cerrar', sub: next ? `${next.start}–${next.end} · ${done}/${ev.length} hechos` : `${done}/${ev.length} hechos`, pct: ev.length ? done / ev.length : 0 };
  }
  const n = P.tasksFor(st, day).length;
  return { has: false, title: 'Planifícame el día', sub: n ? `${n} ${n === 1 ? 'cosa' : 'cosas'} que colocar en tus huecos` : 'Hoy no hay nada pendiente que colocar', pct: 0 };
}

export function openPlanner(app) {
  const st = app.state;
  const day = app.day;
  let proposal = null;
  const skipped = new Set();

  const fixedOf = () =>
    itemsInRange(app.state, day, day)
      .filter((i) => !i.allDay && i.source !== 'study' && !(i.source === 'app' && i.ref?.planned))
      .map((i) => ({ title: i.title, start: i.start, end: i.end, color: i.color, fixed: true }));

  function view() {
    if (P.hasPlan(app.state, day)) return accepted();
    proposal = P.planDay(app.state, day, nowMin());
    return proposed();
  }

  function timeline(items) {
    return `<ol class="pl-line">${items
      .sort((a, b) => toMin(a.start) - toMin(b.start))
      .map((b) =>
        b.fixed
          ? `<li class="pl-fixed" style="--c:${b.color}"><span class="pl-time">${b.start}</span><span class="pl-main"><b>${esc(b.title)}</b><small>${b.start}–${b.end} · ya en tu agenda</small></span><span class="pl-lock">🔒</span></li>`
          : b.id
            ? `<li class="pl-acc ${b.done ? 'done' : ''}" style="--c:${typeOf(b.type, app.state).color}"><span class="pl-time">${b.start}</span><span class="pl-main"><b>${esc(b.title)}</b><small>${b.start}–${b.end} · ${dur(toMin(b.end) - toMin(b.start))}</small></span><button class="pl-check" data-done="${b.id}" ${b.done ? 'disabled' : ''} aria-label="Hecho">${b.done ? '✓' : ''}</button></li>`
            : `<li class="pl-new ${skipped.has(b.key) ? 'skip' : ''}" style="--c:${typeOf(b.type, app.state).color}"><span class="pl-time">${b.start}</span><span class="pl-main"><b>${esc(b.title)}</b><small>${b.start}–${b.end} · ${dur(b.minutes)}</small></span><button class="pl-x" data-skip="${esc(b.key)}" aria-label="${skipped.has(b.key) ? 'Volver a incluir' : 'Quitar'}">${skipped.has(b.key) ? '↺' : '✕'}</button></li>`,
      )
      .join('')}</ol>`;
  }

  function proposed() {
    const { blocks, left } = proposal;
    if (!blocks.length) {
      return `<div class="pl-empty"><span>🌤️</span><b>Hoy no hay nada pendiente que colocar.</b><p>Cuando tengas plan de estudio, prioridades o hábitos con duración (por ejemplo "Entrenar 45 min"), aquí te los coloco en tus huecos.</p></div>${hoursBtn()}`;
    }
    const total = blocks.filter((b) => !skipped.has(b.key)).reduce((a, b) => a + b.minutes, 0);
    return `
      <p class="pl-intro">Te propongo esto en tus huecos libres (<b>${dur(total)}</b>). Quita lo que no quieras con ✕.</p>
      ${timeline([...fixedOf(), ...blocks])}
      ${left.length ? `<p class="pl-left">No cabe hoy: ${left.map((t) => esc(t.title)).join(', ')}.</p>` : ''}
      <button class="btn primary big pl-go" data-accept>✓ Aceptar mi día</button>
      ${hoursBtn()}`;
  }

  function accepted() {
    const ev = app.state.events.filter((e) => e.planned && e.date === day && !e.deleted);
    const done = ev.filter((e) => e.done).length;
    return `
      <div class="pl-progress"><span class="pl-bar"><i style="width:${ev.length ? (done / ev.length) * 100 : 0}%"></i></span><b>${done}/${ev.length}</b></div>
      ${timeline([...fixedOf(), ...ev])}
      <div class="pl-actions"><button class="btn" data-replan>↻ Rehacer lo que queda</button><button class="btn" data-clear>Quitar el plan</button></div>
      ${hoursBtn()}`;
  }

  const hoursBtn = () => {
    const c = P.dayCfg(app.state);
    return `<button class="link pl-hours" data-hours>⚙︎ Mi horario: de ${c.start} a ${c.end} · comida ${c.lunch} · cena ${c.dinner}</button>`;
  };

  function paint(box) {
    box.querySelector('.pl').innerHTML = view();
  }

  const box = openSheet({ title: '🗓️ Tu día', footer: false, wide: true, body: '<div class="pl"></div>' });
  paint(box);
  box.querySelector('.pl').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.skip) {
      skipped.has(b.dataset.skip) ? skipped.delete(b.dataset.skip) : skipped.add(b.dataset.skip);
      box.querySelector('.pl').innerHTML = proposed();
      return;
    }
    if (b.dataset.accept !== undefined) {
      const blocks = proposal.blocks.filter((x) => !skipped.has(x.key));
      app.act((s) => void P.acceptPlan(s, day, blocks, uid), { label: `🗓️ Día planificado: ${blocks.length} bloques en tu agenda` });
      sfx.complete?.();
      confetti({ count: 60 });
      return paint(box);
    }
    if (b.dataset.done) {
      let res = null;
      app.act((s) => void (res = P.completeBlock(s, b.dataset.done, day)), { label: '✓ Hecho' });
      if (res?.completed) app.smallWin(b, `+${res.completed.xp} XP`, 'var(--accent)');
      const left = app.state.events.filter((x) => x.planned && x.date === day && !x.done && !x.deleted).length;
      if (!left) {
        confetti({ count: 160 });
        toast('🎉 <b>¡Has completado tu día!</b>', { kind: 'gold' });
      }
      return paint(box);
    }
    if (b.dataset.replan !== undefined) {
      // se quitan los bloques sin hacer y se vuelve a proponer desde ahora
      app.act((s) => void (s.events = s.events.filter((x) => !(x.planned && x.date === day && !x.done))), { silent: true, undoable: true, label: null });
      skipped.clear();
      return paint(box);
    }
    if (b.dataset.clear !== undefined) {
      app.act((s) => void (s.events = s.events.filter((x) => !(x.planned && x.date === day && !x.done))), { label: 'Plan quitado (lo hecho se queda).' });
      return paint(box);
    }
    if (b.dataset.hours !== undefined) return openHours(app, () => openPlanner(app));
  });
}

function openHours(app, back) {
  const c = P.dayCfg(app.state);
  openSheet({
    title: '⚙︎ Mi horario',
    body: `
      <div class="row2"><label class="field">Empiezo el día<input name="start" type="time" value="${c.start}" /></label><label class="field">Termino<input name="end" type="time" value="${c.end}" /></label></div>
      <div class="row2"><label class="field">Comida<input name="lunch" type="time" value="${c.lunch}" /></label><label class="field">Cena<input name="dinner" type="time" value="${c.dinner}" /></label></div>
      <p class="note">El plan nunca pone nada en tus comidas ni fuera de tu horario.</p>`,
    submitLabel: 'Guardar',
    onSubmit: (f) => {
      const v = (k) => f.get(k) || c[k];
      app.act((s) => void (s.settings.day = { ...P.dayCfg(s), start: v('start'), end: v('end'), lunch: v('lunch'), dinner: v('dinner') }), { label: 'Horario guardado.', undoable: false });
      setTimeout(back, 260);
    },
  });
}

export { closeSheet };
