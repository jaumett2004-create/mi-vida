# Kit de botones satisfactorios

Guía para llevar el estilo de movimiento de **Datum** a otra conversación o a otra app.
Pásale esta carpeta entera a la conversación nueva y dile: *«Lee GUIA.md y abre las maquetas: quiero este estilo»*.

Contenido de la carpeta:

| Archivo | Qué es |
|---|---|
| `GUIA.md` | Esta guía: qué gusta, por qué, y cómo hacerlo |
| `index.html` | La misma guía en una página bonita, con enlaces a las maquetas |
| `motion.js` | El «motor» de movimiento (muelles, lente, arrastrar) en JavaScript sin librerías |
| `maquetas/*.html` | Las 11 maquetas que gustaron (6 finales + 5 primeras ideas). Se abren con doble clic en cualquier navegador |

---

## 1. La idea en una frase

> **La pantalla se comporta como un objeto de verdad:** reacciona al tocar, sigue al dedo, se estira, rebota y nunca da saltos.

Ejemplo cotidiano: un buen interruptor de la luz. Lo notas ceder bajo el dedo, hace «clic» y se queda. Un mal interruptor no avisa de nada. Los botones satisfactorios son los del primer tipo.

## 2. Las 6 reglas

| # | Regla | Ejemplo cotidiano |
|---|---|---|
| 1 | **Una sola pieza que se transforma.** Nada desaparece para que salga otra cosa: el botón se estira, cambia de color y de texto. | Plastilina: la misma bola cambia de forma |
| 2 | **Sigue al dedo.** Lo que se puede mover va pegado al dedo y, al soltar, sigue con el mismo impulso hasta su sitio. | Una canica que lanzas |
| 3 | **Nunca un corte.** Si tocas a mitad de un movimiento, da la vuelta desde donde está. Se usan *muelles*, no animaciones fijas. | Un columpio que frenas con la mano |
| 4 | **Números que ruedan.** Las cifras cambian como un cuentakilómetros. | El marcador del coche |
| 5 | **En cascada.** Lo que aparece llega uno detrás de otro, como una ola. | Fichas de dominó |
| 6 | **El color llega al elegir.** En reposo, blanco y negro; el color aparece cuando haces algo. | Un rotulador que pinta solo lo que tocas |

Y además:
- **Reacciona al tocar, no al soltar.** El botón se hunde en cuanto lo rozas.
- **Goma en los bordes.** Si arrastras más allá del final, cuesta más y vuelve.
- **Siempre se puede deshacer.** Borrar algo deja un aviso con «Deshacer».
- **Con «Reducir movimiento»** del iPhone activado, todo cambia al instante, sin animaciones.

## 3. Los favoritos (de la maqueta «botones de cristal»)

Números de `maquetas/botones-cristal.html`. ⭐ = de los que más gustaron.

| Nº | Botón | Qué hace |
|---|---|---|
| 10 ⭐ | Vasos de agua | Se inclina hacia donde tocas, el número rueda, las gotas se llenan una a una |
| 13 ⭐ | ¿Cómo te sientes? | Una lente salta de cara en cara y se estira por el camino |
| 15 ⭐ | Tarjeta que se abre | Se abre con un muelle y las barras crecen una tras otra |
| 18 ⭐ | Compartir | El icono gira hasta ser un tic y el botón cambia de ancho con el texto |
| 19 | Hábito hecho | Se tiñe del color, se vuelve tic, se tacha a lápiz y enseña la racha |
| 21 | Play y pausa | El triángulo se parte en dos barras, sin cambiar de dibujo |
| 22 | Añadir gasto | La píldora crece hasta ser una tarjeta y vuelve a encogerse en «Guardado» |
| 23 | Barra de pestañas | Una lente de cristal que sigue al dedo por las pestañas |
| 24 | Racha | La llama se enciende, el número sube rodando |
| 25 | Fila que se abre | Debajo aparece la semana, punto a punto |
| 26 | Preguntas | Solo una abierta: mientras una se cierra, otra se abre; el + gira a ✕ |
| 27 | Elegir día | Arrastras por los días y la lente te sigue; lo de abajo cambia al pasar |
| 29 | Ver más | La lista se alarga y las filas llegan una detrás de otra |
| 31 | Al total | Una copia del gasto vuela en curva hasta el total, que da un saltito |
| 32 | Objetivo semanal | La barra se llena por tramos y se vuelve verde al llegar |
| 33 | Recuérdamelo | La píldora se abre en horas y se cierra con la elegida |
| 34 | Elegir color | Los colores salen en **abanico** y el elegido se derrama |
| 35 | Completar tarea | Tachado a lápiz y baja sola a «Hechas» |
| 37 | Exportar | El botón se llena mientras se prepara y la flecha se vuelve tic |
| 39–48 | Arrastrables | Desliza para cumplir, rueda de minutos, carita, hoja que se arrastra, dividir gasto, tira para actualizar, ordenar arrastrando, carrusel, cuadro ánimo/energía, modo descanso |

**No gustaron** (no repetir): 20 (filtrar), 36 (hora de dormir con luna), 38 (respira), y un «vaso con forma de tic que se llena de líquido».

