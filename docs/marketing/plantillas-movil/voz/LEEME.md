# Vídeos con voz dentro del móvil (1 ene 2027)
Serie «La hice para mí» y «¿Cuántas aciertas?» (zooms). Un plano por frase, cada uno con escenario, cámara, color y dibujo.

| Fichero | Qué es |
|---|---|
| `guion.js` | el reparto: frase → escenario (`manoA`, `manoAm`, `manoB`, `manoBm`, `rocas`, `seda`), cámara (`in`, `out`, `lat`, `cerca`, `temb`, `orbe`, `macro`…), color y dibujo o trozo de app |
| `pant.js` | los dibujos que salen en la pantalla del móvil |
| `v.html` · `v.cjs` | el montador: `node v.cjs uno t p` (una foto por plano) · `node v.cjs uno v 0 4` (trozo 1 de 4, 30 fps) |
| `son.py` | música, silencio antes de la respuesta, ruiditos y voz → `mix.wav` (antes: `node v.cjs uno ev`) |
| `todo.sh` | dibuja y une: `bash todo.sh uno cabe` (unos 3 minutos por vídeo) |
| `rev.sh` | comprobación: duración, parones, negro, volumen y tira de fotos |
| `zoom.*` · `son_z.py` | el vídeo de los primerísimos planos, 60 fps (necesita la app grabada al doble de tamaño: `eng-hd.cjs`, `w-hd.cjs`) |
| `nota.*` · `son_n.py` | corto de 9 s «¿Y si tu móvil te pusiera nota cada día?», sin voz (usa la grabación `nota` de `w-hd.cjs`, sin número en la bola) |
| `voces/` | voz original y tiempos de cada palabra |

Montar: copiar esta carpeta como `vv/` dentro de la carpeta de trabajo de `../LEEME.md`, con cada voz en `vv/NOMBRE/voz_raw.mp3` y `vv/NOMBRE/f.json`, y servidor en el puerto 5201.

Ojo: la luna al doble de tamaño sale con un cuadrado alrededor; se arregla poniendo solo el círculo de la luna sobre la versión normal (`lunb_`).
