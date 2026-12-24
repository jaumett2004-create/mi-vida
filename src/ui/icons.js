// Iconos propios de línea (misma familia que la barra de abajo).
// ic('book') → <svg> que toma el color del texto (currentColor).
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
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8"/>',
  trophy: '<path d="M7.5 4h9v5.5a4.5 4.5 0 0 1-9 0zM7.5 5.5h-3c0 3 1 4.7 3.3 5M16.5 5.5h3c0 3-1 4.7-3.3 5M12 14v3.5M8.5 20h7a3.5 2.8 0 0 0-7 0z"/>',
  paw: '<path d="M12 12.2c-2.6 0-5 2.5-5 4.9 0 1.5 1.1 2.4 2.5 2.4 1 0 1.6-.5 2.5-.5s1.5.5 2.5.5c1.4 0 2.5-.9 2.5-2.4 0-2.4-2.4-4.9-5-4.900z"/><circle cx="5.3" cy="11" r="1.5"/><circle cx="9.3" cy="6.7" r="1.6"/><circle cx="14.7" cy="6.7" r="1.6"/><circle cx="18.7" cy="11" r="1.5"/>',
  scissors: '<circle cx="6.5" cy="7" r="2.5"/><circle cx="6.5" cy="17" r="2.5"/><path d="M8.7 8.300L19.5 16M8.7 15.700L19.5 8"/>',
  coffee: '<path d="M5 9.5h11.5V15a4.5 4.5 0 0 1-4.5 4.5H9.5A4.5 4.5 0 0 1 5 15zM16.5 11H18a2.3 2.3 0 0 1 0 4.6h-1.6M8.5 6.5v-2M12.5 6.5v-2"/>',
  piggy: '<path d="M4 12.5c0-3.4 3.3-5.7 7.5-5.7 1 0 2 .1 2.9.4L17.5 5v3.6c1 .7 1.7 1.5 2.1 2.4H21v4h-1.7a7 7 0 0 1-2.3 2.4V20h-3v-1.5a11 11 0 0 1-4.5 0V20h-3v-2.8A5.8 5.8 0 0 1 4 12.5z"/><path d="M9.5 9.8a6 6 0 0 1 3.5-.3M16 12v.2M4.2 11.3C3 11.3 2.5 10.5 2.5 9.5"/>',
  home: '<path d="M4 11l8-7 8 7v7.5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM9.5 20.5V14h5v6.5"/>',
  drop: '<path d="M12 3.5c3.5 4 6 6.8 6 10.3a6 6 0 0 1-12 0c0-3.5 2.5-6.3 6-10.3z"/><path d="M9 14.2a3 3 0 0 0 2.5 2.8"/>',
  run: '<circle cx="14.5" cy="4.8" r="1.8"/><path d="M6 10.5l3.5-2.5 3.7 1-2.7 5 3.5 2.5V21M13.2 9l2 3h3.3M10 14.5L8.5 18H5"/>',
  food: '<path d="M7.5 3.5v17M4.5 3.5v4a3 3 0 0 0 6 0v-4M16.5 20.5v-17c-2 1-3 3.5-3 6.5 0 2 1 3 3 3"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/>',
  cloudSun: '<path d="M8 19.5h8.5a3.5 3.5 0 0 0 .4-7A5 5 0 0 0 7.5 13 3.3 3.3 0 0 0 8 19.5z"/><path d="M4.6 11.5a4 4 0 0 1 6.2-4.7M8 2.8v1.2M3 5.3l.9.8M1.8 10.3H3"/>',
  pencil: '<path d="M4.5 19.5l1-4L16 5a2 2 0 0 1 3 3L8.5 18.5zM14 7l3 3"/>',
  lotus: '<circle cx="12" cy="5.3" r="2"/><path d="M12 9.5c-2 0-3 1.2-3.3 3L5 15.5M12 9.5c2 0 3 1.2 3.3 3l3.7 3M9.5 14.5L4.5 18c2 1.8 5 1.3 7.5 0 2.5 1.3 5.5 1.8 7.5 0l-5-3.5"/>',
  pill: '<rect x="2.8" y="8.5" width="18.4" height="7" rx="3.5" transform="rotate(-45 12 12)"/><path d="M9.5 9.5l5 5"/>',
  tooth: '<path d="M8 3.5c-2.5 0-4 1.9-4 4.5 0 4 2 4.8 2.3 8.5.2 2.5.8 4 1.9 4 2 0 1.3-6 3.8-6s1.8 6 3.8 6c1.1 0 1.7-1.5 1.9-4C18 12.8 20 12 20 8c0-2.6-1.5-4.5-4-4.5-1.7 0-2.5 1-4 1s-2.3-1-4-1z"/>',
  broom: '<path d="M19.5 4.5L12.5 11.5M9.5 10l4.5 4.5c-1 3-3.5 5-7.5 5.5l-3-3c.8-3.7 3-6 6-7zM7 15.5l1.5 1.5"/>',
  phoneOff: '<path d="M7 8.5V18.5a2 2 0 0 0 2 2h6a2 2 0 0 0 2-1.5M8.5 3.6L9 3.5h6a2 2 0 0 1 2 2v8M4 4l16 16"/>',
  smokeOff: '<path d="M3.5 14.5h9M16 14.5h4.5v3.5H19M15 18H3.5v-3.5M17.5 11.5c0-3-3-2-3-5M20.5 11.5c0-3-1.5-3.5-2.5-4M4 4l16 16"/>',
  leaf: '<path d="M5 19c0-9 5-14 15-14 0 9.5-4.5 14.5-11.5 13.5M5 19c1.5-4 4-7 8-9"/>',
  brain: '<path d="M12 5.5A2.8 2.8 0 0 0 6.7 6.5 3 3 0 0 0 4.5 11a3.2 3.2 0 0 0 1.3 5A3 3 0 0 0 12 17.5zM12 5.5a2.8 2.8 0 0 1 5.3 1A3 3 0 0 1 19.5 11a3.2 3.2 0 0 1-1.3 5A3 3 0 0 1 12 17.5M8 10.5c1 0 1.8.5 2 1.5M16 10.5c-1 0-1.8.5-2 1.5"/>',
  scale: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8 10a5.5 5.5 0 0 1 8 0l-2 2h-4zM12 10.5l.8-1.5"/>',
  shield: '<path d="M12 3.5l7 2.5v5.5c0 4.3-2.8 7.3-7 9-4.2-1.7-7-4.7-7-9V6z"/><path d="M9 12l2.2 2.2L15.2 10"/>',
  beach: '<path d="M4 11.5a8.5 8.5 0 0 1 16 0zM12 4.5V3M12 11.5V20M7 20.5h10"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  warn: '<path d="M12 4l9 15.5H3zM12 10v4.5M12 17v.2"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  trend: '<path d="M4 17l5.5-5.5 3 3L20 7M20 12V7h-5"/>',
  breath: '<path d="M3 9h10.5a2.8 2.8 0 1 0-2.7-3.6M3 13h15a2.8 2.8 0 1 1-2.7 3.6M3 17h7.5a2 2 0 1 1-1.9 2.6"/>',
  out: '<circle cx="12" cy="12" r="9"/><path d="M12 16V8M8.5 11.5L12 8l3.5 3.5"/>',
  in: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8.5 12.5L12 16l3.5-3.5"/>',
  cloud: '<path d="M7.5 18.5h9.5a4 4 0 0 0 .5-8 5.8 5.8 0 0 0-11-1.2A4.7 4.7 0 0 0 7.5 18.5z"/>',
  key: '<circle cx="8" cy="15.5" r="4.2"/><path d="M11 12.5l8.5-8.5M16 7.5l2.7 2.7M13.5 10l1.8 1.8"/>',
  down: '<path d="M12 4v11M7.5 11l4.5 4.5 4.5-4.5M4.5 16.5V18a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-1.5"/>',
  up: '<path d="M12 15.5v-11M7.5 8.5L12 4l4.5 4.5M4.5 16.5V18a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-1.5"/>',
  buoy: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.8"/><path d="M5.7 5.7l3.6 3.6M14.7 14.7l3.6 3.6M18.3 5.7l-3.6 3.6M9.3 14.7l-3.6 3.6"/>',
  refresh: '<path d="M19.5 8.5A8 8 0 0 0 4.5 10M4.5 15.5A8 8 0 0 0 19.5 14M19.5 4.5v4h-4M4.5 19.5v-4h4"/>',
  exit: '<path d="M10 4H6.5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2H10M10 12h10M16 8l4 4-4 4"/>',
  trash: '<path d="M4.5 7h15M9 7V4.5h6V7M6.5 7l.9 11.7a2 2 0 0 0 2 1.8h5.2a2 2 0 0 0 2-1.8L17.5 7M10 11v5.5M14 11v5.5"/>',
  send: '<path d="M20.5 3.5L3.5 10.5l6.5 3 3 6.5zM10 13.5l4.5-4.5"/>',
  doc: '<path d="M7 3.5h7l4 4V19a1.5 1.5 0 0 1-1.5 1.5h-9.5A1.5 1.5 0 0 1 5.5 19V5A1.5 1.5 0 0 1 7 3.5zM13.5 3.5V8H18M9 12.5h6M9 16h4"/>',
  phone: '<rect x="6.5" y="3" width="11" height="18" rx="2.8"/><path d="M11 18h2"/>',
  star: '<path d="M12 3.8l2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8z"/>',
  ball: '<circle cx="12" cy="12" r="8.5"/><path d="M5.8 6.2c3 2.6 3 9 0 11.6M18.2 6.2c-3 2.6-3 9 0 11.6"/>',
  bike: '<circle cx="6" cy="16" r="3.7"/><circle cx="18" cy="16" r="3.7"/><path d="M6 16l3.5-7h6L18 16M9.5 9l3 7H6M12.5 16l3-7-1-2.5h2.5M8 6.5h2.5"/>',
  case: '<rect x="3.5" y="7.5" width="17" height="12" rx="2.5"/><path d="M9 7.5V6a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 6v1.5M3.5 12.5h17M12 11.5v2"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5M12 14.5v2"/>',
  swap: '<path d="M7.5 8L3.5 12l4 4M16.5 8l4 4-4 4M3.5 12h17"/>',
  inbox: '<path d="M4 13l2.5-7.5h11L20 13v5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18zM4 13h4.5l1.5 2.5h4l1.5-2.5H20"/>',
  cart: '<path d="M3 4.5h2.5l2.2 10.5h9.8l2-7.5H6.3"/><circle cx="9" cy="19" r="1.4"/><circle cx="16.5" cy="19" r="1.4"/>',
  ticket: '<path d="M4 7.5h16v3a1.7 1.7 0 0 0 0 3.4v2.6H4v-2.6a1.7 1.7 0 0 0 0-3.4zM14 7.5v9"/>',
  shirt: '<path d="M9 4.5L4 7.5l1.8 4 2.2-1V19.5h8v-9l2.2 1 1.8-4-5-3a3 3 0 0 1-6 0z"/>',
  repeat: '<path d="M4.5 11V9.5A2.5 2.5 0 0 1 7 7h12M16 4l3 3-3 3M19.5 13v1.5A2.5 2.5 0 0 1 17 17H5M8 14l-3 3 3 3"/>',
  box: '<path d="M12 3.5l8 4.3v8.4l-8 4.3-8-4.3V7.8zM4.3 8L12 12.2 19.7 8M12 12.2v8"/>',
  bank: '<path d="M12 4l8 4.5H4zM5.5 11.5v5M10 11.5v5M14 11.5v5M18.5 11.5v5M4 19.5h16"/>',
  card: '<rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><path d="M3.5 10h17M7 15h3.5"/>',
  cash: '<rect x="3" y="6.5" width="18" height="11" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 12h.01M18 12h.01"/>',
  coin: '<circle cx="12" cy="12" r="8.5"/><path d="M14.8 9.2a3.8 3.8 0 1 0 0 5.6M8 11.2h4.5M8 13h4"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c-5 5.5-5 11.5 0 17M12 3.5c5 5.5 5 11.5 0 17"/>',
  gift: '<path d="M4.5 11.5v8h15v-8M3.5 8h17v3.5h-17zM12 8v11.5M12 8C7 8 7 3.8 9.5 4 11.3 4.2 12 8 12 8s.7-3.8 2.5-4C17 3.8 17 8 12 8z"/>',
  film: '<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><path d="M10 9l5 3-5 3z"/>',
  music: '<path d="M9 17.5V6l10-2v11.5"/><circle cx="6.5" cy="17.5" r="2.5"/><circle cx="16.5" cy="15.5" r="2.5"/>',
  news: '<path d="M4 5h13v13a1.5 1.5 0 0 0 1.5 1.5H6A2 2 0 0 1 4 17.5zM17 9h3v9a1.5 1.5 0 0 1-3 0M7.5 8.5h6M7.5 12h6M7.5 15.5h4"/>',
  laptop: '<rect x="5" y="5" width="14" height="10" rx="1.8"/><path d="M2.5 19h19"/>',
  ring: '<circle cx="12" cy="15" r="5.5"/><path d="M9.5 4h5l1.5 2.5-4 3-4-3z"/>',
  phoneIn: '<path d="M16.5 13V18.2A2.8 2.8 0 0 1 13.7 21H8.3a2.8 2.8 0 0 1-2.8-2.8V5.8A2.8 2.8 0 0 1 8.3 3h3.2M10 18h2M20 3.5l-6 6M14 5v4.5h4.5"/>',
  bun: '<path d="M3.5 15.5c0-5.5 4-9 8.5-9s8.5 3.5 8.5 9c0 1.7-2.5 2-3.5.5-1-2-2.5-3-5-3s-4 1-5 3c-1 1.5-3.5 1.2-3.5-.5zM9 7.5l1 5M15 7.5l-1 5"/>',
  soda: '<path d="M6 8h12l-1.3 12.5H7.3zM5 8h14M12 8l1.5-5H16"/>',
  candy: '<circle cx="12" cy="12" r="4.2"/><path d="M8.5 9.5L4 7.5l.5 4-1 2.5 4.5-.5M15.5 14.5l4.5 2-.5-4 1-2.5-4.5.5M10.5 14l3-4"/>',
  beer: '<path d="M6 8.5h10V20H6zM16 11h2a1.5 1.5 0 0 1 1.5 1.5v3A1.5 1.5 0 0 1 18 17h-2M6 8.5A2.5 2.5 0 0 1 8 4.5a3.5 3.5 0 0 1 6 0 2.5 2.5 0 0 1 2 4M9.5 12v5M12.5 12v5"/>',
  scooter: '<circle cx="6" cy="17.5" r="2.5"/><circle cx="18.5" cy="17.5" r="2.5"/><path d="M8.5 17.5h5c.5-3 2-4.5 4-4.5L15.5 6H13M3.5 14.5c0-2 1.5-3 3.5-3h4.5l1.5 6"/>',
  smoke: '<rect x="3.5" y="14" width="17" height="4" rx="1"/><path d="M15.5 14v4M17.5 11c0-2-2.5-2-2.5-4 0-1 .5-2 1.5-2.5M20.5 11c0-1.5-.5-2.5-1.5-3.5"/>',
  icecream: '<path d="M7 11l5 10 5-10M6 11h12a6 6 0 0 0-12 0zM9.5 16l4-5"/>',
  dice: '<rect x="4.5" y="4.5" width="15" height="15" rx="3.5"/><path d="M9 9h.01M15 9h.01M12 12h.01M9 15h.01M15 15h.01" stroke-width="2.4"/>',
  camera: '<path d="M4 8h3.5l1.5-2.5h6L16.5 8H20v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  ant: '<circle cx="12" cy="6" r="2.2"/><circle cx="12" cy="11" r="1.9"/><ellipse cx="12" cy="17" rx="2.8" ry="3.8"/><path d="M10.7 4.2L9 2.5M13.3 4.2L15 2.5M10.2 10.5L6 8.5M13.8 10.5L18 8.5M10.2 12H5.5M13.8 12h4.7M9.8 14.5L6 18.5M14.2 14.5l3.8 4"/>',
  swim: '<circle cx="16.5" cy="8" r="2"/><path d="M3.5 14.5l5-5.5 3.5 1.5 3 4M3 17.5c1.5 1.3 3 1.3 4.5 0s3-1.3 4.5 0 3 1.3 4.5 0 3-1.3 4.5 0"/>',
  mount: '<path d="M3 19L9.5 7l4 7 2-3L21 19zM7.7 10.5l1.8 1.5 1.7-1.8"/>',
  glove: '<path d="M7 16.5V9a4.5 4.5 0 0 1 4.5-4.5h2A4.5 4.5 0 0 1 18 9v3c0 2-1 3-1.5 4.5zM7 11.5c-2 0-3-1-3-2.5s1.5-2 3-1M7 16.5h9.5V20H7z"/>',
  golf: '<path d="M9 19V4l8 3.5L9 11M5 19.5h14"/>',
  ski: '<circle cx="15.5" cy="5" r="1.8"/><path d="M3.5 16l15 4.5M8 8.5l5 1-2 4 3.5 1.5-.8 3.5M13 9.5l4 2"/>',
  racket: '<ellipse cx="14" cy="9" rx="5.5" ry="6" transform="rotate(40 14 9)"/><path d="M10 13.5L4.5 19.5M11.5 5.5l7 6.5M10 9l6 5.5"/>',
  medal: '<circle cx="12" cy="15" r="5"/><path d="M9 10.5L6 3.5M15 10.5l3-7M12 13v3.5"/>',
  flask: '<path d="M9.5 3.5h5M10.5 3.5v6L5.5 18a1.7 1.7 0 0 0 1.5 2.5h10a1.7 1.7 0 0 0 1.5-2.5l-5-8.5v-6M8 14.5h8"/>',
  ruler: '<path d="M4 20L4 5l15 15zM8 16v-3l3 3z"/>',
  wine: '<path d="M7.5 4h9c.5 5-1 8.5-4.5 8.5S7 9 7.5 4zM12 12.5V20M8.5 20h7"/>',
  bed: '<path d="M3.5 18.5V6M3.5 15.5h17v3M20.5 15.5V13a3 3 0 0 0-3-3H11v5.5"/><circle cx="7.3" cy="11.8" r="1.7"/>',
  thermo: '<path d="M10 14V5.5a2 2 0 0 1 4 0V14a4 4 0 1 1-4 0zM12 9v8"/>',
  wind: '<path d="M3.5 9h10a2.5 2.5 0 1 0-2.5-2.5M3.5 13h14.5a2.5 2.5 0 1 1-2.5 2.5M3.5 17h7a2 2 0 1 1-2 2"/>',
  rain: '<path d="M7.5 14h9a3.7 3.7 0 0 0 .5-7.3A5.5 5.5 0 0 0 6.7 7.7 3.2 3.2 0 0 0 7.5 14zM8.5 17l-1 3M12.5 17l-1 3M16.5 17l-1 3"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.01"/>',
  help: '<circle cx="12" cy="12" r="8.5"/><path d="M9.7 9.5a2.4 2.4 0 1 1 3.5 2.2c-.8.4-1.2.9-1.2 1.8M12 16.5h.01"/>',
  pin: '<path d="M9 4h6l-.8 6 2.8 3H7l2.8-3zM12 13v7"/>',
  watch: '<circle cx="12" cy="12" r="5.5"/><path d="M12 9.5V12l1.7 1M9 7l.6-3.5h4.8L15 7M9 17l.6 3.5h4.8L15 17"/>',
  hour: '<path d="M7 3.5h10M7 20.5h10M8 3.5c0 5 8 6 8 8.5s-8 3.5-8 8.5M16 3.5c0 5-8 6-8 8.5s8 3.5 8 8.5"/>',
  cross: '<circle cx="12" cy="12" r="8.5"/><path d="M9 9l6 6M15 9l-6 6"/>',
  stetho: '<path d="M6 4H4.5v5a4.5 4.5 0 0 0 9 0V4H12M9 13.5V16a4.5 4.5 0 0 0 9 0v-2.5"/><circle cx="18" cy="11.5" r="2"/>',
  law: '<path d="M12 4v16M8 20h8M5 7h14M5 7l-2.5 6a2.8 2.8 0 0 0 5 0zM19 7l-2.5 6a2.8 2.8 0 0 0 5 0z"/>',
  group: '<circle cx="9" cy="8.5" r="3"/><path d="M3.5 19c.3-3.5 2.5-5.5 5.5-5.5s5.2 2 5.5 5.5"/><circle cx="16.5" cy="9.5" r="2.3"/><path d="M16.5 14c2.3 0 3.800 1.5 4 4"/>',
  gear: '<path d="M10.27 5.74L10.49 3.23L13.51 3.23L13.73 5.74L15.20 6.34L17.14 4.73L19.27 6.86L17.66 8.80L18.26 10.27L20.77 10.49L20.77 13.51L18.26 13.73L17.66 15.20L19.27 17.14L17.14 19.27L15.20 17.66L13.73 18.26L13.51 20.77L10.49 20.77L10.27 18.26L8.80 17.66L6.86 19.27L4.73 17.14L6.34 15.20L5.74 13.73L3.23 13.51L3.23 10.49L5.74 10.27L6.34 8.80L4.73 6.86L6.86 4.73L8.80 6.34z"/><circle cx="12" cy="12" r="2.700"/>',
  ice: '<path d="M12 3.5v17M4.600 7.700l14.800 8.600M19.400 7.700L4.600 16.3M9.800 4.800L12 7l2.2-2.2M9.800 19.2L12 17l2.2 2.2"/>',
  wheel: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2"/><path d="M12 3.5V10M12 14v6.5M3.5 12H10M14 12h6.5"/>',
  down2: '<path d="M4 7l5.5 5.5 3-3L20 17M20 12v5h-5"/>',
  mood1: '<circle cx="12" cy="12" r="9"/><path d="M8.8 9.6v.6M15.2 9.6v.6"/><path d="M8 16.8c1.2-2 2.5-2.8 4-2.8s2.8.8 4 2.8"/>',
  mood2: '<circle cx="12" cy="12" r="9"/><path d="M8.8 9.6v.6M15.2 9.6v.6"/><path d="M8.5 16c1-1 2.2-1.5 3.5-1.5s2.5.5 3.5 1.5"/>',
  mood3: '<circle cx="12" cy="12" r="9"/><path d="M8.8 9.6v.6M15.2 9.6v.6"/><path d="M8.5 15h7"/>',
  mood4: '<circle cx="12" cy="12" r="9"/><path d="M8.8 9.6v.6M15.2 9.6v.6"/><path d="M8.5 14c1 1.2 2.2 1.8 3.5 1.8s2.5-.6 3.5-1.8"/>',
  mood5: '<circle cx="12" cy="12" r="9"/><path d="M8.8 9.6v.6M15.2 9.6v.6"/><path d="M7.5 13.5h9c-.4 2.7-2.2 4.2-4.5 4.2s-4.1-1.5-4.5-4.2z"/>',
  hand: '<path d="M7 11.5V6.8a1.5 1.5 0 0 1 3 0V11"/>',
};

