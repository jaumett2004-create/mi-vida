// Pestaña AGENDA: vista de día, semana y mes; crear, mover y editar eventos con el dedo;
// recordatorios (.ics) y sincronización con Google Calendar.
import { EVENT_TYPES, typeOf, typesOf, TYPE_COLORS, itemsInRange, layoutDay, toMin, fromMin, durationMin, eventXp, GOOGLE_COLOR } from '../../state/agenda.js';
import { statOf, STATS } from '../../state/stats.js';
import * as G from '../../state/game.js';
import { uid } from '../../state/store.js';
import { today, addDays, weekStart, parseDay, dayKey, shortDate } from '../../state/dates.js';
import { buildIcs, WEEKDAYS, REMINDER_PRESETS } from '../../state/reminders.js';
import * as Google from '../../google.js';
import { $, esc, fmt, toast, openSheet, closeSheet, shareFile } from '../dom.js';
import { bindRadios } from './hoy.js';
import * as T from '../../state/training.js';
import { progressTask } from '../../state/organizer.js';

const HOUR = 52; // px por hora
const START_H = 6; // la rejilla empieza a las 6:00
const DAYS_LONG = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const DAYS_SHORT = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];
const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const GUIDE_URL = 'https://github.com/jaumett2004-create/mi-vida/blob/main/docs/google-calendar.md';

