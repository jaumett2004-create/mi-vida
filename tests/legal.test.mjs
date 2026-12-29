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

import { FOUNDERS, founderNos, seatsOpen } from '../supabase/functions/mi-vida/founders.js';
import { CONSENTS, consentProof, FEEDBACK, feedbackProof } from '../supabase/functions/mi-vida/consent.js';

test('Fundadores: Nº 1–50, sin plazo; si uno se borra, la plaza pasa al siguiente', () => {
  const rows = Array.from({ length: 55 }, (_, i) => ({ no: i + 1 }));
  assert.equal(founderNos(rows).size, 50);
  assert.ok(!founderNos(rows).has(51));
  // una invitación antigua ya no quita la plaza a nadie
  rows[39].invited_at = '2020-01-20T12:00:00Z';
  assert.ok(founderNos(rows).has(40) && !founderNos(rows).has(51));
  // quien ya es Fundador no la pierde nunca, aunque su Nº sea mayor de 50
  rows[52].founder = true;
  const s = founderNos(rows);
  assert.ok(s.has(53) && s.size === 50 && !s.has(50));
});

test('Fundadores: una fila de prueba con el Nº 1 ocupa plaza; si se borra, entra el Nº 51', () => {
  const rows = Array.from({ length: 55 }, (_, i) => ({ no: i + 1 }));
  assert.ok(founderNos(rows).has(1) && !founderNos(rows).has(51));
  const sin = founderNos(rows.slice(1));
  assert.ok(sin.size === 50 && sin.has(51) && !sin.has(52));
});

test('Términos: 50 Fundadores con entrada directa, igual que el robot', () => {
  const t = readFileSync('public/terminos.html', 'utf8');
  assert.match(t, /Las 50 primeras personas que se apuntan en la web son Fundadores/);
  assert.match(t, /números 1 al 50/);
  assert.match(t, /al menos 15 días antes/);
  assert.doesNotMatch(t, /invitación|<b>30 días<\/b>/);
});

test('Privacidad: Bienestar con interruptor y lista de espera con entrada directa', () => {
  const t = readFileSync('public/privacidad.html', 'utf8');
  assert.match(t, /Si activas <b>Bienestar<\/b> \(viene apagado\): horas de sueño, estado de ánimo, agua y peso/);
  assert.match(t, /no es una app médica ni da diagnósticos/);
  assert.match(t, /Retirar el consentimiento de bienestar/);
  assert.match(t, /Para darte tu plaza de Fundador y reconocerte al crear tu cuenta \(Nº 1–50\)/);
  // el interruptor se llama igual en la app
  assert.match(readFileSync('src/ui/halo/pfh.js', 'utf8'), /'Apuntar bienestar'/);
});

test('Privacidad: punto 6 manda a «Descargar mis datos»', () => {
  const t = readFileSync('public/privacidad.html', 'utf8');
  assert.match(t, /Tu cuenta → <b>📦 Descargar mis datos<\/b>/);
  assert.doesNotMatch(t, /<b>Guardar copia<\/b>/);
});

test('Plazas de Fundador: abierto hasta el Nº 50, cerrado desde el 51', () => {
  const rows = (n) => Array.from({ length: n }, (_, i) => ({ no: i + 1 }));
  assert.equal(seatsOpen([]), true);
  assert.equal(seatsOpen(rows(49)), true);
  assert.equal(seatsOpen(rows(50)), false);
  assert.equal(seatsOpen(rows(70)), false);
});

