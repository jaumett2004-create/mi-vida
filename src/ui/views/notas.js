// Pestaña NOTAS: notas libres, como las del iPhone (ideas, listas, cosas que no quieres olvidar).
// No es el diario del día (esa es la «Nota» de Hoy): estas no van atadas a una fecha.
// Cada nota: { id, title, text, pinned, created, updated } y, si se eligen, { kind, color } (fechas en ISO). Se guardan en la nube
// como todo lo demás; al juntar dos aparatos se mezclan nota a nota por su id.
import { uid } from '../../state/store.js';
import { shortDate, dayKey } from '../../state/dates.js';
import { $, esc, openSheet } from '../dom.js';
import { sfx } from '../fx.js';
import { isHalo, buzz } from '../motion.js';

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

function when(iso, today) {
  if (!iso) return '';
  const d = new Date(iso);
  const k = dayKey(d);
  if (k === today) return d.toTimeString().slice(0, 5);
  const y = new Date(d);
  y.setDate(y.getDate() + 1);
  if (dayKey(y) === today) return 'Ayer';
  return shortDate(k);
}

/** Hoja para escribir o cambiar una nota. Se guarda también al cerrarla con ✕ (como en el iPhone). */
export function openNote(app, id = null, { kind: startKind = '' } = {}) {
  const old = id ? (app.state.notes || []).find((n) => n.id === id) : null;
  let pinned = !!old?.pinned;
  const halo = isHalo();
  // en una nota de antes, tipo y color solo se guardan si los tocas
  let kind = old ? old.kind : halo ? startKind || 'nota' : undefined;
  let color = old ? old.color : halo ? Object.keys(COLORS)[(app.state.notes || []).length % 8] : undefined;
  let done = false;
  const box = openSheet({
    title: old ? '📝 Nota' : '📝 Nueva nota',
    wide: true,
    body: `<div class="nt-edit">
        <input name="title" class="nt-title-in" maxlength="120" placeholder="Título" value="${esc(old?.title || '')}" autocomplete="off" />
        <textarea name="text" class="nt-text-in" maxlength="20000" placeholder="Escribe aquí…">${esc(old?.text || '')}</textarea>
        <div class="chips"><button type="button" class="nt-pin${pinned ? ' on' : ''}" data-pin aria-pressed="${pinned}">📌 Fijar arriba</button></div>
        ${
          halo
            ? `<h5>Tipo</h5><div class="chips" data-kinds>${NOTE_KINDS.map((k) => `<button type="button" data-kind="${k.key}" class="${k.key === (kind || 'nota') ? 'on' : ''}" aria-pressed="${k.key === (kind || 'nota')}">${k.name}</button>`).join('')}</div>
        <h5>Color</h5><div class="nq-pal" data-cols>${Object.entries(COLORS).map(([c, n]) => `<button type="button" data-color="${c}" class="${c}${c === (color || noteColor(old)) ? ' on' : ''}" aria-label="Color ${n}" aria-pressed="${c === (color || noteColor(old))}"></button>`).join('')}</div>`
            : ''
        }
      </div>`,
    submitLabel: 'Guardar',
    onSubmit: (fd) => {
      save(fd.get('title'), fd.get('text'));
    },
    onDelete: old
      ? () => {
          done = true;
          app.act((s) => void (s.notes = (s.notes || []).filter((n) => n.id !== old.id)), { label: '🗑️ Nota borrada' });
        }
      : null,
    onMount: (b) => {
      const ta = b.querySelector('textarea');
      const grow = () => {
        ta.style.height = 'auto';
        ta.style.height = `${Math.max(180, ta.scrollHeight)}px`;
      };
      ta.addEventListener('input', grow);
      requestAnimationFrame(grow);
      if (!old) setTimeout(() => ta.focus(), 250);
      b.querySelector('[data-pin]').addEventListener('click', (e) => {
        pinned = !pinned;
        e.currentTarget.classList.toggle('on', pinned);
        e.currentTarget.setAttribute('aria-pressed', pinned);
      });
      b.querySelectorAll('[data-kind], [data-color]').forEach((x) =>
        x.addEventListener('click', () => {
          if (x.dataset.kind) kind = x.dataset.kind;
          else color = x.dataset.color;
          buzz(4);
          for (const y of x.parentNode.children) {
            y.classList.toggle('on', y === x);
            y.setAttribute('aria-pressed', y === x);
          }
        }),
      );
    },
  });
  const form = box.querySelector('form');

  function save(title, text) {
    if (done) return;
    done = true;
    title = (title || '').trim();
    text = (text || '').replace(/\s+$/, '');
    if (!title && !text.trim()) {
      // vacía: si era nueva no se guarda; si existía, se queda como estaba (para borrar está el botón)
      return;
    }
    if (old && old.title === title && old.text === text && !!old.pinned === pinned && old.kind === kind && old.color === color) return;
    const more = { ...(kind && { kind }), ...(color && { color }) };
    const now = new Date().toISOString();
    app.act(
      (s) => {
        s.notes ??= [];
        if (old) {
          const n = s.notes.find((x) => x.id === old.id);
          if (n) Object.assign(n, { title, text, pinned, ...more, updated: now });
          else s.notes.push({ ...old, title, text, pinned, ...more, updated: now }); // la borraron en otro aparato mientras la escribías
        } else s.notes.push({ id: uid('nt'), title, text, pinned, ...more, created: now, updated: now });
      },
      { silent: true },
    );
    sfx.tap?.();
  }

  // cerrar con ✕ o tocando fuera también guarda lo escrito
  const onClosed = () => {
    removeEventListener('sheet:closed', onClosed);
    if (!done) save(form.elements.title.value, form.elements.text.value);
  };
  addEventListener('sheet:closed', onClosed);
  return box;
}

