// Texturas generadas por código (sin descargar imágenes).
// Todas son "repetibles" (tileable): el borde derecho encaja con el izquierdo.
import * as THREE from 'three';

// ---------- Utilidades de ruido ----------

/** Generador pseudoaleatorio con semilla (siempre da el mismo resultado). */
export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Rejilla de valores aleatorios que se repite en ambos ejes. */
function grid(gx, gy, rand) {
  const g = new Float32Array(gx * gy);
  for (let i = 0; i < g.length; i++) g[i] = rand();
  return { gx, gy, g };
}

/** Ruido suave en (u, v) ∈ [0,1). */
function sample(G, u, v) {
  const x = u * G.gx;
  const y = v * G.gy;
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  let fx = x - x0;
  let fy = y - y0;
  fx = fx * fx * (3 - 2 * fx);
  fy = fy * fy * (3 - 2 * fy);
  const i0 = ((x0 % G.gx) + G.gx) % G.gx;
  const i1 = (i0 + 1) % G.gx;
  const j0 = ((y0 % G.gy) + G.gy) % G.gy;
  const j1 = (j0 + 1) % G.gy;
  const a = G.g[j0 * G.gx + i0];
  const b = G.g[j0 * G.gx + i1];
  const c = G.g[j1 * G.gx + i0];
  const d = G.g[j1 * G.gx + i1];
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}

/** Varias capas de ruido sumadas (fbm = "fractal brownian motion"). */
function fbm(grids, u, v) {
  let s = 0;
  let amp = 0.5;
  let n = 0;
  for (const G of grids) {
    s += sample(G, u, v) * amp;
    n += amp;
    amp *= 0.5;
  }
  return s / n;
}

const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const lerp = (a, b, t) => a + (b - a) * t;

function canvas(w, h = w) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function toTexture(c, { color = false, repeat = [1, 1] } = {}) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  t.anisotropy = 4;
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}

// ---------- Maderas ----------

/** Paleta de cada madera: tono claro (madera temprana) y oscuro (anillos). */
export const WOOD_TYPES = {
  abedul: { name: 'Abedul', light: [236, 216, 182], dark: [201, 170, 128], rings: 7, contrast: 0.45 },
  haya: { name: 'Haya', light: [228, 190, 150], dark: [184, 136, 98], rings: 9, contrast: 0.5 },
  roble: { name: 'Roble', light: [206, 160, 106], dark: [132, 90, 50], rings: 6, contrast: 0.7 },
  nogal: { name: 'Nogal', light: [132, 90, 60], dark: [62, 38, 24], rings: 7, contrast: 0.75 },
  wengue: { name: 'Wengué', light: [92, 66, 48], dark: [26, 18, 13], rings: 13, contrast: 0.85 },
};

/**
 * Crea las tres texturas de una madera:
 *  - map: color con la veta
 *  - roughnessMap: dónde brilla más o menos (los poros son más ásperos)
 *  - bumpMap: relieve fino de la veta
 * La veta corre a lo largo del eje V (vertical de la textura).
 */
export function createWoodTextures(typeKey = 'haya', size = 512, seed = 11) {
  const W = WOOD_TYPES[typeKey] ?? WOOD_TYPES.haya;
  const rand = rng(seed);
  const warpGrids = [grid(4, 2, rand), grid(8, 3, rand), grid(16, 6, rand)];
  const tintGrids = [grid(3, 2, rand), grid(6, 4, rand)];
  const poreGrid = grid(220, 6, rand);
  const fineGrid = grid(96, 24, rand);

  const cColor = canvas(size);
  const cRough = canvas(size);
  const cBump = canvas(size);
  const dColor = cColor.getContext('2d').createImageData(size, size);
  const dRough = cRough.getContext('2d').createImageData(size, size);
  const dBump = cBump.getContext('2d').createImageData(size, size);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const warp = fbm(warpGrids, u, v);
      // Anillos: número entero de anillos en U para que la textura encaje
      const t = u * W.rings + (warp - 0.5) * 2.2;
      const f = t - Math.floor(t);
      // madera temprana clara que se oscurece hacia el anillo y corta en seco
      const ring = Math.pow(f, 2.6);
      const pores = sample(poreGrid, u, v);
      const fine = sample(fineGrid, u, v);
      const tint = fbm(tintGrids, u, v);

      const d = clamp01(W.contrast * ring + 0.32 * (pores - 0.5) + 0.12 * (fine - 0.5) + 0.35 * (tint - 0.5) + 0.15);
      const i = (y * size + x) * 4;
      dColor.data[i] = lerp(W.light[0], W.dark[0], d);
      dColor.data[i + 1] = lerp(W.light[1], W.dark[1], d);
      dColor.data[i + 2] = lerp(W.light[2], W.dark[2], d);
      dColor.data[i + 3] = 255;

      const r = clamp01(0.72 + 0.28 * pores * (0.4 + ring)) * 255;
      dRough.data[i] = dRough.data[i + 1] = dRough.data[i + 2] = r;
      dRough.data[i + 3] = 255;

      const b = clamp01(0.75 - 0.35 * ring - 0.3 * (pores - 0.5)) * 255;
      dBump.data[i] = dBump.data[i + 1] = dBump.data[i + 2] = b;
      dBump.data[i + 3] = 255;
    }
  }
  cColor.getContext('2d').putImageData(dColor, 0, 0);
  cRough.getContext('2d').putImageData(dRough, 0, 0);
  cBump.getContext('2d').putImageData(dBump, 0, 0);

  return {
    map: toTexture(cColor, { color: true }),
    roughnessMap: toTexture(cRough),
    bumpMap: toTexture(cBump),
  };
}

