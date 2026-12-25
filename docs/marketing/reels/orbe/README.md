# El orbe que habla (3D con three.js)
1. Copiar esta carpeta a un sitio temporal y ahí `npm i three@0.170.0` (no se sube al repo) y `python3 -m http.server 8123`.
2. `python3 voz.py` corta las voces, monta `voz.wav` y saca `amp.json` (el volumen mueve la boca).
3. Pruebas: `node still.cjs 0,2.6,11` → `s0.jpg`… Vídeo: `mkdir fr` y tres a la vez `node full.cjs 0 3 19`, `1 3 19`, `2 3 19` (unos 5 min).
4. Efectos: `python3 ../v2/sfx.py 19 sfx.wav "$(cat orbe1.events)"`. Montar con ffmpeg a 30 fps.
`hoy2.png` es la captura de la app con el día cambiado a Miércoles 23.

«222 millones con un dedo»: mismos pasos con `voz2.py`, `dedo.html`, `full2.cjs` (carpeta `fr2`, 21,6 s) y `dedo.events`.
Versión final (23,6 s): en el segundo 2,9 se mete «Y no te esperas el porqué» (`inserto.py` → `voz3.wav`, `ins.json`; 60 fotogramas con `ins.cjs`). Orden: fotogramas 0–86 de `fr2`, los 60 de `ins`, y el resto de `fr2`. `inserto.py` lee `ev2.txt` = `dedo-sin-inserto.events`.

«El boleto»: `voz4.py`, `boleto.html`/`boleto.js` (se monta con `mkbol.py` a partir de `dedo.js` y `bol_a/b/c.js`), `full4.cjs` (carpeta `fr4`, 22 s), `boleto.events`. `agenda.png` es la captura real de la Agenda.

«¿Te enseño mi casa?» (24,6 s): `voz5.py`, `mkcasa.py` (une `cas_b/c.js`) → `casa.html`, `full5.cjs` (`fr5`), efectos en `ev5.txt`. Paredes: `w_*.png`, capturas reales ampliadas.
«La montaña» (27,4 s): `voz6.py`, `mkmon.py` (une `mon_b/c.js`) → `montana.html`, `full6.cjs` (`fr6`), efectos en `ev6.txt`. Verde y de formas suaves a petición del usuario: nada de caras planas (parecen píxeles) ni decorado del color del personaje.
«¿Te enseño mi casa?» v2 (37 s): `cap.cjs` (capturas `r_*.png` de la app en `npx vite --port 5199`), `voz7.py`, `mkcasa2.py` (une `ca2_b/c.js`) → `casa2.html`, `full7.cjs` (`fr7`), efectos en `ev7.txt`. La pared cambia de captura cuando pasa algo (`sala.pon(i)`).
«La montaña» de cristal (31,6 s): `voz8.py` (misma voz, recolocada), `mkcri.py` (une `cri_b/c.js`) → `cri.html`, `full8.cjs` (`fr8`), efectos en `ev8.txt`. Golpes en `HA`/`HE`, partida en `SP`.
Aviso: el fotograma 484 sale roto (azul) en t=484/30; generarlo en t=484,2/30. Comparar siempre cada fotograma con sus vecinos antes de entregar.

«A contra B» (serie de los dos orbes, 27-29 s): `vozab*.py` (voz y `amp_*.json`), `python3 mkv2.py abmovil …` monta cada `v_ab*.js` con `dedo.js`, `ab.js` y `ab2.js`; pruebas con `still2.cjs` y `sheet2.py`; `bash hazlo.sh abmovil 27.7` lo hace entero. `uno.cjs nombre 581 582` rehace fotogramas sueltos.
Destellos de un fotograma (bloque negro o azul): desde el 23 dic los limpia un filtro antes del brillo en `dedo.js`. Comprobar siempre con `python3 negro.py nombre` y mirar los fotogramas que salgan en «raros».

«¿Por qué…?» n.º 2, el móvil (30 s, serie de `guiones/formula-gancho.md`): `movil2.html`/`movil2.js` (motor nuevo, sin orbe: una bola de luz que cae todo el vídeo), voz `movil2_raw.mp3`, fotogramas con `rv.cjs movil2 k 4 25.5`, efectos `ev.cjs` + `sfx3.py`, montaje `monta_mov.sh ig|tt|yt` (final común y bucle). Servidor en el puerto 8124 en este vídeo.
