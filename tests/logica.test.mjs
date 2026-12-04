// Tests automáticos de la lógica de "Mi vida". Se ejecutan con: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { defaultState, migrate, exportPayload, importPayload, validateImport, normalize, load, save } from '../src/state/store.js';
import * as G from '../src/state/game.js';
import { valueFromXp, xpFromValue, levelFromXp, levelCost, rankOf } from '../src/state/stats.js';
import { addDays } from '../src/state/dates.js';
import { schedule, review, dueCards, newCard } from '../src/state/srs.js';
import { logXp } from '../src/state/daylog.js';
import { missionOfDay, MISSIONS, missionReward } from '../src/state/missions.js';
import { PHRASES, phraseOfDay } from '../src/state/phrases.js';
import { kcalFor, metFor, personalRecords, workoutXp, mphFrom } from '../src/state/training.js';
import { startTimer, stopTimer, pauseTimer, resumeTimer } from '../src/state/atpl.js';
import { layoutDay, itemsInRange } from '../src/state/agenda.js';
import { buildIcs } from '../src/state/reminders.js';
import { uid } from '../src/state/store.js';
import { addCourse } from '../src/state/courses.js';

const D0 = '2026-11-02'; // lunes
const fresh = (created = '2026-11-01') => {
  const s = defaultState(created);
  for (const k in s.decay) s.decay[k].until = created;
  addCourse(s, uid, { template: 'atpl' }); // los tests usan las asignaturas del ATPL
  return s;
};

test('stats: fórmula 30 + 69·(1−e^(−xp/1500)) y su inversa', () => {
  assert.equal(valueFromXp(0), 30);
  assert.ok(Math.abs(valueFromXp(1500) - (30 + 69 * (1 - Math.exp(-1)))) < 1e-9);
  assert.ok(Math.abs(xpFromValue(valueFromXp(2345)) - 2345) < 1e-6);
  assert.ok(valueFromXp(1e9) < 99.01);
  assert.equal(rankOf(49.9).name, 'Bronce');
  assert.equal(rankOf(50).name, 'Plata');
  assert.equal(rankOf(85).name, 'Leyenda');
});

test('niveles: cada nivel cuesta 40 XP más que el anterior', () => {
  assert.deepEqual(levelFromXp(0), { level: 1, into: 0, need: 100, pct: 0 });
  assert.equal(levelFromXp(99).level, 1);
  assert.equal(levelFromXp(100).level, 2);
  assert.equal(levelFromXp(100 + 140).level, 3);
  assert.equal(levelCost(3), 180);
});

test('XP: completar un desafío da XP, +5 Disciplina y monedas; deshacer lo devuelve', () => {
  const s = fresh();
  const train = s.challenges[0];
  const r = G.toggleChallenge(s, train.id, D0);
  const d = G.derive(s, D0);
  assert.ok(r.done);
  assert.equal(d.xp.fisico, 60);
  assert.equal(d.xp.disciplina, 5);
  assert.equal(d.coins, 60);
  assert.equal(d.lifetime, 65);
  G.toggleChallenge(s, train.id, D0);
  assert.equal(G.derive(s, D0).xp.fisico, 0);
});

test('desafíos: semanal bloqueado otro día y se reinicia el lunes', () => {
  const s = fresh();
  const weekly = s.challenges.find((c) => c.type === 'semanal');
  G.toggleChallenge(s, weekly.id, '2026-11-02');
  assert.equal(G.toggleChallenge(s, weekly.id, '2026-11-04').locked, '2026-11-02');
  assert.equal(G.isDone(s, weekly, '2026-11-09'), false);
});

test('desafíos: reordenar dentro de su tipo', () => {
  const s = fresh();
  const [a, b] = s.challenges;
  G.moveChallenge(s, b.id, -1);
  assert.equal(s.challenges[0].id, b.id);
  assert.equal(s.challenges[1].id, a.id);
});

test('racha: días seguidos, se mantiene hasta el día siguiente', () => {
  const s = fresh();
  s.settings.streak = { min: 0.05 }; // con un mínimo bajo, basta con un hábito al día
  for (let i = 0; i < 5; i++) G.toggleChallenge(s, s.challenges[1].id, addDays('2026-11-10', i));
  assert.equal(G.streakOf(s, '2026-11-14'), 5);
  assert.equal(G.streakOf(s, '2026-11-15'), 5);
  assert.equal(G.streakOf(s, '2026-11-16'), 0);
});

test('desgaste: nada en 3 días, luego baja cada día y no se aplica dos veces', () => {
  const s = fresh();
  G.toggleChallenge(s, s.challenges[0].id, '2026-11-01');
  assert.deepEqual(G.applyDecay(s, '2026-11-04'), {});
  const lost = G.applyDecay(s, '2026-11-06');
  assert.ok(lost.fisico > 0);
  assert.ok(G.derive(s, '2026-11-06').xp.fisico < 60);
  assert.deepEqual(G.applyDecay(s, '2026-11-06'), {});
  const d = G.derive(s, '2026-11-06');
  assert.equal(d.idle.social, 5);
  assert.match(G.briefing(d, '2026-11-06').text, /lleva \d+ días sin moverse/);
});

test('logros: primer desafío da +25 monedas y no se repite', () => {
  const s = fresh();
  G.toggleChallenge(s, s.challenges[0].id, D0);
  assert.ok(G.checkAchievements(s, D0).some((a) => a.id === 'primer'));
  assert.equal(G.derive(s, D0).coins, 60 + 25);
  assert.equal(G.checkAchievements(s, D0).length, 0);
});

test('registro diario: dormir bien sube Energía, el ánimo Mental, gastos Dinero', () => {
  const x = logXp({ sleep: 7.5, mood: 4, spend: 12, water: 8, weight: 74, energy: 4 });
  const sum = (k) => x.filter((e) => e.stat === k).reduce((a, e) => a + e.xp, 0);
  assert.equal(sum('mente'), 5);
  assert.equal(sum('finanzas'), 15);
  assert.equal(sum('social'), 30 + 12 + 10, 'Energía: sueño + energía + agua');
  assert.equal(sum('fisico'), 3);
  assert.deepEqual(logXp({ sleep: 5 }), []);
  const s = fresh();
  s.log[D0] = { sleep: 8, spend: 0 };
  assert.equal(G.derive(s, D0).xp.finanzas, 15);
});

test('misiones: una por día, estable, con recompensa doble y detección automática', () => {
  assert.equal(missionOfDay(D0).id, missionOfDay(D0).id);
  const ids = new Set(Array.from({ length: 60 }, (_, i) => missionOfDay(addDays(D0, i)).id));
  assert.ok(ids.size >= 10, 'las misiones varían');
  for (const m of MISSIONS) assert.equal(missionReward(m), m.xp * 2);
  // buscar un día con la misión del agua y completarla registrando 8 vasos
  let day = D0;
  while (missionOfDay(day).id !== 'agua') day = addDays(day, 1);
  const s = fresh();
  assert.equal(G.completeMission(s, day), false);
  s.log[day] = { water: 8 };
  assert.equal(G.completeMission(s, day), true);
  assert.equal(G.derive(s, day).xp.fisico, missionReward(missionOfDay(day)));
  assert.equal(G.derive(s, day).xp.social, 10, 'el agua sube Energía');
  // una misión manual
  let mday = D0;
  while (missionOfDay(mday).goal) mday = addDays(mday, 1);
  const s2 = fresh();
  assert.equal(G.completeMission(s2, mday, true), true);
  G.undoMission(s2, mday);
  assert.equal(G.todayMission(s2, mday).done, false);
});

test('frases: al menos 60 y una cada día', () => {
  assert.ok(PHRASES.length >= 60);
  assert.ok(phraseOfDay(D0).text.length > 10);
});

