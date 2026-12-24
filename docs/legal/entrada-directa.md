# Entrada directa de Fundadores · textos de Legal (24 dic 2026) · ✅ aprobado por el usuario

Decisión del usuario (desde General): **Nº 2–50 entran ya en la app** con el mismo correo, gratis para siempre.
**Nº 51+**: lista de espera hasta que empiece el cobro (previsto marzo, sin prometer fecha); entonces entran con 7 días de prueba.
Se acaban las invitaciones y la regla de 30 días para entrar.

## 1. Casilla de la web «apúntate» (`public/apuntate.html`, la pone Web)

La persona no sabe su número antes de apuntarse. Web elige el texto según queden plazas,
pero el de Fundador tiene que valer aunque justo se acaben (por eso «si queda plaza»).

**A · Mientras queden plazas de Fundador**
> Tengo 14 años o más y acepto que Konsta guarde mi correo para darme mi plaza de Fundador (si queda) y
> reconocerme al crear mi cuenta con este mismo correo. Si ya no quedan, me apunta a la lista de espera. [Privacidad]

**B · Cuando ya no queden (Nº 51 en adelante)**
> Tengo 14 años o más y acepto que Konsta guarde mi correo solo para avisarme cuando pueda entrar. Nada de publicidad. [Privacidad]

**Mensaje tras apuntarse**
- Nº 2–50: «¡Eres Fundador Nº X! Crea tu cuenta en la app **con este mismo correo** y tendrás Konsta gratis para siempre.» + botón «Abrir Konsta».
- Nº 51+: «Estás en la lista, Nº X. Te escribiremos cuando abramos. No hace falta que hagas nada más.»

## 2. Términos, punto 5 (`public/terminos.html`, lo pone App)

Sustituir el punto 5 por:

> **5. Precio y Fundadores**
> - ⭐ **Fundadores.** Las 50 primeras personas que se apuntan en la web son Fundadores:
>   - Son los números 1 al 50, por orden de apuntarse.
>   - Entran directamente: crean su cuenta en la app **con el mismo correo** con el que se apuntaron.
>   - Si no la han creado el día que Konsta empiece a cobrar, la plaza pasa a la siguiente persona de la lista. Lo avisaremos por correo al menos 15 días antes.
>   - Tienen **todo Konsta gratis**, también lo que salga en el futuro, **mientras Konsta exista**. Es la misma promesa que se hizo cuando se llamaba Datum y Moke.
>   - Borrar la cuenta es renunciar a ser Fundador. No se puede recuperar.
>   - Es personal: no se vende, no se regala, no se pasa a otra persona. Varios correos de la misma persona cuentan como una sola plaza.
>   - Tienen una insignia exclusiva y pueden escribirnos sus ideas, que leeremos.
> - **Desde el número 51**, quedas en la lista de espera. Te avisaremos por correo cuando abramos. Entonces Konsta será de pago, con
>   **7 días de prueba gratis**, según las condiciones de venta que publicaremos antes. Nunca te cobraremos sin que tú lo aceptes.
> - Lo que tengas apuntado sigue siendo tuyo aunque no pagues.

Y en la fecha: «Última actualización: [día]».

## 3. Privacidad (`public/privacidad.html`, lo pone App)
Fila «Lista de espera», el «para qué» → «Para darte tu plaza de Fundador y reconocerte al crear tu cuenta (Nº 1–50),
o para avisarte cuando puedas entrar (Nº 51 en adelante). Nada de publicidad.»

## 4. Otros
- `docs/legal/fundadores.md`: los correos de invitación y la norma 2 (30 días) **dejan de usarse**.
- Robot (`founders.js`): App quita el paso de la norma 2.
- ✅ **Decidido (usuario, 24 dic): opción A.** Quien tenga Nº 2–50 y no haya creado la cuenta el día que empiece el cobro pierde la plaza, que pasa al siguiente. Correo de aviso **15 días antes**.
  Robot: el paso de la norma 2 se cambia por esta regla, que se aplica una sola vez, al abrir el cobro (no antes).

## 5. Textos finales de precio (24 dic 2026) · revisados por Legal

**apuntate.html · «¿Cuánto cuesta?»** (versión A de General, ajustada):
> Si eres de las 50 primeras personas, nada, nunca: eres Fundador. Desde el Nº 51, entras cuando abramos Konsta a todos,
> con 7 días gratis y sin tarjeta. Después será de pago: verás el precio antes y solo pagarás si tú quieres.

Por qué no la B: no se dice el precio hasta estar dado de alta y con la pasarela lista (el precio podría cambiar y
anunciarlo es ya una oferta). Por qué el ajuste: «te diremos el precio» no deja claro que no se cobra solo.

**apuntate.html · «¿Cuándo entro?»** → añadir al final de la frase de los 50 primeros:
> …con este mismo correo. Crea tu cuenta antes de que abramos a todos: si no, la plaza pasa al siguiente (te avisaremos antes).

**apuntate.html · «Línea directa: lo que pidas, se tiene en cuenta.»** → «Línea directa: lo que propongas, lo leemos.»
(promete menos; igual que los Términos).

**apuntate.html · meta description** «Plazas por tandas» / og:description «Plazas de Fundador por tandas» →
«50 plazas de Fundador, gratis para siempre.» (ya no hay tandas).

**terminos.html · tarjeta resumen de arriba** «🆓 Gratis mientras tanto · Nunca te cobraremos sin que tú lo aceptes.» →
«🆓 Fundadores, gratis para siempre · Desde el Nº 51, 7 días de prueba y luego de pago. Nunca te cobraremos sin que tú lo aceptes.»

Revisado y bien: Términos punto 5, casilla A/B, mensajes tras apuntarse, «¿Qué hacéis con mi correo?», Privacidad (lista de espera
y Bienestar), app «Konsta gratis para ti mientras exista».

## 6. Con el precio nuevo (24 dic: pago único, sin prueba) · sustituye a los textos con «7 días»

**terminos.html, punto 5, frase del Nº 51** →
> **Desde el número 51**, quedas en la lista de espera. Te avisaremos por correo cuando abramos. Entonces Konsta será de pago,
> con **un solo pago, sin cuotas**, según las condiciones de venta que publicaremos antes. Nunca te cobraremos sin que tú lo aceptes,
> y tendrás **14 días** para pedir que te devolvamos todo.

**terminos.html, tarjeta resumen** →
> 🆓 Fundadores, gratis para siempre · Desde el Nº 51, un solo pago y 14 días para devolverlo. Nunca te cobraremos sin que tú lo aceptes.

**apuntate.html, «¿Cuánto cuesta?»** →
> Si eres de las 50 primeras personas, nada, nunca: eres Fundador. Desde el Nº 51, entras cuando abramos Konsta a todos,
> con un solo pago, sin cuotas. Verás el precio antes, solo pagarás si tú quieres y, si no te convence, te devolvemos todo en 14 días.

(Sin cifra todavía: se pone el precio cuando haya alta y pasarela. Si Marketing quiere adelantarlo, usar solo la forma de
«Cómo enseñar el precio» de `condiciones-venta.md`, sin tachar.)
