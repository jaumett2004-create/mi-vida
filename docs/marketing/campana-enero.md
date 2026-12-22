# Campaña de enero · «Ponle nota»

**28 dic 2026 – 31 ene 2027.** Meta: llenar las **100 plazas de Fundador**. Se mide en apuntados por enlace (/tt, /ig, /yt), no en visitas.
Mensaje: **no hace falta un día perfecto**.

## El protagonista: el orbe que habla (idea del usuario)
En la app cada día es un orbe con su nota. En los vídeos ese orbe **es tu día**: cara de puntitos (como los números de Moke), voz y carácter.
- **Martes** (rojo, voz Anselmo): fanfarrón, todo o nada. **Miércoles** (azul, voz Candela): tranquila, con retranca.
- Los ojos se convierten en la nota. Al final, el orbe entra en su sitio de la pantalla Hoy.
- **Sin monigotes** (pedido del usuario). Nada de rangos, monedas ni premios.
- **Las notas salen de la fórmula real** (`src/state/dayscore.js`): hábitos 40, estudio 25 (120 min), gym 20 (45 min), sueño 15 (8 h).
  5 h de sueño + 2 h de gym = **29** · hábitos 5/5, 7,5 h, 1 h de estudio y 30 min de gym = **80** · 8 h de estudio, hábitos 1/5 y 5 h = **42** · 2 h de estudio, 4/5 y 8 h = **72** · hábitos 2/5 y 4 h de sueño = **24**.

## Series
| Serie | Qué es | Qué se pide |
|---|---|---|
| **Si tus días hablaran** (19:30) | Dos días discuten. 15–20 s | Mándaselo a alguien |
| **Ponle nota** (14:00) | Un orbe cuenta su día y adivinas el número. 8–12 s | Comenta el número |
| **Historias reales** (19:30, idea del usuario) | El orbe presenta una historia verdadera con intriga hasta el final. ~20 s | Mándaselo a alguien |
| **El día después** | Un orbe vacío (fallaste) y el siguiente lo anima | Guárdalo |

