// Revisión general (10 dic 2026): arreglos para no perder datos.
import test from 'node:test';
import assert from 'node:assert/strict';

// memoria falsa del navegador
const mem = new Map();
globalThis.localStorage = {
  getItem: (k) => (mem.has(k) ? mem.get(k) : null),
  setItem: (k, v) => mem.set(k, String(v)),
  removeItem: (k) => mem.delete(k),
  key: (i) => [...mem.keys()][i] ?? null,
  get length() {
    return mem.size;
  },
};

const { defaultState, load } = await import('../src/state/store.js');
const { hasData } = await import('../src/state/sync.js');
const { dayOfYear } = await import('../src/state/dates.js');

test('un aparato con solo gastos, eventos o tarjetas NO cuenta como vacío', () => {
  assert.equal(hasData(defaultState('2026-12-10')), false, 'recién instalada: vacía');
  const conGasto = defaultState('2026-12-10');
  conGasto.money.expenses.push({ id: 'g1', amount: 12, date: '2026-12-10' });
  assert.equal(hasData(conGasto), true, 'un gasto ya son datos');
  const conEvento = defaultState('2026-12-10');
  conEvento.events.push({ id: 'e1', title: 'Dentista', date: '2026-12-11' });
  assert.equal(hasData(conEvento), true, 'un evento ya son datos');
  const conTarjeta = defaultState('2026-12-10');
  conTarjeta.cards.push({ id: 'c1', front: 'a', back: 'b' });
  assert.equal(hasData(conTarjeta), true, 'una tarjeta ya son datos');
});

test('si la memoria está estropeada, el texto original se aparta (no se pierde)', () => {
  mem.clear();
  mem.set('mi-vida', '{esto no es json');
  const s = load();
  assert.ok(s && s.settings, 'la app arranca igual');
  const apartado = [...mem.keys()].find((k) => k.startsWith('mi-vida-estropeado-'));
  assert.ok(apartado, 'se guarda una copia del texto estropeado');
  assert.equal(mem.get(apartado), '{esto no es json');
});

test('día del año: igual en invierno y en verano (sin desfase por el cambio de hora)', () => {
  assert.equal(dayOfYear('2026-01-01'), 1);
  assert.equal(dayOfYear('2026-03-31'), 90);
  assert.equal(dayOfYear('2026-07-01'), 182);
  assert.equal(dayOfYear('2026-12-31'), 365);
});

test('memoria llena: tus datos se guardan quitando copias viejas', async () => {
  const { save } = await import('../src/state/store.js');
  mem.clear();
  const LIMITE = 6000; // memoria pequeña de mentira
  const used = () => [...mem.entries()].reduce((a, [k, v]) => a + k.length + v.length, 0);
  const real = globalThis.localStorage.setItem;
  globalThis.localStorage.setItem = (k, v) => {
    const antes = mem.get(k);
    mem.set(k, String(v));
    if (used() > LIMITE) {
      antes === undefined ? mem.delete(k) : mem.set(k, antes);
      throw new Error('QuotaExceededError');
    }
  };
  try {
    mem.set('mi-vida-copias', JSON.stringify(Array.from({ length: 6 }, (_, i) => ({ at: i, state: { x: 'a'.repeat(400) } }))));
    mem.set('mi-vida-base', 'b'.repeat(1500));
    const datos = { hoy: 'c'.repeat(2500) };
    assert.equal(save(datos), true, 'se guarda');
    assert.equal(mem.get('mi-vida'), JSON.stringify(datos), 'tus datos están enteros');
    assert.ok(JSON.parse(mem.get('mi-vida-copias') || '[]').length < 6, 'se han quitado copias viejas');
  } finally {
    globalThis.localStorage.setItem = real;
  }
});

