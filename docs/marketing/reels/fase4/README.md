# Fase 4 · reto + dato + la app en el giro (desde el 12 dic 2026)

Junta todo lo aprendido (`../../aprendido.md`): pregunta directa al que mira desde el fotograma 0, dato real con fuente,
subida de tensión, **la app solo en el giro** (capturas reales, «datos de ejemplo»), final corto y pedir un comentario concreto.

## «¿Cuántos días has entrenado este mes?» (`entreno.html`, 32,8 s, voz de Jaime ×1,1)
**v2 (12 dic):** añadida la promesa (bucle abierto): «Guárdalo. Al final te digo si es real… y el truco para saberlo en 2 segundos» + etiqueta «🔒 AL FINAL: EL TRUCO» con barra que se llena y se abre (🔓) cuando llega. El truco: «apúntalo en el momento, no a final de mes» (sirve aunque no uses la app).
1. Antes/Rotura: calendario de diciembre que parpadea con un «14?» que no se decide (la memoria adivinando).
2. Subida: 20 personas → la mitad dice «sí» (50 %) → pasa un medidor → se van apagando → **1 de cada 20** (< 5 %).
3. Giro: «No mentían: la memoria redondea» (5 → 12) → Datum marca «Entrenar 45 min» en un toque → racha de 14 días.
3b. Pago de la promesa: «tu número, seguramente, también» → 🔓 el truco: el calendario se marca día a día en el momento.
4. Aterrizaje: «Comenta tu número 👇» + Datum pequeño + botón.
Fuente: Troiano et al. (2008), *Medicine & Science in Sports & Exercise* 40(1): con acelerómetro, menos del 5 % de los adultos
llega a la actividad recomendada; en las encuestas, cerca de la mitad dice que sí.
Montar: `bash fase4/build.sh entreno 32.8 Entreno-cuantos-dias.mp4` (desde `reels`).

**Pie de foto** — `Rápido, sin mirar: ¿cuántos días has entrenado este mes? Guárdalo… al final te digo si es real 👀 Comenta tu número 👇 #gym #habitos #ejercicio #motivacion #fyp`
**YouTube** — título `¿Cuántos días has entrenado este mes? (Tu memoria te miente) #shorts`

## «Este eres tú… el jueves la cagas» (`jueves.html`, 25,2 s, voz ×1,15) — idea del usuario
**Estética nueva**: monigote (stickman) dibujado en canvas, fondo papel claro, trazo negro, toques naranja/rojo/verde.
- 0 s: contador real **«ERROR EN 16,13»** que baja hasta 0,00 justo cuando sale el sello ERROR (seg. 16,1). Tic-tac cada segundo, más rápido en los 3 últimos.
- Historia: en la cama deslizando (cuerpos, dinero, éxito) → «esta semana empieza mi cambio» → lunes/martes/miércoles (semana L-M-X ✓, barra de energía que baja) → jueves al sofá con nube: «hoy descanso» → ERROR (pantalla congelada + temblor).
- Promesa: «🔒 EL PORQUÉ: AL FINAL». (La rueda del bucle y el dato del estudio se quitaron al recortar: el vídeo era demasiado largo.)
- **Zona segura de TikTok**: nada arriba de y≈250 (pestañas), a la derecha de x≈900 (botones ❤️💬↗) ni abajo de y≈1480 (pie de foto). Contador a y 380; textos a 1300.
- Giro (dato real): ERROR tachado → «DESCANSAR ✓»: saltarse un día no rompe un hábito (Lally et al., 2009, UCL). El problema: no ves lo que llevas (3 días = «0») → 🔓 «PORQUE NO LO VES».
- Final: el monigote mira el móvil (Datum dibujado, no captura): racha 3 → jueves 💤 → racha 4 «la racha sigue» → «¿Qué día lo dejas tú? Comenta 👇» + Datum pequeño.
Montar: `bash fase4/build.sh jueves 25.2 Jueves-la-cagas.mp4`.

**Pie de foto** — `Te ha pasado. Lunes a tope… y el jueves 🫠 ¿Qué día lo dejas tú? Comenta 👇 #habitos #gym #motivacion #disciplina #fyp`
**YouTube** — `Este eres tú el jueves 🫠 #shorts`

