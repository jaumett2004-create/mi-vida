// Ciudad de noche vista desde un piso alto, dibujada por código.
// Devuelve dos texturas:
//  - base: cielo, edificios y suelo (lo que "está ahí")
//  - lights: solo las luces (ventanas encendidas, farolas, luna), que luego brillan
import * as THREE from 'three';
import { rng } from './textures.js';

const W = 2048;
const H = 1024;
const HORIZON = 0.6; // altura del horizonte (fracción desde arriba)

function canvas() {
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  return c;
}

const WARM = ['#ffd9a1', '#ffc47a', '#ffe7c4', '#ffb866', '#fff1d8'];
const COOL = ['#d6e4ff', '#bcd2ff', '#e9f0ff', '#9fd0ff'];

function pick(rand, arr) {
  return arr[Math.floor(rand() * arr.length)];
}

export function createCityTextures(seed = 4) {
  const rand = rng(seed);
  const cb = canvas();
  const cl = canvas();
  const b = cb.getContext('2d');
  const l = cl.getContext('2d');
  l.fillStyle = '#000';
  l.fillRect(0, 0, W, H);
  const hy = H * HORIZON;

  // ---------- Cielo ----------
  const sky = b.createLinearGradient(0, 0, 0, hy);
  sky.addColorStop(0, '#05070f');
  sky.addColorStop(0.55, '#0c1224');
  sky.addColorStop(0.85, '#1d1a2c');
  sky.addColorStop(1, '#4a3330'); // contaminación lumínica naranja
  b.fillStyle = sky;
  b.fillRect(0, 0, W, hy + 2);

  // estrellas tenues
  for (let i = 0; i < 260; i++) {
    const x = rand() * W;
    const y = rand() * hy * 0.7;
    const a = 0.15 + rand() * 0.5 * (1 - y / hy);
    b.fillStyle = `rgba(220,228,255,${a})`;
    b.fillRect(x, y, 1.2, 1.2);
  }

  // luna con halo
  const mx = W * 0.22;
  const my = H * 0.16;
  for (const ctx of [b, l]) {
    const halo = ctx.createRadialGradient(mx, my, 10, mx, my, 160);
    halo.addColorStop(0, 'rgba(210,220,255,0.35)');
    halo.addColorStop(1, 'rgba(210,220,255,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(mx - 170, my - 170, 340, 340);
    ctx.fillStyle = '#eef0ff';
    ctx.beginPath();
    ctx.arc(mx, my, 17, 0, Math.PI * 2);
    ctx.fill();
  }
  b.fillStyle = 'rgba(160,170,200,0.35)';
  b.beginPath();
  b.arc(mx + 5, my - 3, 5, 0, Math.PI * 2);
  b.arc(mx - 6, my + 5, 3.5, 0, Math.PI * 2);
  b.fill();

  // ---------- Suelo de la ciudad (bajo el horizonte) ----------
  const ground = b.createLinearGradient(0, hy, 0, H);
  ground.addColorStop(0, '#191621');
  ground.addColorStop(1, '#07070b');
  b.fillStyle = ground;
  b.fillRect(0, hy, W, H - hy);

  // calles con farolas: filas en perspectiva (más juntas cerca del horizonte)
  for (let row = 0; row < 26; row++) {
    const t = Math.pow((row + 1) / 26, 1.9);
    const y = hy + 4 + t * (H - hy - 4);
    const spacing = 6 + t * 70;
    const size = 0.8 + t * 3.2;
    const off = rand() * spacing;
    const isAvenue = row % 4 === 1;
    for (let x = off; x < W; x += spacing * (0.7 + rand() * 0.6)) {
      if (rand() < 0.2) continue;
      const col = isAvenue ? '#ffcf8a' : rand() < 0.75 ? '#ffb45e' : '#e8f0ff';
      l.globalAlpha = 0.55 + rand() * 0.45;
      l.fillStyle = col;
      l.beginPath();
      l.arc(x, y + (rand() - 0.5) * size * 2, size * 0.6, 0, Math.PI * 2);
      l.fill();
      b.fillStyle = col;
      b.globalAlpha = 0.25;
      b.beginPath();
      b.arc(x, y, size * 0.8, 0, Math.PI * 2);
      b.fill();
    }
    // estelas de coches en las avenidas
    if (isAvenue) {
      for (let k = 0; k < 5; k++) {
        const x0 = rand() * W;
        const len = 30 + t * 200;
        l.globalAlpha = 0.5;
        l.fillStyle = rand() < 0.5 ? '#ff5a3c' : '#fff3dc';
        l.fillRect(x0, y - size * 0.25, len, Math.max(1, size * 0.45));
      }
    }
  }
  l.globalAlpha = 1;
  b.globalAlpha = 1;

  // ---------- Edificios: tres capas, de lejos a cerca ----------
  const layers = [
    { count: 150, minH: 0.02, maxH: 0.1, minW: 10, maxW: 34, col: [34, 34, 50], lit: 0.22, win: 1.3, glow: 0.45 },
    { count: 70, minH: 0.06, maxH: 0.26, minW: 26, maxW: 70, col: [20, 21, 32], lit: 0.3, win: 2.2, glow: 0.7 },
    { count: 18, minH: 0.18, maxH: 0.5, minW: 60, maxW: 140, col: [11, 11, 18], lit: 0.34, win: 3.4, glow: 0.9 },
  ];
  layers.forEach((L, li) => {
    for (let i = 0; i < L.count; i++) {
      const bw = L.minW + rand() * (L.maxW - L.minW);
      const bh = H * (L.minH + Math.pow(rand(), 1.6) * (L.maxH - L.minH));
      // en la capa cercana dejamos hueco en el centro (para el maniquí)
      let x = rand() * (W + bw) - bw;
      if (li === 2 && Math.abs(x + bw / 2 - W / 2) < 260) x += (x < W / 2 ? -1 : 1) * 320;
      const base = hy + (li === 0 ? 2 : li === 1 ? 8 + rand() * 10 : 30 + rand() * 40);
      const top = base - bh;
      const v = 0.85 + rand() * 0.3;
      b.fillStyle = `rgb(${L.col[0] * v},${L.col[1] * v},${L.col[2] * v})`;
      b.fillRect(x, top, bw, bh + (H - base));
      // borde iluminado por la luna (lado izquierdo)
      b.fillStyle = 'rgba(120,130,170,0.12)';
      b.fillRect(x, top, Math.max(1, bw * 0.06), bh);

      // ventanas
      const ww = L.win;
      const wh = L.win * 1.35;
      const gapX = ww * 1.25;
      const gapY = wh * 1.5;
      const warmBuilding = rand() < 0.7;
      const floorLit = []; // pisos enteros encendidos (oficinas)
      for (let y = top + gapY; y < base - wh; y += wh + gapY) {
        const rowLit = rand() < 0.12;
        for (let wx = x + gapX; wx < x + bw - ww; wx += ww + gapX) {
          if (rowLit || rand() < L.lit) {
            const col = warmBuilding ? pick(rand, WARM) : pick(rand, COOL);
            l.globalAlpha = L.glow * (0.4 + rand() * 0.6);
            l.fillStyle = col;
            l.fillRect(wx, y, ww, wh);
            b.globalAlpha = 0.6;
            b.fillStyle = col;
            b.fillRect(wx, y, ww, wh);
          } else if (rand() < 0.3) {
            b.globalAlpha = 0.35;
            b.fillStyle = '#3a3c55';
            b.fillRect(wx, y, ww, wh);
          }
        }
        floorLit.push(rowLit);
      }
      l.globalAlpha = 1;
      b.globalAlpha = 1;

      // luz roja de aviso en los más altos
      if (li > 0 && bh > H * 0.2) {
        const ax = x + bw / 2;
        b.fillStyle = '#16161f';
        b.fillRect(ax - 1, top - 26, 2, 26);
        l.fillStyle = '#ff3b2a';
        l.beginPath();
        l.arc(ax, top - 27, 2.6, 0, Math.PI * 2);
        l.fill();
      }
    }
  });

  // neblina sobre el horizonte para dar profundidad
  const haze = b.createLinearGradient(0, hy - 120, 0, hy + 60);
  haze.addColorStop(0, 'rgba(90,60,60,0)');
  haze.addColorStop(0.7, 'rgba(90,62,58,0.22)');
  haze.addColorStop(1, 'rgba(40,30,35,0)');
  b.fillStyle = haze;
  b.fillRect(0, hy - 120, W, 180);

  const tex = (c) => {
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  };
  return { base: tex(cb), lights: tex(cl) };
}
