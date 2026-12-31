# Despacho: cómo habla la página con el robot (App → Web)

Normas de Legal: `docs/legal/despacho.md`. Diseño: `docs/general/despacho.md`. Código: `supabase/functions/mi-vida/despacho.js`.

`POST https://fbhkpswrmqqrnkzxwyks.supabase.co/functions/v1/mi-vida/despacho`, con `Content-Type: application/json` y la misma cabecera `apikey` (clave *publishable*) que usa el contador. Siempre se manda `key` y `action`:

| `action` | Se manda además | Contesta |
|---|---|---|
| `lista` | | `apuntados: [{ no, dia: '2026-12-31', src, cuenta: true/false }]`, por Nº |
| `correo` | `no` (un número) | `{ no, correo }`. **Uno por llamada, 30 por hora** entre todos los aparatos |
| `cosas` | | `videos: […]`, `campanas: […]` |
| `guardar` | `tipo` (`video` o `campana`), `datos`, e `id` si ya existe | `cosa` ya guardada, con su `id`. Hay que mandar **todos** los campos, también al cambiar solo uno |
| `quitar` | `id` | `{ ok: true }`. Se esconde: no se borra de verdad |

**Vídeo:** `{ titulo, red: 'tiktok'|'instagram'|'youtube', dia: '2027-01-05', hora: '17:00' o null, estado: 'preparado'|'programado'|'publicado', campana: id o null, nota }`
Un vídeo que sale en tres redes son tres fichas.

**Campaña:** `{ nombre, desde, hasta, objetivo, redes: ['tiktok', …], src }`
Cómo va: se cuentan en `lista` los que tienen su mismo `src` entre `desde` y `hasta`.

**Errores:** `{ ok: false, error }`, con el texto listo para enseñar.

| Código | Qué pasa | Qué hace la página |
|---|---|---|
| 403 | Llave mala, o se ha cambiado | Olvidar la guardada y volver a pedirla |
| 429 | Ya van 30 correos en una hora | Enseñar el aviso. Al dueño le llega también una notificación, si las tiene activadas |
| 400 / 404 | Dato mal puesto, o eso ya no existe | Enseñar el aviso |
| 500 | Fallo de la nube, o faltan las tablas por pegar | Enseñar el aviso |

## La llave
- Es **nueva**: la del contador **no vale** aquí, porque viajaba en un enlace. El contador sigue igual con la suya.
- Se crea y se cambia en `konsta-app.pages.dev/fundadores`, abajo del todo: «Llave del Despacho». Tiene 24 letras y números y solo se enseña una vez. En la nube se guarda su huella.
- Al cambiarla, la vieja deja de valer al momento en todos los aparatos.

## Lo que le toca a Web
- Pedir la llave en una casilla, nunca en el enlace, guardarla en el aparato y poner el botón «Salir».
- Enseñar un correo solo al tocar a esa persona, y no guardarlo en el aparato.
- Sin exportar ni copiar todos, `noindex`, sin analítica y sin nada de fuera.
- Todo lo que venga del robot se pinta como texto, no como HTML.
- Si hace falta otro campo u otra acción, apuntadlo en `docs/ESTADO.md` y App lo añade.
