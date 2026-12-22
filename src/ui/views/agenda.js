// Pestaña AGENDA: vista de día, semana y mes; crear, mover y editar eventos con el dedo;
// eventos movibles y el organizador.
import { typeOf, typesOf, TYPE_COLORS, DEFAULT_TYPE_COLOR, EMOJI_SUGG, EMOJI_MORE, lastGrapheme, eventGivesXp, itemsInRange, layoutDay, toMin, fromMin, durationMin, eventXp } from '../../state/agenda.js';
import { statOf, STATS } from '../../state/stats.js';
import * as G from '../../state/game.js';
import { uid } from '../../state/store.js';
import { today, addDays, weekStart, parseDay, dayKey, shortDate } from '../../state/dates.js';
import { $, esc, fmt, toast, openSheet, closeSheet, ask } from '../dom.js';
import { bindRadios } from './hoy.js';
import * as T from '../../state/training.js';
import { progressTask } from '../../state/organizer.js';

const HOUR = 52; // px por hora
const START_H = 6; // la rejilla empieza a las 6:00
const DAYS_LONG = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const DAYS_SHORT = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];
const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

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
    root.innerHTML = `
      <div class="page agenda">
        <div class="ag-head">
          <h2 class="ag-title">${title()}</h2>
          <div class="ag-tools">
            <div class="ag-nav"><button class="icon-btn" data-nav="-1" aria-label="Anterior">‹</button><button class="btn small" data-today>Hoy</button><button class="icon-btn" data-nav="1" aria-label="Siguiente">›</button></div>
            <div class="seg small">${[['dia', 'Día'], ['semana', 'Semana'], ['mes', 'Mes']].map(([k, n]) => `<button data-mode="${k}" class="${k === mode ? 'on' : ''}">${n}</button>`).join('')}</div>
            <button class="icon-btn" data-organize aria-label="Organizar" title="Organizar mi día o mi semana">🗓️</button>
            <button class="icon-btn accent" data-new aria-label="Nuevo evento">＋</button>
          </div>
        </div>
        <div class="ag-legend">${typesOf(st).map((t) => `<button class="ag-type" data-type-edit="${t.key}" aria-label="Editar ámbito ${esc(t.name)}"><i style="background:${t.color}"></i>${t.emoji ? `${t.emoji} ` : ''}${esc(t.name)}</button>`).join('')}<span><i style="background:#9887ef"></i>Examen</span><button class="ag-type ag-type-all" data-type-manage aria-label="Gestionar ámbitos">✎ Ámbitos</button></div>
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
                  ${d === app.day && nowMin >= START_H * 60 ? `<div class="now-line" style="top:${((nowMin - START_H * 60) / 60) * HOUR}px">${days.length === 1 ? `<span class="now-pill">${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}</span>` : ''}</div>` : ''}
                  ${laid.map((ev) => evBlock(ev, days.length === 1, nowMin)).join('')}</div>`;
              })
              .join('')}
          </div>
        </div>
      </div>`;
  }

  // Bloques «de cristal»: color del ámbito, icono en su burbuja (vista Día) y barra de lo que llevas
  const EMOJI = /^((?:\p{Extended_Pictographic}|\p{Regional_Indicator})(?:\uFE0F|\u200D|\p{Extended_Pictographic}|\p{Emoji_Modifier})*)\s*/u;
  const TYPE_ICON = { estudio: '📚', entreno: '🏋️', social: '🥂', personal: '⭐' };
  function evBlock(ev, wide = false, nowMin = -1) {
    const top = ((Math.max(ev.s, START_H * 60) - START_H * 60) / 60) * HOUR;
    const h = Math.max(22, ((ev.e - Math.max(ev.s, START_H * 60)) / 60) * HOUR - 2);
    const w = 100 / ev.ncols;
    const drag = ev.source === 'app' ? ' draggable' : '';
    const m = wide ? ev.title.match(EMOJI) : null;
    const icon = m ? m[1] : wide ? TYPE_ICON[ev.type] || '📌' : ''; // sin emoji propio: el de su tipo
    const title = m ? ev.title.slice(m[0].length) : ev.title;
    const live = ev.date === app.day && nowMin >= ev.s && nowMin < ev.e;
    const pct = live ? Math.round(((nowMin - ev.s) / (ev.e - ev.s)) * 100) : 0;
    return `<div class="ev ${ev.source}${ev.done ? ' done' : ''}${drag}${wide ? ' glass' : ''}${live ? ' live' : ''}${h < 40 ? ' short' : ''}" data-key="${esc(ev.key)}" style="top:${top}px;height:${h}px;left:calc(${w * ev.col}% + 2px);width:calc(${w}% - 4px);--c:${ev.color}">
      ${icon ? `<span class="ev-ic">${icon}</span>` : ''}<span class="ev-txt"><b>${ev.done ? '✓ ' : ''}${esc(title)}</b>${h > 34 ? `<small>${ev.start}–${ev.end}</small>` : ''}</span>${live && h > 70 ? `<span class="ev-prog"><i style="width:${pct}%"></i></span>` : ''}</div>`;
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
    const chs = app.state.challenges.filter((c) => c.type !== 'dejar');
    openSheet({
      title: isNew ? 'Nuevo evento' : 'Editar evento',
      body: `
        <label class="field">Título<input name="title" required maxlength="80" value="${esc(v.title)}" placeholder="Ej.: Estudiar Meteorología" /></label>
        <div class="field">Ámbito<div class="chips type-chips" data-radio="type">${typesOf(app.state).map((t) => `<button type="button" data-v="${t.key}" style="--c:${t.color}" class="${t.key === v.type ? 'on' : ''}">${t.emoji ? `${t.emoji} ` : ''}${esc(t.name)}</button>`).join('')}<button type="button" class="ty-new" data-type-new>＋ Nuevo</button><button type="button" class="ty-new" data-type-manage aria-label="Editar ámbitos">✎</button></div><input type="hidden" name="type" value="${v.type}" />
          <div class="ty-form" hidden>
            <input class="ty-name" maxlength="24" placeholder="Nombre: Trabajo, Carrera, Inglés, Voluntariado…" />
            <div class="ty-sugg">${['Trabajo', 'Carrera', 'Inglés', 'Familia', 'Voluntariado', 'Médico'].map((n) => `<button type="button" data-sugg="${n}">${n}</button>`).join('')}</div>
            <div class="ty-emo-row"><small>Emoji (opcional):</small>${['', ...EMOJI_SUGG.slice(0, 8)].map((e) => `<button type="button" data-temo="${e}" class="${e ? '' : 'on'}">${e || '—'}</button>`).join('')}</div>
            <div class="ty-colors">${TYPE_COLORS.map((c) => `<button type="button" data-color="${c}" class="${c === DEFAULT_TYPE_COLOR ? 'on' : ''}" style="background:${c}" aria-label="Color ${c}"></button>`).join('')}</div>
            <div class="ty-stat"><small>Cuando lo marques hecho, sube:</small>${STATS.map((s) => `<button type="button" data-tstat="${s.key}" class="${s.key === 'disciplina' ? 'on' : ''}">${s.icon} ${s.name}</button>`).join('')}<button type="button" data-tstat="none">🚫 Nada</button></div>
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
                st.events = st.events.filter((x) => x.id !== ev.id);
              },
              { label: 'Evento borrado.' },
            ),
    });
  }

  /** Crear un ámbito nuevo sin salir de la hoja del evento. */
  function bindTypeForm(box) {
    const form = box.querySelector('.ty-form');
    if (!form) return;
    let color = DEFAULT_TYPE_COLOR;
    let stat = 'disciplina';
    let emoji = '';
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
      } else if (b.dataset.temo !== undefined) {
        emoji = b.dataset.temo;
        form.querySelectorAll('[data-temo]').forEach((x) => x.classList.toggle('on', x === b));
      } else if (b.dataset.tstat) {
        stat = b.dataset.tstat;
        form.querySelectorAll('[data-tstat]').forEach((x) => x.classList.toggle('on', x === b));
      } else if (b.dataset.typeAdd !== undefined) {
        const name = form.querySelector('.ty-name').value.trim();
        if (!name) return toast('Ponle un nombre al ámbito');
        if (typesOf(app.state).some((t) => t.name.toLowerCase() === name.toLowerCase())) return toast('Ya tienes un ámbito con ese nombre');
        const t = { key: uid('ty'), name: name.slice(0, 24), color, stat: stat === 'none' ? 'disciplina' : stat, noXp: stat === 'none', emoji };
        app.act((st) => void (st.eventTypes = [...(st.eventTypes || []), t]), { silent: true, label: `🏷️ Ámbito «${esc(t.name)}» creado` });
        // lo añadimos a la hoja y lo dejamos elegido
        const chipsBox = box.querySelector('[data-radio=type]');
        chipsBox.querySelectorAll('[data-v]').forEach((x) => x.classList.remove('on'));
        box.querySelector('[data-type-new]').insertAdjacentHTML('beforebegin', `<button type="button" data-v="${t.key}" style="--c:${t.color}" class="on">${t.emoji ? `${t.emoji} ` : ''}${esc(t.name)}</button>`);
        box.querySelector('[name=type]').value = t.key;
        form.hidden = true;
        form.querySelector('.ty-name').value = '';
      }
    });
  }

  const EVENTS_NAME = { estudio: 'Estudio', entreno: 'Entreno', social: 'Social', personal: 'Personal' };

  function openTypeManager() {
    const box = openSheet({
      title: '🏷️ Tus ámbitos',
      footer: false,
      body: `<div class="list ty-list">${typesOf(app.state)
        .map(
          (t) => `<button class="row" data-type-edit="${t.key}"><span class="row-dot" style="--c:${t.color};background:${t.color}"></span><span class="row-main"><b>${t.emoji ? `${t.emoji} ` : ''}${esc(t.name)}</b><small>${t.builtIn ? 'De serie' : 'Tuyo'}${t.noXp ? ' · no sube stats' : ''}${t.emoji ? ' · el emoji va delante de cada evento' : ''}</small></span><span class="tag">✎</span></button>`,
        )
        .join('')}</div>
        <button class="btn" data-type-new>＋ Nuevo ámbito</button>
        <p class="note">Qué stat sube cada uno se cambia en Perfil → Stats → «Qué sube cada cosa».</p>`,
    });
    box.querySelector('.sheet-body').addEventListener('click', (e) => {
      const b = e.target.closest('[data-type-edit], [data-type-new]');
      if (!b) return;
      closeSheet();
      setTimeout(() => openTypeEditor(b.dataset.typeEdit || null), 240);
    });
  }

  /** Editar un ámbito (de serie o tuyo) o crear uno nuevo: nombre, emoji y color. */
  function openTypeEditor(key) {
    const t = key ? typeOf(key, app.state) : { key: null, name: '', color: DEFAULT_TYPE_COLOR, emoji: '', stat: 'disciplina' };
    if (key && t.key !== key) return;
    const sample = { estudio: 'Repasar el tema 3', entreno: 'Pierna y glúteo', social: 'Cena con amigos', personal: 'Dar de comer al perro' }[key] || 'Reunión de equipo';
    openSheet({
      title: key ? `🏷️ ${esc(t.name)}` : '🏷️ Nuevo ámbito',
      body: `
        <label class="field">Nombre<input name="name" maxlength="24" required value="${esc(t.name)}" placeholder="Trabajo, Carrera, Familia…" /></label>
        <div class="field">Emoji delante del título <small class="muted">(opcional)</small>
          <div class="ty-emoji"><label class="ty-emo-any"><input name="emoji" maxlength="16" value="${esc(t.emoji || '')}" placeholder="🙂" aria-label="Emoji" autocomplete="off" enterkeyhint="done" /><span><b>Cualquier emoji</b><small>Toca el cuadro y elige uno del teclado de emojis 😀 (la tecla 🌐 o 😀 del iPhone)</small></span></label>
            <small class="muted">O toca uno de estos:</small>
            <div class="chips ty-emo-sugg">${['', ...EMOJI_SUGG, ...EMOJI_MORE.filter((x) => !EMOJI_SUGG.includes(x))].map((e) => `<button type="button" data-emo="${e}" class="${e === (t.emoji || '') ? 'on' : ''}">${e || 'Ninguno'}</button>`).join('')}</div></div></div>
        <div class="field">Color<div class="ty-colors" data-radio="color">${TYPE_COLORS.map((c) => `<button type="button" data-v="${c}" class="${c === t.color ? 'on' : ''}" style="background:${c}" aria-label="Color ${c}"></button>`).join('')}</div><input type="hidden" name="color" value="${t.color}" /></div>
        <div class="field">Cuando lo marques hecho, sube<div class="chips" data-radio="stat">${(t.builtIn ? [{ key: 'same', icon: '⭐', name: 'Lo de siempre' }] : STATS).map((s) => `<button type="button" data-v="${s.key}" class="${!t.noXp && (t.builtIn || s.key === t.stat) ? 'on' : ''}">${s.icon} ${s.name}</button>`).join('')}<button type="button" data-v="none" class="${t.noXp ? 'on' : ''}">🚫 Nada</button></div><input type="hidden" name="stat" value="${t.noXp ? 'none' : t.builtIn ? 'same' : t.stat}" /><small class="muted">«Nada»: lo apuntas y lo marcas hecho, pero tus stats se quedan igual.</small></div>
        <div class="field">Así se verá<div class="ty-preview" style="--c:${t.color}"><i></i><span data-prev></span></div></div>
        ${t.builtIn ? '<button type="button" class="link" data-reset>Volver a como venía</button>' : ''}`,
      submitLabel: key ? 'Guardar' : 'Crear ámbito',
      onMount: (box) => {
        bindRadios(box);
        const emo = box.querySelector('[name=emoji]');
        const prev = () => {
          const name = box.querySelector('[name=name]').value.trim() || 'Ámbito';
          const e = lastGrapheme(emo.value);
          box.querySelector('[data-prev]').textContent = `${e ? `${e} ` : ''}${sample}`;
          box.querySelector('.ty-preview').style.setProperty('--c', box.querySelector('[name=color]').value);
          box.querySelectorAll('[data-emo]').forEach((x) => x.classList.toggle('on', x.dataset.emo === e));
          return name;
        };
        prev();
        box.addEventListener('input', prev);
        // Al escribir otro emoji en el hueco, se queda solo el nuevo
        emo.addEventListener('input', () => {
          const e = lastGrapheme(emo.value);
          if (e !== emo.value) emo.value = e;
        });
        box.addEventListener('change', prev);
        box.addEventListener('click', (e) => {
          const b = e.target.closest('[data-emo], [data-reset]');
          if (!b) return;
          if (b.dataset.reset !== undefined) {
            app.act((st) => void delete st.typeEdits[key], { label: `Ámbito «${esc(EVENTS_NAME[key] || t.name)}» como venía.` });
            return closeSheet();
          }
          emo.value = b.dataset.emo;
          prev();
        });
      },
      onSubmit: (f) => {
        const name = String(f.get('name') || '').trim().slice(0, 24);
        if (!name) return toast('Ponle un nombre'), false;
        if (typesOf(app.state).some((x) => x.key !== key && x.name.toLowerCase() === name.toLowerCase())) return toast('Ya tienes un ámbito con ese nombre'), false;
        const sv = f.get('stat');
        const data = { name, color: f.get('color'), emoji: lastGrapheme(f.get('emoji')), noXp: sv === 'none' };
        const stat = sv === 'none' || sv === 'same' ? t.stat || 'disciplina' : sv;
        app.act(
          (st) => {
            if (t.builtIn) st.typeEdits[key] = data;
            else if (key) Object.assign(st.eventTypes.find((x) => x.key === key), data, { stat });
            else st.eventTypes = [...(st.eventTypes || []), { key: uid('ty'), ...data, stat }];
          },
          { label: key ? 'Ámbito guardado.' : `🏷️ Ámbito «${esc(name)}» creado` },
        );
      },
      onDelete:
        key && !t.builtIn
          ? async () => {
              if (!(await ask(`¿Borrar «${t.name}»?`, { text: 'Sus eventos pasarán a «Personal».', ok: 'Borrar', danger: true }))) return false;
              app.act(
                (st) => {
                  st.eventTypes = st.eventTypes.filter((x) => x.key !== key);
                  for (const e of st.events) if (e.type === key) e.type = 'personal';
                },
                { label: 'Ámbito borrado.' },
              );
            }
          : null,
    });
  }

  function saveEvent(ev, data, done, label = null) {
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
        } else if (eventGivesXp(e, st)) gained = eventXp(e);
      }
    }, { label: label || (ev ? 'Evento guardado.' : '📅 Evento creado.') });
    if (gained || completed) app.smallWin(root.querySelector('.ag-title, .zg-title'), `+${completed ? completed.xp : gained} XP`, typeOf(data.type, app.state).color);
  }

  function openItem(key) {
    const [from, to] = range();
    const it = itemsInRange(app.state, addDays(from, -1), addDays(to, 1)).find((i) => i.key === key);
    if (!it) return;
    if (it.source === 'app') return openEvent(it.ref);
    if (it.source === 'exam') return app.setTab('atpl');
    if (it.source === 'study') return app.views.atpl.studyNow(it.ref.subject.id);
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
    if (t.dataset.typeManage !== undefined) return openTypeManager();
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
  });

  return {
    render,
    openTypeManager,
    // para la Agenda de Halo: mismas acciones, otro aspecto
    openEvent: (ev, preset) => openEvent(ev, preset),
    openItemAt(key, day) {
      cursor = day;
      mode = 'dia';
      openItem(key);
    },
    setDone: (ev, done) => saveEvent(ev, {}, done, done ? '✓ Hecho' : 'Desmarcado'),
    onShow() {
      if (!scrolled) render();
    },
    /** Nuevo evento para hoy a la próxima hora en punto (acceso rápido). */
    quickEvent() {
      const h = Math.min(22, new Date().getHours() + 1);
      const pad = (n) => String(n).padStart(2, '0');
      openEvent(null, { date: app.day, start: `${pad(h)}:00`, end: `${pad(h + 1)}:00` });
    },
  };
}
