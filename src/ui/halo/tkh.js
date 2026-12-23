// «Tareas» de Halo: apuntas, y al tocar una tarea te enseño los huecos libres de tu agenda donde encaja.
// Nada se coloca solo. Las cuentas y los datos son los de siempre (state/organizer.js) y la ficha
// de editar también (planner.js). Clases con «tz-» para no chocar.
import { ic as dib } from '../icons.js';
import * as O from '../../state/organizer.js';
import { uid } from '../../state/store.js';
import { peakWindow } from '../../state/sleepplus.js';
import { addDays, shortDate } from '../../state/dates.js';
import { esc, toast } from '../dom.js';
import { sfx } from '../fx.js';
import { buzz, RM } from '../motion.js';
import { openTaskEditor, openPlanner } from '../planner.js';

const MINS = [15, 30, 60, 90, 120];
const GROUPS = [['hoy', 'Para hoy'], ['semana', 'Esta semana'], ['luego', 'Cuando puedas']];
const IDEAS = [['Poner una lavadora', 15], ['Hacer la compra', 60], ['Pedir cita en el médico', 15], ['Llamar a un amigo', 30]];
const dur = (m) => (m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}` : `${m} min`);
const cap = (x) => x.charAt(0).toUpperCase() + x.slice(1);
const nowMin = () => new Date().getHours() * 60 + new Date().getMinutes();
const ic = (d, w = 1.8) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const CHK = ic('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 2.6);

export function mountTareasH(app) {
  const view = document.getElementById('view-tareas');
  const root = document.createElement('div');
  root.id = 'tkh';
  view.innerHTML = '';
  view.appendChild(root);
  root.innerHTML = `
    <div class="ax-top"><b>Tareas</b></div>
    <h2 class="tz-h" data-h></h2><p class="tz-lead" data-lead></p>
    <form class="tz-add" data-add><input name="title" maxlength="80" placeholder="¿Qué tienes que hacer?" aria-label="Tarea nueva" autocomplete="off" enterkeyhint="done"><button class="hh" aria-label="Añadir tarea">${ic('<path d="M12 6v12M6 12h12"/>', 2)}</button></form>
    <div class="tz-min" data-min hidden><small>¿Cuánto te llevará?</small><div>${MINS.map((m) => `<button type="button" data-m="${m}">${dur(m)}</button>`).join('')}</div></div>
    <div class="tz-idea" data-ideas hidden><small>Para empezar, toca una:</small><div>${IDEAS.map(([t], i) => `<button data-idea="${i}">${t}</button>`).join('')}</div></div>
    <div data-list></div>
    <button class="tz-org" data-org hidden>Organizar mi día</button>`;
  const q = (s) => root.querySelector(s);
  // los toques se quedan aquí: la pestaña de siempre también escucha en #view-tareas
  for (const ev of ['click', 'submit', 'change', 'input']) root.addEventListener(ev, (e) => e.stopPropagation());

  let mins = 30;
  let open = null; // tarea desplegada
  let doneOpen = false;
  const leaving = new Map(); // recién hechas: se quedan un momento donde estaban
  let tidy = 0;
  const back = () => setTimeout(() => app.setTab('tareas'), 0);
  const task = (id) => (app.state.tasks || []).find((t) => t.id === id);
  const slotsOf = (t) => O.slotsForTask(app.state, t, { from: app.day, days: 7, nowMin: nowMin(), max: 5, peak: (d) => peakWindow(app.state, d) });
  const blockOf = (t) => O.scheduledBlock(app.state, t.id, app.day, nowMin());

  function groupOf(t, b) {
    const d = [b?.date, t.deadline].filter(Boolean).sort()[0];
    if (!d) return 'luego';
    return d <= app.day ? 'hoy' : d <= addDays(app.day, 6) ? 'semana' : 'luego';
  }

  function more(t, b) {
    const slots = slotsOf(t);
    const miss = b ? null : O.missedBlock(app.state, t.id, app.day);
    const intro = miss ? `Se te quedó sin hacer ${O.dayName(miss.date, app.day)}. ` : '';
    const part = t.split && slots[0] && O.remainingOf(t) > slots[0].minutes ? ` Son bloques de ${dur(slots[0].minutes)}; luego buscamos sitio para el resto.` : '';
    const say = slots.length
      ? `${intro}${b ? '¿La cambio de hora?' : slots.length === 1 ? 'Encaja en este hueco. ¿Te va bien?' : 'Encaja en estos huecos. ¿Cuál te va mejor?'}${part}`
      : `${intro}No hay un hueco libre de ${dur(O.remainingOf(t))} ${t.deadline ? `antes del ${shortDate(t.deadline)}` : 'en los próximos 7 días'}. Puedes partirla en bloques o cambiarle la fecha en «Editar».`;
    return `<div class="tz-more"><p>${say}</p>
      ${slots.length ? `<div class="tz-sl">${slots.map((s) => `<button class="hh" data-put="${s.date}|${s.start}|${s.end}|${s.minutes}"><small>${cap(O.dayName(s.date, app.day).replace(/^el /, ''))}</small><b>${s.start}</b><small>${s.peak ? `${dib('bolt')} ` : ''}a ${s.end}</small></button>`).join('')}</div>${slots.some((s) => s.peak) ? `<p class="tz-pk">${dib('bolt')} Tu hora de más energía</p>` : ''}` : ''}
      <div class="tz-ft"><button data-edit>Editar</button>${b ? '<button data-off>Quitar de la agenda</button>' : ''}</div></div>`;
  }

  function row(t, b) {
    const op = open === t.id && !t.done;
    const late = !t.done && t.deadline && t.deadline < app.day;
    const sub = [dur(t.minutes), t.done ? (t.doneDate ? `hecha ${t.doneDate === app.day ? 'hoy' : `el ${shortDate(t.doneDate)}`}` : '') : t.deadline ? (late ? `<em>era para el ${shortDate(t.deadline)}</em>` : t.deadline === app.day ? 'es para hoy' : `antes del ${shortDate(t.deadline)}`) : ''].filter(Boolean).join(' · ');
    const at = b ? `${b.date === app.day ? '' : `${cap(O.dayName(b.date, app.day).replace(/^el /, '')).slice(0, b.date === addDays(app.day, 1) ? 6 : 3)} `}${b.start}` : '';
    return `<div class="tz-tk p-${t.priority}${t.done ? ' d' : ''}${op ? ' op' : ''}" data-id="${t.id}"><div class="tz-r"><button class="cbx" data-chk aria-label="${t.done ? 'Desmarcar' : 'Marcar como hecha'}: ${esc(t.title)}">${CHK}</button>
      <button class="tz-t" data-op${t.done ? '' : ` aria-expanded="${op}"`}><span><b>${esc(t.title)}</b><small>${sub}</small></span>${t.priority === 'alta' && !t.done ? '<i class="st" role="img" aria-label="Importante">★</i>' : ''}${t.done ? '' : at ? `<i class="at">${at}</i>` : '<i class="go" aria-hidden="true">›</i>'}</button></div>${op ? more(t, b) : ''}</div>`;
  }

  function render() {
    const all = app.state.tasks || [];
    const pend = all.filter((t) => !t.done);
    const L = all.filter((t) => !t.done || leaving.has(t.id)).map((t) => {
      const b = t.done ? null : blockOf(t);
      return { t, b, g: leaving.get(t.id) || groupOf(t, b) };
    });
    const PR = { alta: 0, media: 1, baja: 2 };
    const key = (x) => (x.b ? x.b.date + x.b.start : `${x.t.deadline || '9999-99-99'}99`);
    L.sort((x, y) => (x.g === 'luego' ? 0 : key(x).localeCompare(key(y))) || PR[x.t.priority] - PR[y.t.priority]);
    const hoy = L.filter((x) => x.g === 'hoy' && !x.t.done);
    q('[data-h]').textContent = pend.length ? `${pend.length} ${pend.length === 1 ? 'cosa' : 'cosas'} por hacer` : all.length ? 'Todo hecho' : 'Sin tareas';
    const next = hoy.find((x) => x.b);
    const loose = L.filter((x) => !x.t.done && !x.b).length;
    q('[data-lead]').textContent = !pend.length
      ? all.length ? 'No te queda nada pendiente. Disfruta.' : 'Apunta algo y te busco un hueco en tu agenda.'
      : `${hoy.length ? `${hoy.length} para hoy` : 'Nada para hoy'}${next ? `, la primera a las ${next.b.start}` : ''}.${loose ? ` ${loose === 1 ? 'Una no tiene hora' : `${loose} no tienen hora`}: toca para buscarle hueco.` : ''}`.replace('tienen hora: toca para buscarle', 'tienen hora: toca para buscarles');
    const done = all.filter((t) => t.done && !leaving.has(t.id) && t.doneDate && t.doneDate >= addDays(app.day, -7)).sort((a, b) => b.doneDate.localeCompare(a.doneDate));
    q('[data-list]').innerHTML =
      GROUPS.map(([g, n]) => {
        const l = L.filter((x) => x.g === g);
        return l.length ? `<div class="tz-sec">${n}<span>${l.filter((x) => !x.t.done).length || ''}</span></div>${l.map((x) => row(x.t, x.b)).join('')}` : '';
      }).join('') + (done.length ? `<button class="tz-sec" data-done aria-expanded="${doneOpen}">Hechas esta semana<span>${done.length} ${doneOpen ? '⌄' : '›'}</span></button>${doneOpen ? done.map((t) => row(t, null)).join('') : ''}` : '');
    q('[data-org]').hidden = pend.length < 2;
    q('[data-ideas]').hidden = !!all.length;
  }

  function paintMin() {
    q('[data-min]').querySelectorAll('[data-m]').forEach((b) => b.classList.toggle('on', +b.dataset.m === mins));
  }
  const input = q('[name=title]');
  input.addEventListener('focus', () => ((q('[data-min]').hidden = false), paintMin()));
  input.addEventListener('blur', () => setTimeout(() => !input.value.trim() && document.activeElement !== input && (q('[data-min]').hidden = true), 250));
  q('[data-min]').addEventListener('pointerdown', (e) => e.preventDefault()); // no se cierra el teclado

  q('[data-add]').addEventListener('submit', (e) => {
    e.preventDefault();
    const title = input.value.trim();
    if (!title) return void input.focus();
    const t = O.newTask(uid, { title, minutes: mins, created: app.day });
    open = t.id; // sale ya desplegada, con sus huecos
    input.value = '';
    input.blur();
    q('[data-min]').hidden = true;
    app.act((s) => void (s.tasks = [...(s.tasks || []), t]), { silent: true }); // sin aviso: ya la ves abierta, y el aviso taparía los huecos
    buzz([6, 30, 10]);
    reveal(t.id);
  });

  /** Si lo desplegado queda bajo la barra, sube lo justo para que se vea entero. */
  function reveal(id) {
    const r = q(`[data-id="${id}"]`)?.getBoundingClientRect();
    if (!r) return;
    const bottom = view.getBoundingClientRect().bottom - 180;
    const by = r.top < 70 ? r.top - 70 : r.bottom > bottom ? Math.min(r.bottom - bottom, r.top - 70) : 0;
    if (by) view.scrollBy({ top: by, behavior: RM ? 'auto' : 'smooth' });
  }

  function check(id) {
    const t = task(id);
    if (!t) return;
    const was = t.done;
    if (!was) {
      leaving.set(id, groupOf(t, blockOf(t)));
      clearTimeout(tidy);
      tidy = setTimeout(() => {
        leaving.clear();
        render();
      }, 1200);
    } else leaving.delete(id);
    if (open === id) open = null;
    buzz(was ? 6 : [8, 40, 12]);
    app.act(
      (s) => {
        const x = s.tasks.find((y) => y.id === id);
        x.done = !x.done;
        x.doneDate = x.done ? app.day : null;
        // al terminarla, sus bloques futuros sin hacer se quitan de la agenda (igual que siempre)
        if (x.done) s.events = s.events.filter((ev) => !(ev.taskId === id && ev.planned && !ev.done && ev.date >= app.day));
      },
      { label: was ? 'Tarea pendiente otra vez.' : `«${esc(t.title)}» hecha` },
    );
    if (!was) sfx.complete();
  }

  root.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || b.type === 'submit' && b.closest('form')) return;
    const d = b.dataset;
    const id = b.closest('[data-id]')?.dataset.id;
    if (d.chk !== undefined) return check(id);
    buzz(5);
    if (d.idea !== undefined) return (input.value = IDEAS[d.idea][0]), (mins = IDEAS[d.idea][1]), q('[data-add]').requestSubmit();
    if (d.org !== undefined) return openPlanner(app, { mode: 'dia' });
    if (d.m) return (mins = +d.m), paintMin();
    if (d.done !== undefined) return (doneOpen = !doneOpen), render();
    if (d.edit !== undefined) return openTaskEditor(app, id, back);
    if (d.op !== undefined) {
      if (task(id)?.done) return openTaskEditor(app, id, back);
      open = open === id ? null : id;
      render();
      return void (open && reveal(id));
    }
    if (d.off !== undefined) {
      const old = blockOf(task(id));
      if (old) app.act((s) => void (s.events = s.events.filter((x) => x.id !== old.id)), { label: 'Quitada de la agenda.' });
      return;
    }
    if (d.put) {
      const t = task(id);
      const [date, start, end, m] = d.put.split('|');
      // la hora pudo pasar, o cambiar la agenda, mientras mirabas
      if (!slotsOf(t).some((s) => s.date === date && s.start === start && s.end === end)) return toast('Ese hueco ya no está libre. Mira los nuevos.'), render();
      const old = blockOf(t);
      open = null;
      app.act(
        (s) => {
          if (old) s.events = s.events.filter((x) => x.id !== old.id);
          O.scheduleTask(s, id, { date, start, end, minutes: +m }, uid);
        },
        { label: `En tu agenda: ${O.dayName(date, app.day)} a las ${start}` },
      );
      sfx.complete();
    }
  });

  return {
    render,
    show() {
      render();
    },
  };
}
