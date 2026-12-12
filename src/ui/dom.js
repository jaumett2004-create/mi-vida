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
    if (sheetHandlers.onSubmit(new FormData(form), form) !== false) closeSheet();
  });
  box.querySelector('[data-close]').addEventListener('click', closeSheet);
  box.querySelector('[data-delete]')?.addEventListener('click', () => {
    if (sheetHandlers?.onDelete() !== false) closeSheet();
  });
  onMount?.(box);
  return box;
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
