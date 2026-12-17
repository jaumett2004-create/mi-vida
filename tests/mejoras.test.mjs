import test from 'node:test';
import assert from 'node:assert/strict';
import { defaultState, normalize } from '../src/state/store.js';
import { syncLinked, guessLink } from '../src/state/habitlink.js';
import * as G from '../src/state/game.js';

const D = '2026-12-06';

test('hábitos enlazados: se completan solos con el estudio y el entreno del día', () => {
  const s = normalize(defaultState(D));
  s.challenges = [
    { id: 'e', title: '2 h de estudio', type: 'diario', stat: 'intelecto', xp: 40, link: guessLink('2 h de estudio') },
    { id: 'g', title: 'Entrenar 45 min', type: 'diario', stat: 'fisico', xp: 30, link: guessLink('Entrenar 45 min') },
    { id: 'm', title: 'Estudiar', type: 'diario', stat: 'intelecto', xp: 30, goal: { amount: 90, unit: 'min' }, link: { kind: 'estudio', minutes: 90 } },
    { id: 'x', title: 'Meditar', type: 'diario', stat: 'mente', xp: 20, link: null },
  ];
  s.completions = [];
  assert.deepEqual(s.challenges[0].link, { kind: 'estudio', minutes: 120 });
  s.atpl.sessions = [{ id: 1, date: D, minutes: 70, subjectId: 'a' }];
  assert.equal(syncLinked(s, D).length, 0);
  assert.equal(G.progressOf(s, s.challenges[2], D).done, 70, 'la meta en minutos se va rellenando');
  s.atpl.sessions.push({ id: 2, date: D, minutes: 50, subjectId: 'b' }); // otra asignatura: suma
  const done = syncLinked(s, D).map((c) => c.id);
  assert.ok(done.includes('e') && done.includes('m'));
  assert.ok(G.isDone(s, s.challenges[0], D));
  s.workouts = [{ id: 'w', date: D, minutes: 50, sportId: 'gym' }];
  assert.deepEqual(syncLinked(s, D).map((c) => c.id), ['g']);
  // borras la sesión → ya no llega: se desmarca solo lo que marcó la app
  s.atpl.sessions = [{ id: 1, date: D, minutes: 70, subjectId: 'a' }];
  syncLinked(s, D);
  assert.ok(!G.isDone(s, s.challenges[0], D));
  assert.ok(!G.isDone(s, s.challenges[3], D));
  // normalize enlaza una vez los hábitos que no tenían nada
  const n = normalize({ ...s, challenges: [{ id: 'z', title: 'Gimnasio', type: 'diario', stat: 'fisico', xp: 20 }] });
  assert.equal(n.challenges[0].link.kind, 'entreno');
  const n2 = normalize({ ...s, challenges: [{ id: 'z', title: 'Gimnasio', type: 'diario', stat: 'fisico', xp: 20, link: null }] });
  assert.equal(n2.challenges[0].link, null, 'si lo quitaste, no vuelve');
});

test('organizador: un evento movible cambia de hora si choca; uno indispensable no; sin XP si no mejora nada', async () => {
  const O = await import('../src/state/organizer.js');
  const s = normalize(defaultState(D));
  s.challenges = []; s.events = []; s.tasks = []; s.trainingPlan = [];
  s.atpl.subjects.forEach((x) => (x.status = 'aprobada'));
  s.settings.day = { start: '08:00', end: '22:00', lunch: '14:00', lunchMin: 60, dinner: '21:00', dinnerMin: 30, blocked: [{ label: 'Trabajo', from: '09:00', to: '13:00', days: [] }] };
  s.events.push({ id: 'perro', title: 'Dar de comer al perro', type: 'personal', date: D, start: '18:00', end: '18:15', movable: true, noXp: true, done: false });
  s.events.push({ id: 'banco', title: 'Banco', type: 'personal', date: D, start: '10:00', end: '11:00', movable: true, done: false }); // choca con el trabajo
  s.events.push({ id: 'medico', title: 'Médico', type: 'personal', date: D, start: '16:00', end: '17:00', done: false });
  const r = O.organize(s, { from: D, days: 1 });
  const at = Object.fromEntries(r.plan[D].map((b) => [b.ref?.eventId, b]));
  assert.equal(at.perro.start, '18:00', 'si su hueco está libre, se queda a su hora');
  assert.ok(at.banco.moved && (at.banco.end <= '09:00' || at.banco.start >= '13:00'), 'el que choca se mueve fuera del trabajo');
  assert.equal(at.medico, undefined, 'el indispensable no se toca');
  O.acceptOrganized(s, r, (p) => p + Math.random());
  assert.equal(s.events.filter((e) => e.id === 'banco').length, 1, 'se cambia la hora, no se duplica');
  assert.equal(s.events.find((e) => e.id === 'banco').start, at.banco.start);
  // no mejora nada
  s.events.find((e) => e.id === 'perro').done = true;
  s.events.find((e) => e.id === 'medico').done = true;
  const L = G.ledger(s).filter((x) => x.source === 'agenda');
  assert.equal(L.length, 1, 'solo suma el que mejora algo');
});

