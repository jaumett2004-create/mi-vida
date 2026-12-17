# Kit de botones satisfactorios

Manual para llevar este estilo de movimiento a cualquier app.
Pásale esta carpeta entera a la conversación nueva y dile: *«Lee GUIA.md y abre index.html y botones.html: quiero este estilo»*.

Contenido de la carpeta:

| Archivo | Qué es |
|---|---|
| `GUIA.md` | Esta guía: qué gusta, por qué, y cómo hacerlo |
| `index.html` | El manual en una página bonita: reglas y una ficha por botón |
| `motion.js` | El «motor» de movimiento (muelles, lente, arrastrar) en JavaScript sin librerías |
| `botones.html` | Los 29 botones para tocar. Se abre con doble clic en cualquier navegador |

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

## 2b. Que no parezca hecho por IA

Una app hecha con IA «se ve convincente, pero en cuanto la tocas, decepciona». Lo que la diferencia son **los pequeños detalles**.

**Lo que se ve**

| ✗ Típico de IA | ✓ Así sí |
|---|---|
| Recuadros con esquinas redondas para todo, cada uno con su emoji | Pocas tarjetas. Iconos de línea propios, sin emojis |
| Degradados morados, brillos, modo oscuro de serie | Fondo liso (blanco o negro). Un solo color de acento, que aparece al elegir |
| La misma letra para todo | Letra con serifa para títulos y números grandes; otra limpia para el resto |
| Mucho texto, datos y gráficas por todas partes | «Simple, pero no simpleza»: poco ruido, lo importante primero, que dé curiosidad ver qué hay dentro |
| Títulos genéricos: «Dinero», «Resumen» | Títulos que cuentan algo: «Llevas 181 € este mes» |
| Todo igual de importante | Un detalle que se recuerda: la pastillita roja del día, el lápiz que tacha, el ＋ que gira a ✕ |

**Lo que se siente al tocar**

| ✗ Se nota barata | ✓ Se nota cuidada |
|---|---|
| Pulsas y responde un instante tarde | Reacciona al tocar, no al soltar |
| Al deslizar, se para de golpe en el borde | Goma: cuesta más y vuelve |
| Al soltar el dedo, el movimiento se corta | Conserva el impulso y frena sola |
| Si tocas a mitad, salta | Da la vuelta desde donde está |
| Cosas que aparecen de golpe | Llegan en cascada |

**La prueba final:** ¿lo enseñarías en un vídeo corto y nadie diría «esto está hecho con IA»?

## 3. Los 29 botones

Están para probar en `botones.html` (con el mismo número) y explicados en fichas en `index.html`. ★ = los cuatro que dieron origen a todo.

| Nº | Botón | Úsalo para |
|---|---|---|
| 10 | Vasos de agua ★ | Contar algo poco a poco |
| 13 | ¿Cómo te sientes? ★ | Elegir entre 3–6 iconos |
| 15 | Tarjeta que se abre ★ | Detalle o gráficas escondidas |
| 18 | Compartir ★ | Acción con confirmación |
| 19 | Hábito hecho | Marcar hecho y premiar con racha |
| 21 | Play y pausa | Empezar y parar |
| 22 | Añadir gasto | Añadir rápido sin cambiar de pantalla |
| 23 | Barra de pestañas | La barra de abajo |
| 24 | Racha | Celebrar días seguidos |
| 25 | Fila que se abre | Filas con más detalle |
| 26 | Preguntas | Una abierta a la vez |
| 27 | Elegir día | Calendarios |
| 29 | Ver más | Listas largas |
| 31 | Al total | Sumar a un total |
| 32 | Objetivo semanal | Progreso con meta |
| 33 | Recuérdamelo | Elegir hora o aviso |
| 34 | Elegir color | Personalizar color |
| 35 | Completar tarea | Listas de tareas |
| 37 | Exportar | Procesos que tardan |
| 39 | Desliza para cumplir | Marcar hecho con un gesto |
| 40 | Rueda de minutos | Elegir números |
| 41 | ¿Qué tal el día? | Puntuar |
| 42 | Hoja que se arrastra | Paneles desde abajo |
| 43 | Dividir un gasto | Repartir entre dos |
| 44 | Tira para actualizar | Recargar |
| 45 | Ordena arrastrando | Ordenar a mano |
| 46 | Semanas en carrusel | Pasar semanas o fotos |
| 47 | Ánimo y energía | Elegir en dos ejes |
| 48 | Modo descanso | Interruptores importantes |

**No repetir:** filtros que saltan de golpe, animaciones de «respira» que obligan a esperar, dibujos decorativos que no hacen nada y líquidos dentro de formas raras.

## 4. Cómo pedirlos

Por número: *«quiero el 19 para marcar tareas»*, *«la barra de abajo como el 23»*.

## 5. Cómo trabajar (el método que funcionó)

1. **Maqueta primero.** Un HTML suelto, sin tocar la app.
2. **El usuario la prueba en el móvil** y dice qué le gusta y qué no.
3. **Se cambia la maqueta** hasta que guste.
4. **Se pasa a la app** detrás de un interruptor, para que lo de antes siga funcionando.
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
- Números: cada cifra es una tira 0-9 que se desplaza (ver `odo()` en `botones.html`).
- Color que se derrama: un círculo con `clip-path: circle()` que crece desde el dedo.

Cosas del iPhone que hay que saber:
- **Safari no deja vibrar** desde una web: la vibración solo funciona en Android.
- El efecto de «curvar lo de detrás» de Liquid Glass no funciona en webs; el desenfoque (`backdrop-filter`) sí.
- Ojo con nombres de clase cortos (`.sw`, `.lvl`, `.pop`): pueden chocar con otros estilos. Usa un prefijo propio.
