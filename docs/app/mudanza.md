# Mudanza de la app a konsta-app.pages.dev

Elegida por el usuario el 23 dic 2026. La lista de espera sigue en `usadatum.pages.dev` (no se toca).

| Paso | Quién | Estado |
|---|---|---|
| 1. Preparar la app (`npm run build:app`, funciona sin conexión) | App | ✅ |
| 2. Crear el proyecto en Cloudflare | Usuario | ✅ 23 dic: `konsta-app.pages.dev` abre bien |
| 2b. Apagar las copias de prueba en `konsta-app` y `usadatum` (Settings → Build → Branch control → Preview: `None`) | Usuario | ⏳ |
| 3. Añadir la dirección en Supabase (correos de confirmar cuenta y cambiar contraseña) | Usuario | ✅ 23 dic |
| 4. Entrar en la nueva y ver los datos | Usuario | ✅ 23 dic |
| 4b. Poner el icono nuevo, activar los avisos allí y ver que llega uno | Usuario | ✅ 24 dic (lo confirma el usuario) |
| 5. Cambiar `APP` en `public/invitar.html` y encender `MOVED` en `src/config.js` | App | ✅ 23 dic |
| 6. Cambiar Site URL en Supabase a `https://konsta-app.pages.dev/` | Usuario | ✅ 24 dic (lo confirma el usuario) |

## Paso 2 · Cloudflare (Workers & Pages → Create → Pages → Connect to Git → `mi-vida`)

| Campo | Valor |
|---|---|
| Project name | `konsta-app` |
| Production branch | `main` |
| Framework preset | `None` |
| Build command | `npm run build:app` |
| Build output directory | `dist` |

Si el nombre está cogido, Cloudflare añade letras: entonces no se sigue y se elige otro (cambiar `HOME` en `src/config.js`).

## Paso 3 · Supabase (Authentication → URL Configuration)
- **Redirect URLs → Add URL:** `https://konsta-app.pages.dev/**`. No quitar las que ya hay.
- **Site URL** se cambia en el paso 5, no antes.

## Reglas
- La dirección vieja **no se apaga**: enseña «Konsta se ha mudado», comprueba que todo está en la cuenta y ofrece copia.
- Hay que volver a poner el icono y dar permiso a los avisos en la nueva.
- **Tope gratis de Cloudflare: 500 construcciones al mes** entre `konsta-app` y `usadatum`, de una en una. Si un commit solo toca `docs/`, empieza el mensaje por `[CF-Pages-Skip]`.
