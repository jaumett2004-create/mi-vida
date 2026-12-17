// «Dinero» nuevo (Diseño nuevo, fase 3). Sale de la maqueta «Datum · Dinero nuevo» (docs/app/maquetas/dinero-nuevo.html).
// Solo cambia cómo se ve y se mueve: los datos son los de siempre (state.money) y las fichas para editar
// (gasto, presupuesto, hucha, fijo, capricho, cuentas) son las de la pestaña Dinero de siempre.
// Todo vive dentro de #dn2 y sus clases empiezan por «dz-» para no chocar con las de siempre.
import * as M from '../state/money.js';
import { uid } from '../state/store.js';
import { addDays, parseDay } from '../state/dates.js';
import { esc, toast } from './dom.js';
import { sfx, confetti } from './fx.js';
import { odo } from './hoy2.js';
import { Spr, RM, buzz, liquid, scrub } from './motion.js';
import { shrinkPhoto } from './accounts.js';

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const MES3 = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const WD = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const SUBS = ['mes', 'cuentas', 'huchas', 'fijos'];
const SUBN = { mes: 'Mes', cuentas: 'Cuentas', huchas: 'Huchas', fijos: 'Fijos' };
const P = {
  comida: '<path d="M6 3v7a2 2 0 0 0 2 2v9M10 3v7a2 2 0 0 1-2 2M8 3v5M17 21V3c-2.2 1-3.5 3.8-3.5 8.5H17"/>',
  super: '<path d="M3 4h2.2l2.3 11h10.2l2.1-7.8H6.4"/><circle cx="9" cy="19.5" r="1.3"/><circle cx="17" cy="19.5" r="1.3"/>',
  transporte: '<path d="M5 16.5v-4l2-5.5h10l2 5.5v4M3.5 16.5h17M7 19v-2.5M17 19v-2.5M5.5 12.5h13"/>',
  ocio: '<path d="M12 3.5l2.6 5.3 5.9.8-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.8z"/>',
  casa: '<path d="M4 11l8-7 8 7v9h-5.5v-6h-5v6H4z"/>',
  ropa: '<path d="M8.5 4L12 6l3.5-2 4.5 3-2 4-2-1v10H8V10l-2 1-2-4z"/>',
  salud: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.3a4.2 4.2 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"/>',
  estudio: '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v15H5.5A1.5 1.5 0 0 0 4 20.5zM20 5.5A1.5 1.5 0 0 0 18.5 4H13v15h5.5a1.5 1.5 0 0 1 1.5 1.5z"/>',
  suscripciones: '<path d="M4 12a8 8 0 0 1 13.7-5.6L20 8.5M20 4v4.5h-4.5M20 12a8 8 0 0 1-13.7 5.6L4 15.5M4 20v-4.5h4.5"/>',
  otros: '<path d="M4 8l8-4 8 4v9l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v9"/>',
  sincat: '<circle cx="12" cy="12" r="8.5"/><path d="M9.8 9.6a2.3 2.3 0 1 1 3.2 2.1c-.6.3-1 .8-1 1.5v.4M12 16.6v.4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  del: '<path d="M9 6h10.5v12H9l-5.5-6z"/><path d="M12.5 9.5l5 5M17.5 9.5l-5 5"/>',
  chev: '<path d="M6 9l6 6 6-6"/>',
  prev: '<path d="M15 5l-7 7 7 7"/>',
  next: '<path d="M9 5l7 7-7 7"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  in: '<path d="M12 4v12M6.5 10.5L12 16l5.5-5.5M5 20h14"/>',
  out: '<path d="M12 20V8M6.5 13.5L12 8l5.5 5.5M5 4h14"/>',
  xf: '<path d="M4 8.5h14M14.5 5l3.5 3.5-3.5 3.5M20 15.5H6M9.5 12L6 15.5 9.5 19"/>',
  adj: '<path d="M5 7h9M18 7h1M5 17h3M12 17h7"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
  pen: '<path d="M14.5 5.5l4 4L9 19H5v-4z"/>',
  cam: '<path d="M4 8h3l1.6-2.2h6.8L17 8h3v11H4z"/><circle cx="12" cy="13.2" r="3.3"/>',
  trash: '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13M10 11v5.5M14 11v5.5"/>',
  edit: '<path d="M14.5 5.5l4 4L9 19H5v-4z"/>',
};
const sv = (k) => `<svg class="dz-i" viewBox="0 0 24 24" aria-hidden="true">${P[k] || P.otros}</svg>`;
const WAVE = '<svg viewBox="0 0 120 10" preserveAspectRatio="none" aria-hidden="true"><path d="M0 5 Q15 0 30 5 T60 5 T90 5 T120 5 V10 H0z"/></svg>';
const JAR_C = ['#e24d8b', '#338ced', '#1f9d55', '#ff7a1a', '#7a5af8', '#d28e05'];
const SUB_C = ['#1f9d55', '#e24d4d', '#1db954', '#338ced', '#5ab0ff', '#b77cff', '#ff7a1a'];

const r2 = (n) => Math.round(n * 100) / 100;
const grp = (n) => String(Math.round(Math.abs(n))).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const e2 = (n) => {
  const s = Math.abs(n).toFixed(2).split('.');
  return (n < 0 ? '−' : '') + grp(+s[0]) + ',' + s[1] + ' €';
};
const e0 = (n) => (n < 0 ? '−' : '') + grp(n) + ' €';
const balStr = (v) => {
  const t = Math.abs(v).toFixed(2).split('.');
  return (v < 0 ? '−' : '') + grp(+t[0]) + ',' + t[1];
};
const monthName = (m) => MESES[+m.slice(5, 7) - 1];
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const short = (d) => `${+d.slice(8, 10)} ${MES3[+d.slice(5, 7) - 1]}`;