test('cuentas: saldo de cada una, gastos e ingresos con cuenta, cambios entre cuentas y corregir saldo', async () => {
  const M = await import('../src/state/money.js');
  const s = normalize(defaultState(D));
  let n = 0;
  const id = (p) => `${p}${++n}`;
  const tr = M.addAccount(s, { name: 'Trade Republic', icon: '📈', balance: '2.500' }, id);
  const im = M.addAccount(s, { name: 'imagin', icon: '💳', balance: '1.200,50' }, id);
  M.addExpense(s, { amount: '20,5', cat: 'comida', date: D, account: im.id }, id);
  M.addExpense(s, { amount: 10, cat: 'comida', date: D }, id); // sin cuenta: no toca ninguna
  M.addIncome(s, { amount: 1000, kind: 'nomina', date: D, account: im.id }, id);
  M.transfer(s, { from: tr.id, to: im.id, amount: 100, date: D }, id);
  assert.equal(M.accountBalance(s, tr), 2400);
  assert.equal(M.accountBalance(s, im), 2280);
  assert.equal(M.totalBalance(s), 4680);
  M.setAccountBalance(s, im.id, '2.000');
  assert.equal(M.accountBalance(s, M.accountOf(s, im.id)), 2000, 'corregir: "ahora tengo 2.000"');
  M.setAccountBalance(s, im.id, '2.280');
  M.deleteAccount(s, tr.id);
  assert.equal(M.accountsOf(s).length, 1);
  assert.equal(M.accountBalance(s, M.accountsOf(s)[0]), 2280, 'la otra cuenta no cambia');
  assert.ok(!s.money.transfers.length && s.money.expenses.length === 2, 'los gastos se quedan');
});

test('tareas pendientes: se sugieren por fecha, prioridad y espera', async () => {
  const { suggestTasks, newTask } = await import('../src/state/organizer.js');
  let i = 0;
  const id = () => `tk${++i}`;
  const st = { events: [], tasks: [
    newTask(id, { title: 'Sin fecha vieja', created: '2026-11-20', priority: 'baja' }),
    newTask(id, { title: 'Vence mañana', deadline: '2026-12-07', created: '2026-12-01' }),
    newTask(id, { title: 'Alta sin fecha', priority: 'alta', created: '2026-12-05' }),
    { ...newTask(id, { title: 'Hecha' }), done: true },
  ] };
  const s = suggestTasks(st, '2026-12-06', 3);
  assert.deepEqual(s.map((x) => x.task.title), ['Vence mañana', 'Alta sin fecha', 'Sin fecha vieja']);
  assert.equal(s[0].why, 'vence mañana');
  assert.equal(s[0].urgent, true);
  assert.match(s[2].why, /16 días/);
});

test('avisos: eventos con antelación, sin bloques del organizador ni eventos de todo el día', async () => {
  const { computePushQueue } = await import('../src/state/briefing.js');
  const st = normalize(defaultState());
  st.events.push(
    { id: 'e1', title: 'Dentista', type: 'personal', date: '2026-12-07', start: '10:00', end: '11:00' },
    { id: 'e2', title: 'Bloque', type: 'personal', date: '2026-12-07', start: '12:00', end: '13:00', planned: true },
    { id: 'e3', title: 'Cumple', type: 'personal', date: '2026-12-08', allDay: true },
    { id: 'e4', title: 'Madrugón', type: 'personal', date: '2026-12-08', start: '00:05', end: '01:00' },
    { id: 'e5', title: 'Hecho', type: 'personal', date: '2026-12-07', start: '18:00', end: '19:00', done: true },
  );
  const q = computePushQueue(st, '2026-12-07', { lead: 15 });
  assert.deepEqual(q.map((x) => [x.at, x.title]), [['2026-12-07T09:45', '⏰ Dentista'], ['2026-12-07T23:50', '⏰ Madrugón']]);
  assert.equal(q[0].body, 'A las 10:00 · en 15 min');
  assert.equal(computePushQueue(st, '2026-12-07', { lead: 15, now: '2026-12-07T10:00' }).length, 1);
});