test('repetición espaciada: Otra vez / Difícil / Bien / Fácil', () => {
  const c = newCard(uid, 's1', 'QNH', 'Presión al nivel del mar', D0);
  assert.equal(schedule(c, 'otra', D0).due, D0);
  assert.equal(schedule(c, 'bien', D0).due, addDays(D0, 1));
  assert.equal(schedule(c, 'facil', D0).interval, 4);
  let k = schedule(c, 'bien', D0); // 1 d
  k = schedule(k, 'bien', addDays(D0, 1)); // ×2,5
  assert.ok(k.interval >= 2);
  const hard = schedule(k, 'dificil', D0);
  const easy = schedule(k, 'facil', D0);
  assert.ok(easy.interval > hard.interval);
  assert.ok(hard.ease < k.ease && easy.ease > k.ease);
  const fail = schedule(k, 'otra', D0);
  assert.equal(fail.lapses, 1);
  assert.equal(fail.interval, 0);
  const s = fresh();
  s.cards.push(c);
  assert.equal(dueCards(s.cards, D0).length, 1);
  review(s, c.id, 'bien', D0);
  assert.equal(dueCards(s.cards, D0).length, 0);
  assert.equal(s.reviews[D0], 1);
  assert.equal(G.derive(s, D0).xp.intelecto, 1);
});

test('ATPL: el temporizador guarda la sesión y da XP a Intelecto', () => {
  const s = fresh();
  const t0 = 1_000_000;
  startTimer(s, s.atpl.subjects[7].id, 'libre', t0);
  pauseTimer(s, t0 + 30 * 60000);
  resumeTimer(s, t0 + 90 * 60000); // 1 h en pausa: no cuenta
  const ses = stopTimer(s, uid, t0 + 120 * 60000, D0);
  assert.equal(ses.minutes, 60);
  assert.equal(G.derive(s, D0).xp.intelecto, 18); // 60 min × 0,3
  startTimer(s, s.atpl.subjects[0].id, 'pomodoro', t0);
  assert.equal(stopTimer(s, uid, t0 + 40 * 60000, D0).minutes, 25);
});

test('entreno: kcal = MET × kg × horas; correr según ritmo; récords', () => {
  const s = fresh();
  const run = s.sports.find((x) => x.id === 'correr');
  const w = { minutes: 60, distanceKm: 9.656, intensity: 'media' }; // 6 mph
  assert.ok(Math.abs(mphFrom(9.656, 60) - 6) < 0.01);
  assert.equal(metFor(run, w).code, '12050');
  assert.equal(kcalFor(run, w, 70), Math.round(9.8 * 70 * 1));
  const gym = s.sports.find((x) => x.id === 'gimnasio');
  assert.equal(kcalFor(gym, { minutes: 30, intensity: 'alta' }, 80), Math.round(6 * 80 * 0.5));
  const padel = s.sports.find((x) => x.id === 'padel');
  assert.ok(workoutXp(padel, { minutes: 60, intensity: 'media' }).some((x) => x.stat === 'social'));
  s.workouts.push({ id: 'w1', sportId: 'gimnasio', date: D0, minutes: 45, intensity: 'media', exercises: [{ name: 'Sentadilla', sets: [{ reps: 5, kg: 100 }, { reps: 8, kg: 90 }] }] });
  const pr = personalRecords(s)[0];
  assert.equal(pr.kg, 100);
  assert.ok(Math.abs(pr.orm - 100 * (1 + 5 / 30)) < 0.01); // la mejor 1RM estimada es la de 100 kg × 5
  assert.ok(G.derive(s, D0).xp.fisico > 0);
});

test('agenda: los eventos que se pisan van en columnas', () => {
  const items = [
    { key: 'a', start: '10:00', end: '11:00' },
    { key: 'b', start: '10:30', end: '11:30' },
    { key: 'c', start: '12:00', end: '13:00' },
  ];
  const L = layoutDay(items);
  assert.equal(L.find((x) => x.key === 'a').ncols, 2);
  assert.notEqual(L.find((x) => x.key === 'a').col, L.find((x) => x.key === 'b').col);
  assert.equal(L.find((x) => x.key === 'c').ncols, 1);
  const s = fresh();
  s.trainingPlan.push({ id: 'p1', sportId: 'padel', weekday: 1, time: '19:00', minutes: 90 });
  const it = itemsInRange(s, D0, addDays(D0, 13));
  assert.equal(it.filter((i) => i.source === 'plan').length, 2);
  assert.equal(it[0].end, '20:30');
});

test('recordatorios: el .ics tiene repetición semanal y alarma', () => {
  const ics = buildIcs({ reminders: [{ id: 'r1', title: 'Estudiar, ATPL', time: '09:00', days: [1, 3] }] }, D0);
  assert.match(ics, /RRULE:FREQ=WEEKLY;BYDAY=MO,WE/);
  assert.match(ics, /DTSTART:20261102T090000/);
  assert.match(ics, /BEGIN:VALARM/);
  assert.match(ics, /SUMMARY:Estudiar\\, ATPL/);
});

test('copia de seguridad: exportar e importar deja los mismos datos', () => {
  const s = fresh();
  G.toggleChallenge(s, s.challenges[0].id, D0);
  s.log[D0] = { sleep: 7, mood: 4 };
  const json = JSON.parse(JSON.stringify(exportPayload(s)));
  assert.ok(validateImport(json));
  const back = importPayload(json);
  assert.deepEqual(G.derive(back, D0), G.derive(s, D0));
  assert.throws(() => importPayload({ hola: 1 }));
});

test('migración: los datos de la versión 1 se conservan al pasar a la 2', () => {
  // Formato exacto de la versión 1 (sin los apartados nuevos)
  const v1 = {
    version: 1,
    createdAt: '2026-11-30',
    challenges: [{ id: 'd1', title: 'Entrenar 45 min', stat: 'fisico', xp: 60, type: 'diario' }],
    completions: [{ id: 'c1', challengeId: 'd1', title: 'Entrenar 45 min', stat: 'fisico', xp: 60, bonus: 5, coins: 60, type: 'diario', date: '2026-11-30' }],
    rewards: [{ id: 'r1', title: 'Cena', cost: 400 }],
    redemptions: [],
    achievements: { primer: '2026-11-30' },
    decay: { fisico: { xp: 0, until: '2026-11-30' } },
    appearance: { wood: 'nogal', outfit: 'ninguna', hair: 'corto', beard: 'ninguna' },
  };
  const s = migrate(v1);
  assert.equal(s.version, 2);
  assert.equal(s.challenges.length, 1);
  assert.equal(s.completions.length, 1);
  assert.equal(s.appearance.wood, 'nogal');
  assert.equal(s.appearance.hair, 'corto');
  assert.ok(Array.isArray(s.atpl.subjects) && Array.isArray(s.atpl.courses), 'estudios listos (el curso se elige después)');
  assert.ok(Array.isArray(s.workouts) && s.log && s.settings);
  const d = G.derive(s, '2026-11-30');
  assert.equal(d.xp.fisico, 60);
  assert.equal(d.coins, 60 + 25 + G.DAY_OK_XP, 'el día cumplido también suma');
  // carga real desde localStorage: lee el formato antiguo y NO lo borra
  const mem = {};
  globalThis.localStorage = { getItem: (k) => mem[k] ?? null, setItem: (k, v) => (mem[k] = String(v)) };
  mem['mi-vida-v1'] = JSON.stringify(v1);
  const loaded = load();
  assert.equal(loaded.completions.length, 1);
  assert.ok(mem['mi-vida-v1'], 'la copia antigua sigue ahí');
  assert.ok(mem['mi-vida'], 'se ha guardado en el formato nuevo');
  loaded.log['2026-11-30'] = { sleep: 8 };
  save(loaded);
  assert.equal(load().log['2026-11-30'].sleep, 8);
  assert.deepEqual(normalize(null).challenges.length > 0, true);
});

