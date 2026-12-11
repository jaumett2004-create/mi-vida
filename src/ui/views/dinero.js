// Pestaña DINERO: presupuesto del mes por categorías, gastos, huchas y suscripciones.
import { accountsStripHtml, accountChipsHtml, openAccounts, openTransfer } from '../accounts.js';
import * as M from '../../state/money.js';
import { uid } from '../../state/store.js';
import { shortDate } from '../../state/dates.js';
import { $, esc, toast, openSheet } from '../dom.js';
import { sfx, confetti } from '../fx.js';

const BLUE = '#338ced';
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const SUBS = [
  { key: 'mes', name: 'Este mes' },
  { key: 'huchas', name: 'Huchas' },
  { key: 'suscripciones', name: 'Suscripciones' },
  { key: 'hormiga', name: '🐜 Hormiga' },
];
const GOAL_ICONS = ['🐷', '✈️', '🏠', '🚗', '🎓', '🏖️', '💻', '🎁', '🛟', '💍'];
const SUB_ICONS = ['🎬', '🎵', '☁️', '📱', '🏋️', '📰', '🎮', '📦', '🔁', '✈️'];
const eur = (n) => `${(+n || 0).toLocaleString('es-ES', { useGrouping: 'always', minimumFractionDigits: Math.abs(n) % 1 ? 2 : 0, maximumFractionDigits: 2 })} €`;
const monthName = (m) => `${MESES[+m.slice(5, 7) - 1]} ${m.slice(0, 4)}`;
const num = (v) => (v === null || v === undefined || v === '' ? null : M.parseEuro(v));

