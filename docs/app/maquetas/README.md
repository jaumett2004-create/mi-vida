# Maquetas del rediseño

**`datum-detalles.html`** es la maqueta del estilo elegido para el rediseño (16 dic 2026).
Ábrela en el navegador. En línea: https://claude.ai/artifact/V3YqUdB2rufDjqnoSzTjkD

## Qué le gustó al usuario (no perder al pasarlo a la app)
- **Minimalismo**: fondo liso, una sola fuente con serif para títulos y números grandes, un único color de acento (rojo `#ff3d2e`), iconos de línea propios (**sin emojis**).
- **Píldora roja del día** que se estira al cambiar de día (y el puntito de la barra de abajo igual).
- **Tachado a lápiz** al marcar un hábito, check que se dibuja y onda roja.
- **Día completo**: pantalla roja que se abre en círculo desde el dedo.
- **＋ que gira a ✕** y abre 5 botones en abanico.
- **Números que ruedan** como un cuentakilómetros.
- **Tacto**: los botones reaccionan al tocar (no al soltar); arrastres que siguen al dedo; muelles que conservan el impulso al soltar; goma elástica en los bordes. «Va finísimo».
- **Agenda en bloques** (altura = duración, pasado gris, actual rojo, futuro contorno, huecos libres tocables, mantener para mover, asa para alargar) y **vista Semana** minimalista con **iconos de ámbito** (estudio, ocio, personal, salud, deporte, comida).
- En Semana, **mantener pulsado y deslizar** muestra un globito con qué es cada bloque o cuánto hueco libre hay; al soltar **no** entra en el día.

## Pantallas en la maqueta
Hoy · Agenda (Día/Semana) · Dinero (gastos rápidos, deslizar para borrar) · Sueño (esfera de 24 h con luna y sol arrastrables) · Perfil (mes en puntos, interruptores, modo oscuro en círculo) · Nota rápida (hoja con renglones).

## Decisiones del usuario tras leer el informe (16 dic 2026)
- **Rediseño antes de invitar.** Hay 0 apuntados: no importa retrasar la invitación. La primera impresión es lo más importante.
- **Sin prisa y con cariño:** pantalla a pantalla, siempre maqueta → prueba → app. Nada de plazos cortos que fuercen.
- **Empezar por Hoy.**
- **Emojis:** no hace falta reproducirlos todos. Un juego reducido de iconos de línea con lo que más usa la gente.
- **Menos pantallas:** juntar las que tengan relación (propuesta de mapa pendiente de aprobar).
- **El «juego»** (nivel, monedas, rangos): se deja fuera por ahora y se decide después. Tono **más serio**, menos «de marcianitos».
- **Colores:** la base es blanco/negro, muy limpia. **El usuario elige el color** de cada hábito o ámbito (p. ej., gimnasio y caminar en verde; leer y estudiar en naranja; o todo de un color). No imponer un solo rojo.
- **Gestos ocultos:** tutorial interactivo y/o **vídeo tutorial** «Saca el máximo partido» en Ajustes, con las animaciones y funciones.
- **Primera función nueva:** «un logro en el primer minuto» (crear un hábito y tacharlo en la primera sesión).
- Dinero: se verá más adelante cómo hacerlo.

## Maqueta Hoy v2 (16 dic 2026)
Aplica el mapa de 4 pestañas y las prioridades 2 y 5:
- **Hábitos arriba**: se ven sin bajar. La nota pasa a un anillo pequeño junto al título; al tocarlo se abre «Cómo sale tu nota» (hábitos 60 + agenda 20 + sueño 20).
- **Colores tuyos**: tocar el icono de un hábito abre 10 colores; «También a todo «Estudio»» pinta todos los del mismo ámbito. Base blanco y negro.
- **La primera vez**: Tú › «Ver la primera vez». Eliges un hábito sugerido, lo tachas y sale «Tu primer hábito, tachado». Luego un consejo sobre los colores.
- **Tú**: racha, números, calendario del mes, áreas (Sueño, Entreno, Estudios, Notas, Estadísticas) y Ajustes (modo oscuro, Reducir movimiento, aviso, vídeo «Saca el máximo partido» —pronto—).
- **Accesibilidad**: los hábitos se leen como casillas («marcado / sin marcar»), la nota se lee como «Nota del día: 70», los días de la semana tienen nombre; con «Reducir movimiento» todo cambia sin animaciones.
- Fuera el botón flotante de la luna; grises algo más oscuros para leerse mejor.

### Cambio: Hoy como resumen (16 dic 2026)
El usuario echaba de menos un **resumen** al abrir, como en otras apps. Ahora Hoy tiene:
- título + una frase resumen («Dormiste 7 h 45, llevas 3 de 5 hábitos y 3 de 6 planes») + la nota en el anillo;
- tarjeta **Hábitos**: un círculo de color por hábito; se marca con un toque. «Ver lista y colores» despliega la lista de antes;
- tarjetas **Sueño** (horas, 23:30 → 7:15, barras de la semana), **Dinero** (lo que queda del mes y el ritmo), **Agenda** (barra del día con la línea de «ahora», qué toca ahora y luego), **Pasos** y **Racha**. Cada tarjeta lleva a su pantalla.
- Los días futuros no se pueden marcar (tiembla y avisa).

### Probado y descartado: el vaso-tic con líquido (16 dic 2026)
**No le gustó al usuario; se volvió atrás.** Se deja anotado para no repetirlo.
- Bajo el título, grande: un **tic hueco** que se llena de **líquido verde espeso** (se mueve lento, como miel) según los hábitos hechos. Lleno = día completo (brilla).
- Al lado: «60 % del día hecho» y «Nota 70 ›» (abre «Cómo sale tu nota»).
- Al bajar, el tic **encoge y viaja** a la barra de arriba («Miércoles 16 · 3 de 5 · ✓»). El líquido se inclina un poco con la velocidad del dedo.
- Cada tarjeta lleva su **icono pequeño de color** (sueño índigo, dinero ámbar, agenda rojo, pasos verde, racha naranja) y la agenda muestra el icono del ámbito.
- Pendiente de decidir: si el líquido mide solo hábitos (ahora) o también la agenda.

## Maqueta «Hoy nueva» (16 dic 2026)
`hoy-nueva.html` · en línea: https://claude.ai/artifact/1CnqUWR8LBddzCTEz6BwVC
Junta el resumen de Hoy (estilo «detalles»: blanco/negro, serif, rojo solo para lo importante) con los botones de cristal favoritos:
semana con lente blanca y aro rojo que se arrastra (27), hábitos que se llenan de su color, tic que se dibuja, tachado a lápiz y fila que baja sola (19),
deslizar para cumplir (39), números que ruedan (10/32), día completo en rojo desde el dedo y racha que sube, hoja «Cómo sale tu nota» que se arrastra,
barra flotante con lente (23) y ＋ que gira a ✕ con abanico. Modo claro/oscuro. Pendiente de que el usuario la pruebe y diga qué cambiar.

## Crear cuenta (31 dic 2026)
`registro/` · en línea: https://claude.ai/artifact/4ijjVb3fF5U364scfyMPQ3
El orbe de verdad de la app, una pregunta cada vez (nombre, correo, contraseña y edad) y una luz por respuesta. Sin tarjeta ni pestañas. No crea cuentas. Pendiente de que el usuario la apruebe.
