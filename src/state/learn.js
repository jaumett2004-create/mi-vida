// Concepto del día y datos curiosos (escritos para "Mi vida").
// Cada concepto: explicación sencilla + ejemplo cotidiano. Rotan cada día.
import { dayOfYear } from './dates.js';

export const LEARN_XP = 10; // XP de Intelecto por marcar el concepto del día como aprendido

export const CONCEPTS = [
  // --- Aviación / ATPL ---
  { key: 'qnh', cat: 'Aviación', term: 'QNH', text: 'Es la presión atmosférica corregida al nivel medio del mar. Con el altímetro ajustado al QNH, en tierra marca la elevación del aeródromo y en vuelo tu altitud sobre el mar.', ex: 'Como poner el reloj en la hora local: todos los aviones de la zona "leen" la altura con la misma referencia.' },
  { key: 'aoa', cat: 'Aviación', term: 'Ángulo de ataque', text: 'Es el ángulo entre la cuerda del ala y el viento relativo. Al aumentarlo, el ala sustenta más… hasta un límite: si se pasa, el aire se despega del ala y entra en pérdida.', ex: 'Saca la mano por la ventanilla del coche e inclínala poco a poco: sube cada vez más, hasta que de repente deja de hacerlo.' },
  { key: 'efecto-suelo', cat: 'Aviación', term: 'Efecto suelo', text: 'Cerca de la pista (a menos de una envergadura) el suelo "aplasta" los torbellinos de las puntas de ala: baja la resistencia inducida y el avión tiende a flotar.', ex: 'Es la razón por la que en un aterrizaje el avión parece no querer tocar la pista.' },
  { key: 'pnr', cat: 'Aviación', term: 'Punto de no retorno (PNR)', text: 'Es el punto de una ruta a partir del cual ya no hay combustible suficiente para volver al aeródromo de salida.', ex: 'En una excursión con una botella de agua: si pasas de la mitad sin fuente a la vista, ya solo puedes seguir adelante.' },
  { key: 'v1', cat: 'Aviación', term: 'V1, velocidad de decisión', text: 'En el despegue, por debajo de V1 se puede abortar y frenar en la pista; por encima, se continúa el despegue aunque falle un motor.', ex: 'Como decidir si cruzas con el semáforo en ámbar: pasado cierto punto, frenar es más peligroso que seguir.' },
  { key: 'isa', cat: 'Aviación', term: 'Atmósfera estándar (ISA)', text: 'Es un modelo de referencia: 15 °C y 1013,25 hPa al nivel del mar, y la temperatura baja unos 2 °C cada 1000 pies hasta la tropopausa (unos 36.000 pies), donde se queda en −56,5 °C.', ex: 'Es como la "talla estándar" de la ropa: el día real casi nunca coincide, pero sirve para comparar.' },
  { key: 'densidad', cat: 'Aviación', term: 'Altitud de densidad', text: 'Es la altitud a la que "parece" estar el avión según la densidad del aire. Con calor, humedad o en aeródromos altos el aire es menos denso: los motores y las alas rinden menos y hace falta más pista.', ex: 'Correr en un día de mucho calor en la montaña cuesta más que hacerlo en la playa en invierno.' },
  { key: 'coriolis', cat: 'Aviación', term: 'Efecto Coriolis', text: 'Por la rotación de la Tierra, el viento se desvía hacia la derecha en el hemisferio norte. Por eso el aire gira alrededor de las borrascas en sentido contrario a las agujas del reloj.', ex: 'Si lanzas una pelota en un tiovivo que gira, parece que se tuerce aunque la tires recta.' },
  { key: 'frente-frio', cat: 'Aviación', term: 'Frente frío', text: 'Es una masa de aire frío que empuja y levanta al aire cálido. Suele traer nubes de desarrollo vertical, chubascos, rachas de viento y después bajada de temperatura.', ex: 'La típica tormenta de verano tras la que de repente refresca.' },
  { key: 'cg', cat: 'Aviación', term: 'Centro de gravedad', text: 'Es el punto donde se concentra todo el peso. En un avión debe estar entre unos límites para que sea estable y controlable: es la base de la asignatura Masa y centrado.', ex: 'Una mochila con todo el peso arriba y atrás te tira hacia atrás al andar.' },
  { key: 'hipoxia', cat: 'Aviación', term: 'Hipoxia', text: 'Es la falta de oxígeno en los tejidos. Por encima de unos 10.000 pies empieza a afectar al juicio y a la visión sin que uno se dé cuenta, por eso es tan traicionera.', ex: 'Como el cansancio al final de una noche larga: lo primero que falla es darte cuenta de que estás cansado.' },
  { key: 'cruzado', cat: 'Aviación', term: 'Componente de viento cruzado', text: 'Es la parte del viento que sopla de lado respecto a la pista. Se calcula multiplicando la velocidad del viento por el seno del ángulo entre el viento y la pista.', ex: 'En bici con viento de lado tienes que inclinarte un poco hacia el viento para ir recto.' },
  { key: 'newton3', cat: 'Ciencia', term: 'Tercera ley de Newton', text: 'A toda acción le corresponde una reacción igual y opuesta. El ala desvía aire hacia abajo y, a cambio, el aire empuja el ala hacia arriba.', ex: 'Al saltar de una barca a tierra, la barca se mueve hacia atrás.' },
  { key: 'bernoulli', cat: 'Ciencia', term: 'Principio de Bernoulli', text: 'En un fluido que se mueve, donde la velocidad es mayor la presión es menor. Junto con la tercera ley de Newton, ayuda a explicar la sustentación del ala.', ex: 'Si soplas por encima de una hoja de papel que cuelga, la hoja sube.' },
  // --- Dinero ---
  { key: 'compuesto', cat: 'Dinero', term: 'Interés compuesto', text: 'Es ganar intereses también sobre los intereses ya ganados. Con el tiempo crece como una bola de nieve. La "regla del 72" dice que, dividiendo 72 entre la rentabilidad anual, sabes en cuántos años se duplica el dinero.', ex: '1.000 € al 5 % anual: 1.050 € el primer año, 1.102,50 € el segundo… y unos 2.000 € en unos 14 años (72 ÷ 5).' },
  { key: 'inflacion', cat: 'Dinero', term: 'Inflación', text: 'Es la subida general de los precios. Hace que con el mismo dinero puedas comprar menos cosas, por eso el dinero quieto pierde valor.', ex: 'Si el café pasa de 1,50 € a 1,60 €, tus 1,50 € ya no alcanzan para él.' },
  { key: 'diversificar', cat: 'Dinero', term: 'Diversificación', text: 'Consiste en repartir el dinero entre muchas inversiones distintas para que, si una va mal, no se hunda todo.', ex: 'No poner todos los huevos en la misma cesta.' },
  { key: 'indexado', cat: 'Dinero', term: 'Fondo indexado y ETF', text: 'Un fondo indexado copia un índice (por ejemplo, las 500 grandes empresas de EE. UU.) con comisiones bajas. Un ETF es parecido, pero se compra y vende en bolsa como una acción.', ex: 'En vez de apostar por un solo caballo, compras un poquito de todos los de la carrera.' },
  { key: 'tae', cat: 'Dinero', term: 'TAE', text: 'La Tasa Anual Equivalente indica el coste o la rentabilidad real de un producto en un año, incluyendo comisiones y la frecuencia de pago. Sirve para comparar productos entre sí.', ex: 'Dos préstamos con el mismo interés pueden tener distinta TAE si uno cobra comisión de apertura.' },
  { key: 'emergencia', cat: 'Dinero', term: 'Fondo de emergencia', text: 'Es un ahorro para imprevistos, normalmente de 3 a 6 meses de gastos, guardado en un sitio seguro y fácil de sacar.', ex: 'Si se estropea el coche o la nevera, lo pagas sin endeudarte ni vender inversiones en mal momento.' },
  { key: 'riesgo', cat: 'Dinero', term: 'Riesgo y rentabilidad', text: 'Por norma general, cuanto más rendimiento puede dar una inversión, más riesgo tiene de perder dinero. No hay rentabilidades altas sin riesgo.', ex: 'Si alguien te promete ganar mucho "sin riesgo", desconfía.' },
  { key: 'dividendo', cat: 'Dinero', term: 'Dividendo', text: 'Es la parte del beneficio que una empresa reparte entre sus accionistas, normalmente en dinero.', ex: 'Si tienes una acción de una empresa que reparte 0,50 € por acción, recibes 0,50 €.' },
  { key: 'bce', cat: 'Dinero', term: 'Tipos de interés del BCE', text: 'El Banco Central Europeo fija el precio al que presta dinero a los bancos. Si sube los tipos, las hipotecas variables y los préstamos se encarecen y el ahorro rinde más; si los baja, ocurre lo contrario.', ex: 'Por eso una noticia del BCE puede cambiar lo que pagas cada mes de hipoteca.' },
  { key: 'oportunidad', cat: 'Dinero', term: 'Coste de oportunidad', text: 'Es lo que dejas de ganar al elegir una opción en lugar de otra. Todo tiene uno, también el tiempo.', ex: 'Una tarde de series cuesta, entre otras cosas, la hora de estudio que no hiciste.' },
  // --- Mente y aprendizaje ---
  { key: 'olvido', cat: 'Mente', term: 'Curva del olvido', text: 'Hermann Ebbinghaus mostró que olvidamos muy rápido lo aprendido si no lo repasamos. Repasar a intervalos cada vez más largos hace que se quede: es lo que hacen tus tarjetas.', ex: 'Lo que estudias hoy y no repasas en una semana se te escapa casi entero.' },
  { key: 'recall', cat: 'Mente', term: 'Recuerdo activo', text: 'Intentar recordar algo sin mirarlo fija mucho mejor que releerlo. El esfuerzo de "sacarlo de la cabeza" es lo que entrena la memoria.', ex: 'Hacer un test del ATPL sin apuntes enseña más que leer el tema otra vez.' },
  { key: 'confirmacion', cat: 'Mente', term: 'Sesgo de confirmación', text: 'Es la tendencia a buscar y creer la información que confirma lo que ya pensamos, y a ignorar la que lo contradice.', ex: 'Si crees que un equipo es malo, solo te fijas en sus fallos.' },
  { key: 'dunning', cat: 'Mente', term: 'Efecto Dunning-Kruger', text: 'Quien sabe poco de un tema tiende a sobreestimar lo que sabe; al aprender más, uno se da cuenta de todo lo que le falta.', ex: 'Tras una clase de conducir parece fácil; tras diez, ves todo lo que hay que vigilar.' },
  { key: 'dos-minutos', cat: 'Mente', term: 'Regla de los dos minutos', text: 'Si algo se hace en menos de dos minutos, hazlo ya en lugar de apuntarlo para luego. Viene del método de productividad GTD.', ex: 'Fregar la taza al terminar el café en vez de dejarla en el fregadero.' },
  { key: 'parkinson', cat: 'Mente', term: 'Ley de Parkinson', text: 'El trabajo se expande hasta ocupar todo el tiempo disponible. Ponerte plazos cortos ayuda a terminar antes.', ex: 'Con una semana para un trabajo tardas una semana; con dos días, también lo acabas.' },
  { key: 'circadiano', cat: 'Mente', term: 'Ritmo circadiano', text: 'Es tu reloj interno de unas 24 horas: regula el sueño, el hambre y la energía. La luz natural por la mañana lo pone en hora; la luz de las pantallas por la noche lo retrasa.', ex: 'Por eso cuesta dormir después de mirar el móvil en la cama.' },
  { key: 'sobrecarga', cat: 'Mente', term: 'Sobrecarga progresiva', text: 'Para mejorar, hay que aumentar poco a poco la exigencia: más peso, más repeticiones o más tiempo. Funciona igual en el gimnasio que estudiando.', ex: 'Si siempre levantas el mismo peso, tu cuerpo deja de tener motivos para cambiar.' },
];

