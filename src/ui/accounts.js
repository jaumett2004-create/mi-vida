// Cuentas: tira con el saldo de cada una, gestor (añadir, corregir saldo, borrar) y cambios entre cuentas.
import * as M from '../state/money.js';
import { uid } from '../state/store.js';
import { esc, openSheet, toast } from './dom.js';

const eur = (n) => `${(+n || 0).toLocaleString('es-ES', { useGrouping: 'always', minimumFractionDigits: Math.abs(n) % 1 ? 2 : 0, maximumFractionDigits: 2 })} €`;

/** Tira de cuentas para la pestaña Dinero. */
export function accountsStripHtml(state) {
  const list = M.accountsOf(state);
  if (!list.length)
    return `<button class="acc-empty" data-accounts><span>🏦</span><span><b>Tus cuentas</b><small>Banco, Trade Republic, efectivo… y sabrás cuánto tienes en cada una</small></span><em>＋</em></button>`;
  return `<div class="acc-strip">
    <div class="acc-head"><span>🏦 Tus cuentas</span><b>${eur(M.totalBalance(state))}</b><button class="link" data-accounts>Gestionar</button></div>
    <div class="acc-list">${list.map((a) => `<button class="acc-card" data-accounts><span>${a.icon}</span><small>${esc(a.name)}</small><b class="${M.accountBalance(state, a) < 0 ? 'neg' : ''}">${eur(M.accountBalance(state, a))}</b></button>`).join('')}
      ${list.length > 1 ? '<button class="acc-card acc-move" data-transfer><span>⇄</span><small>Mover dinero</small><b>entre cuentas</b></button>' : ''}</div></div>`;
}

/** Chips para elegir de qué cuenta sale (o a cuál entra) el dinero. Vacío si no tienes cuentas. */
export function accountChipsHtml(state, cur, attr = 'data-radio="account"') {
  const list = M.accountsOf(state);
  if (!list.length) return '';
  return `<div class="chips acc-pick" ${attr}>${list.map((a) => `<button type="button" data-v="${a.id}" data-k="acc" class="${a.id === cur ? 'on' : ''}">${a.icon} ${esc(a.name)}</button>`).join('')}</div>`;
}

export function openAccounts(app) {
  const paint = () => {
    const st = app.state;
    const list = M.accountsOf(st);
    const have = new Set(list.map((a) => a.name.toLowerCase()));
    return `<p class="note">Pon cuánto tienes ahora en cada sitio. Después, cada gasto o ingreso que apuntes en una cuenta le cambia el saldo solo.</p>
      <div class="acc-rows">${list
        .map(
          (a) => `<div class="acc-row" data-id="${a.id}"><button type="button" class="acc-ic" data-icon aria-label="Cambiar icono">${a.icon}</button>
            <input data-f="name" maxlength="24" value="${esc(a.name)}" aria-label="Nombre de la cuenta" />
            <label class="acc-bal"><input data-f="balance" inputmode="decimal" value="${String(M.accountBalance(st, a)).replace('.', ',')}" aria-label="Saldo ahora" /><span>€</span></label>
            <button type="button" class="icon-btn" data-del aria-label="Borrar cuenta">✕</button></div>`,
        )
        .join('')}</div>
      <h4>Añadir</h4>
      <div class="chips">${M.ACCOUNT_SUGG.filter((x) => !have.has(x.name.toLowerCase()))
        .map((x) => `<button type="button" data-sugg="${esc(x.name)}" data-ic="${x.icon}">${x.icon} ${esc(x.name)}</button>`)
        .join('')}<button type="button" data-sugg="" data-ic="🏦">＋ Otra</button></div>`;
  };
  const box = openSheet({ title: '🏦 Tus cuentas', body: `<div class="acc-man">${paint()}</div>`, submitLabel: 'Listo' , onSubmit: () => true });
  const el = box.querySelector('.acc-man');
  const repaint = () => (el.innerHTML = paint());
  el.addEventListener('change', (e) => {
    const row = e.target.closest('[data-id]');
    if (!row) return;
    const id = row.dataset.id;
    if (e.target.dataset.f === 'name' && e.target.value.trim()) app.act((st) => void (M.accountOf(st, id).name = e.target.value.trim().slice(0, 24)), { undoable: false, silent: true, label: null });
    if (e.target.dataset.f === 'balance') app.act((st) => void M.setAccountBalance(st, id, e.target.value), { undoable: false, silent: true, label: null });
  });
  el.addEventListener('click', (e) => {
    const t = e.target.closest('button');
    if (!t) return;
    const row = t.closest('[data-id]');
    if (t.dataset.sugg !== undefined) {
      const name = t.dataset.sugg || prompt('Nombre de la cuenta', '') || '';
      if (!name.trim()) return;
      app.act((st) => void M.addAccount(st, { name, icon: t.dataset.ic }, uid), { undoable: false, silent: true, label: null });
      repaint();
      el.querySelector('.acc-row:last-child [data-f=balance]')?.focus();
    } else if (row && t.dataset.icon !== undefined) {
      const a = M.accountOf(app.state, row.dataset.id);
      const next = M.ACCOUNT_ICONS[(M.ACCOUNT_ICONS.indexOf(a.icon) + 1) % M.ACCOUNT_ICONS.length];
      app.act((st) => void (M.accountOf(st, a.id).icon = next), { undoable: false, silent: true, label: null });
      repaint();
    } else if (row && t.dataset.del !== undefined) {
      const a = M.accountOf(app.state, row.dataset.id);
      if (!confirm(`¿Borrar la cuenta «${a.name}»? Tus gastos e ingresos se quedan, pero sin cuenta.`)) return;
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
      toast(`⇄ ${eur(t.amount)} de ${a.icon} ${esc(a.name)} a ${b.icon} ${esc(b.name)}`, { kind: 'ok', action: { label: 'Deshacer', onClick: () => app.undo() } });
    },
  });
}
