// Pestaña NOTAS: notas libres, como las del iPhone (ideas, listas, cosas que no quieres olvidar).
// No es el diario del día (esa es la «Nota» de Hoy): estas no van atadas a una fecha.
// Cada nota: { id, title, text, pinned, created, updated } y, si se eligen, { kind, color } (fechas en ISO). Se guardan en la nube
// como todo lo demás. En una «Lista» cada línea es una casilla: las hechas empiezan por «✓ », así el texto sigue siendo texto; al juntar dos aparatos se mezclan nota a nota por su id.
import { ic } from '../icons.js';
import { uid } from '../../state/store.js';
import { newTask } from '../../state/organizer.js';
import { esc, openSheet, closeSheet } from '../dom.js';
import { sfx } from '../fx.js';
import { buzz } from '../motion.js';

/** Tipos y colores (diseño Halo). Una nota sin tipo es «Nota»; sin color, le toca uno fijo según su id. */
export const NOTE_KINDS = [
  { key: 'nota', name: 'Nota', many: 'Notas' },
  { key: 'idea', name: 'Idea', many: 'Ideas' },
  { key: 'lista', name: 'Lista', many: 'Listas' },
];
const COLORS = { plum: 'rosa', cyan: 'celeste', mint: 'verde', sand: 'arena', violet: 'violeta', fire: 'naranja', ice: 'azul', lime: 'lima' };
export const noteColor = (n) => (COLORS[n?.color] ? n.color : Object.keys(COLORS)[[...(n?.id || '')].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % 8]);

const plain = (t) => (t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const firstLine = (t) => (t || '').split('\n').find((l) => l.trim())?.trim() || '';

/** Título que se enseña: el suyo o, si no tiene, la primera línea del texto. */
export const noteTitle = (n) => n.title?.trim() || firstLine(n.text) || 'Nota sin título';

/** Notas ordenadas: las fijadas arriba y luego la última tocada primero. */
export function sortedNotes(notes = []) {
  return [...notes].sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || (b.updated || '').localeCompare(a.updated || ''));
}

/** ¿Encaja con lo buscado? (sin importar mayúsculas ni tildes) */
export function noteMatches(n, q) {
  const w = plain(q).trim();
  return !w || plain(`${n.title || ''}\n${n.text || ''}`).includes(w);
}

/** Casillas de una lista: una por línea con algo escrito. `i` es el número de línea dentro del texto. */
export const listItems = (text) =>
  (text || '')
    .split('\n')
    .map((l, i) => ({ i, done: /^\s*✓/.test(l), t: l.replace(/^\s*(✓|[-•*](?=\s))\s*/, '').trim() }))
    .filter((x) => x.t);

/** El texto con esa línea marcada o desmarcada. */
export const toggleLine = (text, i) =>
  (text || '')
    .split('\n')
    .map((l, k) => (k !== i ? l : /^\s*✓/.test(l) ? l.replace(/^\s*✓\s*/, '') : `✓ ${l.replace(/^\s*[-•*]\s+/, '').trim()}`))
    .join('\n');

const X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>';

