# Plan de emergencia · filtración de datos (brecha de seguridad)

> Versión 1 · 26 dic 2026 · Legal. Lista de control, no asesoría legal.
> Léelo una vez ahora, con calma. Si un día pasa algo, abre este archivo y sigue los pasos en orden.

## ¿Qué cuenta como «brecha»?
Cualquier cosa por la que los datos de la gente los vea, cambie o pierda **quien no debe**. Ejemplos:
- Alguien entra en una de tus cuentas (Gmail, GitHub, Supabase, Cloudflare).
- Se publica por error una llave secreta (la `service_role` / `sb_secret_…`) en el código, en un vídeo o en una captura.
- Una persona ve en la app datos de otra.
- Se borran o se pierden datos y no se pueden recuperar.
- Supabase o Cloudflare avisan de un incidente que afecta a tu proyecto.
- Te roban el móvil **sin** código de bloqueo.

```
 ⏱ 0–1 h          1–24 h              antes de 72 h           después
 ─────────        ────────            ──────────────          ─────────
 1 CORTAR    →    2 APUNTAR      →    3 AVISAR AEPD      →    4 AVISAR A LA GENTE
 (cerrar la       (qué, cuándo,       (si hay riesgo)          (si el riesgo es alto)
  puerta)          a quién)
```

## 1 · Cortar (la primera hora)
- [ ] Cambia la contraseña de la cuenta afectada y **cierra todas las sesiones** (Google → Seguridad → Tus dispositivos; GitHub → Settings → Sessions).
- [ ] Abre la conversación de **App** y escribe: «**EMERGENCIA DE SEGURIDAD**: [lo que ha pasado]». App cambia las llaves de Supabase si hace falta y cierra el agujero.
- [ ] **No borres nada** para «taparlo»: hace falta para entender qué pasó.
- [ ] **No** pagues a nadie que te pida dinero por los datos.

## 2 · Apuntar (el mismo día)
Copia esta ficha en `docs/legal/incidentes.md` (sin datos personales de nadie):

| | |
|---|---|
| Fecha y hora en que te enteraste | |
| Qué pasó | |
| Qué datos (correos, diario, bienestar…) | |
| Cuántas personas, más o menos | |
| Qué se hizo para cortarlo | |
| ¿Se avisó a la AEPD? ¿Cuándo? | |
| ¿Se avisó a la gente? ¿Cuándo? | |

⚖️ **Apuntarlo es obligatorio siempre** (RGPD art. 33.5), aunque luego no haga falta avisar a nadie.

## 3 · Avisar a la Agencia (AEPD) · plazo: 72 horas desde que te enteras
**¿Hace falta?** Sí, salvo que sea improbable que afecte a nadie (por ejemplo, se publicó una llave y la cambiaste en
5 minutos sin que nadie entrara). Si dudas, **avisa**.
- Para decidir: herramienta gratis de la AEPD **«Comunica-Brecha RGPD»** (en aepd.es).
- Para avisar: **sede electrónica de la AEPD** → «Notificación de brechas de datos personales».
  Hace falta **Cl@ve** o certificado digital. ✅ El usuario ya tiene **certificado digital** (26 dic): comprobar que no ha caducado.
- Si a las 72 h no lo sabes todo, avisa igual con lo que sepas y completa después.

Qué contar: lo mismo de la ficha del paso 2, más el contacto (usadatum.support@gmail.com).

## 4 · Avisar a la gente · si el riesgo es alto
Es alto si se han visto **datos de bienestar (salud), el diario, el dinero o las contraseñas**. Entonces hay que avisar
**sin esperar** (RGPD art. 34), por correo, en lenguaje claro. Plantilla:

> **Asunto:** Aviso importante sobre tu cuenta de Konsta
>
> Hola:
> El [fecha] descubrimos que [qué pasó, en una frase]. Han podido verse [qué datos].
> Ya hemos [qué se hizo para cortarlo].
> Te recomendamos [cambiar tu contraseña / estar atento a correos raros / …].
> Sentimos mucho lo ocurrido. Si tienes cualquier duda, responde a este correo.
> También puedes reclamar ante la Agencia Española de Protección de Datos (aepd.es).
> Jaume Tomás Teruel · Konsta · usadatum.support@gmail.com

Envíalo en **copia oculta (CCO)**.

## ❌ Lo que nunca hay que hacer
- Ocultarlo o esperar a ver si nadie se da cuenta. Es lo que más castiga la ley.
- Publicarlo en redes **antes** de avisar a la AEPD y a la gente afectada.
- Prometer cosas que no sabes («no se ha visto nada») si no lo has comprobado.

## Contactos útiles
| | |
|---|---|
| AEPD | aepd.es · sede electrónica (con Cl@ve) |
| INCIBE (ayuda gratis en ciberseguridad) | teléfono **017** · incibe.es |
| Estado de Supabase | status.supabase.com |
| Estado de Cloudflare | cloudflarestatus.com |
