# «Tú decides» · la gente elige qué mejora se hace (idea del usuario, 26 dic)
**Versión 3 (26 dic), con las maquetas de App dentro. **Guion aprobado por el usuario (26 dic: «Si. Que cumplan el examen ese de 8 pautas»)**; maquetas aprobadas por el usuario, según App.** La 1 empezaba por «Tengo una app…»: el usuario pidió adaptarla.

| Dice | Se ve | Pieza |
|---|---|---|
| ¿Por qué te bajas apps… y las borras? | Iconos lloviendo sobre un móvil gigante; frenazo; uno tiembla y cae a la papelera. Cartel «tú» | Gancho |
| A lo mejor no eres tú. | La papelera se vuelca: dentro hay miles | Giro |
| A lo mejor es que nadie te preguntó. | Los iconos se apagan; queda uno encendido, que rueda | Giro |
| Hay una que aún se está haciendo. Y lo próximo no lo decide su creador. | El icono se vuelve una moneda enorme que empieza a girar | Intriga |
| Solo cabe una cosa. A: hoy te escribes una carta. Se cierra… y dentro de un mes, la lees. | Cara A de la moneda: móvil con la maqueta `carta-futuro.html` (~7 s) | Tensión |
| B: un botón para los días malos. Lo tocas, y veinte páginas se quedan en una. Y ese día también cuenta. | Cara B: móvil con `hoy-no-puedo.html` (~8 s) | Tensión |
| ¿Y cuál va a ganar? … | La moneda frena, se tambalea, casi cae en A, casi en B | Silencio |
| Ni idea. Eso lo escribes tú. A o B. | Sigue de canto, sin caer | Respuesta |
| Envíaselo a quien se baja mil apps… y las borra todas. | La moneda acelera y vuelve a ser la lluvia de iconos | Envío y vuelta al inicio |
| Final común | Konsta | Entrar |

- La moneda **no cae nunca**: cae en el vídeo 2, con los votos reales («habéis elegido…»). Vídeo 3: ya está en la app.
- «A lo mejor» es a propósito: es una opinión, no un dato.
- Voz: **Candela, ElevenLabs** (el usuario, 26 dic: «Mi voz no, eleven labs»). Por eso habla en tercera persona. Grabada el 26 dic (`reels/porque/dec.mp3`; `voz_dec.py` abre los huecos).
- Pie: «La que más votos tenga se hace en febrero. 🗳️ ¿A, la carta, o B, el botón? ¿O falta algo? 👇»
- Título YouTube: «¿Por qué te bajas apps y las borras? 🗑️ #shorts»
- App confirma (26 dic) que las dos se pueden hacer, gratis, en iPhone y sin compartir datos. Según App, las pidió el usuario por ser más simples; sustituyen a «retar a un amigo» y «apuntar hablando». Se hace la que gane, en febrero.
- No prometer: en A, un aviso en el móvil (la carta se ve al abrir la app); en B, «nunca pierdes la racha» (hay que hacer la versión pequeña).
- **26 dic: el usuario pide dos maquetas a App** para enseñarlas en el vídeo (`docs/app/maquetas/carta-futuro.html` y `hoy-no-puedo.html`, 390 × 844, con `window.render(t)`). En la cara A y en la B se ve la maqueta dentro de un móvil. Falta su sí al guion.
- **Maquetas listas.** Duran 10 y 9 s: la versión rápida de 4 s la rechazó el usuario («No se entiende… va ultra rápido»). No acelerarlas: se recortan solo los ratos sin acción, y las frases de A y B se alargan para acompañarlas. El vídeo pasa a unos 40 s.
- Las frases de dentro de la pantalla se quitan al grabar: ya las dice la voz con su texto arriba, y dos textos a la vez no se leen.
- Que se note que se vota: carteles «A» y «B» y «aún no existe».

## Examen de las 8 pautas (vídeo 1)
| Pauta | Cómo se cumple |
|---|---|
| 1 Gancho | «¿Por qué te bajas apps… y las borras?», 7 palabras |
| 2 Giro | «A lo mejor no eres tú»: la papelera se vuelca y salen cientos |
| 3 Cadena | nadie preguntó → se está haciendo → no lo decide su creador → solo cabe una → A / B → ¿cuál gana? |
| 4 Silencio | 1 s con la moneda a punto de caer, antes de «Ni idea» |
| 5 Envío | «Envíaselo a quien se baja mil apps… y las borra todas»: vuelve la escena del principio |
| 6 Imagen | La moneda no cae nunca; al girar enseña A o B; cada parte tiene su luz |
| 7 Se entiende | Carteles «tú», «su creador», «en obras», «ese amigo», «aún no existe» |
| 8 Verdad | «A lo mejor» = opinión. El nombre Konsta se tapa en las maquetas (`maq.cjs`) y sale solo al final |
- La tarjeta final común se quedaba quieta 3,6 s (incumplía la 6): `monta_vivo.sh` hace que el planeta siga subiendo. Usarlo en los próximos vídeos.
