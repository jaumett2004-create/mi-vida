# El orbe que habla (3D con three.js)
1. Copiar esta carpeta a un sitio temporal y ahí `npm i three@0.170.0` (no se sube al repo) y `python3 -m http.server 8123`.
2. `python3 voz.py` corta las voces, monta `voz.wav` y saca `amp.json` (el volumen mueve la boca).
3. Pruebas: `node still.cjs 0,2.6,11` → `s0.jpg`… Vídeo: `mkdir fr` y tres a la vez `node full.cjs 0 3 19`, `1 3 19`, `2 3 19` (unos 5 min).
4. Efectos: `python3 ../v2/sfx.py 19 sfx.wav "$(cat orbe1.events)"`. Montar con ffmpeg a 30 fps.
`hoy2.png` es la captura de la app con el día cambiado a Miércoles 23.

«222 millones con un dedo»: mismos pasos con `voz2.py`, `dedo.html`, `full2.cjs` (carpeta `fr2`, 21,6 s) y `dedo.events`.
