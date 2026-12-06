// Deducir cosas del nombre de un hábito (sin dependencias, para poder usarlo al cargar los datos).

/** Duración que se deduce del nombre de un hábito: "Entrenar 45 min", "2 h de estudio"… */
export function durationFromTitle(title) {
  const t = String(title).toLowerCase();
  let m = /(\d+(?:[.,]\d+)?)\s*(?:h|horas?)\b/.exec(t);
  if (m) return Math.round(parseFloat(m[1].replace(',', '.')) * 60);
  m = /(\d+)\s*(?:min|minutos?)\b/.exec(t);
  if (m) return +m[1];
  return null;
}

/** Enlace que se propone para un hábito según su nombre: estudio o entreno, con sus minutos. */
export function guessLink(title) {
  const t = String(title || '').toLowerCase();
  const kind = /estudi|temario|apuntes|oposi/.test(t) ? 'estudio' : /entren|gimnas|gym|correr|deporte|nadar|bici|pesas|crossfit/.test(t) ? 'entreno' : null;
  return kind ? { kind, minutes: durationFromTitle(t) || (kind === 'estudio' ? 60 : 45) } : null;
}