test('historial y resumen semanal', () => {
  const s = fresh('2026-10-20');
  G.snapshot(s, '2026-10-31');
  for (let i = 0; i < 7; i++) {
    const d = addDays(D0, i);
    G.toggleChallenge(s, s.challenges[0].id, d);
    s.log[d] = { sleep: 7, spend: 10 };
    G.snapshot(s, d);
  }
  const series = G.historySeries(s, 30, addDays(D0, 6));
  assert.equal(series.length, 30);
  assert.ok(series[29].snap.values.fisico > 30);
  const w = G.weeklySummary(s, D0);
  assert.equal(w.challenges, 7);
  assert.equal(w.sleepAvg, 7);
  assert.equal(w.spend, 70);
  assert.ok(w.deltas.find((x) => x.key === 'fisico').delta > 0);
  assert.ok(w.tip.text.length > 5);
});

test('concepto del día: uno por día y +10 XP de Intelecto al aprenderlo', async () => {
  const { conceptOfDay, factOfDay, CONCEPTS, FACTS, LEARN_XP } = await import('../src/state/learn.js');
  assert.ok(CONCEPTS.length >= 30 && FACTS.length >= 30);
  assert.equal(conceptOfDay(D0).key, conceptOfDay(D0).key);
  assert.ok(new Set(CONCEPTS.map((c) => c.key)).size === CONCEPTS.length, 'claves únicas');
  assert.ok(factOfDay(D0).length > 10);
  const s = fresh();
  s.learned[D0] = conceptOfDay(D0).key;
  assert.equal(G.derive(s, D0).xp.intelecto, LEARN_XP);
  assert.equal(normalize(JSON.parse(JSON.stringify(s))).learned[D0], conceptOfDay(D0).key);
});

test('rachas con perdón: un comodín salva un día y se compra con monedas', () => {
  const s = fresh();
  s.settings.streak = { min: 0.05 };
  for (let i = 0; i < 4; i++) G.toggleChallenge(s, s.challenges[0].id, addDays(D0, i)); // 2-5 nov
  // el 6 no hace nada; el 7 abre la app
  assert.equal(G.streakOf(s, '2026-11-07'), 0);
  assert.equal(G.useFreezes(s, '2026-11-07'), 0, 'sin comodines no se salva');
  const coins = G.derive(s, '2026-11-07').coins;
  assert.ok(G.buyFreeze(s, '2026-11-07').ok);
  assert.equal(G.derive(s, '2026-11-07').coins, coins - G.FREEZE_COST);
  assert.equal(G.useFreezes(s, '2026-11-07'), 1);
  assert.equal(s.freezes, 0);
  assert.equal(G.streakOf(s, '2026-11-07'), 4, 'la racha sigue');
  G.toggleChallenge(s, s.challenges[0].id, '2026-11-07');
  assert.equal(G.streakOf(s, '2026-11-07'), 5);
  // un hueco de 2 días con 1 comodín: no se gasta (no alcanzaría)
  s.freezes = 1;
  assert.equal(G.useFreezes(s, '2026-11-10'), 0);
  assert.equal(s.freezes, 1);
});

test('modo vacaciones: ni rompe la racha ni desgasta los stats', () => {
  const s = fresh();
  s.settings.streak = { min: 0.05 };
  for (let i = 0; i < 3; i++) G.toggleChallenge(s, s.challenges[0].id, addDays(D0, i)); // 2-4 nov
  G.startPause(s, { to: '2026-11-12', reason: 'vacaciones' }, '2026-11-05');
  assert.ok(G.pauseOn(s, '2026-11-08'));
  assert.deepEqual(G.applyDecay(s, '2026-11-12'), {}, 'sin desgaste durante la pausa');
  assert.equal(G.streakOf(s, '2026-11-13'), 3, 'la racha sigue tras las vacaciones');
  assert.equal(G.derive(s, '2026-11-13').idle.fisico, 1, 'los días de pausa no cuentan como parado');
  assert.match(G.briefing(G.derive(s, '2026-11-08'), '2026-11-08').text, /vacaciones/);
  // terminar antes de tiempo
  const s2 = fresh();
  G.startPause(s2, { to: '2026-11-20' }, '2026-11-05');
  G.endPause(s2, '2026-11-09');
  assert.equal(s2.pauses[0].to, '2026-11-08');
  assert.equal(G.pauseOn(s2, '2026-11-09'), null);
});

test('metas: semanal con varias veces y diario con cantidad', () => {
  const s = fresh();
  const gym = { id: 'g1', title: 'Gimnasio', stat: 'fisico', xp: 40, type: 'semanal', target: 3 };
  const read = { id: 'r1', title: 'Leer', stat: 'mente', xp: 30, type: 'diario', goal: { amount: 20, unit: 'páginas' } };
  s.challenges.push(gym, read);
  assert.ok(G.toggleChallenge(s, 'g1', '2026-11-02').done);
  assert.equal(G.isDone(s, gym, '2026-11-02'), false);
  assert.deepEqual(G.progressOf(s, gym, '2026-11-03'), { done: 1, goal: 3, unit: 'esta semana' });
  G.toggleChallenge(s, 'g1', '2026-11-03');
  G.toggleChallenge(s, 'g1', '2026-11-05');
  assert.equal(G.isDone(s, gym, '2026-11-05'), true);
  assert.ok(G.toggleChallenge(s, 'g1', '2026-11-06').full, 'no pasa de 3');
  assert.equal(G.progressOf(s, gym, '2026-11-09').done, 0, 'se reinicia el lunes');
  const r = G.setAmount(s, 'r1', 10, D0);
  assert.equal(r.done, false);
  assert.equal(r.completion.xp, 15, 'mitad de páginas, mitad de XP');
  assert.equal(r.completion.bonus, 0);
  assert.equal(G.setAmount(s, 'r1', 25, D0).completion.xp, 30);
  assert.equal(G.isDone(s, read, D0), true);
  assert.equal(s.completions.filter((c) => c.challengeId === 'r1').length, 1, 'se corrige, no se duplica');
});

test('rutinas encadenadas: bonus al completarlas enteras y se quita si deshaces un paso', () => {
  const s = fresh();
  assert.equal(s.routines.length, 2, 'rutinas de ejemplo: mañana y noche');
  const morning = s.routines[0];
  assert.ok(morning.steps.length >= 2);
  const before = G.derive(s, D0).xp.disciplina;
  for (const st of morning.steps) G.toggleChallenge(s, st.id, D0);
  assert.equal(G.progressOfRoutine(s, morning, D0).complete, true);
  assert.equal(G.checkRoutines(s, D0).length, 1);
  assert.equal(G.checkRoutines(s, D0).length, 0, 'no se cobra dos veces');
  const bonus = () => G.ledger(s).filter((e) => e.source === 'rutina').reduce((a, e) => a + e.xp, 0);
  assert.equal(bonus(), 20, 'bonus de la rutina');
  assert.ok(G.derive(s, D0).xp.disciplina > before);
  G.toggleChallenge(s, morning.steps[0].id, D0); // deshacer un paso
  G.checkRoutines(s, D0);
  assert.equal(bonus(), 0, 'al deshacer un paso se quita el bonus');
  // la de noche incluye el registro del día
  const night = s.routines[1];
  assert.ok(night.steps.some((x) => x.kind === 'registro'));
  // datos antiguos sin rutinas reciben las de ejemplo al cargarse
  const old = JSON.parse(JSON.stringify(s));
  delete old.routines;
  assert.equal(normalize(old).routines.length, 2);
});

