// Maqueta: no crea cuentas ni manda nada. Usa el orbe de verdad de la app.
import '@fontsource/urbanist/latin-400.css';
import '@fontsource/urbanist/latin-500.css';
import './registro.css';
import { mountOrb } from '../../../../src/ui/halo/orb.js';
const $ = (s) => document.querySelector(s);
const orbEl = $('[data-orb]');
const live = mountOrb(orbEl);
const f = $('form');
// cada respuesta enciende una luz, igual que cada hábito hecho en Hoy
const LIGHT = ['#8fa2ff', '#ff5fd0', '#ff8a3d'];
const TONE = [['#7b6bff', '#ff8a3d', '#5fe1ff'], ['#4a3fd6', '#8a4dff', '#5aa8ff'], ['#5a4dff', '#ff5fd0', '#5aa8ff'], ['#6b5bff', '#ff5fd0', '#ff8a3d'], ['#7b6bff', '#ff8a3d', '#5fe1ff'], ['#7b6bff', '#ff8a3d', '#5fe1ff']];
const SCORE = [84, 24, 48, 70, 100, 84];
let step = 0;
function show(n) {
  const up = n > step && n < 5 && n > 1;
  step = n;
  document.body.dataset.step = n;
  document.querySelectorAll('section').forEach((s) => s.classList.toggle('on', +s.dataset.s === n));
  live.set({ score: SCORE[n], colors: TONE[n], sparks: n > 0 && n < 5 ? LIGHT.slice(0, n - 1) : [] });
  if (up) live.pulse();
  if (!innerWidth || n === 0 || n === 4) document.activeElement?.blur();
  else document.querySelector('section.on input')?.focus({ preventScroll: true });
}
const err = (t) => ($('section.on .err').textContent = t);
f.addEventListener('submit', (e) => {
  e.preventDefault();
  const v = (n) => f.elements[n].value.trim();
  if (step === 1) {
    if (v('username').length < 2) return err('Escribe al menos 2 letras o números.');
    $('[data-hi]').textContent = `Hola, ${v('username')}.`;
  }
  if (step === 2) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v('email'))) return err('Ese correo no parece correcto.');
    $('[data-mail]').textContent = v('email');
  }
  if (step === 3) {
    if (f.elements.password.value.length < 6) return err('La contraseña debe tener al menos 6 caracteres.');
    if (!f.elements.age.checked) return err('Marca «Tengo 14 años o más» para crear tu cuenta.');
  }
  if (step === 5) return err('Esto es una maqueta: aquí entrarías en Konsta.');
  err('');
  show(step + 1);
});
f.addEventListener('input', () => { const e = $('section.on .err'); if (e) e.textContent = ''; });
document.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if ('next' in b.dataset) show(1);
  if ('in' in b.dataset) show(5);
  if ('back' in b.dataset) show(step === 5 ? 0 : step - 1);
  if ('again' in b.dataset) b.textContent = 'Enviado otra vez';
  if ('mode' in b.dataset) document.documentElement.dataset.m = document.documentElement.dataset.m === 'papel' ? 'noche' : 'papel';
  if ('eye' in b.dataset) { const i = b.previousElementSibling; i.type = i.type === 'password' ? 'text' : 'password'; b.textContent = i.type === 'password' ? 'Ver' : 'Ocultar'; }
});
show(0);
