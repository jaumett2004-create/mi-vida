// Página privada «Fundadores»: normas de Legal (docs/legal/correos-fundadores.md)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { change, isOwner, person, ready } from '../supabase/functions/mi-vida/escribir.js';
import { FEEDBACK, feedbackProof } from '../supabase/functions/mi-vida/consent.js';
import { FROM, MAILS, deviceOf, gmailLink, mailtoLink } from '../src/fundadores-textos.js';

const now = new Date('2026-12-27T10:00:00Z');
const ago = (d) => new Date(+now - d * 86400000).toISOString();
const row = (x = {}) => ({ id: 9, no: 3, email: 'ana@ejemplo.com', src: 'tiktok', consent: 'c', user_id: 'u3', founder: true, feedback: null, last_mail_at: null, welcome_sent_at: null, feedback_off_at: null, ...x });
const yes = feedbackProof(true, new Date('2026-12-26T12:00:00Z'));
const can = (x) => person(row(x), now).can;

test('Solo entra el dueño: su sesión, con el correo confirmado y en la fila Nº 1', () => {
  const me = { id: 'yo', email_confirmed_at: 'x' };
  const first = { no: 1, founder: true, user_id: 'yo' };
  assert.equal(isOwner(me, first), true);
  for (const [u, f] of [[null, first], [{ id: 'otro', email_confirmed_at: 'x' }, first], [{ id: 'yo' }, first], [me, null], [me, { ...first, no: 2 }], [me, { ...first, user_id: null }], [{ email_confirmed_at: 'x' }, { ...first, user_id: undefined }]]) assert.equal(isOwner(u, f), false);
});

test('Enseña lo mínimo: ni de dónde llegó, ni su cuenta, ni el texto guardado', () => {
  const p = person(row({ feedback: yes }), now);
  assert.deepEqual(Object.keys(p).sort(), ['can', 'email', 'feedback', 'feedback_at', 'founder', 'last_mail_at', 'no', 'off_at', 'wait_until', 'welcome_sent_at']);
  assert.equal(p.feedback_at, '2026-12-26T12:00:00.000Z');
  assert.ok(!JSON.stringify(p).includes(FEEDBACK.text));
});

test('El robot solo lee Fundadores con cuenta: el correo de los demás no sale', () => {
  const fn = readFileSync('supabase/functions/mi-vida/index.ts', 'utf8').split("route === 'fundadores'")[1].split("route === 'despacho'")[0];
  for (const q of fn.match(/select\('\*'\)[^;]*gt\('no', 1\)[^;]*;/g)) assert.match(q, /\.eq\('founder', true\)/);
  assert.equal(fn.match(/gt\('no', 1\)/g).length, 2);
});

test('A quién se le puede escribir', () => {
  assert.deepEqual(can({}), { A: false, B: true }); // sin casilla: solo bienvenida
  assert.deepEqual(can({ feedback: yes }), { A: true, B: true });
  assert.deepEqual(can({ welcome_sent_at: ago(30), last_mail_at: ago(30) }), { A: false, B: false }); // bienvenida, una vez
  assert.deepEqual(can({ feedback: yes, last_mail_at: ago(6.9) }), { A: false, B: false });
  assert.deepEqual(can({ feedback: yes, last_mail_at: ago(7), welcome_sent_at: ago(7) }), { A: true, B: false });
  assert.deepEqual(can({ feedback_off_at: ago(1) }), { A: false, B: false });
  assert.deepEqual(can({ founder: false, feedback: yes }), { A: false, B: false });
});

test('El robot no deja apuntar lo que no toca, y la baja vacía el permiso', () => {
  assert.deepEqual(change(row(), { action: 'wrote', kind: 'B' }, now), { set: { last_mail_at: now.toISOString(), welcome_sent_at: now.toISOString() } });
  assert.deepEqual(change(row({ feedback: yes }), { action: 'wrote', kind: 'A' }, now), { set: { last_mail_at: now.toISOString() } });
  assert.deepEqual(change(row({ feedback: yes }), { action: 'off' }, now), { set: { feedback: null, feedback_off_at: now.toISOString() } });
  for (const [r, b] of [[row(), { action: 'wrote', kind: 'A' }], [row({ last_mail_at: ago(1), feedback: yes }), { action: 'wrote', kind: 'A' }], [row(), { action: 'borrar' }], [row(), { action: 'wrote' }], [row({ feedback_off_at: ago(1) }), { action: 'off' }]]) assert.ok(change(r, b, now).error);
  assert.equal(ready(row()), true);
  assert.equal(ready({ no: 1 }), false);
});

test('Las plantillas son las de Legal, y se abren en el Gmail de soporte para una sola persona', () => {
  const flat = (t) => t.replace(/^> ?/gm, '').replace(/\*\*/g, '').replace(/\s+/g, ' ');
  const legal = flat(readFileSync('docs/legal/correos-fundadores.md', 'utf8'));
  for (const m of Object.values(MAILS)) assert.ok(legal.includes(flat(`Asunto: ${m.subject}\n${m.body}`)), m.subject);
  const u = new URL(gmailLink({ email: 'a+b@ejemplo.com', no: 3 }, 'B'));
  assert.equal(u.searchParams.get('authuser'), FROM);
  assert.equal(u.searchParams.get('to'), 'a+b@ejemplo.com');
  assert.ok(u.searchParams.get('body').includes('Fundador Nº 3 y tienes') && !u.href.includes('%5BX%5D'));
});

test('En el móvil abre la app de correo, no la web de Gmail', () => {
  assert.equal(deviceOf({ userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)', platform: 'iPhone', maxTouchPoints: 5 }), 'ios');
  assert.equal(deviceOf({ userAgent: 'Mozilla/5.0 (Macintosh)', platform: 'MacIntel', maxTouchPoints: 5 }), 'ios'); // iPad
  assert.equal(deviceOf({ userAgent: 'Mozilla/5.0 (Macintosh)', platform: 'MacIntel', maxTouchPoints: 0 }), 'pc');
  assert.equal(deviceOf({ userAgent: 'Mozilla/5.0 (Windows NT 10.0)', platform: 'Win32', maxTouchPoints: 10 }), 'pc');
  const p = { email: 'a+b@ejemplo.com', no: 3 };
  const g = gmailLink(p, 'B', 'ios');
  assert.ok(g.startsWith('googlegmail:///co?to=a%2Bb%40ejemplo.com&subject=Bienvenido%20a%20Konsta%2C%20Fundador%20N%C2%BA%203&body=Hola%3A%0A'));
  assert.ok(!g.includes('+'));
  assert.equal(new URL(mailtoLink(p, 'B')).searchParams.get('body'), MAILS.B.body.replace('[X]', '3'));
});

test('La página no sale en buscadores, no carga nada de fuera y no lleva llaves', () => {
  const html = readFileSync('fundadores.html', 'utf8');
  assert.match(html, /noindex, nofollow/);
  assert.match(html, /default-src 'none'/);
  assert.doesNotMatch(html + readFileSync('src/fundadores.js', 'utf8'), /sb_secret|service_role|eyJ/);
  assert.match(readFileSync('scripts/app.mjs', 'utf8'), /\/fundadores\*\\n {2}X-Robots-Tag: noindex/);
  assert.doesNotMatch(readFileSync('scripts/web.mjs', 'utf8'), /fundadores/);
});
