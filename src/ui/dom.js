// Utilidades de interfaz: atajos, hojas de edición, avisos y capas.

export const $ = (id) => document.getElementById(id);
export const esc = (t) =>
  String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const nf = new Intl.NumberFormat('es-ES', { useGrouping: 'always' });
export const fmt = (n, d = 0) => nf.format(+(+n).toFixed(d));
export const hm = (minutes) => {
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  return h ? `${h} h${m ? ` ${m} min` : ''}` : `${m} min`;
};

// ---------- Conservar el desplazamiento al repintar ----------
// Las pestañas se repintan después de cada cambio; sin esto, la lista volvía arriba en cada toque.
const SCROLLERS = '#view-hoy, .page, .page-body, .chal-list, .perfil, .perfil-panel, .seg, .list';

function scrollKey(el) {
  const view = el.closest('.view')?.id ?? '';
  // fuera de una pestaña (p. ej. dentro de una hoja) no hay id: se busca en todo el documento
  // (antes salía «# .seg», un selector roto que paraba el repintado)
  const same = [...(view ? document.getElementById(view) : document).querySelectorAll(el.classList[0] ? `.${CSS.escape(el.classList[0])}` : el.tagName)];
  return `${view}|${el.className}|${el.id}|${same.indexOf(el)}`;
}

export function saveScroll() {
  const out = new Map();
  document.querySelectorAll(SCROLLERS).forEach((el) => {
    if (el.scrollTop || el.scrollLeft) out.set(scrollKey(el), [el.scrollTop, el.scrollLeft]);
  });
  return out;
}

export function restoreScroll(saved) {
  if (!saved.size) return;
  document.querySelectorAll(SCROLLERS).forEach((el) => {
    const v = saved.get(scrollKey(el));
    if (v) {
      el.scrollTop = v[0];
      el.scrollLeft = v[1];
    }
  });
}

// ---------- Hoja de edición (sube desde abajo) ----------
let sheetHandlers = null;

/**
 * Abre una hoja con un formulario.
 *  - onSubmit(FormData, form): devuelve false para dejarla abierta.
 *  - onDelete(): si existe, aparece el botón "Borrar".
 *  - onMount(box): para enganchar eventos propios.
 */
export function openSheet({ title, body, submitLabel = 'Guardar', onSubmit, onDelete, onMount, wide = false, footer = true }) {
  // cada hoja empieza en una caja nueva: así lo que dejó «escuchando» la hoja anterior no se dispara en esta
  const old = $('sheet-box');
  const box = old.cloneNode(false);
  old.replaceWith(box);
  box.classList.toggle('wide', wide);
  box.innerHTML = `
    <form class="sheet-form" novalidate>
      <div class="sheet-grip"></div>
      <div class="sheet-title"><h3>${title}</h3><button type="button" class="icon-btn" data-close aria-label="Cerrar">✕</button></div>
      <div class="sheet-body">${body}</div>
      ${
        footer
          ? `<div class="sheet-actions">
        ${onDelete ? '<button type="button" class="btn danger" data-delete>Borrar</button>' : ''}
        <span class="spacer"></span>
        ${onSubmit ? `<button type="submit" class="btn primary">${submitLabel}</button>` : ''}
      </div>`
          : ''
      }
    </form>`;
  sheetHandlers = { onSubmit, onDelete };
  $('sheet').hidden = false;
  requestAnimationFrame(() => $('sheet').classList.add('in'));
  const form = box.querySelector('form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!sheetHandlers?.onSubmit) return;
    settle(sheetHandlers.onSubmit(new FormData(form), form), box);
  });
  box.querySelector('[data-close]').addEventListener('click', closeSheet);
  box.querySelector('[data-delete]')?.addEventListener('click', () => {
    settle(sheetHandlers?.onDelete(), box);
  });
  onMount?.(box);
  return box;
}

/** Cierra la hoja salvo que la función devuelva false (o una promesa que acabe en false). */
function settle(r, box) {
  if (r?.then) r.then((v) => v !== false && box.isConnected && closeSheet());
  else if (r !== false) closeSheet();
}

export function closeSheet() {
  const w = $('sheet');
  w.classList.remove('in');
  sheetHandlers = null;
  setTimeout(() => {
    if (!w.classList.contains('in')) {
      w.hidden = true;
      $('sheet-box').innerHTML = '';
      dispatchEvent(new Event('sheet:closed')); // p. ej. la pregunta del sueño esperaba a que cerraras esta hoja
    }
  }, 220);
}

