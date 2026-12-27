# Serie «Botones» · estilo Rimu «7:00» con los botones de Konsta
El usuario vio la prueba el 27 dic: «Es increíble. Crea 3 más así» (uno que empiece por «Todo en una app» y otro por «Esta es tu oportunidad, quedan menos de 50 plazas gratis»).
Estado: **los cuatro terminados con voz y enseñados. Falta su «sí» para programar.** Solo está montada la versión de Instagram; las de TikTok y YouTube se montan con `monta_vivo.sh` al aprobar.
Propuesta: 4 ene 13:00 Todo en una app · 17:00 50 plazas · 5 ene 13:00 Tu día · 17:00 Luna.

| Vídeo | Archivo | Corte |
|---|---|---|
| Todo en una app | `entregas/Botones-Todo-en-una-app.mp4` | 28.54 |
| 50 plazas | `entregas/Botones-50-plazas.mp4` | 27.13 |
| Tu día se te escapa | `entregas/Botones-Tu-dia.mp4` | 26.65 |
| La luna no se llena | `entregas/Botones-Luna.mp4` | 24.97 |

## Guiones (una sola voz)
**Todo en una app.** Tu agenda. Tu dinero. Tus hábitos. Tus horas de sueño. Lo que estudias. Cinco botones… y uno en medio. ¿Qué hace el del medio? [silencio] Le pone nota a tu día. Duermes, y sube. Estudias, y sube. Cumples un hábito, y sube. ¿Qué nota tendría hoy el tuyo? Envíaselo a quien tiene una app para cada cosa.

**50 plazas.** Esta es tu oportunidad. Quedan menos de cincuenta plazas gratis. ¿Gratis, para qué? Para esto. Tu agenda, tu dinero, tus hábitos y tu sueño, en una sola app. ¿Y cuánto dura lo gratis? ¿Una semana? ¿Un mes? [silencio] Para siempre. Pero solo para los cincuenta primeros. Después, esa puerta se cierra. Envíaselo a quien siempre llega tarde.

**Tu día.** ¿Por qué tu día se te escapa? Crees que te falta tiempo. Pero mira dónde lo tienes. El gimnasio, en la cabeza. La clase, en una foto. La factura, en el correo. ¿Y el café de ayer? En ningún sitio. No te falta tiempo. ¿Qué te falta? [silencio] Un solo sitio. Lo apuntas. Lo haces. Y tu día se llena. Envíaselo a quien vive en cinco apps.

**Luna.** ¿Por qué tu luna no se llena? Querías dormir siete horas. Anoche fueron seis. Bah, una hora no es nada. Martes, otra. Miércoles, otra. Jueves, otra. ¿Cuánto te falta el domingo? [silencio] Siete horas. Una noche entera. Esta noche, llénala. Envíaselo a quien dice: «yo con seis horas voy sobrado».

## Verdad
- Nota: +15 sueño, +25 estudio y +10 un hábito (de cuatro) son los pesos de serie de `src/state/dayscore.js`.
- Luna: 1 h × 7 noches = 7 h. Es una suma, no un consejo médico ni un estudio.
- **50 plazas caduca**: al llenarse, quitarlo o no publicarlo el mismo día. Las 3 plazas apagadas son las 3 que se sabían cogidas el 27 dic.
- «Todo en una app» y «50 plazas» no abren con «¿Por qué…?» porque lo pidió el usuario; la pregunta llega dentro.

## Técnica aprendida de Rimu (no se copian sus planos)
Una cosa se convierte en la siguiente · letras que caen con la voz · fondo negro/claro que cambia con el color del botón · botones de uno en uno y luego en tromba · final = primera imagen.

`reels/porque/botones.js` es la caja de piezas (botón, píldora, cristal, cifras de puntos, orbe, luna, móvil, texto con la voz). Necesita al lado `orb_app.txt` (= `src/ui/halo/orb.js`) y `luna_app.txt` (= `src/ui/halo/moon.js` con `N = 760`). `corta.py` mete silencios en la voz y da los tiempos (`tm_*.json`).