test('avisos: la campanita de un evento manda su propia antelación', async () => {
  const { computePushQueue } = await import('../src/state/briefing.js');
  const st = normalize(defaultState());
  st.events.push(
    { id: 'a', title: 'Clase', type: 'personal', date: '2026-12-07', start: '10:00', end: '11:00', remindMin: 60 },
    { id: 'b', title: 'Bloque', type: 'personal', date: '2026-12-07', start: '12:00', end: '13:00', planned: true, remindMin: 5 },
    { id: 'c', title: 'Normal', type: 'personal', date: '2026-12-07', start: '16:00', end: '17:00' },
  );
  const q = computePushQueue(st, '2026-12-07', { lead: 15 });
  assert.deepEqual(q.map((x) => [x.at, x.title]), [['2026-12-07T09:00', '⏰ Clase'], ['2026-12-07T11:55', '⏰ Bloque'], ['2026-12-07T15:45', '⏰ Normal']]);
  assert.equal(q[0].body, 'A las 10:00 · en 1 h');
  // con los avisos de eventos apagados, solo los que tienen campanita
  assert.deepEqual(computePushQueue(st, '2026-12-07', { lead: 15, ownOnly: true }).map((x) => x.title), ['⏰ Clase', '⏰ Bloque']);
});

test('avisos: no se avisa de una racha que ya se ha roto', async () => {
  const { computeBriefing } = await import('../src/state/briefing.js');
  const st = normalize(defaultState());
  st.createdAt = '2026-11-01';
  const ch = st.challenges.find((c) => c.type === 'diario');
  st.challenges = [ch];
  for (const d of ['2026-12-04', '2026-12-05', '2026-12-06']) G.toggleChallenge(st, ch.id, d);
  assert.equal(computeBriefing(st, '2026-12-07').streak, 3); // ayer cumplido: racha viva
  assert.equal(computeBriefing(st, '2026-12-09').streak, 0); // el 8 no se hizo nada: ya rota
});

test('ámbitos de serie: se editan (nombre, color, emoji) y el emoji va delante del título', async () => {
  const A = await import('../src/state/agenda.js');
  const st = normalize(defaultState());
  st.typeEdits.personal = { name: 'Casa', color: '#30d158', emoji: '🐶' };
  st.events.push({ id: 'p1', title: 'Dar de comer al perro', type: 'personal', date: '2026-12-07', start: '12:00', end: '12:30' });
  st.events.push({ id: 'p2', title: '🐶 Paseo', type: 'personal', date: '2026-12-07', start: '19:00', end: '19:30' });
  const t = A.typeOf('personal', st);
  assert.equal(t.name, 'Casa');
  assert.equal(t.builtIn, true);
  const items = A.itemsInRange(st, '2026-12-07', '2026-12-07').filter((i) => i.source === 'app');
  assert.deepEqual(items.map((i) => i.title), ['🐶 Dar de comer al perro', '🐶 Paseo']);
  assert.equal(items[0].color, '#30d158');
  assert.equal(A.firstGrapheme('👨‍👩‍👧 familia'), '👨‍👩‍👧');
  assert.ok(A.TYPE_COLORS.length >= 24);
});

test('color: los colores antiguos pasan una vez a «Fuego» y luego se respetan', async () => {
  const { normalize } = await import('../src/state/store.js');
  const a = normalize({ settings: { accent: 'turquesa' } });
  assert.equal(a.settings.accent, 'fuego');
  a.settings.accent = 'rojo';
  assert.equal(normalize(a).settings.accent, 'rojo');
});

test('cuentas: la foto del banco solo se acepta si es una imagen pequeña de la app', async () => {
  const M = await import('../src/state/money.js');
  const ok = 'data:image/jpeg;base64,' + 'A'.repeat(100);
  assert.equal(M.accountImg({ img: ok }), ok);
  assert.equal(M.accountImg({ img: 'javascript:alert(1)' }), null);
  assert.equal(M.accountImg({ img: 'data:image/svg+xml;base64,AAAA' }), null);
  assert.equal(M.accountImg({ img: 'data:image/png;base64,AA" onerror="x' }), null);
  assert.equal(M.accountImg({ img: 'data:image/jpeg;base64,' + 'A'.repeat(70000) }), null);
  assert.equal(M.accountImg({ icon: '🏦' }), null);
});

test('cuentas: el color de la cuenta solo vale si es uno de la paleta', async () => {
  const M = await import('../src/state/money.js');
  assert.equal(M.accountColor({ color: '#7a5af8' }), '#7a5af8');
  assert.equal(M.accountColor({ color: 'red;background:url(x)' }), null);
  assert.equal(M.accountColor({ color: '#123456' }), null);
  assert.equal(M.accountColor({}), null);
  assert.equal(M.ACCOUNT_COLORS.length, 8);
});