export function mountDinero2(app) {
  const root = document.getElementById('view-dinero');
  if (!root) return null;
  const base = () => app.views.dinero; // fichas de siempre (gasto, presupuesto, hucha…)
  let sub = 'mes';
  let month = M.monthOf(app.day);
  let foc = null; // categoría resaltada en el río
  let all = false; // «ver más» movimientos
  let cur = null; // cuenta elegida
  const add = { open: false, amt: '', cat: 'comida', split: 1, acc: null };
  const af = { kind: null, amt: '', to: null, cat: 'comida' };
  let savedFlash = 0;
  let newId = null;
  let prevBal = null; // saldo de antes (para que el número ruede)
  let menuOpen = false;
  let colorOpen = false;
  let built = false;
  let seg, sl, view;
  const jarLvl = {};
  const q = (s) => root.querySelector(s);
  const st = () => app.state;
  const visible = () => app.tab === 'dinero' && root.offsetParent !== null;

  // ---------- cuentas: color y logo ----------
  const accs = () => M.accountsOf(st());
  const accC = (a) => M.accountColor(a) || M.ACCOUNT_COLORS[Math.max(0, accs().indexOf(a)) % M.ACCOUNT_COLORS.length][0];
  const logo = (a, big) => {
    const img = M.accountImg(a);
    return `<span class="dz-logo${big ? ' big' : ''}" style="--c:${accC(a)}">${img ? `<img src="${img}" alt="" />` : `<span>${esc(a.icon || '🏦')}</span>`}</span>`;
  };
  const curAcc = () => {
    const L = accs();
    let a = L.find((x) => x.id === cur);
    if (!a) {
      a = L.find((x) => x.id === M.defaultAccount(st())) || L[0] || null;
      cur = a?.id || null;
    }
    return a;
  };

  function build() {
    built = true;
    root.innerHTML = `<div id="dn2">
      <div class="dz-seg" role="tablist" aria-label="Apartado"><i class="dz-lens" aria-hidden="true"></i>${SUBS.map((k) => `<button role="tab" data-ds="${k}">${SUBN[k]}</button>`).join('')}</div>
      <div class="dz-mon"><button data-dm="-1" aria-label="Mes anterior">${sv('prev')}</button><span class="dz-mname"></span><button data-dm="1" aria-label="Mes siguiente">${sv('next')}</button></div>
      <h2 class="dz-title"></h2>
      <p class="dz-sum"></p>
      <div class="dz-view"></div>
    </div>`;
    seg = q('.dz-seg');
    view = q('.dz-view');
    sl = liquid(seg.querySelector('.dz-lens'), 'x', { soft: true });
    scrub(seg, () => [...seg.querySelectorAll('button')], sl, { pad: 3, sel: (b) => setSub(b.dataset.ds), cancel: () => placeSeg() });
    root.addEventListener('click', onClick);
    // deslizar de lado = otro apartado
    let s0 = null;
    root.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.dz-seg,.dz-add.open,.dz-line,.dz-cats,.dz-hero,.dz-accs,.dz-form.on,.dz-to')) return;
      s0 = { x: e.clientX, y: e.clientY, id: e.pointerId };
    });
    root.addEventListener('pointerup', (e) => {
      if (!s0 || e.pointerId !== s0.id) return;
      const dx = e.clientX - s0.x;
      const dy = e.clientY - s0.y;
      s0 = null;
      if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.8) {
        const i = SUBS.indexOf(sub) + (dx < 0 ? 1 : -1);
        if (i >= 0 && i < SUBS.length) setSub(SUBS[i]);
      }
    });
    root.addEventListener('pointercancel', () => (s0 = null));
  }

  function placeSeg(now) {
    const b = seg.querySelector(`[data-ds="${sub}"]`);
    if (!b || !b.offsetWidth) return;
    sl.go(b.offsetLeft, b.offsetWidth, now);
    seg.querySelectorAll('button').forEach((x) => {
      x.classList.toggle('on', x === b);
      x.setAttribute('aria-selected', x === b);
    });
  }

  function setSub(s) {
    if (s === sub) return placeSeg();
    const dir = SUBS.indexOf(s) > SUBS.indexOf(sub) ? 1 : -1;
    sub = s;
    foc = null;
    add.open = false;
    af.kind = null;
    closeMenus();
    buzz(6);
    paint(dir);
  }

  // ---------- título ----------
  function head() {
    const s = st();
    if (sub === 'mes') {
      const b = M.budgetSummary(s, month, app.day);
      const isNow = month === M.monthOf(app.day);
      if (!isNow)
        return [`En ${monthName(month)}<br>gastaste <em><span class="hzo" data-dn></span> €</em>.`, b.total, b.budget ? (b.left >= 0 ? `✅ Sobraron <b>${e2(b.left)}</b> del presupuesto de ${e0(b.budget)}.` : `Te pasaste <b>${e2(-b.left)}</b> del presupuesto.`) : ''];
      const pace = b.pace === null || b.dayN < 3 ? '' : b.pace <= 1 ? ' Vas por debajo del ritmo 👍' : ' Vas un poco por encima del ritmo.';
      return [
        `Llevas <em><span class="hzo" data-dn></span> €</em><br>este mes.`,
        b.total,
        b.budget ? (b.left >= 0 ? `Te quedan <b>${e2(b.left)}</b> · <b>${e2(b.perDay)}</b> al día hasta el ${b.days}.${pace}` : `Te has pasado <b>${e2(-b.left)}</b> del presupuesto.`) : 'Aún no tienes presupuesto: pónselo y verás cuánto te queda cada día.',
      ];
    }
    if (sub === 'cuentas') {
      const n = accs().length;
      if (!n) return ['Tus cuentas,<br><em>todas juntas</em>.', null, 'Apunta dónde tienes el dinero (efectivo, banco, bróker…) y verás el total de un vistazo.'];
      return [`Tienes <em><span class="hzo" data-dn></span> €</em><br>entre todo.`, M.totalBalance(s), `En ${n} ${n === 1 ? 'sitio' : 'sitios'}. Toca una cuenta o desliza la tarjeta.`];
    }
    if (sub === 'huchas') {
      const g = s.money.goals;
      const t = g.reduce((a, x) => a + M.goalSaved(x), 0);
      if (!g.length) return ['Tus huchas,<br><em>para lo que quieras</em>.', null, 'Un viaje, el carnet, un colchón por si acaso… Crea la primera abajo.'];
      return [`Tienes <em><span class="hzo" data-dn></span> €</em><br>guardados.`, t, `En ${g.length} ${g.length === 1 ? 'hucha' : 'huchas'}. Toca <b>+10 €</b> o <b>+50 €</b> para meter dinero.`];
    }
    const ss = M.subsSummary(s);
    const an = M.antsSummary(s);
    return [
      `Pagas <em><span class="hzo" data-dn></span> €</em><br>al mes en fijos.`,
      ss.month,
      `Son <b>${e0(ss.year)}</b> al año.${an.count ? ` Abajo, tus <b>caprichos</b> que se repiten: bájalos con <b>−</b> y mira lo que ahorras.` : ''}`,
    ];
  }

  function paintHead() {
    const [t, n, s] = head();
    const T = q('.dz-title');
    if (T.dataset.k !== t) {
      T.dataset.k = t;
      T.innerHTML = t;
    }
    const o = T.querySelector('[data-dn]');
    if (o && n !== null) odo(o, grp(n));
    q('.dz-sum').innerHTML = s;
    const isNow = month === M.monthOf(app.day);
    const mon = q('.dz-mon');
    mon.hidden = sub !== 'mes';
    q('.dz-mname').textContent = `${cap(monthName(month))} ${month.slice(0, 4)}`;
    mon.querySelector('[data-dm="1"]').disabled = isNow;
  }

  // ---------- Mes ----------
  function mesHTML() {
    const s = st();
    const b = M.budgetSummary(s, month, app.day);
    const isNow = month === M.monthOf(app.day);
    const cats = b.cats;
    const scale = Math.max(b.budget, b.total) || 1;
    const pace = b.budget && isNow ? (b.budget * b.dayN) / b.days : null;
    const rio = `<div class="dz-rio" role="button" aria-label="Gasto por categorías">${[...M.CATEGORIES, M.NOCAT]
      .map((c) => `<i data-k="${c.key}" style="--c:${c.color}"></i>`)
      .join('')}${pace !== null ? `<b class="pace" data-t="hoy: ${e0(pace)}" style="left:${(pace / scale) * 100}%"></b>` : ''}<span class="rlab"></span></div>
      <div class="dz-rl"><span data-rl0>0 €</span><button data-budget>${b.budget ? `presupuesto ${e0(b.budget)}` : 'Poner presupuesto'}</button></div>`;
    const accTxt = add.acc ? M.accountOf(s, add.acc) : null;
    const addH = isNow
      ? `<div class="dz-add${add.open ? ' open' : ''}${savedFlash ? ' saved' : ''}">
        <button class="dz-pill" data-addopen><span class="no">${sv('plus')}Apuntar gasto</span><span class="ok">${sv('check')}Guardado</span></button>
        <div class="dz-body"><div><div class="dz-card">
          <div class="dz-ch"><span>Nuevo gasto · hoy${accTxt ? ` · <button class="dz-accpick" data-addacc>${logo(accTxt)}${esc(accTxt.name)}</button>` : ''}</span><button data-addclose aria-label="Cerrar">${sv('x')}</button></div>
          <div class="dz-amt zero" data-amt aria-live="polite"><span>0</span><small>€</small></div>
          <div class="dz-share"><span></span></div>
          <div class="dz-cats">${M.CATEGORIES.map((c) => `<button data-acat="${c.key}" style="--c:${c.color}" class="${c.key === add.cat ? 'on' : ''}">${sv(c.key)}${esc(c.name)}</button>`).join('')}</div>
          <div class="dz-split"><i class="dz-lens" aria-hidden="true"></i>${[1, 2, 3, 4].map((n) => `<button data-n="${n}">${n === 1 ? 'Solo yo' : '÷ ' + n}</button>`).join('')}</div>
          <div class="dz-keys" data-keys="add">${keys()}</div>
          <button class="dz-save" data-addsave disabled>Guardar</button>
        </div></div></div></div>`
      : '';
    const catH = cats.length
      ? cats
          .map((c) => {
            const ov = c.budget && c.spent > c.budget;
            const w = c.budget ? Math.min(100, (c.spent / c.budget) * 100) : 100;
            return `<button class="dz-cat${ov ? ' over' : ''}${foc === c.key ? ' hi' : ''}" data-cat="${c.key}" style="--c:${c.color}"><span class="dz-ico">${sv(c.key)}</span><span class="dz-mid"><span class="dz-top">${esc(c.name)}<span>${e2(c.spent)}${c.budget ? ` <small>/ ${e0(c.budget)}</small>` : ''}</span></span><span class="dz-bar"><i data-w="${w}" style="${c.budget ? '' : 'opacity:.35'}"></i></span></span></button>`;
          })
          .join('')
      : '<p class="dz-empty">Aún no hay gastos este mes.</p>';
    const L = [
      ...s.money.expenses.filter((e) => M.monthOf(e.date) === month),
      ...(s.money.incomes || []).filter((e) => M.monthOf(e.date) === month).map((e) => ({ ...e, income: true })),
    ].sort((a, c) => c.date.localeCompare(a.date) || (c.id > a.id ? 1 : -1));
    return `${rio}${addH}<p class="dz-h">Por categorías</p><div class="dz-list">${catH}</div><p class="dz-h">Movimientos <span>${L.length}</span></p>${movList(L, (x) => movRow(x))}`;
  }

  const dayName = (d) => (d === app.day ? 'Hoy' : d === addDays(app.day, -1) ? 'Ayer' : `${WD[parseDay(d).getDay()]} ${+d.slice(8, 10)}${M.monthOf(d) === month ? '' : ' de ' + monthName(M.monthOf(d))}`);
  function movList(L, row) {
    if (!L.length) return '<p class="dz-empty">Aquí saldrán tus movimientos.</p>';
    let vis = '';
    let more = '';
    let last = null;
    L.forEach((x, n) => {
      let h = '';
      if (x.date !== last || n === 6) {
        last = x.date;
        h = `<p class="dz-day">${dayName(x.date)}</p>`;
      }
      if (n < 6) vis += h + row(x, n);
      else more += h + row(x, n - 6);
    });
    const rest = L.length - 6;
    return `<div class="dz-list tight">${vis}</div>${rest > 0 ? `<div class="dz-more${all ? ' on' : ''}"><div>${more}</div></div><button class="dz-vm${all ? ' on' : ''}" data-vm>${all ? 'Ver menos' : `Ver ${rest} más`}${sv('chev')}</button>` : ''}`;
  }
  function movRow(x, k) {
    if (x.income) {
      const t = M.incomeOf(x.kind);
      return `<div class="dz-mov${x.id === newId ? ' new' : ''}" role="button" tabindex="0" data-income="${x.id}" style="--c:#1f9d55;--k:${k}"><span class="dz-ico">${sv('in')}</span><b>${esc(x.note || t.name)}<small>${t.name}</small></b><span class="pos">+${e2(x.amount)}</span></div>`;
    }
    const c = M.catOf(x.cat);
    return `<div class="dz-mov${x.id === newId ? ' new' : ''}" role="button" tabindex="0" data-exp="${x.id}" style="--c:${c.color};--k:${k}"><span class="dz-ico">${sv(c.key)}</span><b>${esc(x.note || c.name)}<small>${esc(c.name)}</small></b><span>${e2(-x.amount)}</span></div>`;
  }
  const keys = () => ['1', '2', '3', '4', '5', '6', '7', '8', '9', ',', '0', 'del'].map((k) => `<button data-k="${k}" aria-label="${k === 'del' ? 'Borrar' : k}">${k === 'del' ? sv('del') : k}</button>`).join('');

  function rioPaint(squish) {
    const R = q('.dz-rio');
    if (!R) return;
    const b = M.budgetSummary(st(), month, app.day);
    const by = Object.fromEntries(b.cats.map((c) => [c.key, c]));
    const c = foc && by[foc];
    if (foc && !c) foc = null;
    const isNow = month === M.monthOf(app.day);
    const scale = (c ? Math.max(c.budget, c.spent) : Math.max(b.budget, b.total)) || 1;
    R.classList.toggle('foc', !!c);
    R.querySelectorAll('i[data-k]').forEach((i) => {
      const me = i.dataset.k === foc;
      const sp = by[i.dataset.k]?.spent || 0;
      i.classList.toggle('fo', me);
      i.style.width = (c ? (me ? (sp / scale) * 100 : 0) : (sp / scale) * 100) + '%';
    });
    const pc = R.querySelector('.pace');
    if (pc) {
      const bud = c ? c.budget : b.budget;
      pc.hidden = !bud || !isNow;
      if (bud && isNow) {
        const pv = (bud * b.dayN) / b.days;
        pc.style.left = (pv / scale) * 100 + '%';
        pc.dataset.t = 'hoy: ' + e0(pv);
      }
    }
    R.querySelector('.rlab').textContent = c ? `${c.name} · ${e2(c.spent)}` : '';
    const rl0 = q('[data-rl0]');
    const rl1 = q('[data-budget]');
    if (c) {
      rl0.textContent = c.budget ? (c.spent > c.budget ? `te has pasado ${e2(c.spent - c.budget)}` : `te quedan ${e2(c.budget - c.spent)}`) : 'sin presupuesto';
      rl1.textContent = c.budget ? `presupuesto de ${c.name.toLowerCase()}: ${e0(c.budget)}` : 'Poner presupuesto';
    } else {
      rl0.textContent = '0 €';
      rl1.textContent = b.budget ? `presupuesto ${e0(b.budget)}` : 'Poner presupuesto';
    }
    view.querySelectorAll('.dz-cat').forEach((x) => x.classList.toggle('hi', x.dataset.cat === foc));
    if (squish && !RM) {
      R.classList.remove('squish');
      void R.offsetWidth;
      R.classList.add('squish');
    }
  }
  function focusCat(k) {
    foc = foc === k ? null : k;
    buzz(foc ? [6, 30, 6] : 5);
    rioPaint(true);
    const R = q('.dz-rio');
    const r = R.getBoundingClientRect();
    if (r.top < 70) root.scrollBy({ top: r.top - 200, behavior: RM ? 'auto' : 'smooth' });
  }

  // apuntar gasto (píldora → tarjeta)
  const amtVal = (s) => (s ? +s.replace(',', '.') : 0);
  function paintAdd(pop) {
    const el = q('[data-amt]');
    if (!el) return;
    const s = add.amt || '0';
    el.classList.toggle('zero', !add.amt);
    el.innerHTML = (pop && add.amt ? esc(s.slice(0, -1)) + `<span class="dz-pop">${esc(s.slice(-1))}</span>` : esc(s)) + '<small>€</small>';
    const v = amtVal(add.amt);
    const n = add.split;
    const sh = q('.dz-share');
    sh.classList.toggle('on', n > 1 && v > 0);
    if (n > 1 && v > 0) sh.firstElementChild.innerHTML = `Pagas <b>${e2(v)}</b> · te toca <b>${e2(v / n)}</b> · te ${n === 2 ? 'debe' : 'deben'} <b>${e2(v - v / n)}</b>`;
    const B = q('[data-addsave]');
    B.disabled = !v;
    B.textContent = v ? `Guardar ${e2(v / n)}` : 'Guardar';
  }
  let splitLens = null;
  function placeSplit(now) {
    const S = q('.dz-split');
    if (!S) return;
    const b = S.querySelector(`[data-n="${add.split}"]`);
    S.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
    if (b.offsetWidth) splitLens.go(b.offsetLeft, b.offsetWidth, now);
  }
  function bindAdd() {
    const S = q('.dz-split');
    if (!S) return;
    splitLens = liquid(S.querySelector('.dz-lens'), 'x', { soft: true });
    scrub(S, () => [...S.querySelectorAll('button')], splitLens, {
      pad: 3,
      sel: (b) => {
        add.split = +b.dataset.n;
        buzz(5);
        placeSplit();
        paintAdd();
      },
      cancel: () => placeSplit(),
    });
    if (add.open) requestAnimationFrame(() => placeSplit(true));
    paintAdd();
  }
  function typeKey(o, k, onPaint) {
    let s = o.amt;
    const no = (el) => {
      if (el) {
        el.classList.remove('no');
        void el.offsetWidth;
        el.classList.add('no');
      }
      buzz([10, 40, 10]);
    };
    if (k === 'del') s = s.slice(0, -1);
    else if (k === ',') {
      if (s.includes(',')) return no(onPaint.el());
      s = (s || '0') + ',';
    } else {
      const [i, d] = s.split(',');
      if (d !== undefined && d.length >= 2) return no(onPaint.el());
      if (d === undefined && (i || '').length >= 6) return no(onPaint.el());
      if (s === '0') s = '';
      s += k;
    }
    o.amt = s;
    buzz(3);
    onPaint.fn(k !== 'del');
  }
  function saveAdd() {
    const v = amtVal(add.amt);
    if (!(v > 0)) return;
    const n = add.split;
    const mine = r2(v / n);
    const c = M.catOf(add.cat);
    const acc = add.acc;
    const B = q('[data-addsave]');
    fly(B, `−${e2(mine)}`, c.color);
    let id = null;
    add.open = false;
    add.amt = '';
    add.split = 1;
    savedFlash = 1;
    app.act(
      (s) => {
        const e = M.addExpense(s, { amount: mine, cat: c.key, note: n > 1 ? `A medias entre ${n} (total ${e2(v)})` : '', date: app.day, account: acc }, uid);
        id = e?.id || null;
        if (acc) s.money.lastAccount = acc;
      },
      { label: `${e2(mine)} en ${esc(c.name)}` },
    );
    newId = id;
    sfx.coin?.();
    buzz([8, 40, 12]);
    setTimeout(() => {
      savedFlash = 0;
      q('.dz-add')?.classList.remove('saved');
    }, 1600);
  }
  function fly(from, text, color) {
    const T = q('.dz-title [data-dn]') || q('.dz-title');
    if (RM || !from || !T) return;
    const a = from.getBoundingClientRect();
    const b = T.getBoundingClientRect();
    const f = document.createElement('div');
    f.className = 'dz-fly';
    f.style.setProperty('--c', color);
    f.textContent = text;
    document.body.append(f);
    const x0 = a.left + a.width / 2 - 40;
    const y0 = a.top;
    const x1 = b.left + b.width / 2 - 40;
    const y1 = b.top;
    f.animate(
      [
        { transform: `translate(${x0}px,${y0}px) scale(.9)`, opacity: 0 },
        { transform: `translate(${x0}px,${y0 - 30}px) scale(1.05)`, opacity: 1, offset: 0.2 },
        { transform: `translate(${x1}px,${y1}px) scale(.6)`, opacity: 0.2 },
      ],
      { duration: 800, easing: 'cubic-bezier(.4,0,.2,1)' },
    ).onfinish = () => {
      f.remove();
      const o = q('.dz-title em');
      if (o) {
        o.classList.remove('bump');
        void o.offsetWidth;
        o.classList.add('bump');
      }
    };
  }

  // ---------- Cuentas ----------
  function cuentasHTML() {
    const L = accs();
    if (!L.length)
      return `<button class="dz-first" data-accounts><span class="dz-ico" style="--c:#338ced">${sv('plus')}</span><b>Añadir tu primera cuenta<small>Efectivo, banco, tarjeta, ahorro… con el saldo que tienes ahora.</small></b></button>`;
    const a = curAcc();
    return `<div class="dz-accs">${L.map((x) => `<button class="dz-ac${x.id === a.id ? ' on' : ''}" data-acc="${x.id}" style="--c:${accC(x)}">${logo(x)}<span><b>${esc(x.name)}</b><small>${e2(M.accountBalance(st(), x))}</small></span></button>`).join('')}<button class="dz-ac add" data-accounts>＋ Añadir</button></div>
      <div class="dz-hero" style="--c:${accC(a)}"></div>
      <div class="dz-acts">${[
        ['in', 'Ingresar', '#1f9d55'],
        ['out', 'Gasto', '#ff453a'],
        ['xf', 'Transferir', '#2f7bf6'],
      ]
        .map(([k, n, c]) => `<button data-act="${k}" style="--k:${c}" class="${af.kind === k ? 'on' : ''}"${k === 'xf' && L.length < 2 ? ' hidden' : ''}><i>${sv(k)}</i>${n}</button>`)
        .join('')}</div>
      <div class="dz-form${af.kind ? ' on' : ''}"><div><div class="dz-card">
        <div class="dz-ch"><span data-ft></span><button data-fx aria-label="Cerrar">${sv('x')}</button></div>
        <div class="dz-amt zero" data-famt aria-live="polite"><span>0</span><small>€</small></div>
        <p class="dz-note" data-fnote></p>
        <div data-fext></div>
        <div class="dz-keys" data-keys="acc">${keys()}</div>
        <button class="dz-save" data-fsave disabled>Guardar</button>
      </div></div></div>
      <p class="dz-h" data-mvt></p><div data-amv></div>`;
  }

  function accMoves(id) {
    const m = st().money;
    const L = [];
    for (const e of m.expenses) if (e.account === id) L.push({ id: e.id, date: e.date, n: e.note || M.catOf(e.cat).name, a: -e.amount, k: e.cat, exp: e.id });
    for (const i of m.incomes || []) if (i.account === id) L.push({ id: i.id, date: i.date, n: i.note || M.incomeOf(i.kind).name, a: i.amount, k: 'in', inc: i.id });
    for (const t of m.transfers || []) {
      if (t.from === id) L.push({ id: t.id, date: t.date, n: `A ${M.accountOf(st(), t.to)?.name || 'otra cuenta'}`, a: -t.amount, k: 'xf' });
      if (t.to === id) L.push({ id: t.id, date: t.date, n: `De ${M.accountOf(st(), t.from)?.name || 'otra cuenta'}`, a: t.amount, k: 'xf' });
    }
    return L.sort((x, y) => y.date.localeCompare(x.date) || (y.id > x.id ? 1 : -1));
  }

  function heroHTML(a) {
    const mo = M.monthOf(app.day);
    const mv = accMoves(a.id).filter((x) => M.monthOf(x.date) === mo);
    const inn = mv.filter((x) => x.a > 0).reduce((s, x) => s + x.a, 0);
    const out = -mv.filter((x) => x.a < 0).reduce((s, x) => s + x.a, 0);
    const L = accs();
    return `<div class="top">${logo(a, 1)}<span><b>${esc(a.name)}</b><small>${L.length > 1 ? 'Desliza ← → para otra cuenta' : 'Toca ✏️ para foto, color o ajustar'}</small></span><button class="dz-ed${menuOpen || colorOpen ? ' open' : ''}" data-ed aria-label="Editar cuenta" aria-expanded="${menuOpen}">${sv(menuOpen || colorOpen ? 'x' : 'pen')}</button></div>
      <div class="bal"><span class="hzo" data-hb></span><small>€</small></div>
      <div class="mm"><span>↓ entra ${e2(inn)}</span><span>↑ sale ${e2(out)}</span><span>este mes</span></div>
      ${L.length > 1 ? `<div class="dots">${L.map((x) => `<i class="${x.id === a.id ? 'on' : ''}"></i>`).join('')}</div>` : ''}`;
  }

  function paintHero(anim) {
    const a = curAcc();
    const H = q('.dz-hero');
    if (!a || !H) return;
    H.style.setProperty('--c', accC(a));
    H.innerHTML = heroHTML(a);
    const o = H.querySelector('[data-hb]');
    const bal = M.accountBalance(st(), a);
    const pv = prevBal !== null && prevBal.id === a.id ? prevBal.v : bal;
    odo(o, balStr(pv));
    if (pv !== bal) setTimeout(() => odo(o, balStr(bal)), 80);
    prevBal = null;
    if (anim && !RM) {
      H.classList.remove('swap');
      void H.offsetWidth;
      H.classList.add('swap');
    }
    q('[data-mvt]').textContent = `Movimientos · ${a.name}`;
    const L = accMoves(a.id);
    q('[data-amv]').innerHTML = movList(L, (x, k) => {
      const c = x.k === 'in' ? '#1f9d55' : x.k === 'xf' ? '#2f7bf6' : M.catOf(x.k).color;
      return `<div class="dz-mov${x.id === newId ? ' new' : ''}" ${x.exp ? `role="button" tabindex="0" data-exp="${x.exp}"` : x.inc ? `role="button" tabindex="0" data-income="${x.inc}"` : ''} style="--c:${c};--k:${k}"><span class="dz-ico">${sv(x.k === 'in' ? 'in' : x.k === 'xf' ? 'xf' : x.k)}</span><b>${esc(x.n)}<small>${short(x.date)}</small></b><span class="${x.a > 0 ? 'pos' : ''}">${x.a > 0 ? '+' : ''}${e2(x.a)}</span></div>`;
    });
  }

  function selAcc(id, scroll) {
    if (id === cur) return;
    closeMenus();
    cur = id;
    buzz(6);
    view.querySelectorAll('.dz-ac[data-acc]').forEach((b) => b.classList.toggle('on', b.dataset.acc === id));
    if (scroll) view.querySelector(`.dz-ac[data-acc="${id}"]`)?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: RM ? 'auto' : 'smooth' });
    if (af.kind) {
      if (af.to === id) af.to = accs().find((x) => x.id !== id)?.id || null;
      paintForm();
    }
    paintHero(true);
  }

  function heroSwipe() {
    const H = q('.dz-hero');
    if (!H) return;
    let s = null;
    H.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      s = { x: e.clientX, y: e.clientY, id: e.pointerId, go: 0 };
    });
    H.addEventListener('pointermove', (e) => {
      if (!s || e.pointerId !== s.id) return;
      const dx = e.clientX - s.x;
      const dy = e.clientY - s.y;
      if (!s.go) {
        if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * 1.3) {
          s.go = 1;
          try {
            H.setPointerCapture(e.pointerId);
          } catch {}
          H.classList.add('drag');
        } else if (Math.abs(dy) > 10) {
          s = null;
          return;
        } else return;
      }
      const L = accs();
      const i = L.findIndex((x) => x.id === cur);
      const edge = (dx > 0 && i === 0) || (dx < 0 && i === L.length - 1);
      H.style.transform = `translateX(${edge ? dx * 0.25 : dx}px) rotate(${dx * 0.012}deg)`;
    });
    const end = (e) => {
      if (!s || e.pointerId !== s.id) return;
      const go = s.go;
      const dx = e.clientX - s.x;
      s = null;
      if (!go) return;
      H.classList.remove('drag');
      const L = accs();
      const i = L.findIndex((x) => x.id === cur);
      const j = i + (dx < 0 ? 1 : -1);
      if (Math.abs(dx) < 60 || j < 0 || j >= L.length) {
        H.style.transform = '';
        if (Math.abs(dx) >= 60) buzz([10, 40, 10]);
        return;
      }
      const d = dx < 0 ? -1 : 1;
      H.style.transform = `translateX(${d * 110}%) rotate(${d * 4}deg)`;
      H.style.opacity = '0';
      setTimeout(
        () => {
          H.classList.add('drag');
          H.style.transform = `translateX(${-d * 60}%)`;
          void H.offsetWidth;
          H.classList.remove('drag');
          selAcc(L[j].id, true);
          H.style.transform = '';
          H.style.opacity = '';
        },
        RM ? 0 : 200,
      );
    };
    H.addEventListener('pointerup', end);
    H.addEventListener('pointercancel', end);
  }

  // formulario de la cuenta: ingresar · gasto · transferir · ajustar
  const fv = () => amtVal(af.amt);
  function setAct(k) {
    af.kind = af.kind === k ? null : k;
    af.amt = '';
    af.to = accs().find((x) => x.id !== cur)?.id || null;
    buzz(8);
    view.querySelectorAll('[data-act]').forEach((b) => b.classList.toggle('on', b.dataset.act === af.kind));
    q('.dz-form').classList.toggle('on', !!af.kind);
    if (af.kind) {
      paintForm();
      setTimeout(() => {
        const F = q('.dz-form');
        const r = F.getBoundingClientRect();
        if (r.bottom > innerHeight - 100) root.scrollBy({ top: r.bottom - innerHeight + 120, behavior: RM ? 'auto' : 'smooth' });
      }, 350);
    }
  }
  function paintForm(pop) {
    const a = curAcc();
    const k = af.kind;
    if (!k || !a) return;
    const v = fv();
    const bal = M.accountBalance(st(), a);
    q('[data-ft]').textContent = { in: `Ingresar en ${a.name}`, out: `Gasto con ${a.name}`, xf: `Transferir desde ${a.name}`, adj: `¿Cuánto tienes ahora en ${a.name}?` }[k];
    const el = q('[data-famt]');
    const s = af.amt || '0';
    el.classList.toggle('zero', !af.amt);
    el.innerHTML = (pop && af.amt ? esc(s.slice(0, -1)) + `<span class="dz-pop">${esc(s.slice(-1))}</span>` : esc(s)) + '<small>€</small>';
    const N = q('[data-fnote]');
    const to = M.accountOf(st(), af.to);
    if (k === 'adj') N.innerHTML = !af.amt ? `Ahora pone <b>${e2(bal)}</b>. Escribe lo que tienes de verdad.` : v === bal ? 'Ya cuadra 👌' : `El saldo pasará de <b>${e2(bal)}</b> a <b>${e2(v)}</b>`;
    else if (k === 'xf') N.innerHTML = v > bal ? `En ${esc(a.name)} solo hay <b>${e2(bal)}</b>` : v && to ? `${esc(a.name)} se queda en <b>${e2(bal - v)}</b> · ${esc(to.name)} en <b>${e2(M.accountBalance(st(), to) + v)}</b>` : 'Elige a qué cuenta va';
    else if (k === 'in') N.innerHTML = v ? `Te quedarás con <b>${e2(bal + v)}</b>` : '';
    else N.innerHTML = v ? `Te quedarán <b>${e2(bal - v)}</b>` : '';
    const X = q('[data-fext]');
    const want = k + (k === 'xf' ? cur : '');
    if (X.dataset.k !== want) {
      X.dataset.k = want;
      X.innerHTML =
        k === 'xf'
          ? `<div class="dz-to">${accs()
              .filter((x) => x.id !== cur)
              .map((x) => `<button data-to="${x.id}" style="--c:${accC(x)}" class="${x.id === af.to ? 'on' : ''}">${logo(x)}${esc(x.name)}</button>`)
              .join('')}</div>`
          : k === 'out'
            ? `<div class="dz-cats">${M.CATEGORIES.map((c) => `<button data-fcat="${c.key}" style="--c:${c.color}" class="${c.key === af.cat ? 'on' : ''}">${sv(c.key)}${esc(c.name)}</button>`).join('')}</div>`
            : '';
    }
    const B = q('[data-fsave]');
    B.className = 'dz-save ' + { in: 'g', out: '', xf: 'b', adj: 'n' }[k];
    B.disabled = k === 'adj' ? !af.amt || v === bal : !v || (k === 'xf' && (v > bal || !to));
    B.textContent = k === 'xf' && v > bal ? 'No tienes tanto' : !v && k !== 'adj' ? 'Guardar' : { in: `Ingresar ${e2(v)}`, out: `Apuntar ${e2(v)}`, xf: `Mover ${e2(v)}`, adj: 'Ajustar saldo' }[k];
  }
  function saveForm() {
    const a = curAcc();
    const k = af.kind;
    const v = fv();
    if (!a || !k) return;
    const name = a.name;
    prevBal = { id: a.id, v: M.accountBalance(st(), a) };
    let id = null;
    const to = af.to;
    const cat = af.cat;
    af.kind = null;
    af.amt = '';
    if (k === 'in')
      app.act(
        (s) => {
          id = M.addIncome(s, { amount: v, kind: 'otros', date: app.day, account: a.id }, uid)?.id;
        },
        { label: `+${e2(v)} en ${esc(name)}` },
      );
    else if (k === 'out')
      app.act(
        (s) => {
          id = M.addExpense(s, { amount: v, cat, date: app.day, account: a.id }, uid)?.id;
          s.money.lastAccount = a.id;
        },
        { label: `${e2(v)} en ${esc(M.catOf(cat).name)} con ${esc(name)}` },
      );
    else if (k === 'xf') {
      const tn = M.accountOf(st(), to)?.name || '';
      const chip = view.querySelector(`.dz-ac[data-acc="${to}"]`);
      flyTo(q('[data-fsave]'), chip, `${e2(v)}`, accC(a));
      app.act(
        (s) => {
          id = M.transfer(s, { from: a.id, to, amount: v, date: app.day }, uid)?.id;
        },
        { label: `${e2(v)} de ${esc(name)} a ${esc(tn)}` },
      );
    } else if (k === 'adj') app.act((s) => void M.setAccountBalance(s, a.id, v), { label: `Saldo de ${esc(name)}: ${e2(v)}` });
    newId = id;
    sfx.coin?.();
    buzz([8, 40, 12]);
  }
  function flyTo(from, to, text, color) {
    if (RM || !from || !to) return;
    const a = from.getBoundingClientRect();
    const f = document.createElement('div');
    f.className = 'dz-fly';
    f.style.setProperty('--c', color);
    f.textContent = text;
    document.body.append(f);
    requestAnimationFrame(() => {
      const t = (view.querySelector(`.dz-ac[data-acc="${to.dataset.acc}"]`) || to).getBoundingClientRect();
      f.animate(
        [
          { transform: `translate(${a.left + a.width / 2 - 40}px,${a.top}px) scale(.9)`, opacity: 0 },
          { transform: `translate(${a.left + a.width / 2 - 40}px,${a.top - 40}px) scale(1.05)`, opacity: 1, offset: 0.25 },
          { transform: `translate(${t.left + t.width / 2 - 40}px,${t.top + 6}px) scale(.55)`, opacity: 0.3 },
        ],
        { duration: 850, easing: 'cubic-bezier(.4,0,.2,1)' },
      ).onfinish = () => {
        f.remove();
        const c = view.querySelector(`.dz-ac[data-acc="${to.dataset.acc}"]`);
        if (c) {
          c.classList.remove('hit');
          void c.offsetWidth;
          c.classList.add('hit');
        }
      };
    });
  }

  // ✏️ abanico: Foto · Color · Ajustar · Borrar
  function layer() {
    let L = document.getElementById('dz-layer');
    if (L) return L;
    document.body.insertAdjacentHTML(
      'beforeend',
      `<div id="dz-layer"><div class="dz-shade"></div><div class="dz-mf" aria-hidden="true"></div><div class="dz-cf" aria-hidden="true"></div><div class="dz-del" role="dialog" aria-modal="true" aria-label="Borrar cuenta"></div></div>`,
    );
    L = document.getElementById('dz-layer');
    L.querySelector('.dz-shade').addEventListener('click', () => closeMenus());
    L.querySelector('.dz-mf').addEventListener('click', (e) => {
      const b = e.target.closest('[data-k]');
      if (!b) return;
      const k = b.dataset.k;
      if (k === 'close') return closeMenus();
      if (k === 'foto') {
        closeMenus();
        return pickPhoto();
      }
      if (k === 'color') {
        setMenu(false, true);
        return setTimeout(() => setColor(true), RM ? 0 : 180);
      }
      if (k === 'adj') {
        closeMenus();
        if (af.kind !== 'adj') setAct('adj');
        return;
      }
      setMenu(false, true);
      setTimeout(() => askDel(true), RM ? 0 : 180);
    });
    L.querySelector('.dz-cf').addEventListener('click', (e) => {
      const b = e.target.closest('[data-c]');
      if (b) pickColor(b.dataset.c, b.dataset.n);
    });
    L.querySelector('.dz-del').addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.k === 'no') {
        askDel(false);
        buzz(4);
      } else doDel();
    });
    return L;
  }
  function anchor(el) {
    const E = q('[data-ed]');
    if (!E) return false;
    const r = E.getBoundingClientRect();
    el.style.left = r.left + r.width / 2 + 'px';
    el.style.top = r.top + r.height / 2 + 'px';
    return true;
  }
  function edBtn(open) {
    const E = q('[data-ed]');
    if (!E) return;
    E.classList.toggle('open', open);
    E.setAttribute('aria-expanded', open);
    E.innerHTML = sv(open ? 'x' : 'pen');
  }
  function setMenu(v, keepShade) {
    const L = layer();
    const F = L.querySelector('.dz-mf');
    menuOpen = v;
    edBtn(v || colorOpen);
    if (v) {
      if (!anchor(F)) return;
      const it = [
        ['foto', 'cam', 'Foto'],
        ['color', null, 'Color'],
        ['adj', 'adj', 'Ajustar'],
        ['del', 'trash', 'Borrar'],
      ];
      F.innerHTML =
        it
          .map(([k, ic, n], i) => {
            const ang = ((112 + i * 48) * Math.PI) / 180;
            return `<button class="mi${k === 'del' ? ' red' : ''}" data-k="${k}" aria-label="${n}" style="--x:${(Math.cos(ang) * 98).toFixed(1)}px;--y:${(Math.sin(ang) * 98).toFixed(1)}px"><span>${ic ? sv(ic) : '<i class="dz-cc"></i>'}</span><em>${n}</em></button>`;
          })
          .join('') + `<button class="mc" data-k="close" aria-label="Cerrar">${sv('x')}</button>`;
      void F.offsetWidth;
    }
    [...F.querySelectorAll('.mi')].forEach((s, i, a) => (s.style.transitionDelay = (v ? i * 45 : (a.length - 1 - i) * 25) + 'ms'));
    F.classList.toggle('on', v);
    F.setAttribute('aria-hidden', !v);
    if (!keepShade) L.querySelector('.dz-shade').classList.toggle('on', v);
    buzz(v ? 6 : 4);
  }
  function setColor(v) {
    const L = layer();
    const F = L.querySelector('.dz-cf');
    colorOpen = v;
    edBtn(v || menuOpen);
    const a = curAcc();
    if (v && a) {
      if (!anchor(F)) return;
      const C = M.ACCOUNT_COLORS;
      const n = C.length;
      F.innerHTML = C.map(([c, nm], i) => {
        const ang = ((100 + (i * 160) / (n - 1)) * Math.PI) / 180;
        return `<button class="dz-swc${c === accC(a) ? ' cur' : ''}" data-c="${c}" data-n="${nm}" aria-label="${nm}" style="--s:${c};--x:${(Math.cos(ang) * 104).toFixed(1)}px;--y:${(Math.sin(ang) * 104).toFixed(1)}px"></button>`;
      }).join('');
      void F.offsetWidth;
    }
    [...F.children].forEach((s, i, all) => (s.style.transitionDelay = (v ? i * 35 : (all.length - 1 - i) * 20) + 'ms'));
    F.classList.toggle('on', v);
    F.setAttribute('aria-hidden', !v);
    L.querySelector('.dz-shade').classList.toggle('on', v);
    buzz(v ? 6 : 4);
  }
  function closeMenus() {
    const L = document.getElementById('dz-layer');
    if (!L) return;
    if (menuOpen) setMenu(false);
    if (colorOpen) setColor(false);
    askDel(false);
    L.querySelector('.dz-shade').classList.remove('on');
  }
  function pickColor(c, nm) {
    const a = curAcc();
    setColor(false);
    if (!a || c === accC(a)) return;
    buzz([6, 30, 10]);
    const H = q('.dz-hero');
    const E = q('[data-ed]');
    const fin = () => {
      const id = a.id;
      app.act(
        (s) => {
          const x = M.accountOf(s, id);
          if (x) x.color = c;
        },
        { label: null },
      );
      toast(`${esc(a.name)} ahora es ${nm}`);
    };
    if (RM || !H || !E) return fin();
    const B = E.getBoundingClientRect();
    const R = H.getBoundingClientRect();
    const sp = document.createElement('i');
    sp.className = 'dz-spill';
    sp.style.cssText = `--n:${c};--bx:${B.left + B.width / 2 - R.left}px;--by:${B.top + B.height / 2 - R.top}px`;
    H.prepend(sp);
    setTimeout(() => {
      void sp.offsetWidth;
      sp.classList.add('go');
    }, 220);
    setTimeout(fin, 1100);
  }
  function pickPhoto() {
    const a = curAcc();
    if (!a) return;
    const inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = 'image/*';
    inp.onchange = async () => {
      const f = inp.files && inp.files[0];
      if (!f) return;
      try {
        const img = await shrinkPhoto(f);
        app.act(
          (s) => {
            const x = M.accountOf(s, a.id);
            if (x) x.img = img;
          },
          { label: '📷 Logo puesto' },
        );
        buzz([6, 30, 8]);
      } catch {
        toast('No he podido abrir esa foto.');
      }
    };
    inp.click();
  }
  function askDel(v) {
    const L = document.getElementById('dz-layer');
    if (!L) return;
    const C = L.querySelector('.dz-del');
    if (!v) {
      if (C.classList.contains('on')) {
        C.classList.remove('on');
        if (!menuOpen && !colorOpen) L.querySelector('.dz-shade').classList.remove('on');
      }
      return;
    }
    const a = curAcc();
    if (!a) return;
    const n = st().money.expenses.filter((e) => e.account === a.id).length + (st().money.incomes || []).filter((e) => e.account === a.id).length;
    C.innerHTML = `<div class="dx">${logo(a, 1)}</div><b>¿Borrar ${esc(a.name)}?</b><p>Su saldo de <strong>${e2(M.accountBalance(st(), a))}</strong> deja de contar en tu total.${n ? ` Sus ${n} movimientos no se borran: se quedan sin cuenta.` : ''} Podrás deshacerlo justo después.</p><div class="db"><button data-k="no">Cancelar</button><button data-k="si" class="red">${sv('trash')} Borrar</button></div>`;
    C.style.setProperty('--c', accC(a));
    L.querySelector('.dz-shade').classList.add('on');
    void C.offsetWidth;
    C.classList.add('on');
    buzz([8, 40, 8]);
  }
  function doDel() {
    const a = curAcc();
    askDel(false);
    if (!a) return;
    buzz([12, 50, 20]);
    const L = accs();
    const i = L.indexOf(a);
    const chip = view.querySelector(`.dz-ac[data-acc="${a.id}"]`);
    const H = q('.dz-hero');
    const fin = () => {
      cur = L[i - 1]?.id || L[i + 1]?.id || null;
      app.act((s) => void M.deleteAccount(s, a.id), { label: `${esc(a.name)} borrada` });
    };
    if (RM) return fin();
    chip?.classList.add('gone');
    H?.classList.add('gone');
    setTimeout(fin, 480);
  }

  // ---------- Huchas ----------
  function huchasHTML() {
    const g = st().money.goals;
    const odd = g.length % 2 === 1;
    const jars = g
      .map((x, i) => {
        const inf = M.goalInfo(x, app.day);
        return `<div class="dz-jar${odd && i === g.length - 1 ? ' wide' : ''}${inf.done ? ' full' : ''}" data-goal="${x.id}" style="--c:${JAR_C[i % JAR_C.length]}"><button class="jar" data-goal-edit="${x.id}" aria-label="Editar ${esc(x.name)}"><i class="dz-lvl">${WAVE}</i><span class="jic">${esc(x.icon || '🐷')}</span></button><div><button class="jt" data-goal-edit="${x.id}"><b>${esc(x.name)}</b></button><span class="jn"><span class="hzo" data-jn></span><small>de ${e0(x.target)}</small></span><span class="jp">${inf.done ? '¡Llena! 🎉' : `${Math.round(inf.pct * 100)} % · faltan ${e0(inf.left)}${inf.perMonth ? ` · ${e0(inf.perMonth)}/mes` : ''}`}</span><div class="jb"><button data-add="10">+10 €</button><button data-add="50">+50 €</button><button data-goal-add="${x.id}" aria-label="Otra cantidad">…</button></div></div></div>`;
      })
      .join('');
    const mo = M.monthOf(app.day);
    const L = [];
    g.forEach((x, i) =>
      (x.contributions || []).forEach((c, k) => {
        if (M.monthOf(c.date) === mo) L.push({ x, c, i, k });
      }),
    );
    L.sort((a, b) => b.c.date.localeCompare(a.c.date) || b.k - a.k);
    return `<div class="dz-jars">${jars}<button class="dz-jar new${odd ? '' : ' wide'}" data-goal-new><span>＋</span><b>Nueva hucha</b><small>Un viaje, el carnet, un colchón…</small></button></div>
      ${L.length ? `<p class="dz-h">Este mes</p><div class="dz-list tight">${L.slice(0, 12).map(({ x, c, i }) => `<div class="dz-mov" style="--c:${JAR_C[i % JAR_C.length]}"><span class="dz-ico emo">${esc(x.icon || '🐷')}</span><b>${esc(x.name)}<small>${short(c.date)}</small></b><span class="${c.amount > 0 ? 'pos' : ''}">${c.amount > 0 ? '+' : ''}${e2(c.amount)}</span></div>`).join('')}</div>` : ''}
      <p class="dz-foot">Cada día que metes dinero en una hucha ganas +${M.SAVE_XP} XP de Finanzas.</p>`;
  }
  function paintJars(fresh) {
    view.querySelectorAll('.dz-jar[data-goal]').forEach((el) => {
      const g = st().money.goals.find((x) => x.id === el.dataset.goal);
      if (!g) return;
      const p = M.goalInfo(g, app.day).pct;
      const lv = el.querySelector('.dz-lvl');
      const prev = jarLvl[g.id];
      const S = new Spr(fresh || prev === undefined ? 0 : prev, { k: 60, c: 11 }, (v) => (lv.style.height = v * 100 + '%'));
      S.set(fresh || prev === undefined ? 0 : prev);
      requestAnimationFrame(() => S.to(p));
      jarLvl[g.id] = p;
      odo(el.querySelector('[data-jn]'), grp(M.goalSaved(g)));
    });
  }
  function coin(btn, jarEl, done) {
    const b = btn.getBoundingClientRect();
    const j = jarEl.querySelector('.jar').getBoundingClientRect();
    if (RM) return done();
    const c = document.createElement('i');
    c.className = 'dz-coin';
    document.body.append(c);
    const x0 = b.left + b.width / 2 - 9;
    const y0 = b.top;
    const x1 = j.left + j.width / 2 - 9;
    const y1 = j.top + 12;
    c.animate(
      [
        { transform: `translate(${x0}px,${y0}px) scale(.4)`, opacity: 0 },
        { transform: `translate(${(x0 + x1) / 2}px,${Math.min(y0, y1) - 50}px) scale(1.1)`, opacity: 1, offset: 0.45 },
        { transform: `translate(${x1}px,${y1}px) scale(.9)`, opacity: 1, offset: 0.85 },
        { transform: `translate(${x1}px,${y1 + 24}px) scale(.6)`, opacity: 0 },
      ],
      { duration: 720, easing: 'cubic-bezier(.4,0,.3,1)' },
    ).onfinish = () => {
      c.remove();
      done();
    };
  }
  function addToJar(btn) {
    const el = btn.closest('.dz-jar');
    const g = st().money.goals.find((x) => x.id === el.dataset.goal);
    if (!g) return;
    const a = +btn.dataset.add;
    buzz(6);
    coin(btn, el, () => {
      let reached = false;
      app.act(
        (s) => {
          reached = M.contribute(s, g.id, a, app.day)?.reached;
        },
        { label: `🐷 +${e2(a)} en «${esc(g.name)}»` },
      );
      sfx.coin?.();
      buzz(10);
      if (reached) {
        buzz([10, 40, 10, 40, 20]);
        confetti({ count: 160 });
        toast(`🎉 <b>¡Hucha «${esc(g.name)}» completada!</b>`, { kind: 'gold' });
      }
    });
  }

  // ---------- Fijos (+ caprichos) ----------
  function fijosHTML() {
    const s = st();
    const up = M.upcomingCharges(s, app.day, 62);
    const list = [...s.money.subs].sort((a, b) => M.subMonthly(b) - M.subMonthly(a));
    const ants = [...(s.money.ants || [])].sort((x, y) => M.antYearly(y) - M.antYearly(x));
    const perName = (p) => M.ANT_PER.find((x) => x.key === p)?.name || '';
    const col = (x) => SUB_C[Math.max(0, s.money.subs.indexOf(x)) % SUB_C.length];
    const an = M.antsSummary(s);
    return `${up.length ? `<p class="dz-h">Próximos cobros</p><div class="dz-line">${up.map((u, k) => `<button class="dz-ch2" data-sub-edit="${u.sub.id}" style="--c:${col(u.sub)};--k:${k}"><small>${u.date === app.day ? 'hoy' : short(u.date)}</small><b>${esc(u.sub.name)}</b><span>${e2(u.sub.amount)}</span></button>`).join('')}</div>` : ''}
      <p class="dz-h">Tus fijos <span>al año</span></p>
      <div class="dz-list">${list.map((x) => `<button class="dz-ant" data-sub-edit="${x.id}" style="--c:${col(x)}"><span class="dz-ico emo">${esc(x.icon || '🔁')}</span><span class="dz-mid"><b>${esc(x.name)}</b><small>${x.period === 'año' ? `${e2(x.amount)} al año · ${e2(M.subMonthly(x))}/mes` : `${e2(x.amount)} al mes`}</small></span><span class="yr">${e0(x.period === 'año' ? x.amount : x.amount * 12)}<small>al año</small></span></button>`).join('')}
        <button class="dz-new" data-sub-new>${sv('plus')}Añadir fijo</button></div>
      <p class="dz-h">Caprichos que se repiten <span>al año</span></p>
      <div class="dz-list">${ants
        .map(
          (a) =>
            `<div class="dz-ant" data-ant="${a.id}" style="--c:#d28e05"><button class="dz-ico emo" data-ant-edit="${a.id}" aria-label="Editar ${esc(a.name)}">${esc(a.icon || '🐜')}</button><button class="dz-mid" data-ant-edit="${a.id}"><b>${esc(a.name)}</b><small>${e2(a.price)} · ${a.times} ${a.times === 1 ? 'vez' : 'veces'} ${perName(a.per)}</small></button><span class="dz-step"><button data-step="-1" aria-label="Menos">−</button><b>${a.times}</b><button data-step="1" aria-label="Más">+</button></span><span class="yr">${e0(M.antYearly(a))}<small>al año</small></span></div>`,
        )
        .join('')}
        <button class="dz-new" data-ant-new>${sv('plus')}Añadir capricho</button></div>
      ${an.year ? `<div class="dz-fut">${an.saving ? `🎯 Con tus metas de recorte ahorrarías <b>${e0(an.saving)}</b> al año.<br>` : ''}💡 Si lo guardaras e invirtieras al 5 % durante 10 años tendrías <b>${e0(an.future)}</b>.</div>` : ''}`;
  }
  function step(btn) {
    const id = btn.closest('[data-ant]').dataset.ant;
    const a = st().money.ants.find((x) => x.id === id);
    if (!a) return;
    const t = Math.max(1, Math.min(50, a.times + +btn.dataset.step));
    if (t === a.times) return buzz([10, 40, 10]);
    buzz(4);
    app.act(
      (s) => {
        const x = s.money.ants.find((y) => y.id === id);
        if (x) x.times = t;
      },
      { label: null },
    );
  }

  // ---------- pintar ----------
  function paint(dir = 0) {
    if (!built) build();
    paintHead();
    placeSeg(!visible());
    const y = root.scrollTop;
    view.innerHTML = sub === 'mes' ? mesHTML() : sub === 'cuentas' ? cuentasHTML() : sub === 'huchas' ? huchasHTML() : fijosHTML();
    if (dir && !RM) {
      view.style.setProperty('--dir', dir);
      view.classList.remove('dz-sw');
      void view.offsetWidth;
      view.classList.add('dz-sw');
    }
    if (sub === 'mes') {
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          view.querySelectorAll('[data-w]').forEach((i) => (i.style.width = i.dataset.w + '%'));
          rioPaint(false);
        }),
      );
      bindAdd();
    } else if (sub === 'cuentas') {
      if (accs().length) {
        paintHero(false);
        heroSwipe();
        if (af.kind) paintForm();
        requestAnimationFrame(() => view.querySelector('.dz-ac.on')?.scrollIntoView({ inline: 'nearest', block: 'nearest' }));
      }
    } else if (sub === 'huchas') requestAnimationFrame(() => paintJars(!!dir));
    if (!dir) root.scrollTop = y;
    newId = null;
  }

  function onClick(e) {
    const t = e.target.closest('button, [data-exp], [data-income]');
    if (!t || t.disabled) return;
    const d = t.dataset;
    if (d.ds) return; // la barra de apartados va con scrub
    if (d.dm) {
      month = M.shiftMonth(month, +d.dm);
      foc = null;
      all = false;
      add.open = false;
      buzz(6);
      return paint(+d.dm);
    }
    if (t.closest('.dz-rio') || t.classList.contains('dz-rio')) return;
    if (d.budget !== undefined) return base().openBudget();
    if (d.cat) return focusCat(d.cat);
    if (d.vm !== undefined) {
      all = !all;
      buzz(5);
      t.closest('.dz-view').querySelectorAll('.dz-more').forEach((m) => m.classList.toggle('on', all));
      t.classList.toggle('on', all);
      const n = t.parentElement.querySelector('.dz-more > div')?.querySelectorAll('.dz-mov').length || 0;
      t.innerHTML = (all ? 'Ver menos' : `Ver ${n} más`) + sv('chev');
      return;
    }
    if (d.exp) return base().openExpense(d.exp);
    if (d.income) return base().openIncome(d.income);
    // apuntar gasto
    if (d.addopen !== undefined) {
      add.open = true;
      add.acc = accs().length ? M.defaultAccount(st()) : null;
      buzz(6);
      const A = q('.dz-add');
      A.classList.add('open');
      requestAnimationFrame(() => placeSplit(true));
      return;
    }
    if (d.addclose !== undefined) {
      add.open = false;
      add.amt = '';
      add.split = 1;
      buzz(4);
      q('.dz-add').classList.remove('open');
      setTimeout(() => {
        paintAdd();
        placeSplit(true);
      }, 300);
      return;
    }
    if (d.addacc !== undefined) {
      const L = accs();
      const i = L.findIndex((x) => x.id === add.acc);
      add.acc = L[(i + 1) % L.length]?.id || null;
      buzz(5);
      const a = M.accountOf(st(), add.acc);
      if (a) t.innerHTML = `${logo(a)}${esc(a.name)}`;
      return;
    }
    if (d.acat) {
      add.cat = d.acat;
      buzz(5);
      t.parentElement.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === t));
      return;
    }
    if (d.k && t.parentElement.dataset.keys === 'add') return typeKey(add, d.k, { el: () => q('[data-amt]'), fn: paintAdd });
    if (d.k && t.parentElement.dataset.keys === 'acc') return typeKey(af, d.k, { el: () => q('[data-famt]'), fn: paintForm });
    if (d.addsave !== undefined) return saveAdd();
    // cuentas
    if (d.accounts !== undefined) return import('./accounts.js').then((m) => m.openAccounts(app));
    if (d.acc) return selAcc(d.acc);
    if (d.ed !== undefined) {
      if (colorOpen || menuOpen) return closeMenus();
      return setMenu(true);
    }
    if (d.act) return setAct(d.act);
    if (d.fx !== undefined) return setAct(af.kind);
    if (d.to) {
      af.to = d.to;
      buzz(5);
      t.parentElement.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === t));
      return paintForm();
    }
    if (d.fcat) {
      af.cat = d.fcat;
      buzz(5);
      t.parentElement.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === t));
      return;
    }
    if (d.fsave !== undefined) return saveForm();
    // huchas
    if (d.add) return addToJar(t);
    if (d.goalAdd) return base().openContribute(d.goalAdd);
    if (d.goalEdit) return base().openGoal(d.goalEdit);
    if (d.goalNew !== undefined) return base().openGoal();
    // fijos
    if (d.step) return step(t);
    if (d.subEdit) return base().openSub(d.subEdit);
    if (d.subNew !== undefined) return base().openSub();
    if (d.antEdit) return base().openAnt(d.antEdit);
    if (d.antNew !== undefined) return base().openAnt();
  }

  // tocar el río: quita el foco
  root.addEventListener('click', (e) => {
    if (e.target.closest('.dz-rio') && foc) {
      foc = null;
      buzz(5);
      rioPaint(true);
    }
  });

  return {
    render() {
      // con la tarjeta de apuntar o el formulario a medias no se repinta (se perdería lo escrito)
      if (built && ((sub === 'mes' && add.open && add.amt) || (sub === 'cuentas' && af.kind && af.amt))) return paintHead();
      paint(0);
    },
    show() {
      if (!built) paint(0);
      requestAnimationFrame(() => placeSeg(true));
    },
    hide: closeMenus,
  };
}