/** Hoja para escribir o cambiar una nota. Se guarda sola mientras escribes y al cerrarla. */
export function openNote(app, id = null, { kind: startKind = '' } = {}) {
  const find = () => (app.state.notes || []).find((n) => n.id === id);
  const old = id ? { ...find() } : null; // copia de cómo estaba al abrirla
  let pinned = !!old?.pinned;
  // en una nota de antes, tipo y color solo se guardan si los tocas
  let kind = old ? old.kind : startKind || 'nota';
  let color = old ? old.color : Object.keys(COLORS)[(app.state.notes || []).length % 8];
  let last = old && { title: old.title, text: old.text, pinned, kind, color };
  let gone = false;
  let timer = 0;
  const now0 = color || noteColor(old);
  const box = openSheet({
    title: old ? 'Nota' : 'Nota nueva',
    wide: true,
    body: `<div class="nt-edit">
        <input name="title" class="nt-title-in" maxlength="120" placeholder="Título" aria-label="Título" value="${esc(old?.title || '')}" autocomplete="off" enterkeyhint="next" />
        <textarea name="text" class="nt-text-in" maxlength="20000" placeholder="Escribe aquí…" aria-label="Texto de la nota">${esc(old?.text || '')}</textarea>
        <div class="nt-list" data-list></div>
        <div class="nt-ops" data-ops><button type="button" data-clean>Quitar las hechas</button><button type="button" data-tasks></button></div>
        <div class="nt-bar"><div class="nt-kinds" data-kinds role="group" aria-label="Tipo de nota">${NOTE_KINDS.map((k) => `<button type="button" data-kind="${k.key}" class="${k.key === (kind || 'nota') ? 'on' : ''}" aria-pressed="${k.key === (kind || 'nota')}">${k.name}</button>`).join('')}</div>
          <button type="button" class="nt-ic${pinned ? ' on' : ''}" data-pin aria-pressed="${pinned}" aria-label="Fijar arriba">${ic('pin')}</button>
          <button type="button" class="nt-ic" data-pal aria-expanded="false" aria-label="Color"><i class="${now0}"></i></button></div>
        <div class="nq-pal" data-cols hidden>${Object.entries(COLORS).map(([c, n]) => `<button type="button" data-color="${c}" class="${c}${c === now0 ? ' on' : ''}" aria-label="Color ${n}" aria-pressed="${c === now0}"></button>`).join('')}</div>
      </div>`,
    submitLabel: 'Listo',
    onSubmit: () => finish(),
    onDelete: old
      ? () => {
          gone = true;
          clearTimeout(timer);
          app.act((s) => void (s.notes = (s.notes || []).filter((n) => n.id !== id)), { label: `${ic('trash')} Nota borrada` });
        }
      : null,
  });
  const q = (s) => box.querySelector(s);
  const title = q('[name=title]');
  const ta = q('[name=text]');
  const list = q('[data-list]');

  // ---------- Guardar ----------
  function write(t, x) {
    const next = { title: t, text: x, pinned, kind, color };
    if (last && Object.keys(next).every((k) => (k === 'pinned' ? !!last[k] === next[k] : last[k] === next[k]))) return;
    last = next;
    const v = { title: t, text: x, pinned, ...(kind && { kind }), ...(color && { color }), updated: new Date().toISOString() };
    id ??= uid('nt');
    app.act(
      (s) => {
        s.notes ??= [];
        const n = s.notes.find((y) => y.id === id);
        if (n) Object.assign(n, v);
        else s.notes.push({ created: v.updated, ...old, id, ...v }); // nueva, o la borraron en otro aparato mientras la escribías
      },
      { silent: true, undoable: false },
    );
  }
  function save() {
    clearTimeout(timer);
    if (gone) return;
    const t = title.value.trim();
    const x = ta.value.replace(/\s+$/, '');
    if (t || x.trim()) write(t, x);
  }
  const later = () => {
    clearTimeout(timer);
    timer = setTimeout(save, 700);
  };
  function finish() {
    if (gone) return;
    save();
    gone = true;
    removeEventListener('sheet:closed', finish);
    document.removeEventListener('visibilitychange', save);
    if (title.value.trim() || ta.value.trim()) return;
    // la dejaste vacía: si era nueva no se guarda; si existía, vuelve a como estaba (para borrar está el botón)
    if (old) write(old.title, old.text);
    else if (id) app.act((s) => void (s.notes = s.notes.filter((n) => n.id !== id)), { silent: true, undoable: false });
  }
  addEventListener('sheet:closed', finish);
  document.addEventListener('visibilitychange', save); // al salir de la app

  // ---------- Escribir ----------
  const fit = (el, min = 0) => {
    el.style.height = 'auto';
    el.style.height = `${Math.max(min, el.scrollHeight)}px`;
  };
  const row = (t = '', done = false) => {
    const d = document.createElement('div');
    d.className = `ck${done ? ' ok' : ''}`;
    d.innerHTML = `<button type="button" data-ck role="checkbox" aria-checked="${done}" aria-label="Hecho"><i></i></button><textarea rows="1" placeholder="Algo más…" aria-label="Cosa de la lista" enterkeyhint="next"></textarea><button type="button" data-x aria-label="Quitar">${X}</button>`;
    d.querySelector('textarea').value = t;
    return d;
  };
  const rows = () => [...list.children];
  const val = (d) => d.querySelector('textarea');
  function count() {
    const L = rows().filter((d) => val(d).value.trim());
    const left = L.filter((d) => !d.classList.contains('ok')).length;
    q('[data-clean]').hidden = left === L.length;
    q('[data-tasks]').hidden = !left;
    q('[data-tasks]').textContent = left === 1 ? 'Pasar a Tareas' : `Pasar las ${left} a Tareas`;
  }
  function pack() {
    ta.value = rows()
      .filter((d) => val(d).value.trim())
      .map((d) => (d.classList.contains('ok') ? '✓ ' : '') + val(d).value.trim())
      .join('\n');
    count();
    later();
  }
  function showKind() {
    const L = kind === 'lista';
    ta.hidden = L;
    list.hidden = q('[data-ops]').hidden = !L;
    if (L) {
      list.replaceChildren(...listItems(ta.value).map((x) => row(x.t, x.done)), row());
      rows().forEach((d) => fit(val(d)));
      count();
    } else fit(ta, 200);
  }
  list.addEventListener('input', (e) => {
    const d = e.target.closest('.ck');
    const parts = e.target.value.split('\n'); // Intro (o pegar varias líneas) crea casillas nuevas
    if (parts.length > 1) {
      e.target.value = parts[0];
      const more = parts.slice(1).filter((x, i, a) => x.trim() || i === a.length - 1);
      const next = d.nextElementSibling;
      if (more.length === 1 && !more[0] && next && !val(next).value) val(next).focus();
      else {
        const add = more.map((x) => row(x.replace(/^\s*[-•*]\s+/, '').trim()));
        d.after(...add);
        add.forEach((x) => fit(val(x)));
        val(add.at(-1)).focus();
      }
    }
    fit(e.target);
    if (val(rows().at(-1)).value) list.append(row());
    pack();
  });
  list.addEventListener('keydown', (e) => {
    const d = e.target.closest('.ck');
    if (e.key !== 'Backspace' || !e.target.matches('textarea') || e.target.value || !d.previousElementSibling) return;
    e.preventDefault();
    val(d.previousElementSibling).focus();
    if (d.nextElementSibling) d.remove();
    pack();
  });
  list.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    const d = b?.parentNode;
    if (!b) return;
    if (b.dataset.x !== undefined) {
      if (d.nextElementSibling) d.remove();
      return pack();
    }
    if (!val(d).value.trim()) return val(d).focus();
    const ok = d.classList.toggle('ok');
    b.setAttribute('aria-checked', ok);
    buzz(8);
    if (ok) sfx.tap?.();
    pack();
  });
  q('[data-clean]').addEventListener('click', () => {
    list.querySelectorAll('.ck.ok').forEach((d) => d.remove());
    pack();
  });
  q('[data-tasks]').addEventListener('click', () => {
    const L = listItems(ta.value).filter((x) => !x.done);
    if (!L.length) return;
    finish();
    const at = id;
    // pasan a Tareas y aquí quedan marcadas, para no hacerlas dos veces
    app.act(
      (s) => {
        s.tasks ??= [];
        for (const x of L) s.tasks.push(newTask(uid, { title: x.t, created: app.day }));
        const n = s.notes.find((y) => y.id === at);
        if (n) for (const x of L) n.text = toggleLine(n.text, x.i);
        if (n) n.updated = new Date().toISOString();
      },
      { label: L.length === 1 ? `${ic('list')} 1 tarea nueva` : `${ic('list')} ${L.length} tareas nuevas` },
    );
    closeSheet();
  });

  ta.addEventListener('input', () => {
    fit(ta, 200);
    later();
  });
  title.addEventListener('input', later);
  title.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    (kind === 'lista' ? val(rows().at(-1)) : ta).focus();
  });

  // ---------- Tipo, color y fijar ----------
  const tint = () => {
    const c = getComputedStyle(q(`[data-color=${color || now0}]`));
    box.style.setProperty('--k1', `color-mix(in srgb, ${c.getPropertyValue('--c1')} 72%, #fff)`);
    box.style.setProperty('--k2', c.getPropertyValue('--c2'));
  };
  const pick = (x) => {
    buzz(4);
    for (const y of x.parentNode.children) {
      y.classList.toggle('on', y === x);
      y.setAttribute('aria-pressed', y === x);
    }
    later();
  };
  q('[data-pin]').addEventListener('click', (e) => {
    pinned = e.currentTarget.classList.toggle('on');
    e.currentTarget.setAttribute('aria-pressed', pinned);
    later();
  });
  q('[data-pal]').addEventListener('click', (e) => {
    const p = q('[data-cols]');
    p.hidden = !p.hidden;
    e.currentTarget.setAttribute('aria-expanded', !p.hidden);
    if (!p.hidden) p.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  });
  box.querySelectorAll('[data-kind]').forEach((x) =>
    x.addEventListener('click', () => {
      kind = x.dataset.kind;
      pick(x);
      showKind();
    }),
  );
  box.querySelectorAll('[data-color]').forEach((x) =>
    x.addEventListener('click', () => {
      color = x.dataset.color;
      q('[data-pal] i').className = color;
      pick(x);
      tint();
    }),
  );
  showKind();
  tint();
  if (!old) setTimeout(() => (kind === 'lista' ? title : ta).focus(), 250);
  return box;
}

/** La pantalla la pinta Halo (halo/nth.js). */
export const createNotas = () => ({ render() {} });
