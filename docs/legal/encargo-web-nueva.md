# Encargo de Web para Legal: página nueva `/nueva` (29 dic 2026)

**Qué es:** la futura portada de la web, pensada para cuando se cobre. Hoy es un prototipo en
`usadatum.pages.dev/nueva`, fuera de Google (noindex). **La página de apuntarse no cambia** hasta que
Legal dé el visto bueno y el usuario la apruebe. Archivo: `public/nueva.html`.

Formulario de apuntarse: el mismo de siempre (mismas casillas A/B de `entrada-directa.md`, casilla
opcional de opinión, misma ruta `join`). No hay textos nuevos ahí.

Responde en este archivo, punto por punto: **✅ vale**, **✏️ cambiar a «…»** o **❌ quitar**.

---

## 1. Tira de arriba (se mueve, en mayúsculas)

- Mientras queden plazas: **«ENTRA HOY GRATIS · PLAZAS LIMITADAS»**
- Si la nube dice que no quedan: **«PLAZAS DE FUNDADOR AGOTADAS · LISTA DE ESPERA ABIERTA»**

Comprobado por Web: cambia sola con la ruta `seats`. Si la nube no contesta, se queda la primera.
**Duda:** «gratis» sin decir «para los 50 primeros» en la misma línea. Al lado, en el inicio, pone
«Quedan plazas de Fundador» y en Precio «Las 50 primeras personas».

## 2. Inicio

- Titular: «Ponle nota a tu día.»
- «Hábitos, agenda, estudio, sueño y dinero. Una app. Una nota. Cada día un poco mejor.»
- Bajo el botón: «Sin anuncios. Sin cuotas. Funciona sin internet.»
- Demo: botones de hábitos de la app de verdad, con datos de ejemplo. El resto del día sale
  borroso, con candado: «El resto de tu día, dentro» y botón «Desbloquear gratis».
  Debajo: «Toca un hábito y mira tu nota.»
- Tres frases:
  - «Un día bueno no es suerte. Es un sistema que se repite. Konsta te lo pone delante cada mañana.»
  - «Pequeño cada día. Enorme en un año. Diez páginas al día son unos quince libros al año.»
    (Cuenta de Web: 3.650 páginas ÷ unas 250 por libro ≈ 15.)
  - «No te da el éxito. Te da la llave. Elige tu puerta: un examen, tu cuerpo, tus ahorros.
    Konsta te ayuda a abrirla.»

**Demo, comprobado por Web:** es la app compilada sin nube (`scripts/demo.vite.mjs`). No pide
cuenta, no sincroniza y no envía nada. Lo que toca el visitante se guarda solo en su navegador,
en otra dirección distinta de la app. **Duda:** ¿hace falta decirlo en Privacidad? La página ya dice
«lo que hagas se queda en tu navegador y no se envía a ningún sitio» en la versión anterior; en esta
no sale. ¿Lo pongo bajo la demo?

## 3. La app

- «Hecha para lo que estás preparando. Elige lo tuyo. Konsta trae la plantilla lista.»
- Botones y textos. Todo comprobado en el código de la app (`src/state/courses.js`: plantillas
  Instituto, Oposición, Selectividad, Carrera, Idioma, Carnet de conducir y ATPL):
  - Estudiantes: «Instituto, Selectividad o carrera. Tus asignaturas con temporizador y fechas de examen. Konsta reparte las horas que te faltan.»
  - Opositores: «Tu oposición, tema a tema. Vueltas al temario, test con penalización por fallos y el examen en el calendario.»
  - Idiomas: «Gramática, vocabulario y práctica. Temas de gramática, test de vocabulario, horas de escuchar y hablar, y tu racha diaria.»
  - ATPL: «ATPL, por asignaturas. Banco de preguntas, progreso por materia y cuenta atrás hasta el examen.»
  - Carnet: «El teórico, sin agobios. Los temas del temario y tus test, con lo que fallas cada vez más a mano.»
  - Gimnasio: «Cada serie en segundos. Rutinas, pesos y tu progreso, junto a tu sueño y tu día.»
