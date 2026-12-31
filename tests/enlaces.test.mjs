// Enlaces de los correos de la cuenta (confirmar y cambiar la contraseña)
import test from 'node:test';
import assert from 'node:assert/strict';
import { mailLink } from '../src/ui/auth.js';

test('Sabe de qué correo viene cada enlace', () => {
  assert.equal(mailLink('#access_token=x&type=recovery'), 'recovery');
  assert.equal(mailLink('#access_token=x&type=signup'), 'signup');
  assert.equal(mailLink('#error=access_denied&error_code=otp_expired'), 'expired');
  for (const h of ['', '#', '#type=recovery', '#agenda', undefined]) assert.equal(mailLink(h), '');
});

test('Crear cuenta: siguen la edad, los Términos, la Privacidad y el aviso de Fundadores', async () => {
  const { readFileSync } = await import('node:fs');
  const s = readFileSync('src/ui/auth.js', 'utf8');
  for (const t of ['Tengo 14 años o más', './terminos.html', './privacidad.html', 'Ahora entran los Fundadores', 'He olvidado la contraseña', 'Volver a mandar el correo']) assert.ok(s.includes(t), t);
  assert.match(s, /!up\.age14\.checked\) return msg/);
});