test('hábito de ayer: se puede apuntar en días pasados recientes y cuenta para la racha', async () => {
  const { defaultState: fresh } = await import('../src/state/store.js');
  const { toggleOn, canMarkOn, pastDayItems } = await import('../src/state/habitplus.js');
  const G = await import('../src/state/game.js');
  const HOY = '2026-12-11';
  const s = fresh('2026-12-01');
  const ch = s.challenges.find((c) => c.type === 'diario' && !c.goal);
  assert.equal(canMarkOn(s, '2026-12-10', HOY), true, 'ayer sí');
  assert.equal(canMarkOn(s, HOY, HOY), false, 'hoy se marca en la lista normal');
  assert.equal(canMarkOn(s, '2026-12-01', HOY), false, 'hace 10 días no');
  const r = toggleOn(s, ch.id, '2026-12-10', HOY);
  assert.equal(r.done, true);
  assert.ok(s.completions.some((c) => c.challengeId === ch.id && c.date === '2026-12-10'), 'queda con la fecha de ayer');
  assert.equal(pastDayItems(s, '2026-12-10').find((x) => x.ch.id === ch.id).st, 'done');
  toggleOn(s, ch.id, '2026-12-10', HOY);
  assert.equal(pastDayItems(s, '2026-12-10').find((x) => x.ch.id === ch.id).st, 'todo', 'se puede desmarcar');
  assert.equal(toggleOn(s, ch.id, '2026-11-01', HOY).refused, true, 'muy antiguo: no');
  // con cantidad: se apunta completo
  const g = s.challenges.find((c) => c.type === 'diario' && c.goal?.amount);
  if (g) {
    toggleOn(s, g.id, '2026-12-10', HOY);
    assert.ok(G.isDone(s, g, '2026-12-10'), 'hábito con meta, completo');
  }
});

test('gastos hormiga: el café de 1,50 € tres veces por semana', async () => {
  const M = await import('../src/state/money.js');
  const cafe = { name: 'Café', price: 1.5, times: 3, per: 'semana' };
  assert.equal(M.antYearly(cafe), 234, '1,50 × 3 × 52 semanas = 234 € al año');
  assert.equal(M.antMonthly(cafe), 19.5);
  assert.equal(M.antSaving({ ...cafe, goal: 1 }), 156, 'bajando a 1 vez ahorras 156 € al año');
  assert.equal(M.antSaving({ ...cafe, goal: 5 }), null, 'una «meta» mayor no es ahorro');
  assert.equal(M.antYearly({ price: 1, times: 1, per: 'dia' }), 365);
  assert.equal(M.antYearly({ price: 15, times: 2, per: 'mes' }), 360);
  // 100 €/mes 10 años al 5 %: ~15.528 €
  assert.ok(Math.abs(M.antFuture(100) - 15528) < 5);
  const { defaultState, normalize } = await import('../src/state/store.js');
  const s = normalize({ ...defaultState('2026-12-11'), money: { expenses: [] } });
  assert.deepEqual(s.money.ants, [], 'los datos viejos sin hormigas se arreglan solos');
  s.money.ants.push({ id: 'a1', ...cafe });
  assert.equal(M.antsSummary(s).year, 234);
});

test('hábitos: mes por colores (perfecto, ≥80 %, ≥50 %, algo, nada)', async () => {
  const { tierOf, monthGrid } = await import('../src/state/habits.js');
  assert.equal(tierOf({ n: 5, total: 5, frac: 1 }), 'perfect');
  assert.equal(tierOf({ n: 4, total: 5, frac: 0.8 }), 'p80');
  assert.equal(tierOf({ n: 3, total: 5, frac: 0.6 }), 'p50');
  assert.equal(tierOf({ n: 1, total: 5, frac: 0.2 }), 'low');
  assert.equal(tierOf({ n: 0, total: 5, frac: 0 }), 'zero');
  const { defaultState } = await import('../src/state/store.js');
  const s = defaultState('2026-12-01');
  const dailies = s.challenges.filter((c) => c.type === 'diario');
  dailies.forEach((c, i) => s.completions.push({ id: 'p' + i, challengeId: c.id, date: '2026-12-02', xp: 1, type: 'diario', amount: c.goal?.amount }));
  const g = monthGrid(s, '2026-12', '2026-12-11');
  assert.equal(g.days.length, 31);
  assert.equal(g.lead, 1, 'el 1 de diciembre de 2026 es martes');
  assert.equal(g.days[1].tier, 'perfect', 'el día 2 lo hizo todo');
  assert.equal(g.days[2].tier, 'zero', 'el día 3, nada');
  assert.equal(g.days[20].tier, 'future');
  assert.equal(g.count.perfect, 1);
});

