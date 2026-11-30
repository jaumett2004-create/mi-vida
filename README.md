# Mi vida

Tracker de vida gamificado con un maniquí 3D de madera que cambia según tus stats.

- **Fase 1 (hecha):** escena 3D con el maniquí articulado en un salón de noche con ventanal a la ciudad.
- **Fase 2 (hecha):** el maniquí y la habitación cambian según los stats (complexión, postura, acabado de la madera, cortinas, ficus, desorden y premios).
- **Fase 3 (hecha):** desafíos, XP, monedas, racha, desgaste, logros, recompensas, briefing diario, pestañas y copia de seguridad.
- Fase 4: PWA (app instalable) y publicación en GitHub Pages.

Hecho con [Vite](https://vite.dev) y [three.js](https://threejs.org). Todo gratis y sin servidor.

## Para desarrolladores

```bash
npm install
npm run dev      # servidor local
npm run build    # genera la carpeta dist/
```

## Estructura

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
