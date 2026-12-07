// Color de la app: ya no se elige. Va con la hora, como el fondo:
//  · de día (6:00–20:59) «Fuego», el naranja del punto del logo
//  · de noche (21:00–5:59) «Luna», un índigo que va con el cielo de noche
export const THEMES = [
  { key: 'fuego', name: 'Fuego', hex: '#ff5a1f' },
  { key: 'luna', name: 'Luna', hex: '#8c7bff' },
];
export const isNight = (h = new Date().getHours()) => h < 6 || h >= 21;
export const themeOf = (k) => THEMES.find((t) => t.key === k) || THEMES[0];

const toRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const toHex = (rgb) => `#${rgb.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')}`;
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/** Pone el color del momento (día o noche) en toda la app (variables de CSS). */
export function applyTheme(h = new Date().getHours()) {
  const t = themeOf(isNight(h) ? 'luna' : 'fuego');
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
