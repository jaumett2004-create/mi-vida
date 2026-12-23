// Imagen de tu día para compartir (1080 × 1920): el orbe, la nota y una frase.
// No lleva nada privado: ni hábitos, ni sueño, ni dinero, ni diario, ni tu nombre.
import { noteOfDay } from '../state/dayscore.js';
import { openSheet, toast } from './dom.js';
import { orbTone } from './halo/orb.js';
import { DOTS } from './halo/dots.js';

const W = 1080;
const H = 1920;
const FONT = 'Urbanist, system-ui, sans-serif';
export const dayPhrase = (n) => (n >= 85 ? 'Un día redondo' : n >= 60 ? 'Un buen día' : n >= 30 ? 'Paso a paso' : 'Hoy también cuenta');

function dots(x, str, cx, cy, h) {
  const r = h / 7;
  const wide = [...str].map((c) => DOTS[c].length / 7);
  const gap = 1.8;
  let left = cx - ((wide.reduce((a, b) => a + b, 0) + gap * (str.length - 1)) * r) / 2;
  x.fillStyle = '#fff';
  [...str].forEach((c, i) => {
    [...DOTS[c]].forEach((b, k) => {
      if (b !== '1') return;
      x.beginPath();
      x.arc(left + ((k % wide[i]) + 0.5) * r, cy - h / 2 + (Math.floor(k / wide[i]) + 0.5) * r, r * 0.38, 0, 7);
      x.fill();
    });
    left += (wide[i] + gap) * r;
  });
}

/** orb: un lienzo con el orbe ya dibujado (o null: se pinta uno sencillo). */
export function drawDay({ score, day, orb }) {
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const x = c.getContext('2d');
  const [a, b, d] = orbTone(score);
  const glow = (px, py, r, col, o) => {
    const g = x.createRadialGradient(px, py, 0, px, py, r);
    g.addColorStop(0, col);
    g.addColorStop(1, 'transparent');
    x.globalAlpha = o;
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
    x.globalAlpha = 1;
  };
  x.fillStyle = '#000';
  x.fillRect(0, 0, W, H);
  glow(140, 120, 900, a, 0.42);
  glow(W, H - 100, 900, b, 0.34);
  const cy = 850;
  const R = 330;
  if (orb?.width) {
    x.imageSmoothingQuality = 'high';
    x.drawImage(orb, W / 2 - R * 1.5, cy - R * 1.5, R * 3, R * 3);
  } else {
    glow(W / 2, cy, R * 1.5, d, 0.5);
    const g = x.createRadialGradient(W / 2 - 110, cy - 140, 20, W / 2, cy, R);
    g.addColorStop(0, '#fff');
    g.addColorStop(0.25, d);
    g.addColorStop(0.65, a);
    g.addColorStop(1, b);
    x.fillStyle = g;
    x.beginPath();
    x.arc(W / 2, cy, R, 0, 7);
    x.fill();
  }
  x.shadowColor = 'rgba(20,0,50,.7)';
  x.shadowBlur = 40;
  dots(x, String(score), W / 2, cy, 190);
  x.shadowBlur = 0;
  x.textAlign = 'center';
  x.fillStyle = '#f5f3ef';
  x.font = `400 44px ${FONT}`;
  x.globalAlpha = 0.72;
  const t = new Date(`${day}T12:00`).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
  x.fillText(t[0].toUpperCase() + t.slice(1), W / 2, 330);
  x.globalAlpha = 1;
  x.font = `300 108px ${FONT}`;
  x.fillText(dayPhrase(score), W / 2, 1470);
  x.font = `500 56px ${FONT}`;
  x.fillText('Konsta', W / 2, 1690);
  return c;
}

export async function openShare(app, orb) {
  const score = noteOfDay(app.state, app.day).score;
  await document.fonts?.ready;
  const cv = drawDay({ score, day: app.day, orb });
  const blob = await new Promise((r) => cv.toBlob(r, 'image/png'));
  if (!blob) return toast('No he podido crear la imagen. Prueba otra vez.');
  const url = URL.createObjectURL(blob);
  const file = new File([blob], `konsta-${app.day}.png`, { type: 'image/png' });
  const can = !!navigator.canShare?.({ files: [file] });
  const box = openSheet({
    title: 'Tu día en una imagen',
    footer: false,
    body: `<div class="shr"><img src="${url}" alt="Imagen con el orbe y tu nota de hoy: ${score}"><p class="note">Solo lleva el orbe, la nota y la fecha.</p><button type="button" class="btn primary" data-go>${can ? 'Compartir' : 'Descargar'}</button></div>`,
  });
  addEventListener('sheet:closed', () => setTimeout(() => URL.revokeObjectURL(url), 5000), { once: true });
  box.querySelector('[data-go]').addEventListener('click', async () => {
    if (can) return void navigator.share({ files: [file] }).catch((e) => e.name !== 'AbortError' && toast('No se ha podido compartir. Mantén pulsada la imagen para guardarla.'));
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name;
    a.click();
  });
}
