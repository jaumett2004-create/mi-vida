# Mi vida

Tracker de vida gamificado con un maniquí 3D de madera que cambia según tus stats.

- **Fase 1 (hecha):** escena 3D con el maniquí articulado en un salón de noche con ventanal a la ciudad.
- **Fase 2 (hecha):** el maniquí y la habitación cambian según los stats (complexión, postura, acabado de la madera, cortinas, ficus, desorden y premios).
- **Fase 3 (hecha):** desafíos, XP, monedas, racha, desgaste, logros, recompensas, briefing diario, pestañas y copia de seguridad.
- **Fase 4 (hecha):** app instalable (PWA) que funciona sin internet y se publica sola en GitHub Pages.

Hecho con [Vite](https://vite.dev) y [three.js](https://threejs.org). Todo gratis y sin servidor.

## Instalarla en el iPad o el iPhone

1. Abre la dirección de la app en **Safari**.
2. Toca el botón **Compartir** (el cuadrado con la flecha hacia arriba).
3. Elige **Añadir a pantalla de inicio** → **Añadir**.
4. Usa siempre el icono de la pantalla de inicio: tiene su propia memoria, distinta de la de Safari.

## Publicación

Cada cambio que llega a la rama `main` se publica solo en GitHub Pages
(flujo `.github/workflows/deploy.yml`). En *Settings → Pages*, la fuente debe ser **GitHub Actions**.

## Para desarrolladores

```bash
npm install
npm run dev      # servidor local
npm run build    # genera la carpeta dist/
```

## Estructura

- `public/manifest.webmanifest` e `public/icons/` – ficha e iconos de la app instalable.
- `vite.config.js` – genera `sw.js`, que guarda la app para usarla sin conexión.

- `src/scene/mannequin.js` – el maniquí: piezas, articulaciones, postura y respiración.
- `src/scene/room.js` – el salón: tarima, ventanal, cortinas, alfombra, cuadros, aplique y consola.
- `src/scene/city.js` – la ciudad de noche que se ve por la ventana.
- `src/scene/plants.js` – el ficus y la sansevieria.
- `src/scene/textures.js` – texturas de madera, tarima, pared y cuadros generadas por código.
- `src/state/game.js` – reglas del juego: completar/desmarcar, racha, desgaste, logros y briefing.
- `src/state/store.js` – guardado en el dispositivo y copia de seguridad en JSON.
- `src/ui/app.js` – interfaz: pestañas Yo, Desafíos, Premios y Aspecto.
- `src/state/stats.js` – reglas de los stats: XP → valor, media y rangos.
- `src/scene/stage.js` – cámara fija, luces, efectos de imagen y bucle de dibujo (30 fps, se pausa si no se ve y baja la calidad sola si el dispositivo va justo).
