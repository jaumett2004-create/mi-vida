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

/** Gmail de soporte abierto con el correo ya escrito, para una sola persona. */
export function gmailLink({ email, no }, kind) {
  const fill = (t) => t.replaceAll('[X]', no);
  const q = new URLSearchParams({ authuser: FROM, view: 'cm', fs: '1', to: email, su: fill(MAILS[kind].subject), body: fill(MAILS[kind].body) });
  return `https://mail.google.com/mail/?${q}`;
}