test('logros difíciles: días perfectos y serie de perfectos', async () => {
  const G = await import('../src/state/game.js');
  const { defaultState } = await import('../src/state/store.js');
  const s = defaultState('2026-11-01');
  const dailies = s.challenges.filter((c) => c.type === 'diario');
  const mark = (date) => dailies.forEach((c, i) => s.completions.push({ id: date + i, challengeId: c.id, date, xp: 1, type: 'diario', amount: c.goal?.amount }));
  ['2026-11-02', '2026-11-03', '2026-11-04', '2026-11-10'].forEach(mark);
  s.completions.push({ id: 'z', challengeId: dailies[0].id, date: '2026-11-05', xp: 1, type: 'diario' }); // a medias
  assert.equal(G.perfectDays(s).length, 4);
  assert.equal(G.perfectRun(s), 3);
  assert.ok(G.ACHIEVEMENTS.every((a) => G.ACH_TIERS.some((t) => t.key === a.tier)), 'todos tienen dificultad');
  assert.equal(new Set(G.ACHIEVEMENTS.map((a) => a.id)).size, G.ACHIEVEMENTS.length, 'sin ids repetidos');
  assert.ok(G.ACHIEVEMENTS.filter((a) => a.tier === 'leyenda').length >= 8);
});

// ---------- Entreno: más deportes, calorías del reloj y gimnasio ----------
import * as TR from '../src/state/training.js';

test('cada deporte del catálogo tiene calorías del Compendium en las 3 intensidades', () => {
  for (const c of TR.SPORT_CATALOG) {
    const t = TR.SPORT_METS[c.key];
    assert.ok(t, `falta ${c.key}`);
    for (const i of ['suave', 'media', 'alta']) assert.ok(t[i].met > 1 && t[i].met < 20 && t[i].code, `${c.key} ${i}`);
    assert.ok(t.suave.met <= t.media.met && t.media.met <= t.alta.met, `${c.key} ordenado`);
  }
});

test('natación media 1 h con 70 kg ≈ 406 kcal; las del reloj mandan', () => {
  const sport = { kind: 'other', metKey: 'natacion' };
  const w = { minutes: 60, intensity: 'media' };
  assert.equal(TR.kcalFor(sport, w, 70), 406);
  assert.equal(TR.sessionKcal(sport, w, 70), 406);
  assert.equal(TR.sessionKcal(sport, { ...w, kcalOwn: 512 }, 70), 512);
});

test('gimnasio: volumen, series anteriores, mejor 1RM y plantillas', () => {
  const st = {
    workouts: [
      { id: 'a', date: '2026-12-01', exercises: [{ name: 'Sentadilla', sets: [{ kg: 60, reps: 8 }, { kg: 70, reps: 5 }] }] },
      { id: 'b', date: '2026-12-05', exercises: [{ name: 'Sentadilla', sets: [{ kg: 65, reps: 8 }, { kg: '', reps: '' }] }] },
    ],
  };
  assert.equal(TR.workoutVolume(st.workouts[0]), 830);
  assert.equal(TR.setCount(st.workouts[1]), 1);
  assert.deepEqual(TR.previousSets(st, 'Sentadilla').map((s) => s.kg), [65]);
  assert.deepEqual(TR.previousSets(st, 'Sentadilla', 'b').map((s) => s.kg), [60, 70]);
  assert.ok(Math.abs(TR.bestOrm(st, 'Sentadilla') - 82.333) < 0.01);
  const r = TR.routineFrom(st.workouts[0], 'Pierna', 'rt1');
  assert.deepEqual(r, { id: 'rt1', name: 'Pierna', exercises: [{ name: 'Sentadilla', sets: 2 }] });
  const ex = TR.exercisesFromRoutine(st, r);
  assert.deepEqual(ex[0].sets, [{ reps: 8, kg: 65 }, { reps: '', kg: '' }]);
});

