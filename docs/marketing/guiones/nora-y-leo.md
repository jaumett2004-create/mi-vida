# «Nora y Leo» · ¿un poco cada día o todo de golpe? (30 dic 2026) · vídeo hecho (`nora-y-leo-v2`, 39 s), aprobado; sale el 7 ene a las 17:00
Pedido del usuario: el mismo «aura» de un TikTok de «Syco» (29,7 mil me gusta, 6.431 guardados), con otros datos, colores y nombres. No se copian ni sus frases ni sus dibujos. No grabar voz sin su orden.

**Voz (Tony propuesto):** «Las ganas no llegan a febrero. Por eso tienes que elegir. Nora y Leo quieren lo mismo: leer más. Nora lee diez minutos cada día. Leo, setenta minutos, solo los sábados. Al acabar el año, los dos han leído sesenta horas. Las mismas. Pero cada uno paga un precio. Nora ha tenido que empezar trescientas sesenta y cinco veces. Leo, solo cincuenta y dos. Eso sí: si Nora falla un día, pierde diez minutos. Si Leo falla el sábado, pierde la semana entera. Ninguno se equivoca. ¿Tú eres Nora o Leo? Elige uno. Porque si no eliges, dependes de las ganas. Y…» (enlaza con el principio)

**Cuentas:** 10 × 7 = 70 min a la semana; 70 × 52 = 3.640 min ≈ 60 h. Son personajes inventados.
**Aspecto:** azul noche casi negro, línea fina que brilla, una cosa por pantalla, mucho vacío. Nora azul, Leo violeta. Pie: «¿Nora o Leo? Guárdalo para el lunes que no tengas ganas.»

**Cómo se hace** (`reels/nora-y-leo/`): `voz.py` → `node w.cjs ev` → `mezcla.py` → fotogramas → ffmpeg.
**Lo que se imitó del estilo:** una idea por pantalla; la palabra grande entra borrosa y se clava; círculos que se abren en cada golpe; líneas que se dibujan solas; todo se recoloca al entrar algo nuevo; sin subtítulos, solo la palabra clave.
**El bucle:** la voz acaba en «…dependes de las ganas. Y» y el vídeo arranca con «las ganas no llegan a febrero», cortado de la misma frase grabada. El último fotograma es igual que el primero y la música da la vuelta entera.

**v2 (pedido del usuario: «no igual igual, las formas diferentes»):** se imita el ritmo y el ambiente, nunca los dibujos. Nora y Leo son dos bolas de luz con ojos que salen de partir la nuestra; cada lámina son 10 minutos; reloj de 60 rayas; año de 365 rayos; balanza. **Ojo:** los aros se hacen con rayas y se mide su centro; el arco SVG casi cerrado de la v1 salía 30 px descentrado.
