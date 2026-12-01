// Ropa, pelo y barba del maniquí (la ropa se desbloquea con la media).

export const OUTFITS = [
  { key: 'ninguna', name: 'Sin ropa', min: 0 },
  { key: 'camiseta-gastada', name: 'Camiseta gastada', min: 30 },
  { key: 'camiseta', name: 'Camiseta limpia', min: 40 },
  { key: 'polo', name: 'Polo', min: 50 },
  { key: 'camisa-jersey', name: 'Camisa y jersey', min: 60 },
  { key: 'abrigo', name: 'Abrigo', min: 70 },
  { key: 'traje', name: 'Traje de tres piezas', min: 80 },
];

export const HAIR = [
  { key: 'ninguno', name: 'Sin pelo' },
  { key: 'rapado', name: 'Rapado' },
  { key: 'corto', name: 'Corto' },
  { key: 'medio', name: 'Medio' },
  { key: 'largo', name: 'Largo' },
];

export const BEARD = [
  { key: 'ninguna', name: 'Sin barba' },
  { key: 'sombra', name: 'Sombra' },
  { key: 'corta', name: 'Barba corta' },
  { key: 'larga', name: 'Barba larga' },
];

/** Ropa que de verdad se lleva: la elegida si está desbloqueada; si no, la mejor permitida. */
export function effectiveOutfit(selected, media) {
  const sel = OUTFITS.find((o) => o.key === selected);
  if (sel && media >= sel.min) return sel.key;
  return OUTFITS.filter((o) => media >= o.min && (!sel || o.min <= sel.min)).pop()?.key ?? 'ninguna';
}

export const HAIR_COLOR_NAMES = [
  { key: 'negro', name: 'Negro' },
  { key: 'castano_oscuro', name: 'Castaño oscuro' },
  { key: 'castano', name: 'Castaño' },
  { key: 'rubio', name: 'Rubio' },
  { key: 'pelirrojo', name: 'Pelirrojo' },
  { key: 'canoso', name: 'Canoso' },
];
