# Seguridad · plan de App (26 dic 2026) · propuesta, falta el «sí» del usuario

## 1 · Confirmar el correo al crear la cuenta
**No activar «Confirm email» todavía: dejaría fuera a todo el mundo.** El correo que trae Supabase de serie solo escribe a
los miembros del equipo del proyecto y como mucho 2 veces por hora (documentación de Supabase, «Send emails with custom SMTP»).
Por lo mismo, es probable que **«He olvidado la contraseña» hoy no le llegue a nadie que no sea el usuario**.

Orden seguro:
1. Usuario: conectar el Gmail de soporte a Supabase como cartero (SMTP), con una «contraseña de aplicación» que solo se pega en Supabase.
   No cambia nada para la gente y arregla «He olvidado la contraseña».
2. Probar que llega a un correo que no sea del equipo.
3. App: probar el camino entero (el enlace vuelve a konsta-app.pages.dev; en iPhone se abre en Safari y luego se entra en la app)
   y poner un botón «Volver a mandar el correo». El aviso «Te hemos enviado un correo…» ya existe en `src/ui/auth.js`.
4. Usuario: activar «Confirm email». Quien ya tiene cuenta no debería notar nada: Supabase ya dio su correo por confirmado (comprobarlo).
- Legal: Google pasaría a enviar estos correos; mirar si Privacidad debe decirlo.

## 2 · Copia semanal
Propuesta gratis: el robot hace cada semana una copia **cifrada** y la guarda en un cajón privado de Supabase (Irlanda); se quedan las 4 últimas.
- Se cierra con una llave pública; la que la abre solo la tiene el usuario (nunca en el repositorio ni en el chat).
- Protege de: borrados por error y fallos de la app. **No protege** de perder el proyecto o la cuenta de Supabase, porque vive en el mismo sitio.
- Para eso: una vez al mes, el usuario se descarga la última (ya cifrada) y la guarda.
- Legal: Privacidad dice que las copias duran «unos pocos días más»; con esto serían hasta 4 semanas (más, las descargadas).

## 3 · Security Advisor
Solo se ve desde la cuenta del usuario. Manda una captura (sin llaves) y App prepara los arreglos.