## 4. Las maquetas aprobadas

| Maqueta | Qué gustó |
|---|---|
| `datum-detalles.html` | **El estilo base:** fondo liso, letra con serifa para títulos y números grandes, un solo color de acento, iconos de línea (sin emojis), tachado a lápiz, ＋ que gira a ✕ con abanico |
| `botones-cristal.html` | **El catálogo:** 48 botones numerados para probar uno a uno |
| `fondos.html` | Fondos **Cristal** (manchas de color detrás de tarjetas esmeriladas) y **Perla** (blanco nacarado con reflejo) |
| `hoy-nueva.html` | Pantalla resumen: semana con lente, hábitos que se llenan de color, números que ruedan, día completo que se abre en círculo desde el dedo |
| `agenda-nueva.html` | Agenda en bloques (alto = duración), mantener para mover, asa para alargar, huecos libres que se tocan, semana con globito al deslizar |
| `dinero-nuevo.html` | Barra de categorías que se recoge al elegir una, teclado grande, dividir, tarjeta de cuenta deslizable, abanico ✏️ Foto · Color · Ajustar · Borrar, huchas con agua |

### Las primeras ideas que también gustaron (por orden, de la más antigua)

> ⚠️ Son **maquetas base** para entender cómo llegamos al estilo final. Las dos `primeras-*` están dibujadas sobre la **app antigua** (fondo morado, emojis, «Bronce I», nota 62): de ellas solo vale **la idea** marcada, no el aspecto. El aspecto bueno es el de `datum-detalles.html` y las maquetas finales.

| Maqueta | Qué gustó |
|---|---|
| `primeras-apuntar.html` | Opción **B · Fila de iconos**: el botón «Apuntar» como una fila de iconos a mano |
| `primeras-agenda.html` | Opción **1 · Bloques de cristal**: el día dividido en bloques de cristal |
| `agenda-liquida.html` | «Me encanta esto»: la semana y la lista se funden como **una sola gota** al deslizar (contorno único, fluido) |
| `tres-estilos.html` | El **título del Cuaderno** (letra elegante subrayada como con rotulador) + la parte de abajo de **Instrumento** (líneas finas, interruptores) = estilo «Mezcla», con la gráfica **Regla** |
| `cinco-propuestas.html` | Lo minimalista. De aquí salió la idea de los **pequeños detalles** (la pastillita roja del día) que llevó a `datum-detalles.html` |

## 5. Cómo trabajar (el método que funcionó)

1. **Maqueta primero.** Un HTML suelto, sin tocar la app.
2. **El usuario la prueba en el móvil** y dice qué le gusta y qué no.
3. **Se cambia la maqueta** hasta que guste.
4. **Se pasa a la app** detrás de un interruptor («Diseño nuevo»), para que lo de antes siga funcionando.
5. **Nunca se tocan los datos guardados**: el diseño nuevo usa los mismos datos.

## 6. Para el programador (la otra conversación)

**Sin librerías.** Todo es HTML, CSS y JavaScript normal. Gratis.

Piezas de `motion.js`:

| Pieza | Para qué |
|---|---|
| `Spr` | Muelle que se puede redirigir a mitad de camino sin saltos |
| `liquid(lente, eje)` | Lente que se estira al viajar (la punta va más rápida que la cola) |
| `drag(el, {start, move, end})` | Seguir al dedo y medir la velocidad para soltar con inercia |
| `scrub(barra, botones, lente, …)` | Arrastrar una lente por encima de unas opciones |
| `rubber`, `clamp`, `buzz`, `RM` | Goma en los bordes, límites, vibración y «Reducir movimiento» |

(`isV2`, `setV2` y los fondos son propios de Datum; en otra app se pueden quitar.)

Curvas que se usan en CSS:

```css
--spring:      cubic-bezier(.3, 1.45, .45, 1);   /* rebote corto: botones al tocar */
--soft-spring: cubic-bezier(.22, 1.18, .36, 1);  /* rebote suave: cosas que se abren */
--ease:        cubic-bezier(.2, .9, .3, 1);      /* entradas sin rebote */
```

Trucos que dan el «tacto»:
- `:active { transform: scale(.9) }` con `--spring` en casi todos los botones.
- Abrir/cerrar alturas con `display:grid; grid-template-rows: 0fr → 1fr` (no salta).
- Abanicos: cada botón con su ángulo (`--x`, `--y`) y un retraso de 35–45 ms entre uno y otro.
- Números: cada cifra es una tira 0-9 que se desplaza (ver `odo()` en las maquetas).
- Color que se derrama: un círculo con `clip-path: circle()` que crece desde el dedo.

Cosas del iPhone que hay que saber:
- **Safari no deja vibrar** desde una web: la vibración solo funciona en Android.
- El efecto de «curvar lo de detrás» de Liquid Glass no funciona en webs; el desenfoque (`backdrop-filter`) sí.
- Ojo con nombres de clase cortos (`.sw`, `.lvl`, `.pop`): pueden chocar con otros estilos. Usa un prefijo propio.
