# Fase 3 · Vídeos de curiosidad con voz (desde el 11 dic 2026)

Un vídeo al día. Cuentan una historia o un dato **comprobado** y enlazan con Datum en los últimos 3 s.

## Regla 13 (tras descartar el Reel 4)
> «Un reel tiene que despertar curiosidad; la gente no hace el esfuerzo de leer.»

```
 la VOZ cuenta la historia            → ElevenLabs, Jaime, ×1,08 y sin silencios largos
 en pantalla, 1–2 palabras GRANDES    → sincronizadas con la voz
 PREGUNTA al principio, respuesta al final
 algo cambia cada segundo             → dibujos animados, no capturas
 Datum solo al final                  → logo + «Apúntate gratis · enlace en la bio»
```

## Cómo se hacen
1. Guion de 25–30 s → voz en ElevenLabs (`eleven_v4`, voz Jaime, **1 generación**: ~450 caracteres).
2. `python3 voz.py X_raw.mp3 X_voz.wav 1.08 "a-b,c-d"` quita silencios y acelera.
3. `X.html` usa `comun.js` + `base.css`. Los tiempos van en segundos de la voz **original**; `m()` los convierte.
4. Efectos en `X.events`. Desde la carpeta `reels`: `./fase3/build.sh X duración Salida.mp4`.

## Vídeos hechos

| Vídeo | Gancho (segundo 0) | Fuente |
|---|---|---|
| `Reto-casi-nadie-llega.mp4` 28 s | cronómetro gigante «0,00» + «CASI NADIE LLEGA AL FINAL». Dice «ya llevas 15 s» justo en el segundo 15 | Mito de los 8 s del pez: no sale del informe de Microsoft (2015); desmentido por BBC (2017) |
| `Sueno-6-horas.mp4` 27 s | reloj «6 h» + «¿DUERMES 6 HORAS?» → «PARA.» | Van Dongen et al. 2003, *Sleep* 26(2):117 |
| `Cafe-547-euros.mp4` 24,6 s | taza con etiqueta «547 €» | cálculo: 1,50 € × 365 = 547,50 €; ×10 = 5.475 € |
| `Franklin-primera-app.mp4` 27,8 s | móvil con hábitos → «HACE CASI 300 AÑOS» | Autobiografía de Franklin (13 virtudes, tabla semanal, puntos negros) |
| `Comida-apuntar-doble.mp4` 25,8 s | libreta de comidas + «×2» | Hollis et al. 2008, *Am J Prev Med* 35(2):118 (~1.700 personas; quien apuntaba a diario perdió el doble) |
| `Frase-falsa-Drucker.mp4` 26,8 s | cita «Lo que no se mide…» → sello FALSA | Drucker Institute (2013): Drucker nunca dijo «what gets measured gets managed» |

## Voz de pago (11 dic 2026)
Las 6 voces se rehicieron con ElevenLabs **Starter** (el plan gratis no permite uso comercial). Mismo guion, voz y modelo.
`rehacer_voz.py` empareja palabra a palabra la voz vieja y la nueva, recalcula los cortes de silencio (pausas de más
de 0,45 s se dejan en 0,3 s) y mueve todos los tiempos (`m(...)`, `data-t`, `.events`). En el Reto, «ya llevas quince
segundos» sigue cayendo en el segundo 15,2 del vídeo. Duraciones nuevas: Reto 27,3 s · Sueño 26,2 · Franklin 26,0 ·
Café 24,1 · Comida 24,8 · Frase 25,2. Registro de voces: `docs/marketing/voces.md`.

## Primer segundo en movimiento (11 dic, tras revisar lo aprendido)
El primer segundo de Sueño, Café, Franklin, Comida y Frase era una imagen quieta. Ahora:
- **Todos**: `hookCam()` (en `comun.js`): el dibujo entra cerca con un golpe y se va acercando despacio.
- **Sueño**: el despertador suena (vibra a golpes con ondas) y el arco de 6 h se rellena.
- **Café**: la etiqueta sube de 1,50 € a 547 € mientras se balancea.
- **Franklin**: un dedo va marcando hábitos uno a uno en el móvil.
- **Comida**: las comidas se escriben a toda prisa y el ×2 late.
- **Frase**: contador «×1 → ×1.000» y la sombra del sello FALSA acercándose.
Misma voz (sin gastar ElevenLabs). Sonidos nuevos en los `.events`.

## ~~«¿Quién sigue estudiando el día 66?»~~ (`dia66.html`) — ❌ descartado 12 dic: parece un anuncio
Carrera de eliminación (idea sacada del reel viral «Who still gets up at 4:30?», ver `referencias.md`; **el dibujo es nuestro**).
5 carriles con rachas de puntos como en Datum: MOTIVACIÓN cae el día 4, TALENTO el 13, FUERZA DE VOLUNTAD el 31,
ÚLTIMO MINUTO duerme hasta el 64 y despierta en pánico, CONSTANCIA llega al 66. Final: «La motivación se va. La constancia se queda.» → Datum.
Es una **dramatización** (no dice que sea un dato). Sonidos: `dia66.events` se genera desde la página (`window.EVENTS()`); la «voz» es silencio.

## Los 5 pasos aplicados (12 dic 2026)
Receta de @tuanle (ver `referencias.md`): **Antes → Rotura → Subida → Giro → Aterrizaje**. Así quedan los vídeos por subir:

| Vídeo | 1 Antes | 2 Rotura (≤2 s) | 3 Subida | 4 Giro (Datum = ayuda) | 5 Aterrizaje |
|---|---|---|---|---|---|
| Sueño | «duermo 6 h y estoy bien» | «Si duermes 6 h, para» + despertador | 6 h → como sin dormir → **y ni lo notaban** | apuntar tu sueño | «cómo te cambia el día» |
| Café | 1,50 € no es nada | etiqueta que sube a 547 € | 547 € → 5.475 € → se va de uno en uno | ver tus gastos | **«tú decides»** |
| Franklin | sin móvil, sin apps | «Un chaval de 20 años se inventó una app de hábitos» (ya en el seg. 1; «hace 300 años» va en pantalla) | libreta → 13 virtudes → puntos negros → **billete de 100 $** | Datum te hace la tabla | tabla llena |
| ~~Día 66~~ (descartado) | todos empiezan igual | 5 estudiantes, contador en marcha | caen el 4, 13, 31… y Último Minuto despierta el 64 | racha (Datum) | **«La constancia se queda»** se queda en pantalla |
| Comida | «hay que hacer dieta» | «apuntar = el doble» | estudio → el doble → ¿por qué? → lo ves y cambias | apuntar tu día | «sin fuerza de voluntad, con datos» |
| Frase | la frase que todos repiten | sello **FALSA** | Drucker nunca la dijo → nadie sabe de quién es → **pero funciona** | mirar tu vida | «mira tu vida» |
| Reel 2 v3 | «21 días y ya» | racha de 21 que se rompe: MENTIRA | 21 → 66 de media → cuándo fallas | — | «Pronto» |

Cambios hechos (sin gastar ElevenLabs):
- **Final corto:** el vídeo acaba ~0,6 s después de la última palabra (antes había 1,3–2,9 s de logo). El sonido se apaga suave.
- **Día 66:** dura 14,6 s (antes 16,5). La frase «La motivación se va. La constancia se queda.» ya no desaparece: se queda junto al logo hasta el final.
- **Pies de foto:** todos piden un comentario concreto (con el Reto, eso dio 8 comentarios en 1 h).
- Duraciones nuevas: Sueño 25,2 · Café 22,9 · Franklin 25,0 · Día 66 14,6 · Comida 23,9 · Frase 24,6 · Reel 2 v3 46,8 s.

## Pies de foto (copiar y pegar)

~~**Día 66**~~ (descartado) — `¿Quién llega? 👀 Comenta qué personaje eres tú. #estudiar #habitos #constancia #motivacion #fyp`


**Reto** — `Casi nadie llega al final. ¿Tú sí? ⏱️ Si llegas, comenta «llegué». (Spoiler: lo de la atención del pez es mentira.) #curiosidades #atencion #habitos #fyp`

**Sueño** — `Si duermes 6 horas, esto va por ti 😴 Un estudio de 2003 lo comprobó… y nadie lo notaba. Comenta cuántas horas duermes tú 👇 #sueño #dormir #salud #curiosidades #fyp`

**Café** — `Tu café de cada día cuesta 547 € al año ☕ No es el café, es no verlo. Comenta tu «café»: ese gasto pequeño que repites cada día 👇 #ahorro #dinero #finanzaspersonales #fyp`

**Franklin** — `La primera app de hábitos tiene casi 300 años 📓 Benjamin Franklin apuntaba sus fallos con puntitos negros. ¿Qué hábito apuntarías tú en su tabla? Comenta 1 👇 #historia #habitos #curiosidades #productividad #fyp`

**Comida** — `Apuntar lo que comes = perder el doble 📝 No es una dieta: es ver lo que haces. Estudio con ~1.700 personas. ¿Te lo crees? Comenta sí o no 👇 #salud #habitos #nutricion #curiosidades #fyp`

**Frase** — `Esta frase la has oído mil veces… y es falsa ❌ Pero la idea funciona. ¿Qué otra frase famosa crees que es falsa? 👇 #curiosidades #productividad #mitos #fyp`

**Reel 2 v3** (sáb 19) — `No son 21 días. Nunca lo fueron 🧠 De media son 66 (University College London, 2009). ¿Cuántos días llevas tú con tu hábito? Comenta tu número 👇 #habitos #66dias #psicologia #productividad #fyp`

En todos: añadir al final «👉 Datum, gratis: enlace en la bio». Sin enlaces en el texto (TikTok/IG los esconden).

## Próximos guiones (sin voz todavía)
- **29 dic · «¿Por qué empiezas siempre en lunes?»** — «efecto nuevo comienzo» (Dai, Milkman y Riis, 2014, *Management Science*): la gente empieza más en lunes, cumpleaños y 1 de enero. Gancho: calendario con todos los lunes en rojo. Final: «este 1 de enero, que no sea solo un lunes más».
- **1 ene · «1 % mejor cada día»** — 1,01³⁶⁵ ≈ 37,8 y 0,99³⁶⁵ ≈ 0,03. Gancho: dos líneas que salen del mismo punto y se separan. Final: el nivel de Datum subiendo.
- **Reserva · ciclismo británico** — «mejoras marginales» de Brailsford (almohadas propias, lavarse bien las manos…) y Wiggins, primer británico en ganar el Tour (2012). Ojo: el equipo tuvo polémicas; centrarse en la idea, no en el equipo.
- Ideas nuevas según los datos: si el **reto** funciona → más vídeos «desafío»; si funciona el de **café** → serie «cuánto te cuesta…» (tabaco, suscripciones, delivery).

Voz: quedan ~4.400 caracteres de ElevenLabs hasta el **10 ene 2027** (≈ 9 vídeos).
