# Plantillas «móvil en escena» (1 ene 2027)
El usuario las quiere **guardadas para más vídeos**: «es muy clean». Sirven para enseñar cualquier pantalla real de la app en un sitio bonito, con haz de luz de color y título.

| Plantilla | Qué es | Foto |
|---|---|---|
| `manoA` / `manoAespejo` | mano oscura, móvil de frente | `foto1.jpg` |
| `manoB` / `manoBespejo` | mano oscura, móvil girado | `foto2.jpg` |
| `rocas` | móvil entre dos rocas volcánicas | `foto4.jpg` |
| `seda` | móvil sobre seda negra | `foto5.jpg` |

Muestra: `muestra-rocas-y-seda.jpg`. Primer vídeo: `entregas/Arte-app-mano-rocas-seda.mp4`.

**Lo que NO le gusta:** manos 3D («es la mano de un extraterrestre») y manos con mucha marca o uñas agresivas. La mano, siempre gris oscura y suave.

## Hacer un vídeo nuevo
1. Copiar esta carpeta a la de trabajo. `for n in 1 2 4 5; do python3 rec.py foto$n; done` (recorta y saca las esquinas de la pantalla; necesita `opencv-python-headless`).
2. Grabar la app a pantalla completa: `w.cjs` (usa `eng.cjs`; la app de muestra se monta como explica `../reels/arte/LEEME.md`, puerto 5198) → `p_ESCENA.mp4`, y sacar los fotogramas a `f/ESCENA_%04d.jpg`.
3. En `esc.cjs`: títulos y colores de cada escena (`c`) y, al final, qué plantilla usa y cuántos segundos dura (`R`).
4. `python3 -m http.server 5201` en la carpeta y `bash ren.sh` (o `bash ren.sh luna mes` para rehacer solo esas; 1-3 minutos por tanda). `node real.cjs luna` hace una foto de prueba (necesita `s_luna_1.60.jpg`).
5. La música es `mix0.wav`, hecha por `son.py`; si cambian las duraciones, rehacerla.

## Crear un escenario nuevo
Pedir a la IA de imágenes de Canva (gratis; los créditos se acabaron el 1 de enero y se recargan): foto de estudio vertical, objeto casi negro, móvil negro con la pantalla **verde puro #00FF00** sin tapar y **fondo gris claro liso**. Después crear un diseño con ella (o cambiar la foto del diseño que ya existe, que no gasta) y exportar en JPG **sin poner tamaño**. Llamarla `fotoN.jpg`, pasar `rec.py` y añadirla a `P` en `esc.cjs` (con `obj:1` si no es una mano).