// ---------- Tareas: buscar huecos y preguntar ----------
import * as OR from '../src/state/organizer.js';
import * as SPK from '../src/state/sleepplus.js';
import { defaultState as DS } from '../src/state/store.js';

test('huecos para una tarea: hasta 5, respeta la franja y no pisa lo ya planificado', () => {
  const st = DS('2026-12-01');
  st.challenges = [];
  st.tasks = [OR.newTask(() => 'tk1', { title: 'Presentación', minutes: 60, pref: 'tarde' }), OR.newTask(() => 'tk2', { title: 'Llamar', minutes: 30 })];
  const s1 = OR.slotsForTask(st, st.tasks[0], { from: '2026-12-14', days: 7 });
  assert.equal(s1.length, 5);
  assert.ok(s1.every((x) => x.inPref && x.start >= '14:00' && x.start < '20:00'));
  assert.ok(s1.every((x) => x.minutes === 60));
  OR.scheduleTask(st, 'tk1', s1[0], (p) => `${p}x`);
  assert.ok(OR.scheduledBlock(st, 'tk1', '2026-12-14'));
  // la otra tarea no puede caer encima
  const s2 = OR.slotsForTask(st, st.tasks[1], { from: s1[0].date, days: 1, max: 10 });
  const ov = s2.filter((x) => x.date === s1[0].date && x.start < s1[0].end && x.end > s1[0].start);
  assert.equal(ov.length, 0);
  assert.deepEqual(OR.unscheduled(st, '2026-12-14').map((x) => x.task.id), ['tk2']);
});

test('con fecha límite no propone huecos después de ella', () => {
  const st = DS('2026-12-01');
  st.challenges = [];
  const t = OR.newTask(() => 'tk', { title: 'Informe', minutes: 45, deadline: '2026-12-15' });
  const s = OR.slotsForTask(st, t, { from: '2026-12-14', days: 7 });
  assert.ok(s.length > 0 && s.every((x) => x.date <= '2026-12-15'));
  assert.equal(OR.dayName('2026-12-15', '2026-12-14'), 'mañana');
});

test('⚡ tareas difíciles: primero en tu hora de energía, solo si sabemos tu hora de despertar', () => {
  const st = DS('2026-12-01');
  st.challenges = [];
  const hard = OR.newTask(() => 'h', { title: 'Informe', minutes: 60, priority: 'alta' });
  const easy = OR.newTask(() => 'e', { title: 'Llamar', minutes: 15, priority: 'baja' });
  const peak = (d) => SPK.peakWindow(st, d);
  // sin hora de despertar conocida: nada de ⚡
  assert.equal(SPK.peakWindow(st, '2026-12-14'), null);
  assert.ok(OR.slotsForTask(st, hard, { from: '2026-12-14', peak }).every((x) => !x.peak));
  // pone que se despierta a las 7:00 → pico 9:00-12:00
  st.settings.sleepWake = '07:00';
  assert.deepEqual(SPK.peakWindow(st, '2026-12-14'), [540, 720]);
  const s = OR.slotsForTask(st, hard, { from: '2026-12-14', peak });
  assert.ok(s[0].peak && s[0].start >= '09:00' && s[0].start < '12:00');
  // lo fácil no se toca
  assert.ok(OR.slotsForTask(st, easy, { from: '2026-12-14', peak }).every((x) => !x.peak));
});
