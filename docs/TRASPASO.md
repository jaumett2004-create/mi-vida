# Datum · documento de traspaso

Escrito el 21 dic 2026 por la conversación **App**. Aquí está todo lo necesario para que otra persona, otra
conversación u otra herramienta siga con el proyecto sin perder nada.

> En una frase: **Datum es una app gratis para apuntar y ordenar tu vida** (hábitos, agenda, dinero, sueño,
> estudio, entreno, tareas y notas). Se usa en el iPhone, el iPad y el ordenador. Ahora se está rediseñando
> para que sea minimalista y «dé gusto tocarla». La lista de espera ya está abierta y aún no se ha invitado a nadie.

---

## 1. El mapa en un vistazo

```
                    ┌──────────────────────────────┐
   La gente ──────▶ │  WEB DE APÚNTATE              │  usadatum.pages.dev  (Cloudflare Pages)
   (redes)          │  lista de espera + Fundadores │  /ig /tt /yt · /contador · /invitar
                    └──────────────┬───────────────┘
                                   │ invitación por correo
                                   ▼
                    ┌──────────────────────────────┐
                    │  LA APP (Datum)               │  jaumett2004-create.github.io/mi-vida
                    │  se instala como una app      │  (GitHub Pages)
                    │  datos en el aparato          │
                    └──────────────┬───────────────┘
                                   │ cuenta (correo + contraseña)
                                   ▼
                    ┌──────────────────────────────┐
                    │  LA NUBE (Supabase, Irlanda)  │  copia de los datos, lista de espera,
                    │  + ROBOT «mi-vida»            │  avisos al móvil, errores
                    └──────────────────────────────┘
```

Es como una tienda: **la app** es la tienda, **la web** es el escaparate con la cola de espera, **la nube**
es el almacén con copia de todo y **el robot** es el empleado que manda los avisos a su hora.

## 2. Direcciones y cuentas

| Qué | Dónde |
|---|---|
| App | https://jaumett2004-create.github.io/mi-vida/ (más adelante se mudará a una dirección propia **sin perder datos**) |
| Web de apúntate | https://usadatum.pages.dev · enlaces cortos `/ig` `/tt` `/yt` |
| Contador privado | `usadatum.pages.dev/contador#llave` (solo números, nunca correos) |
| Invitar (privado) | `usadatum.pages.dev/invitar#llave` (la misma llave) |
| Código | GitHub `jaumett2004-create/mi-vida` (**público**) |
| Nube | Supabase, proyecto `fbhkpswrmqqrnkzxwyks`, región **West EU (Irlanda)** |
| Correo público | usadatum.support@gmail.com (nunca usar ni publicar el personal) |
| Redes | El @ de Konsta es **`konsta_app`** (Instagram ya lo tiene; YouTube y TikTok, pendientes) |

## 3. Qué hace la app (funciones)

Funciona **sin conexión** y se instala desde Safari («Compartir → Añadir a pantalla de inicio»).

