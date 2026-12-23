# Konsta — instrucciones para Claude

> La app se llamó **Datum** hasta el 22/12/2026 y **Moke** hasta el 23/12/2026 (MOKE está registrada en la UE: no usarla). **No** renombres lo interno (`datum-…` en localStorage, base de datos, `usadatum.pages.dev`, correo `usadatum.support@gmail.com`): se perderían datos o enlaces.

Este archivo lo lee **cada conversación** de Claude Code que se abre en este repositorio.
Hay varias conversaciones, una por tema (app, marketing, legal…). Todas comparten este
repositorio como memoria común.

## Al empezar cualquier conversación
1. `git fetch origin main && git merge origin/main` para tener lo último de las demás conversaciones.
2. Lee `docs/ESTADO.md` (el tablón: qué se ha hecho, qué está pendiente y quién lo lleva).
3. Lee el README de la carpeta del tema: `docs/app/`, `docs/marketing/` o `docs/legal/`.

## Al terminar algo
1. Apunta en `docs/ESTADO.md`, en «Últimos cambios», una línea con fecha, conversación y qué se hizo.
   Actualiza también los pendientes.
2. Haz commit y push a tu rama **y a `main`**. Así la siguiente conversación lo verá.

## El usuario
- No es técnico. Explícale todo en **español sencillo**, con esquemas y ejemplos cotidianos. Explica las siglas.
- Usa iPhone y iPad. Presupuesto **cero**: busca siempre opciones gratis.
- Dedica como mucho 1 hora al día.
- **Nunca** pierdas datos de los usuarios de la app.

## Seguridad (obligatorio)
- La clave *publishable* de Supabase se puede poner en el código.
- **Nunca** pidas ni muestres la clave `service_role` / `sb_secret_…`.
- El token `SUPABASE_ACCESS_TOKEN` vive solo en los Secrets de GitHub. Nunca lo pidas.
- No publiques el correo personal del usuario. El correo público es usadatum.support@gmail.com.

## Forma de trabajar
- Código: `npm test` y `npm run build` antes de cada commit; prueba los cambios con Playwright.
- Mensajes de commit en español.
- Workflows: «Publicar Mi vida» (app en GitHub Pages) y «Actualizar robot de avisos»
  (Supabase; se lanza al tocar `supabase/functions/**` o `docs/app/nube-errores.sql`).
- La web de apúntate se publica sola en Cloudflare Pages (`npm run build:web` → `dist-web`).
- Para no pisarse entre conversaciones: el **código** (`src/`, `public/`, `supabase/`) se toca
  solo desde la conversación de **App**. Las demás proponen cambios de código y lo apuntan en ESTADO.md.
