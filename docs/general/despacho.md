# «Despacho Konsta» · la app para llevar Konsta (General, 31 dic 2026)

Pedido del usuario: una app para tenerlo todo en un sitio, **con su propio icono** para no confundirla con Konsta.

**Decisión de General:** el Despacho es el **contador que ya existe** (`usadatum.pages.dev/contador`, con su llave y su icono propio) convertido en una web app más grande. Así ya tiene llave, acceso a los apuntados e icono, y no hace falta empezar de cero.
- Lo lleva **Web** (es suyo el contador). **App** le da en el robot lo que necesite de la nube. **Legal** mira la lista de apuntados.
- No es Konsta: no rompe la congelación de funciones de Konsta.

## Lo más importante (primera versión)
1. **Friso de vídeos** 🎞️: una tira de días que se desliza de lado (hoy en el centro). En cada día, tarjetas de colores con los vídeos programados: red (TikTok, Instagram, YouTube), hora, título y estado (preparado, programado, publicado). Muy visual.
2. **Mini campañas** 📣: cada una con nombre, fechas, objetivo (por ejemplo, «Comenta KONSTA»), redes, sus vídeos en el friso y cómo va (apuntados que ha traído, con `?src=`). Una barra que dice cuántos días le quedan.
3. **Apuntados** 👥: lo que ya enseña el contador (totales, por red y por día) **y la lista**: Nº, fecha, red y si ya ha creado la cuenta. El correo, oculto por defecto (se toca para verlo).

## Después (segunda versión)
- ✅ Tareas (con fecha y rol) · 💡 Ideas (apuntar en 5 segundos) · ✉️ Correos por enviar (a quién y para qué)
- 📊 Redes: botones a los perfiles de TikTok, Instagram y YouTube, y una tabla semanal (visitas, seguidores, apuntados)
- 💶 Dinero: ingresos y gastos, con el total del mes
- 📁 Docs: **enlaces** a lo importante (Términos, Privacidad, facturas en Drive). Las facturas se quedan en Drive.

## Reglas
- Se abre con la llave del contador. La llave no se guarda en el código.
- Lo que se apunte (tareas, dinero, campañas…) se guarda en la nube para verlo igual en el iPhone y en el iPad, en una tabla aparte que solo lee y escribe el robot con la llave. Nunca se mezcla con los datos de los usuarios de Konsta.
- Icono distinto al de Konsta (por ejemplo, una carpeta o un panel, con los colores de Konsta) y nombre corto en la pantalla de inicio: «Despacho».
- Nunca se borra ni se cambia nada de la lista de apuntados desde el Despacho: solo se mira.