## «La mayoría lo deja el día 3» (`dia3.html`, 23,1 s, voz ×1,12) — sale de la búsqueda de vídeos atípicos
- Dos monigotes: **A** (gris, con muchas ganas 🔥) y **B** (naranja, menos ganas). Barra «GANAS» encima de cada uno.
- Arriba: «🏁 ¿QUIÉN LLEGA AL DÍA 30?» (promesa) → contador «DÍA 1/30, 2, 3…».
- Día 3: A al sofá («hoy no»). B igual de cansado, pero mira el móvil: Datum con racha de 2 → 3 días.
- Día 10 → 30: A sigue en el sofá (gris, telaraña); B levanta pesas y crece.
- Cierre: «Las ganas se acaban. Lo apuntado, no.» + «Mándaselo a quien siempre empieza el lunes» + Datum.
- Zona segura de TikTok respetada (contador a y 380, textos a 1300).
Montar: `bash fase4/build.sh dia3 23.1 Dia3-quien-llega.mp4`.

**Pie de foto** — `¿Eres A o B? 👀 Mándaselo a ese amigo que siempre empieza el lunes 📩 #habitos #gym #disciplina #motivacion #fyp`
**YouTube** — `Solo uno llega al día 30 👀 #shorts`

## «Mismo 1 de enero: ¿arriba o abajo?» (`enero.html`, 23,1 s, voz ×1,12) — 2ª búsqueda de vídeos atípicos
- Pantalla partida. **ARRIBA**: va a por todo (gym ×5, dieta, leer) → semana 2 agotado → semana 3 lo deja → febrero: «en septiembre empiezo».
- **ABAJO**: solo una cosa, leer 10 min, y la apunta en Datum → 7 → 21 → 35 días, «le sale solo».
- En el centro, la fecha (1 de enero, semana 2, semana 3, febrero). Cierre: «¿ARRIBA O ABAJO? COMENTA 👇».
Montar: `bash fase4/build.sh enero 23.1 Enero-arriba-o-abajo.mp4`.

**Pie de foto** — `Mismo 1 de enero, mismo propósito. ¿Arriba o abajo? 👇 Sé sincero 😅 #propositos #añonuevo #habitos #disciplina #fyp`
**YouTube** — `Mismo propósito, distinto final 👀 #shorts`

## «Una persona que no hace la cama…» (`cama.html`, 20,4 s, voz ×1,1) — gancho de 3 vídeos atípicos
- Reloj arriba (07:00 → 08:00 → 18:00 → 23:00). Abajo, 5 fichas de dominó del día: 🛏️ ☕ 🏋️ 📖 🌙.
- Día 1: deja la cama deshecha → cada ficha se queda de pie con ✕ → 23:00 «hoy no he hecho nada».
- El mismo día otra vez: hace la cama (2 min, 07:02) → la primera ficha cae y tumba a todas (✓ naranja).
- Cierre: «No es la cama. Es empezar el día ganando una.» + «¿Tú la has hecho hoy? Comenta 👇» + Datum.
- Cuidado con el dato: no decimos que hacer la cama «cause» éxito (es psicología popular). Solo la idea de la primera victoria.
Montar: `bash fase4/build.sh cama 20.4 Cama-domino.mp4`.

**Pie de foto** — `No es la cama. Es la primera ficha 🛏️➡️💥 ¿La has hecho hoy? Sí o no 👇 #habitos #rutina #disciplina #productividad #fyp`
**YouTube** — `Una persona que no hace la cama… 🛏️ #shorts`

## Carrusel 1 «5 señales de que vas a dejar el gym este mes» (`carrusel1.html`, 7 fotos)
- Formato nuevo: **fotos que se deslizan** (modo foto de TikTok / carrusel de IG). Sin voz → no gasta letras de ElevenLabs.
- 1 portada (gancho + «la 4 la hace casi todo el mundo») · 5 señales (problema → «Mejor: …») · 1 cierre (comenta + guarda).
- Fotos en `entregas/carrusel1-gym/01.jpg`…`07.jpg` (1080×1920).
- Exportar de nuevo: `AT=1,2,3,4,5,6,7 node render.cjs fase4/carrusel1.html 7 x.mp4` → `at_fase4/carrusel1_N.jpg`.
- TikTok: «+» → Subir → elegir las 7 **en orden** → poner un sonido en tendencia bajo (volumen bajo).
- Instagram: «+» → Publicación → icono de varias fotos → las 7 en orden → en el recorte elige «original» (si no, recorta a 4:5).