// Las 4 partes de la nota del día, con su icono
export const PART_IC = { habitos: 'checkCircle', foco: 'book', entreno: 'dumbbell', sueno: 'moon' };

/** Devuelve el SVG del icono (vacío si no existe). */
export function ic(name, cls = '') {
  const p = P[name];
  return p ? `<svg class="ic${cls ? ` ${cls}` : ''}" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>` : '';
}

/** Cara del ánimo (de 1 a 5). */
export const moodIc = (v) => ic(`mood${v}`);
export const WHEN_IC = { manana: 'sun', tarde: 'cloudSun', noche: 'moon' };

/** Dibujo de un deporte según su nombre. */
export const sportIcName = (name) => {
  const n = String(name || '').toLowerCase();
  const R = [
    [/nata|nadar|surf|aqua|agua|remo|kayak|piragua/, 'swim'], [/sender|escal|monta|trek/, 'mount'], [/corr|carrera|camin|andar|trail|cinta|el[íi]ptica/, 'run'],
    [/yoga|pilates|estir|medit/, 'lotus'], [/p[áa]del|tenis|squash|front[óo]n|b[áa]dminton|ping/, 'racket'], [/golf/, 'golf'],
    [/f[úu]tbol|balonc|balonm|b[áa]squet|v[óo]le|rugby|hockey/, 'ball'], [/bici|cicl|spinning|patin/, 'bike'], [/box|marcial|judo|k[áa]rate|kick|mma/, 'glove'],
    [/baile|zumba|danza/, 'music'], [/esqu[íi]|snow/, 'ski'], [/crossfit|hiit|circuito/, 'flame'], [/gimnas|\bgym|fuerza|pesas/, 'dumbbell'],
  ];
  return R.find(([r]) => r.test(n))?.[1] || 'medal';
};