- Cuatro pantallas borrosas con candado: Agenda («Tu semana, de un vistazo»), Estudio
  («Temario, test y temporizador»), Entreno («Cada serie, en segundos»), Dinero («Gastos y huchas»).

**Dudas:** ¿«ATPL» como marca o nombre oficial da problema? (Es el nombre de la licencia, no una
marca, pero que lo mire Legal.)

## 4. Por qué Konsta: estudios

Título: «Basada en lo que funciona. Lo que dicen los estudios sobre los hábitos. Y lo que hace
Konsta con eso.»

| Frase | Resumen del estudio que sale en la web | Fuente | Lo que dice de Konsta |
|---|---|---|---|
| Lo que se mide, mejora. | «138 estudios: medir tu progreso te acerca a tu meta.» | Harkin y otros, *Psychological Bulletin*, 2016 (metaanálisis) | «Cada día termina con una nota de 0 a 100.» |
| Con hora y lugar, se hace. | «94 estudios: decidir cuándo y dónde lo harás ayuda mucho a cumplirlo.» | Gollwitzer y Sheeran, 2006 (metaanálisis sobre «intenciones de implementación») | «Cada hábito tiene su momento del día y tus planes, su hora.» |
| Fallar un día no lo rompe. | «Un hábito tarda de media 66 días en salir solo, y saltarse un día no cambia el resultado.» | Lally y otros, UCL, *European Journal of Social Psychology*, 2009 | «Un día perdido resta un poco, no te deja a cero.» |
| Repasar a ratos se recuerda más. | «Estudiar en días separados se recuerda mejor que todo de golpe.» | Cepeda y otros, *Psychological Bulletin*, 2006 (metaanálisis) | «Vueltas al temario y test que repiten lo que fallas.» |

**Dudas para Legal:**
- Que los resúmenes no exageren. «Ayuda mucho» es un efecto medio-grande, d ≈ 0,65.
  «No cambia el resultado» sale de Lally: perder una ocasión no afectó de forma importante.
- Que no parezca que los estudios hablan **de Konsta**: hablan de los hábitos. Konsta no está
  probada en ningún estudio.

## 5. Tablas comparativas

**Tabla 1, «Cinco apps, o una»:** «Lo que suele hacer cada tipo de app, frente a Konsta». Columnas
sin marcas: Konsta, App de sueño, App de hábitos, Calendario, App de finanzas.

| Fila | Konsta | Sueño | Hábitos | Calendario | Finanzas |
|---|:-:|:-:|:-:|:-:|:-:|
| Apunta y cuida tu sueño | ✓ | ✓ | – | – | – |
| Hábitos con racha | ✓ | – | ✓ | – | – |
| Tu semana con planes y horas | ✓ | – | – | ✓ | – |
| Gastos y huchas | ✓ | – | – | – | ✓ |
| Estudio: temario, test y temporizador | ✓ | – | – | – | – |
| Una nota que junta todo tu día | ✓ | – | – | – | – |

Nota debajo: «Cada tipo de app, en general. Alguna en concreto puede hacer algo más.»

Web ha quitado a propósito «sin internet» y «un solo pago», porque muchas apps también lo cumplen.

**Tabla 2, «Y frente al papel»:** «El papel está bien. Pero no te avisa.» Columnas: Konsta,
Calendario de papel, Cuaderno, Libreta de gastos.

| Fila | Konsta | Calendario | Cuaderno | Libreta |
|---|:-:|:-:|:-:|:-:|
| Apunta planes con hora | ✓ | ✓ | ✓ | – |
| Apunta gastos | ✓ | – | ✓ | ✓ |
| Te avisa a tiempo | ✓ | – | – | – |
| Te dice cómo vas, con gráficas | ✓ | – | – | – |
| Cuenta tus rachas solo | ✓ | – | – | – |
| Copia por si lo pierdes | ✓ | – | – | – |

**Dudas:** ¿es publicidad comparativa lícita? No se nombra ninguna marca y se compara por tipo.
¿Basta la nota de abajo? «Te avisa a tiempo» depende de que el usuario active los avisos.
«Copia por si lo pierdes» se refiere a la nube con cuenta y a «Descargar mis datos».

## 6. Quiénes somos (aprobado por el usuario: lo lleva él solo)

