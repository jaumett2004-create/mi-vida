// «Dinero» de Halo: Mes, Cuentas, Huchas y Fijos. Los datos son los de siempre (state.money) y se guardan
// con las mismas funciones (state/money.js); las fichas de editar gasto, límite, hucha, fijo y hormiga son
// las de la pestaña de siempre (app.views.dinero). Clases con «dh-» para no chocar.
import * as M from '../../state/money.js';
import { uid } from '../../state/store.js';
import { addNewCat, openCats } from '../cats.js';
import { esc, toast, openSheet } from '../dom.js';
import { sfx, confetti } from '../fx.js';
import { buzz, RM } from '../motion.js';
import { shrinkPhoto } from '../accounts.js';
import { ic as dib } from '../icons.js';
import { catIc, incIc, moneyArt, DRAWS } from '../moneyart.js';

const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const TABS = ['Mes', 'Cuentas', 'Huchas', 'Fijos'];
const JAR = ['#ff5fd0', '#1fae62', '#ff7a1a', '#3d7bff', '#8b5cff', '#d99a2b'];
const nf = (n, d) => (+n || 0).toLocaleString('es-ES', { useGrouping: 'always', minimumFractionDigits: d && Math.round(n * 100) % 100 ? 2 : 0, maximumFractionDigits: d });
const eur = (n) => `${nf(n, 2)}\u00a0€`; // espacio «pegado»: el € nunca se queda solo en otra línea
const e0 = (n) => `${nf(Math.round(n), 0)}\u00a0€`;
const short = (d) => `${+d.slice(8, 10)} ${MES[+d.slice(5, 7) - 1].slice(0, 3)}`;
const pair = (c) => `--c1:color-mix(in srgb,${c || '#8b8fa8'} 68%,#fff);--c2:${c || '#8b8fa8'}`;
const ic = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const PLUS = '<path d="M12 6v12M6 12h12"/>';
const PEN = '<path d="M15 5l4 4L8.5 19.5H4.5v-4z"/>';
const XX = '<path d="M6 6l12 12M18 6L6 18"/>';
const FAN = [['photo', 'Foto', 0], ['color', 'Color', 30], ['adj', 'Ajustar', 60], ['del', 'Borrar', 90]];
const OPS = [
  ['in', 'Ingresar', '#5cc46e', PLUS],
  ['out', 'Gasto', '#ff5a1a', '<path d="M6 12h12"/>'],
  ['xf', 'Transferir', '#3d6bff', '<path d="M5 9h13l-3-3M19 15H6l3 3"/>'],
  ['adj', 'Ajustar', '#c97a1c', '<path d="M5 8h9M18 8h1M5 16h3M12 16h7"/><circle cx="16" cy="8" r="2"/><circle cx="10" cy="16" r="2"/>'],
];

