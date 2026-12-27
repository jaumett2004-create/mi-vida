# «¿Por qué tu día se te escapa?» · estilo Rimu «7:00» con los botones de Konsta
Pedido el 27 dic: «El que petó en rimu está hecho muy bien con transiciones bonitas. Pruébalo usando los botones de la app».
Estado: **prueba sin voz enseñada** (`entregas/PRUEBA-Botones-sin-voz.mp4`, 31 s). Falta su «sí» al estilo y al guion para grabar la voz. Nada programado.

## Guion (una sola voz)
¿Por qué tu día se te escapa? | Crees que te falta tiempo. | Pero mira dónde lo tienes. | El gimnasio, en la cabeza. | La clase, en una foto. | La factura, en el correo. | ¿Y el café de ayer? En ningún sitio. | No te falta tiempo. | ¿Qué te falta? [silencio] | Un solo sitio. | Lo apuntas. | Lo haces. | Y tu día se llena. | Envíaselo a quien vive en cinco apps.

No lleva datos de estudios. Horas, precios y la nota 91 son ejemplos.

## Qué se ha aprendido de Rimu (solo la técnica, no sus planos)
1. **Una cosa se convierte en la siguiente** (7 círculos → barra). Es también la regla 1 de `docs/app/diseno-movimiento.md`.
2. Letras que caen una a una y frase que sale disparada, con desenfoque de movimiento.
3. Fondo que alterna negro y claro.
4. Botones que entran de uno en uno y luego en tromba.

## Técnica
`reels/porque/trozos.js`: botones dibujados con la receta de `src/ui/halo/halo.css`; orbe con el sombreador de `src/ui/halo/orb.js` (copiarlo al lado como `orb_app.txt`); desenfoque = media de 8-14 instantes por fotograma. `lote.sh trozos 26.9`; `monta_vivo.sh … 26.6`. Tiempos en el objeto `T`: ajustarlos a la voz. Al hacerlo, dar más vida a los ratos casi quietos (21,3 s y 23,2-24 s).
