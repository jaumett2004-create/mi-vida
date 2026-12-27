// Plantillas de Legal para escribir a los Fundadores (docs/legal/correos-fundadores.md). Si cambian allí, se cambian aquí
// (tests/fundadores.test.mjs avisa si no son iguales).
export const FROM = 'usadatum.support@gmail.com';

export const MAILS = {
  A: {
    subject: 'Gracias por ser Fundador de Konsta',
    body: `Hola:
Soy Jaume, la persona que hace Konsta. Te escribo porque eres Fundador Nº [X] y, al apuntarte, marcaste que podía pedirte tu opinión. ¡Gracias por estar desde el principio!
¿Qué tal te va con la app? ¿Hay algo que te guste, que te moleste o que eches de menos? Me basta con una línea.
No hace falta que me cuentes nada personal ni lo que apuntas en la app.

Un saludo,
Jaume · Konsta

¿No quieres más correos como este? Responde «baja» y no te escribiré más. Seguirás siendo Fundador igual.`,
  },
  B: {
    subject: 'Bienvenido a Konsta, Fundador Nº [X]',
    body: `Hola:
Soy Jaume, la persona que hace Konsta. Solo quería darte las gracias por apuntarte: eres Fundador Nº [X] y tienes Konsta gratis para siempre (mientras exista), como dicen los Términos.
Si tienes cualquier problema con la app, responde a este correo.

Un saludo,
Jaume · Konsta`,
  },
};

/** iPhone, iPad (que se presenta como un Mac con pantalla táctil), Android u ordenador. */
export function deviceOf({ userAgent = '', platform = '', maxTouchPoints = 0 } = {}) {
  if (/iPhone|iPad|iPod/.test(userAgent) || (platform === 'MacIntel' && maxTouchPoints > 1)) return 'ios';
  return /Android/.test(userAgent) ? 'android' : 'pc';
}

const fillWith = (no) => (t) => t.replaceAll('[X]', no);
// encodeURIComponent y no URLSearchParams: las apps de correo enseñarían un «+» en cada espacio
const parts = ({ no }, kind) => `subject=${encodeURIComponent(fillWith(no)(MAILS[kind].subject))}&body=${encodeURIComponent(fillWith(no)(MAILS[kind].body))}`;

/** Correo ya escrito en la app de correo que tenga puesta el móvil. */
export const mailtoLink = (p, kind) => `mailto:${encodeURIComponent(p.email)}?${parts(p, kind)}`;

/** Gmail abierto con el correo ya escrito, para una sola persona. La web de Gmail en el móvil no sabe hacerlo: ahí va la app. */
export function gmailLink({ email, no }, kind, device = 'pc') {
  if (device === 'ios') return `googlegmail:///co?to=${encodeURIComponent(email)}&${parts({ no }, kind)}`;
  if (device === 'android') return mailtoLink({ email, no }, kind);
  const fill = fillWith(no);
  const q = new URLSearchParams({ authuser: FROM, view: 'cm', fs: '1', to: email, su: fill(MAILS[kind].subject), body: fill(MAILS[kind].body) });
  return `https://mail.google.com/mail/?${q}`;
}
