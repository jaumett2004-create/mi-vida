// La nube no pierde nada: lo que falló en la prueba con la persona 2 (docs/general/prueba-usuario-2.md)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const mem = new Map();
globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => void mem.set(k, String(v)), removeItem: (k) => void mem.delete(k), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
globalThis.addEventListener = () => {};
globalThis.window = globalThis;
globalThis.document = { addEventListener() {}, getElementById: () => null, querySelector: () => null, visibilityState: 'visible', documentElement: { dataset: {} } };
Object.defineProperty(globalThis, 'navigator', { value: { onLine: true, userAgent: 'iPhone' }, configurable: true });
const { Cloud } = await import('../src/ui/cloud.js');
const { defaultState, normalize, save, savedElsewhere, uid } = await import('../src/state/store.js');
const { applyStart } = await import('../src/state/start.js');
const { mergeFirst, oneMarkADay } = await import('../src/state/merge.js');
const { hasData, wasMissed } = await import('../src/state/sync.js');

const DAY = '2026-12-31';
const start = (habits = ['Leer 10 páginas', 'Salir a la calle 10 minutos'], area = 'calma') => {
  const s = normalize(defaultState(DAY));
  applyStart(s, { area, habits }, uid);
  return s;
};
const mark = (s, i, extra = {}) => s.completions.push({ id: uid('c'), challengeId: s.challenges[i].id, date: DAY, ...extra });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/** Una nube con una sola fila, que guarda lo que llega en el momento de enviarlo. */
function server(row = null) {
  const db = { row, onWrite: null, fail: false };
  db.client = { from: () => {
    let op = 'get', body, eq = {};
    const q = { select: () => q, eq: (k, v) => ((eq[k] = v), q), maybeSingle: () => q, single: () => q,
      insert: (r) => ((op = 'insert'), (body = structuredClone(r)), q), update: (r) => ((op = 'update'), (body = structuredClone(r)), q), upsert: (r) => ((op = 'upsert'), (body = structuredClone(r)), q),
      then: async (ok) => {
        await wait(5);
        if (db.fail) return ok({ data: null, error: { message: 'Failed to fetch' } });
        if (op === 'get') return ok({ data: structuredClone(db.row), error: null });
        db.onWrite?.();
        await wait(5);
        if (op === 'insert' && db.row) return ok({ data: null, error: { code: '23505' } });
        if (op === 'update' && db.row?.updated_at !== eq.updated_at) return ok({ data: [], error: null });
        db.row = body;
        ok({ data: [{ updated_at: body.updated_at }], error: null });
      } };
    return q;
  } };
  return db;
}
function device(db, state, user = 'ana') {
  mem.clear();
  const app = { state, replaceState(n) { this.state = n; }, views: {} };
  const c = new Cloud(app, { client: db.client });
  c.user = { id: user };
  app.act = (fn) => (fn(app.state), c.changed());
  return { app, c };
}

test('lo que marcas mientras se sube lo anterior también llega a la nube', async () => {
  const db = server();
  const { app, c } = device(db, start());
  app.act((s) => mark(s, 0));
  db.onWrite = () => ((db.onWrite = null), app.act((s) => mark(s, 1)));
  await c.sync();
  clearTimeout(c._timer);
  assert.equal(db.row.data.completions.length, 2);
  assert.equal(c.meta.dirty, false);
});

test('una petición que llega con otra en marcha no se pierde', async () => {
  const db = server();
  const { app, c } = device(db, start());
  app.act((s) => mark(s, 0));
  const first = c.sync();
  await wait(3);
  app.act((s) => mark(s, 1));
  c.sync();
  await first;
  clearTimeout(c._timer);
  assert.equal(db.row.data.completions.length, 2);
  assert.equal(c._running, null);
});

test('bienvenida hecha en Safari y en la app de inicio: se juntan sin preguntar y sin hábitos repetidos', async () => {
  const safari = start();
  mark(safari, 0);
  const home = start(['leer 10 páginas ', 'Hablar con un amigo o familiar']);
  mark(home, 0);
  mark(home, 1);
  const db = server({ user_id: 'ana', data: safari, updated_at: '2026-12-31T10:00:00.000Z' });
  const { app, c } = device(db, home);
  await c.sync();
  assert.deepEqual(app.state.challenges.map((x) => x.title.trim().toLowerCase()).sort(), ['hablar con un amigo o familiar', 'leer 10 páginas', 'salir a la calle 10 minutos']);
  assert.equal(app.state.completions.length, 2); // «Leer» marcado en los dos es una marca
  assert.ok(app.state.completions.every((x) => app.state.challenges.some((h) => h.id === x.challengeId)));
  assert.equal(db.row.data.completions.length, 2);
});

test('la app recién puesta en la pantalla de inicio trae lo de Safari, y sin estrenar no sube nada', async () => {
  const safari = start();
  mark(safari, 0);
  const db = server({ user_id: 'ana', data: safari, updated_at: '2026-12-31T10:00:00.000Z' });
  const { app, c } = device(db, normalize(defaultState(DAY)));
  await c.sync();
  assert.equal(app.state.completions.length, 1);
  assert.equal(app.state.challenges.length, 2);
  const empty = server();
  const b = device(empty, normalize(defaultState(DAY)));
  await b.c.sync();
  assert.equal(empty.row, null);
  assert.equal(b.c.seen, true);
});

test('haber elegido hábitos, una tarea o una nota ya son datos: no se pisan', () => {
  assert.equal(hasData(start()), true);
  for (const k of ['tasks', 'notes']) assert.equal(hasData({ ...normalize(defaultState(DAY)), [k]: [{ id: 'x' }] }), true);
  assert.equal(hasData(normalize(defaultState(DAY))), false);
});

