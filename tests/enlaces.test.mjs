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
