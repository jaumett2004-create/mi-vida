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

/** Momento del día que sugiere el nombre: «Levantarme…» → mañana, «Planificar el día siguiente» → noche. */
export function guessWhen(title) {
  const t = String(title).toLowerCase();
  if (/levant|despert|desayun|ma[ñn]ana|cama hecha|hacer la cama|ducha fr[ií]a|sin redes hasta|antes de las 1[0-2]/.test(t)) return 'manana';
  if (/dormir|acostar|noche|cena|d[ií]a siguiente|diario|gratitud|sin pantallas|desconectar|repaso del d[ií]a/.test(t)) return 'noche';
  if (/pasos|entren|gimnas|correr|estudi|atpl|comida|almuerzo|siesta/.test(t)) return 'tarde';
  return '';
}
