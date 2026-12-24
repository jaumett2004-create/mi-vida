// El camino del orbe entre la barra y su sitio en Hoy. Siempre pasa por el botón «Hoy»: rueda por la barra hasta él y
// desde ahí sube (o al revés). La subida cambia cada vez: una curva, una ese o, de vez en cuando, una pirueta.

const { PI, sin, cos, min, max, exp, abs } = Math;
const clamp = (v) => max(0, min(1, v));
const smooth = (v) => ((v = clamp(v)), v * v * (3 - 2 * v));
/** Arranca suave y se posa muy despacio, sin frenazo. */
const settle = (v) => ((v = clamp(v) ** 0.8), v * v * v * (v * (6 * v - 15) + 10));
const lerp = (a, b, k) => a + (b - a) * k;

export const WAYS = ['curva', 'ese', 'pirueta', 'suave'];
let last = '';
/** Una forma de subir al azar, nunca la misma dos veces seguidas. */
export const pickWay = (rnd = Math.random) => (last = WAYS.filter((w) => w !== last)[Math.floor(rnd() * (WAYS.length - (last ? 1 : 0)))]);

/** Lo que se aparta de la línea recta (u: 0 en la barra, 1 en su sitio). */
function sway(way, u, w) {
  const a = min(110, w * 0.26);
  if (way === 'curva') return [a * sin(PI * u), 0];
  if (way === 'ese') return [a * 0.5 * sin(2 * PI * u), 0];
  if (way === 'suave') return [-a * 0.28 * sin(PI * u), 0];
  // pirueta: a mitad de camino frena, da una vuelta entera siendo aún pequeño y luego crece
  const t = 2 * PI * smooth((u - 0.24) / 0.54);
  const r = min(78, w * 0.19);
  return [r * sin(t) + r * 0.5 * sin(PI * u), -r * (1 - cos(t))];
}

/**
 * bar: dónde está el selector · hoy: el botón «Hoy» · top: su sitio, arriba ({x, y, d}) · w: ancho de la pantalla.
 * down: el camino es para bajar (se recorre al revés): cae recto y dobla hacia su botón en una sola curva, sin parar en «Hoy».
 * pace: cuánto se toma (1 = ligero; al llegar a Hoy va más despacio).
 * Devuelve { ms, turn, at }: at(t) da {x, y, d, sx, sy, k} para t de 0 (barra) a 1 (arriba); turn es cuando pasa por «Hoy».
 */
export function orbPath(bar, hoy, top, way, w, { down = false, pace = 1 } = {}) {
  const far = abs(bar.x - hoy.x);
  const roll = far < 4 ? 0 : (170 + min(170, far * 0.6)) * (down ? 1.5 : 1);
  const rise = way === 'pirueta' ? 1080 : 720;
  const join = roll ? (down ? roll * 0.55 : 30) : 0; // lo que se solapan los dos tramos: redondea la esquina
  const span = roll + rise - join;
  const at = (t) => {
    const now = t * span;
    const r = roll ? smooth(now / roll) : 1;
    const u = clamp((now - roll + join) / rise);
    const k = way === 'pirueta' ? (smooth(u / 0.48) + smooth((u - 0.6) / 0.4)) / 2 : settle(u);
    const kx = down ? k ** 1.6 : k; // al bajar, el último trozo es vertical: así no llega a la barra yendo hacia atrás
    const [ox, oy] = sway(way, way === 'pirueta' ? u : k, w);
    const size = way === 'pirueta' ? smooth((u - 0.58) / 0.42) : smooth((k - 0.12) / 0.88);
    const d = lerp(bar.d, top.d, size);
    const sq = roll && !down ? exp(-(((now - roll) / 70) ** 2)) : 0; // se aplasta al tocar «Hoy», como si cogiera impulso
    const x = bar.x + (hoy.x - bar.x) * r + (top.x - hoy.x) * kx + ox * (down ? smooth(k / 0.45) : 1);
    const half = d / 2 + 4;
    return {
      x: k > 0 && k < 1 && w > half * 2 ? max(min(x, w - half), min(half, bar.x)) : x,
      y: bar.y + (top.y - bar.y) * k + oy,
      d,
      sx: 1 + 0.16 * sq,
      sy: 1 - 0.18 * sq,
      k,
    };
  };
  return { ms: span * pace, turn: roll / span, at };
}
