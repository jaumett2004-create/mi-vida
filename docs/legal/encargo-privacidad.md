# Encargo: cambios en la página de privacidad

**Para:** App (dueña de `public/privacidad.html`) · **De:** Legal · 11 dic 2026

Región de Supabase comprobada por el usuario en el panel: **West EU (Ireland) · eu-west-1** → los datos se
guardan en la Unión Europea.

## Cambio 1 · fila «Supabase» (apartado de proveedores)

Antes:
> Guarda tu cuenta y tus datos, y envía los avisos. Tiene un acuerdo de tratamiento de datos y, si algún dato
> sale del Espacio Económico Europeo, se protege con las cláusulas contractuales tipo de la Comisión Europea.

Después:
> Guarda tu cuenta y tus datos, y envía los avisos. **Tus datos se guardan en servidores de Irlanda, dentro de
> la Unión Europea.** Tiene un acuerdo de tratamiento de datos y, si en algún caso concreto (por ejemplo, soporte
> técnico) se accediera a ellos desde fuera del Espacio Económico Europeo, se protegen con las cláusulas
> contractuales tipo de la Comisión Europea.

## Cambio 2 · fila nueva, después de «GitHub Pages»

| Proveedor | Qué hace |
|---|---|
| Cloudflare Pages | Sirve la web «apúntate» (la lista de espera). Como cualquier web, ve tu dirección IP al cargarla. |

## Cambio 3 · fecha
Si la página tiene «Última actualización», ponerla al día del cambio.

---

# Encargo 2 · punto 6 «Llevarte tus datos» (11 dic 2026)

**Decisión de Legal:** sí se cambia. El botón bueno para la ley (derecho de portabilidad) es **Descargar mis datos**,
porque trae todo, también los datos de la cuenta. «Guardar copia» es una copia para recuperar en otro aparato:
no hace falta nombrarla en privacidad.

Antes:
> 💾 **Llevarte tus datos**: Perfil → Ajustes → **Guardar copia** (un archivo con todo lo tuyo).

Después:
> 💾 **Llevarte tus datos**: Perfil → Ajustes → Tu cuenta → **📦 Descargar mis datos**. Te bajas un archivo con todo
> lo que has apuntado y los datos de tu cuenta (correo, nombre de usuario y, si lo eres, tu Nº de Fundador).

Fecha «Última actualización»: ponerla al día del cambio.

---

## Encargo 3 · Bienestar con interruptor (23 dic 2026) · ✅ hecho por App (24 dic 2026)

App ya hizo el interruptor «Bienestar» (`src/ui/health.js`, Perfil → Ajustes → Bienestar). La página de Privacidad
(`public/privacidad.html`) tiene que decir lo mismo. Cambios:

1. **Punto 2, fila «Bienestar»** → sustituir por:
   > Si activas **Bienestar** (viene apagado): horas de sueño, estado de ánimo, agua y peso. Son datos de salud, así que
   > solo se guardan si dices que sí en la pantalla de Bienestar. Guardamos también la fecha en que dijiste que sí.
2. **Punto 2, fila «Lo que apuntas»** → añadir al final:
   > También tu respuesta a la pregunta de la primera semana («¿Konsta te ayuda a ser más constante?»), que se guarda en tu cuenta.
3. **Punto 3, consentimiento de bienestar** → sustituir por:
   > Tu **consentimiento expreso** (art. 9.2.a del RGPD) para los datos de bienestar: lo das al activar Bienestar, en una
   > pantalla aparte. Puedes retirarlo cuando quieras en Perfil → Ajustes → Bienestar, y elegir si se borra lo que ya
   > apuntaste. Retirarlo no afecta a lo guardado antes de hacerlo.
4. **Punto 6** → añadir a la lista:
   > 🩺 **Retirar el consentimiento de bienestar:** Perfil → Ajustes → Bienestar → apagar «Apuntar bienestar».
5. Añadir **«Konsta no es una app médica ni da diagnósticos.»** al final de la fila «Bienestar».
6. Fecha de «Última actualización» al día.

Texto de la app (`HEALTH_TEXT` y pantalla de pregunta): **revisado por Legal, está bien**. No hace falta cambiarlo.