test('Casilla de apúntate: el robot guarda el mismo texto que ve la persona y que aprobó Legal', () => {
  const legal = readFileSync('docs/legal/entrada-directa.md', 'utf8').replace(/\n> /g, ' ');
  for (const f of ['public/apuntate.html', 'public/nueva.html']) { // nueva.html es la portada desde el 29 dic
    const web = readFileSync(f, 'utf8');
    assert.equal(web.match(/<span id="consentText">([^<]*)<\/span>/)[1], CONSENTS.A.text, f);
    assert.equal(web.match(/const CONSENT_B = '([^']*)'/)[1], CONSENTS.B.text, f);
  }
  for (const k of ['A', 'B']) assert.ok(legal.includes(CONSENTS[k].text), k);
  const at = new Date('2026-12-24T18:00:00Z');
  assert.equal(consentProof('A', at), `${CONSENTS.A.text} (v3-A, 2026-12-24T18:00:00.000Z)`);
  assert.equal(consentProof('B', at), `${CONSENTS.B.text} (v3-B, 2026-12-24T18:00:00.000Z)`);
  assert.equal(consentProof('otra cosa', at), consentProof('A', at));
  assert.match(consentProof(undefined, at), /cuando tenga plaza \(v2, /); // la página antigua, si alguien la tenía abierta
});

test('Portero: mismas plazas que el robot, solo cuentas nuevas', () => {
  const q = readFileSync('docs/app/nube-errores.sql', 'utf8');
  assert.match(q, new RegExp(`s\\.founder or s\\.seat <= ${FOUNDERS}\\)`));
  assert.match(q, /create trigger mi_vida_door before insert on auth\.users/);
});

test('los Términos hablan de un solo pago y ya no de prueba gratis', () => {
  const html = readFileSync(new URL('../public/terminos.html', import.meta.url), 'utf8').replace(/<\/?b>/g, '');
  assert.ok(!/7 días|prueba gratis|Gratis mientras tanto/.test(html));
  assert.ok(html.includes('Entonces Konsta será de pago, con un solo pago, sin cuotas, según las condiciones de venta que publicaremos antes. Nunca te cobraremos sin que tú lo aceptes, y tendrás 14 días para pedir que te devolvamos todo.'));
  assert.ok(html.includes('Desde el Nº 51, un solo pago y 14 días para devolverlo. Nunca te cobraremos sin que tú lo aceptes.'));
});

test('los textos legales ya no nombran METAR y siguen avisando de que es solo para estudiar', () => {
  const t = readFileSync('public/terminos.html', 'utf8');
  const p = readFileSync('public/privacidad.html', 'utf8');
  assert.ok(!/metar|aviationweather/i.test(t + p));
  assert.match(t, /Aviación \(estudio\)<\/b>: la asignatura de Meteorología.*<b>solo para estudiar<\/b>/);
});

test('Privacidad cuenta lo de Cloudflare: sirve la app y cuenta visitas de apúntate', () => {
  const p = readFileSync('public/privacidad.html', 'utf8');
  assert.ok(!p.includes('No usamos publicidad, analítica'));
  assert.ok(p.includes('Solo contamos visitas de la web «apúntate», sin cookies y sin saber quién eres.'));
  assert.ok(p.includes('Cloudflare Web Analytics') && p.includes('art. 6.1.f del RGPD'));
  assert.ok(p.indexOf('<td>Cloudflare Pages</td>') < p.indexOf('<td>GitHub Pages</td>'));
});

test('Apúntate: la casilla de opinión es opcional, sale sin marcar y solo se guarda si es true', () => {
  for (const f of ['public/apuntate.html', 'public/nueva.html']) {
    const web = readFileSync(f, 'utf8');
    assert.match(web, /<input type="checkbox" id="feedback" \/>/);
    assert.equal(web.match(/<span id="feedbackText">([^<]*)<\/span>/)[1], FEEDBACK.text, f);
  }
  const legal = readFileSync('docs/legal/casilla-opinion.md', 'utf8');
  assert.ok(legal.includes(FEEDBACK.text));
  assert.match(readFileSync('public/privacidad.html', 'utf8'), /Si marcas la casilla opcional, también para escribirte, como mucho una vez a la semana/);
  const at = new Date('2026-12-26T12:00:00Z');
  assert.equal(feedbackProof(true, at), `${FEEDBACK.text} (op1, 2026-12-26T12:00:00.000Z)`);
  for (const no of [undefined, false, 'true', 1, null]) assert.equal(feedbackProof(no, at), null);
  assert.match(readFileSync('docs/app/nube-errores.sql', 'utf8'), /add column if not exists feedback text;/);
});

test('Privacidad: dice quién es el responsable, sin NIF ni correo personal', () => {
  const t = readFileSync('public/privacidad.html', 'utf8');
  assert.match(t, /proyecto personal de Jaume Tomás Teruel<\/b>, que es quien decide sobre tus datos \(el «responsable»\)/);
  assert.doesNotMatch(t, /NIF|@gmail\.com(?<!usadatum\.support@gmail\.com)/);
});

test('Privacidad: dice que Brevo manda los correos de la cuenta (texto de Legal)', () => {
  const row = readFileSync('public/privacidad.html', 'utf8').match(/<td>Brevo<\/td><td>([^<]*)<\/td>/)[1];
  const legal = readFileSync('docs/legal/encargo-seguridad.md', 'utf8');
  const [quien, mide] = row.split(/ (?=Para saber si los correos llegan)/);
  assert.ok(legal.includes(quien) && legal.includes(mide));
});

test('Privacidad: explica las copias semanales (textos de Legal) porque están encendidas', () => {
  const priv = readFileSync('public/privacidad.html', 'utf8');
  const t = readFileSync('docs/legal/encargo-seguridad.md', 'utf8').match(/> (Si la borras, se borra todo al momento de la app\..*)/)[1].trim();
  assert.ok(priv.includes(t));
  assert.ok(priv.includes('Hacemos una copia de seguridad cifrada cada semana.'));
});

test('Privacidad: Gmail de soporte, opiniones y sugerencias, y sus plazos (textos de Legal)', () => {
  const priv = readFileSync('public/privacidad.html', 'utf8');
  const legal = readFileSync('docs/legal/encargo-web-nueva.md', 'utf8');
  const gmail = priv.match(/<td>Google \(Gmail\)<\/td><td>([^<]*)<\/td>/)[1];
  const opina = priv.match(/<td>Opiniones y sugerencias<\/td><td>([^<]*)<\/td>/)[1];
  const plazo = priv.split('<h2>5.')[1].split('</p>')[0].match(/Opiniones publicadas:.*borran\./)[0];
  for (const t of [gmail, opina, plazo]) assert.ok(legal.includes(t), t);
});