**Pie de foto** — `¿Cuántas tienes? Sé sincero 👇 Guárdalo para cuando te entren ganas de dejarlo 💾 #gym #habitos #motivacion #disciplina #fyp`

## Carrusel «winter arc» estilo Pinterest (`winter1.html`, 7 fotos) — sustituye al carrusel 1
- El usuario pidió algo más *aesthetic* (Pinterest, «winter arc»). Mismo contenido (5 señales), estilo nuevo:
  foto real a pantalla completa, desaturada y fría, con grano; letra Cormorant Garamond (gratis, `fonts/`) + Inter; minúsculas.
- Fotos: las hace el usuario con el iPhone → `fotos/winter1/01.jpg`…`07.jpg`. Si falta una, sale un fondo de prueba.
  1 ventana oscura / gym de noche · 2 zapatillas junto a la puerta · 3 sofá, manta y móvil · 4 despertador a oscuras ·
  5 café humeante junto a la ventana · 6 libreta o móvil con la racha · 7 calle de noche / vaho en el frío.
  **Regla:** lo bonito en la mitad de arriba; la de abajo (texto) tranquila y oscura.
- Exportar: `AT=1,2,3,4,5,6,7 node render.cjs fase4/winter1.html 7 x.mp4` → `at_fase4/winter1_N.jpg`.

**Pie de foto** — `tu winter arc no se gana en enero. se gana hoy. ¿cuántas tienes? 👇 guárdalo 💾 #winterarc #gym #habitos #disciplina #fyp`

## A contra B nº 1 «El móvil al despertar» (`movil.html`, 21,2 s, voz ×1,12) — elegida por el usuario (13 dic)
- Dos monigotes en la cama, mismo despertador (07:00 sonando arriba, que luego se parte en un reloj para cada uno).
- **A** coge el móvil (luz azul en la cara) → vídeo, otro, y otro (tarjetas que se amontonan) → su reloj corre a 07:40 (rojo) → se levanta agobiado, con nube de lluvia.
- **B** lanza el móvil lejos → agua 💧, luz ☀️ (la ventana se hace de día), cama hecha 🛏️ (manta naranja lisa) → reloj 07:10 en verde.
- Cierre: «Mismo despertador. Distinto día.» → «¿A o B?» → «Mándaselo a quien mira el móvil antes de abrir los ojos 📩» + Datum.
- Mientras habla uno, el otro se queda apagado (transparente). Zona segura de TikTok respetada.
Montar: `bash fase4/build.sh movil 21.2 AcB1-movil-al-despertar.mp4`.

**Pie de foto (Instagram)** — `Mismo despertador. Distinto día. ¿Eres A o B? 👀 Mándaselo a quien mira el móvil antes de abrir los ojos 📩 #habitos #rutina #mañana #disciplina #productividad`
**TikTok** — `¿Eres A o B? 👀 Sé sincero #habitos #rutinademañana #disciplina #fyp`
**YouTube** — título `Los primeros 10 minutos deciden tu día ⏰ #shorts`

## A contra B nº 2 «Gym 2 h vs 20 min ×4» (`gym.html`, 20,6 s, voz ×1,15)
- Arranca ya con acción (lo aprendido el 15 dic): fotograma 0 = A levantando pesas a toda velocidad, sudando, «A: 2 HORAS».
- Arriba: «🏆 ¿QUIÉN GANA? META: MARZO» → LUNES → MARTES → SÁBADO (rojo cuando lo deja) → SEMANA 2…11 → MARZO 🏆.
- Barra «FUERZA» de cada uno: A sube, cae con las agujetas y se queda a cero; B sube poco a poco hasta llenarse.
- A: agujetas (rayas rojas, tiembla) → vuelve el sábado → al sofá con telarañas. B: 20 min siempre, calendario 4 de 7 ✓, crece en marzo.
- Cierre: «No gana el que más entrena. Gana el que no falla.» → «¿A o B?» → «Mándaselo a tu compañero de gym 📩».
Montar: `bash fase4/build.sh gym 20.6 AcB2-gym-2h-vs-20min.mp4`.

