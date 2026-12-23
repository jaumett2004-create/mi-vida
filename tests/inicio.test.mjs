import test from 'node:test';
import assert from 'node:assert/strict';
import { defaultState, uid, uses } from '../src/state/store.js';
import { AREAS, applyStart, canBeDone, isFresh } from '../src/state/start.js';
import { healthOk, hasHealth } from '../src/state/health.js';
import { weeklyReminders } from '../src/state/briefing.js';

const NOW = '2026-12-23';

test('recién estrenada: se queda con lo elegido, una parte encendida y un comodín', () => {
  const s = defaultState(NOW);
  assert.ok(isFresh(s));
  assert.ok(applyStart(s, { area: 'estudio', habits: ['Estudiar 25 minutos', ' Estudiar 25 minutos ', 'Leer', 'Andar', 'Otro'] }, uid));
  assert.deepEqual(s.challenges.map((c) => c.title), ['Estudiar 25 minutos', 'Leer', 'Andar']);
  assert.ok(uses(s, 'estudios'));
  assert.equal(uses(s, 'dinero'), false);
  assert.equal(s.freezes, 1);
  assert.equal(s.settings.onboarded, true);
});

test('quien ya tiene algo apuntado no pierde nada', () => {
  for (const f of [(s) => s.notes.push({ id: 'n' }), (s) => (s.log[NOW] = { mood: 3 }), (s) => (s.challenges[0].title = 'El mío'), (s) => (s.settings.onboarded = true)]) {
    const s = defaultState(NOW);
    f(s);
    const before = JSON.stringify(s);
    assert.equal(applyStart(s, { area: 'dia', habits: ['X'] }, uid), false);
    assert.equal(JSON.stringify(s), before);
  }
});

test('Sueño solo se enciende con permiso', () => {
  const a = defaultState(NOW);
  applyStart(a, { area: 'sueno', habits: ['Leer'], sleepOk: false }, uid);
  assert.equal(uses(a, 'sueno'), false);
  const b = defaultState(NOW);
  applyStart(b, { area: 'sueno', habits: ['Leer'], sleepOk: true }, uid);
  assert.ok(uses(b, 'sueno'));
  assert.equal(new Set(AREAS.map((x) => x.key)).size, 6);
});

test('el permiso de bienestar está apagado hasta que se dice que sí', () => {
  const s = defaultState(NOW);
  assert.equal(healthOk(s), false);
  assert.equal(hasHealth(s), false);
  s.log[NOW] = { sleep: 7 };
  assert.ok(hasHealth(s));
  s.settings.health = true;
  assert.ok(healthOk(s));
});

test('el aviso de la semana cae en domingo a las 20:00', () => {
  assert.deepEqual(weeklyReminders(NOW, 7).map((x) => x.at), ['2026-12-27T20:00']);
});

test('la bienvenida no pregunta de día por lo que solo se sabe por la noche', () => {
  for (const t of ['Acostarme a mi hora', 'Móvil fuera de la cama', 'Sin café por la tarde', 'Planificar el día siguiente', 'No comprar por impulso']) {
    assert.equal(canBeDone(t, 17), false, t);
    assert.equal(canBeDone(t, 22), true, t);
  }
  for (const t of ['Levantarme a mi hora', 'Estudiar 25 minutos', 'Andar 30 minutos', 'Café en casa']) assert.equal(canBeDone(t, 11), true, t);
});
