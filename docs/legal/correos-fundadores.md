# Escribir a los Fundadores, uno a uno (27 dic 2026) · Legal

## ¿Se puede? Depende de la casilla de opinión
| La persona… | Correo para preguntar «¿qué tal te va?» | Correo de bienvenida (sin preguntar nada) |
|---|---|---|
| **Marcó** la casilla opcional (columna `feedback` con fecha) | ✅ Sí, como mucho 1 a la semana | ✅ Sí |
| **No** la marcó (`feedback` vacío) | ❌ No: no dio permiso para eso | ✅ Sí, **una vez**: es parte de darle su plaza |

- Quien se apuntó **antes** de que existiera la columna (26 dic), aunque marcara la casilla, no consta: cuenta como **no**.
- No hace falta cambiar Privacidad ni la casilla: ya lo cubren (punto 2, «Lista de espera», y punto 3).

## Desde qué correo
**usadatum.support@gmail.com**, a mano, uno a uno. Ni el correo personal (no se publica) ni Brevo (es para los correos
automáticos de la cuenta y mide aperturas). Si alguna vez se escribe a varios a la vez: **copia oculta (CCO)**.

## Plantilla A · Ha marcado la casilla (gracias + opinión)
> **Asunto:** Gracias por ser Fundador de Konsta
>
> Hola:
> Soy Jaume, la persona que hace Konsta. Te escribo porque eres Fundador Nº [X] y, al apuntarte, marcaste que podía
> pedirte tu opinión. ¡Gracias por estar desde el principio!
> ¿Qué tal te va con la app? ¿Hay algo que te guste, que te moleste o que eches de menos? Me basta con una línea.
> No hace falta que me cuentes nada personal ni lo que apuntas en la app.
>
> Un saludo,
> Jaume · Konsta
>
> ¿No quieres más correos como este? Responde «baja» y no te escribiré más. Seguirás siendo Fundador igual.

## Plantilla B · No ha marcado la casilla (solo bienvenida, una vez)
> **Asunto:** Bienvenido a Konsta, Fundador Nº [X]
>
> Hola:
> Soy Jaume, la persona que hace Konsta. Solo quería darte las gracias por apuntarte: eres Fundador Nº [X] y tienes
> Konsta gratis para siempre (mientras exista), como dicen los Términos.
> Si tienes cualquier problema con la app, responde a este correo.
>
> Un saludo,
> Jaume · Konsta

(Sin preguntas de opinión ni encuestas. Si responde contando su opinión por su cuenta, se puede contestar.)

## Reglas
1. Mirar la columna `feedback` **antes** de escribir a cada persona.
2. «Baja» → ese mismo día, vaciar su `feedback` y no volver a escribirle para pedir opinión.
3. Máximo **1 correo a la semana** por persona (solo plantilla A).
4. Nada de ofertas, precios ni «compártelo con tus amigos» (eso ya sería publicidad: LSSI art. 21).
5. No pedirle datos personales ni de salud. Si los cuenta él, no copiarlos a ningún sitio.
6. Las respuestas se quedan en el Gmail de soporte. Si se copia alguna idea a `docs/`, **sin nombre ni correo**.

## Página privada «Fundadores» (encargo para App, 27 dic) · requisitos de Legal
El usuario quiere una pequeña web, como la antigua de invitar, para escribir a los Fundadores. Legal pide:

**Quién entra**
- Solo el usuario. El robot comprueba en el **servidor** que la sesión es la suya, o pide una llave privada como `/stats`. Que la dirección no la sepa nadie **no basta**.
- Nada de llaves en el repositorio ni en la página.
- Página con `noindex` (que Google no la guarde), sin Web Analytics, y en la dirección de la app, no en la de apúntate.

**Qué enseña (lo mínimo)**
- Nº, correo, Fundador sí/no, si marcó la casilla de opinión (sí, con fecha / no), fecha del último correo, y si ya se mandó la bienvenida.
- Nada de lo que la persona apunta en la app, ni de dónde llegó.

**Qué deja hacer**
- Botón **«Escribir»**: abre el Gmail de **soporte** con la plantilla rellena: A si tiene `feedback`, B si no. Para quien no tiene casilla, la plantilla B **solo una vez**; luego el botón queda apagado.
- Si se escribió a alguien hace menos de 7 días, el botón sale apagado con «espera a [fecha]».
- Botón **«Baja»**: vacía `feedback` y apunta la fecha de la baja. Pide confirmación antes.
- Botón **«Ya le escribí»**: apunta la fecha del último correo. Se hace a mano, porque la página no lee el Gmail.
- Sin botón de «descargar todos los correos» ni de «escribir a todos».

**Datos nuevos** (columnas en `mi_vida_waitlist`): `last_mail_at`, `welcome_sent_at`, `feedback_off_at`. Legal los añade al registro de actividades.