test('calendario de hábitos: niveles por día, racha y mejor racha por hábito', async () => {
  const H = await import('../src/state/habits.js');
  const s = fresh();
  const daily = s.challenges.filter((c) => c.type === 'diario' && !c.goal);
  // 3 días seguidos con el primer hábito; el día 3 con todos
  for (let i = 0; i < 3; i++) G.toggleChallenge(s, daily[0].id, addDays(D0, i));
  for (const c of daily.slice(1)) G.toggleChallenge(s, c.id, addDays(D0, 2));
  const total = s.challenges.filter((c) => c.type === 'diario').length;
  assert.equal(H.dayScore(s, addDays(D0, 2)).n, total - 1, 'todos menos el de cantidad');
  assert.equal(H.level(1 / 11, 1), 1);
  assert.equal(H.level(1, 11), 4);
  const st = H.habitStats(s, daily[0], addDays(D0, 2));
  assert.equal(st.streak, 3);
  assert.equal(st.best, 3);
  assert.equal(st.strip.length, 30);
  // un día sin hacerlo rompe la racha (pero no la mejor)
  const st2 = H.habitStats(s, daily[0], addDays(D0, 4));
  assert.equal(st2.streak, 0);
  assert.equal(st2.best, 3);
  const g = H.yearGrid(s, addDays(D0, 2));
  assert.equal(g.weeks.length, 53);
  assert.ok(g.weeks.every((w) => w.length === 7));
  const cell = g.weeks.flat().find((c) => c.date === addDays(D0, 2));
  assert.equal(cell.level, 4);
  assert.equal(g.weeks.flat().find((c) => c.date === '2026-10-01').level, -1, 'antes de empezar: vacío');
  // semanal de 3 veces
  const gym = s.challenges.find((c) => c.target === 3);
  for (const d of ['2026-11-02', '2026-11-04', '2026-11-06', '2026-11-09', '2026-11-10', '2026-11-12']) G.toggleChallenge(s, gym.id, d);
  const gs = H.habitStats(s, gym, '2026-11-13');
  assert.equal(gs.unit, 'semanas');
  assert.equal(gs.streak, 2);
  const sum = H.yearSummary(s, addDays(D0, 2));
  assert.ok(sum.any >= 3);
});

test('diario y descubrimientos: necesita días suficientes y detecta el sueño', async () => {
  const { discoveries, diaryEntries, memories } = await import('../src/state/insights.js');
  const s = fresh('2026-10-01');
  // 6 días: aún no hay conclusiones
  for (let i = 0; i < 6; i++) s.log[addDays('2026-11-01', i)] = { sleep: 8, mood: 4, water: 0, spend: null, weight: null };
  let r = discoveries(s, '2026-11-20');
  assert.equal(r.ready, false);
  assert.equal(r.need, 1);
  // 10 días más: los de poco sueño con peor ánimo
  for (let i = 0; i < 10; i++) {
    const good = i % 2 === 0;
    s.log[addDays('2026-11-07', i)] = { sleep: good ? 7.5 : 5, mood: good ? 5 : 2, water: 0, spend: null, weight: null, ...(i === 3 ? { note: 'Día cansado' } : {}) };
  }
  r = discoveries(s, '2026-11-20');
  assert.equal(r.ready, true);
  const sleep = r.items.find((x) => x.key === 'sueno');
  assert.ok(sleep && sleep.good && sleep.a > sleep.b, 'detecta que dormir bien coincide con mejor ánimo');
  // la nota da XP de Mente y aparece en el diario
  assert.ok(logXp(s.log['2026-11-10']).some((x) => x.stat === 'mente' && x.why.includes('diario')));
  assert.deepEqual(diaryEntries(s).map((e) => e.note), ['Día cansado']);
  assert.equal(memories(s, '2026-11-17')[0].label, 'Hace una semana');
});

test('finanzas: gastos con categoría, presupuesto, huchas y suscripciones', async () => {
  const M = await import('../src/state/money.js');
  const s = fresh('2026-11-01');
  // un total "a mano" sin detallar el día 2
  s.log['2026-11-02'] = { sleep: null, mood: null, water: 0, spend: 30, weight: null };
  M.addExpense(s, { amount: '12,50', cat: 'comida', date: '2026-11-02' }, uid);
  assert.equal(s.log['2026-11-02'].spend, 42.5, 'suma al total del día y conserva lo de sin detallar');
  const e = M.addExpense(s, { amount: 20, cat: 'super', date: '2026-11-03' }, uid);
  assert.equal(s.log['2026-11-03'].spend, 20);
  M.deleteExpense(s, e.id);
  assert.equal(s.log['2026-11-03'].spend, null, 'borrar el único gasto deja el día sin apuntar');
  s.money.budgets = { comida: 100, super: 200 };
  const b = M.budgetSummary(s, '2026-11', '2026-11-15');
  assert.equal(b.total, 42.5);
  assert.equal(b.budget, 300);
  assert.equal(b.cats.find((c) => c.key === 'sincat').spent, 30);
  assert.equal(b.daysLeft, 16);
  assert.equal(b.perDay, Math.round(((300 - 42.5) / 16) * 100) / 100);
  // hucha
  s.money.goals.push({ id: 'h1', name: 'Viaje', target: 100, by: '2027-03', contributions: [] });
  assert.equal(M.goalInfo(s.money.goals[0], '2026-11-15').perMonth, 25);
  M.contribute(s, 'h1', 60, '2026-11-15');
  const r = M.contribute(s, 'h1', 40, '2026-11-16');
  assert.ok(r.reached);
  const xp = G.ledger(s).filter((x) => x.source === 'ahorro');
  assert.equal(xp.length, 2);
  // suscripciones
  s.money.subs.push({ id: 's1', name: 'Música', amount: 10, period: 'mes', day: 31 }, { id: 's2', name: 'Nube', amount: 24, period: 'año', day: 5, month: 1 });
  assert.deepEqual(M.subsSummary(s), { month: 12, year: 144, count: 2 });
  assert.equal(M.nextCharge(s.money.subs[0], '2027-02-10'), '2027-02-28', 'día 31 en febrero se cobra el último día');
  assert.equal(M.nextCharge(s.money.subs[1], '2026-11-15'), '2027-01-05');
  // una copia antigua sin "money" se rellena
  const old = normalize({ ...s, money: undefined });
  assert.deepEqual(old.money.expenses, []);
});

test('plan de estudio: reparte hasta el examen, se recalcula y avisa si no da tiempo', async () => {
  const SP = await import('../src/state/studyplan.js');
  const s = fresh('2026-11-01');
  const met = s.atpl.subjects.find((x) => x.code === '050');
  const law = s.atpl.subjects.find((x) => x.code === '010');
  met.examDate = '2026-12-31';
  law.examDate = '2026-12-10';
  s.atpl.plan = { avail: [120, 120, 120, 120, 120, 120, 120], hours: { [met.id]: 30, [law.id]: 10 } };
  let p = SP.buildPlan(s, '2026-12-01');
  const sum = (id) => Object.values(p.days).flat().filter((b) => b.subjectId === id).reduce((a, b) => a + b.minutes, 0);
  assert.equal(sum(law.id), 600, 'planifica las 10 h de Derecho aéreo');
  assert.equal(sum(met.id), 1800);
  assert.ok(Object.entries(p.days).every(([d, bl]) => bl.every((b) => b.subjectId !== law.id || d < '2026-12-10')), 'nunca después del examen');
  assert.ok(Object.values(p.days).every((bl) => bl.reduce((a, b) => a + b.minutes, 0) <= 120 && bl.length <= SP.MAX_PER_DAY));
  assert.equal(p.warnings.length, 0);
  // estudiar 5 h de Derecho antes de hoy reduce lo pendiente
  s.atpl.sessions.push({ id: 'e1', subjectId: law.id, date: '2026-11-30', minutes: 300 });
  p = SP.buildPlan(s, '2026-12-01');
  assert.equal(sum(law.id), 300);
  // lo de hoy no cambia mientras estudias hoy
  const before = SP.todayPlan(s, '2026-12-01').total;
  s.atpl.sessions.push({ id: 'e2', subjectId: law.id, date: '2026-12-01', minutes: 60 });
  const tp = SP.todayPlan(s, '2026-12-01');
  assert.equal(tp.total, before);
  assert.ok(tp.doneMin >= 60);
  // sin tiempo suficiente: aviso
  s.atpl.plan.hours[met.id] = 200;
  p = SP.buildPlan(s, '2026-12-01');
  assert.ok(p.warnings.some((w) => w.subject.id === met.id && w.short > 0));
  // aparece en la agenda
  assert.ok(SP.planAgendaItems(s, '2026-12-02', '2026-12-02', '2026-12-01').length > 0, 'los bloques salen en la agenda');
});

