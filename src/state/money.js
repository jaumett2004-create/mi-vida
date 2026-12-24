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
const okColor = (c) => /^#[0-9a-f]{6}$/i.test(c || '');
/**
 * Todas las categorías: las de serie (con tus cambios encima) y las tuyas, con las quitadas marcadas (off).
 * Tus cambios viven en money.cats: { id, name, color, draw, off }; en las de serie, id es su clave.
 */
export function allCats(state = null) {
  const own = (state?.money?.cats || []).filter((c) => c?.id);
  const by = new Map(own.map((c) => [c.id, c]));
  const base = CATEGORIES.map((c) => {
    const o = by.get(c.key);
    if (!o) return c;
    by.delete(c.key);
    return { ...c, name: o.name || c.name, color: okColor(o.color) ? o.color : c.color, draw: o.draw || '', off: !!o.off && c.key !== 'otros', changed: !!(o.name || o.color || o.draw) };
  });
  const mine = [...by.values()].map((c) => ({ key: c.id, name: String(c.name || 'Sin nombre'), icon: '', color: okColor(c.color) ? c.color : NOCAT.color, draw: c.draw || '', off: !!c.off, mine: true }));
  return [...base.slice(0, -1), ...mine, base.at(-1)]; // «Otros», siempre al final
}
/** Las que se pueden elegir. `cur`: la del gasto que editas sale aunque la hayas quitado. */
export const catsOf = (state, cur = null) => allCats(state).filter((c) => !c.off || c.key === cur);
export const catOf = (k, state = null) => allCats(state).find((c) => c.key === k) || NOCAT;

export function setCat(state, key, patch) {
  const list = (state.money.cats ??= []);
  const o = list.find((c) => c.id === key);
  if (o) Object.assign(o, patch);
  else list.push({ id: key, ...patch });
}
/** Quitarla de la lista. Si es tuya y no tiene ningún gasto, se va del todo; si no, se guarda para que sus gastos sigan con nombre. */
export function removeCat(state, key) {
  if (key === 'otros') return;
  if (state.money.budgets) delete state.money.budgets[key];
  const mine = !CATEGORIES.some((c) => c.key === key);
  if (mine && !state.money.expenses.some((e) => e.cat === key)) state.money.cats = state.money.cats.filter((c) => c.id !== key);
  else setCat(state, key, { off: true });
}

