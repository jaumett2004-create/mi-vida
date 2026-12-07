// Color de la app: ya no se elige. Va con la hora, como el fondo:
//  · de día «Fuego», el naranja del punto del logo
//  · de noche «Luna», un índigo que va con el cielo de noche
// Las horas las eliges tú en Ajustes (de serie: la noche a las 18:00 y el día a las 6:00).
export const THEMES = [
  { key: 'fuego', name: 'Fuego', hex: '#ff5a1f' },
  { key: 'luna', name: 'Luna', hex: '#8c7bff' },
];
const toMin = (t, def) => {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(t || ''));
  return m ? +m[1] * 60 + +m[2] : def;
};
let NIGHT = 18 * 60;
let DAY = 6 * 60;
/** Horas de día y noche elegidas en Ajustes ("18:00", "6:00"). */
export function setDayNight(nightFrom, dayFrom) {
  NIGHT = toMin(nightFrom, 18 * 60);
  DAY = toMin(dayFrom, 6 * 60);
}
/** ¿Es de noche? Acepta una hora (0–23) o una fecha. */
export function isNight(t = new Date()) {
  const m = t instanceof Date ? t.getHours() * 60 + t.getMinutes() : t * 60;
  return NIGHT > DAY ? m >= NIGHT || m < DAY : m >= NIGHT && m < DAY;
}
export const themeOf = (k) => THEMES.find((t) => t.key === k) || THEMES[0];

const toRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const toHex = (rgb) => `#${rgb.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')}`;
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/** Pone el color del momento (día o noche) en toda la app (variables de CSS). */
export function applyTheme(now = new Date()) {
  const t = themeOf(isNight(now) ? 'luna' : 'fuego');
  const rgb = toRgb(t.hex);
  const r = document.documentElement.style;
  r.setProperty('--accent', t.hex);
  r.setProperty('--accent-rgb', rgb.join(', '));
  r.setProperty('--accent2', toHex(mix(rgb, [255, 255, 255], 0.42)));
  r.setProperty('--accent-deep', toHex(mix(rgb, [0, 0, 0], 0.18)));
  // texto encima del color: oscuro si el color es muy claro (ámbar), blanco si no
  const lum = (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255;
  r.setProperty('--on-accent', lum > 0.68 ? '#1a1a1a' : '#ffffff');
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', '#000000');
}