test('METAR y TAF: se traducen trozo a trozo', async () => {
  const { decodeMetar, decodeTaf, decodeWeather, flightCategory } = await import('../src/state/metar.js');
  const m = decodeMetar('METAR LEMD 011030Z 36012G25KT 320V040 9999 -SHRA FEW020CB BKN035 08/03 Q1021 NOSIG=');
  assert.equal(m.station, 'LEMD');
  const txt = (c) => m.lines.find((l) => l.code === c)?.text || '';
  assert.match(txt('36012G25KT'), /norte.*12 nudos.*rachas de 25/);
  assert.match(txt('9999'), /10 km o más/);
  assert.match(txt('-SHRA'), /Chubascos de lluvia débil/);
  assert.match(txt('FEW020CB'), /cumulonimbo.*2\.000 ft/);
  assert.match(txt('08/03'), /Temperatura 8 °C, punto de rocío 3 °C/);
  assert.match(txt('Q1021'), /QNH 1021/);
  assert.equal(m.cat.key, 'VFR', 'techo a 3.500 ft y 10 km: VFR');
  assert.ok(m.lines.every((l) => l.kind !== 'unknown'));
  const fog = decodeMetar('LEVD 020600Z AUTO 00000KT 0150 R23/0300N FG VV001 M01/M01 Q1030');
  assert.equal(fog.cat.key, 'LIFR');
  assert.match(fog.lines.find((l) => l.code === 'M01/M01').text, /posible niebla/);
  assert.match(fog.lines.find((l) => l.code === 'R23/0300N').text, /pista 23.*300 m/);
  assert.equal(decodeMetar('LEBL 011030Z 25005KT CAVOK 15/10 Q1018').cat.key, 'VFR');
  assert.equal(decodeWeather('+TSRAGR'), 'Tormenta con lluvia y granizo fuerte');
  assert.equal(decodeWeather('VCFG'), 'Niebla en las cercanías (a 8-16 km)');
  assert.equal(flightCategory(800, 9999).key, 'IFR');
  const t = decodeTaf('TAF LEMD 011100Z 0112/0218 34010KT 9999 FEW030 TX14/0114Z TN02/0207Z BECMG 0118/0120 VRB03KT TEMPO 0200/0208 4000 BR PROB30 TEMPO 0212/0216 SHRA FM021600 27015KT CAVOK');
  assert.equal(t.station, 'LEMD');
  assert.deepEqual(t.groups.map((g) => g.code.split(' ')[0]), ['0112/0218', 'BECMG', 'TEMPO', 'PROB30', 'FM021600']);
  assert.match(t.groups[3].title, /30 %.*a ratos/);
  assert.match(t.groups[0].lines.find((l) => l.code === 'TX14/0114Z').text, /máxima prevista 14 °C/);
  assert.ok(t.groups.flatMap((g) => g.lines).every((l) => l.kind !== 'unknown'));
});

test('estudios: los datos antiguos del ATPL pasan a un curso sin perder nada', async () => {
  const C = await import('../src/state/courses.js');
  const s = fresh('2026-11-01');
  const old = JSON.parse(JSON.stringify(s));
  delete old.atpl.courses;
  delete old.atpl.course;
  delete old.atpl.tests;
  for (const x of old.atpl.subjects) {
    delete x.courseId;
    delete x.kind;
    delete x.topics;
    delete x.questions;
  }
  old.atpl.sessions.push({ id: 'e1', subjectId: old.atpl.subjects[0].id, date: '2026-11-02', minutes: 50 });
  const n = normalize(old);
  assert.equal(n.atpl.courses.filter((c) => c.template === 'atpl').length, 1);
  assert.ok(n.atpl.subjects.every((x) => x.courseId === n.atpl.courses[0].id && x.kind === 'horas'));
  assert.equal(n.atpl.sessions.length, 1);
  assert.equal(n.atpl.course, n.atpl.courses[0].id);
  // y una plantilla de oposición crea temario y banco
  const id = C.addCourse(n, uid, { template: 'oposicion', name: 'Auxiliar Administrativo', examDate: '2027-05-20' });
  const subs = C.subjectsOf(n, id);
  assert.deepEqual(subs.map((x) => x.kind), ['temas', 'preguntas', 'horas']);
  assert.equal(subs[0].topics.length, 25);
  assert.equal(C.examOf(n, subs[0]), '2027-05-20', 'sin fecha propia usa la del curso');
});

test('estudios: temas con vueltas y banco de preguntas con test', async () => {
  const C = await import('../src/state/courses.js');
  const s = fresh('2026-11-01');
  const cid = C.addCourse(s, uid, { template: 'carrera' });
  const t = C.addSubject(s, uid, cid, { name: 'Constitucional', kind: 'temas' });
  C.addTopics(s, uid, t.id, ['Tema A', 'Tema B', 'Tema C']);
  for (const x of s.atpl.subjects.find((y) => y.id === t.id).topics) C.passTopic(s, t.id, x.id, '2026-11-03');
  const sub = s.atpl.subjects.find((y) => y.id === t.id);
  C.passTopic(s, t.id, sub.topics[0].id, '2026-11-04');
  const p = C.topicProgress(sub);
  assert.equal(p.lap, 2, 'todos estudiados una vez: segunda vuelta');
  assert.equal(p.inLap, 1);
  assert.equal(C.nextTopics(sub, 1)[0].title, 'Tema B');
  assert.equal(sub.topics[0].level, 2, 'dos pasadas = repasado');
  const xp = G.ledger(s).filter((x) => x.source === 'temas');
  assert.equal(xp.reduce((a, x) => a + x.xp, 0), 40);
  // preguntas pegadas desde Excel
  const q = C.addSubject(s, uid, cid, { name: 'Test', kind: 'preguntas' });
  const r = C.parseQuestions('¿Capital de Portugal?;Oporto;Lisboa;Faro;Braga;B;Desde 1255\n¿2+2?\t3\t4\t2\nlínea mala\n¿Año de la Constitución?;1975;1978;1982;2');
  assert.equal(r.ok.length, 3, 'también vale separado por tabuladores (copiado de Excel)');
  assert.deepEqual(r.bad, [3]);
  assert.equal(r.ok[0].answer, 1);
  assert.equal(r.ok[0].explain, 'Desde 1255');
  assert.deepEqual(r.ok[1].options, ['3', '4']);
  assert.equal(r.ok[2].answer, 1);
  for (const x of r.ok) C.addQuestion(s, uid, q.id, x);
  const qs = s.atpl.subjects.find((y) => y.id === q.id);
  C.answerQuestion(s, q.id, qs.questions[0].id, false);
  C.answerQuestion(s, q.id, qs.questions[1].id, true);
  assert.equal(C.questionStats(qs).failed, 1);
  assert.deepEqual(C.pickQuestions(qs, 5, 'falladas'), [qs.questions[0].id]);
  assert.equal(C.pickQuestions(qs, 1, 'mix', () => 0)[0], qs.questions[0].id, 'las falladas salen antes');
  s.atpl.tests.push({ id: 'x', subjectId: q.id, date: '2026-11-04', right: 1, total: 2 });
  assert.equal(G.ledger(s).filter((x) => x.source === 'test').reduce((a, x) => a + x.xp, 0), 1);
  // el plan entiende los temas: con todos estudiados queda menos trabajo
  const SP = await import('../src/state/studyplan.js');
  sub.examDate = '2026-12-20';
  const plan = SP.buildPlan(s, '2026-12-01');
  const tgt = plan.subjects.find((x) => x.subject.id === t.id);
  assert.equal(tgt.remaining, 0, '3 temas estudiados de 3: horas cubiertas');
});

