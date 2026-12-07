import test from 'node:test';
import assert from 'node:assert/strict';
import { defaultState, normalize } from '../src/state/store.js';
import { addDays } from '../src/state/dates.js';
import * as G from '../src/state/game.js';
import { strengthOf, missedYesterday, groupByWhen, whenOrder, nowPart, weekdayRates, recentCells } from '../src/state/habitplus.js';

const D = '2026-12-07';
const fresh = (challenges, start = addDays(D, -60)) => {
  const s = normalize(defaultState(start));
  s.createdAt = start;
  s.challenges = challenges;
  s.completions = [];
  return s;
};

test('fuerza del hábito: ~80 % tras un mes diario, ~96 % a los dos meses, y fallar un día no la hunde', () => {
  const s = fresh([{ id: 'a', title: 'Leer', type: 'diario', stat: 'intelecto', xp: 20, createdAt: addDays(D, -29) }]);
  for (let i = 29; i >= 0; i--) G.toggleChallenge(s, 'a', addDays(D, -i));
  const m1 = strengthOf(s, s.challenges[0], D).pct;
  assert.ok(m1 > 0.75 && m1 < 0.85, `un mes: ${m1}`);
  s.challenges[0].createdAt = addDays(D, -59);
  for (let i = 59; i >= 30; i--) G.toggleChallenge(s, 'a', addDays(D, -i));
  const m2 = strengthOf(s, s.challenges[0], D).pct;
  assert.ok(m2 > 0.93, `dos meses: ${m2}`);
  G.toggleChallenge(s, 'a', addDays(D, -1)); // desmarca ayer
  const m3 = strengthOf(s, s.challenges[0], D).pct;
  assert.ok(m3 > m2 - 0.1, 'un fallo resta poco');
  // hoy sin hacer aún no penaliza
  G.toggleChallenge(s, 'a', D);
  assert.ok(Math.abs(strengthOf(s, s.challenges[0], D).pct - m3) < 0.06);
  assert.equal(strengthOf(s, s.challenges[0], D).series.length, 60, 'la curva tiene un punto por día (hasta 90)');
});

test('saltar un hábito: no rompe la racha ni cuenta como fallo, y hacerlo quita el salto', () => {
  const s = fresh(
    [
      { id: 'a', title: 'Correr', type: 'diario', stat: 'fisico', xp: 30 },
      { id: 'b', title: 'Leer', type: 'diario', stat: 'intelecto', xp: 20 },
    ],
    addDays(D, -3),
  );
  for (let i = 3; i >= 0; i--) G.toggleChallenge(s, 'b', addDays(D, -i));
  for (const i of [3, 2, 0]) G.toggleChallenge(s, 'a', addDays(D, -i));
  assert.equal(G.streakOf(s, D), 1, 'sin saltar, ayer rompe la racha');
  assert.deepEqual(G.toggleSkip(s, 'a', addDays(D, -1)), { skipped: true });
  assert.ok(G.skipped(s, 'a', addDays(D, -1)));
  assert.ok(G.dayOk(s, addDays(D, -1)), 'ayer, con «Correr» saltado, basta con leer');
  assert.equal(G.streakOf(s, D), 4);
  assert.deepEqual(G.toggleSkip(s, 'a', D), { done: true }, 'lo ya hecho no se salta');
  G.toggleSkip(s, 'b', addDays(D, 1));
  G.toggleChallenge(s, 'b', addDays(D, 1));
  assert.ok(!G.skipped(s, 'b', addDays(D, 1)), 'marcarlo quita el salto');
  assert.ok(recentCells(s, s.challenges[0], D, 4).some((c) => c.st === 'skip'));
});

test('contador de un toque: cada toque suma un paso y avisa al llegar a la meta', () => {
  const s = fresh([{ id: 'w', title: 'Agua', type: 'diario', stat: 'fisico', xp: 20, goal: { amount: 8, unit: 'vasos' } }]);
  assert.equal(G.stepOf(s.challenges[0]), 1);
  assert.equal(G.stepOf({ goal: { amount: 100 } }), 10);
  assert.equal(G.stepOf({ goal: { amount: 2000 } }), 250);
  assert.equal(G.stepOf({ goal: { amount: 2000, step: 500 } }), 500);
  let r;
  for (let i = 0; i < 7; i++) r = G.bumpAmount(s, 'w', D);
  assert.equal(r.amount, 7);
  assert.ok(!r.justDone);
  r = G.bumpAmount(s, 'w', D);
  assert.ok(r.done && r.justDone);
  assert.ok(!G.bumpAmount(s, 'w', D).justDone, 'pasarse no vuelve a celebrar');
  assert.equal(s.completions.filter((c) => c.date === D).length, 1, 'una sola anotación por día');
});

test('plan B: cuenta como hecho con la mitad de XP', () => {
  const s = fresh([{ id: 'a', title: 'Leer 20 páginas', type: 'diario', stat: 'intelecto', xp: 40, mini: '2 páginas' }]);
  const r = G.doMini(s, 'a', D);
  assert.ok(r.done && r.completion.mini);
  assert.equal(r.completion.xp, 20);
  assert.ok(G.isDone(s, s.challenges[0], D));
  assert.ok(!G.doMini(s, 'a', D).done, 'no se duplica');
});