export const sheetOpen = () => !$('sheet').hidden;

// ---------- Preguntas y listas (sustituyen a las ventanitas del navegador) ----------
let askN = 0;

function popup(html, cls, onDone) {
  const w = document.createElement('div');
  w.className = `ask ${cls}`;
  w.innerHTML = `<form class="ask-box" role="dialog" aria-modal="true" novalidate>${html}</form>`;
  const back = document.activeElement;
  let over = false;
  const done = (v) => {
    if (over) return;
    over = true;
    removeEventListener('keydown', key, true);
    w.classList.remove('in');
    setTimeout(() => w.remove(), 260);
    if (back?.isConnected) back.focus?.({ preventScroll: true });
    onDone(v);
  };
  const key = (e) => {
    if (e.key !== 'Escape') return;
    e.stopPropagation();
    done(null);
  };
  addEventListener('keydown', key, true);
  // nada de lo que toques aquí llega a la pantalla de detrás
  for (const ev of ['click', 'change', 'input', 'submit']) w.addEventListener(ev, (e) => e.stopPropagation());
  w.addEventListener('click', (e) => (e.target === w || e.target.closest('[data-no]')) && done(null));
  document.body.append(w);
  void w.offsetWidth;
  w.classList.add('in');
  return { w, done };
}

/**
 * Pregunta con el diseño de la app. Se usa con await.
 *  - ask('¿Borrar la hucha?', { ok: 'Borrar', danger: true }) → true o false
 *  - ask('Nombre de la cuenta', { input: '' }) → el texto escrito, o null si se cancela
 */
export function ask(title, { text = '', ok = 'Aceptar', cancel = 'Cancelar', danger = false, input = null, placeholder = '', max = 40 } = {}) {
  return new Promise((res) => {
    const id = `ask-${++askN}`;
    const isText = input !== null;
    const { w, done } = popup(
      `<h3 id="${id}">${esc(title)}</h3>${text ? `<p>${esc(text)}</p>` : ''}
      ${isText ? `<input name="v" value="${esc(input)}" placeholder="${esc(placeholder)}" maxlength="${max}" autocomplete="off" aria-labelledby="${id}" enterkeyhint="done">` : ''}
      <div class="ask-btns"><button type="submit" class="${danger ? 'danger' : 'ok'}">${esc(ok)}</button><button type="button" data-no>${esc(cancel)}</button></div>`,
      '',
      (v) => res(isText ? v : !!v),
    );
    const form = w.querySelector('form');
    form.setAttribute('aria-labelledby', id);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      done(isText ? form.elements.v.value : true);
    });
    (form.elements.v || form.querySelector(danger ? '[data-no]' : '[type=submit]')).focus({ preventScroll: true });
  });
}

/** Los desplegables se abren como una lista de la app, no con el menú del navegador. */
function openPick(sel) {
  // «＋ Añadir ejercicio…» no es una opción: es el rótulo, y aquí hace de título
  const lead = sel.options[0]?.value === '' && /^＋|…$/.test(sel.options[0].textContent.trim()) ? sel.options[0] : null;
  const opts = [...sel.options].filter((o) => o !== lead && !o.hidden && !o.disabled);
  const title = (sel.getAttribute('aria-label') || lead?.textContent.replace(/^＋\s*|…$/g, '') || sel.closest('label')?.firstChild?.textContent || 'Elige').trim();
  const { w, done } = popup(
    `<h3>${esc(title)}</h3>${opts.length > 14 ? '<input type="search" placeholder="Buscar" aria-label="Buscar" autocomplete="off">' : ''}
    <div class="ask-list" role="listbox" aria-label="${esc(title)}">${opts.map((o) => `<button type="button" role="option" data-i="${o.index}" aria-selected="${o.selected}" class="${o.selected ? 'on' : ''}">${esc(o.textContent)}</button>`).join('')}</div>`,
    'pick',
    (i) => {
      if (i === null || +i === sel.selectedIndex) return;
      sel.selectedIndex = +i;
      sel.dispatchEvent(new Event('input', { bubbles: true }));
      sel.dispatchEvent(new Event('change', { bubbles: true }));
    },
  );
  w.querySelector('form').addEventListener('submit', (e) => e.preventDefault());
  w.addEventListener('click', (e) => {
    const b = e.target.closest('[data-i]');
    if (b) done(b.dataset.i);
  });
  const plain = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  w.querySelector('[type=search]')?.addEventListener('input', (e) => {
    const q = plain(e.target.value.trim());
    w.querySelectorAll('[data-i]').forEach((b) => (b.hidden = !plain(b.textContent).includes(q)));
  });
  const on = w.querySelector('.on');
  on?.scrollIntoView({ block: 'center' });
  on?.focus({ preventScroll: true });
}
// En el CSS los desplegables no reciben toques (así el iPhone no abre su menú): el toque cae en lo de
// detrás y aquí se mira si había uno debajo del dedo.
if (typeof document !== 'undefined') {
  document.addEventListener(
    'click',
    (e) => {
      if (!e.isTrusted || !e.target.querySelectorAll || e.target.closest('.ask')) return;
      const s = [...e.target.querySelectorAll('select:not(:disabled)')].find((x) => {
        const r = x.getBoundingClientRect();
        return r.width && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      });
      if (!s) return;
      e.preventDefault();
      e.stopPropagation();
      openPick(s);
    },
    true,
  );
}