**Instagram** — `No gana el que más entrena. Gana el que no falla 🏋️ ¿Eres A o B? Mándaselo a tu compañero de gym 📩 👉 Datum, gratis: enlace en la bio #gym #habitos #disciplina #entrenamiento`
**TikTok** — `¿Eres A o B? 🏋️ Sé sincero #gym #gymtok #disciplina #fyp`
**YouTube** — `2 horas vs 20 minutos: ¿quién gana en marzo? 🏋️ #shorts`
- **YouTube** no admite carruseles → `entregas/Carrusel-winter-arc-Short.mp4` (21,6 s): las 7 fotos con zoom lento y fundidos, sin sonido (la música se pone en la app de YouTube). Título: `5 señales de que tu winter arc no llega a enero ❄️ #shorts`.

## A contra B nº 3 «50 libros vs 10 páginas» (`libros.html`, 19,6 s, voz ×1,15)
- Fotograma 0: A pasando páginas a lo loco (ojos de estrella) y «A: 50 LIBROS ESTE AÑO»; arriba «📚 ¿QUIÉN LEE MÁS? EN UN AÑO».
- Contador de meses: ENERO → FEBRERO (rojo: atascado en la pág. 40, cambia el libro por el móvil) → A al sofá con telarañas.
- B lee siempre igual; su pila de libros crece de 0 a 12 y el contador de páginas sube hasta 3.650 (10 × 365) → DICIEMBRE 🏆.
- Cuentas: 3.650 páginas ÷ ~300 por libro ≈ 12 libros.
Montar: `bash fase4/build.sh libros 19.6 AcB3-50-libros-vs-10-paginas.mp4`.

**Instagram** — `No gana el que más promete. Gana el que no para 📚 ¿Eres A o B? Guárdalo para tus propósitos 💾 👉 Datum, gratis: enlace en la bio #lectura #habitos #propositos #libros`
**TikTok** — `¿Eres A o B? 📚 Sé sincero #booktok #lectura #habitos #fyp`
**YouTube** — `50 libros vs 10 páginas al día: ¿quién lee más? 📚 #shorts`


## 🆕 Estilo «Cristal» (desde el 18 dic) — los reels se parecen a la app
El usuario veía los reels «extremadamente simples». Desde ahora copian el **Diseño nuevo** de la app
(`docs/app/diseno-movimiento.md` y maquetas `hoy-nueva.html`, `fondos.html`):

| De la app | En el reel |
|---|---|
| Fondo **Cristal**: negro con manchas rojo, azul y morado | igual, moviéndose despacio (+ grano fino) |
| Letra con serifa (Newsreader / New York) y cursiva para lo importante | titulares grandes, palabra a palabra en cascada |
| Tarjetas de cristal esmerilado con icono de color | cada personaje (A y B) es **un hábito de la app** |
| El hábito se llena de color, se tacha a lápiz y sale la pastilla 🔥 racha | lo que hace B |
| Tira de la semana con el día en rojo | el reloj del vídeo (semanas que pasan) |
| Aros de la nota y números que ruedan | marcador final A contra B |
| Barra flotante Hoy · ＋ · … | cierre con «Datum.» |

Así **se enseña la app sin que parezca un anuncio**: lo que se ve son sus piezas reales.
Fuentes en `fase4/fonts/` (Newsreader e Inter Tight, gratis, licencia OFL). Plantilla: `fase4/lunes.html`.

## A contra B nº 4 «el lunes empiezo» (vie 18, 19:30) · estilo Cristal
`entregas/AcB4-el-lunes-empiezo.mp4` (17 s, voz ×1.1). A: «el lunes empiezo» → «mejor el que viene» × 12 semanas → 0 días.
B: empieza hoy, domingo, 5 minutos → la racha rueda hasta 🔥 84 días. Cierre: Moke (icono + nombre) + barra de la app (cambiado de Datum a Moke el 22 dic).
Montar: `bash fase4/build.sh lunes 17 AcB4-el-lunes-empiezo.mp4`.

**Instagram** — `El mejor lunes para empezar es hoy 🗓️ ¿Eres A o B? Mándaselo a quien lleva 3 años empezando el lunes 👀 👉 Datum, gratis: enlace en la bio #habitos #motivacion #disciplina #propositos`
**TikTok** — `¿Eres A o B? Sé sincero 🗓️ #habitos #motivacion #disciplina #fyp`
**YouTube** — `«El lunes empiezo» vs empezar hoy: 12 semanas después 🗓️ #shorts`
