# Fase 2 · enseñar Datum (desde el 11 dic 2026)

Decidido con el usuario tras analizar el reel de Rimu (`../../referencias.md`): se acaba la intriga.
Estructura: **escena que todos conocen → giro → trozos de la app → nombre + «Apúntate gratis: enlace en la bio»**.

## Reglas nuevas
- La app se enseña en **trozos** (una tarjeta, una función), nunca la pantalla entera. Recortes a 3× con esquinas redondeadas, flotando sobre el fondo de la marca.
- Transiciones suaves y «satisfactorias»: entran desde abajo enderezándose (3D), se revelan en círculo, las barras se pintan de izquierda a derecha y el hábito se marca con un estallido.
- El punto naranja sigue siendo el hilo: acaba convertido en el punto de «Datum.».
- Final siempre con nombre + enlace (la web de apúntate: usadatum.pages.dev, con /tt /ig /yt).

## Cómo se sacan los recortes
`seed.cjs` abre la app local (`npx vite --port 5199`) con un mes de datos de ejemplo y quita la pantalla de cuenta (solo para capturas, no toca nada real). `crops.cjs` y `clips.cjs` guardan las piezas en `img/`.

## Reel 3 · «Lunes / jueves» (`reel3.html`, 27,5 s, voz de Jaime)
Lunes: «esta semana, empiezo» (semana L–D, se encienden 3) → Jueves: ya lo has dejado (el resto se cae) → «No es por ganas: es que no ves que avanzas» → los puntos se juntan y forman «Datum.» → hábito que se marca + racha → nota del día → stats → gastos, sueño, todo en un sitio → hexágono semanal → «Datum. Tu vida en datos. Apúntate gratis: enlace en la bio».
Vídeo: `entregas/Reel3-lunes-jueves.mp4`. Efectos: `reel3.events`.

## Reel 3 v2 · «¿Siempre lo dejas el jueves?» (`reel3b.html`, 17,5 s) ← la buena
El usuario vio la v1 lenta: el golpe llegaba tarde. Cambios: pregunta directa desde el fotograma 0 (L M X ya encendidos, J en rojo latiendo), los días se caen en el segundo 1, Datum aparece en el 4,7, frases cortas y tarjetas que duran ~1,5 s. Sin el hexágono.
Vídeo: `entregas/Reel3-jueves-rapido.mp4`. **Regla nueva (12): el mensaje principal llega antes del segundo 5.**
