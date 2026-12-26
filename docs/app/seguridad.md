# Seguridad · plan de App (26 dic 2026) · **aprobado por el usuario el 26 dic**

Orden, de uno en uno: 1) Brevo: cuenta, conectarlo y probarlo · 2) Privacidad y «Confirm email» · 3) copia semanal · 4) Security Advisor.
Cartero: Brevo. Copias: 4 semanales y las descargadas, máx. 3 meses.

## 1 · Confirmar el correo al crear la cuenta
**No activar «Confirm email» todavía: dejaría fuera a todo el mundo.** El correo que trae Supabase de serie solo escribe a
los miembros del equipo del proyecto y como mucho 2 veces por hora (documentación de Supabase, «Send emails with custom SMTP»).
Por lo mismo, es probable que **«He olvidado la contraseña» hoy no le llegue a nadie que no sea el usuario**.

Orden seguro:
1. Usuario: conectar un cartero (SMTP) a Supabase. **Primero se prueba Brevo** (lo recomienda Legal, `docs/legal/encargo-seguridad.md`): la llave solo se pega en Supabase.
   Pega: Brevo cambia el remitente si es @gmail.com por uno suyo (brevosend.com), y puede acabar en spam. Se prueba con Gmail y con Outlook.
   Si no llega bien: Gmail de soporte (sin contrato de encargado) o un dominio propio (de pago). Lo decide el usuario.
   No cambia nada para la gente y arregla «He olvidado la contraseña».
2. Probar que llega a un correo que no sea del equipo.
3. App: probar el camino entero (el enlace vuelve a konsta-app.pages.dev; en iPhone se abre en Safari y luego se entra en la app)
   y poner un botón «Volver a mandar el correo». El aviso «Te hemos enviado un correo…» ya existe en `src/ui/auth.js`.
4. Usuario: activar «Confirm email». Quien ya tiene cuenta no debería notar nada: Supabase ya dio su correo por confirmado (comprobarlo).
- Legal: antes de activar, añadir a Privacidad (punto 4) la fila del cartero elegido. Textos en `docs/legal/encargo-seguridad.md`.

## 2 · Copia semanal
Propuesta gratis: el robot hace cada semana una copia **cifrada** y la guarda en un cajón privado de Supabase (Irlanda); se quedan las 4 últimas.
- Se cierra con una llave pública; la que la abre solo la tiene el usuario (nunca en el repositorio ni en el chat).
- Protege de: borrados por error y fallos de la app. **No protege** de perder el proyecto o la cuenta de Supabase, porque vive en el mismo sitio.
- Para eso: una vez al mes, el usuario se descarga la última (ya cifrada) y la guarda.
- Legal: vale. Las descargadas, como mucho 3 meses. Hace falta una lista de cuentas borradas (solo el id) por si se restaura una copia. Textos en `docs/legal/encargo-seguridad.md`.

**ENCENDIDO el 26 dic** con el candado del usuario (`BACKUP_KEY` en `supabase/functions/mi-vida/copia.js`; la llave solo la tiene el usuario). Textos de Legal en Privacidad, puntos 5 y 7. Falta que el usuario abra la primera copia:
- Lleva: cuentas (correo y nombre, sin contraseñas), datos de la app y lista de espera. No lleva: avisos del móvil ni registro de fallos.
- La hace el mismo reloj de los avisos; el robot crea solo el cajón privado `copias` (no hay que pegar SQL). Si la nueva falla, no se borra ninguna vieja.
- Llave y apertura: `usadatum.pages.dev/copias` (todo en el ordenador del usuario; la página no puede mandar nada fuera).
- Cuentas borradas: `copias/borradas/<id>`, solo el identificador; se olvidan a los 100 días. Quien pida salir de la lista de espera por correo no queda ahí: apuntarlo a mano si se recupera una copia.
- La fecha de la última copia sale en el contador privado; en rojo si tiene más de 9 días.
- Al encenderla: poner el candado **y a la vez** los textos de Legal en Privacidad (puntos 5 y 7). Después, el usuario abre la primera copia para comprobarla.
- Recuperar: abrir la copia, descargar los datos, quitar las cuentas de `borradas/`, y App prepara el SQL para que lo pegue el usuario. **Este paso aún no se ha ensayado.**

## 3 · Security Advisor
Mirado el 26 dic con capturas del usuario: **0 errores**, 2 avisos y 3 notas. No hay que arreglar nada ahora.
- Notas «RLS Enabled No Policy» en `mi_vida_errors`, `mi_vida_keys` y `mi_vida_waitlist`: es a propósito, solo entra el robot. **No añadir reglas.**
- Aviso `pg_net` en `public`: es la pieza que usa el reloj de los avisos. Riesgo bajo; moverla obliga a quitarla y ponerla, y pararía avisos y copias. Se deja.
- Aviso «Leaked Password Protection»: compara las contraseñas con listas de contraseñas robadas; es del plan de pago de Supabase. Mirarlo si algún día se paga.
- Volver a mirarlo cuando se añada una tabla nueva.

## Cómo va (26 dic)
- ✅ Brevo conectado a Supabase con remitente usadatum.support@gmail.com (verificado). «He olvidado la contraseña» llega a Recibidos de Gmail; la gente ve «Konsta <…@….brevosend.com>».
- ✅ Correos en español puestos por el usuario en Supabase → Authentication → Emails → Templates (copia en `docs/app/correos/`).
- ✅ Probado por el usuario con Gmail: correo en español a Recibidos y el botón abre «Nueva contraseña».
- ✅ Brevo añadido a Privacidad (punto 4).
- ⏳ Outlook/Hotmail sin probar (nadie lo tiene): mirarlo en los Logs de Brevo cuando entre alguien.
- ✅ **«Confirm email» activado** por el usuario el 26 dic (comprobado en los ajustes públicos de Supabase: `mailer_autoconfirm: false`). El usuario ha entrado con su cuenta de siempre sin problema. Falta ver al primero que se registre.
- ✅ Brevo: seguimiento **anónimo** activado por el usuario, y la frase de Legal en Privacidad (punto 4).
- ⚠️ La clave SMTP de Brevo no tiene vencimiento, pero caduca tras 90 días sin enviar nada. Si caduca con «Confirm email» activo, nadie nuevo puede entrar.
- ✅ Quitado de Brevo el remitente con el correo personal (lo ha hecho el usuario). Queda usadatum.support@gmail.com.
- Pendiente: Legal, mirar el DPA nuevo de Supabase (vale desde el 1 ene 2027).
