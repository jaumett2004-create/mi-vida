# d, hora, título, estilo(una frase), material satisfactorio, sonido, filas[(seg,dice,seve)], etiqueta en pantalla, pie, cuidado, fuentes
L=[]
def G(*a):L.append(dict(zip(['id','dia','hora','tit','exp','gusto','suena','filas','peq','pie','ojo','src'],a)))
T='#organizacion #habitos #estudiantes #productividad'
G('cubo','lun 28 dic','19:30','El cubo que nadie sabía resolver','El inventor del cubo de colores tardó un mes en resolver el suyo. Un solo objeto en pantalla: un cubo de cristal que gira y encaja, cada vez más rápido.','Caras de cristal que giran y encajan perfectas','Clic, clic, clic',[
('0–2,5','¡El inventor de este cubo no sabía resolverlo!','Un cubo de cristal gira en el aire. Primer clic en el segundo 0'),
('2,5–4,5','Y no te vas a creer cuánto tardó.','El orbe, muy cerca, guiña un ojo'),
('4,5–8','Lo giró para probarlo… y ya no supo volver atrás.','Los colores se mezclan, giro a giro'),
('8–10','No sabía ni si tenía solución.','El cubo se queda quieto. El orbe lo mira de cerca'),
('10–14','¿Una hora? ¿Un día? ¿Una semana?','Los giros se aceleran. El tiempo corre arriba'),
('14–16,5','Un mes entero.','Último clic: las seis caras se encienden a la vez'),
('16,5–19','Giro a giro. Como tus días.','El cubo se redondea y se convierte en el orbe con su nota. Moke')],
'Historia real · Ernő Rubik, 1974','El inventor del cubo tardó un mes en resolver el suyo. 🧊 ¿Tú lo has resuelto alguna vez? Sí o no 👇 '+T,
'Decir «un mes»: es lo que cuenta casi toda la prensa. No usar la marca ni su diseño exacto.',[('Quartz','https://qz.com/935952/it-took-the-inventor-of-the-rubiks-cube-a-month-to-solve-his-own-puzzle'),('Popular Science','https://www.popsci.com/story/science/rubiks-cube-history/')])
G('papel','mar 29 dic','19:30','Un papel hasta la Luna','Si doblas un papel por la mitad una y otra vez, el grosor se dobla. La cifra final es ridículamente pequeña. Solo hay papel, el orbe y la Luna.','Un papel que se pliega solo, limpio y exacto','El «frrip» de cada pliegue',[
('0–2,5','¡Dobla este papel y llegas a la Luna!','Una hoja brillante se pliega sola sobre la mesa'),
('2,5–4,5','Y no te vas a creer cuántas veces.','El orbe, muy cerca. Detrás, la Luna en la ventana'),
('4,5–7','Con diez, mide como tu mano.','El taco de papel crece junto al orbe'),
('7–9,5','Con veinte, como un edificio de treinta plantas.','La torre sale por la ventana'),
('9,5–12','Con treinta, llega al espacio.','La cámara sube con ella: nubes, estrellas'),
('12–14','¿Y hasta la Luna?','Silencio. El contador se borra'),
('14–16,5','Cuarenta y dos.','El papel toca la Luna. Todo se ilumina'),
('16,5–19','Lo pequeño, repetido, llega lejos.','La cámara cae de vuelta a la mesa. Moke')],
'En teoría · papel de 0,1 mm doblado siempre por la mitad','42 dobleces. Ni uno más. 🌙 (En teoría: en la vida real una estudiante llegó a 12.) ¿Cuántas habías dicho tú? 👇 '+T,
'La cuenta: 0,1 mm × 2, 42 veces = 439.805 km, y la Luna está a unos 384.000. Dejar claro «en teoría».',[('Guinness','https://www.guinnessworldrecords.com/news/2025/10/how-many-times-can-you-actually-fold-a-piece-of-paper-student-busts-myth'),('Big Think','https://bigthink.com/starts-with-a-bang/fold-paper-reach-moon/')])
G('marte','mié 30 dic','19:30','La nave que se perdió por una tontería','La NASA perdió una nave en Marte porque un equipo usaba unas medidas y el otro equipo, otras. Se ve con dos piezas de cristal que casi encajan… y no.','Dos piezas que no encajan, y al final sí','Un «clonc» que falla y un «clac» perfecto',[
('0–2,8','¡Esta nave costó 125 millones y se perdió por una tontería!','Una nave de cristal pasa rozando y se apaga'),
('2,8–4,5','No te vas a creer cuál.','El orbe, muy cerca'),
('4,5–7','Viajó nueve meses hasta Marte.','La nave cruza el cuarto hacia una bola roja'),
('7–9','Y al llegar… silencio.','La luz de la nave se apaga. Nada suena'),
('9–11,5','¿Un golpe? ¿El motor?','Dos piezas brillantes flotan y no encajan'),
('11,5–15','Unos medían en libras. Los otros, en newtons.','Cada pieza se enciende de un color distinto'),
('15–18','Pon tu vida en el mismo sitio.','Las piezas cambian de forma y encajan: clac. Moke')],
'Historia real · NASA, 1999 · 125 millones de dólares','125 millones de dólares perdidos porque cada uno lo apuntaba a su manera. 🚀 ¿En cuántos sitios tienes tú apuntada tu vida? 👇 '+T,
'Son dólares. La investigación también señaló fallos de revisión: decir «se perdió por», nunca culpar a una persona.',[('NASA','https://sma.nasa.gov/docs/default-source/safety-messages/safetymessage-2009-08-01-themarsclimateorbitermishap.pdf'),('Physics Today','https://physicstoday.aip.org/news/mars-climate-orbiter-lost')])
G('tarro','jue 31 dic','14:00','Tu año en un tarro','No es una historia: es tu año. 365 bolitas de cristal llenan un tarro, y una es distinta. Es el más bonito y el más sencillo de hacer.','Cientos de bolitas de colores que caen y se colocan','Lluvia de cristal sobre cristal',[
('0–2,5','¡Aquí está todo tu 2026!','Una lluvia de bolitas de colores cae en un tarro'),
('2,5–4,5','Y una bolita esconde algo.','El orbe pega la cara al cristal'),
('4,5–7','Días buenos.','Caen las verdes y las doradas'),
('7–9','Días horribles.','Caen las grises. El orbe pone cara de «uf»'),
('9–12','Días que ni recuerdas.','El tarro se llena casi hasta arriba'),
('12–14','¿Y esta?','Queda una, transparente. Cae a cámara lenta'),
('14–17','Es hoy. Y todavía no tiene nota.','Se posa la última. Se enciende: es un orbe vacío'),
('17–19','Ponle nota a tu día.','La bolita entra en la pantalla de hoy. Moke')],
'31 de diciembre','Tu 2026 entero cabe en un tarro. 🫙 ¿Qué nota le pones al año, del 0 al 100? 👇 '+T,
'Tiene que salir el día 31: es el último día. A las 14:00, antes de la cena.',[])
G('calendario','vie 1 ene','14:00','Los diez días que no existieron','En 1582, en España, al jueves 4 de octubre le siguió el viernes 15. Se ve con un calendario de pared gigante al que se le caen las hojas.','Hojas que se arrancan de una en una y vuelan','Rasgado de papel, limpio',[
('0–2,8','¡España se acostó un día 4 y se despertó el 15!','El 4 se arranca de un tirón. Detrás pone 15'),
('2,8–4,5','Y no te esperas por qué.','El orbe, con gorro de dormir'),
('4,5–6,5','Nadie durmió tanto.','El orbe mira debajo de la cama: nada'),
('6,5–10','El 5 de octubre no existió. Ni el 6. Ni el 7.','Las hojas salen volando, una a una'),
('10–13','El calendario ya no cuadraba con el sol.','Un sol de cristal y una rueda descolocada'),
('13–16','Y para arreglarlo… borraron diez días.','La rueda gira y encaja: clac. Luz dorada'),
('16–19','Los tuyos cuentan todos. Hoy, el primero.','Queda una hoja: 1 de enero. Moke')],
'Historia real · octubre de 1582','Del 4 al 15 de octubre de 1582 en España no pasó nada. Literalmente. 📅 Hoy empieza el tuyo: ¿qué vas a hacer el día 1? 👇 '+T,
'Decir «España», no «el mundo»: otros países cambiaron más tarde.',[('Público','https://www.publico.es/ciencias/ocurrio-4-15-octubre-1582.html'),('El Debate','https://www.eldebate.com/historia/20241005/5-octubre-1582-dia-jamas-existio_233108.html')])
G('bol','sáb 2 ene','19:30','El bol roto que brilla','En Japón hay una técnica (kintsugi) que repara la cerámica y tapa las juntas con oro. Sirve para hablar de fallar un día. El oro corriendo por las grietas es pura satisfacción.','Oro líquido que recorre las grietas','Crujido y luego un brillo suave',[
('0–2,5','¡No tires este bol!','Un bol cae a cámara lenta y se parte en cinco'),
('2,5–4,5','No te vas a creer lo que hacen con él en Japón.','El orbe asoma entre los trozos'),
('4,5–7','No esconden la grieta.','Los trozos flotan y se acercan'),
('7–9','La pegan.','Encajan uno a uno: tac, tac, tac'),
('9–13','Y encima le ponen… oro.','Una línea dorada recorre cada grieta. El bol gira'),
('13–16','¿Ayer fallaste? No se ha roto nada.','Una semana de orbes con uno gris: el oro lo une al siguiente'),
('16–18','Sigue hoy.','El orbe de hoy se enciende. Moke')],
'Kintsugi · Japón','En Japón, algunas cosas rotas se reparan con oro. ✨ ¿Fallaste ayer? Hoy cuenta igual. Mándaselo a quien ya haya dejado sus propósitos 👇 '+T,
'El oro va en la superficie, lo que pega es laca. En hábitos, un estudio vio que saltarse una vez no afecta de forma apreciable; saltarse muchas, sí.',[('Smithsonian','https://si.edu/newsdesk/snapshot/beauty-broken-objects'),('Universidad UCL','https://www.ucl.ac.uk/news/2009/aug/how-long-does-it-take-form-habit')])
G('sueno','dom 3 ene','19:30','Soñaban con un juego que no recordaban','Unas personas con amnesia jugaron a encajar piezas. Lo olvidaban, pero al dormirse veían caer las piezas. La respuesta sorprende.','Piezas de neón que caen y encajan en filas','Un «plop» grave por pieza y un acorde al hacer fila',[
('0–2,8','¡Soñaban con un juego que no recordaban haber jugado!','Piezas de neón caen y encajan en el aire'),
('2,8–4,5','Y no te esperas por qué.','El orbe, medio dormido, abre un ojo'),
('4,5–7,5','Tenían amnesia. Jugaban… y lo olvidaban.','Las piezas se deshacen en polvo de luz'),
('7,5–10','Pero al cerrar los ojos, caían piezas.','Oscuridad. Las piezas vuelven, suaves'),
('10–12','¿Cómo puede ser?','Una pieza se queda parada en el aire'),
('12–16','Al dormirte, tu cabeza sigue dándole vueltas a tu día.','La pieza encaja: la fila entera se enciende'),
('16–18,5','¿A qué le dará vueltas hoy la tuya?','El orbe se duerme dentro del móvil. Moke')],
'Estudio publicado en Science, 2000 · 3 de 5 pacientes','Lo olvidaron todo… menos al dormir. 🌙 ¿Con qué has soñado tú últimamente? 👇 '+T,
'Fueron 3 de 5 pacientes, y eran imágenes al quedarse dormidos. Piezas con forma propia, no las del juego original.',[('Science (resumen)','https://ui.adsabs.harvard.edu/abs/2000Sci...290..350S/abstract'),('Scientific American','https://www.scientificamerican.com/article/tetris-dreams/')])
G('pasos','lun 4 ene','19:30','¿Quién decidió los 10.000 pasos?','La cifra viene del nombre de un cuentapasos japonés de los años 60. Es el primer lunes del año: todos se ponen metas enormes.','Un contador de ruedas de cristal que gira hasta 10.000','Tictictic que se acelera y un «clonc» final',[
('0–2,8','¡Diez mil pasos al día! ¿Sabes quién lo decidió?','Un contador gigante gira a toda velocidad'),
('2,8–4,5','No te lo vas a creer.','El orbe, sudando en una cinta de correr'),
('4,5–6,5','No fue un médico.','Una bata cae del cielo: descartada'),
('6,5–8,5','Ni un estudio.','Una pila de papeles: descartada'),
('8,5–11','Japón, años sesenta…','Un paquete de regalo cae sobre la mesa'),
('11–14,5','Fue el nombre de un cuentapasos. ¡Un anuncio!','Se abre: un aparatito que brilla. El contador se para: clonc'),
('14,5–17,5','Pon tu meta, no la del anuncio.','El número baja hasta uno suyo. El orbe sonríe. Moke')],
'Historia real · Japón, años 60','Los 10.000 pasos salieron de un anuncio. 👟 ¿Cuántos haces tú de verdad? 👇 '+T,
'No decir que andar mucho no sirve ni dar una cifra «buena»: solo contar de dónde sale el número.',[('Harvard Health','https://www.health.harvard.edu/blog/10000-steps-a-day-or-fewer-2019071117305'),('Escuela de Salud Pública de Harvard','https://www.hsph.harvard.edu/news/hsph-in-the-news/10000-steps-not-magic-fitness-number/')])
G('domino','mar 5 ene','14:00','La ficha que tumba un rascacielos','Una ficha de dominó puede tirar otra vez y media más grande. Con muy pocas llegas a un rascacielos. Es una caída en cadena, de las que nadie deja a medias.','Fichas que caen en cadena, cada vez más grandes','Tic, tac, toc, TOC, BUM',[
('0–2,8','¡Esta ficha de medio centímetro tumba un rascacielos!','Una ficha diminuta. Detrás, una sombra enorme'),
('2,8–4,5','No te vas a creer cuántas hacen falta.','El orbe acerca la punta de un dedo de luz… no la toca'),
('4,5–7,5','Cada una tira otra un poco más grande.','La primera cae. Tic. Tac.'),
('7,5–10,5','¿Cien? ¿Mil?','La cámara corre junto a ellas: silla, puerta, casa'),
('10,5–12','…','Silencio. La última duda, se inclina…'),
('12–14,5','Veintinueve.','¡BUM! Cae la gigante. Polvo de luz'),
('14,5–17,5','¿Cuál es tu primera ficha de mañana?','Vuelve a la ficha pequeña: es una tarea en Moke')],
'En teoría · cada ficha, vez y media más grande','29 fichas. La primera cabe en una uña. 🁢 ¿Cuál es tu primera ficha de mañana? 👇 '+T,
'Es un cálculo, no se ha hecho hasta el final. Rascacielos sin nombre y sin gente. A las 14:00, antes de las cabalgatas.',[('Smithsonian','https://www.smithsonianmag.com/smart-news/just-twenty-nine-dominoes-could-knock-down-the-empire-state-building-2232941/'),('Universidad de Toronto','https://ugdemos.physics.utoronto.ca/db/demos/domino-chain-reaction')])
G('palabra','mié 6 ene','19:30','El regalo que acabó jugando medio mundo','Un programador hizo un juego de palabras para su pareja. Lo que lo hizo famoso es una regla rarísima. Día de Reyes: encaja con los regalos.','Casillas de cristal que se dan la vuelta y se encienden','Cinco notas, una por casilla',[
('0–2,8','¡Hizo este juego para una sola persona!','Cinco casillas en fila. La primera se gira'),
('2,8–5','Lo jugaron millones. Y el truco no te lo esperas.','El orbe, muy cerca, con un lazo de regalo'),
('5–7,5','Era un regalo para su pareja.','Una caja se abre: dentro, las casillas'),
('7,5–10','Una palabra. Cinco letras.','Se giran: S, U, E, Ñ… falta una'),
('10–12','¿Por qué enganchaba tanto?','La última casilla tiembla'),
('12–15,5','Porque solo podías jugar… una vez al día.','Se gira la O. La fila entera se enciende'),
('15,5–18','Un poquito cada día.','Las casillas pasan a ser los días de la semana. Moke')],
'Historia real · Wordle, 2021','Lo hizo como regalo y solo dejaba jugar una vez al día. 🎁 ¿Qué haces tú todos los días sin fallar? 👇 '+T,
'Casillas con colores nuestros, no el verde y amarillo del juego. El creador dijo que el límite dejaba con ganas de más.',[('NPR','https://npr.org/2022/01/12/1071840091/wordle-word-game-tips'),('Time','https://time.com/6143715/wordle-sale-josh-wardle-interview')])
G('caramelos','jue 7 ene','19:30','Prohibidos los caramelos marrones','Un grupo de rock pedía por contrato un bol sin caramelos marrones. Parecía un capricho; según su cantante, era una prueba. Bol, caramelos y nada más.','Caramelos de colores que caen y se ordenan solos','Granizo de caramelos en un bol',[
('0–2,8','¡Este grupo prohibía los caramelos marrones!','Cascada de caramelos brillantes en un bol'),
('2,8–4,5','Y no era un capricho.','El orbe, con gafas de sol, levanta una ceja'),
('4,5–8','Lo escondían en un contrato larguísimo.','Un rollo de papel cae y cruza toda la mesa'),
('8–11','Llegaban… y miraban el bol.','Los colores se separan solos, en espiral'),
('11–12,5','¿Uno marrón?','Queda uno solo en el centro. Silencio'),
('12,5–16','Entonces nadie había leído el contrato.','El caramelo hace «pop». El rollo se enciende en rojo'),
('16–18,5','¿Cuál es tu caramelo marrón?','El orbe marca un hábito pequeño. Moke')],
'Van Halen, 1982 · según contó su cantante','Un caramelo les decía si podían fiarse. 🍬 ¿Qué detalle te dice a ti que el día va mal? 👇 '+T,
'La cláusula está comprobada; el motivo es la versión del cantante y hay quien lo discute. Por eso el letrero «según contó». Caramelos sin letras.',[('NPR','https://npr.org/sections/therecord/2012/02/14/146880432/the-truth-about-van-halen-and-those-brown-m-ms'),('Snopes','https://www.snopes.com/fact-check/brown-out/')])
G('taxi','vie 8 ene','19:30','Estudiaron tanto que les creció el cerebro','Los taxistas de Londres se aprenden unas 25.000 calles. A los que aprobaron les creció una parte del cerebro. Perfecto justo antes de los exámenes.','Un mapa de neón que se enciende calle a calle','Un «zum» por cada calle',[
('0–2,8','¡A estos taxistas les creció una parte del cerebro!','Un taxi de cristal deja una estela de luz'),
('2,8–4,5','Y no te esperas por qué.','El orbe, con gorra de taxista'),
('4,5–8','Londres. Veinticinco mil calles.','El mapa se enciende: diez, cien, miles'),
('8–10','Y se las aprenden de memoria.','Los hilos de luz entran en el orbe'),
('10–12,5','Unos aprobaron. Otros, no.','Dos orbes, uno a cada lado'),
('12,5–16','Solo les creció… a los que aprobaron.','Dentro de uno, la red de calles se enciende entera'),
('16–18,5','Fueron años. Un poco cada día.','El mapa se convierte en una semana de estudio. Moke')],
'Estudio de la Universidad UCL, 2011 · 79 aspirantes','25.000 calles de memoria. 🚕 ¿Qué examen te toca a ti? Ánimo 👇 #examenes '+T,
'Es la parte de atrás del hipocampo, la de orientarse. Formarse lleva unos 3 o 4 años. No prometer que estudiar «agranda el cerebro» a cualquiera.',[('Estudio completo','https://pmc.ncbi.nlm.nih.gov/articles/PMC3268356'),('Nature','https://www.nature.com/articles/nature.2011.9602')])
G('tomate','sáb 9 ene','19:30','Lo que había debajo del trapo','Un estudiante italiano no se concentraba y usó un reloj de cocina. Todo el vídeo es una cosa tapada, y al final se destapa.','Una tela que resbala y un reloj que gira','Tic-tac y un «ring»',[
('0–2,8','¡Un estudiante no se concentraba y lo arregló con esto!','Algo redondo, tapado con una tela de seda'),
('2,8–4,5','No te vas a creer lo que hay debajo.','El orbe intenta mirar. La tela no le deja'),
('4,5–7','No era una pastilla. Ni un café.','Cada cosa rebota y sale de la mesa'),
('7–9','Lo tenía en la cocina.','La tela se mueve: tic-tac'),
('9–12','Le daba cuerda, y a estudiar hasta que sonara.','El bulto gira despacio. Sube la tensión'),
('12–15','Era… ¡un tomate!','La tela resbala: un reloj de cocina con forma de tomate. ¡Ring!'),
('15–18','Veinticinco minutos. Te toca.','La cuenta atrás empieza junto al orbe. Moke')],
'Historia real · Francesco Cirillo, años 80','Por eso la técnica se llama Pomodoro: es «tomate» en italiano. 🍅 25 minutos, ahora. ¿Qué vas a estudiar? 👇 #estudiar '+T,
'La técnica clásica son 25 minutos y un descanso corto. No contar lo del «reto de 10 minutos»: solo sale en una fuente floja.',[('Web de Cirillo','https://www.pomodorotechnique.com/?p=115'),('Foro Económico Mundial','https://www.weforum.org/stories/jobs-and-the-future-of-work/could-the-pomodoro-technique-make-you-more-productive/')])
G('cabeza','dom 10 ene','19:30','Por qué tu cabeza no para','Lo pendiente da vueltas en la cabeza. Un estudio vio que se calma con algo mucho más fácil que hacerlo. Es domingo por la noche: todos lo sienten.','Bolitas que rebotan sin parar y, de golpe, encajan','Ruido de canicas… y silencio total',[
('0–2,5','¡Tu cabeza no para por culpa de esto!','Orbe de cristal lleno de bolitas que rebotan'),
('2,5–4,5','Y el arreglo es tan tonto que no te lo crees.','El orbe, mareado'),
('4,5–7','El correo. El examen. La cita.','Tres bolitas se encienden, más y más ruido'),
('7–9','¿Hay que hacerlo todo ya?','El ruido llega al máximo'),
('9–10','No.','Todo se congela en el aire'),
('10–14','Basta con decidir… cuándo.','Cada bolita cae en su hueco: tac, tac, tac. Silencio'),
('14–17','Apúntalo. Y a otra cosa.','Los huecos son los días de la Agenda. El orbe suspira. Moke')],
'Estudio de Masicampo y Baumeister, 2011','No tienes que hacerlo hoy. Solo decidir cuándo. 🧠 ¿Qué te está dando vueltas? Déjalo aquí 👇 '+T,
'El estudio habla de planes concretos y de pensamientos que se cuelan, no de curar la ansiedad.',[('Estudio (resumen)','https://pubmed.ncbi.nlm.nih.gov/21688924/'),('Psychology Today','https://www.psychologytoday.com/us/blog/dont-delay/201111/the-power-of-a-plan')])
