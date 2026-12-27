// Página privada «Fundadores»: a quién se puede escribir y cuándo (docs/legal/correos-fundadores.md).
// Las normas viven aquí, en el robot: aunque alguien toque la página, no se las puede saltar.
const WEEK = 7 * 86400000;

/** ¿Es el dueño? Su cuenta es la del Nº 1 de la lista. Así no hace falta escribir su correo ni una llave en el código. */
export const isOwner = (user, first) => !!(user?.id && user.email_confirmed_at && first && first.no === 1 && first.founder === true && first.user_id === user.id);

/** ¿Están ya las tres columnas nuevas en la nube? */
export const ready = (row) => !!row && ['last_mail_at', 'welcome_sent_at', 'feedback_off_at'].every((k) => k in row);

/** Lo mínimo de cada persona, y qué se le puede mandar hoy. A: pedir opinión · B: bienvenida (una vez). */
export function person(r, now = new Date()) {
  const until = r.last_mail_at ? Date.parse(r.last_mail_at) + WEEK : 0;
  const free = r.founder === true && !r.feedback_off_at && +now >= until;
  return {
    no: r.no,
    email: r.email,
    founder: r.founder === true,
    feedback: !!r.feedback,
    feedback_at: String(r.feedback ?? '').match(/\d{4}-\d\d-\d\dT[\d:.]+Z/)?.[0] ?? null,
    last_mail_at: r.last_mail_at ?? null,
    welcome_sent_at: r.welcome_sent_at ?? null,
    off_at: r.feedback_off_at ?? null,
    wait_until: +now < until ? new Date(until).toISOString() : null,
    can: { A: free && !!r.feedback, B: free && !r.welcome_sent_at },
  };
}

/** Qué hay que guardar al tocar un botón, o por qué no se puede. */
export function change(r, { action, kind }, now = new Date()) {
  const at = now.toISOString();
  if (action === 'off') return r.feedback_off_at ? { error: 'Ya estaba dada de baja.' } : { set: { feedback: null, feedback_off_at: at } };
  if (action !== 'wrote' || !['A', 'B'].includes(kind)) return { error: 'No entiendo qué hay que apuntar.' };
  if (!person(r, now).can[kind]) return { error: 'A esta persona no se le puede escribir eso ahora.' };
  return { set: { last_mail_at: at, ...(kind === 'B' ? { welcome_sent_at: at } : {}) } };
}