export const FACTS = [
  'La «caja negra» de un avión en realidad es naranja brillante, para encontrarla más fácilmente.',
  'El primer vuelo motorizado de los hermanos Wright, en 1903, duró 12 segundos y recorrió unos 37 metros: menos que la envergadura de un Boeing 747.',
  '«Mayday» viene del francés «m’aidez», que significa «ayúdenme».',
  'En radio se dice «Roger» para decir «recibido» porque en un antiguo alfabeto fonético la R se llamaba «Roger».',
  'En la cabina de un avión de línea la presión equivale a estar a unos 6.000–8.000 pies de altitud.',
  'El Concorde volaba a dos veces la velocidad del sonido y cruzaba el Atlántico en unas tres horas y media.',
  'La pista comercial más corta del mundo está en la isla de Saba, en el Caribe, y mide unos 400 metros.',
  'Un Boeing 747 tiene alrededor de seis millones de piezas.',
  'El Airbus A380 tiene casi 80 metros de envergadura.',
  'De media, cada avión de línea recibe alrededor de un rayo al año, y está diseñado para soportarlo.',
  'Las estelas blancas de los aviones son vapor de agua de los motores que se congela en el aire muy frío.',
  'El alfabeto fonético que empieza por «Alfa, Bravo, Charlie» se usa en aviación desde 1956.',
  'El vuelo comercial sin escalas más largo, entre Singapur y Nueva York, supera las 18 horas.',
  'Los pulpos tienen tres corazones y la sangre azul.',
  'La Luna se aleja de la Tierra unos 3,8 centímetros cada año.',
  'En Venus, un día dura más que un año: tarda más en girar sobre sí mismo que en dar la vuelta al Sol.',
  'La luz del Sol tarda unos 8 minutos y 20 segundos en llegar a la Tierra.',
  'Un rayo puede calentar el aire a unos 30.000 °C, unas cinco veces más que la superficie del Sol.',
  'La Torre Eiffel puede medir unos 15 centímetros más en verano porque el hierro se dilata con el calor.',
  'El corazón humano late unas 100.000 veces al día.',
  'Los plátanos son ligeramente radiactivos por el potasio que contienen (de forma totalmente inofensiva).',
  'El cerebro pesa alrededor del 2 % del cuerpo, pero consume cerca del 20 % de su energía.',
  'Los tiburones ya existían antes que los árboles.',
  'La miel bien guardada prácticamente no caduca.',
  'El desierto más grande del mundo es la Antártida: un desierto es un lugar donde casi no llueve, no un lugar caliente.',
  'El Everest sigue creciendo unos milímetros al año por el choque entre las placas de la India y Asia.',
  'El sonido viaja unas cuatro veces más rápido en el agua que en el aire.',
  'Los océanos cubren alrededor del 71 % de la superficie de la Tierra.',
  'La Gran Muralla China no se ve a simple vista desde la Luna: es un mito.',
  'Una nube de buen tiempo de tamaño medio puede contener cientos de toneladas de agua.',
  'Las abejas se indican dónde están las flores con una especie de baile.',
  'Compartimos alrededor del 98 % de nuestro ADN con los chimpancés.',
  'Regla del 72: divide 72 entre la rentabilidad anual y sabrás en cuántos años se duplica tu dinero.',
  'Con una inflación del 3 % anual, los precios se duplican en unos 24 años.',
  'Einstein no suspendía matemáticas en el colegio: es un mito muy extendido.',
  'Dormir bien después de estudiar ayuda a fijar lo aprendido en la memoria.',
];

export function conceptOfDay(date) {
  return CONCEPTS[(dayOfYear(date) * 7 + Number(date.slice(0, 4))) % CONCEPTS.length];
}

export function factOfDay(date, offset = 0) {
  return FACTS[(dayOfYear(date) * 11 + Number(date.slice(0, 4)) + offset) % FACTS.length];
}
