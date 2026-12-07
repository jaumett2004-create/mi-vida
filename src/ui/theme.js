// Color de la app: cada persona elige el suyo (Perfil → Ajustes → Color).
// El primero es el de serie: «Fuego», el mismo naranja del punto del logo.
export const THEMES = [
  { key: 'fuego', name: 'Fuego', hex: '#ff5a1f' },
  { key: 'rojo', name: 'Rojo', hex: '#ff3b30' },
  { key: 'ambar', name: 'Ámbar', hex: '#ffb020' },
  { key: 'rosa', name: 'Rosa', hex: '#f0609e' },
  { key: 'violeta', name: 'Violeta', hex: '#a36bff' },
  { key: 'indigo', name: 'Índigo', hex: '#6c7cff' },
  { key: 'turquesa', name: 'Turquesa', hex: '#1fb5c7' },
  { key: 'verde', name: 'Verde', hex: '#2fbf88' },
];
export const themeOf = (k) => THEMES.find((t) => t.key === k) || THEMES[0];

const toRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const toHex = (rgb) => `#${rgb.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')}`;
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/** Pone el color elegido en toda la app (variables de CSS). */
export function applyTheme(key) {
  const t = themeOf(key);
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