test('nube: decide si subir, bajar o preguntar', async () => {
  const { decide, hasData } = await import('../src/state/sync.js');
  const T1 = '2026-12-01T10:00:00.000Z';
  const T2 = '2026-12-01T11:00:00.000Z';
  const T3 = '2026-12-01T12:00:00.000Z';
  // primera vez
  assert.equal(decide({}, null, true), 'push', 'nube vacía: se sube lo de aquí');
  assert.equal(decide({}, { updated_at: T1 }, false), 'pull', 'app recién instalada: se trae lo de la nube');
  assert.equal(decide({}, { updated_at: T1 }, true), 'ask', 'los dos tienen datos: se pregunta');
  // ya enlazado
  assert.equal(decide({ syncedAt: T1 }, { updated_at: T1 }, true), 'none');
  assert.equal(decide({ syncedAt: T1, dirty: true, changedAt: T2 }, { updated_at: T1 }, true), 'push', 'cambié aquí');
  assert.equal(decide({ syncedAt: T1 }, { updated_at: T2 }, true), 'pull', 'cambió el otro aparato');
  assert.equal(decide({ syncedAt: T1, dirty: true, changedAt: T3 }, { updated_at: T2 }, true), 'push', 'los dos cambiaron: gana el más reciente (aquí)');
  assert.equal(decide({ syncedAt: T1, dirty: true, changedAt: T2 }, { updated_at: T3 }, true), 'pull', 'los dos cambiaron: gana el más reciente (la nube)');
  assert.equal(hasData(fresh()), false);
  const s = fresh();
  s.log[D0] = { mood: 4 };
  assert.equal(hasData(s), true);
});

test('pomodoro: tiempos propios y el descanso no cuenta como estudio', async () => {
  const A = await import('../src/state/atpl.js');
  const s = fresh();
  s.atpl.pomo = { work: 50, rest: 10 };
  const t0 = Date.parse('2026-11-02T10:00:00Z');
  A.startTimer(s, s.atpl.subjects[0].id, 'pomodoro', t0);
  assert.equal(A.timerLen(s, s.atpl.timer), 50);
  const ses = A.stopTimer(s, uid, t0 + 70 * 60000, D0);
  assert.equal(ses.minutes, 50, 'un pomodoro de 50 guarda como mucho 50 min');
  A.startTimer(s, s.atpl.subjects[0].id, 'descanso', t0);
  assert.equal(A.timerLen(s, s.atpl.timer), 10);
  assert.equal(A.stopTimer(s, uid, t0 + 10 * 60000, D0), null);
  assert.equal(s.atpl.sessions.length, 1);
  assert.equal(s.atpl.timer, null);
});

test('simulacro: nota sobre 10 con penalización y preguntas en blanco', async () => {
  const C = await import('../src/state/courses.js');
  assert.equal(C.examScore({ right: 30, wrong: 6, total: 40, penalty: 1 / 3 }), 7, '30 aciertos − 6/3 = 28 de 40 → 7');
  assert.equal(C.examScore({ right: 30, wrong: 6, total: 40, penalty: 0 }), 7.5);
  assert.equal(C.examScore({ right: 2, wrong: 10, total: 20, penalty: 1 }), 0, 'nunca baja de 0');
  assert.equal(C.examScore({ right: 0, wrong: 0, total: 0 }), 0);
});

test('dinero: ingresos del mes', async () => {
  const M = await import('../src/state/money.js');
  const s = fresh('2026-11-01');
  assert.deepEqual(s.money.incomes, []);
  M.addIncome(s, { amount: '1.200', kind: 'nomina', date: '2026-11-28' }, uid);
  M.addIncome(s, { amount: '25,5', kind: 'bizum', note: 'Cena', date: '2026-11-29' }, uid);
  M.addIncome(s, { amount: 0, date: '2026-11-29' }, uid);
  assert.equal(s.money.incomes.length, 2, 'no guarda importes de 0');
  assert.equal(M.monthIncome(s, '2026-11'), 1225.5, '"1.200" a la española son mil doscientos');
  assert.equal(M.parseEuro('1.200,50'), 1200.5);
  assert.equal(M.parseEuro('12.5'), 12.5);
  assert.equal(M.parseEuro('9,99 €'), 9.99);
  delete s.money.incomes;
  assert.deepEqual(normalize(s).money.incomes, []);
});

test('agenda: ámbitos propios con su color y su stat', async () => {
  const { typeOf, typesOf, itemsInRange } = await import('../src/state/agenda.js');
  const s = fresh('2026-11-01');
  s.eventTypes = [{ key: 'ty1', name: 'Voluntariado', color: '#3fb950', stat: 'social' }];
  assert.equal(typesOf(s).length, 5);
  assert.equal(typeOf('ty1', s).name, 'Voluntariado');
  assert.equal(typeOf('ty1').key, 'personal', 'sin el estado, cae en Personal');
  s.events.push({ id: 'e1', title: 'ONG', type: 'ty1', date: '2026-11-05', start: '10:00', end: '12:00', allDay: false, done: true });
  assert.equal(itemsInRange(s, '2026-11-05', '2026-11-05').find((i) => i.key === 'e1').color, '#3fb950');
  assert.ok(G.ledger(s).some((x) => x.source === 'agenda' && x.stat === 'social'), 'hecho, sube Social');
  delete s.eventTypes;
  assert.deepEqual(normalize(s).eventTypes, []);
});

test('hábitos: puntitos por día (hecho, fallado, futuro) y semanas', async () => {
  const H = await import('../src/state/habits.js');
  const s = fresh('2026-11-01');
  const d = s.challenges.find((c) => c.type === 'diario' && !c.goal);
  s.completions.push({ id: 'c1', challengeId: d.id, date: '2026-11-02', stat: d.stat, xp: d.xp, type: 'diario' });
  const dots = H.habitDots(s, d, '2026-11-01', '2026-11-05', '2026-11-03');
  assert.deepEqual(dots.map((x) => x.st), ['miss', 'done', 'future', 'future', 'future'], 'hoy sin marcar aún no es fallo');
  const w = s.challenges.find((c) => c.type === 'semanal' && c.target > 1);
  s.completions.push({ id: 'c2', challengeId: w.id, date: '2026-11-03', stat: w.stat, xp: w.xp, type: 'semanal' });
  assert.deepEqual(H.weekCountOf(s, w, '2026-11-05'), { n: 1, target: w.target });
  assert.equal(H.habitDots(s, w, '2026-11-02', '2026-11-02', '2026-11-05')[0].st, 'na', 'en un semanal, un día sin marca no es fallo');
});

test('planifícame el día: coloca estudio, prioridades y hábitos en huecos libres', async () => {
  const P = await import('../src/state/planner.js');
  const s = fresh('2026-11-01');
  const day = '2026-12-01';
  assert.equal(P.durationFromTitle('Entrenar 45 min'), 45);
  assert.equal(P.durationFromTitle('2 h de estudio'), 120);
  assert.equal(P.durationFromTitle('Leer'), null);
  // examen para que haya plan de estudio, una cita a las 10 y una prioridad
  s.atpl.subjects[0].examDate = '2026-12-20';
  s.atpl.plan = { avail: [180, 180, 180, 180, 180, 180, 180] };
  s.events.push({ id: 'cita', title: 'Dentista', type: 'personal', date: day, start: '10:00', end: '11:00', allDay: false, done: false });
  s.big3 = { [day]: [{ text: 'Llamar al banco', done: false }] };
  const { blocks } = P.planDay(s, day);
  assert.ok(blocks.length >= 3);
  const mins = (t) => +t.slice(0, 2) * 60 + +t.slice(3);
  // nada se pisa con la cita, la comida (14-15) ni entre sí, y todo dentro de 8:00-22:00
  const busy = [[600, 660], [840, 900], [1260, 1305]];
  const sorted = blocks.map((b) => [mins(b.start), mins(b.end)]).sort((a, b) => a[0] - b[0]);
  for (const [a, b] of sorted) {
    assert.ok(a >= 480 && b <= 1320);
    for (const [x, y] of busy) assert.ok(b <= x || a >= y, `${a}-${b} pisa ${x}-${y}`);
  }
  for (let i = 1; i < sorted.length; i++) assert.ok(sorted[i][0] >= sorted[i - 1][1]);
  assert.ok(blocks.every((b) => b.minutes <= 90), 'bloques de hora y media como mucho');
  assert.ok(blocks.some((b) => b.title.includes('Llamar al banco')));
  assert.ok(!blocks.some((b) => /dormir|pasos/i.test(b.title)), 'dormir o pasos no se agendan');
  // aceptar: se convierten en eventos y sustituyen al plan anterior
  P.acceptPlan(s, day, blocks, uid);
  const n = s.events.filter((e) => e.planned).length;
  assert.equal(n, blocks.length);
  P.acceptPlan(s, day, blocks.slice(0, 1), uid);
  assert.equal(s.events.filter((e) => e.planned).length, 1);
  assert.ok(P.hasPlan(s, day));
  const studyEv = s.events.find((e) => e.planned && e.subjectId);
  if (studyEv) {
    const n0 = s.atpl.sessions.length;
    P.completeBlock(s, studyEv.id, day);
    assert.equal(s.atpl.sessions.length, n0 + 1, 'el bloque de estudio hecho suma tiempo de estudio');
    assert.equal(P.completeBlock(s, studyEv.id, day), null, 'no se cuenta dos veces');
  }
  // si ya es por la tarde, no propone nada antes de ahora
  const late = P.planDay(s, day, 17 * 60 + 10);
  assert.ok(late.blocks.every((b) => mins(b.start) >= 17 * 60 + 15));
});

