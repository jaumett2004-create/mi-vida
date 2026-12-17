# Guía de movimiento de Datum («Diseño nuevo»)

La app nueva se basa en lo que el usuario eligió en la maqueta **botones de cristal**
(`docs/app/maquetas/botones-cristal.html` · https://claude.ai/artifact/PyjtvndMyNbTe26PPX1Qgt).
Favoritos: 10, 13, 15, 18, 19, 21–27, 29, 31–35, 37 (y probar 39–48). No gustaron: 20, 36, 38, el vaso-tic con líquido.

## Las 6 reglas

| # | Regla | Ejemplo cotidiano | En la maqueta |
|---|---|---|---|
| 1 | **Una sola pieza que se transforma.** Nada desaparece para que salga otra cosa: el botón se estira, cambia de color y de texto. | Plastilina: la misma bola cambia de forma | 18, 19, 22, 33, 37 |
| 2 | **Sigue al dedo.** Lo que se puede mover va pegado al dedo y, al soltar, sigue con el mismo impulso hasta su sitio. | Una canica que lanzas | 23, 27, 39–48 |
| 3 | **Nunca un corte.** Si tocas a mitad de un movimiento, da la vuelta desde donde está (muelles, no animaciones fijas). | Un columpio que frenas | todos |
| 4 | **Números que ruedan.** Las cifras cambian como un cuentakilómetros. | El marcador del coche | 10, 24, 31, 32, 43 |
| 5 | **En cascada.** Lo que aparece llega uno detrás de otro, como una ola. | Fichas de dominó | 15, 25, 28, 29, 30 |
| 6 | **El color llega al elegir.** En reposo, blanco y negro; el color del hábito o el rojo aparecen cuando haces algo. | Un rotulador que pinta solo lo que tocas | 13, 19, 27, 34 |

Además: vibración suave al encajar (solo funciona en Android; Safari no deja que una página haga vibrar el iPhone),
y con «Reducir movimiento» del iPhone todo pasa al instante (sin animaciones).

## Herramientas en el código

`src/ui/motion.js` (sin librerías, gratis):

| Pieza | Para qué |
|---|---|
| `Spr` | Muelle que se puede redirigir a mitad sin saltos |
| `liquid(lente, eje)` | Lente que se estira al viajar (horizontal o vertical) |
| `drag(el, {start, move, end})` | Seguir al dedo con velocidad para soltar con inercia |
| `scrub(barra, botones, lente, …)` | Lente que se arrastra por encima de unas opciones |
| `isV2()` / `setV2()` | Interruptor «Diseño nuevo» (se guarda solo en ese aparato; no toca los datos) |

`src/ui/v2.js` aplica cada pieza solo si el interruptor está encendido. Los estilos van al final de `src/style.css`, bajo `body.v2`.

## Dónde va cada botón (plan por fases)

| Fase | Pantalla | Qué se pone | Botones de la maqueta | Estado |
|---|---|---|---|---|
| 0 | Toda la app | Interruptor en ⚙️ Ajustes → La app → «Diseño nuevo (en pruebas)», o el enlace `?diseno=nuevo` | – | ✅ hecho |
| 0 | iPhone | Barra flotante **Hoy · Agenda · ＋ · Dinero · Tú** con lente que sigue al dedo; el resto de apartados, en ☰ | 23 | ✅ hecho |
| 0 | iPad | La barra de siempre (abajo o lateral) con la lente que sigue al dedo | 23 | ✅ hecho |
| 0 | Ajustes | Interruptores con bolita que se estira al apretar | 48 (parte) | ✅ hecho |
| 1 | Hoy | Hábitos: marcar → el círculo se llena del color del hábito → el tic se dibuja → el título se tacha a lápiz → la fila baja deslizándose al final; deslizar a la derecha para cumplir | 19, 39 | ✅ hecho (la racha, 24, queda para la fase 5) |
| 1 | Hoy | Nota del día que rueda como un cuentakilómetros, aros que crecen, porcentajes que cuentan; cada pantalla entra en cascada | 10, 32 | ✅ hecho |
| 2 | Agenda | Tira de días con lente blanca y círculo rojo, arrastrable | 27 | ✅ hecho (agenda2.js) |
| 2 | Agenda | Recordatorio que se abre en horas | 33 | ✅ hecho (agenda2.js) |
| 3 | Dinero | Añadir gasto (píldora → tarjeta → «guardado»), gasto que vuela al total, dividir | 22, 31, 43 | hecho en la app (dinero2.js) |
| 3 | Dinero | «Ver más» en cascada, exportar con barra | 29, 37 | «Ver más» hecho en la app; exportar pendiente (la app aún no exporta) |
| 4 | Tareas | Completar: tachado a lápiz y baja a «Hechas» | 35 | pendiente |
| 4 | Notas | Fijar nota que sube flotando | 28 | pendiente |
| 5 | Hábitos | Fila que se abre con la semana; colores en abanico; ordenar arrastrando | 25, 34, 45 | pendiente |
| 5 | Perfil/Tú | Racha, objetivo semanal, preguntas, carrusel de semanas | 24, 32, 26, 46 | pendiente |
| 6 | Sueño / Mi día | Rueda de minutos, carita de ánimo, cuadro ánimo/energía | 40, 41, 47 | según gusten |

Regla de seguridad: cada fase se hace **detrás del interruptor**. Con él apagado la app se ve como siempre.
Nada de esto cambia cómo se guardan los datos.
