// Iconos propios de línea (misma familia que la barra de abajo).
// ic('libro') → <svg> que toma el color del texto (currentColor).
const P = {
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  checkCircle: '<circle cx="12" cy="12" r="9"/><path d="M8 12.3l2.8 2.8L16.2 9.6"/>',
  euro: '<path d="M17.5 6.5A7 7 0 1 0 17.5 17.5"/><path d="M4.5 10.5h9M4.5 13.5h8"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/>',
  dumbbell: '<path d="M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/>',
  journal: '<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M9 8h6M9 12h6M9 16h3"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  plan: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="M8 14.5h3M8 17h6"/>',
  flame: '<path d="M12 21c-3.9 0-6.5-2.6-6.5-6.2 0-3.3 2.4-5.4 3.6-8.3.4 1.8 1.4 3 2.6 3.6.1-2.8 1.3-5.3 3.3-7.1-.3 3.3 3.5 5.6 3.5 11.1 0 4-2.7 6.9-6.5 6.9z"/><path d="M12 21c-1.6 0-2.7-1.1-2.7-2.7 0-1.7 1.4-2.6 2-4.1.9 1 2.3 1.9 2.3 4 0 1.6-.6 2.8-1.6 2.8z"/>',
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  list: '<rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 3h6v3H9z"/><path d="M8.5 11l1.3 1.3 2.4-2.4M8.5 16l1.3 1.3 2.4-2.4M14 11.5h2M14 16.5h2"/>',
  user: '<circle cx="12" cy="8.5" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  tag: '<path d="M3.5 12.5V4.5h8l9 9-8 8z"/><circle cx="8" cy="9" r="1.3"/>',
  grid: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  save: '<path d="M5 4h11l3 3v13H5z"/><path d="M8 4v5h7V4M8 20v-6h8v6"/>',
  wave: '<path d="M7 11.5V6.8a1.5 1.5 0 0 1 3 0V11"/><path d="M10 10.5V5.3a1.5 1.5 0 0 1 3 0V11"/><path d="M13 10.5V6.3a1.5 1.5 0 0 1 3 0v6.2"/><path d="M16 9.8a1.5 1.5 0 0 1 3 0V14a7 7 0 0 1-7 7h-.6A6 6 0 0 1 6.6 18.6L4.2 15a1.6 1.6 0 0 1 2.6-1.9L7 13.4V11"/>',
  palette: '<path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-1 2-2 0-1.5-1.3-1.9-1.3-3 0-1 .8-1.7 1.8-1.7H17a4 4 0 0 0 4-4C21 6.3 17 3 12 3z"/><circle cx="7.5" cy="11.5" r="1.2"/><circle cx="10" cy="7.5" r="1.2"/><circle cx="14.5" cy="7.3" r="1.2"/>',
  game: '<path d="M7 8h10a4 4 0 0 1 4 4.2l-.4 3.6a2.5 2.5 0 0 1-4.3 1.4L14.5 15h-5l-1.8 2.2a2.5 2.5 0 0 1-4.3-1.4L3 12.2A4 4 0 0 1 7 8z"/><path d="M8 10.5v3M6.5 12h3"/><circle cx="16" cy="11" r=".6"/><circle cx="17.5" cy="13" r=".6"/>',
  sound: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
  mute: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',
  bulb: '<path d="M9 17.5h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2v.2h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
  chat: '<path d="M4 5.5h16v11H9.5L5 20v-3.5H4z"/>',
  bolt: '<path d="M13 2.5L5 13.5h6l-1 8 8-11h-6z"/>',
  heart: '<path d="M12 20s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.3 4.3 4.3 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10z"/>',
  sparkle: '<path d="M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9L12 17.5l-1.9-5.1L5 10.5l5.1-1.9z"/><path d="M18.5 16l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/>',
  parts: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="3.5"/><rect x="4" y="13" width="7" height="7" rx="3.5"/><path d="M16.5 13.5v6M13.5 16.5h6"/>',
  temple: '<path d="M4 9.5L12 4l8 5.5zM5.5 20h13M7 12.5V17M12 12.5V17M17 12.5V17"/>',
  school: '<path d="M7 20V9.5a5 5 0 0 1 10 0V20zM9.5 5V4a2.5 2.5 0 0 1 5 0v1M9.5 20v-5.5h5V20M9.8 10.5h4.4M7 13.5H5A1.5 1.5 0 0 0 3.5 15v3.5A1.5 1.5 0 0 0 5 20h2M17 13.5h2a1.5 1.5 0 0 1 1.5 1.5v3.5A1.5 1.5 0 0 1 19 20h-2"/>',
  cap: '<path d="M2.5 9.5L12 5l9.5 4.5L12 14z"/><path d="M6.5 11.8V16c1.4 1.5 3.3 2.2 5.5 2.2s4.1-.7 5.5-2.2v-4.2M21.5 9.5V15"/>',
  speak: '<path d="M4 5h11v8H9l-3 2.8V13H4z"/><path d="M18 9h2v8h-2v2.8L15 17h-4"/>',
  car: '<path d="M4 16.5v-4l2-5.2A2 2 0 0 1 7.9 6h8.2a2 2 0 0 1 1.9 1.3l2 5.2v4z"/><path d="M4.5 12h15M6.5 16.5v2M17.5 16.5v2M7.5 14.3h1.5M15 14.3h1.5"/>',
  plane: '<path d="M12 3c.9 0 1.5 1 1.5 2.4v4l7 4.2v2l-7-2v4.2l2 1.6V21L12 20l-3.5 1v-1.6l2-1.6v-4.2l-7 2v-2l7-4.2v-4C10.5 4 11.1 3 12 3z"/>',
  later: '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 12h7"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
  eyeOff: '<path d="M5.5 7.6C3.5 9.3 2.5 12 2.5 12S6 18.5 12 18.5c1.7 0 3.1-.5 4.3-1.2M9.5 5.9A8.7 8.7 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5s-.8 1.6-2.4 3.2M4 4l16 16"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  hand: '<path d="M7 11.5V6.8a1.5 1.5 0 0 1 3 0V11"/>',
};

// Las 4 partes de la nota del día, con su icono
export const PART_IC = { habitos: 'checkCircle', foco: 'book', entreno: 'dumbbell', sueno: 'moon' };

/** Devuelve el SVG del icono (vacío si no existe). */
export function ic(name, cls = '') {
  const p = P[name];
  return p ? `<svg class="ic${cls ? ` ${cls}` : ''}" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>` : '';
}