test('resumen en historias: sin relleno, solo lo que tiene datos', async () => {
  globalThis.document ??= undefined;
  const { buildStories } = await import('../src/state/stories.js');
  const s = fresh('2026-11-01');
  const empty = buildStories(s, '2026-11-02');
  assert.deepEqual(empty.cards.map((c) => c.kind), ['portada', 'cierre'], 'una semana vacía no inventa tarjetas');
  s.atpl.sessions.push({ id: 'x', subjectId: s.atpl.subjects[0].id, date: '2026-11-03', minutes: 90 });
  s.workouts.push({ id: 'w', sportId: s.sports[0].id, date: '2026-11-04', minutes: 45, intensity: 'media', kcal: 300 });
  const kinds = buildStories(s, '2026-11-02').cards.map((c) => c.kind);
  assert.ok(kinds.includes('estudio') && kinds.includes('cuerpo'));
  assert.ok(kinds.includes('calendario'), 'con algún día con nota, sale el calendario de 12 semanas');
  const html = buildStories(s, '2026-11-02').cards.find((c) => c.kind === 'cuerpo').html;
  assert.match(html, /45 min/, 'minutos de entreno por deporte');
  assert.ok(!kinds.includes('dinero'), 'sin gastos, no hay tarjeta de dinero');
});

test('apuntes automáticos (Atajos y Siri): cada cosa va a su sitio', async () => {
  const I = await import('../src/state/inbox.js');
  const { computeBriefing } = await import('../src/state/briefing.js');
  const s = fresh('2026-11-01');
  const day = '2026-11-10';
  // Apple Pay
  let r = I.applyItem(s, { tipo: 'gasto', importe: '12,50 €', concepto: 'MERCADONA VALENCIA' }, day, uid);
  assert.ok(r.ok);
  assert.equal(s.money.expenses.slice(-1)[0].cat, 'super');
  assert.equal(s.money.expenses.slice(-1)[0].amount, 12.5);
  assert.equal(I.guessCategory('Repsol E.S. 1234'), 'transporte');
  assert.equal(I.guessCategory('NETFLIX.COM'), 'suscripciones');
  // Siri: gasto, ingreso, estudio, entreno, hábito y, si no encaja, al diario
  I.applyText(s, 'He gastado 8 euros en el cine', day, uid);
  assert.equal(s.money.expenses.slice(-1)[0].cat, 'ocio');
  I.applyText(s, 'Me han pagado la nómina 1.200 euros', day, uid);
  assert.equal(s.money.incomes.slice(-1)[0].amount, 1200);
  const sub = s.atpl.subjects.find((x) => x.code === '050');
  r = I.applyText(s, 'He estudiado hora y media de meteorología', day, uid);
  assert.equal(s.atpl.sessions.slice(-1)[0].subjectId, sub.id);
  assert.equal(s.atpl.sessions.slice(-1)[0].minutes, 90);
  r = I.applyText(s, 'He corrido 35 minutos', day, uid);
  assert.equal(s.workouts.slice(-1)[0].sportId, 'correr');
  assert.equal(s.workouts.slice(-1)[0].minutes, 35);
  const leer = s.challenges.find((c) => c.title === 'Leer');
  I.applyText(s, 'He leído', day, uid);
  assert.ok(s.completions.some((c) => c.challengeId === leer.id && c.date === day), '«he leído» marca Leer');
  const plan = s.challenges.find((c) => /Planificar/.test(c.title));
  I.applyText(s, 'ya he planificado mañana', day, uid);
  assert.ok(s.completions.some((c) => c.challengeId === plan.id && c.date === day), 'raíz común: planificado ~ planificar');
  r = I.applyText(s, 'Hoy me ha llamado mi abuela', day, uid);
  assert.equal(r.icon, '📓');
  assert.match(s.log[day].note, /abuela/);
  // Salud: pasos y sueño marcan sus hábitos
  r = I.applyHealth(s, { pasos: '11.250', sueno: '7,4' }, day, uid);
  const pasos = s.challenges.find((c) => /pasos/.test(c.title));
  const dormir = s.challenges.find((c) => /Dormir/.test(c.title));
  assert.ok(s.completions.some((c) => c.challengeId === pasos.id && c.date === day));
  assert.ok(s.completions.some((c) => c.challengeId === dormir.id && c.date === day));
  assert.equal(s.log[day].sleep, 7.4);
  assert.equal(I.findMinutes('1 hora y 20 minutos'), 80);
  // briefing de la mañana
  s.big3 = { [day]: [{ text: 'Llamar al banco', done: false }] };
  const b = computeBriefing(s, day);
  assert.match(b.title, /Buenos días/);
  assert.match(b.body, /Llamar al banco/);
  assert.match(b.body, /hábitos por hacer/);
});

test('racha nueva: día cumplido al 80 %, comodines por semana perfecta (máx. 2) y stats repartidas', async () => {
  const SM = await import('../src/state/statmap.js');
  const s = fresh('2026-11-01'); // domingo
  const dailies = s.challenges.filter((c) => c.type === 'diario');
  const doN = (date, n) => dailies.slice(0, n).forEach((c) => (c.goal?.amount ? G.setAmount(s, c.id, c.goal.amount, date) : G.toggleChallenge(s, c.id, date)));
  const need = Math.ceil(dailies.length * 0.8);
  doN('2026-11-02', need);
  doN('2026-11-03', need - 1);
  assert.ok(G.dayOk(s, '2026-11-02'), '80 % cumple');
  assert.ok(!G.dayOk(s, '2026-11-03'), 'por debajo del 80 % no');
  s.settings.streak = { min: 0.5 };
  assert.ok(G.dayOk(s, '2026-11-03'), 'el mínimo se puede cambiar');
  s.settings.streak = { min: 0.8 };
  // semana perfecta del 9 al 15: gana un comodín; dos semanas más: llega a 2 y no pasa de ahí
  for (let i = 0; i < 21; i++) doN(addDays('2026-11-09', i), dailies.length);
  assert.equal(G.awardFreezes(s, '2026-11-17'), 1);
  assert.equal(s.freezes, 1);
  assert.equal(G.awardFreezes(s, '2026-11-17'), 0, 'no se gana dos veces la misma semana');
  G.awardFreezes(s, '2026-12-01');
  assert.equal(s.freezes, 2, 'como mucho 2');
  // fallar un día con comodín: se gasta solo, la racha sigue y el día queda marcado
  const before = G.streakOf(s, '2026-11-29');
  assert.equal(G.useFreezes(s, '2026-12-01'), 1);
  assert.ok(s.freezeDays['2026-11-30']);
  assert.equal(G.streakOf(s, '2026-12-01'), before);
  // el día cumplido sube Disciplina; un hábito puede subir varias stats
  assert.ok(G.ledger(s).some((x) => x.source === 'dia' && x.stat === 'disciplina'));
  const leer = s.challenges.find((c) => c.title === 'Leer');
  leer.stats = ['mente', 'intelecto'];
  const parts = G.ledger(s).filter((x) => x.source === 'desafio' && s.completions.find((c) => c.date === x.date && c.challengeId === leer.id));
  assert.ok(parts.some((x) => x.stat === 'mente') && parts.some((x) => x.stat === 'intelecto'), 'reparte entre sus stats');
  // cambiar a qué va dormir: de Energía a Físico
  s.log['2026-11-20'] = { sleep: 8 };
  s.statMap = { sueno: ['fisico'] };
  assert.ok(G.ledger(s).some((x) => x.date === '2026-11-20' && x.source === 'registro' && x.stat === 'fisico'));
  // lo "social" de antes va ahora a Mental
  assert.equal(SM.legacy('social'), 'mente');
});

