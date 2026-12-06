// Finanzas: gastos con categoría, presupuesto mensual, huchas de ahorro y suscripciones.
// El total de cada día se sigue guardando en el registro diario (log.spend), así el
// XP de "apuntar gastos" funciona igual. Si el total del día es mayor que la suma
// de los gastos detallados, la diferencia cuenta como "Sin categoría".
import { addDays, today } from './dates.js';

export const CATEGORIES = [
  { key: 'comida', name: 'Comer fuera', icon: '🍔', color: '#e76624' },
  { key: 'super', name: 'Súper', icon: '🛒', color: '#00a888' },
  { key: 'transporte', name: 'Transporte', icon: '🚗', color: '#338ced' },
  { key: 'ocio', name: 'Ocio', icon: '🎉', color: '#e24d8b' },
  { key: 'casa', name: 'Casa', icon: '🏠', color: '#d28e05' },
  { key: 'ropa', name: 'Ropa', icon: '👕', color: '#9887ef' },
  { key: 'salud', name: 'Salud y deporte', icon: '💊', color: '#3fb950' },
  { key: 'estudio', name: 'Estudios', icon: '✈️', color: '#5ab0ff' },
  { key: 'suscripciones', name: 'Suscripciones', icon: '🔁', color: '#b77cff' },
  { key: 'otros', name: 'Otros', icon: '📦', color: '#8b8fa8' },
];
export const NOCAT = { key: 'sincat', name: 'Sin categoría', icon: '❔', color: '#6b6f86' };
export const catOf = (k) => CATEGORIES.find((c) => c.key === k) || NOCAT;
export const SAVE_XP = 10; // XP de Finanzas por aportar a una hucha (una vez al día)

export function defaultMoney() {
  return { budgets: {}, expenses: [], incomes: [], goals: [], subs: [], accounts: [], transfers: [] };
}

