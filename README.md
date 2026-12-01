# Mi vida

Tracker de vida gamificado con un maniquí 3D de madera que cambia contigo.
App web instalable (PWA) que funciona sin conexión. Todo gratis y sin servidor: los datos viven en tu dispositivo.

**Abrir la app:** https://jaumett2004-create.github.io/mi-vida/

## Qué tiene (versión 2)

- **Hoy**: el maniquí en su salón, nivel de jugador, racha, monedas, los 6 stats, frase o reto del día, misión sorpresa (×2 de XP, con cuenta atrás), registro diario rápido y desafíos (editables, reordenables y con deshacer).
- **Agenda**: vistas de día, semana y mes; eventos por colores que se arrastran con el dedo; entrenos planificados y exámenes; sincronización con Google Calendar ([guía](docs/google-calendar.md)); recordatorios en el Calendario del iPad/iPhone mediante archivo `.ics`.
- **Entreno**: pádel, fútbol, correr, gimnasio (y los que añadas); calorías con valores MET; récords personales; plan semanal; estadísticas.
- **ATPL**: asignaturas de EASA con estado, fecha de examen y nota; temporizador libre o Pomodoro; tarjetas con repetición espaciada (estilo Anki); horas por semana y por asignatura.
- **Noticias**: «El Diario de Mi vida», un periódico que abre con **Lo esencial** (concepto del día con XP, dato curioso, destacadas, mercados e inversión, hoy en la historia y aviación) y tiene secciones de actualidad, aviación, economía, inversión, deportes, tecnología y ciencia. Cotizaciones de Yahoo Finance, BCE y CoinGecko; efemérides de Wikipedia. Un robot de GitHub Actions (`scripts/news.mjs`) recoge cada 2 horas los RSS de unos 20 periódicos y publica `news.json` junto a la app.
- **Perfil**: aspecto del maniquí (madera, ropa que se desbloquea con la media, pelo, barba y color de pelo en 3D), premios, logros (medallas), historial de 30 días con gráficos, resumen semanal y ajustes (sonido, copia de seguridad, recordatorios, Google).

## Instalarla en el iPad o el iPhone

1. Abre la dirección de la app en **Safari**.
2. Toca **Compartir** (el cuadrado con la flecha hacia arriba).
3. Elige **Añadir a pantalla de inicio** → **Añadir**.
4. Usa siempre el icono: tiene su propia memoria, distinta de la de Safari.

## Datos y copias

- Se guardan en el dispositivo (`localStorage`). La versión 2 convierte sola los datos de la versión 1 y **conserva la copia antigua**.
- Perfil → Ajustes → **Guardar copia** exporta un archivo JSON; **Recuperar** lo importa. La app recuerda hacer copia cada semana.

## Calorías

`kcal = MET × peso (kg) × horas`, con el peso del registro diario. Los códigos y valores MET están en
`src/state/training.js` (tabla única). Proceden del *Compendium of Physical Activities*; ver la nota de ese archivo
sobre la edición 2024.

## Para desarrolladores

```bash
npm install
npm run dev      # servidor local
npm test         # tests de la lógica (node:test)
npm run build    # genera dist/ (incluye sw.js para usarla sin conexión)
```

Cada cambio en `main` se publica solo en GitHub Pages (`.github/workflows/deploy.yml`).

## Estructura

- `src/state/` – la lógica, sin interfaz (se prueba con `npm test`):
  - `stats.js` (stats, rangos, nivel) · `game.js` (libro de XP, racha, desgaste, logros, misiones, historial, resumen semanal, briefing)
  - `store.js` (guardado, migración, copia) · `daylog.js` · `missions.js` · `phrases.js`
  - `atpl.js` · `srs.js` (repetición espaciada) · `training.js` (MET, récords) · `agenda.js` · `reminders.js` (.ics)
- `src/ui/` – la interfaz: `app.js` (director, deshacer, celebraciones), `views/` (una por pestaña), `fx.js` (sonidos, confeti), `charts.js`, `dom.js`.
- `src/google.js` – Google Calendar (OAuth en el navegador + API v3).
- `src/scene/` – el mundo 3D (maniquí, salón, ciudad). `wardrobe.js` viste al maniquí: cada prenda es una funda de la pieza de madera que cubre.
- `docs/capturas/` – capturas del antes y el después.