export function defaultMoney() {
  return { budgets: {}, expenses: [], incomes: [], goals: [], subs: [], accounts: [], transfers: [], ants: [], cats: [] };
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
  const e = { id: uid('g'), date, amount: a, cat: catOf(cat, state).key === 'sincat' ? 'otros' : cat, note: String(note).trim().slice(0, 80) };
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
  // el límite del mes es un solo número; si no lo hay, vale la suma de los de cada categoría
  const budget = r2(+state.money.limit > 0 ? +state.money.limit : Object.values(budgets).reduce((a, b) => a + (+b || 0), 0));
  const days = monthDays(month);
  const isNow = monthOf(now) === month;
  const dayN = isNow ? +now.slice(8, 10) : month < monthOf(now) ? days : 0;
  const left = r2(budget - spend.total);
  const daysLeft = isNow ? days - dayN + 1 : 0;
  const cats = [...allCats(state), NOCAT]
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

// ---------- Gastos hormiga ----------
// Pequeños gastos que se repiten (el café de cada mañana): sueltos no parecen nada,
// pero sumados al año sí. Se apuntan como «1,50 € · 3 veces por semana».
export const ANT_PER = [
  { key: 'dia', name: 'al día', perYear: 365 },
  { key: 'semana', name: 'por semana', perYear: 52 },
  { key: 'mes', name: 'al mes', perYear: 12 },
];
export const ANT_IDEAS = [
  { name: 'Café', icon: '☕', price: 1.5, times: 3, per: 'semana' },
  { name: 'Bollería', icon: '🥐', price: 1.2, times: 2, per: 'semana' },
  { name: 'Refresco', icon: '🥤', price: 1.8, times: 3, per: 'semana' },
  { name: 'Snacks', icon: '🍫', price: 1.5, times: 3, per: 'semana' },
  { name: 'Cañas', icon: '🍺', price: 2.5, times: 2, per: 'semana' },
  { name: 'Comida a domicilio', icon: '🛵', price: 15, times: 2, per: 'mes' },
  { name: 'Taxi o VTC', icon: '🚕', price: 9, times: 2, per: 'mes' },
  { name: 'Tabaco', icon: '🚬', price: 5.5, times: 3, per: 'semana' },
  { name: 'Agua embotellada', icon: '💧', price: 1, times: 4, per: 'semana' },
  { name: 'Compras en apps', icon: '📱', price: 3, times: 2, per: 'mes' },
];
export const ANT_ICONS = ['☕', '🥐', '🥤', '🍫', '🍺', '🛵', '🚕', '🚬', '💧', '📱', '🍦', '🎰'];
const perYearOf = (per) => ANT_PER.find((p) => p.key === per)?.perYear ?? 12;

/** Lo que cuesta al año y al mes un gasto hormiga (con las veces que pongas). */
export const antYearly = (a, times = a.times) => r2((+a.price || 0) * (+times || 0) * perYearOf(a.per));
export const antMonthly = (a, times = a.times) => r2(antYearly(a, times) / 12);

/** Lo que ahorrarías al año si lo bajas a «goal» veces (o null si no hay meta). */
export function antSaving(a) {
  if (a.goal === null || a.goal === undefined || a.goal === '' || +a.goal >= +a.times) return null;
  return r2(antYearly(a) - antYearly(a, +a.goal));
}

/**
 * Si en vez de gastarlo lo ahorraras cada mes con un 5 % de interés al año:
 * cuánto tendrías al cabo de `years` años (aportación mensual con interés compuesto).
 */
export function antFuture(monthly, years = 10, rate = 0.05) {
  const r = rate / 12;
  const n = years * 12;
  return r2(monthly * ((Math.pow(1 + r, n) - 1) / r));
}

export function antsSummary(state) {
  const list = state.money.ants || [];
  const year = r2(list.reduce((s, a) => s + antYearly(a), 0));
  const saving = r2(list.reduce((s, a) => s + (antSaving(a) || 0), 0));
  return { month: r2(year / 12), year, count: list.length, saving, future: antFuture(year / 12) };
}

// ---------- Cuentas (banco, bróker, efectivo…) ----------
// Cada cuenta guarda un saldo de partida; el saldo de ahora = partida + ingresos − gastos ± cambios
// entre cuentas apuntados en ella. Los movimientos sin cuenta (los de antes) no la tocan.
export const ACCOUNT_ICONS = ['🏦', '💳', '💵', '📈', '🐷', '🪙', '🌍'];
export const ACCOUNT_SUGG = [
  { name: 'Efectivo', icon: '💵' },
  { name: 'Banco', icon: '🏦' },
  { name: 'Tarjeta', icon: '💳' },
  { name: 'Ahorro', icon: '🐷' },
  { name: 'Inversiones', icon: '📈' },
];
export const accountsOf = (state) => state.money.accounts || [];
/** Foto de la cuenta (el logo de tu banco que pones tú). Solo se acepta una imagen pequeña hecha por la app. */
export const accountImg = (acc) => (acc && typeof acc.img === 'string' && acc.img.length < 60000 && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(acc.img) ? acc.img : null);
/** Colores que puedes dar a una cuenta. Solo se acepta uno de estos. */
export const ACCOUNT_COLORS = [['#2f9e6a', 'verde'], ['#0a6cff', 'azul'], ['#7a5af8', 'violeta'], ['#ff3d2e', 'rojo'], ['#ff7a1a', 'naranja'], ['#e8b400', 'mostaza'], ['#e0457b', 'rosa'], ['#202124', 'negro']];
export const accountColor = (acc) => (acc && ACCOUNT_COLORS.some(([c]) => c === acc.color) ? acc.color : null);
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
export function addAccount(state, { name, icon = '🏦', draw = '', balance = 0 }, uid) {
  const n = String(name || '').trim().slice(0, 24);
  if (!n) return null;
  const acc = { id: uid('ac'), name: n, icon, initial: r2(parseEuro(balance) || 0), ...(draw ? { draw } : {}) };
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