export function mountDineroH(app) {
  const view = document.getElementById('view-dinero');
  const base = app.views.dinero; // fichas de siempre
  const root = document.createElement('div');
  root.id = 'dnh';
  view.innerHTML = '';
  view.appendChild(root);
  root.innerHTML = `
    <div class="ax-top"><b>Dinero</b><button class="ax-cb" data-plus aria-label="Apuntar un gasto">${ic(PLUS)}</button></div>
    <div class="ax-seg dh-seg" role="tablist"><i></i>${TABS.map((t, i) => `<button data-p="${i}" role="tab"${i ? '' : ' class="on"'}>${t}</button>`).join('')}</div>
    ${TABS.map((_, i) => `<div class="ax-pane${i ? '' : ' on'}" data-pane="${i}"></div>`).join('')}`;
  const q = (s) => root.querySelector(s);
  const paneEl = (i) => q(`[data-pane="${i}"]`);
  // los toques se quedan aquí: la pestaña de siempre también escucha en #view-dinero
  root.addEventListener('click', (e) => e.stopPropagation());

  let pane = 0;
  let month = M.monthOf(app.day);
  let foc = null; // categoría elegida
  let all = false; // ver todos los movimientos
  let cur = null; // cuenta elegida
  let fan = null;
  let sw = null;
  let lastPct = 0;
  const jarPct = {};
  const st = () => app.state;
  const accs = () => M.accountsOf(st());
  const accC = (a) => M.accountColor(a) || M.ACCOUNT_COLORS[Math.max(0, accs().indexOf(a)) % M.ACCOUNT_COLORS.length][0];
  const curAcc = () => accs().find((a) => a.id === cur) || accs().find((a) => a.id === M.defaultAccount(st())) || accs()[0] || null;
  const accName = (id) => (id && M.accountOf(st(), id)?.name) || '';
  /** Barra que crece desde donde estaba. */
  const grow = (el, from, to) => {
    if (!el) return;
    el.style.width = (RM ? to : from) + '%';
    if (!RM) requestAnimationFrame(() => requestAnimationFrame(() => (el.style.width = to + '%')));
  };

  // ---------- movimientos ----------
  const moves = (f) => {
    const m = st().money;
    const L = [
      ...m.expenses.map((e) => ({ id: e.id, d: e.date, acc: [e.account], cat: e.cat, t: e.note || M.catOf(e.cat, st()).name, s: M.catOf(e.cat, st()).name, i: catIc(e.cat, st()), c: M.catOf(e.cat, st()).color, v: -e.amount, at: `data-exp="${e.id}"` })),
      ...(m.incomes || []).map((e) => ({ id: e.id, d: e.date, acc: [e.account], t: e.note || M.incomeOf(e.kind).name, s: 'Ingreso', i: incIc(e.kind), c: '#5cc46e', v: e.amount, at: `data-inc="${e.id}"` })),
    ];
    return L.filter(f).sort((a, b) => b.d.localeCompare(a.d) || (b.id > a.id ? 1 : -1));
  };
  const row = (m, showAcc) => `<button class="dh-mv" ${m.at || 'disabled'} style="${pair(m.c)}"><i>${m.i}</i><span>${esc(m.t)}<small>${[m.t === m.s ? '' : esc(m.s), short(m.d), showAcc ? esc(accName(m.acc?.[0])) : ''].filter(Boolean).join(' · ')}</small></span><b class="${m.v > 0 ? 'in' : ''}">${m.v > 0 ? '+' : '−'}${eur(Math.abs(m.v))}</b></button>`;

  // ---------- Mes ----------
  function drawMes() {
    const b = M.budgetSummary(st(), month, app.day);
    const isNow = month === M.monthOf(app.day);
    const cats = b.cats.filter((c) => c.spent > 0);
    if (foc && !cats.some((c) => c.key === foc)) foc = null;
    const fc = cats.find((c) => c.key === foc);
    const mn = MES[+month.slice(5, 7) - 1];
    const inc = M.monthIncome(st(), month);
    const L = moves((m) => M.monthOf(m.d) === month && (!foc || m.cat === foc));
    const loose = !foc || foc === 'sincat' ? cats.find((c) => c.key === 'sincat')?.spent || 0 : 0;
    const h = fc ? `${e0(fc.spent)} en ${fc.name}` : isNow ? `Llevas ${e0(b.total)} este mes` : `Gastaste ${e0(b.total)} en ${mn}`;
    const lead = fc
      ? 'Toca otra vez la categoría para ver todo.'
      : b.budget
        ? b.left < 0
          ? `Te has pasado ${eur(-b.left)} del límite.`
          : isNow
            ? `Te quedan ${eur(b.left)}${b.perDay ? `: unos ${e0(Math.floor(b.perDay))} al día` : ''}.`
            : `Te sobraron ${eur(b.left)}.`
        : inc
          ? `Han entrado ${eur(inc)}.`
          : '';
    const pct = b.budget ? Math.round((b.total / b.budget) * 100) : 0;
    const N = 8;
    paneEl(0).innerHTML = `<div class="pc-2"><div class="pc-a">
      <div class="dh-mon"><button data-m="-1" aria-label="Mes anterior">‹</button><span>${mn} ${month.slice(0, 4)}</span><button data-m="1" aria-label="Mes siguiente"${isNow ? ' disabled' : ''}>›</button></div>
      <h1>${esc(h)}</h1><p class="dh-lead">${lead}</p>
      <button class="dh-lim${pct > 100 ? ' over' : ''}" data-budget>${
        b.budget
          ? `<span class="p">Límite del mes <span>${pct} %</span></span><span class="big">${eur(b.total)}<small>de ${eur(b.budget)}</small></span><span class="trk"><i></i></span>`
          : '<span class="big">Pon un límite al mes</span><span class="p">Así ves cuánto te queda cada día. <span>›</span></span>'
      }</button>
      ${
        cats.length
          ? `<div class="dh-sec">Por categorías<button data-cats aria-label="Editar categorías">Editar ›</button></div>
        <div class="dh-rio${foc ? ' f' : ''}">${cats.map((c) => `<button data-c="${c.key}" class="${c.key === foc ? 'on' : ''}" style="${pair(c.color)};--w:${Math.max(1, Math.round(c.spent))}" aria-label="${esc(c.name)}: ${eur(c.spent)}"></button>`).join('')}</div>
        <div class="dh-cats${foc ? ' f' : ''}">${cats.map((c) => `<button data-c="${c.key}" class="${c.key === foc ? 'on' : ''}" style="${pair(c.color)}"><i></i><span>${esc(c.name)}<small>${Math.round((c.spent / b.total) * 100)} %</small></span><b>${eur(c.spent)}</b></button>`).join('')}</div>`
          : ''
      }
      </div><div class="pc-b"><div class="dh-sec">Movimientos <span>${L.length || ''}</span></div>
      ${(all ? L : L.slice(0, N)).map((m) => row(m, true)).join('')}
      ${loose ? `<p class="dh-note">Hay ${eur(loose)} apuntados sin detallar en qué.</p>` : ''}
      ${!L.length && !loose ? '<p class="dh-empty">Aún no hay movimientos. Toca + para apuntar uno.</p>' : ''}
      ${L.length > N && !all ? `<button class="dh-more" data-all>Ver los ${L.length}</button>` : ''}</div></div>`;
    grow(q('.dh-trk i, .trk i'), lastPct, Math.min(100, pct));
    lastPct = Math.min(100, pct);
  }

  // ---------- Cuentas ----------
  function drawCuentas() {
    const L = accs();
    const A = curAcc();
    const old = q('.dh-acc')?.scrollLeft;
    const mo = M.monthOf(app.day);
    const spentOf = (id) => st().money.expenses.filter((e) => e.account === id && M.monthOf(e.date) === mo).reduce((s, e) => s + e.amount, 0);
    const xf = A
      ? (st().money.transfers || [])
          .filter((t) => t.from === A.id || t.to === A.id)
          .map((t) => ({ id: t.id, d: t.date, t: t.from === A.id ? `A ${accName(t.to) || 'otra cuenta'}` : `Desde ${accName(t.from) || 'otra cuenta'}`, s: 'Transferencia', i: dib('swap'), c: '#8b8fa8', v: t.from === A.id ? -t.amount : t.amount }))
      : [];
    const mv = A ? [...moves((m) => m.acc[0] === A.id), ...xf].sort((a, b) => b.d.localeCompare(a.d) || (b.id > a.id ? 1 : -1)) : [];
    paneEl(1).innerHTML = `
      <h1>${L.length ? `Tienes ${e0(M.totalBalance(st()))}` : 'Tus cuentas'}</h1>
      <p class="dh-lead">${L.length ? 'Toca una cuenta para elegirla.' : 'Añade tu banco, tu efectivo… y sabrás cuánto tienes en total.'}</p>
      <div class="dh-acc">${L.map((a) => {
        const img = M.accountImg(a);
        const o = fan === a.id;
        return `<div class="hh dh-card${a === A ? ' sel' : ''}" data-acc="${a.id}" role="button" tabindex="0" aria-pressed="${a === A}" style="${pair(accC(a))}">
          <div class="hd"><span class="lg">${img ? `<img src="${img}" alt="">` : moneyArt('acc', a)}</span><b>${esc(a.name)}</b><button class="pen${o ? ' o' : ''}" data-pen="${a.id}" aria-label="Editar ${esc(a.name)}" aria-expanded="${o}">${ic(o ? XX : PEN)}</button></div>
          <div class="fan${o ? ' o' : ''}"${o ? '' : ' inert'}>${FAN.map(([k, t, g]) => `<button class="${k}" data-fan="${k}" style="--a:${g}deg">${t}</button>`).join('')}</div>
          ${sw === a.id ? `<div class="sw">${M.ACCOUNT_COLORS.map(([c, n]) => `<button data-sw="${c}" style="background:${c}" aria-label="Color ${n}"></button>`).join('')}</div>` : ''}
          <span class="n">${nf(M.accountBalance(st(), a), 2)}<small>€</small></span><p>Gastado este mes: ${eur(spentOf(a.id))}</p></div>`;
      }).join('')}<button class="hh dh-card new" data-newacc style="--c1:#8b8fa8;--c2:#4b4e60"><b>+ Añadir cuenta</b></button></div>
      ${
        A
          ? `<div class="dh-ops">${OPS.map(([k, t, c, d]) => `<button data-op="${k}" style="${pair(c)}"${k === 'xf' && L.length < 2 ? ' disabled' : ''}><i>${ic(d)}</i>${t}</button>`).join('')}</div>
        <div class="dh-sec">Movimientos de ${esc(A.name)}</div>${mv.slice(0, 30).map((m) => row(m)).join('') || '<p class="dh-empty">Esta cuenta aún no tiene movimientos.</p>'}`
          : ''
      }`;
    if (old) q('.dh-acc').scrollLeft = old;
  }

  // ---------- Huchas ----------
  function drawHuchas() {
    const G = st().money.goals;
    paneEl(2).innerHTML = `<h1>${G.length ? `${e0(G.reduce((s, g) => s + M.goalSaved(g), 0))} ahorrados` : 'Tus huchas'}</h1>
      <p class="dh-lead">${G.length ? 'Toca una hucha para editarla.' : 'Ahorra para algo concreto: un viaje, el carnet, un colchón…'}</p>
      ${G.map((g, i) => {
        const f = M.goalInfo(g, app.day);
        return `<div class="hh dh-hu" data-goal="${g.id}" role="button" tabindex="0" style="${pair(JAR[i % JAR.length])}"><div class="hd"><b>${moneyArt('goal', g)} ${esc(g.name)}</b><span>${Math.round(f.pct * 100)} %</span></div><span class="n">${e0(f.saved)}<small> de ${e0(g.target)}</small></span><div class="bar"><i data-j="${g.id}"></i></div>${f.done ? '<p>¡Conseguida!</p>' : f.perMonth ? `<p>Con ${e0(Math.ceil(f.perMonth))} al mes llegas a tiempo.</p>` : ''}<div class="row3">${[10, 20, 50].map((n) => `<button data-add="${n}">+${n} €</button>`).join('')}<button data-other aria-label="Otra cantidad">Otra</button></div></div>`;
      }).join('')}
      <button class="dh-more" data-newgoal>+ Nueva hucha</button>`;
    for (const g of G) {
      const p = M.goalInfo(g, app.day).pct * 100;
      grow(q(`[data-j="${CSS.escape(g.id)}"]`), jarPct[g.id] ?? 0, p);
      jarPct[g.id] = p;
    }
  }

  // ---------- Fijos y gastos hormiga ----------
  function drawFijos() {
    const s = st();
    const sum = M.subsSummary(s);
    const an = M.antsSummary(s);
    const col = (x) => JAR[Math.max(0, s.money.subs.indexOf(x)) % JAR.length];
    const up = M.upcomingCharges(s, app.day, 62).slice(0, 8);
    const subs = [...s.money.subs].sort((a, b) => M.subMonthly(b) - M.subMonthly(a));
    paneEl(3).innerHTML = `<h1>${sum.count ? `Pagas ${e0(sum.month)} al mes en fijos` : 'Lo que pagas siempre'}</h1>
      <p class="dh-lead">${sum.count ? `Son ${e0(sum.year)} al año.` : 'Apunta el gimnasio, Netflix, el móvil… y verás cuánto suman.'}</p>
      ${up.length ? `<div class="dh-sec">Próximos cobros</div><div class="dh-line">${up.map(({ sub, date }) => `<button class="hh dh-ch" data-sub="${sub.id}" style="${pair(col(sub))}"><small>${date === app.day ? 'Hoy' : short(date)}</small><b>${esc(sub.name)}</b><span>${eur(sub.amount)}</span></button>`).join('')}</div>` : ''}
      <div class="pc-2"><div class="pc-a"><div class="dh-sec">Tus fijos</div>
      ${subs.map((x) => `<button class="dh-mv" data-sub="${x.id}" style="${pair(col(x))}"><i>${moneyArt('sub', x)}</i><span>${esc(x.name)}<small>${eur(x.amount)} ${x.period === 'año' ? 'al año' : 'al mes'}</small></span><b>${e0(M.subMonthly(x) * 12)}<small>al año</small></b></button>`).join('')}
      <button class="dh-more" data-newsub>+ Añadir fijo</button>
      </div><div class="pc-b"><div class="dh-sec">Gastos hormiga</div>
      <p class="dh-note">Lo pequeño que se repite: el café, el refresco… Sueltos no parecen nada; al año, sí.</p>
      ${s.money.ants.map((a, i) => `<div class="dh-mv" style="${pair(JAR[(i + 2) % JAR.length])}"><button class="tap" data-ant="${a.id}"><i>${moneyArt('ant', a)}</i><span>${esc(a.name)}<small>${eur(a.price)} · ${e0(M.antYearly(a))} al año</small></span></button><span class="stp"><button data-st="-1" data-id="${a.id}" aria-label="Menos veces">−</button><b>${a.times}<small>${{ dia: 'al día', semana: 'por sem.', mes: 'al mes' }[a.per] || ''}</small></b><button data-st="1" data-id="${a.id}" aria-label="Más veces">+</button></span></div>`).join('')}
      <button class="dh-more" data-newant>+ Añadir gasto hormiga</button>
      ${an.count ? `<div class="dh-fut">Tus gastos hormiga suman <b>${e0(an.year)} al año</b>. Si guardaras ese dinero cada mes y rindiera un 5 % al año, en 10 años tendrías unos <b>${e0(an.future)}</b>.</div>` : ''}</div></div>`;
  }

  const DRAW = [drawMes, drawCuentas, drawHuchas, drawFijos];
  const render = () => DRAW[pane]();
  function setPane(p) {
    pane = p;
    fan = sw = null;
    root.querySelectorAll('[data-pane]').forEach((x) => x.classList.toggle('on', +x.dataset.pane === p));
    root.querySelectorAll('.dh-seg button').forEach((b) => {
      b.classList.toggle('on', +b.dataset.p === p);
      b.setAttribute('aria-selected', +b.dataset.p === p);
    });
    q('.dh-seg i').style.transform = `translateX(${p * 100}%)`;
    render();
    view.scrollTo({ top: 0 });
  }

  // ---------- teclado de importes: gasto, ingreso, transferencia y ajuste ----------
  function pad(kind) {
    const L = accs();
    const A = curAcc();
    if (kind !== 'out' && !A) return;
    let v = '';
    let cat = M.catsOf(st())[0].key;
    let acc = A?.id || null;
    let to = L.find((x) => x.id !== A?.id)?.id || null;
    const bal = A ? M.accountBalance(st(), A) : 0;
    const chips = (g, list, on) => `<div class="chips dh-chips">${list.map(([k, t]) => `<button type="button" data-g="${g}" data-v="${k}" class="${k === on ? 'on' : ''}">${t}</button>`).join('')}</div>`;
    const accChips = (g, list, on) => chips(g, list.map((x) => [x.id, `${M.accountImg(x) ? '' : moneyArt('acc', x) + ' '}${esc(x.name)}`]), on);
    const title = { in: `Ingresar en ${esc(A?.name)}`, out: 'Apuntar gasto', xf: `Transferir desde ${esc(A?.name)}`, adj: `¿Cuánto tienes en ${esc(A?.name)}?` }[kind];
    const extra =
      kind === 'out'
        ? `<h5>¿En qué?</h5>${chips('cat', M.catsOf(st()).map((c) => [c.key, `${catIc(c)} ${esc(c.name)}`]), cat)}${L.length ? `<h5>¿Con qué cuenta?</h5>${accChips('acc', L, acc)}` : ''}<label class="field">Nota (opcional)<input name="note" maxlength="80" autocomplete="off" placeholder="Ej.: cena con Ana" /></label>`
        : kind === 'xf'
          ? `<h5>¿A qué cuenta?</h5>${accChips('to', L.filter((x) => x.id !== A.id), to)}`
          : kind === 'adj'
            ? `<p class="dh-note">Ahora pone ${eur(bal)}. Escribe lo que tienes de verdad y lo cuadramos.</p>`
            : '';
    openSheet({
      title,
      body: `<div class="dh-amt" aria-live="polite"></div><div class="dh-pad">${['1', '2', '3', '4', '5', '6', '7', '8', '9', ',', '0', '⌫'].map((x) => `<button type="button" data-k="${x}"${x === '⌫' ? ' aria-label="Borrar cifra"' : ''}>${x}</button>`).join('')}</div>${extra}`,
      onMount: (box) => {
        const B = box.querySelector('[type="submit"]');
        const draw = () => {
          const n = +v;
          const [a, d] = v.split('.');
          box.querySelector('.dh-amt').innerHTML = `${nf(+a || 0, 0)}${d === undefined ? '' : ',' + d}<small>€</small>`;
          const no = kind === 'xf' && n > bal;
          B.disabled = kind === 'adj' ? v === '' : !(n > 0) || no;
          B.textContent = no ? 'No tienes tanto' : { in: `Ingresar ${eur(n)}`, out: `Apuntar ${eur(n)}`, xf: `Mover ${eur(n)}`, adj: 'Ajustar saldo' }[kind];
        };
        const key = (x) => {
          if (x === '⌫') v = v.slice(0, -1);
          else if (x === ',') {
            if (!v.includes('.')) v = (v || '0') + '.';
          } else if (!((v.split('.')[1] || '').length >= 2) && v.length < 9) v = v === '0' ? x : v + x;
          draw();
        };
        box.addEventListener('click', (e) => {
          const b = e.target.closest('[data-k], [data-g]');
          if (!b) return;
          buzz(3);
          if (b.dataset.k) return key(b.dataset.k);
          b.parentElement.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
          if (b.dataset.g === 'cat') cat = b.dataset.v;
          if (b.dataset.g === 'acc') acc = b.dataset.v;
          if (b.dataset.g === 'to') to = b.dataset.v;
        });
        if (kind === 'out') addNewCat(app, box.querySelector('[data-g=cat]').parentElement, (k) => `data-g="cat" data-v="${k}"`);
        // en el ordenador, también con el teclado
        box.addEventListener('keydown', (e) => {
          if (e.target.tagName === 'INPUT') return;
          const x = e.key === 'Backspace' ? '⌫' : e.key === '.' ? ',' : e.key;
          if (/^([0-9,]|⌫)$/.test(x)) {
            e.preventDefault();
            key(x);
          }
        });
        draw();
      },
      onSubmit: (f) => {
        const n = +v;
        if (kind === 'adj' ? v === '' : !(n > 0)) return false;
        if (kind === 'xf' && (n > bal || !to)) return false;
        buzz([6, 30, 10]);
        sfx.coin?.();
        if (kind === 'out')
          app.act(
            (s) => {
              M.addExpense(s, { amount: n, cat, note: f.get('note') || '', date: app.day, account: acc }, uid);
              if (acc) s.money.lastAccount = acc;
            },
            { label: `${eur(n)} en ${esc(M.catOf(cat, st()).name)}` },
          );
        else if (kind === 'in') app.act((s) => void M.addIncome(s, { amount: n, kind: 'otros', date: app.day, account: A.id }, uid), { label: `+${eur(n)} en ${esc(A.name)}` });
        else if (kind === 'xf') app.act((s) => void M.transfer(s, { from: A.id, to, amount: n, date: app.day }, uid), { label: `${eur(n)} de ${esc(A.name)} a ${esc(accName(to))}` });
        else app.act((s) => void M.setAccountBalance(s, A.id, n), { label: `${esc(A.name)}: ${eur(n)}` });
      },
    });
  }

  function newAccount() {
    let draw = '';
    openSheet({
      title: 'Nueva cuenta',
      submitLabel: 'Añadir',
      body: `<label class="field">Nombre<input name="name" maxlength="24" required autocomplete="off" placeholder="Ej.: mi banco, efectivo…" /></label>
        <div class="field">Icono<div class="chips hb-icons"><button type="button" data-ic="" class="on">Auto</button>${DRAWS.acc.map((x) => `<button type="button" data-ic="${x}" aria-label="Dibujo: ${x}">${dib(x)}</button>`).join('')}</div></div>
        <label class="field">¿Cuánto tienes ahora? (€)<input name="bal" inputmode="decimal" autocomplete="off" placeholder="0" /></label>`,
      onMount: (box) =>
        box.addEventListener('click', (e) => {
          const b = e.target.closest('[data-ic]');
          if (!b) return;
          draw = b.dataset.ic;
          b.parentElement.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
        }),
      onSubmit: (f) => {
        const name = String(f.get('name') || '').trim();
        const bal = M.parseEuro(f.get('bal') || 0);
        if (!name) return toast('Ponle un nombre a la cuenta'), false;
        if (Number.isNaN(bal)) return toast('Escribe el saldo con números, por ejemplo 120,50'), false;
        app.act((s) => void (cur = M.addAccount(s, { name, icon: '', draw, balance: f.get('bal') || 0 }, uid)?.id || cur), { label: `${esc(name)} añadida` });
      },
    });
  }
  function askDelete(a) {
    const n = moves((m) => m.acc[0] === a.id).length;
    openSheet({
      title: `¿Borrar ${esc(a.name)}?`,
      submitLabel: 'Borrar cuenta',
      body: `<p class="dh-note">Sus ${eur(M.accountBalance(st(), a))} dejarán de contar en tu total.${n ? ` ${n === 1 ? 'Su movimiento no se borra: se queda' : `Sus ${n} movimientos no se borran: se quedan`} sin cuenta.` : ''} Podrás deshacerlo justo después.</p>`,
      onSubmit: () => {
        buzz([10, 40, 10]);
        cur = null;
        app.act((s) => void M.deleteAccount(s, a.id), { label: `${esc(a.name)} borrada` });
      },
    });
  }
  function pickPhoto(a) {
    const inp = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/*' });
    inp.onchange = async () => {
      if (!inp.files?.[0]) return;
      try {
        const img = await shrinkPhoto(inp.files[0]);
        app.act((s) => void Object.assign(M.accountOf(s, a.id) || {}, { img }), { label: `Foto puesta en ${esc(a.name)}` });
      } catch {
        toast('No he podido abrir esa foto.');
      }
    };
    inp.click();
  }

  root.addEventListener('click', (e) => {
    const t = e.target.closest('button, [data-acc], [data-goal]');
    if (!t || t.disabled) return;
    const d = t.dataset;
    buzz(5);
    if (d.p) return setPane(+d.p);
    if (d.plus !== undefined) return pad('out');
    if (d.m) return (month = M.shiftMonth(month, +d.m)), (foc = null), (all = false), drawMes();
    if (d.cats !== undefined) return openCats(app);
    if (d.budget !== undefined) return base.openBudget();
    if (d.c) return (foc = foc === d.c ? null : d.c), drawMes();
    if (d.all !== undefined) return (all = true), drawMes();
    if (d.exp) return base.openExpense(d.exp);
    if (d.inc) return base.openIncome(d.inc);
    // cuentas
    if (d.pen) return (fan = fan === d.pen ? null : d.pen), (sw = null), toggleFan();
    if (d.fan) {
      const a = M.accountOf(st(), fan);
      fan = null;
      if (!a) return drawCuentas();
      cur = a.id;
      if (d.fan === 'color') sw = a.id;
      drawCuentas();
      if (d.fan === 'photo') pickPhoto(a);
      if (d.fan === 'adj') pad('adj');
      if (d.fan === 'del') askDelete(a);
      return;
    }
    if (d.sw) {
      const id = sw;
      sw = null;
      return app.act((s) => void Object.assign(M.accountOf(s, id) || {}, { color: d.sw }), { label: 'Color cambiado' });
    }
    if (d.newacc !== undefined) return newAccount();
    if (d.op) return pad(d.op);
    if (d.acc) return (cur = d.acc), (fan = sw = null), drawCuentas();
    // huchas
    if (d.newgoal !== undefined) return base.openGoal();
    if (d.add || d.other !== undefined) {
      const id = t.closest('[data-goal]').dataset.goal;
      if (!d.add) return base.openContribute(id);
      const g = st().money.goals.find((x) => x.id === id);
      let hit = false;
      app.act((s) => void (hit = M.contribute(s, id, +d.add, app.day)?.reached), { label: `+${d.add} € en «${esc(g.name)}»` });
      sfx.coin?.();
      if (hit) {
        buzz([10, 40, 10, 40, 20]);
        confetti({ count: 160 });
      }
      return;
    }
    if (d.goal) return base.openGoal(d.goal);
    // fijos
    if (d.newsub !== undefined) return base.openSub();
    if (d.sub) return base.openSub(d.sub);
    if (d.newant !== undefined) return base.openAnt();
    if (d.ant) return base.openAnt(d.ant);
    if (d.st) {
      const a = st().money.ants.find((x) => x.id === d.id);
      const n = Math.max(1, Math.min(60, a.times + +d.st));
      if (n !== a.times) app.act((s) => void (s.money.ants.find((x) => x.id === d.id).times = n), { silent: true, undoable: false });
    }
  });
  /** Abre o cierra el abanico sin volver a pintar, para que se vea la animación. */
  function toggleFan() {
    if (q('.dh-card .sw')) drawCuentas();
    root.querySelectorAll('.dh-card[data-acc]').forEach((c) => {
      const o = c.dataset.acc === fan;
      c.querySelector('.fan').classList.toggle('o', o);
      c.querySelector('.fan').inert = !o;
      const p = c.querySelector('.pen');
      p.classList.toggle('o', o);
      p.setAttribute('aria-expanded', o);
      p.innerHTML = ic(o ? XX : PEN);
    });
  }
  root.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-acc], [data-goal]')) {
      e.preventDefault();
      e.target.click();
    }
  });

  return {
    render,
    show() {
      month = M.monthOf(app.day);
      render();
    },
  };
}