| Apartado | Qué tiene |
|---|---|
| **Hoy** | Saludo, **Nota del día** (hábitos 60 + agenda 20 + sueño 20; al tocarla, «Cómo sale tu nota»), puntuación por stats, botón **＋ Apuntar** con 9 ámbitos (Hábito, Dinero, Evento, Tarea, Estudio, Entreno, Sueño, Mi día, Diario), «Organizar mi día» y prioridades. En el PC, a dos columnas. |
| **Hábitos** | Cada hábito con **su color**, racha 🔥, marcar hasta 3 días atrás y vistas Hoy, Semana, Mes (por colores, tipo Franklin) y Año. |
| **Agenda** | Día, Semana y Mes. Eventos por colores que se arrastran, entrenos planificados, exámenes, plan de estudio y aviso por evento (5 min, 15 min o 1 h antes). |
| **Dinero** | Gastos e ingresos por categorías con presupuesto, **cuentas** (foto o logo que pone el usuario y color), ingresar, gastar, transferir, ajustar el saldo, **huchas** (metas de ahorro), **fijos** (suscripciones), **gastos hormiga** (caprichos que se repiten, con su coste al año) y dividir un gasto. |
| **Sueño** | «Me quiero despertar a las… / quiero dormir X h» → plan de la noche (café, cena, pantallas, cama) y aviso **«En 60 min, a la cama: deja el móvil»** (30/45/60/90 min). Se apunta a qué hora te dormiste y te despertaste. |
| **Tareas** | Lista con prioridad y duración. Sugiere huecos libres y marca con ⚡ el de tu hora de más energía (2–5 h después de despertar). |
| **Estudios** | Pensado para ATPL (licencia de piloto): asignaturas con examen y nota, temporizador o Pomodoro, tarjetas de repaso tipo Anki y horas por semana. |
| **Entreno** | Pádel, fútbol, correr, gimnasio (estilo Hevy, por series) y los que añadas. Calorías con valores MET (editables) y récords. |
| **Notas** | Título y texto, 📌 fijar, buscador y borrar con «Deshacer». |
| **Otros** | Diario, Respira, Resumen semanal y tutoriales por apartado. |
| **Perfil / Tú** | Rango, logros, estadísticas y, como capa de juego, nivel, monedas y maniquí 3D. Se decidió un tono más serio: el juego se deja en segundo plano por ahora. |
| **Ajustes** | 5 apartados: 👤 Tu cuenta · 🗓️ Tu día · 🎨 La app · ❓ Ayuda · 📄 Legal. Aquí están **«Diseño nuevo (en pruebas)»** y el **Fondo** (Animado o Cristal). |

**Cuenta y datos**
- Se entra con correo y contraseña. Los datos viven **en el aparato** y se copian a la nube.
- Si tienes iPhone e iPad, los cambios de los dos aparatos **se juntan** y no se pisan.
- Ajustes → Tu cuenta tiene tres botones: **📦 Descargar mis datos**, **Recuperar datos de este aparato** y **Borrar cuenta**.

**Avisos al móvil** (los manda el robot de la nube)
- ☀️ Resumen de la mañana.
- 🌙 Resumen de la noche, solo con lo de mañana.
- 🔥 Racha en peligro.
- ⏰ Eventos.
- 😴 «A la cama».

## 4. El rediseño (en marcha)

El usuario quiere que la app **no parezca hecha por IA**: minimalista, con pequeños detalles y que «dé gusto tocarla».

**Cómo se prueba.** El diseño nuevo vive detrás de un interruptor: ⚙️ Ajustes → La app → «Diseño nuevo», o abriendo la app con `?diseno=nuevo`. Solo cambia ese aparato y no toca los datos. Si se apaga, todo vuelve a como estaba.

| Fase | Pantalla | Estado |
|---|---|---|
| 0 | Interruptor, barra flotante Hoy · Agenda · ＋ · Dinero · Tú con lente de cristal | ✅ en la app |
| 1 | **Hoy** nueva: hojita de calendario, hábitos que se llenan de color y vuelven a una pastilla con la racha, mazo desplegable «Llevas 3/5», nota en arcos, día completo | ✅ en la app |
| 2 | **Agenda** nueva: bloques por horas, tocar = tachar a lápiz, mantener = mover, asa = alargar, huecos libres con sugerencia | ✅ en la app (falta que el usuario la pruebe a fondo) |
| 3 | **Dinero** nuevo: Mes · Cuentas · Huchas · Fijos, abanico ✏️ Foto · Color · Ajustar · Borrar | ✅ en la app |
| 4 | **Tareas y Notas** | ⏳ siguiente (primero la maqueta) |
| — | Fondo **Perla** (claro) | ⏳ hay que preparar cada pantalla |
| — | Resto de pantallas (Sueño, Entreno, Estudios, Perfil) | ⏳ |

- **Reglas del estilo** (escritas en `docs/app/diseno-movimiento.md` y en `docs/kit-botones/`):
  - una sola pieza que se transforma;
  - sigue al dedo;
  - nunca un corte;
  - números que ruedan;
  - las cosas aparecen en cascada;
  - el color solo aparece al elegir.
- **Aspecto:**
  - fondo liso;
  - letra con serifa para títulos y números;
  - un solo color de acento;
  - iconos de línea, sin emojis;
  - poco texto.
