// Categorías de gasto a tu gusto: crear una al apuntar (sin perder lo que llevas escrito), cambiarlas y quitarlas.
// Quitar una no toca los gastos que ya tenía: solo deja de salir para elegir, y se puede volver a poner.
import * as M from '../state/money.js';
import { uid } from '../state/store.js';
import { esc, toast, openSheet, closeSheet } from './dom.js';
import { catIc, DRAWS } from './moneyart.js';
import { ic } from './icons.js';
import { buzz } from './motion.js';

const COLORS = ['#ff453a', '#ff9f0a', '#ffd60a', '#a3d95b', '#30d158', '#2dd4bf', '#64d2ff', '#0a84ff', '#5e5ce6', '#bf5af2', '#ff375f', '#c4876a'];
const freeColor = (st) => COLORS.find((c) => !M.allCats(st).some((x) => x.mine && !x.off && x.color === c)) || COLORS[0];
const taken = (st, name, key) => M.allCats(st).find((c) => c.key !== key && c.name.toLowerCase() === name.toLowerCase());

/** Dibujo y color. Lo elegido queda en data-draw y data-color de la propia caja. */
const look = (draw, color) => `<div data-look data-draw="${esc(draw || '')}" data-color="${color}">
    <div class="field">Dibujo<div class="chips hb-icons">${['', ...DRAWS.cat].map((n) => `<button type="button" data-ld="${n}" class="${n === (draw || '') ? 'on' : ''}" aria-label="${n ? `Dibujo: ${n}` : 'Automático'}">${n ? ic(n) : 'Auto'}</button>`).join('')}</div></div>
    <div class="field">Color<div class="chips hb-colors">${[...new Set([color, ...COLORS])].map((c) => `<button type="button" data-lc="${c}" class="sw${c === color ? ' on' : ''}" style="--c:${c}" aria-label="Color"></button>`).join('')}</div></div></div>`;

function bindLook(box) {
  const el = box.querySelector('[data-look]');
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ld], [data-lc]');
    if (!b) return;
    e.stopPropagation();
    buzz(4);
    if (b.dataset.ld !== undefined) el.dataset.draw = b.dataset.ld;
    else el.dataset.color = b.dataset.lc;
    b.parentElement.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
  });
  return () => ({ draw: el.dataset.draw, color: el.dataset.color });
}

/** Guarda una categoría nueva. Devuelve su clave, o null si no vale (y dice por qué). */
function create(app, name, lookNow) {
  const n = String(name || '').trim().slice(0, 24);
  if (!n) return toast('Ponle un nombre a la categoría'), null;
  const same = taken(app.state, n);
  if (same && !same.off) return toast('Ya tienes una categoría con ese nombre'), null;
  if (same) return app.act((s) => M.setCat(s, same.key, { off: false }), { silent: true, label: `${esc(same.name)}: de vuelta` }), same.key;
  const id = uid('cat');
  app.act((s) => void (s.money.cats = [...(s.money.cats || []), { id, name: n, ...lookNow }]), { silent: true, label: `Categoría «${esc(n)}» creada` });
  return id;
}

/** Pone «+ Nueva» al final de los botones de categoría. `attr(clave)` da los data-* que espera cada ficha. */
export function addNewCat(app, chips, attr) {
  if (!chips) return;
  chips.insertAdjacentHTML('beforeend', '<button type="button" class="ct-new" data-ct-new aria-expanded="false">+ Nueva</button>');
  const btn = chips.lastElementChild;
  const form = document.createElement('div');
  form.className = 'ty-form ct-form';
  form.hidden = true;
  chips.after(form);
  let read = null;
  const toggle = (on) => {
    form.hidden = !on;
    btn.setAttribute('aria-expanded', on);
    if (!on) return;
    form.innerHTML = `<input class="ct-name" maxlength="24" autocomplete="off" placeholder="Ej.: Mascota" aria-label="Nombre de la categoría" />${look('', freeColor(app.state))}<button type="button" class="btn primary" data-ct-add>Crear y elegir</button>`;
    read = bindLook(form);
    setTimeout(() => form.querySelector('.ct-name').focus(), 60);
  };
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    buzz(4);
    toggle(form.hidden);
  });
  const add = () => {
    const key = create(app, form.querySelector('.ct-name').value, read());
    if (!key) return;
    toggle(false);
    const c = M.catOf(key, app.state);
    btn.insertAdjacentHTML('beforebegin', `<button type="button" ${attr(key)}>${catIc(c)} ${esc(c.name)}</button>`);
    btn.previousElementSibling.click(); // queda elegida
  };
  form.addEventListener('click', (e) => {
    e.stopPropagation();
    if (e.target.closest('[data-ct-add]')) add();
  });
  form.addEventListener('keydown', (e) => {
    e.stopPropagation(); // que no escriba en el teclado de importes ni guarde el gasto
    if (e.key !== 'Enter' || e.target.tagName !== 'INPUT') return;
    e.preventDefault();
    add();
  });
}