- Título: «Un proyecto independiente, hecho con obsesión por el detalle»
- «Konsta nació para uso personal. Una sola app para mis hábitos, mi estudio, mi sueño y mi dinero.»
- «Al usarla cada día, se convirtió en un reto: hacerla tan buena que sirva a cualquiera. Detrás no
  hay una gran empresa, hay una persona. Por eso cada sugerencia la leo yo, y muchas acaban dentro
  de la app.»
- Tarjetas: «1 persona detrás, que la usa cada día» · «0 anuncios y datos vendidos»
- «Konsta no te da el éxito. Te da una llave. En la puerta correcta, saca resultados.»

No sale el nombre del usuario. **Duda:** ¿encaja con la fila pendiente de «Identidad del
responsable» en Privacidad?

## 7. Precio

- Para todos: «Aún no disponible». «Cuando abramos Konsta a todos:» «Un solo pago. Sin cuotas cada
  mes.» · «Verás el precio antes y solo pagarás si tú quieres.» · «14 días para devolverlo si no te
  convence.»
- Fundadores · plazas limitadas: «Gratis». «Las 50 primeras personas:» «Konsta gratis para
  siempre.» · «Entras hoy, sin esperar.» · «Insignia de Fundador que nadie más tendrá.»

Sin cifras, como pidió Legal. «Para siempre» en el sentido de `condiciones-venta.md` v2: mientras
Konsta exista.

## 8. Opiniones y sugerencias (sistema aprobado por el usuario)

- Opiniones: «Solo de gente que la usa. Ninguna inventada.» Sin opiniones aún: «Las primeras serán
  de los Fundadores. Cada una la leo y la apruebo antes de que salga aquí.»
- Formulario: «Tu opinión», «Cómo quieres que salga tu nombre» (ej.: «Laura G. o L. G.») y casilla:
  **«Acepto que Konsta publique esta opinión en su web con el nombre que he escrito.»** con enlace a
  Privacidad.
- Sugerencias: «¿Qué te gustaría en Konsta?»
- **Cómo funciona hoy:** no se guarda nada en la nube. Al enviar, se abre el correo de la persona con
  el mensaje ya escrito hacia usadatum.support@gmail.com, y la persona lo envía. El usuario lo lee y
  publica a mano las opiniones que apruebe.

**Dudas:**
- ¿Hay que nombrar en Privacidad las opiniones y sugerencias que llegan por correo, y cuánto tiempo
  se guardan?
- ¿Vale la casilla tal cual?
- ¿Hace falta decir cómo retirar una opinión ya publicada? Propuesta de Web: «Si quieres que la
  quitemos, escríbenos.»

## 9. Novedades

- Recién llegado: «Sueño», «Tareas y gimnasio nuevo», «Diseño nuevo». Todo ya está en la app,
  según el tablón.
- En estudio: «App Store. Konsta en la tienda del iPhone. Lo decidimos con los Fundadores.» y
  «Google Play. Lo mismo para Android.» Es lo que pone el tablón: decisión el 15 feb.
- «Tu idea: lo que más se pida, entra antes.»

**Duda:** «Lo decidimos con los Fundadores». El tablón dice que se sale si los Fundadores siguen
usándola. ¿Vale así o mejor «Lo decidimos en febrero»?

## 10. Ayuda

- Instalar en iPhone: Safari, Compartir, «Añadir a pantalla de inicio». En Android: Chrome, menú,
  «Instalar app».
- Preguntas: las mismas de `apuntate.html`, más «¿Funciona sin internet? Sí. Apuntas en el metro o
  en clase y se guarda igual. Cuando vuelve la conexión, se pone al día.»
- Contacto: «Escríbenos cuando quieras. Respondemos en persona.» con usadatum.support@gmail.com.

## 11. Otros

- Letras nuevas (Bricolage Grotesque y Geist): licencia libre SIL OFL, guardadas en la propia web
  (no se carga nada de Google al visitar).
- Modo claro y oscuro: se guarda en el navegador la elección (`konsta-web-tema`), nada más.
- Cloudflare Web Analytics sigue igual que en la página de apuntarse.

---

## Respuesta de Legal

(Por rellenar.)