export function createAgenda(app) {
  let mode = innerWidth < 600 ? 'dia' : 'semana';
  let cursor = today();
  let scrolled = false;
  const root = $('view-agenda');

  const range = () => {
    if (mode === 'dia') return [cursor, cursor];
    if (mode === 'semana') {
      const ws = weekStart(cursor);
      return [ws, addDays(ws, 6)];
    }
    const first = `${cursor.slice(0, 8)}01`;
    const gs = weekStart(first);
    return [gs, addDays(gs, 41)];
  };

  function title() {
    const t = rawTitle();
    return t[0].toUpperCase() + t.slice(1);
  }

  function rawTitle() {
    const d = parseDay(cursor);
    if (mode === 'dia') return `${DAYS_LONG[d.getDay()]} ${d.getDate()} de ${MONTHS[d.getMonth()]}`;
    if (mode === 'mes') return `${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
    const [a, b] = range();
    return `${shortDate(a)} – ${shortDate(b)}`;
  }

  // ---------- Pintar ----------
  function render() {
    const st = app.state;
    const prevSc = root.querySelector('.ag-scroll');
    const keep = prevSc && root.dataset.view === `${mode}|${cursor}` ? prevSc.scrollTop : null;
    root.dataset.view = `${mode}|${cursor}`;
    const sync = st.google.lastSync ? new Date(st.google.lastSync) : null;
    root.innerHTML = `
      <div class="page agenda">
        <div class="ag-head">
          <h2 class="ag-title">${title()}</h2>
          <div class="ag-tools">
            <div class="ag-nav"><button class="icon-btn" data-nav="-1" aria-label="Anterior">‹</button><button class="btn small" data-today>Hoy</button><button class="icon-btn" data-nav="1" aria-label="Siguiente">›</button></div>
            <div class="seg small">${[['dia', 'Día'], ['semana', 'Semana'], ['mes', 'Mes']].map(([k, n]) => `<button data-mode="${k}" class="${k === mode ? 'on' : ''}">${n}</button>`).join('')}</div>
            <button class="icon-btn" data-organize aria-label="Organizar" title="Organizar mi día o mi semana">🗓️</button>
            <button class="icon-btn" data-reminders aria-label="Recordatorios" title="Recordatorios">⏰</button>
            <button class="icon-btn g${st.google.clientId ? ' on' : ''}" data-google aria-label="Google Calendar" title="Google Calendar${sync ? ` · sincronizado ${sync.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}` : ''}">G</button>
            <button class="icon-btn accent" data-new aria-label="Nuevo evento">＋</button>
          </div>
        </div>
        <div class="ag-legend">${typesOf(st).map((t) => (EVENT_TYPES.includes(t) ? `<span><i style="background:${t.color}"></i>${esc(t.name)}</span>` : `<button class="ag-type" data-type-edit="${t.key}"><i style="background:${t.color}"></i>${esc(t.name)} ✎</button>`)).join('')}${st.google.events.length ? `<span><i style="background:${GOOGLE_COLOR}"></i>Google</span>` : ''}<span><i style="background:#9887ef"></i>Examen</span></div>
        <div class="ag-body" data-body>${mode === 'mes' ? monthHtml() : gridHtml()}</div>
      </div>`;
    if (mode !== 'mes') {
      const sc = root.querySelector('.ag-scroll');
      const target = cursor === today() ? toMin(new Date().toTimeString().slice(0, 5)) - 90 : 8 * 60;
      sc.scrollTop = keep ?? Math.max(0, ((target - START_H * 60) / 60) * HOUR);
      scrolled = true;
    }
  }

  function gridHtml() {
    const [from, to] = range();
    const days = [];
    for (let d = from; d <= to; d = addDays(d, 1)) days.push(d);
    const items = itemsInRange(app.state, from, to);
    const now = new Date();
    const nowMin = now.getHours() * 60 + now.getMinutes();
    const hours = Array.from({ length: 24 - START_H }, (_, i) => START_H + i);
    const doneOn = (d) => app.state.completions.filter((c) => c.date === d).length;
    return `
      <div class="ag-grid" style="--n:${days.length}">
        <div class="ag-days"><span></span>${days
          .map((d) => {
            const p = parseDay(d);
            const n = doneOn(d);
            return `<button class="ag-day${d === app.day ? ' today' : ''}" data-goto="${d}"><small>${DAYS_SHORT[p.getDay()]}</small><b>${p.getDate()}</b>${n ? `<em title="Desafíos completados">✓${n}</em>` : ''}</button>`;
          })
          .join('')}</div>
        <div class="ag-allday"><span>todo<br/>el día</span>${days
          .map((d) => `<div class="ag-ad">${items.filter((i) => i.date === d && i.allDay).map((i) => evChip(i)).join('')}</div>`)
          .join('')}</div>
        <div class="ag-scroll">
          <div class="ag-cols" style="height:${hours.length * HOUR}px">
            <div class="ag-hours">${hours.map((h) => `<span style="top:${(h - START_H) * HOUR}px">${String(h).padStart(2, '0')}:00</span>`).join('')}</div>
            ${days
              .map((d) => {
                const laid = layoutDay(items.filter((i) => i.date === d && !i.allDay));
                return `<div class="ag-col" data-day="${d}">${hours.map((h) => `<i style="top:${(h - START_H) * HOUR}px"></i>`).join('')}
                  ${d === app.day && nowMin >= START_H * 60 ? `<div class="now" style="top:${((nowMin - START_H * 60) / 60) * HOUR}px"></div>` : ''}
                  ${laid.map((ev) => evBlock(ev)).join('')}</div>`;
              })
              .join('')}
          </div>
        </div>
      </div>`;
  }

  function evBlock(ev) {
    const top = ((Math.max(ev.s, START_H * 60) - START_H * 60) / 60) * HOUR;
    const h = Math.max(22, ((ev.e - Math.max(ev.s, START_H * 60)) / 60) * HOUR - 2);
    const w = 100 / ev.ncols;
    const drag = ev.source === 'app' ? ' draggable' : '';
    return `<div class="ev ${ev.source}${ev.done ? ' done' : ''}${drag}" data-key="${esc(ev.key)}" style="top:${top}px;height:${h}px;left:calc(${w * ev.col}% + 2px);width:calc(${w}% - 4px);--c:${ev.color}">
      <b>${ev.done ? '✓ ' : ''}${esc(ev.title)}</b>${h > 34 ? `<small>${ev.start}–${ev.end}</small>` : ''}</div>`;
  }

  function evChip(i) {
    return `<div class="ev chip ${i.source}${i.done ? ' done' : ''}" data-key="${esc(i.key)}" style="--c:${i.color}">${i.done ? '✓ ' : ''}${esc(i.title)}</div>`;
  }

  function monthHtml() {
    const [from, to] = range();
    const items = itemsInRange(app.state, from, to);
    const month = cursor.slice(0, 7);
    let cells = '';
    for (let d = from; d <= to; d = addDays(d, 1)) {
      const list = items.filter((i) => i.date === d);
      cells += `<button class="mcell${d.slice(0, 7) !== month ? ' other' : ''}${d === app.day ? ' today' : ''}" data-goto="${d}">
        <b>${parseDay(d).getDate()}</b>
        ${list.slice(0, 3).map((i) => `<span class="mpill" style="--c:${i.color}">${esc(i.title)}</span>`).join('')}
        ${list.length > 3 ? `<small>+${list.length - 3} más</small>` : ''}</button>`;
    }
    return `<div class="month"><div class="mhead">${['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((d) => `<span>${d}</span>`).join('')}</div><div class="mgrid">${cells}</div></div>`;
  }

  // ---------- Editor de eventos ----------
  function openEvent(ev, preset = {}) {
    const isNew = !ev;
    const v = ev ?? { title: '', type: 'estudio', date: cursor, start: '10:00', end: '11:00', allDay: false, done: false, challengeId: '', ...preset };
    const chs = app.state.challenges;
    openSheet({
      title: isNew ? 'Nuevo evento' : 'Editar evento',
      body: `
        <label class="field">Título<input name="title" required maxlength="80" value="${esc(v.title)}" placeholder="Ej.: Estudiar Meteorología" /></label>
        <div class="field">Ámbito<div class="chips type-chips" data-radio="type">${typesOf(app.state).map((t) => `<button type="button" data-v="${t.key}" style="--c:${t.color}" class="${t.key === v.type ? 'on' : ''}">${esc(t.name)}</button>`).join('')}<button type="button" class="ty-new" data-type-new>＋ Nuevo</button>${(app.state.eventTypes || []).length ? '<button type="button" class="ty-new" data-type-manage aria-label="Gestionar ámbitos">⚙︎</button>' : ''}</div><input type="hidden" name="type" value="${v.type}" />
          <div class="ty-form" hidden>
            <input class="ty-name" maxlength="24" placeholder="Nombre: Trabajo, Carrera, Inglés, Voluntariado…" />
            <div class="ty-sugg">${['Trabajo', 'Carrera', 'Inglés', 'Familia', 'Voluntariado', 'Médico'].map((n) => `<button type="button" data-sugg="${n}">${n}</button>`).join('')}</div>
            <div class="ty-colors">${TYPE_COLORS.map((c, i) => `<button type="button" data-color="${c}" class="${i === 7 ? 'on' : ''}" style="background:${c}" aria-label="Color"></button>`).join('')}</div>
            <div class="ty-stat"><small>Cuando lo marques hecho, sube:</small>${STATS.map((s) => `<button type="button" data-tstat="${s.key}" class="${s.key === 'disciplina' ? 'on' : ''}">${s.icon} ${s.name}</button>`).join('')}</div>
            <button type="button" class="btn small primary" data-type-add>Añadir ámbito</button>
          </div></div>
        <div class="row3"><label class="field">Fecha<input name="date" type="date" value="${v.date}" /></label>
          <label class="field">Empieza<input name="start" type="time" value="${v.start ?? '10:00'}" ${v.allDay ? 'disabled' : ''} /></label>
          <label class="field">Termina<input name="end" type="time" value="${v.end ?? '11:00'}" ${v.allDay ? 'disabled' : ''} /></label></div>
        <label class="check"><input type="checkbox" name="allDay" ${v.allDay ? 'checked' : ''} /> Todo el día</label>
        <div class="field">¿Se puede mover?<div class="chips" data-radio="movable">${[['0', '🔒 Indispensable'], ['1', '↔️ Se puede mover']].map(([k, n]) => `<button type="button" data-v="${k}" class="${(v.movable ? '1' : '0') === k ? 'on' : ''}">${n}</button>`).join('')}</div><input type="hidden" name="movable" value="${v.movable ? '1' : '0'}" /><small class="muted">Si se puede mover, el organizador lo recoloca en otro hueco del mismo día cuando haga falta.</small></div>
        <div class="field">¿Mejora alguna stat?<div class="chips" data-radio="noXp">${[['0', '⭐ Sí, suma'], ['1', '— No, solo apuntarlo']].map(([k, n]) => `<button type="button" data-v="${k}" class="${(v.noXp ? '1' : '0') === k ? 'on' : ''}">${n}</button>`).join('')}</div><input type="hidden" name="noXp" value="${v.noXp ? '1' : '0'}" /><small class="muted">Ej.: dar de comer al perro o una gestión: lo apuntas, pero no sube nada.</small></div>
        <label class="field">Vincular a un desafío (opcional)<select name="challengeId"><option value="">— Ninguno —</option>${chs.map((c) => `<option value="${c.id}" ${c.id === v.challengeId ? 'selected' : ''}>${statOf(c.stat).icon} ${esc(c.title)}</option>`).join('')}</select></label>
        <label class="check big"><input type="checkbox" name="done" ${v.done ? 'checked' : ''} /> <span>✓ Hecho <small>(si suma, sube tus stats; si está vinculado, completa el desafío)</small></span></label>`,
      onMount: (box) => {
        bindRadios(box);
        bindTypeForm(box);
        const ad = box.querySelector('[name=allDay]');
        ad.addEventListener('change', () => box.querySelectorAll('[name=start],[name=end]').forEach((i) => (i.disabled = ad.checked)));
        box.querySelector('[name=start]').addEventListener('change', (e) => {
          const end = box.querySelector('[name=end]');
          if (toMin(end.value) <= toMin(e.target.value)) end.value = fromMin(toMin(e.target.value) + 60);
        });
      },
      onSubmit: (f) => {
        const data = {
          title: f.get('title').trim(),
          type: f.get('type'),
          date: f.get('date') || cursor,
          allDay: !!f.get('allDay'),
          start: f.get('start') || v.start || '10:00',
          end: f.get('end') || v.end || '11:00',
          challengeId: f.get('challengeId') || null,
          movable: f.get('movable') === '1',
          noXp: f.get('noXp') === '1',
        };
        if (!data.title) return false;
        if (!data.allDay && toMin(data.end) <= toMin(data.start)) data.end = fromMin(toMin(data.start) + 30);
        const done = !!f.get('done');
        saveEvent(ev, data, done);
      },
      onDelete: isNew
        ? null
        : () =>
            app.act(
              (st) => {
                const e = st.events.find((x) => x.id === ev.id);
                if (e.googleId) Object.assign(e, { deleted: true });
                else st.events = st.events.filter((x) => x.id !== ev.id);
              },
              { label: 'Evento borrado.' },
            ),
    });
  }

  /** Crear un ámbito nuevo sin salir de la hoja del evento. */
  function bindTypeForm(box) {
    const form = box.querySelector('.ty-form');
    if (!form) return;
    let color = TYPE_COLORS[7];
    let stat = 'disciplina';
    box.querySelector('[data-type-manage]')?.addEventListener('click', () => {
      closeSheet();
      setTimeout(openTypeManager, 240);
    });
    box.querySelector('[data-type-new]').addEventListener('click', () => {
      form.hidden = !form.hidden;
      if (!form.hidden) setTimeout(() => form.querySelector('.ty-name').focus(), 50);
    });
    form.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.sugg) form.querySelector('.ty-name').value = b.dataset.sugg;
      else if (b.dataset.color) {
        color = b.dataset.color;
        form.querySelectorAll('[data-color]').forEach((x) => x.classList.toggle('on', x === b));
      } else if (b.dataset.tstat) {
        stat = b.dataset.tstat;
        form.querySelectorAll('[data-tstat]').forEach((x) => x.classList.toggle('on', x === b));
      } else if (b.dataset.typeAdd !== undefined) {
        const name = form.querySelector('.ty-name').value.trim();
        if (!name) return toast('Ponle un nombre al ámbito');
        if (typesOf(app.state).some((t) => t.name.toLowerCase() === name.toLowerCase())) return toast('Ya tienes un ámbito con ese nombre');
        const t = { key: uid('ty'), name: name.slice(0, 24), color, stat };
        app.act((st) => void (st.eventTypes = [...(st.eventTypes || []), t]), { silent: true, label: `🏷️ Ámbito «${esc(t.name)}» creado` });
        // lo añadimos a la hoja y lo dejamos elegido
        const chipsBox = box.querySelector('[data-radio=type]');
        chipsBox.querySelectorAll('[data-v]').forEach((x) => x.classList.remove('on'));
        box.querySelector('[data-type-new]').insertAdjacentHTML('beforebegin', `<button type="button" data-v="${t.key}" style="--c:${t.color}" class="on">${esc(t.name)}</button>`);
        box.querySelector('[name=type]').value = t.key;
        form.hidden = true;
        form.querySelector('.ty-name').value = '';
      }
    });
  }

  function openTypeManager() {
    const list = app.state.eventTypes || [];
    const box = openSheet({
      title: '🏷️ Tus ámbitos',
      footer: false,
      body: `<div class="list ty-list">${list.map((t) => `<button class="row" data-type-edit="${t.key}"><span class="row-dot" style="--c:${t.color};background:${t.color}"></span><span class="row-main"><b>${esc(t.name)}</b><small>Sube ${statOf(t.stat).icon} ${statOf(t.stat).name}</small></span><span class="tag">✎</span></button>`).join('')}</div>
        <p class="note">Para crear uno nuevo, hazlo desde «Nuevo evento» → Ámbito → ＋ Nuevo.</p>`,
    });
    box.querySelector('.ty-list').addEventListener('click', (e) => {
      const b = e.target.closest('[data-type-edit]');
      if (!b) return;
      closeSheet();
      setTimeout(() => openTypeEditor(b.dataset.typeEdit), 240);
    });
  }

  function openTypeEditor(key) {
    const t = (app.state.eventTypes || []).find((x) => x.key === key);
    if (!t) return;
    openSheet({
      title: `🏷️ ${esc(t.name)}`,
      body: `
        <label class="field">Nombre<input name="name" maxlength="24" required value="${esc(t.name)}" /></label>
        <div class="field">Color<div class="ty-colors" data-radio="color">${TYPE_COLORS.map((c) => `<button type="button" data-v="${c}" class="${c === t.color ? 'on' : ''}" style="background:${c}" aria-label="Color"></button>`).join('')}</div><input type="hidden" name="color" value="${t.color}" /></div>
        <div class="field">Cuando lo marques hecho, sube<div class="chips" data-radio="stat">${STATS.map((s) => `<button type="button" data-v="${s.key}" class="${s.key === t.stat ? 'on' : ''}">${s.icon} ${s.name}</button>`).join('')}</div><input type="hidden" name="stat" value="${t.stat}" /></div>`,
      onMount: bindRadios,
      onSubmit: (f) => {
        const name = String(f.get('name') || '').trim();
        if (!name) return false;
        app.act((st) => void Object.assign(st.eventTypes.find((x) => x.key === key), { name, color: f.get('color'), stat: f.get('stat') }), { label: 'Ámbito guardado.' });
      },
      onDelete: () => {
        if (!confirm(`¿Borrar el ámbito «${t.name}»? Sus eventos pasarán a «Personal».`)) return false;
        app.act(
          (st) => {
            st.eventTypes = st.eventTypes.filter((x) => x.key !== key);
            for (const e of st.events) if (e.type === key) e.type = 'personal';
          },
          { label: 'Ámbito borrado.' },
        );
      },
    });
  }

  function saveEvent(ev, data, done) {
    let gained = 0;
    let completed = null;
    app.act((st) => {
      let e = ev && st.events.find((x) => x.id === ev.id);
      if (!e) {
        e = { id: uid('ev'), ...data, done: false };
        st.events.push(e);
      } else Object.assign(e, data);
      e.dirty = true;
      const wasDone = e.done;
      e.done = done;
      if (done && !wasDone) {
        e.doneDate = app.day;
        if (e.taskId) progressTask(st, e.taskId, toMin(e.end) - toMin(e.start), app.day);
        if (e.challengeId) {
          const ch = st.challenges.find((c) => c.id === e.challengeId);
          if (ch && !G.isDone(st, ch, app.day)) {
            const r = G.toggleChallenge(st, ch.id, app.day);
            if (r.done) completed = ch;
          }
        } else if (!e.noXp) gained = eventXp(e);
      }
    }, { label: ev ? 'Evento guardado.' : '📅 Evento creado.' });
    if (gained || completed) app.smallWin(root.querySelector('.ag-title'), `+${completed ? completed.xp : gained} XP`, typeOf(data.type, app.state).color);
    autoSync();
  }

  function openItem(key) {
    const [from, to] = range();
    const it = itemsInRange(app.state, addDays(from, -1), addDays(to, 1)).find((i) => i.key === key);
    if (!it) return;
    if (it.source === 'app') return openEvent(it.ref);
    if (it.source === 'exam') return app.setTab('atpl');
    if (it.source === 'study') return app.views.atpl.studyNow(it.ref.subject.id);
    if (it.source === 'google') {
      return openSheet({
        title: esc(it.title),
        footer: false,
        body: `<p>${shortDate(it.date)} · ${it.allDay ? 'todo el día' : `${it.start}–${it.end}`}</p><p class="note">Evento de tu Google Calendar (solo lectura). Para cambiarlo, hazlo en Google y vuelve a sincronizar.</p>${it.ref.link ? `<a class="btn" href="${esc(it.ref.link)}" target="_blank" rel="noopener">Abrir en Google Calendar</a>` : ''}`,
      });
    }
    // entreno planificado
    const sport = app.state.sports.find((s) => s.id === it.ref.sportId);
    const done = app.state.planDone[it.key];
    openSheet({
      title: `${esc(it.title)} · ${shortDate(it.date)}`,
      footer: false,
      body: `<p>${it.start}–${it.end} · plan semanal</p>
        <div class="stack">${
          done
            ? `<p class="m-done">✓ Ya está registrado.</p><button class="btn" data-see>Ver el entreno</button>`
            : `<button class="btn primary big" data-quick>✓ Hecho (${it.ref.minutes} min, intensidad media)</button><button class="btn" data-detail>Registrar con detalles…</button>`
        }<button class="link" data-edit-plan>Cambiar el plan semanal</button></div>`,
      onMount: (box) =>
        box.addEventListener('click', (e) => {
          const t = e.target.closest('button');
          if (!t) return;
          closeSheet();
          const preset = { date: it.date, minutes: it.ref.minutes, planKey: it.key };
          if (t.dataset.quick !== undefined) {
            const w = { id: uid('w'), sportId: sport.id, date: it.date, minutes: it.ref.minutes, intensity: 'media', notes: 'Del plan semanal', exercises: [] };
            w.kcal = T.kcalFor(sport, w, T.currentWeight(app.state, it.date) ?? T.DEFAULT_WEIGHT);
            const xp = T.workoutXp(sport, w).reduce((a, x) => a + x.xp, 0);
            app.act(
              (st) => {
                st.workouts.push(w);
                st.planDone[it.key] = w.id;
              },
              { label: `${sport.icon} ¡Entreno hecho! 🔥 ${fmt(w.kcal)} kcal · +${xp} XP` },
            );
            app.smallWin(root.querySelector('.ag-title'), `+${xp} XP`, sport.color);
          } else if (t.dataset.detail !== undefined) setTimeout(() => app.views.entreno.openWorkout(sport.id, null, preset), 240);
          else if (t.dataset.see !== undefined) setTimeout(() => app.views.entreno.openWorkout(null, done), 240);
          else if (t.dataset.editPlan !== undefined) app.setTab('entreno');
        }),
    });
  }

  // ---------- Arrastrar eventos con el dedo ----------
  let drag = null;
  root.addEventListener('pointerdown', (e) => {
    const evEl = e.target.closest('.ev.draggable');
    const col = e.target.closest('.ag-col');
    if (!evEl && !col) return;
    drag = { evEl, col, x: e.clientX, y: e.clientY, moved: false, id: e.pointerId };
    if (evEl) evEl.setPointerCapture(e.pointerId);
  });
  root.addEventListener('pointermove', (e) => {
    if (!drag || !drag.evEl) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 8) return;
    drag.moved = true;
    const colW = drag.evEl.parentElement.getBoundingClientRect().width;
    const dDays = mode === 'semana' ? Math.round(dx / colW) : 0;
    const dMin = Math.round(((dy / HOUR) * 60) / 15) * 15;
    drag.dDays = dDays;
    drag.dMin = dMin;
    drag.evEl.classList.add('dragging');
    drag.evEl.style.transform = `translate(${dDays * colW}px, ${(dMin / 60) * HOUR}px)`;
  });
  root.addEventListener('pointerup', (e) => {
    if (!drag) return;
    const d = drag;
    drag = null;
    if (d.evEl && d.moved) {
      const ev = app.state.events.find((x) => x.id === d.evEl.dataset.key);
      if (!ev || (!d.dDays && !d.dMin)) return render();
      const dur = durationMin(ev);
      const s = Math.max(0, Math.min(24 * 60 - dur, toMin(ev.start) + d.dMin));
      app.act(
        (st) => {
          const x = st.events.find((y) => y.id === ev.id);
          Object.assign(x, { date: addDays(x.date, d.dDays || 0), start: fromMin(s), end: fromMin(s + dur), dirty: true });
        },
        { label: `Movido a ${fromMin(s)}${d.dDays ? ` del ${shortDate(addDays(ev.date, d.dDays))}` : ''}.`, silent: true },
      );
      autoSync();
      return;
    }
    if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 8) return; // era un desplazamiento
    const key = e.target.closest('.ev')?.dataset.key;
    if (key) return openItem(key);
    if (d.col) {
      const r = d.col.getBoundingClientRect();
      const min = START_H * 60 + Math.floor((((e.clientY - r.top) / HOUR) * 60) / 30) * 30;
      openEvent(null, { date: d.col.dataset.day, start: fromMin(min), end: fromMin(min + 60) });
    }
  });
  root.addEventListener('pointercancel', () => {
    if (drag?.evEl) render();
    drag = null;
  });

  root.addEventListener('click', (e) => {
    const t = e.target.closest('button, .ev.chip');
    if (!t) return;
    if (t.matches('.ev.chip')) return openItem(t.dataset.key);
    if (t.dataset.typeEdit) return openTypeEditor(t.dataset.typeEdit);
    if (t.dataset.organize !== undefined) return import('../planner.js').then((m) => m.openPlanner(app, { mode: mode === 'dia' ? 'dia' : 'semana' }));
    if (t.dataset.nav) {
      const n = +t.dataset.nav;
      if (mode === 'dia') cursor = addDays(cursor, n);
      else if (mode === 'semana') cursor = addDays(cursor, 7 * n);
      else {
        const d = parseDay(cursor);
        d.setDate(1);
        d.setMonth(d.getMonth() + n);
        cursor = dayKey(d);
      }
      return render();
    }
    if (t.dataset.today !== undefined) {
      cursor = today();
      return render();
    }
    if (t.dataset.mode) {
      mode = t.dataset.mode;
      return render();
    }
    if (t.dataset.goto) {
      cursor = t.dataset.goto;
      mode = 'dia';
      return render();
    }
    if (t.dataset.new !== undefined) return openEvent(null);
    if (t.dataset.reminders !== undefined) return openReminders();
    if (t.dataset.google !== undefined) return openGoogle();
  });

  // ---------- Recordatorios ----------
  function openReminders() {
    const st = app.state;
    const list = () =>
      st.reminders
        .map(
          (r) => `<div class="row rem" data-rem="${r.id}"><span class="row-main"><b>${esc(r.title)}</b><small>${r.time} · ${r.days.map((d) => WEEKDAYS[d - 1].short).join(' ')}</small></span><button type="button" class="link" data-rem-del="${r.id}">Quitar</button></div>`,
        )
        .join('') || '<p class="empty small">Aún no tienes recordatorios. Añade uno de los sugeridos o crea el tuyo.</p>';
    openSheet({
      title: '⏰ Recordatorios',
      wide: true,
      footer: false,
      body: `
        <p class="note"><b>Cómo funcionan:</b> una web instalada en el iPad o el iPhone no puede programar avisos por sí sola cuando está cerrada. Por eso los recordatorios se mandan al <b>Calendario de tu iPad/iPhone</b> (o a Google Calendar), que sí te avisa siempre, gratis y sin servidores.</p>
        <div data-rem-list>${list()}</div>
        <h4>Añadir</h4>
        <div class="chips">${REMINDER_PRESETS.map((p, i) => `<button type="button" data-preset="${i}">＋ ${esc(p.title)} · ${p.time}</button>`).join('')}</div>
        <div class="rem-new">
          <input data-r-title maxlength="60" placeholder="Otro recordatorio…" />
          <input data-r-time type="time" value="20:00" />
          <div class="chips days" data-r-days>${WEEKDAYS.map((d) => `<button type="button" data-d="${d.n}" class="on">${d.short}</button>`).join('')}</div>
          <button type="button" class="btn small" data-r-add>Añadir</button>
        </div>
        <div class="stack">
          <button type="button" class="btn primary big" data-ics>📲 Añadir al Calendario del iPad/iPhone (.ics)</button>
          <small class="note">Se abrirá el menú Compartir: elige <b>Calendario</b> (o guarda el archivo y ábrelo). Incluye también tus eventos de la agenda de los próximos 60 días. Si cambias los recordatorios, vuelve a pulsarlo.</small>
          ${st.google.clientId ? '<button type="button" class="btn" data-gpush>Enviar los recordatorios a Google Calendar</button>' : ''}
        </div>`,
      onMount: (box) => {
        const refresh = () => (box.querySelector('[data-rem-list]').innerHTML = list());
        box.addEventListener('click', async (e) => {
          const t = e.target.closest('button');
          if (!t) return;
          if (t.dataset.preset) {
            const p = REMINDER_PRESETS[+t.dataset.preset];
            app.act((s) => void s.reminders.push({ id: uid('rm'), ...p, days: [...p.days] }), { undoable: false, silent: true });
            refresh();
          } else if (t.dataset.remDel) {
            app.act((s) => void (s.reminders = s.reminders.filter((r) => r.id !== t.dataset.remDel)), { undoable: false, silent: true });
            refresh();
          } else if (t.dataset.d) t.classList.toggle('on');
          else if (t.dataset.rAdd !== undefined) {
            const title = box.querySelector('[data-r-title]').value.trim();
            const days = [...box.querySelectorAll('[data-r-days] .on')].map((b) => +b.dataset.d);
            if (!title || !days.length) return toast('Escribe el texto y elige al menos un día.');
            app.act((s) => void s.reminders.push({ id: uid('rm'), title, time: box.querySelector('[data-r-time]').value || '20:00', days }), { undoable: false, silent: true });
            box.querySelector('[data-r-title]').value = '';
            refresh();
          } else if (t.dataset.ics !== undefined) {
            const events = app.state.events.filter((x) => !x.deleted && x.date >= app.day && x.date <= addDays(app.day, 60));
            const ics = buildIcs({ reminders: app.state.reminders, events }, app.day);
            const r = await shareFile('mi-vida-recordatorios.ics', ics, 'text/calendar');
            if (r !== 'cancelled') toast('📲 Archivo de calendario listo. Ábrelo con Calendario para añadir las alarmas.', { kind: 'ok' });
          } else if (t.dataset.gpush !== undefined) {
            try {
              await Google.connect(app.state.google.clientId);
              let n = 0;
              const s = JSON.parse(JSON.stringify(app.state));
              n = await Google.pushReminders(s);
              app.act((st2) => void (st2.reminders = s.reminders), { undoable: false, silent: true });
              toast(`✅ ${n} recordatorios enviados a Google Calendar.`, { kind: 'ok' });
            } catch (err) {
              toast(`Google: ${esc(err.message)}`, { kind: 'bad' });
            }
          }
        });
      },
    });
  }

  // ---------- Google Calendar ----------
  let syncing = false;
  async function doSync(interactive = true) {
    const st = app.state;
    if (!st.google.clientId || syncing) return;
    if (!interactive && !Google.isConnected()) return;
    syncing = true;
    try {
      await Google.connect(st.google.clientId);
      const copy = JSON.parse(JSON.stringify(st));
      const res = await Google.sync(copy, { from: addDays(app.day, -14), to: addDays(app.day, 90) });
      app.act((s) => {
        s.events = copy.events;
        s.google = copy.google;
      }, { undoable: false, silent: true });
      if (interactive) toast(`✅ Google Calendar sincronizado: ${res.read} eventos leídos${res.sent ? `, ${res.sent} enviados` : ''}${res.updated ? `, ${res.updated} actualizados` : ''}.`, { kind: 'ok' });
    } catch (err) {
      if (interactive) toast(`Google: ${esc(err.message)}`, { kind: 'bad', duration: 6000 });
    } finally {
      syncing = false;
    }
  }
  const autoSync = () => app.state.google.push && doSync(false);

  function openGoogle() {
    const g = app.state.google;
    openSheet({
      title: '📅 Google Calendar',
      wide: true,
      footer: false,
      body: g.clientId
        ? `
        <p>Estado: ${Google.isConnected() ? '🟢 conectado' : '⚪️ sin conectar (el permiso de Google dura 1 hora)'}${g.lastSync ? ` · última sincronización ${new Date(g.lastSync).toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' })}` : ''}</p>
        <div class="stack">
          <button type="button" class="btn primary big" data-sync>🔄 Conectar y sincronizar</button>
          <label class="check"><input type="checkbox" data-push ${g.push ? 'checked' : ''} /> Enviar a Google los eventos que crees en la app (y sus cambios)</label>
          <p class="note">Se leen tus eventos de Google de 2 semanas atrás a 3 meses vista y aparecen en gris en la agenda. Los eventos creados en la app se envían a tu calendario principal; si los mueves en Google, la app también se actualiza.</p>
          <button type="button" class="link" data-forget>Cambiar el ID de cliente / desconectar</button>
        </div>`
        : `
        <p>Para conectar tu Google Calendar necesitas un <b>ID de cliente</b> gratuito de Google. Se crea una sola vez, en unos 10 minutos, desde el propio iPad.</p>
        <ol class="steps">
          <li>Abre <b>console.cloud.google.com</b> y crea un proyecto llamado «Datum».</li>
          <li>Activa la <b>Google Calendar API</b>.</li>
          <li>Configura la pantalla de consentimiento (tipo <b>Externo</b>) y añade tu correo como <b>usuario de prueba</b>.</li>
          <li>Crea credenciales → <b>ID de cliente de OAuth</b> → tipo <b>Aplicación web</b>, con origen <code>https://jaumett2004-create.github.io</code>.</li>
          <li>Copia el ID (acaba en <code>.apps.googleusercontent.com</code>) y pégalo aquí.</li>
        </ol>
        <a class="link" href="${GUIDE_URL}" target="_blank" rel="noopener">📖 Guía paso a paso con todos los detalles</a>
        <label class="field">ID de cliente<input data-cid placeholder="1234567890-abc….apps.googleusercontent.com" autocapitalize="off" autocorrect="off" spellcheck="false" /></label>
        <button type="button" class="btn primary big" data-save-cid>Guardar y conectar</button>`,
      onMount: (box) =>
        box.addEventListener('click', async (e) => {
          const t = e.target.closest('button, input');
          if (!t) return;
          if (t.dataset.saveCid !== undefined) {
            const cid = box.querySelector('[data-cid]').value.trim();
            if (!/\.apps\.googleusercontent\.com$/.test(cid)) return toast('Ese ID no parece correcto: debe acabar en .apps.googleusercontent.com', { kind: 'bad' });
            app.act((s) => void (s.google.clientId = cid), { undoable: false, silent: true });
            closeSheet();
            await doSync(true);
          } else if (t.dataset.sync !== undefined) {
            closeSheet();
            await doSync(true);
          } else if (t.dataset.push !== undefined) app.act((s) => void (s.google.push = t.checked), { undoable: false, silent: true });
          else if (t.dataset.forget !== undefined) {
            if (!confirm('¿Desconectar Google Calendar? Tus eventos de la app se quedan.')) return;
            Google.disconnect();
            app.act((s) => {
              s.google = { ...s.google, clientId: '', events: [], lastSync: null };
            }, { undoable: false, silent: true });
            closeSheet();
          }
        }),
    });
  }

  return {
    render,
    onShow() {
      if (!scrolled) render();
      if (app.state.google.push) doSync(false);
    },
    openReminders,
    openGoogle,
    /** Nuevo evento para hoy a la próxima hora en punto (acceso rápido). */
    quickEvent() {
      const h = Math.min(22, new Date().getHours() + 1);
      const pad = (n) => String(n).padStart(2, '0');
      openEvent(null, { date: app.day, start: `${pad(h)}:00`, end: `${pad(h + 1)}:00` });
    },
  };
}