test('nunca falles dos veces: avisa solo si ayer no y hoy tampoco (aún)', () => {
  const s = fresh([{ id: 'a', title: 'Meditar', type: 'diario', stat: 'mente', xp: 20 }]);
  const ch = s.challenges[0];
  assert.ok(!missedYesterday(s, ch, D), 'si no lo venías haciendo, no agobia con avisos');
  G.toggleChallenge(s, 'a', addDays(D, -2));
  assert.ok(missedYesterday(s, ch, D));
  G.toggleSkip(s, 'a', addDays(D, -1));
  assert.ok(!missedYesterday(s, ch, D), 'saltado ayer = no es fallo');
  G.toggleSkip(s, 'a', addDays(D, -1));
  G.toggleChallenge(s, 'a', D);
  assert.ok(!missedYesterday(s, ch, D), 'hoy ya hecho');
});

test('hábitos a dejar: días sin, hitos con XP una sola vez y recaída con récord', () => {
  const s = fresh([{ id: 'q', title: 'Fumar', type: 'dejar', stat: 'fisico', xp: 30, quitFrom: addDays(D, -8) }]);
  const ch = s.challenges[0];
  assert.equal(G.quitDays(ch, D), 8);
  const won = G.awardQuit(s, D);
  assert.deepEqual(won.map((w) => w.m), [1, 3, 7]);
  assert.equal(G.awardQuit(s, D).length, 0, 'no se repite');
  assert.ok(!G.isDone(s, ch, D) && !G.toggleChallenge(s, 'q', D).done, 'no se marca como un hábito normal');
  assert.ok(!G.dailiesOn(s, D).includes(ch), 'no cuenta para la nota del día');
  G.relapse(s, 'q', D);
  assert.equal(ch.quitBest, 8);
  assert.equal(G.quitDays(ch, D), 0);
  assert.equal(G.awardQuit(s, addDays(D, 7)).length, 0, 'los hitos ya ganados no se vuelven a pagar');
});

test('momento del día: primero lo de ahora, luego «cuando sea» y el resto', () => {
  assert.equal(nowPart(8), 'manana');
  assert.equal(nowPart(15), 'tarde');
  assert.equal(nowPart(23), 'noche');
  assert.equal(nowPart(2), 'noche');
  assert.deepEqual(whenOrder('tarde'), ['tarde', '', 'noche', 'manana']);
  const list = [
    { id: 1, when: 'manana' },
    { id: 2, when: 'noche' },
    { id: 3 },
    { id: 4, when: 'tarde' },
  ];
  assert.deepEqual(
    groupByWhen(list, 'tarde').map((g) => [g.when.key, g.now, g.list.map((c) => c.id)]),
    [
      ['tarde', true, [4]],
      ['', false, [3]],
      ['noche', false, [2]],
      ['manana', false, [1]],
    ],
  );
});

test('por día de la semana: detecta el día que más cuesta', () => {
  const s = fresh([{ id: 'a', title: 'Correr', type: 'diario', stat: 'fisico', xp: 30 }], addDays(D, -84));
  for (let i = 84; i >= 1; i--) {
    const d = addDays(D, -i);
    if (new Date(`${d}T12:00`).getDay() !== 1) G.toggleChallenge(s, 'a', d); // nunca los lunes
  }
  const w = weekdayRates(s, s.challenges[0], D);
  assert.equal(w.rates[0], 0);
  assert.equal(w.worst.day, 'lunes');
});

test('briefing nocturno: solo lo de mañana, nada de hoy', async () => {
  const { computeNightBriefing, computeNightBriefings } = await import('../src/state/briefing.js');
  const s = fresh([
    { id: 'm', title: 'Levantarme a mi hora', type: 'diario', stat: 'disciplina', xp: 20, when: 'manana' },
    { id: 'x', title: 'Leer', type: 'diario', stat: 'intelecto', xp: 20 },
  ]);
  const T = addDays(D, 1);
  s.events = [
    { id: 'e1', title: 'Dentista', type: 'personal', date: T, start: '10:00', end: '11:00' },
    { id: 'e2', title: 'Clase', type: 'estudio', date: T, start: '08:30', end: '10:00' },
    { id: 'e3', title: 'Cena de hoy', type: 'personal', date: D, start: '21:00', end: '22:00' },
  ];
  s.big3 = { [T]: [{ text: 'Tema 7', done: false }], [D]: [{ text: 'Cosa de hoy', done: false }] };
  const nb = computeNightBriefing(s, D);
  assert.match(nb.title, /Mañana, martes 8 · empiezas a las 08:30/);
  assert.deepEqual(nb.agenda.map((x) => x.start), ['08:30', '10:00'], 'la agenda de mañana, en orden');
  assert.match(nb.body, /^08:30 · .*Clase\n10:00 · .*Dentista/);
  assert.match(nb.body, /Prioridades: Tema 7/);
  assert.doesNotMatch(nb.body, /Cena de hoy|Cosa de hoy|racha|hábitos por hacer/i, 'nada del día que acaba');
  s.events = [];
  s.big3 = {};
  s.challenges = [];
  assert.ok(computeNightBriefing(s, D).empty);
  assert.deepEqual(Object.keys(computeNightBriefings(s, D, 3)), [D, addDays(D, 1), addDays(D, 2)]);
});