// ---------- Suelo de tarima ----------

/** Tarima de lamas: 6 filas por textura, la veta corre en horizontal (eje U). */
export function createFloorTextures(size = 1024, seed = 5) {
  const rand = rng(seed);
  const rows = 6;
  const warpGrids = [grid(3, 12, rand), grid(6, 24, rand), grid(12, 48, rand)];
  const poreGrid = grid(8, 360, rand);
  const tintGrid = grid(6, 30, rand);
  const light = [96, 64, 42];
  const dark = [40, 25, 16];

  // Cada fila tiene lamas de longitud 1/2 o 1/3 de textura, con un desfase propio
  const rowInfo = Array.from({ length: rows }, () => ({
    count: rand() < 0.5 ? 2 : 3,
    offset: rand(),
    tints: Array.from({ length: 3 }, () => rand() - 0.5),
  }));

  const cColor = canvas(size);
  const cRough = canvas(size);
  const cBump = canvas(size);
  const dColor = cColor.getContext('2d').createImageData(size, size);
  const dRough = cRough.getContext('2d').createImageData(size, size);
  const dBump = cBump.getContext('2d').createImageData(size, size);
  const gapV = 1.6 / size;

  for (let y = 0; y < size; y++) {
    const v = y / size;
    const rowF = v * rows;
    const row = Math.floor(rowF);
    const vLocal = rowF - row;
    const R = rowInfo[row];
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const pu = (u + R.offset) * R.count;
      const plank = Math.floor(pu) % R.count;
      const uLocal = pu - Math.floor(pu);

      const warp = fbm(warpGrids, u, v);
      const t = vLocal * 3 + (warp - 0.5) * 2.4 + plank * 0.37 + row * 0.61;
      const f = t - Math.floor(t);
      const ring = Math.pow(f, 2.4);
      const pores = sample(poreGrid, u, v);
      const tint = sample(tintGrid, u, v);

      let d = clamp01(0.5 * ring + 0.3 * (pores - 0.5) + 0.3 * (tint - 0.5) + R.tints[plank] * 0.5 + 0.3);
      // juntas entre lamas
      const edgeV = Math.min(vLocal, 1 - vLocal) / rows;
      const edgeU = Math.min(uLocal, 1 - uLocal) / R.count;
      const gap = edgeV < gapV || edgeU < gapV ? 1 : 0;
      const bevel = clamp01(1 - Math.min(edgeV, edgeU) / (gapV * 3));
      d = clamp01(d + bevel * 0.25);

      const i = (y * size + x) * 4;
      const k = gap ? 0.35 : 1;
      dColor.data[i] = lerp(light[0], dark[0], d) * k;
      dColor.data[i + 1] = lerp(light[1], dark[1], d) * k;
      dColor.data[i + 2] = lerp(light[2], dark[2], d) * k;
      dColor.data[i + 3] = 255;

      const r = gap ? 255 : clamp01(0.55 + 0.3 * pores + 0.25 * (tint - 0.5) + R.tints[plank] * 0.3) * 255;
      dRough.data[i] = dRough.data[i + 1] = dRough.data[i + 2] = r;
      dRough.data[i + 3] = 255;

      const b = gap ? 0 : clamp01(0.8 - 0.2 * ring - 0.2 * pores - bevel * 0.5) * 255;
      dBump.data[i] = dBump.data[i + 1] = dBump.data[i + 2] = b;
      dBump.data[i + 3] = 255;
    }
  }
  cColor.getContext('2d').putImageData(dColor, 0, 0);
  cRough.getContext('2d').putImageData(dRough, 0, 0);
  cBump.getContext('2d').putImageData(dBump, 0, 0);
  return {
    map: toTexture(cColor, { color: true }),
    roughnessMap: toTexture(cRough),
    bumpMap: toTexture(cBump),
  };
}

// ---------- Pared (pintura plástica con ligera textura) ----------

