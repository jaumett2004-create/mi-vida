// Cuentas: tira con el saldo de cada una, gestor (añadir, corregir saldo, borrar) y cambios entre cuentas.
import * as M from '../state/money.js';
import { uid } from '../state/store.js';
import { esc, openSheet, toast, ask } from './dom.js';
import { ic } from './icons.js';
import { moneyArt, DRAWS } from './moneyart.js';

/** Icono de la cuenta: tu foto (logo del banco) si la pusiste; si no, su emoji. */
export function accIcon(a, cls = 'acc-img') {
  const img = M.accountImg(a);
  return img ? `<img class="${cls}" src="${img}" alt="" />` : moneyArt('acc', a);
}

/** Recorta la foto en cuadrado y la deja pequeñita (96 × 96) para que no ocupe casi nada. */
export function shrinkPhoto(file) {
  return new Promise((ok, ko) => {
    const url = URL.createObjectURL(file);
    const im = new Image();
    im.onload = () => {
      const s = Math.min(im.naturalWidth, im.naturalHeight);
      const c = document.createElement('canvas');
      c.width = c.height = 96;
      const g = c.getContext('2d');
      g.fillStyle = '#fff';
      g.fillRect(0, 0, 96, 96);
      g.drawImage(im, (im.naturalWidth - s) / 2, (im.naturalHeight - s) / 2, s, s, 0, 0, 96, 96);
      URL.revokeObjectURL(url);
      ok(c.toDataURL('image/jpeg', 0.82));
    };
    im.onerror = () => {
      URL.revokeObjectURL(url);
      ko(new Error('foto'));
    };
    im.src = url;
  });
}

const eur = (n) => `${(+n || 0).toLocaleString('es-ES', { useGrouping: 'always', minimumFractionDigits: Math.abs(n) % 1 ? 2 : 0, maximumFractionDigits: 2 })} €`;

/** Tira de cuentas para la pestaña Dinero. */
export function accountsStripHtml(state) {
  const list = M.accountsOf(state);
  if (!list.length)
    return `<button class="acc-empty" data-accounts><span>${ic('bank')}</span><span><b>Añadir tus cuentas</b></span><em>＋</em></button>`;
  return `<div class="acc-strip">
    <div class="acc-head"><span>${ic('bank')} Tus cuentas</span><b>${eur(M.totalBalance(state))}</b><button class="link" data-accounts>Gestionar</button></div>
    <div class="acc-list">${list.map((a) => `<button class="acc-card" data-accounts><span>${accIcon(a)}</span><small>${esc(a.name)}</small><b class="${M.accountBalance(state, a) < 0 ? 'neg' : ''}">${eur(M.accountBalance(state, a))}</b></button>`).join('')}
      ${list.length > 1 ? '<button class="acc-card acc-move" data-transfer><span>⇄</span><small>Mover dinero</small><b>entre cuentas</b></button>' : ''}</div></div>`;
}

/** Chips para elegir de qué cuenta sale (o a cuál entra) el dinero. Vacío si no tienes cuentas. */
export function accountChipsHtml(state, cur, attr = 'data-radio="account"') {
  const list = M.accountsOf(state);
  if (!list.length) return '';
  return `<div class="chips acc-pick" ${attr}>${list.map((a) => `<button type="button" data-v="${a.id}" data-k="acc" class="${a.id === cur ? 'on' : ''}">${accIcon(a, 'acc-img sm')} ${esc(a.name)}</button>`).join('')}</div>`;
}