export function createDinero(app) {
  const st0 = () => app.state;
  let sub = 'mes';
  let month = M.monthOf(app.day);
  const root = $('view-dinero');

  function render() {
    const st = app.state;
    const b = M.budgetSummary(st, month, app.day);
    const ss = M.subsSummary(st);
    const saved = st.money.goals.reduce((a, g) => a + M.goalSaved(g), 0);
    root.innerHTML = `
      <div class="page">
        <div class="page-head"><h2>Dinero</h2><span class="sub-title">Sube tu stat de Finanzas 💶</span></div>
        <div class="hero-row">
          <div class="hero"><span class="kicker">💸 Gastado</span><b class="hero-big">${eur(M.budgetSummary(st, M.monthOf(app.day), app.day).total)}</b><small>este mes</small></div>
          <div class="hero"><span class="kicker">🐷 Ahorrado</span><b class="hero-big">${eur(saved)}</b><small>en tus huchas</small></div>
          <div class="hero"><span class="kicker">🔁 Fijos</span><b class="hero-big">${eur(ss.month)}</b><small>al mes</small></div>
        </div>
        ${accountsStripHtml(st)}
        <div class="seg">${SUBS.map((s) => `<button data-sub="${s.key}" class="${s.key === sub ? 'on' : ''}">${s.name}</button>`).join('')}</div>
        <div class="page-body" data-body>${sub === 'mes' ? mes(b) : sub === 'huchas' ? huchas() : sub === 'hormiga' ? hormiga() : suscripciones(ss)}</div>
      </div>`;
  }

  // ---------- Este mes ----------
  function mes(b) {
    const st = app.state;
    const isNow = month === M.monthOf(app.day);
    const pct = b.budget ? Math.min(1, b.total / b.budget) : 0;
    const over = b.budget && b.total > b.budget;
    const paceTxt =
      b.pace === null || b.dayN < 5
        ? ''
        : b.pace > 1.1
          ? `<span class="bad">⚠️ Vas un ${Math.round((b.pace - 1) * 100)} % por encima del ritmo</span>`
          : b.pace < 0.9
            ? `<span class="good">👍 Vas por debajo del ritmo: bien</span>`
            : '<span>👌 Vas justo al ritmo</span>';
    const list = [
      ...st.money.expenses.filter((e) => M.monthOf(e.date) === month),
      ...(st.money.incomes || []).filter((e) => M.monthOf(e.date) === month).map((e) => ({ ...e, income: true })),
    ].sort((a, c) => c.date.localeCompare(a.date) || (c.id > a.id ? 1 : -1));
    const inc = M.monthIncome(st, month);
    return `
      <div class="m-month"><button class="icon-btn" data-month="-1" aria-label="Mes anterior">‹</button><b>${monthName(month)}</b><button class="icon-btn" data-month="1" aria-label="Mes siguiente" ${isNow ? 'disabled' : ''}>›</button></div>
      <div class="m-budget ${over ? 'over' : ''}">
        <div class="m-ring" style="--p:${pct * 100}"><span><b>${b.budget ? `${Math.round((b.total / b.budget) * 100)} %` : '—'}</b><small>del presupuesto</small></span></div>
        <div class="m-budget-main">
          <p><b class="m-big">${eur(b.total)}</b> ${b.budget ? `de ${eur(b.budget)}` : 'gastados'}</p>
          ${
            b.budget
              ? isNow
                ? b.left >= 0
                  ? `<p>Te quedan <b>${eur(b.left)}</b> · <b>${eur(b.perDay)}</b> al día durante ${b.daysLeft} días</p>`
                  : `<p class="bad">Te has pasado <b>${eur(-b.left)}</b></p>`
                : `<p>${b.left >= 0 ? `✅ Sobraron <b>${eur(b.left)}</b>` : `❌ Te pasaste <b>${eur(-b.left)}</b>`}</p>`
              : '<p class="muted">Aún no tienes presupuesto. Ponle un límite a cada categoría.</p>'
          }
          ${isNow ? `<p class="small">${paceTxt}</p>` : ''}
          <button class="btn small" data-budget>🎯 ${b.budget ? 'Editar presupuesto' : 'Crear presupuesto'}</button>
        </div>
      </div>
      ${inc ? `<div class="m-flow"><span>💰 Ingresos <b>${eur(inc)}</b></span><span>💸 Gastos <b>${eur(b.total)}</b></span><span class="${inc - b.total >= 0 ? 'good' : 'bad'}">Balance <b>${inc - b.total >= 0 ? '+' : ''}${eur(inc - b.total)}</b></span></div>` : ''}
      <div class="m-add2"><button class="btn primary" data-add>💸 Gasto</button><button class="btn" data-add-income>💰 Ingreso</button></div>
      <h4>Por categorías</h4>
      <div class="m-cats">${
        b.cats
          .map((c) => {
            const p = c.budget ? Math.min(1, c.spent / c.budget) : 0;
            const ov = c.budget && c.spent > c.budget;
            return `<button class="m-cat ${ov ? 'over' : ''}" style="--c:${c.color}" data-cat="${c.key}"><span class="m-cat-icon">${c.icon}</span><span class="m-cat-main"><span class="m-cat-top"><b>${c.name}</b><span>${eur(c.spent)}${c.budget ? ` <small>/ ${eur(c.budget)}</small>` : ''}</span></span><span class="m-cbar"><i style="width:${c.budget ? p * 100 : 100}%;${c.budget ? '' : 'opacity:.35'}"></i></span></span></button>`;
          })
          .join('') || '<p class="empty small">Aún no hay gastos este mes.</p>'
      }</div>
      <h4>Movimientos del mes</h4>
      <div class="list">${list.map(expenseRow).join('') || '<p class="empty small">Apunta tus gastos con categoría para ver en qué se va el dinero. Lo que apuntes como total en el registro de Hoy cuenta como «Sin categoría».</p>'}</div>`;
  }

  const accTag = (e) => {
    const a = e.account && M.accountOf(app.state, e.account);
    return a ? ` · ${a.icon} ${esc(a.name)}` : '';
  };

  function expenseRow(e) {
    if (e.income) {
      const t = M.incomeOf(e.kind);
      return `<div class="row" role="button" tabindex="0" data-income="${e.id}" style="--c:var(--accent)"><span class="m-row-icon">${t.icon}</span><span class="row-main"><b>${esc(e.note || t.name)}</b><small>${shortDate(e.date)} · ${t.name}${accTag(e)}</small></span><span class="tag ok">+${eur(e.amount)}</span></div>`;
    }
    const c = M.catOf(e.cat);
    return `<div class="row" role="button" tabindex="0" data-exp="${e.id}" style="--c:${c.color}"><span class="m-row-icon">${c.icon}</span><span class="row-main"><b>${esc(e.note || c.name)}</b><small>${shortDate(e.date)} · ${c.name}${accTag(e)}</small></span><span class="tag">${eur(e.amount)}</span></div>`;
  }

  function openExpense(id = null, presetCat = null) {
    const st = app.state;
    const e = id ? st.money.expenses.find((x) => x.id === id) : null;
    const cat = e?.cat || presetCat || 'comida';
    openSheet({
      title: e ? '✎ Editar gasto' : '💸 Nuevo gasto',
      body: `
        <label class="field">Importe (€)<input name="amount" inputmode="decimal" autocomplete="off" min="0" step="0.01" value="${e?.amount ?? ''}" placeholder="0,00" required /></label>
        <div class="field">Categoría<div class="chips m-cat-pick" data-radio="cat">${M.CATEGORIES.map((c) => `<button type="button" data-v="${c.key}" class="${c.key === cat ? 'on' : ''}">${c.icon} ${c.name}</button>`).join('')}</div><input type="hidden" name="cat" value="${cat}" /></div>
        ${M.accountsOf(st).length ? `<div class="field">Pagado con${accountChipsHtml(st, e ? e.account || '' : M.defaultAccount(st))}<input type="hidden" name="account" value="${e ? e.account || '' : M.defaultAccount(st) || ''}" /></div>` : ''}
        <div class="row2">
          <label class="field">Qué fue (opcional)<input name="note" maxlength="80" value="${esc(e?.note || '')}" placeholder="Ej.: Café con Ana" /></label>
          <label class="field">Día<input name="date" type="date" value="${e?.date || app.day}" max="${app.day}" /></label>
        </div>
        <p class="note">Se suma al total de gastos del día en tu registro (y te da XP de Finanzas).</p>`,
      submitLabel: e ? 'Guardar' : 'Apuntar',
      onMount: (box) => {
        box.querySelectorAll('[data-radio]').forEach((g) =>
          g.addEventListener('click', (ev) => {
            const b = ev.target.closest('[data-v]');
            if (!b) return;
            g.querySelectorAll('[data-v]').forEach((x) => x.classList.toggle('on', x === b));
            box.querySelector(`[name=${g.dataset.radio}]`).value = b.dataset.v;
          }),
        );
        setTimeout(() => box.querySelector('[name=amount]').focus(), 250);
      },
      onDelete: e ? () => app.act((s) => M.deleteExpense(s, e.id), { label: '🗑️ Gasto borrado' }) : null,
      onSubmit: (f) => {
        const amount = num(f.get('amount'));
        if (!(amount > 0)) return toast('Escribe un importe mayor que 0'), false;
        const data = { amount, cat: f.get('cat'), note: f.get('note') || '', date: f.get('date') || app.day };
        const account = f.get('account') || null;
        if (e) app.act((s) => void M.updateExpense(s, e.id, account ? { ...data, account } : data), { label: '✎ Gasto actualizado' });
        else {
          app.act((s) => {
            M.addExpense(s, { ...data, account }, uid);
            if (account) s.money.lastAccount = account;
          }, { label: `💸 ${eur(amount)} en ${M.catOf(data.cat).name}` });
          sfx.coin?.();
        }
      },
    });
  }

  function openBudget() {
    const b = app.state.money.budgets;
    openSheet({
      title: '🎯 Presupuesto mensual',
      body: `
        <p class="note">Pon cuánto quieres gastar como máximo cada mes en cada cosa. Deja en blanco lo que no quieras controlar.</p>
        <div class="m-budget-edit">${M.CATEGORIES.map((c) => `<label class="m-be" style="--c:${c.color}"><span>${c.icon} ${c.name}</span><input name="${c.key}" type="number" inputmode="decimal" min="0" step="1" value="${b[c.key] ?? ''}" placeholder="—" /><small>€</small></label>`).join('')}</div>
        <p class="m-be-total">Total: <b data-total></b></p>`,
      submitLabel: 'Guardar presupuesto',
      onMount: (box) => {
        const upd = () => (box.querySelector('[data-total]').textContent = eur([...box.querySelectorAll('.m-be input')].reduce((a, i) => a + (num(i.value) || 0), 0)));
        box.addEventListener('input', upd);
        upd();
      },
      onSubmit: (f) => {
        const next = {};
        for (const c of M.CATEGORIES) {
          const v = num(f.get(c.key));
          if (v > 0) next[c.key] = v;
        }
        app.act((s) => void (s.money.budgets = next), { label: '🎯 Presupuesto guardado' });
      },
    });
  }

  // ---------- Huchas ----------
  function huchas() {
    const goals = app.state.money.goals;
    return `
      <div class="m-goals">${goals
        .map((g) => {
          const i = M.goalInfo(g, app.day);
          return `<div class="m-goal ${i.done ? 'done' : ''}">
            <button class="m-goal-head" data-goal-edit="${g.id}"><span class="m-goal-icon">${g.icon || '🐷'}</span><span class="m-goal-main"><b>${esc(g.name)}</b><small>${i.done ? '🎉 ¡Conseguido!' : `Faltan ${eur(i.left)}${i.perMonth ? ` · ${eur(i.perMonth)} al mes hasta ${monthName(g.by)}` : ''}`}</small></span><span class="m-goal-pct">${Math.round(i.pct * 100)} %</span></button>
            <div class="m-jar"><i style="width:${i.pct * 100}%"></i></div>
            <div class="m-goal-foot"><span><b>${eur(i.saved)}</b> de ${eur(g.target)}</span><button class="btn small primary" data-goal-add="${g.id}">＋ Meter dinero</button></div>
          </div>`;
        })
        .join('')}
        <button class="m-goal new" data-goal-new><span>＋</span><b>Nueva hucha</b><small>Un viaje, el carnet, un colchón para emergencias…</small></button>
      </div>
      <p class="note">Cada día que metes dinero en una hucha ganas +${M.SAVE_XP} XP de Finanzas.</p>`;
  }

  function openGoal(id = null) {
    const g = id ? app.state.money.goals.find((x) => x.id === id) : null;
    const icon = g?.icon || '🐷';
    openSheet({
      title: g ? '✎ Editar hucha' : '🐷 Nueva hucha',
      body: `
        <label class="field">Para qué ahorras<input name="name" maxlength="40" required value="${esc(g?.name || '')}" placeholder="Ej.: Viaje a Japón" /></label>
        <div class="field">Icono<div class="chips" data-radio="icon">${GOAL_ICONS.map((x) => `<button type="button" data-v="${x}" class="${x === icon ? 'on' : ''}">${x}</button>`).join('')}</div><input type="hidden" name="icon" value="${icon}" /></div>
        <div class="row2">
          <label class="field">Objetivo (€)<input name="target" type="number" inputmode="decimal" min="1" step="1" required value="${g?.target ?? ''}" placeholder="1000" /></label>
          <label class="field">Para cuándo (opcional)<input name="by" type="month" value="${g?.by || ''}" min="${M.monthOf(app.day)}" /></label>
        </div>
        ${g ? `<p class="note">Llevas ${eur(M.goalSaved(g))} en ${g.contributions?.length || 0} aportaciones.</p>` : ''}`,
      submitLabel: g ? 'Guardar' : 'Crear hucha',
      onMount: (box) =>
        box.querySelector('[data-radio]').addEventListener('click', (ev) => {
          const b = ev.target.closest('[data-v]');
          if (!b) return;
          box.querySelectorAll('[data-radio] [data-v]').forEach((x) => x.classList.toggle('on', x === b));
          box.querySelector('[name=icon]').value = b.dataset.v;
        }),
      onDelete: g ? () => confirm(`¿Borrar la hucha «${g.name}»?`) && app.act((s) => void (s.money.goals = s.money.goals.filter((x) => x.id !== g.id)), { label: '🗑️ Hucha borrada' }) : null,
      onSubmit: (f) => {
        const name = String(f.get('name') || '').trim();
        const target = num(f.get('target'));
        if (!name || !(target > 0)) return toast('Pon un nombre y un objetivo'), false;
        const data = { name, icon: f.get('icon'), target, by: f.get('by') || null };
        if (g) app.act((s) => void Object.assign(s.money.goals.find((x) => x.id === g.id), data), { label: '✎ Hucha guardada' });
        else app.act((s) => void s.money.goals.push({ id: uid('h'), ...data, contributions: [], created: app.day }), { label: `${data.icon} Hucha «${esc(name)}» creada` });
      },
    });
  }

  function openContribute(id) {
    const g = app.state.money.goals.find((x) => x.id === id);
    const i = M.goalInfo(g, app.day);
    const sugg = [10, 20, 50, 100].filter((x) => x <= Math.max(10, i.left));
    openSheet({
      title: `${g.icon || '🐷'} Meter dinero en «${esc(g.name)}»`,
      body: `
        <label class="field">Cantidad (€)<input name="amount" inputmode="decimal" autocomplete="off" step="0.01" placeholder="0,00" required /></label>
        <div class="chips" data-quick>${sugg.map((x) => `<button type="button" data-q="${x}">${eur(x)}</button>`).join('')}${i.perMonth ? `<button type="button" data-q="${i.perMonth}">Lo del mes: ${eur(i.perMonth)}</button>` : ''}</div>
        <p class="note">Si tienes que sacar dinero, escribe la cantidad en negativo (ej.: -20).</p>`,
      submitLabel: 'Guardar',
      onMount: (box) => {
        box.querySelector('[data-quick]').addEventListener('click', (ev) => {
          const b = ev.target.closest('[data-q]');
          if (b) box.querySelector('[name=amount]').value = b.dataset.q;
        });
        setTimeout(() => box.querySelector('[name=amount]').focus(), 250);
      },
      onSubmit: (f) => {
        const a = num(f.get('amount'));
        if (!a) return toast('Escribe una cantidad'), false;
        let reached = false;
        app.act(
          (s) => {
            reached = M.contribute(s, g.id, a, app.day)?.reached;
          },
          { label: a > 0 ? `🐷 +${eur(a)} en «${esc(g.name)}»` : `Sacaste ${eur(-a)} de «${esc(g.name)}»` },
        );
        sfx.coin?.();
        if (reached) {
          confetti({ count: 160 });
          toast(`🎉 <b>¡Hucha «${esc(g.name)}» completada!</b>`, { kind: 'gold' });
        }
      },
    });
  }

  // ---------- Suscripciones ----------
  function suscripciones(ss) {
    const list = [...app.state.money.subs].sort((a, b) => M.subMonthly(b) - M.subMonthly(a));
    const up = M.upcomingCharges(app.state, app.day, 14);
    return `
      <div class="m-subs-sum"><div><small>Al mes</small><b>${eur(ss.month)}</b></div><div><small>Al año</small><b>${eur(ss.year)}</b></div><div><small>Suscripciones</small><b>${ss.count}</b></div></div>
      ${up.length ? `<h4>Próximos cobros (14 días)</h4><div class="m-upcoming">${up.map((u) => `<span><b>${shortDate(u.date)}</b> ${u.sub.icon || '🔁'} ${esc(u.sub.name)} · ${eur(u.sub.amount)}</span>`).join('')}</div>` : ''}
      <h4>Tus suscripciones</h4>
      <div class="list">${list
        .map((s) => `<div class="row" role="button" tabindex="0" data-sub-edit="${s.id}" style="--c:${BLUE}"><span class="m-row-icon">${s.icon || '🔁'}</span><span class="row-main"><b>${esc(s.name)}</b><small>${s.period === 'año' ? `${eur(s.amount)} al año · ${eur(M.subMonthly(s))}/mes` : `${eur(s.amount)} al mes`} · próximo cobro ${shortDate(M.nextCharge(s, app.day))}</small></span><span class="tag">${eur(s.amount * (s.period === 'año' ? 1 : 12))}/año</span></div>`)
        .join('')}</div>
      <button class="btn m-add" data-sub-new>＋ Añadir suscripción</button>
      <p class="note">Truco: mira la columna «al año». Lo que pagas cada mes sin darte cuenta, multiplicado por 12, a veces asusta. 😉</p>`;
  }

  // ---------- Gastos hormiga ----------
  function hormiga() {
    const st = app.state;
    const a = M.antsSummary(st);
    const list = [...st.money.ants].sort((x, y) => M.antYearly(y) - M.antYearly(x));
    const max = Math.max(1, ...list.map((x) => M.antYearly(x)));
    const have = new Set(list.map((x) => x.name.toLowerCase()));
    const ideas = M.ANT_IDEAS.filter((i) => !have.has(i.name.toLowerCase()));
    const perName = (p) => M.ANT_PER.find((x) => x.key === p)?.name || '';
    return `
      <div class="ant-hero">
        <div class="ant-hero-top"><span class="ant-emoji">🐜</span><div><small>Tus gastos hormiga</small><b>${eur(a.year)} <em>al año</em></b><span>${eur(a.month)} al mes${a.count ? ` · ${a.count} ${a.count === 1 ? 'gasto' : 'gastos'}` : ''}</span></div></div>
        ${a.year ? `<p class="ant-future">💡 Si lo ahorraras e invirtieras al 5 % durante 10 años tendrías <b>${eur(Math.round(a.future))}</b></p>` : '<p class="ant-future">Son esos gastos pequeños que se repiten: sueltos no parecen nada, pero al año suman mucho. Apunta el primero 👇</p>'}
        ${a.saving ? `<p class="ant-goal">🎯 Con tus metas de recorte ahorrarías <b>${eur(a.saving)}</b> al año</p>` : ''}
      </div>
      ${list.length ? `<div class="list ant-list">${list
        .map((x) => {
          const y = M.antYearly(x);
          const sv = M.antSaving(x);
          return `<div class="row ant-row" role="button" tabindex="0" data-ant-edit="${x.id}"><span class="m-row-icon">${x.icon || '🐜'}</span><span class="row-main"><b>${esc(x.name)}</b><small>${eur(x.price)} · ${x.times} ${x.times === 1 ? 'vez' : 'veces'} ${perName(x.per)}</small>${sv ? `<small class="ant-goal-s">🎯 Bajando a ${x.goal}: ahorras ${eur(sv)} al año</small>` : ''}<span class="ant-bar"><i style="width:${(y / max) * 100}%"></i></span></span><span class="ant-y"><b>${eur(y)}</b><small>al año</small></span></div>`;
        })
        .join('')}</div>` : ''}
      <button class="btn m-add" data-ant-new>＋ Añadir gasto hormiga</button>
      ${ideas.length ? `<h4>Ideas rápidas</h4><div class="ant-ideas">${ideas.map((i) => `<button type="button" data-ant-idea="${esc(i.name)}">${i.icon} ${esc(i.name)}</button>`).join('')}</div>` : ''}
      <p class="note">El término «gasto hormiga» viene de lo pequeño que parece cada uno… y lo mucho que se llevan entre todos. No se trata de prohibirte el café: se trata de que lo elijas sabiendo lo que cuesta. ☕</p>`;
  }

  function openAnt(id = null, idea = null) {
    const a0 = id ? app.state.money.ants.find((x) => x.id === id) : null;
    const v = a0 || idea || { name: '', icon: '☕', price: '', times: 3, per: 'semana' };
    const icon = v.icon || '☕';
    const per = v.per || 'semana';
    const live = (f) => {
      const x = { price: num(f.querySelector('[name=price]').value) || 0, times: +f.querySelector('[name=times]').value || 0, per: f.querySelector('[name=per]').value, goal: f.querySelector('[name=goal]').value };
      const sv = M.antSaving({ ...x, goal: x.goal === '' ? null : +x.goal });
      f.querySelector('[data-ant-live]').innerHTML = `Al mes <b>${eur(M.antMonthly(x))}</b> · al año <b>${eur(M.antYearly(x))}</b>${sv ? `<br/>🎯 Bajando a ${x.goal} ahorrarías <b>${eur(sv)}</b> al año` : ''}`;
    };
    openSheet({
      title: a0 ? '✎ Gasto hormiga' : '🐜 Nuevo gasto hormiga',
      body: `
        <label class="field">¿Qué es?<input name="name" maxlength="40" required value="${esc(v.name || '')}" placeholder="Ej.: Café de la máquina" /></label>
        <div class="field">Icono<div class="chips" data-radio="icon">${M.ANT_ICONS.map((x) => `<button type="button" data-v="${x}" class="${x === icon ? 'on' : ''}">${x}</button>`).join('')}</div><input type="hidden" name="icon" value="${icon}" /></div>
        <div class="row2">
          <label class="field">Precio (€)<input name="price" inputmode="decimal" autocomplete="off" required value="${v.price === '' || v.price === undefined ? '' : (+v.price).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}" placeholder="1,50" /></label>
          <label class="field">Veces<input name="times" type="number" inputmode="numeric" min="1" max="50" value="${v.times ?? 3}" required /></label>
        </div>
        <div class="field">Cada<div class="chips" data-radio="per">${M.ANT_PER.map((p) => `<button type="button" data-v="${p.key}" class="${p.key === per ? 'on' : ''}">${p.key === 'dia' ? 'Día' : p.key === 'semana' ? 'Semana' : 'Mes'}</button>`).join('')}</div><input type="hidden" name="per" value="${per}" /></div>
        <label class="field">🎯 Meta de recorte (opcional)<input name="goal" type="number" inputmode="numeric" min="0" max="50" value="${v.goal ?? ''}" placeholder="Bajar a… veces" /></label>
        <p class="ant-live" data-ant-live></p>`,
      submitLabel: a0 ? 'Guardar' : 'Añadir',
      onMount: (box) => {
        const f = box.querySelector('form');
        f.querySelectorAll('[data-radio]').forEach((grp) =>
          grp.addEventListener('click', (ev) => {
            const b = ev.target.closest('[data-v]');
            if (!b) return;
            grp.querySelectorAll('[data-v]').forEach((x) => x.classList.toggle('on', x === b));
            f.querySelector(`[name=${grp.dataset.radio}]`).value = b.dataset.v;
            live(f);
          }),
        );
        f.addEventListener('input', () => live(f));
        live(f);
      },
      onDelete: a0 ? () => app.act((s) => void (s.money.ants = s.money.ants.filter((x) => x.id !== a0.id)), { label: '🗑️ Gasto hormiga borrado' }) : null,
      onSubmit: (f) => {
        const name = String(f.get('name') || '').trim();
        const price = num(f.get('price'));
        const times = Math.round(+f.get('times'));
        if (!name || !(price > 0) || !(times > 0)) return toast('Pon qué es, el precio y cuántas veces'), false;
        const g = f.get('goal');
        const data = { name, icon: f.get('icon'), price, times, per: f.get('per'), goal: g === '' || g === null ? null : Math.max(0, Math.round(+g)) };
        if (a0) app.act((s) => void Object.assign(s.money.ants.find((x) => x.id === a0.id), data), { label: '✎ Guardado' });
        else app.act((s) => void s.money.ants.push({ id: uid('h'), ...data }), { label: `🐜 ${esc(name)}: ${eur(M.antYearly(data))} al año` });
      },
    });
  }

  function openSub(id = null) {
    const s0 = id ? app.state.money.subs.find((x) => x.id === id) : null;
    const icon = s0?.icon || '🎬';
    const period = s0?.period || 'mes';
    openSheet({
      title: s0 ? '✎ Editar suscripción' : '🔁 Nueva suscripción',
      body: `
        <label class="field">Nombre<input name="name" maxlength="40" required value="${esc(s0?.name || '')}" placeholder="Ej.: Netflix, Spotify, gimnasio…" /></label>
        <div class="field">Icono<div class="chips" data-radio="icon">${SUB_ICONS.map((x) => `<button type="button" data-v="${x}" class="${x === icon ? 'on' : ''}">${x}</button>`).join('')}</div><input type="hidden" name="icon" value="${icon}" /></div>
        <div class="row2">
          <label class="field">Precio (€)<input name="amount" inputmode="decimal" autocomplete="off" min="0" step="0.01" required value="${s0?.amount ?? ''}" placeholder="9,99" /></label>
          <div class="field">Se paga<div class="chips" data-radio="period"><button type="button" data-v="mes" class="${period === 'mes' ? 'on' : ''}">Cada mes</button><button type="button" data-v="año" class="${period === 'año' ? 'on' : ''}">Cada año</button></div><input type="hidden" name="period" value="${period}" /></div>
        </div>
        <div class="row2">
          <label class="field">Día del cobro<input name="day" type="number" inputmode="numeric" min="1" max="31" value="${s0?.day ?? +app.day.slice(8, 10)}" /></label>
          <label class="field" data-month-field ${period === 'año' ? '' : 'hidden'}>Mes del cobro<select name="month">${MESES.map((m, i) => `<option value="${i + 1}" ${(s0?.month || +app.day.slice(5, 7)) === i + 1 ? 'selected' : ''}>${m}</option>`).join('')}</select></label>
        </div>`,
      submitLabel: s0 ? 'Guardar' : 'Añadir',
      onMount: (box) =>
        box.querySelectorAll('[data-radio]').forEach((grp) =>
          grp.addEventListener('click', (ev) => {
            const b = ev.target.closest('[data-v]');
            if (!b) return;
            grp.querySelectorAll('[data-v]').forEach((x) => x.classList.toggle('on', x === b));
            box.querySelector(`[name=${grp.dataset.radio}]`).value = b.dataset.v;
            if (grp.dataset.radio === 'period') box.querySelector('[data-month-field]').hidden = b.dataset.v !== 'año';
          }),
        ),
      onDelete: s0 ? () => app.act((s) => void (s.money.subs = s.money.subs.filter((x) => x.id !== s0.id)), { label: '🗑️ Suscripción borrada' }) : null,
      onSubmit: (f) => {
        const name = String(f.get('name') || '').trim();
        const amount = num(f.get('amount'));
        if (!name || !(amount >= 0)) return toast('Pon un nombre y un precio'), false;
        const data = { name, icon: f.get('icon'), amount, period: f.get('period'), day: Math.min(31, Math.max(1, +f.get('day') || 1)), month: +f.get('month') || 1 };
        if (s0) app.act((s) => void Object.assign(s.money.subs.find((x) => x.id === s0.id), data), { label: '✎ Suscripción guardada' });
        else app.act((s) => void s.money.subs.push({ id: uid('s'), ...data }), { label: `🔁 ${esc(name)} añadida` });
      },
    });
  }

  root.addEventListener('click', (e) => {
    const t = e.target.closest('button, [data-exp], [data-sub-edit], [data-income], [data-ant-edit]');
    if (!t || t.disabled) return;
    const ds = t.dataset;
    if (ds.sub) {
      sub = ds.sub;
      return render();
    }
    if (ds.month) {
      month = M.shiftMonth(month, +ds.month);
      return render();
    }
    if (ds.add !== undefined) return openExpense();
    if (ds.accounts !== undefined) return openAccounts(app);
    if (ds.transfer !== undefined) return openTransfer(app);
    if (ds.addIncome !== undefined) return import('../quick.js').then((q) => q.quickMoney(app));
    if (ds.income) {
      const i = st0().money.incomes.find((x) => x.id === ds.income);
      if (i && confirm(`¿Borrar el ingreso de ${eur(i.amount)}${i.note ? ` (${i.note})` : ''}?`)) app.act((st) => void (st.money.incomes = st.money.incomes.filter((x) => x.id !== i.id)), { label: 'Ingreso borrado.' });
      return;
    }
    if (ds.cat) return openExpense(null, ds.cat === 'sincat' ? 'otros' : ds.cat);
    if (ds.exp) return openExpense(ds.exp);
    if (ds.budget !== undefined) return openBudget();
    if (ds.goalNew !== undefined) return openGoal();
    if (ds.goalEdit) return openGoal(ds.goalEdit);
    if (ds.goalAdd) return openContribute(ds.goalAdd);
    if (ds.antNew !== undefined) return openAnt();
    if (ds.antEdit) return openAnt(ds.antEdit);
    if (ds.antIdea) return openAnt(null, M.ANT_IDEAS.find((i) => i.name === ds.antIdea));
    if (ds.subNew !== undefined) return openSub();
    if (ds.subEdit) return openSub(ds.subEdit);
  });

  return { render, openExpense };
}