// Emojis fijos de la app (no los que elige la persona) → su dibujo. Lo que no esté en la lista sale tal cual.
const EMO = {
  '📖': 'book', '📚': 'book', '❓': 'help', '⏱️': 'clock', '⏰': 'bell', '⏳': 'hour', '🔁': 'repeat', '⭐': 'star', '✅': 'checkCircle', '🏫': 'school', '🏛️': 'temple', '🎓': 'cap',
  '🗣️': 'speak', '🚗': 'car', '✈️': 'plane', '😴': 'moon', '🎯': 'target', '⚡': 'bolt', '🏆': 'trophy', '☕': 'coffee', '📱': 'phone', '🍷': 'wine', '🍝': 'food', '🏃': 'run', '😣': 'mood1',
  '💤': 'moon', '🔊': 'sound', '🛏️': 'bed', '☀️': 'sun', '🌡️': 'thermo', '🧠': 'brain', 'ℹ️': 'info', '🌬️': 'wind', '👁️': 'eye', '🌧️': 'rain', '☁️': 'cloud', '🧭': 'compass', '🔮': 'trend',
};
Object.assign(EMO, {
  '📋': 'list', '📝': 'journal', '🏋️': 'dumbbell', '💶': 'euro', '💧': 'drop', '🏖️': 'beach', '🤒': 'thermo', '🛋️': 'moon', '🌅': 'sun', '🌇': 'cloudSun', '🌙': 'moon', '🌤️': 'cloudSun', '🕓': 'clock',
  '📈': 'trend', '📉': 'down2', '❤️': 'stetho', '💞': 'heart', '👨‍👩‍👧': 'group', '🎮': 'game', '🌱': 'leaf', '💼': 'case',
});
export const emoIc = (e) => ic(EMO[e]) || e;