export function createWallTextures(size = 256, seed = 3) {
  const rand = rng(seed);
  const grids = [grid(8, 8, rand), grid(32, 32, rand), grid(128, 128, rand)];
  const c = canvas(size);
  const ctx = c.getContext('2d');
  const d = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const n = fbm(grids, x / size, y / size);
      const val = clamp01(0.5 + (n - 0.5) * 0.9) * 255;
      const i = (y * size + x) * 4;
      d.data[i] = d.data[i + 1] = d.data[i + 2] = val;
      d.data[i + 3] = 255;
    }
  }
  ctx.putImageData(d, 0, 0);
  return { bumpMap: toTexture(c) };
}

// ---------- Cuadros (arte abstracto generado) ----------

/** Paisaje abstracto cálido: cielo ocre, sol y colinas. */
export function createArtLandscape(w = 512, h = 360) {
  const c = canvas(w, h);
  const ctx = c.getContext('2d');
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#c9a56e');
  sky.addColorStop(0.6, '#b9774a');
  sky.addColorStop(1, '#7a4a32');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#e9d3a6';
  ctx.beginPath();
  ctx.arc(w * 0.68, h * 0.36, h * 0.11, 0, Math.PI * 2);
  ctx.fill();
  const hills = [
    ['#5a3a2a', 0.62, 0.08],
    ['#3f2a20', 0.72, 0.1],
    ['#2a1d17', 0.84, 0.06],
  ];
  for (const [col, base, amp] of hills) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 8) {
      const yy = h * (base + amp * Math.sin(x / w * 5 + base * 9) * Math.cos(x / w * 2.3));
      ctx.lineTo(x, yy);
    }
    ctx.lineTo(w, h);
    ctx.fill();
  }
  grain(ctx, w, h, 18);
  return toTexture(c, { color: true });
}

/** Composición de pinceladas en oliva y latón sobre crema. */
export function createArtStrokes(w = 360, h = 512) {
  const c = canvas(w, h);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#e7dcc6';
  ctx.fillRect(0, 0, w, h);
  const rand = rng(21);
  const cols = ['#8f9c62', '#6f7a46', '#d9b26f', '#3a2c22', '#b08850'];
  for (let i = 0; i < 9; i++) {
    ctx.strokeStyle = cols[i % cols.length];
    ctx.globalAlpha = 0.75;
    ctx.lineWidth = 10 + rand() * 26;
    ctx.lineCap = 'round';
    ctx.beginPath();
    const y0 = h * (0.15 + rand() * 0.7);
    ctx.moveTo(w * (0.1 + rand() * 0.2), y0);
    ctx.bezierCurveTo(w * 0.4, y0 - 60 + rand() * 120, w * 0.6, y0 - 60 + rand() * 120, w * (0.7 + rand() * 0.2), y0 + (rand() - 0.5) * 80);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#2a1f19';
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.3, 26, 0, Math.PI * 2);
  ctx.fill();
  grain(ctx, w, h, 14);
  return toTexture(c, { color: true });
}

function grain(ctx, w, h, amount) {
  const d = ctx.getImageData(0, 0, w, h);
  const rand = rng(99);
  for (let i = 0; i < d.data.length; i += 4) {
    const n = (rand() - 0.5) * amount;
    d.data[i] += n;
    d.data[i + 1] += n;
    d.data[i + 2] += n;
  }
  ctx.putImageData(d, 0, 0);
}

/** Conversión aproximada de temperatura de color (Kelvin) a RGB. */
export function kelvinToColor(k) {
  const t = k / 100;
  let r;
  let g;
  let b;
  if (t <= 66) {
    r = 255;
    g = 99.4708025861 * Math.log(t) - 161.1195681661;
    b = t <= 19 ? 0 : 138.5177312231 * Math.log(t - 10) - 305.0447927307;
  } else {
    r = 329.698727446 * Math.pow(t - 60, -0.1332047592);
    g = 288.1221695283 * Math.pow(t - 60, -0.0755148492);
    b = 255;
  }
  const c = (x) => Math.min(255, Math.max(0, x)) / 255;
  return new THREE.Color().setRGB(c(r), c(g), c(b), THREE.SRGBColorSpace);
}

// ---------- Arañazos y golpes (para la madera desgastada) ----------

export function createScratchTexture(size = 512, seed = 13) {
  const rand = rng(seed);
  const c = canvas(size);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, size, size);
  ctx.lineCap = 'round';
  // arañazos finos, en todas direcciones
  for (let i = 0; i < 70; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const a = rand() * Math.PI * 2;
    const len = 10 + rand() * 60;
    ctx.strokeStyle = `rgba(255,255,255,${0.35 + rand() * 0.6})`;
    ctx.lineWidth = 0.6 + rand() * 1.4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(
      x + Math.cos(a + 0.3) * len * 0.5,
      y + Math.sin(a + 0.3) * len * 0.5,
      x + Math.cos(a) * len,
      y + Math.sin(a) * len,
    );
    ctx.stroke();
  }
  // golpes y manchas
  for (let i = 0; i < 26; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 2 + rand() * 7;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(255,255,255,${0.4 + rand() * 0.4})`);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  return toTexture(c);
}
