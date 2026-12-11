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
