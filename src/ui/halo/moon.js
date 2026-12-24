// La luna de Sueño: se llena según las horas que duermes (llena = llegaste a las tuyas).
// La superficie se calcula una vez; cada fase solo decide qué parte tiene luz.
const N = 440;
const clamp = (x) => Math.min(1, Math.max(0, x));
let map = null; // por píxel: brillo (0-255) y color de luz
let sheet = null;

/** De horas a fase: 0 = luna nueva, 1 = llena. Exagera un poco: así 6 h y 7 h se distinguen a simple vista. */
export const phaseOf = (h, goal) => (h >= goal - 0.2 ? 1 : Math.min(0.94, clamp((h / goal - 0.4) / 0.6)));

function surface() {
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const R = (N / 2) * 0.998;
  const at = (i) => (i + 0.5 - N / 2) / R;
  const tone = new Float32Array(N * N).fill(1);
  const bump = new Float32Array(N * N);
  // recorre solo los píxeles que toca cada mancha
  const each = (cx, cy, r, fn) => {
    const [x0, x1, y0, y1] = [cx - r, cx + r, cy - r, cy + r].map((v) => Math.round(v * R + N / 2));
    for (let y = Math.max(0, y0); y < Math.min(N, y1); y++)
      for (let x = Math.max(0, x0); x < Math.min(N, x1); x++) {
        const dx = at(x) - cx;
        const dy = at(y) - cy;
        const q = Math.hypot(dx, dy) / r;
        if (q < 1) fn(y * N + x, q, dx / r, dy / r);
      }
  };
  for (const [a, b, r] of [[-0.3, -0.35, 0.44], [0.12, -0.42, 0.31], [-0.42, 0.08, 0.39], [0.38, -0.12, 0.34], [0.05, 0.12, 0.26], [-0.15, 0.5, 0.26]]) each(a, b, r, (i, q) => (tone[i] -= 0.3 * (1 - q)));
  for (let k = 0; k < 70; k++) {
    const an = rnd() * 6.283;
    const d = Math.sqrt(rnd()) * 0.95;
    const r = (0.02 + rnd() ** 3 * 0.2) * 1.15;
    each(Math.cos(an) * d, Math.sin(an) * d, r, (i, q, dx, dy) => (bump[i] += (q < 0.7 ? -0.035 * (1 - q * q) : 0) - Math.max(0, 1 - Math.abs(q - 0.7) / 0.3) * (dx + dy) * 0.05));
  }
  map = new Uint8ClampedArray(N * N * 8); // luz (3), sombra (3), borde
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const [u, v] = [at(x), at(y)];
      const d = Math.hypot(u, v);
      if (d > 1.01) continue;
      const i = y * N + x;
      const z = Math.sqrt(Math.max(0, 1 - d * d));
      const k = ((0.82 + 0.28 * z) * tone[i] + bump[i]) * 1.06;
      const m = clamp((u + v + 1.4) / 2.8) * 2;
      const [A, B] = m < 1 ? [[255, 250, 240], [196, 186, 255]] : [[196, 186, 255], [126, 140, 255]];
      const dark = (0.55 + 0.5 * (1 - z)) * (0.2 + 0.8 * tone[i]);
      for (let j = 0; j < 3; j++) {
        map[i * 8 + j] = (A[j] + (B[j] - A[j]) * (m % 1)) * k;
        map[i * 8 + 3 + j] = [54, 49, 110][j] * dark;
      }
      map[i * 8 + 6] = 255 * clamp((1 - d) * R);
    }
}

function paint(f) {
  if (!map) surface();
  sheet ??= Object.assign(document.createElement('canvas'), { width: N, height: N });
  const c = sheet.getContext('2d');
  const im = c.createImageData(N, N);
  const o = im.data;
  const t = 1 - 2 * f;
  const R = (N / 2) * 0.998;
  for (let y = 0; y < N; y++) {
    const v = (y + 0.5 - N / 2) / R;
    const edge = Math.sqrt(Math.max(0, 1 - v * v)) * t; // por dónde pasa la sombra en esta línea
    for (let x = 0; x < N; x++) {
      const i = y * N + x;
      const a = map[i * 8 + 6];
      if (!a) continue;
      const l = f >= 0.99 ? 1 : f <= 0.01 ? 0 : clamp(((x + 0.5 - N / 2) / R - edge) / 0.22 + 0.5);
      for (let j = 0; j < 3; j++) o[i * 4 + j] = map[i * 8 + j] * l + map[i * 8 + 3 + j] * (1 - l);
      o[i * 4 + 3] = a;
    }
  }
  c.putImageData(im, 0, 0);
  return sheet;
}

/** Dibuja la luna en un <canvas> con esa fase. */
export function drawMoon(cv, f, px = N) {
  if (cv.width !== px) cv.width = cv.height = px;
  const c = cv.getContext('2d');
  c.clearRect(0, 0, px, px);
  c.imageSmoothingQuality = 'high';
  c.drawImage(paint(f), 0, 0, px, px);
}
