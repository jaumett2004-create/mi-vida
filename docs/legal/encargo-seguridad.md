# Respuestas de Legal al plan de seguridad de App (26 dic 2026)
Plan de App: `docs/app/seguridad.md`. Nada se publica hasta que el usuario dé el «sí» a ese plan.

## a) Correos de la cuenta (confirmar, cambiar contraseña): ¿quién los envía y qué decir?
**Recomendación de Legal: mejor Brevo que Gmail.**
| | Gmail de soporte | **Brevo** ⭐ |
|---|---|---|
| Precio | Gratis | Gratis (300 correos al día) |
| Dónde | Google (EE. UU., con Marco de Privacidad UE-EE. UU.) | Empresa francesa, servidores en la UE |
| Contrato de encargado (art. 28 RGPD) | ❌ Gmail personal no lo ofrece | ✅ Lo incluye |
| Riesgo | Si Google ve muchos envíos automáticos, puede bloquear **tu** correo de soporte | Pensado para esto |

Con cualquiera de los dos, **sí** hay que decirlo en Privacidad (punto 4, tabla de proveedores). Texto:

- Con Brevo:
  > **Brevo** · Envía los correos de tu cuenta (confirmar tu correo, cambiar la contraseña) en nuestro nombre. Ve tu dirección de correo y ese mensaje. Servidores en la Unión Europea.
- Con Gmail:
  > **Google (Gmail)** · Envía los correos de tu cuenta (confirmar tu correo, cambiar la contraseña) desde usadatum.support@gmail.com. Ve tu dirección de correo y ese mensaje.

Si se elige Gmail, añadir a la fila: «Google es una empresa de EE. UU. adherida al Marco de Privacidad de Datos UE-EE. UU.».

## b) Copia semanal: texto y plazos
Propuesta de App: aceptable. Plazos que pide Legal:
- Copias semanales: **las 4 últimas** (unas 4 semanas). ✅
- Copia mensual que descarga el usuario: **guardar como mucho las 3 últimas** (unos 3 meses), siempre cifrada, y borrar las más viejas.
- ⚠️ Si alguna vez se **restaura** una copia: volver a borrar las cuentas que se borraron después de esa copia. Hay que tener una lista de cuentas borradas (solo el identificador, sin datos) para poder hacerlo. Si no, una cuenta borrada «resucitaría».

**Privacidad, punto 5** · sustituir la frase de las copias por:
> Si la borras, se borra todo al momento de la app. Además, cada semana hacemos una copia de seguridad cifrada, por si algo falla: se guardan las 4 últimas en Supabase (Irlanda) y una al mes fuera de Supabase, también cifrada, durante como mucho 3 meses. Así que tus datos desaparecen de todas las copias como mucho a los 3 meses de borrar tu cuenta. Las copias no se usan para nada más y, si alguna vez hubiera que recuperar una, volveríamos a borrar las cuentas que ya se habían borrado.

**Privacidad, punto 7 (Seguridad)** · añadir:
> Hacemos una copia de seguridad cifrada cada semana.

## c) Invitar gente mientras tanto
Se puede seguir invitando: hoy la cuenta se crea sin confirmar el correo, como hasta ahora. Lo que **no** hay que hacer es
activar «Confirm email» antes de que funcione el envío de correos.

## d) Brevo mide clics y aperturas (26 dic)
- En el plan gratis **no se puede apagar del todo** (Brevo solo lo quita a clientes «Enterprise», bajo petición).
- Sí se puede **anonimizar**: Brevo → **Settings → Automations → Transactional emails → Tracking**. Activa **una a una** las opciones de anonimizar aperturas y clics. Así solo quedan totales, sin saber quién.
- Es un recuento con un píxel dentro del correo, así que la LSSI (art. 22.2) pide cuidado. Con la anonimización y avisándolo, el riesgo es bajo.
- **Privacidad, punto 4, fila Brevo** · añadir al final:
  > Para saber si los correos llegan, Brevo cuenta cuántos se abren y se pulsan, en total y sin saber quién eres.

## e) Supabase cambia sus Términos y su contrato de encargado (DPA) (26 dic)
- Legal solo ha podido ver registros públicos de Supabase, no la página oficial (la red de esta conversación no llega a supabase.com):
  Términos **versión 5** (efectivos desde el 7 dic 2026) y DPA **versión 2.1**. El aviso del panel se ve hasta el 31 dic.
- No hay que firmar nada: seguir usando Supabase **es aceptarlo**.
- Qué comprobar (el usuario, 5 min, en supabase.com/legal):
  1. Que el DPA sigue cubriendo a todos los clientes, también el plan gratis.
  2. Que los datos siguen en la región elegida (Irlanda) y que la lista de subencargados no añade nada raro.
  3. Si se puede, mandar a Legal una captura del resumen de cambios.
- Mientras no salga nada raro: **sin cambios** en Privacidad ni en el registro de actividades.

### e) Resultado (1 ene 2027) · ✅ sin cambios para Konsta
Leídos los textos oficiales en el repositorio público de Supabase (`apps/www/data/legal/terms/v5.mdx` y `customer-resources/data-processing-addendum/v2-1.mdx`, en vigor desde el 7 dic 2026):
- **Plan gratis:** el DPA (contrato de encargado) «forma parte» de los Términos, que valen para todo el que usa el servicio. No distingue planes, así que el gratis también está cubierto. No hay que firmar nada: aceptar los Términos equivale a firmar las cláusulas tipo (punto 12.2).
- **Irlanda:** «si el cliente elige una región, la base de datos principal **y sus copias** se guardan en esa región» (punto 6.1). Los registros técnicos, los datos de soporte y los metadatos pueden tratarse fuera, con las cláusulas tipo de la UE. Privacidad ya lo dice así (fila Supabase). ✅
- **Brechas:** Supabase avisa en 48 h si puede, y nosotros tenemos 72 h para la AEPD. Encaja con `plan-emergencia.md`. ✅
- **Lista de subencargados:** no se puede abrir desde aquí. Riesgo bajo; el DPA permite suscribirse a los cambios (punto 6.3). Opcional: que el usuario se suscriba.
**No hay que cambiar nada** en Privacidad ni en el registro.