// ---------- Avisos ----------
/** Quita de un texto las menciones a XP, monedas y stats (para cuando el modo juego está apagado). */
export function stripGame(html) {
  return String(html)
    .replace(/\s*·?\s*\+\d+(?:[.,]\d+)?\s*XP(?:\s*(?:[^\s·<]{1,3}\s*)?(?:Físico|Mente|Intelecto|Disciplina|Social|Finanzas))?(?:\s*[^\s·<]{1,2})?/g, '')
    .replace(/\s*·?\s*(?:y\s*)?\+?\d+\s*<span class="coin"><\/span>/g, '')
    .replace(/\s*·\s*\+\d+\s*[^\s·<]{1,2}(?=\s*(?:·|$|<))/g, '')
    .replace(/(?:\s*·\s*)+$/g, '')
    .replace(/\s*·\s*(?=<\/)/g, '')
    .replace(/^((?:\s*[^\p{L}\p{N}<]+)+)$/u, '$1 Hecho');
}

export function toast(html, { kind = '', action = null, duration = 3200 } = {}) {
  if (document.documentElement.classList.contains('no-game')) html = stripGame(html);
  const el = document.createElement('div');
  el.className = `toast ${kind}`;
  el.innerHTML = `<span>${html}</span>`;
  if (action) {
    const b = document.createElement('button');
    b.className = 'toast-btn';
    b.textContent = action.label;
    b.addEventListener('click', () => {
      action.onClick();
      hide();
    });
    el.appendChild(b);
  }
  const box = $('toasts');
  box.appendChild(el);
  while (box.children.length > 3) box.firstElementChild.remove();
  requestAnimationFrame(() => el.classList.add('in'));
  const hide = () => {
    el.classList.remove('in');
    setTimeout(() => el.remove(), 350);
  };
  setTimeout(hide, action ? Math.max(duration, 5000) : duration);
  return el;
}

// ---------- Capa a pantalla completa (celebraciones, bienvenida, resumen) ----------
export function showOverlay(html, onMount, cls = '') {
  const o = $('overlay');
  o.className = `overlay ${cls}`;
  o.innerHTML = html;
  o.hidden = false;
  requestAnimationFrame(() => o.classList.add('in'));
  onMount?.(o);
  return o;
}

export function hideOverlay() {
  const o = $('overlay');
  o.classList.remove('in');
  setTimeout(() => {
    if (!o.classList.contains('in')) {
      o.hidden = true;
      o.innerHTML = '';
      dispatchEvent(new Event('sheet:closed'));
    }
  }, 300);
}

export const overlayOpen = () => !$('overlay').hidden;

/** Descarga o comparte un archivo (en iPad abre el menú Compartir: Archivos, Calendario…). */
export async function shareFile(name, text, type) {
  const file = new File([text], name, { type });
  try {
    if (navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], title: name });
      return 'shared';
    }
  } catch (e) {
    if (e.name === 'AbortError') return 'cancelled';
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  return 'downloaded';
}