test('lo que la versión de antes dio por subido sin estarlo se sube ahora', async () => {
  assert.equal(wasMissed({ syncedAt: '2026-12-31T10:00:00.000Z', changedAt: '2026-12-31T10:00:00.300Z' }), true);
  assert.equal(wasMissed({ syncedAt: '2026-12-31T10:00:00.000Z', changedAt: '2026-12-31T09:59:58.000Z' }), false);
  const cloudState = start();
  const here = structuredClone(cloudState);
  mark(here, 0);
  const db = server({ user_id: 'ana', data: cloudState, updated_at: '2026-12-31T10:00:00.000Z' });
  mem.clear();
  const meta = JSON.stringify({ syncedAt: '2026-12-31T10:00:00.000Z', changedAt: '2026-12-31T10:00:00.300Z', dirty: false });
  const app = { state: here, replaceState(n) { this.state = n; }, views: {} };
  mem.set('mi-vida-nube', meta);
  const c = new Cloud(app, { client: db.client });
  c.user = { id: 'ana' };
  await c.sync();
  assert.equal(db.row.data.completions.length, 1);
});

test('si falla, se queda pendiente y luego sube', async () => {
  const db = server();
  db.fail = true;
  const { app, c } = device(db, start());
  app.act((s) => mark(s, 0));
  await c.sync();
  assert.equal(c.status, 'error');
  assert.equal(c.meta.dirty, true);
  assert.equal(c.seen, false);
  clearTimeout(c._timer);
  db.fail = false;
  await c.sync();
  clearTimeout(c._timer);
  assert.equal(db.row.data.completions.length, 1);
});

test('al salir se manda en un solo viaje que no pisa a nadie, y sigue pendiente hasta comprobar que llegó', async () => {
  const db = server();
  const { app, c } = device(db, start());
  app.act(() => {});
  await c.sync();
  clearTimeout(c._timer);
  const sent = [];
  globalThis.fetch = async (url, o) => (sent.push([url, o]), { ok: true });
  c._token = 't';
  app.act((s) => mark(s, 0));
  clearTimeout(c._timer);
  c.flush();
  c.flush();
  assert.equal(sent.length, 1);
  const [url, o] = sent[0];
  assert.equal(o.method, 'PATCH');
  assert.equal(o.keepalive, true);
  assert.ok(decodeURIComponent(url).endsWith(`updated_at=in.("${db.row.updated_at}")`));
  assert.equal(c.meta.dirty, true);
  db.row = JSON.parse(o.body);
  await c.sync();
  assert.equal(c.meta.dirty, false);
  assert.equal(app.state.completions.length, 1);
  assert.equal(localStorage.getItem('mi-vida-copias'), null); // sin copias de rescate de más
});

test('si te vas mientras se está subiendo algo, el envío de salida vale también para esa subida', async () => {
  const db = server();
  const { app, c } = device(db, start());
  await c.sync();
  c._token = 't';
  const before = db.row.updated_at;
  let url;
  globalThis.fetch = async (u) => ((url = u), { ok: true });
  app.act((s) => mark(s, 0));
  db.onWrite = () => ((db.onWrite = null), app.act((s) => mark(s, 1)), c.flush());
  await wait(3);
  await c.sync();
  clearTimeout(c._timer);
  const q = decodeURIComponent(url);
  assert.ok(q.includes(`"${before}"`) && q.split('","').length === 2, q);
});

test('dos cuentas en el mismo aparato no se mezclan, y lo pendiente de cada una vuelve', async () => {
  const db = server();
  const { app, c } = device(db, start());
  await c.sync();
  db.fail = true;
  app.act((s) => mark(s, 0));
  await c.sync();
  clearTimeout(c._timer);
  const ana = db.row;
  db.row = null;
  db.fail = false;
  c.user = { id: 'leo' };
  await c.sync();
  assert.equal(app.state.completions.length, 0);
  assert.equal(db.row, null);
  db.row = ana;
  c.user = { id: 'ana' };
  await c.sync();
  assert.equal(app.state.completions.length, 1);
  assert.equal(db.row.data.completions.length, 1);
});

test('dos pestañas: se coge lo último que guardó la otra', () => {
  mem.clear();
  const s = start();
  save(s);
  assert.equal(savedElsewhere(), null);
  const other = structuredClone(s);
  mark(other, 0);
  mem.set('mi-vida', JSON.stringify(other));
  assert.equal(savedElsewhere().completions.length, 1);
  assert.equal(savedElsewhere(), null);
});

test('una marca por hábito y día: se queda la de más cantidad', () => {
  assert.deepEqual(oneMarkADay([{ id: 'a', challengeId: 'h', date: DAY, amount: 5 }, { id: 'b', challengeId: 'h', date: DAY, amount: 20 }, { id: 'c', challengeId: 'h', date: '2026-12-30' }, { id: 'd' }]).map((x) => x.id), ['b', 'c', 'd']);
  const a = start(), b = start(undefined, 'sueno');
  a.settings.modules.notas = true;
  b.settings.modules = { ...b.settings.modules, notas: false, sueno: true };
  const m = mergeFirst(a, b).settings.modules;
  assert.ok(m.notas && m.sueno);
});

test('el tutorial solo espera si hay una ventana abierta de verdad', () => {
  const src = readFileSync('src/ui/tour.js', 'utf8');
  assert.match(src, /if \(sheetOpen\(\) \|\| overlayOpen\(\)\)/);
  assert.ok(!src.includes("'#overlay.in, .ob'")); // el orbe de Hoy lleva la clase «ob» y lo bloqueaba para siempre
});
