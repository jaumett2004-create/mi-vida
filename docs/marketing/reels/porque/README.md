# Serie «¿Por qué…?» · vídeos 1, 3 y 4 (el n.º 2, el móvil, está en `../orbe/movil2.*`)
| Vídeo | Escena | Imagen |
|---|---|---|
| 1 El jueves | `jueves.js` | Tarro de canicas tapado: no ves cuánto llevas hasta que se abre |
| 3 Seis horas | `sueno.js` | Torre de piezas: cada noche corta quita una; la cabeza dice «estoy bien» |
| 4 El examen | `examen.js` | Dos muros de 100 cubos = lo que recuerda cada grupo |

`kit.js`: luces, texto por palabras, carteles y cabeza con cara. Física real con Rapier (`torre.mjs`, `canicas.mjs`; `npm i @dimforge/rapier3d-compat`), que crea `torre.bin` y `canicas.bin`.
Pasos: servidor en el 8124 → `prueba.sh escena t1,t2…` (fotos) → `lote.sh escena segundos` (fotogramas y efectos) → `monta.sh escena voz.mp3 corte ig|tt|yt salida` → `raros.py escena` (parpadeos, ratos quietos, destellos). Duraciones: jueves 30.3 / corte 30.1; sueno 25 / 24.75; examen 28.5 / 28.25.
`torre.mjs` recibe las piezas ya quitadas: `[22,34,13,28,40,7,19,31,43,4,25,37,10,16,1,39,11]`.
Examen: el fotograma 49 da un destello suelto; se sustituye por el 48 antes de montar.
