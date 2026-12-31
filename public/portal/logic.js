// Cuentas y reglas del negocio, sin nada de pantalla. Fechas 'AAAA-MM-DD' locales, importes en céntimos.
(function (root) {
  'use strict';

  const PHASES = { idea: 'Idea', building: 'Haciendo', testing: 'Probando', live: 'Publicada', closed: 'Cerrada' };
  const LEGAL = { terminos: 'Términos y condiciones', privacidad: 'Política de privacidad', cookies: 'Política de cookies', aviso: 'Aviso legal' };
  const DOC_KINDS = { ...LEGAL, factura: 'Factura', contrato: 'Contrato', otro: 'Otro' };
  const COLLECTIONS = ['apps', 'money', 'tasks', 'docs', 'socials'];

  const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 10);

  // ---------- Fechas ----------
  const pad = (n) => String(n).padStart(2, '0');
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parts = (s) => s.split('-').map(Number);
  const toDate = (s) => { const [y, m, d] = parts(s); return new Date(y, m - 1, d); };
  const isDate = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && iso(toDate(s)) === s;
  const lastDay = (y, m) => new Date(y, m, 0).getDate(); // m de 1 a 12

  function addDays(s, n) { const [y, m, d] = parts(s); return iso(new Date(y, m - 1, d + n)); }
  function addMonths(s, n) {
    const [y, m, d] = parts(s);
    const first = new Date(y, m - 1 + n, 1);
    return iso(new Date(first.getFullYear(), first.getMonth(), Math.min(d, lastDay(first.getFullYear(), first.getMonth() + 1))));
  }
  const diffDays = (a, b) => Math.round((toDate(b) - toDate(a)) / 86400000);
  const monthEnd = (s) => { const [y, m] = parts(s); return `${s.slice(0, 7)}-${pad(lastDay(y, m))}`; };

  function period(kind, today) {
    if (kind === 'month') {
      const from = `${today.slice(0, 7)}-01`;
      const prevFrom = addMonths(from, -1);
      return { from, to: monthEnd(from), prevFrom, prevTo: monthEnd(prevFrom) };
    }
    if (kind === 'year') {
      const y = Number(today.slice(0, 4));
      return { from: `${y}-01-01`, to: `${y}-12-31`, prevFrom: `${y - 1}-01-01`, prevTo: `${y - 1}-12-31` };
    }
    return { from: '0000-01-01', to: '9999-12-31' };
  }

  // ---------- Dinero ----------
  // El último separador con 1 o 2 cifras detrás es el decimal; el resto son miles.
  function parseAmount(text) {
    const t = String(text).replace(/[\s€]/g, '');
    const m = /^(\d+|\d{1,3}(?:\.\d{3})+|\d{1,3}(?:,\d{3})+)(?:([.,])(\d{1,2}))?$/.exec(t);
    if (!m || (m[2] && m[1].includes(m[2]))) return null;
    const cents = Number(m[1].replace(/[.,]/g, '')) * 100 + Number((m[3] || '').padEnd(2, '0'));
    return cents > 0 && Number.isSafeInteger(cents) ? cents : null;
  }

  const stepOf = (m) => ({ monthly: 1, yearly: 12 })[m.repeat] || 0;

  // Todas las veces que un movimiento ha ocurrido de verdad hasta hoy.
  function expand(money, today) {
    const out = [];
    for (const m of money) {
      if (m.pending) continue;
      const step = stepOf(m);
      const end = m.until && m.until < today ? m.until : today;
      for (let i = 0, date = m.date; date <= end; i += 1, date = addMonths(m.date, i * step)) {
        out.push({ date, type: m.type, cents: m.cents, appId: m.appId, movementId: m.id });
        if (!step) break;
      }
    }
    return out;
  }

  // La próxima fecha de un movimiento repetido, después de hoy.
  function nextDate(m, today) {
    const step = stepOf(m);
    if (!step) return null;
    let date = m.date;
    for (let i = 1; date <= today; i += 1) date = addMonths(m.date, i * step);
    return m.until && date > m.until ? null : date;
  }

  function totals(entries, from, to) {
    let income = 0; let expense = 0;
    for (const e of entries) {
      if (e.date < from || e.date > to) continue;
      if (e.type === 'income') income += e.cents; else expense += e.cents;
    }
    return { income, expense, profit: income - expense };
  }

  function series(entries, today, months) {
    return Array.from({ length: months }, (_, i) => {
      const from = addMonths(`${today.slice(0, 7)}-01`, i - months + 1);
      return { month: from.slice(0, 7), ...totals(entries, from, monthEnd(from)) };
    });
  }

  // Una fila por app con movimiento, de mayor a menor, y al final General (app = null).
  function byApp(entries, apps, from, to) {
    const known = new Set(apps.map((a) => a.id));
    const rows = apps
      .map((app) => ({ app, ...totals(entries.filter((e) => e.appId === app.id), from, to) }))
      .filter((r) => r.income || r.expense)
      .sort((a, b) => b.profit - a.profit);
    const general = totals(entries.filter((e) => !known.has(e.appId)), from, to);
    if (general.income || general.expense) rows.push({ app: null, ...general });
    return rows;
  }

  // Lo que entra y sale cada mes de forma fija; lo anual cuenta una doceava parte.
  function fixed(money, today) {
    const sum = { income: 0, expense: 0 };
    for (const m of money) {
      if (!stepOf(m) || m.date > today || (m.until && m.until < today)) continue;
      sum[m.type] += m.cents / stepOf(m);
    }
    return { income: Math.round(sum.income), expense: Math.round(sum.expense) };
  }

  // ---------- Avisos ----------
  const missingLegal = (app, docs) => Object.keys(LEGAL).filter((k) =>
    !(app.legalSkip || []).includes(k) && !docs.some((d) => d.appId === app.id && d.kind === k));

  function attention(data, today) {
    const out = [];
    const add = (kind, text, target) => out.push({ kind, text, ...target });
    for (const d of data.docs) {
      if (!d.expires) continue;
      const days = diffDays(today, d.expires);
      if (days < 0) add('expired', `${d.title} está caducado`, { form: 'doc', id: d.id });
      else if (days <= 30) add('expires', `${d.title} caduca ${inDays(days)}`, { form: 'doc', id: d.id });
    }
    for (const m of data.money) {
      if (m.pending && m.type === 'income' && diffDays(m.date, today) > 30) {
        add('charge', `${m.concept}: sin cobrar desde hace ${diffDays(m.date, today)} días`, { form: 'money', id: m.id });
      }
      if (m.pending && m.type === 'expense' && m.date <= today) add('pay', `${m.concept}: pendiente de pagar`, { form: 'money', id: m.id });
      if (m.repeat === 'yearly' && m.type === 'expense') {
        const next = nextDate(m, today);
        if (next && diffDays(today, next) <= 21) add('renewal', `${m.concept} se renueva ${inDays(diffDays(today, next))}`, { form: 'money', id: m.id });
      }
    }
    for (const a of data.apps) {
      if (a.phase !== 'live' && a.phase !== 'testing') continue;
      const missing = missingLegal(a, data.docs);
      if (missing.length) add('legal', `${a.name}: sin ${missing.map((k) => LEGAL[k].toLowerCase()).join(', ')}`, { appId: a.id });
    }
    return out;
  }
  const inDays = (n) => (n === 0 ? 'hoy' : n === 1 ? 'mañana' : `en ${n} días`);

  // ---------- Enlaces ----------
  // Enlace completo, '' si está vacío, null si no es una dirección web.
  function normalizeUrl(text) {
    const raw = String(text || '').trim();
    if (!raw) return '';
    if (/\s/.test(raw)) return null;
    try {
      const url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
      return url.hostname.includes('.') ? url.href : null;
    } catch { return null; }
  }

  // ---------- Exportar e importar ----------
  function toCsv(money, apps, docs, today) {
    const names = new Map(apps.map((a) => [a.id, a.name]));
    const byId = new Map(money.map((m) => [m.id, m]));
    // Un apóstrofo delante evita que la hoja de cálculo ejecute el texto como fórmula.
    const cell = (v) => {
      const s = String(v ?? '');
      const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
      return /[;"\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
    };
    const lines = expand(money, today).sort((a, b) => a.date.localeCompare(b.date)).map((e) => {
      const m = byId.get(e.movementId);
      const doc = docs.find((d) => d.id === m.docId);
      const amount = `${e.type === 'expense' ? '-' : ''}${(e.cents / 100).toFixed(2).replace('.', ',')}`;
      return [cell(e.date), e.type === 'income' ? 'Ingreso' : 'Gasto', cell(m.concept), cell(m.category), cell(names.get(e.appId) || 'General'), amount, cell(m.invoice), cell(doc && doc.fileName)].join(';');
    });
    return `\uFEFF${['Fecha;Tipo;Concepto;Categoría;App;Importe;Nº factura;Archivo', ...lines].join('\r\n')}`;
  }

  const writeBackup = (data) => JSON.stringify({ version: 2, ...Object.fromEntries(COLLECTIONS.map((c) => [c, data[c]])) }, null, 2);

  function readBackup(text) {
    const fail = () => { throw new Error('Este archivo no es una copia válida.'); };
    let raw;
    try { raw = JSON.parse(text); } catch { fail(); }
    if (!raw || typeof raw !== 'object') fail();
    if (raw.version === 1) raw = fromBoard(raw, fail);
    if (raw.version !== 2) fail();

    const okId = (v) => typeof v === 'string' && /^[\w-]{1,80}$/.test(v);
    const text1 = (v) => typeof v === 'string' && v.trim() !== '';
    const optDate = (v) => !v || isDate(v);
    const valid = {
      apps: (r) => text1(r.name) && PHASES[r.phase],
      money: (r) => text1(r.concept) && Number.isSafeInteger(r.cents) && r.cents > 0 && isDate(r.date) && optDate(r.until) && ['income', 'expense'].includes(r.type),
      tasks: (r) => text1(r.text) && optDate(r.due),
      docs: (r) => text1(r.title) && DOC_KINDS[r.kind] && optDate(r.expires),
      socials: (r) => text1(r.platform) && (r.history || []).every((h) => h && isDate(h.date) && Number.isFinite(h.count)),
    };
    const out = {};
    for (const c of COLLECTIONS) {
      if (!Array.isArray(raw[c])) fail();
      out[c] = raw[c].map((r) => {
        if (!r || typeof r !== 'object' || !okId(r.id) || !valid[c](r)) fail();
        const clean = { ...r };
        for (const k of ['webUrl', 'repoUrl', 'url']) if (k in clean) clean[k] = normalizeUrl(clean[k]) || '';
        return clean;
      });
    }
    return out;
  }

  // Copias del primer tablero (versión 1): tareas y notas iban dentro de cada app.
  function fromBoard(raw, fail) {
    if (!Array.isArray(raw.apps)) fail();
    const list = (v) => (Array.isArray(v) ? v : []);
    return {
      version: 2, money: [], docs: [], socials: [],
      apps: raw.apps.map((a) => ({
        id: a.id, name: a.name, phase: a.phase, description: a.description || '', webUrl: a.webUrl || '', repoUrl: a.repoUrl || '',
        notes: list(a.notes).map((n) => `${String(n.createdAt).slice(0, 10)}: ${n.text}`).join('\n'),
      })),
      tasks: raw.apps.flatMap((a) => list(a.tasks).map((t) => ({ id: t.id, text: t.text, done: t.done === true, appId: a.id, due: '' }))),
    };
  }

  const api = {
    PHASES, LEGAL, DOC_KINDS, COLLECTIONS, newId, iso, toDate, isDate, addDays, addMonths, diffDays, period,
    parseAmount, expand, nextDate, totals, series, byApp, fixed, missingLegal, attention, normalizeUrl, toCsv, writeBackup, readBackup,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Biz = api;
})(globalThis);