test('nota del día: hábitos 40 · foco 25 · entreno 20 · sueño 15, con pesos editables', async () => {
  const N = await import('../src/state/dayscore.js');
  const s = fresh('2026-11-01');
  const day = '2026-11-05';
  assert.equal(N.noteOfDay(s, day).score, 0);
  const dailies = s.challenges.filter((c) => c.type === 'diario' && !c.goal);
  const all = s.challenges.filter((c) => c.type === 'diario');
  // la mitad de los hábitos, 60 min de estudio (de 120), 45 min de entreno y 8 h de sueño
  const half = Math.round(all.length / 2);
  dailies.slice(0, half).forEach((c) => G.toggleChallenge(s, c.id, day));
  s.atpl.sessions.push({ id: 'x', subjectId: s.atpl.subjects[0].id, date: day, minutes: 60 });
  s.workouts.push({ id: 'w', sportId: 'correr', date: day, minutes: 45, intensity: 'media' });
  s.log[day] = { sleep: 8 };
  const n = N.noteOfDay(s, day);
  const expected = Math.round((half / all.length) * 40 + 0.5 * 25 + 20 + 15);
  assert.equal(n.score, expected);
  assert.equal(Math.round(n.parts.foco.pts * 10) / 10, 12.5);
  // pesos propios: solo cuentan hábitos y sueño
  s.settings.score = { weights: { habitos: 50, foco: 0, entreno: 0, sueno: 50 } };
  assert.equal(N.noteOfDay(s, day).score, Math.round((half / all.length) * 50 + 50));
  assert.equal(N.scoreLevel(85), 4);
});

test('rueda de la vida: cuándo toca, comparación con el mes anterior y con las stats reales', async () => {
  const W = await import('../src/state/wheel.js');
  const s = fresh('2026-10-01');
  assert.equal(W.dueMonth(s, '2026-11-26'), '2026-11', 'a final de mes se puntúa el mes en curso');
  assert.equal(W.dueMonth(s, '2026-12-03'), '2026-11', 'a principios, el anterior');
  assert.equal(W.dueMonth(s, '2026-11-15'), null, 'a mitad de mes no molesta');
  // historial: Físico casi no sube en noviembre; Estudio sube mucho
  s.history['2026-10-31'] = { values: { fisico: 50, mente: 50, intelecto: 40, disciplina: 50, social: 50, finanzas: 50 }, level: 3, media: 48 };
  s.history['2026-11-30'] = { values: { fisico: 50.2, mente: 51, intelecto: 46, disciplina: 51, social: 50, finanzas: 50 }, level: 4, media: 50 };
  s.wheel = { scores: { '2026-10': { deporte: 5, estudio: 4 }, '2026-11': { deporte: 8, estudio: 3, ocio: 4 } } };
  assert.equal(W.dueMonth(s, '2026-12-02'), null, 'ya puntuado');
  const ins = W.wheelInsights(s, '2026-11', '2026-12-02');
  assert.ok(ins.some((x) => x.kind === 'warn' && x.area === 'deporte'), 'te das un 8 en deporte pero Físico apenas sube');
  assert.ok(ins.some((x) => x.kind === 'good' && x.area === 'estudio'), 'te das un 3 pero estudias mucho');
  assert.ok(ins.some((x) => x.kind === 'up' && x.area === 'deporte'), 'de 5 a 8');
  assert.equal(W.areasOf(s)[2].name, 'Estudios', 'nombre genérico aunque haya curso de ATPL');
});

test('organizador: fijos vs. flexibles, prioridad, fecha límite, franja, partir y lo que no cabe', async () => {
  const O = await import('../src/state/organizer.js');
  const s = fresh('2026-11-01');
  s.challenges = s.challenges.filter((c) => c.type !== 'diario'); // solo tareas, para que el caso sea claro
  const day = '2026-12-07'; // lunes
  s.settings.day = { start: '08:00', end: '22:00', lunch: '14:00', lunchMin: 60, dinner: '21:00', dinnerMin: 45, gap: 10, blocked: [{ label: 'Trabajo', days: [1, 2, 3, 4, 5], from: '09:00', to: '13:00' }] };
  s.events.push({ id: 'fijo', title: 'Dentista', type: 'personal', date: day, start: '16:00', end: '17:00', allDay: false, done: false });
  const T = (d) => { const t = O.newTask(uid, d); s.tasks = [...(s.tasks || []), t]; return t; };
  const a = T({ title: 'Informe', minutes: 120, priority: 'alta', deadline: day, split: true });
  const b = T({ title: 'Correr', minutes: 45, priority: 'media', pref: 'noche' });
  const c = T({ title: 'Ordenar armario', minutes: 300, priority: 'baja', split: false });
  const r = O.organize(s, { from: day, days: 1 });
  const blocks = r.plan[day];
  const mins = (x) => +x.slice(0, 2) * 60 + +x.slice(3);
  // nada pisa lo fijo: trabajo 9-13, comida 14-15, dentista 16-17, cena 21-21:45
  const busy = [[540, 780], [840, 900], [960, 1020], [1260, 1305]];
  for (const x of blocks) for (const [p, q] of busy) assert.ok(mins(x.end) <= p || mins(x.start) >= q, `${x.title} ${x.start}-${x.end} pisa algo fijo`);
  const inf = blocks.filter((x) => x.title === 'Informe');
  assert.equal(inf.reduce((t, x) => t + x.minutes, 0), 120, 'el informe (alta, se puede partir) cabe entero');
  assert.ok(inf.every((x) => x.minutes >= 30), 'bloques de 30 min como mínimo');
  const run = blocks.find((x) => x.title === 'Correr');
  assert.ok(run && mins(run.start) >= 20 * 60 - 60, 'correr va hacia la noche, como prefería');
  const out = r.left.find((x) => x.title === 'Ordenar armario');
  assert.ok(out, 'una tarea de 5 h sin partir no cabe');
  assert.match(out.reason, /seguidos|hueco/);
  // aceptar: pasa a la agenda; marcar un bloque hecho avanza la tarea
  O.acceptOrganized(s, r, uid);
  const ev = s.events.filter((e) => e.planned && e.taskId === a.id);
  assert.equal(ev.length, inf.length);
  for (const e of ev) O.progressTask(s, a.id, mins(e.end) - mins(e.start), day);
  assert.ok(s.tasks.find((x) => x.id === a.id).done, 'informe completo');
  // al día siguiente, lo no hecho se propone recolocar
  assert.ok(O.leftovers(s, addDays(day, 1)).some((e) => e.taskId === b.id));
  // semana: lo que no tiene fecha se reparte hacia los días más libres
  const w = O.organize(s, { from: day, days: 7 });
  assert.equal(w.dates.length, 7);
  const where = Object.entries(w.plan).find(([, bl]) => bl.some((x) => x.title === 'Correr'))?.[0];
  assert.ok(where, 'correr se coloca algún día de la semana');
  // fecha límite pasada: se intenta igualmente lo antes posible
  T({ title: 'Pagar multa', minutes: 15, priority: 'alta', deadline: '2026-12-01' });
  const late = O.organize(s, { from: day, days: 1 });
  assert.ok(late.plan[day].some((x) => x.title === 'Pagar multa'));
});