export function createNotas(app) {
  const root = $('view-notas');
  let q = '';

  function card(n, today) {
    const title = noteTitle(n);
    const body = n.title?.trim() ? n.text : (n.text || '').split('\n').slice(1).join('\n').trim() || '';
    return `<button type="button" class="nt-card${n.pinned ? ' pinned' : ''}" data-open="${n.id}">
      <b>${n.pinned ? '<i>📌</i>' : ''}${esc(title)}</b>
      ${body.trim() ? `<span class="nt-prev">${esc(body)}</span>` : ''}
      <small>${when(n.updated, today)}</small></button>`;
  }

  function list() {
    const all = sortedNotes(app.state.notes || []);
    const shown = all.filter((n) => noteMatches(n, q));
    if (!all.length)
      return `<div class="nt-empty"><span>📝</span><b>Aún no tienes notas</b><p>Ideas, la lista de la compra, regalos, cosas que no quieres olvidar… Todo en un sitio y en todos tus aparatos.</p><button type="button" class="btn primary" data-new>＋ Escribir la primera</button></div>`;
    if (!shown.length) return `<p class="nt-none">No hay notas con «${esc(q)}».</p>`;
    return `<div class="nt-grid">${shown.map((n) => card(n, app.day)).join('')}</div>`;
  }

  function render() {
    const n = (app.state.notes || []).length;
    root.innerHTML = `<div class="page nt-page">
      <div class="page-head"><h2>Notas</h2>${n ? `<span class="sub-title">${n} ${n === 1 ? 'nota' : 'notas'}</span>` : ''}
        ${n ? '<button type="button" class="btn small primary nt-add" data-new>＋ Nueva</button>' : ''}</div>
      ${n > 3 ? `<input type="search" class="nt-search" data-q placeholder="🔍 Buscar en tus notas" value="${esc(q)}" />` : ''}
      <div data-list>${list()}</div>
    </div>`;
  }

  root.addEventListener('click', (e) => {
    const t = e.target.closest('[data-new], [data-open]');
    if (!t) return;
    sfx.tap?.();
    openNote(app, t.dataset.open || null);
  });
  root.addEventListener('input', (e) => {
    if (!e.target.matches('[data-q]')) return;
    q = e.target.value;
    root.querySelector('[data-list]').innerHTML = list();
  });

  return { render, newNote: () => openNote(app) };
}
