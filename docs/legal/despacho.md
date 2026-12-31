# Despacho Konsta y la lista de apuntados · Legal (31 dic 2026)

**Respuesta corta:** el usuario puede verlo. **Privacidad no cambia**: es el mismo responsable, que mira los mismos datos para lo mismo (gestionar la lista y las plazas). Nadie nuevo los ve.
El registro de actividades se actualiza (v1.5): actividad 4, «quién lo ve», y medidas de seguridad.
Pero la lista **con correos** es lo más delicado que tendrá la web. Si alguien consigue la llave, se lleva los correos de todos.
Por eso, normas obligatorias:

## Normas para Web (página) y App (robot)
| # | Norma | Quién |
|---|---|---|
| 1 | La lista llega **sin correos**: Nº, fecha, red (`src`) y «tiene cuenta: sí/no». Nada más: ni textos de las casillas, ni opinión, ni otros datos | App |
| 2 | El correo se pide **de uno en uno**, al tocar una fila: una llamada al robot por persona, con la llave. Nunca todos de golpe | App + Web |
| 3 | Límite en el robot: como mucho **30 correos por hora**. Si se pasa, que pare y avise. Así, quien robe la llave no puede llevárselos todos | App |
| 4 | **Sin botones** de descargar, exportar, copiar todos o enviar a todos | Web |
| 5 | **Solo mirar**: desde el Despacho no se borra ni se cambia nada de la lista (ya está en `docs/general/despacho.md`) | App + Web |
| 6 | El robot **no apunta correos** en sus registros (logs) | App |
| 7 | La página lleva `noindex`, **sin Web Analytics** y sin nada cargado de fuera (letras incluidas) | Web |
| 8 | Llave: larga, de 20 caracteres o más y al azar. En el código solo va su huella (como ahora). Hay un botón **«Cambiar llave»** o un paso escrito para hacerlo si se pierde | App |
| 9 | La llave **no viaja en enlaces**. Se escribe una vez y se guarda en el aparato, con un botón «Salir» que la borra. Si hoy va en `#llave`, cambiarlo | Web |
| 10 | Las tablas nuevas del Despacho (tareas, dinero, campañas…) son aparte, con RLS cerrado: solo el robot. **Nunca guardan correos** de apuntados: se refieren a la persona por su **Nº** | App |

## Para el usuario
- Abre el Despacho solo en tu iPhone y tu iPad, que tienen código y Face ID. **Nunca** en un ordenador ajeno.
- No hagas capturas de la lista con los correos visibles, ni las mandes a nadie, tampoco a un chat de IA.
- Si crees que alguien ha visto la llave: cámbiala ese día y sigue el `plan-emergencia.md`.

## Más adelante (segunda versión)
- **Correos por enviar**: por Nº, no por correo. El envío se hace desde la página Fundadores, que ya cumple las normas.
- **Dinero**: cuando haya ventas, **no** copiar nombres ni correos de los compradores. Solo importes y fechas; las facturas se quedan en Drive o en la pasarela. Legal lo revisa antes de hacerlo.

*Lista de control, no asesoría legal.*
