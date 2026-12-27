# Dos vídeos con clips reales · 3 de enero
Estado: guiones aprobados el 27 dic («Me gustan los guiones»). **Vídeos hechos: `entregas/PorQue-Gastas.mp4` (40 s) y `entregas/PorQue-Estudias.mp4` (41 s); aprobados y programados el 27 dic para el 3 ene (ver `programacion.md`).** Una sola voz (Candela). Pidió aprovechar sus clips («Aprovecha mis clips grabados también si puedes»). Clips en `../tomas.md`.

## 13:00 · ¿Por qué no sabes en qué gastas?
¿Por qué no sabes en qué gastas? Crees que es por los caprichos grandes. Pero esos los recuerdas. En una universidad alemana esperaron a los estudiantes en la cafetería. Acababan de pagar. Y les preguntaron: ¿cuánto te ha costado? Unos se acordaban mejor. Otros, peor. Y habían pagado hacía un momento. ¿Qué habían hecho distinto? … Pagar con tarjeta. Un euro cincuenta no duele. Pero un café al día son quinientos cuarenta y ocho euros al año. Apúntalo, antes de que se te olvide. Envíaselo a quien dice: «si yo no gasto nada».

Clips (6138): total del mes · «Apuntar gasto», teclado · elegir Efectivo o Banco (después de la respuesta, no antes) · línea del café, 548 € · 6121 pulgar para el cierre si hace falta. No sacar la pantalla de saldos: no aporta. Dibujado: cafetería, monedas que se apagan, ticket que se borra.
Fuente: Gafeeva, Hoelzl y Roschk, Marketing Letters 29 (2018): 496 estudiantes entrevistados justo después de pagar en cafeterías de una universidad alemana; con tarjeta (de prepago o multifunción de la universidad) se recordaba peor el importe que en efectivo. https://ideas.repec.org/a/kap/mktlet/v29y2018i1d10.1007_s11002-017-9445-2.html · https://phys.org/news/2017-11-customers-card-precise-amount-paid.html
Límites: leído en resúmenes de búsqueda; no hay porcentajes comprobados, no dar ninguno. Eran tarjetas de la universidad, no del banco. 1,50 × 365 = 547,50 (la app redondea a 548).

## 17:00 · ¿Por qué estudias tres horas y no avanzas?
¿Por qué estudias tres horas y no avanzas? Crees que te falta concentración. Pero puede ser una trampa. En un estudio, la gente aprendía palabras con tarjetas. El mismo tiempo. Dos maneras de repasar. Con una, nueve de cada diez aprendieron más. Pero después de la primera sesión les preguntaron cuál funcionaba mejor. Y la mayoría señaló la otra. ¿Cuál era la trampa? … Repetir lo mismo, seguido, una y otra vez. Parece que ya te lo sabes. Cambia de tema. Y vuelve cuando casi se te haya olvidado. Envíaselo a quien lleva toda la tarde en la misma página.

Clips: 6136 elegir asignatura y temporizador que arranca (tapar «ATPL (piloto)») · 6128 agenda, abrir «Estudiar» (para «vuelve») . Dibujado: dos montones de tarjetas, uno pequeño que gira en círculo y otro grande.
Fuente: Kornell, 2009, Applied Cognitive Psychology (doi 10.1002/acp.1537): tres experimentos; un montón grande (repaso espaciado) contra cuatro pequeños; el espaciado fue mejor para el 90 %, y tras la primera sesión el 72 % creía que era mejor el otro. https://zendy.io/title/10.1002/acp.1537 · https://www.learningandthebrain.com/blog/flashcard-strategies/
Límites: leído en el resumen y en una reseña. Los 38 % y 65 % solo salen en la reseña: no usarlos.

## Montaje
`reels/porque/gasta.js`, `repasa.js` y `noche.js` (piezas comunes). Fotogramas de los clips en `cl/` (no se guardan aquí): k = 6138 0–4,6 s · l = 6138 11,4–17,8 · m = 6138 31–35,4 · n = 6136 entero · o = 6128 12–15. Después `lote.sh gasta 35.8` / `repasa 36.8` y `monta_vivo.sh … 35.5` / `36.55`. Las cifras de los globos (3,20 €…), el 300 € y las palabras de las tarjetas son dibujos de ejemplo, no datos.

## Textos para publicar (si los aprueba)
**Gastas** · YouTube: ¿Por qué no sabes en qué gastas? 💸 #shorts · «Sin mirar la cuenta: ¿cuánto gastaste ayer? Dilo aquí 👇» · #dinero #ahorro #habitos #curiosidades #organizacion
**Estudias** · YouTube: ¿Por qué estudias tres horas y no avanzas? 📚 #shorts · «Sé sincero: ¿cuántas veces has leído hoy la misma página? 👇» · #estudiar #estudiantes #examenes #concentracion #habitos

## Descartado
Pausas cortas cada rato (Ariga y Lleras, 2011): un estudio posterior con 498 personas (Helton y Russell, 2012) se titula «Las pausas cortas pueden no mantenerte concentrado».