export const monthOf = (date) => date.slice(0, 7);
export function monthDays(month) {
  const [y, m] = month.split('-').map(Number);
  return new Date(y, m, 0).getDate();
}
export function shiftMonth(month, n) {
  const [y, m] = month.split('-').map(Number);
  const d = new Date(y, m - 1 + n, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

const r2 = (n) => Math.round(n * 100) / 100;
/** Lee un importe escrito a la española: "1.200", "1.200,50", "12,5" o "12.5". */
export function parseEuro(v) {
  let t = String(v ?? '').trim().replace(/\s|€/g, '');
  if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(t)) t = t.replace(/\./g, '');
  return +t.replace(',', '.');
}
const dayItems = (state, date) => state.money.expenses.filter((e) => e.date === date);

/** Vuelve a calcular el total del día en el registro diario a partir de los gastos detallados. */
function syncDay(state, date, prevItemsSum) {
  const sum = r2(dayItems(state, date).reduce((a, e) => a + e.amount, 0));
  const log = (state.log[date] ??= { sleep: null, mood: null, water: 0, spend: null, weight: null });
  const prev = log.spend === null || log.spend === undefined || log.spend === '' ? null : +log.spend;
  // lo que habías apuntado "a mano" sin detallar se conserva
  const loose = prev === null ? 0 : Math.max(0, r2(prev - prevItemsSum));
  const total = r2(sum + loose);
  // si ya no queda nada, el día vuelve a quedar sin apuntar (o a 0 si ya estaba a 0)
  log.spend = total > 0 ? total : prev === 0 ? 0 : null;
}

export function addExpense(state, { amount, cat, note = '', date = today(), account = null }, uid) {
  const a = r2(parseEuro(amount));
  if (!(a > 0)) return null;
  const before = dayItems(state, date).reduce((x, e) => x + e.amount, 0);
  const e = { id: uid('g'), date, amount: a, cat: catOf(cat).key === 'sincat' ? 'otros' : cat, note: String(note).trim().slice(0, 80) };
  if (account && accountOf(state, account)) e.account = account;
  state.money.expenses.push(e);
  syncDay(state, date, before);
  return e;
}

// ---------- Ingresos ----------
export const INCOME_TYPES = [
  { key: 'nomina', name: 'Nómina', icon: '💼' },
  { key: 'bizum', name: 'Bizum / me pagan', icon: '📲' },
  { key: 'venta', name: 'Venta', icon: '🏷️' },
  { key: 'regalo', name: 'Regalo', icon: '🎁' },
  { key: 'otros', name: 'Otro', icon: '💰' },
];
export const incomeOf = (k) => INCOME_TYPES.find((x) => x.key === k) || INCOME_TYPES[4];

export function addIncome(state, { amount, kind = 'otros', note = '', date = today(), account = null }, uid) {
  const a = r2(parseEuro(amount));
  if (!(a > 0)) return null;
  const i = { id: uid('i'), date, amount: a, kind: incomeOf(kind).key, note: String(note).trim().slice(0, 80) };
  if (account && accountOf(state, account)) i.account = account;
  (state.money.incomes ??= []).push(i);
  return i;
}

export function monthIncome(state, month) {
  return r2((state.money.incomes || []).filter((i) => monthOf(i.date) === month).reduce((a, i) => a + i.amount, 0));
}

export function updateExpense(state, id, patch) {
  const e = state.money.expenses.find((x) => x.id === id);
  if (!e) return null;
  const dates = new Set([e.date, patch.date || e.date]);
  const before = Object.fromEntries([...dates].map((d) => [d, dayItems(state, d).reduce((x, y) => x + y.amount, 0)]));
  Object.assign(e, { ...patch, amount: r2(parseEuro(patch.amount ?? e.amount)) });
  for (const d of dates) syncDay(state, d, before[d]);
  return e;
}

export function deleteExpense(state, id) {
  const e = state.money.expenses.find((x) => x.id === id);
  if (!e) return;
  const before = dayItems(state, e.date).reduce((x, y) => x + y.amount, 0);
  state.money.expenses = state.money.expenses.filter((x) => x.id !== id);
  syncDay(state, e.date, before);
}

/** Gasto del mes por categoría (incluye lo apuntado sin detallar como "Sin categoría"). */
export function monthSpend(state, month) {
  const by = {};
  let total = 0;
  const days = monthDays(month);
  for (let i = 1; i <= days; i++) {
    const d = `${month}-${String(i).padStart(2, '0')}`;
    const items = dayItems(state, d);
    let sum = 0;
    for (const e of items) {
      by[e.cat] = r2((by[e.cat] || 0) + e.amount);
      sum += e.amount;
    }
    const logged = state.log[d]?.spend;
    const loose = logged === null || logged === undefined || logged === '' ? 0 : Math.max(0, r2(+logged - sum));
    if (loose > 0) by.sincat = r2((by.sincat || 0) + loose);
    total += Math.max(sum, +logged || 0);
  }
  return { total: r2(total), by };
}

/** Resumen del presupuesto del mes: cuánto llevas, cuánto te queda y cuánto puedes gastar al día. */
export function budgetSummary(state, month, now = today()) {
  const spend = monthSpend(state, month);
  const budgets = state.money.budgets || {};
  const budget = r2(Object.values(budgets).reduce((a, b) => a + (+b || 0), 0));
  const days = monthDays(month);
  const isNow = monthOf(now) === month;
  const dayN = isNow ? +now.slice(8, 10) : month < monthOf(now) ? days : 0;
  const left = r2(budget - spend.total);
  const daysLeft = isNow ? days - dayN + 1 : 0;
  const cats = [...CATEGORIES, NOCAT]
    .map((c) => ({ ...c, spent: spend.by[c.key] || 0, budget: +budgets[c.key] || 0 }))
    .filter((c) => c.spent > 0 || c.budget > 0)
    .sort((a, b) => b.spent - a.spent || b.budget - a.budget);
  // ¿vas al ritmo? (lo esperado hasta hoy si gastaras repartido)
  const expected = budget && dayN ? (budget * dayN) / days : 0;
  return { total: spend.total, budget, left, days, dayN, daysLeft, perDay: daysLeft > 0 && left > 0 ? r2(left / daysLeft) : 0, pace: expected ? spend.total / expected : null, cats };
}

// ---------- Huchas (objetivos de ahorro) ----------
export function goalSaved(goal) {
  return r2((goal.contributions || []).reduce((a, c) => a + c.amount, 0));
}

export function goalInfo(goal, now = today()) {
  const saved = goalSaved(goal);
  const left = Math.max(0, r2(goal.target - saved));
  let perMonth = null;
  if (goal.by && left > 0) {
    const [y1, m1] = now.split('-').map(Number);
    const [y2, m2] = goal.by.split('-').map(Number);
    const months = Math.max(1, (y2 - y1) * 12 + (m2 - m1));
    perMonth = r2(left / months);
  }
  return { saved, left, pct: goal.target ? Math.min(1, saved / goal.target) : 0, done: saved >= goal.target, perMonth };
}

export function contribute(state, goalId, amount, date = today()) {
  const g = state.money.goals.find((x) => x.id === goalId);
  const a = r2(parseEuro(amount));
  if (!g || !a) return null;
  const wasDone = goalInfo(g, date).done;
  (g.contributions ??= []).push({ date, amount: a });
  return { goal: g, reached: !wasDone && goalInfo(g, date).done };
}

/** XP de las huchas para el libro de cuentas: SAVE_XP por día con alguna aportación positiva. */
export function savingXp(state) {
  const days = new Set();
  for (const g of state.money?.goals || []) for (const c of g.contributions || []) if (c.amount > 0) days.add(c.date);
  return [...days].map((date) => ({ date, xp: SAVE_XP }));
}

// ---------- Suscripciones ----------
export const subMonthly = (s) => (s.period === 'año' ? s.amount / 12 : s.amount);

export function subsSummary(state) {
  const list = state.money.subs || [];
  const month = r2(list.reduce((a, s) => a + subMonthly(s), 0));
  return { month, year: r2(month * 12), count: list.length };
}

/** Próximo cobro de una suscripción (día del mes; las anuales, también con mes). */
export function nextCharge(sub, now = today()) {
  const [y, m] = now.split('-').map(Number);
  const clampDay = (yy, mm) => Math.min(sub.day || 1, new Date(yy, mm, 0).getDate());
  const mk = (yy, mm) => `${yy}-${String(mm).padStart(2, '0')}-${String(clampDay(yy, mm)).padStart(2, '0')}`;
  if (sub.period === 'año') {
    const mm = sub.month || 1;
    const d = mk(y, mm);
    return d >= now ? d : mk(y + 1, mm);
  }
  const d = mk(y, m);
  if (d >= now) return d;
  return m === 12 ? mk(y + 1, 1) : mk(y, m + 1);
}

/** Cobros de los próximos `days` días, ordenados. */
export function upcomingCharges(state, now = today(), days = 30) {
  const end = addDays(now, days);
  return (state.money.subs || [])
    .map((s) => ({ sub: s, date: nextCharge(s, now) }))
    .filter((x) => x.date <= end)
    .sort((a, b) => a.date.localeCompare(b.date));
}

// ---------- Cuentas (banco, bróker, efectivo…) ----------
// Cada cuenta guarda un saldo de partida; el saldo de ahora = partida + ingresos − gastos ± cambios
// entre cuentas apuntados en ella. Los movimientos sin cuenta (los de antes) no la tocan.
export const ACCOUNT_ICONS = ['🏦', '💳', '💵', '📈', '🐷', '🪙', '🌍'];
export const ACCOUNT_SUGG = [
  { name: 'Efectivo', icon: '💵' },
  { name: 'Trade Republic', icon: '📈' },
  { name: 'imagin', icon: '💳' },
  { name: 'Banco', icon: '🏦' },
  { name: 'Revolut', icon: '🌍' },
];
export const accountsOf = (state) => state.money.accounts || [];
export const accountOf = (state, id) => accountsOf(state).find((a) => a.id === id) || null;

/** Lo que se ha movido en una cuenta (sin el saldo de partida). */
export function accountNet(state, id) {
  const m = state.money;
  const inc = (m.incomes || []).filter((x) => x.account === id).reduce((a, x) => a + x.amount, 0);
  const exp = m.expenses.filter((x) => x.account === id).reduce((a, x) => a + x.amount, 0);
  const tin = (m.transfers || []).filter((t) => t.to === id).reduce((a, t) => a + t.amount, 0);
  const tout = (m.transfers || []).filter((t) => t.from === id).reduce((a, t) => a + t.amount, 0);
  return inc - exp + tin - tout;
}
export const accountBalance = (state, acc) => r2((+acc.initial || 0) + accountNet(state, acc.id));
export const totalBalance = (state) => r2(accountsOf(state).reduce((a, x) => a + accountBalance(state, x), 0));

/** Crea una cuenta con el saldo que tiene ahora. */
export function addAccount(state, { name, icon = '🏦', balance = 0 }, uid) {
  const n = String(name || '').trim().slice(0, 24);
  if (!n) return null;
  const acc = { id: uid('ac'), name: n, icon, initial: r2(parseEuro(balance) || 0) };
  (state.money.accounts ??= []).push(acc);
  return acc;
}

/** Corrige el saldo de una cuenta: "ahora mismo tengo X". */
export function setAccountBalance(state, id, value) {
  const acc = accountOf(state, id);
  if (!acc) return null;
  acc.initial = r2((parseEuro(value) || 0) - accountNet(state, id));
  return acc;
}

/** Borra una cuenta: sus movimientos se quedan, pero ya sin cuenta. */
export function deleteAccount(state, id) {
  const m = state.money;
  m.accounts = accountsOf(state).filter((a) => a.id !== id);
  for (const x of [...m.expenses, ...(m.incomes || [])]) if (x.account === id) delete x.account;
  // los cambios con esa cuenta desaparecen, pero las otras cuentas mantienen su saldo
  for (const t of m.transfers || []) {
    if (t.from === id && accountOf(state, t.to)) accountOf(state, t.to).initial = r2((+accountOf(state, t.to).initial || 0) + t.amount);
    if (t.to === id && accountOf(state, t.from)) accountOf(state, t.from).initial = r2((+accountOf(state, t.from).initial || 0) - t.amount);
  }
  m.transfers = (m.transfers || []).filter((t) => t.from !== id && t.to !== id);
  if (m.lastAccount === id) delete m.lastAccount;
}

/** Pasar dinero de una cuenta a otra (no es gasto ni ingreso). */
export function transfer(state, { from, to, amount, date = today() }, uid) {
  const a = r2(parseEuro(amount));
  if (!(a > 0) || from === to || !accountOf(state, from) || !accountOf(state, to)) return null;
  const t = { id: uid('tr'), date, from, to, amount: a };
  (state.money.transfers ??= []).push(t);
  return t;
}

/** Cuenta que sale marcada al apuntar: la última que usaste, o la primera. */
export const defaultAccount = (state) => (accountOf(state, state.money.lastAccount) ? state.money.lastAccount : accountsOf(state)[0]?.id || null);
