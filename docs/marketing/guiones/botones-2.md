# «Botones», segunda tanda: 5 y 6 de enero
Estado: **guiones aprobados y voz grabada el 27 dic («Graba»). Vídeos montándose; falta el «sí» del usuario para programarlos.** Escenas en `docs/marketing/reels/porque/` (`torcidos.js`, `malo.js`, `solo.js`). El usuario pide vídeos que enseñen la app, sin historias que «no tienen nada que ver». Una sola voz (Candela). «…» = medio segundo de silencio. El del 5 ene 17:00 debe estar en YouTube antes de esa hora (queda 1 subida libre el 2 ene).

## 5 ene 17:00 · Días torcidos
¿Por qué hay días que salen torcidos? Crees que es mala suerte. Pero ponle una cara a cada día. Lunes, bien. Martes, mal. Miércoles, bien. Jueves, mal. Sábado, mal. ¿Qué tienen en común los malos? ¿El trabajo? No. ¿Lo que gastaste? Tampoco. Gira la última. … Esos tres días no entrenaste. ¿Y los tuyos? Igual es el sueño. O el agua. Eso solo lo saben tus días. Apunta siete, y empieza a buscar. Envíaselo a quien siempre se levanta con el pie izquierdo.

Imagen: siete caras que ruedan como fichas; las tres malas se apartan; botones que giran encima de ellas (trabajo, dinero, pesa) y solo el último encaja; final, las caras vuelven a rodar.
Verdad: ejemplo inventado. La app compara ánimo con sueño, entreno, agua, estudio, gasto y hábitos (`src/state/insights.js`): pide 7 días con ánimo y al menos 3 de cada lado, y no siempre sale algo. Es una pista, no una causa: no decir «por culpa de».

## 6 ene 13:00 · Un día malo
¿Por qué un día malo lo tira todo? Llevas doce días. Doce luces encendidas. El trece, nada. Bueno, un día. ¿Y el catorce? «Total, ya la he roto.» Tampoco. ¿Qué día se rompió de verdad? … El trece no. El catorce. Un hueco se salta. Dos ya cuestan. ¿Y si el hueco se tapara solo? Una semana sin fallar, y ganas un comodín. Fallas un día, y se gasta. La racha sigue. Envíaselo a quien lo dejó todo por un día malo.

Imagen: camino de luces; en la trece, un hueco; la persona se para y se apagan todas; se rebobina, un cubito de hielo cae en el hueco, hace de puente y sigue; final, primera luz.
Verdad: comodín por semana completa, máximo 2, se gasta solo (`src/state/game.js`). «Se rompió el catorce» es opinión («nunca falles dos veces»), no un estudio.

## 6 ene 17:00 · Tu dinero se va solo
¿Por qué tu dinero se va solo? Hoy no has comprado nada. Y aun así, has pagado. ¿A quién? A la música, once. A las series, trece. A la nube, tres. Y al gimnasio, veinticinco. ¿Es mucho? Al mes, cincuenta y dos. Ni lo notas. ¿Y al año? … Seiscientos veinticuatro euros. Ahora míralos juntos. ¿Cuál llevas un mes sin usar? Ese. Apágalo. Envíaselo a quien paga un gimnasio que no pisa.

Imagen: una moneda se escapa rodando; cada botón que toca se la traga y se enciende; los cuatro caen en una lista; «al mes» se da la vuelta y sale «al año», enorme; se apaga un botón y la moneda vuelve; final, moneda quieta que echa a rodar.
Verdad: 11 + 13 + 3 + 25 = 52; 52 × 12 = 624. Precios inventados, sin marcas. La app enseña al mes, al año y próximos cobros; **no** da de baja la suscripción (que «apágalo» no parezca eso: cartel «date de baja tú»).