/** Dibujos que se pueden elegir para un hábito (se guardan en «draw»; el emoji de antes sigue en «icon»). */
export const HABIT_DRAWS = ['dumbbell', 'run', 'lotus', 'brain', 'book', 'cap', 'pencil', 'clock', 'moon', 'sun', 'drop', 'food', 'coffee', 'pill', 'tooth', 'broom', 'chat', 'heart', 'euro', 'piggy', 'phoneOff', 'smokeOff', 'leaf', 'home', 'target', 'star'];

// Dibujo que pega con el nombre de un hábito (solo si la persona no eligió un emoji: el suyo se respeta)
const HABIT_IC = [
  [/\bagua\b|hidrat/, 'drop'],
  [/dient|cepill|hilo dental/, 'tooth'],
  [/\bfum|tabaco|cigar|vape/, 'smokeOff'],
  [/m[oó]vil|pantalla|instagram|tiktok|redes/, 'phoneOff'],
  [/pastilla|vitamina|medica|creatina/, 'pill'],
  [/medit|respir|yoga|estir/, 'lotus'],
  [/\bcorrer\b|running|pasos|andar|camin|pase(o|ar)/, 'run'],
  [/entren|gimnas|gym|pesas|flexion|deporte|fuerza|ejercicio/, 'dumbbell'],
  [/dormir|acost|\bcama\b|siesta/, 'moon'],
  [/madrug|despert|levant/, 'sun'],
  [/fruta|verdura|\bcomer\b|cocin|cenar|desayun|prote[ií]n|az[uú]car/, 'food'],
  [/caf[eé]/, 'coffee'],
  [/diario|escrib|gratitud/, 'pencil'],
  [/\b(leer|leo|lect)|libro|p[aá]gina/, 'book'],
  [/estudi|examen|temario|apuntes|repas|oposi|clase|deberes/, 'cap'],
  [/idioma|ingl[eé]s|franc[eé]s|alem[aá]n|amig|famili|pareja|llamar|hablar/, 'chat'],
  [/limpi|orden|recog|fregar/, 'broom'],
  [/ahorr|hucha/, 'piggy'],
  [/gasto|dinero|presupuesto|factura/, 'euro'],
  [/planta|jard[ií]n|naturaleza/, 'leaf'],
];
const KIND_IC = { fisico: 'dumbbell', mente: 'brain', intelecto: 'book', disciplina: 'clock', social: 'chat', finanzas: 'euro' };
export function habitIcName(ch) {
  const t = String(ch?.title || '').toLowerCase();
  return HABIT_IC.find(([re]) => re.test(t))?.[1] || KIND_IC[ch?.stat] || 'checkCircle';
}
