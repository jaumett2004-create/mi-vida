// Registro diario rápido: sueño, ánimo, peso, gastos y agua.

export const MOODS = [
  { v: 1, icon: '😞', name: 'Mal' },
  { v: 2, icon: '😕', name: 'Regular' },
  { v: 3, icon: '😐', name: 'Normal' },
  { v: 4, icon: '🙂', name: 'Bien' },
  { v: 5, icon: '😄', name: 'Genial' },
];

export const WATER_GOAL = 8; // vasos


/** ¿Está completo el registro (los 4 datos principales)? */
export const logComplete = (e) =>
  !!e && e.sleep > 0 && !!e.mood && e.spend !== null && e.spend !== undefined && e.spend !== '' && (+e.water || 0) > 0;