## Historias reales: reglas y lista
- **Primero el guion, y el usuario lo aprueba.** Solo después se graba voz y vídeo (pedido del usuario, 22 dic).
- La primera frase dura **menos de 3 s**. Nada de presentaciones largas. La respuesta llega pasado el 70 % del vídeo.
- Justo después de la primera frase, una que prometa la sorpresa, del tipo «Y no te esperas el porqué» (idea del usuario), con el orbe en primer plano.
- Todo comprobable y con fuente. Si algo suena peor de lo que fue, se aclara en pantalla.
1. **222 millones con un dedo** (sueño) · ✅ hecho y **aprobado por el usuario** (falta elegir fecha) · `entregas/Historia1-222-millones.mp4`. Banco alemán, abril de 2012; se supo en junio de 2013 por el juicio. 62,40 € → 222.222.222,22 €. [CNN](https://money.cnn.com/2013/06/11/news/world/bank-error-napping/index.html) · [NBC](https://www.nbcnews.com/business/business-news/clerks-keyboard-snooze-nearly-breaks-bank-flna6c10282727). El banco lo corrigió: decir «movió», nunca «perdió». La compañera despedida fue readmitida.
2. **El conserje de los 8 millones** (dinero) · guion propuesto en [`guiones/historia2-conserje.md`](guiones/historia2-conserje.md) · [CNBC](https://www.cnbc.com/amp/2016/08/29/janitor-secretly-amassed-an-8-million-fortune.html)
3. **7.002 bitcoins y un papel perdido** (todo en un sitio) · sin guion · comprobar cómo está hoy · [Cointelegraph](https://cointelegraph.com/news/recovery-firm-cracking-ripple-cto-bitcoin-hard-drive)
4. **El hombre que partió una montaña** (hábitos, 22 años) · ❌ imagen rechazada por el usuario («muy cutre»), NO publicar; propuesto rehacerla en el cuarto del orbe · `entregas/Historia4-montana.mp4` · guion en [`guiones/historia4-montana.md`](guiones/historia4-montana.md) · [Wikipedia](https://en.wikipedia.org/wiki/Dashrath_Manjhi)
5. **El boleto de los 3 millones** (fechas y avisos) · ✅ hecho y aprobado (falta elegir fecha) · `entregas/Historia3-boleto.mp4` · guion en [`guiones/historia3-boleto.md`](guiones/historia3-boleto.md)

**Aparte, «¿Te enseño mi casa?»** (idea del usuario): el orbe viaja por las pestañas de la app · versión 1 rechazada (muy rápida, no da ganas de usar la app); versión 2 hecha, falta que el usuario la vea · `entregas/Casa-del-orbe-v2.mp4` · guion en [`guiones/casa-del-orbe.md`](guiones/casa-del-orbe.md)

## Fases
1. **23–27 dic**: retocar el piloto, nombre Moke en las redes.
2. **28–30 dic · Probar**: tres vídeos con tres arranques distintos.
3. **31 dic–6 ene · «El año empieza en viernes»**: el 1 de enero cae en viernes y casi todos dirán «el lunes».
4. **7–14 ene · «Que no te pille el 12»**: día en que más se abandona según Strava (segundo martes de enero).
5. **15–31 ene**: exámenes, y opiniones reales de Fundadores (solo con permiso).

## Primeros diez días
| Día | 19:30 | 14:00 |
|---|---|---|
| lun 28 | Martes contra Miércoles (29 y 80), el piloto | Ponle nota: un lunes cualquiera |
| mar 29 | Jueves estudió 8 h; Viernes, 2 h y a dormir (42 y 72) | Ponle nota: tarde de móvil |
| mié 30 | Un lunes de 100 presume ante seis días de 60 | Ponle nota: «mañana empiezo» |
| jue 31 | «El año empieza en viernes» | Carrusel: 5 propósitos que sí caben en un día |
| vie 1 | Viernes 1 empieza con un 24, orgullosísimo | Ponle nota: tu 1 de enero |
| sáb 2 | Viernes 1 discute con «el lunes empiezo» | Carrusel: cómo salvar un día malo |
| dom 3 | «Mañana empiezo», otra vez | Ponle nota: un domingo de sofá |
| lun 4 | Lunes llega el último | Ponle nota: el lunes perfecto |
| mar 5 | Fallas un día. ¿Y ahora qué? | Ponle nota: noche de Reyes |
| mié 6 | Regálate un día normal | Carrusel: Moke en 5 pantallas |

## Además de los vídeos (gratis)
- **3 mensajes al día** del usuario a gente conocida, uno a uno. **1 publicación útil a la semana** en una comunidad, según sus normas.

## Cómo se decide
- Vídeo bueno en IG: ≥ 60 % visto y < 35 % lo salta («Día 3»: 68 % y 29,5 %). Cada domingo, capturas del usuario; no se gastan créditos.
- Tres seguidos por debajo → se cambia. **El estilo 3D no está probado**: lo que ganó hasta ahora eran dibujos sencillos.
- Unas 2.000 visitas por vídeo × 50 ≈ 100.000 → haría falta 1 apuntado por cada 1.000. No sabemos aún si se cumple.

## Fuentes (leídas en resúmenes de búsqueda, no los estudios completos)
[Buffer IG](https://buffer.com/resources//instagram-algorithms/) · [Buffer TikTok](https://buffer.com/library/tiktok-algorithm/) · [Dai, Milkman y Riis 2014](https://faculty.wharton.upenn.edu/wp-content/uploads/2014/06/Dai_Fresh_Start_2014_Mgmt_Sci.pdf) · [Strava, día del abandono](https://endurance.biz/2026/industry-news/strava-x-runna-data-pinpoints-second-tuesday-of-january-as-quitters-day/)