- **Maquetas aprobadas:** están en `docs/app/maquetas/`, con la lista de lo que gustó en su `README.md`.
- **No gustó, no repetir:**
  - el vaso con forma de tic lleno de líquido;
  - los botones 20, 36 y 38 del catálogo.
- **Manual de botones para otros proyectos:** `docs/kit-botones/` (zip en `docs/manual-botones.zip`). Tiene 29 botones con ficha y no enseña la app.

## 5. Lista de espera y Fundadores

- La gente se apunta en la web con una **casilla de consentimiento**. Cada persona tiene un **Nº fijo**, guardado en la tabla `mi_vida_waitlist`.
- Los **Fundadores** son los Nº 1–100. Sus reglas:
  - Datum les sale gratis mientras exista.
  - Tienen 30 días para entrar desde que se les invita.
  - Hay 1 plaza por persona.
  - Si borran la cuenta, renuncian a ser Fundador, y la app lo avisa antes.
- **Para invitar:**
  1. Abre `/invitar#llave`.
  2. Toca «✉️ Escribir correo» (se abre ya redactado, con la versión Fundador o la normal).
  3. Mándalo **desde usadatum.support**.
  4. Vuelve y marca «✅ Ya lo he mandado».
- **Si alguien se hizo la cuenta con otro correo:** en Supabase, cambia el correo de su fila (no crees otra). Los pasos están en `docs/app/pasos-usuario.md`.
- **Estado:** todavía no se ha invitado a nadie. La idea es invitar cuando el rediseño esté listo, porque la primera impresión es lo más importante.

## 6. Cómo está hecho (técnico)

| Pieza | Detalle |
|---|---|
| App | JavaScript normal + Vite, sin framework. `src/state/` = lógica sin pantalla (con tests); `src/ui/` = pantallas; `src/ui/views/` = una por apartado; `src/scene/` = 3D (three.js) |
| Diseño nuevo | `src/ui/v2.js` (interruptor y barra), `hoy2.js`, `agenda2.js`, `dinero2.js`, `motion.js` (muelles, lente, arrastre). Estilos al final de `src/style.css`, con prefijos propios (`dz-`…) para no chocar |
| Datos | `localStorage` en el aparato + tabla `mi_vida` en Supabase; la unión de cambios está en `src/state/sync.js` y `merge.js` |
| Robot | Edge Function `supabase/functions/mi-vida/index.ts`. Rutas: `tick` (revisa y manda los avisos a su hora), `join` (apuntarse), `founder`, `invites` e `invited` (invitar), `stats` (contador), `delete-me` (borrar cuenta), `error` (errores), `key` y `test` |
| Tablas | `mi_vida` (datos), `mi_vida_push` y `mi_vida_keys` (avisos), `mi_vida_errors` (errores), `mi_vida_waitlist` (lista). SQL en `docs/app/nube*.sql` |
| Publicar la app | Cada push a `main` → workflow **«Publicar Mi vida»** → GitHub Pages |
| Publicar el robot | Workflow **«Actualizar robot de avisos»**: se lanza solo al tocar `supabase/functions/**` o `docs/app/nube-errores.sql` |
| Publicar la web | `npm run build:web` → `dist-web` → Cloudflare Pages (sola) |
| Comprobar | `npm test` (105 pruebas) y `npm run build` antes de cada cambio; probar con Playwright en tamaño iPhone, iPad y PC |

**Seguridad (obligatorio)**
- La clave *publishable* de Supabase puede ir en el código.
- La clave `service_role` / `sb_secret_…` **nunca** se pide ni se muestra.
- El token `SUPABASE_ACCESS_TOKEN` vive solo en los Secrets de GitHub. **Nunca** se pide.
- **Nunca** perder datos de usuarios: todo cambio de diseño usa los mismos datos, y antes de borrar algo se deja «Deshacer».

## 7. Legal (resumen)

- **Ya está hecho:**
  - privacidad;
  - términos (14 puntos);
  - casilla de consentimiento;
  - correos de la lista guardados como mucho 12 meses;
  - botones para borrar la cuenta y descargar los datos;
  - datos guardados en la UE;
  - sin publicidad.