export function openAccounts(app) {
  const paint = () => {
    const st = app.state;
    const list = M.accountsOf(st);
    const have = new Set(list.map((a) => a.name.toLowerCase()));
    return `<p class="note">Pon cuánto tienes ahora en cada sitio. Después, cada gasto o ingreso que apuntes en una cuenta le cambia el saldo solo.</p>
      <p class="note">${ic('camera')} Pon una foto o captura del logo de tu banco para reconocerla de un vistazo. Se queda solo en tu cuenta.</p>
      <div class="acc-rows">${list
        .map(
          (a) => `<div class="acc-row" data-id="${a.id}"><button type="button" class="acc-ic" data-icon aria-label="${M.accountImg(a) ? 'Quitar la foto' : 'Cambiar icono'}">${accIcon(a)}</button><button type="button" class="acc-ph" data-photo aria-label="Poner foto o logo">${ic('camera')}</button>
            <input data-f="name" maxlength="24" value="${esc(a.name)}" aria-label="Nombre de la cuenta" />
            <label class="acc-bal"><input data-f="balance" inputmode="decimal" value="${String(M.accountBalance(st, a)).replace('.', ',')}" aria-label="Saldo ahora" /><span>€</span></label>
            <button type="button" class="icon-btn" data-del aria-label="Borrar cuenta">✕</button></div>`,
        )
        .join('')}</div>
      <h4>Añadir</h4>
      <div class="chips">${M.ACCOUNT_SUGG.filter((x) => !have.has(x.name.toLowerCase()))
        .map((x) => `<button type="button" data-sugg="${esc(x.name)}" data-ic="">${moneyArt('acc', x)} ${esc(x.name)}</button>`)
        .join('')}<button type="button" data-sugg="" data-ic="">＋ Otra</button></div>`;
  };
  const box = openSheet({ title: `${ic('bank')} Tus cuentas`, body: `<div class="acc-man">${paint()}</div>`, submitLabel: 'Listo' , onSubmit: () => true });
  const el = box.querySelector('.acc-man');
  const repaint = () => (el.innerHTML = paint());
  el.addEventListener('change', (e) => {
    const row = e.target.closest('[data-id]');
    if (!row) return;
    const id = row.dataset.id;
    if (e.target.dataset.f === 'name' && e.target.value.trim()) app.act((st) => void (M.accountOf(st, id).name = e.target.value.trim().slice(0, 24)), { undoable: false, silent: true, label: null });
    if (e.target.dataset.f === 'balance') app.act((st) => void M.setAccountBalance(st, id, e.target.value), { undoable: false, silent: true, label: null });
  });
  el.addEventListener('click', async (e) => {
    const t = e.target.closest('button');
    if (!t) return;
    const row = t.closest('[data-id]');
    if (t.dataset.sugg !== undefined) {
      const name = t.dataset.sugg || (await ask('Nombre de la cuenta', { input: '', placeholder: 'Mi banco', ok: 'Crear', max: 24 })) || '';
      if (!name.trim()) return;
      app.act((st) => void M.addAccount(st, { name, icon: '' }, uid), { undoable: false, silent: true, label: null });
      repaint();
      el.querySelector('.acc-row:last-child [data-f=balance]')?.focus();
    } else if (row && t.dataset.photo !== undefined) {
      const id = row.dataset.id;
      const inp = document.createElement('input');
      inp.type = 'file';
      inp.accept = 'image/*';
      inp.onchange = async () => {
        const f = inp.files?.[0];
        if (!f) return;
        try {
          const img = await shrinkPhoto(f);
          app.act((st) => void (M.accountOf(st, id).img = img), { undoable: false, silent: true, label: null });
          repaint();
          toast(`${ic('camera')} Foto puesta`);
        } catch {
          toast('No he podido abrir esa foto. Prueba con otra (una captura de pantalla vale).');
        }
      };
      inp.click();
    } else if (row && t.dataset.icon !== undefined && M.accountImg(M.accountOf(app.state, row.dataset.id))) {
      if (!(await ask('¿Quitar la foto?', { text: 'Volverá a salir el dibujo.', ok: 'Quitar' }))) return;
      app.act((st) => void delete M.accountOf(st, row.dataset.id).img, { undoable: false, silent: true, label: null });
      repaint();
    } else if (row && t.dataset.icon !== undefined) {
      const a = M.accountOf(app.state, row.dataset.id);
      const next = DRAWS.acc[(DRAWS.acc.indexOf(a.draw) + 1) % DRAWS.acc.length];
      app.act((st) => void Object.assign(M.accountOf(st, a.id), { icon: '', draw: next }), { undoable: false, silent: true, label: null });
      repaint();
    } else if (row && t.dataset.del !== undefined) {
      const a = M.accountOf(app.state, row.dataset.id);
      if (!(await ask(`¿Borrar «${a.name}»?`, { text: 'Tus gastos e ingresos se quedan, pero sin cuenta.', ok: 'Borrar', danger: true }))) return;
      app.act((st) => M.deleteAccount(st, a.id), { label: `Cuenta «${esc(a.name)}» borrada` });
      repaint();
    }
  });
}

export function openTransfer(app) {
  const list = M.accountsOf(app.state);
  if (list.length < 2) return toast('Necesitas al menos dos cuentas');
  openSheet({
    title: '⇄ Mover dinero',
    body: `<label class="field">Cuánto (€)<input name="amount" inputmode="decimal" autocomplete="off" placeholder="0,00" required /></label>
      <div class="field">Desde${accountChipsHtml(app.state, list[0].id, 'data-radio="from"')}<input type="hidden" name="from" value="${list[0].id}" /></div>
      <div class="field">Hacia${accountChipsHtml(app.state, list[1].id, 'data-radio="to"')}<input type="hidden" name="to" value="${list[1].id}" /></div>
      <p class="note">No cuenta como gasto ni como ingreso: solo cambia el dinero de sitio.</p>`,
    submitLabel: 'Mover',
    onMount: (box) => {
      box.querySelectorAll('[data-radio]').forEach((g) =>
        g.addEventListener('click', (e) => {
          const b = e.target.closest('[data-v]');
          if (!b) return;
          g.querySelectorAll('[data-v]').forEach((x) => x.classList.toggle('on', x === b));
          box.querySelector(`[name=${g.dataset.radio}]`).value = b.dataset.v;
        }),
      );
      setTimeout(() => box.querySelector('[name=amount]').focus(), 250);
    },
    onSubmit: (f) => {
      let t = null;
      app.act((st) => void (t = M.transfer(st, { from: f.get('from'), to: f.get('to'), amount: f.get('amount'), date: app.day }, uid)), { label: null });
      if (!t) return toast('Revisa el importe y elige dos cuentas distintas'), false;
      const [a, b] = [M.accountOf(app.state, t.from), M.accountOf(app.state, t.to)];
      toast(`⇄ ${eur(t.amount)} de ${accIcon(a, 'acc-img sm')} ${esc(a.name)} a ${accIcon(b, 'acc-img sm')} ${esc(b.name)}`, { kind: 'ok', action: { label: 'Deshacer', onClick: () => app.undo() } });
    },
  });
}
