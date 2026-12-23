// «Descargar mis datos» (términos, punto 11) y páginas legales
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { defaultState, myDataPayload, importPayload } from '../src/state/store.js';

test('Descargar mis datos: lleva todo lo apuntado y la cuenta, y se puede recuperar', () => {
  const st = defaultState();
  st.tasks.push({ id: 't1', title: 'Llamar al dentista' });
  const p = myDataPayload(st, { email: 'ana@ejemplo.com', username: 'Ana', createdAt: '2026-12-01T00:00:00Z', founder: { founder: true, no: 7, joined_at: '2026-12-11T10:00:00Z' } });
  assert.equal(p.cuenta.correo, 'ana@ejemplo.com');
  assert.deepEqual(p.cuenta.fundador, { numero: 7, desde: '2026-12-11T10:00:00Z' });
  assert.equal(p.state.tasks[0].title, 'Llamar al dentista');
  // sirve también como copia: se puede recuperar con «Recuperar copia»
  const back = importPayload(JSON.parse(JSON.stringify(p)));
  assert.equal(back.tasks[0].title, 'Llamar al dentista');
  // quien no es Fundador no lleva Nº
  assert.equal(myDataPayload(st, { email: 'x@y.com', founder: { founder: false } }).cuenta.fundador, null);
});

test('Términos: los 14 puntos, sin decisiones internas, y enlazados desde la app', () => {
  const t = readFileSync('public/terminos.html', 'utf8');
  for (let i = 1; i <= 14; i++) assert.match(t, new RegExp(`<h2>${i}\\. `));
  assert.doesNotMatch(t, /Decisiones|Encargo|NIF/);
  assert.match(t, /usadatum\.support@gmail\.com/);
  assert.match(readFileSync('src/ui/auth.js', 'utf8'), /aceptas los <a href="\.\/terminos\.html"[^>]*>Términos<\/a> y la <a href="\.\/privacidad\.html"/);
  assert.match(readFileSync('src/ui/views/perfil.js', 'utf8'), /href="\.\/terminos\.html"/);
});

import { founderNos, lostPlace, deadlineText } from '../supabase/functions/mi-vida/founders.js';

test('Fundadores: Nº 1–50; si alguien pierde la plaza (30 días), pasa al siguiente', () => {
  const now = Date.parse('2027-03-01T12:00:00Z');
  const rows = Array.from({ length: 55 }, (_, i) => ({ no: i + 1 }));
  assert.equal(founderNos(rows, now).size, 50);
  assert.ok(!founderNos(rows, now).has(51));
  // el Nº 40 fue invitado hace 40 días y no ha entrado → pierde la plaza; la gana el 51
  rows[39].invited_at = '2027-01-20T12:00:00Z';
  assert.ok(lostPlace(rows[39], now));
  let s = founderNos(rows, now);
  assert.ok(!s.has(40) && s.has(51) && !s.has(52));
  // invitado hace 10 días: aún está a tiempo
  rows[39].invited_at = '2027-02-19T12:00:00Z';
  assert.ok(founderNos(rows, now).has(40));
  // quien ya es Fundador nunca la pierde sola
  rows[39] = { no: 40, invited_at: '2026-01-01T00:00:00Z', founder: true };
  assert.ok(founderNos(rows, now).has(40));
  // fecha del correo: hoy + 30 días
  assert.equal(deadlineText(new Date('2026-12-11T10:00:00Z')), '10 de enero de 2027');
});

test('Fundadores: una fila de prueba con el Nº 1 ocupa plaza; si se borra, entra el Nº 51', () => {
  const rows = Array.from({ length: 55 }, (_, i) => ({ no: i + 1 }));
  assert.ok(founderNos(rows).has(1) && !founderNos(rows).has(51));
  const sin = founderNos(rows.slice(1));
  assert.ok(sin.size === 50 && sin.has(51) && !sin.has(52));
});

test('Términos: 50 Fundadores, igual que el robot', () => {
  const t = readFileSync('public/terminos.html', 'utf8');
  assert.match(t, /<b>50 primeras personas<\/b>/);
  assert.match(t, /<b>1 al 50<\/b>/);
});

test('Privacidad: punto 6 manda a «Descargar mis datos»', () => {
  const t = readFileSync('public/privacidad.html', 'utf8');
  assert.match(t, /Tu cuenta → <b>📦 Descargar mis datos<\/b>/);
  assert.doesNotMatch(t, /<b>Guardar copia<\/b>/);
});
