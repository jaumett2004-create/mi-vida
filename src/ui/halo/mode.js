// Modo de Halo en este aparato: «noche» (fondo negro) o «papel» (fondo claro).
const MODE_KEY = 'datum-halo-modo';
export const haloMode = () => {
  try {
    return localStorage.getItem(MODE_KEY) === 'papel' ? 'papel' : 'noche';
  } catch {
    return 'noche';
  }
};
export function setHaloMode(m) {
  document.documentElement.dataset.m = m;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', m === 'papel' ? '#efece6' : '#000000');
  dispatchEvent(new Event('halo:mode'));
  try {
    localStorage.setItem(MODE_KEY, m);
  } catch {
    /* modo privado: no se recuerda */
  }
}

