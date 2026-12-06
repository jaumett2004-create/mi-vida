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
