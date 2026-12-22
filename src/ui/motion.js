// Movimiento: lo que comparten todas las pantallas.

/** ¿La persona ha pedido «Reducir movimiento» en su aparato? */
export const RM = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
export const buzz = (n) => {
  try {
    navigator.vibrate && navigator.vibrate(n);
  } catch {
    /* iPhone no vibra desde la web */
  }
};
