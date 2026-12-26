// Lo que acepta quien se apunta en la web (docs/legal/entrada-directa.md, punto 1). Se guarda como prueba el texto
// EXACTO que vio esa persona. Si cambia la casilla de public/apuntate.html, aquí se cambia a la vez y se sube la versión
// (tests/legal.test.mjs avisa si no son iguales).
export const CONSENTS = {
  // mientras quedan plazas de Fundador
  A: { v: 'v3-A', text: 'Tengo 14 años o más y acepto que Konsta guarde mi correo para darme mi plaza de Fundador (si queda) y reconocerme al crear mi cuenta con este mismo correo. Si ya no quedan, me apunta a la lista de espera.' },
  // cuando ya no quedan
  B: { v: 'v3-B', text: 'Tengo 14 años o más y acepto que Konsta guarde mi correo solo para avisarme cuando pueda entrar. Nada de publicidad.' },
  // la página de antes del 24 dic 2026, que no decía qué texto enseñaba (alguien puede tenerla aún abierta)
  old: { v: 'v2', text: 'Tengo 14 años o más y acepto que Konsta guarde mi correo solo para avisarme cuando tenga plaza' },
};

/** La prueba que se guarda: texto, versión y fecha. seen: 'A' o 'B', lo que manda la web. */
export function consentProof(seen, at = new Date()) {
  const c = seen === undefined ? CONSENTS.old : seen === 'B' ? CONSENTS.B : CONSENTS.A;
  return `${c.text} (${c.v}, ${at.toISOString()})`;
}

/** Segunda casilla (opcional y sin marcar): permiso para pedirle su opinión (docs/legal/casilla-opinion.md, A). */
export const FEEDBACK = { v: 'op1', text: 'Opcional: quiero que Konsta me escriba a este correo, como mucho una vez a la semana, para pedirme mi opinión. Puedo decir que no cuando quiera.' };

/** Lo que se guarda en su propia columna («feedback») solo si la marcó de verdad (true). Páginas antiguas, sin el campo: nada. */
export function feedbackProof(yes, at = new Date()) {
  return yes === true ? `${FEEDBACK.text} (${FEEDBACK.v}, ${at.toISOString()})` : null;
}
