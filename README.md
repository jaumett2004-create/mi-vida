# Mi vida

Tracker de vida gamificado con un maniquí 3D de madera que cambia según tus stats.

- **Fase 1 (hecha):** escena 3D con el maniquí articulado y el pasillo de noche.
- Fase 2: cambios del maniquí según los stats.
- Fase 3: desafíos, monedas, logros y pestañas.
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
- `src/scene/hallway.js` – el pasillo: suelo, paredes, cuadros, aplique y consola.
- `src/scene/textures.js` – texturas de madera, tarima, pared y cuadros generadas por código.
- `src/scene/stage.js` – cámara, luces, sombras y bucle de dibujo (se pausa si no se ve).