/** La lista de todas, para cambiarlas. */
export function openCats(app) {
  const all = M.allCats(app.state);
  const row = (c) => `<button type="button" class="pts-r" data-cat="${esc(c.key)}"><i aria-hidden="true" style="color:${c.color}">${catIc(c)}</i><span><b>${esc(c.name)}</b></span><u aria-hidden="true">›</u></button>`;
  const off = all.filter((c) => c.off);
  const box = openSheet({
    title: 'Categorías de gasto',
    footer: false,
    body: `<div class="pts"><button type="button" class="btn primary" data-new>+ Nueva categoría</button>${all.filter((c) => !c.off).map(row).join('')}${off.length ? `<p>Quitadas. Toca una para volver a ponerla.</p>${off.map(row).join('')}` : ''}</div>`,
  });
  box.querySelector('.pts').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    buzz(5);
    const c = all.find((x) => x.key === b.dataset.cat);
    if (c?.off) {
      app.act((s) => M.setCat(s, c.key, { off: false }), { label: `${esc(c.name)}: de vuelta` });
      return openCats(app);
    }
    closeSheet();
    setTimeout(() => openCat(app, c?.key || null), 260);
  });
}

function openCat(app, key) {
  const c = key ? M.catOf(key, app.state) : null;
  const back = () => setTimeout(() => openCats(app), 300);
  let read;
  openSheet({
    title: c ? 'Cambiar categoría' : 'Nueva categoría',
    submitLabel: c ? 'Guardar' : 'Crear',
    body: `<label class="field">Nombre<input name="name" maxlength="24" required autocomplete="off" value="${esc(c?.name || '')}" placeholder="Ej.: Mascota" /></label>${look(c?.draw, c?.color || freeColor(app.state))}
      ${c?.changed ? '<button type="button" class="link ct-lk" data-reset>Volver a como venía</button>' : ''}
      ${c && c.key !== 'otros' ? '<button type="button" class="link ct-lk" data-off>Quitar de la lista</button><p class="note ct-lk">Los gastos que ya tiene no se borran.</p>' : ''}`,
    onMount: (box) => {
      read = bindLook(box);
      box.querySelector('[data-reset]')?.addEventListener('click', () => {
        app.act((s) => void (s.money.cats = s.money.cats.filter((x) => x.id !== key)), { label: 'Como venía.' });
        closeSheet();
        back();
      });
      box.querySelector('[data-off]')?.addEventListener('click', () => {
        app.act((s) => M.removeCat(s, key), { label: `${esc(c.name)} quitada de la lista` });
        closeSheet();
        back();
      });
    },
    onSubmit: (f) => {
      const name = String(f.get('name') || '').trim().slice(0, 24);
      if (!c) {
        if (!create(app, name, read())) return false;
        return void back();
      }
      if (!name) return toast('Ponle un nombre a la categoría'), false;
      if (taken(app.state, name, key)) return toast('Ya tienes una categoría con ese nombre'), false;
      app.act((s) => M.setCat(s, key, { name, ...read() }), { label: `${esc(name)} guardada` });
      back();
    },
  });
}