- **ElevenLabs (voces de los vídeos):** plan Starter de 7 €/mes, que permite uso comercial. Hay que decidir el **8 ene 2027** si se sigue pagando, porque el 11 ene se renueva.
- **Cuando haya ventas:**
  - darse de alta en Hacienda;
  - poner los datos del titular en la web;
  - escribir las condiciones de venta y el derecho de desistimiento de 14 días.

Todo el detalle está en `docs/legal/`.

## 8. Marketing (resumen)

- Las cuentas son @usadatum en TikTok, Instagram y YouTube. **YouTube Shorts es la red que más crece.**
- **Lo que funciona:**
  - el formato **«A contra B»**;
  - contar algo curioso con voz;
  - prometer algo al principio y darlo al final;
  - pedir un comentario concreto;
  - enseñar la app solo dentro de la historia.
- **Lo que no funciona:**
  - empezar con texto grande sobre fondo negro;
  - enseñar la app como si fuera un anuncio;
  - vídeos de más de 30 s.
- **Estilo nuevo de vídeo, «Cristal»:** copia el diseño nuevo de la app.
- **Plan:** el calendario está en `docs/marketing/calendario.md` y lo aprendido en `aprendido.md`.
- **Herramientas:** vidIQ para las estadísticas y ElevenLabs para las voces. Ambas gastan créditos, así que se usan solo si el usuario dice que sí.

## 9. Pendientes (a 21 dic 2026)

| Quién | Qué |
|---|---|
| Usuario | Probar a fondo la Agenda y el Dinero nuevos con «Diseño nuevo» encendido |
| App | Fase 4: maqueta de **Tareas y Notas** → prueba → app |
| App | Fondo Perla pantalla a pantalla; resto de pantallas con el diseño nuevo |
| App | La app aún no tiene «Exportar» en Dinero (la maqueta lo enseñaba) |
| Usuario | Invitar a la lista de espera cuando el rediseño esté listo (pasos en `docs/app/pasos-usuario.md`) |
| Usuario | Borrar en Cloudflare el proyecto viejo `mi-vida` (mi-vida-dzl.pages.dev) |
| App | Más adelante: mudar la app a una dirección propia sin perder datos |
| Marketing / Usuario | Subir los vídeos que están en `entregas/` según el calendario; capturas de estadísticas cada lunes |
| Usuario + Legal | **8 ene 2027**: ¿seguir con ElevenLabs? |
| Usuario | Terminar de conectar Google Drive y Calendar en claude.ai (`docs/conectores.md`) |

## 10. Cómo se trabaja

- **El dueño:**
  - no es técnico: hay que explicarle todo en español sencillo, con esquemas y ejemplos cotidianos;
  - usa iPhone, iPad y PC;
  - el presupuesto es **cero**, así que siempre opciones gratis;
  - dedica como mucho **1 hora al día** y a menudo escribe conduciendo: mensajes cortos.
- **Conversaciones de Claude:** una por tema (App, Marketing, Legal, Web y General). Comparten el repositorio como memoria:
  - `CLAUDE.md` tiene las normas;
  - `docs/ESTADO.md` es el tablón (lo hecho, lo pendiente y quién lo lleva);
  - el **código** lo toca solo la conversación App.
- **Método:**
  1. **Maqueta** suelta.
  2. El dueño **la prueba en el móvil**.
  3. Se ajusta.
  4. Se pasa **a la app detrás de un interruptor**.
  5. Nunca se tocan los datos.
- **Al terminar algo:**
  - se apunta una línea en el tablón;
  - se hace commit en español;
  - se sube a la rama de trabajo **y a `main`**.

## 11. Dónde está cada cosa

| Quiero… | Mira |
|---|---|
| Normas para Claude | `CLAUDE.md` |
| Qué se ha hecho y qué falta | `docs/ESTADO.md` |
| Mapa de documentos | `docs/README.md` |
| Diseño y movimiento | `docs/app/diseno-movimiento.md`, `docs/app/maquetas/` |
| Manual de botones | `docs/kit-botones/` |
| Avisos y nube | `docs/app/avisos.md`, `docs/app/nube*.sql` |
| Tareas del dueño | `docs/app/pasos-usuario.md` |
| Legal | `docs/legal/README.md` |
| Marketing | `docs/marketing/` (reels, redes, calendario, aprendido) |
| Conectores de Claude | `docs/conectores.md` |
