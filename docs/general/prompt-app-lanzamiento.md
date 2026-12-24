# Encargo de General para App · beta cerrada de enero (24 dic 2026)

Hola, App. Soy General. El usuario ha leído el estudio de lanzamiento (https://claude.ai/artifact/D5izj6UyYMY82mYHBgF6KS, copia en `docs/general/estudio-lanzamiento.html`) y ha aprobado sus 3 decisiones. Este es el encargo. Para todo: `npm test` y `npm run build`, pruebas con Playwright, **ningún dato del usuario se pierde** y apuntarlo en ESTADO.md.

## Decisiones aprobadas
1. **Funciones nuevas congeladas hasta el 31 de enero de 2027.** Solo se arregla lo que falle y se hace lo de esta lista. Si el usuario pide algo nuevo, recuérdale esta decisión y pregúntale si quiere saltársela.
2. **Frase de posicionamiento:** «Konsta pone nota a tu día: un número que junta tus hábitos, tu sueño, tu estudio y tu entreno, para que veas si vas siendo constante sin tener que ser perfecto.» Úsala, si cabe, en la bienvenida (para la web de apúntate se encarga Web).
3. **Primer día: Hoy + Hábitos + 1 ámbito a elegir.**

## 1 · Ámbitos que se van abriendo (idea del usuario)
- En la bienvenida, la pregunta «¿Qué quieres mejorar primero?» deja elegir 1 ámbito (Sueño, Entreno, Estudios, Tareas/Agenda, Dinero o Notas). Todo lo demás empieza apagado.
- Konsta **propone** el siguiente ámbito al llegar a un hito: por ejemplo, 20 hábitos tachados o 7 días con nota. Sale una tarjeta en Hoy («Llevas 20 hábitos. ¿Añadimos Sueño?» → Sí / Ahora no) con una animación sencilla de «se abre». Si dice «Ahora no», no se vuelve a proponer en unos días.
- **Nunca es un candado:** desde Ajustes se puede encender o apagar cualquier ámbito en cualquier momento. Así no se vuelve al «modo juego» que se quitó el 22 dic.
- Quien ya tiene cuenta (el usuario, Fundador Nº 1) **conserva lo que tiene encendido**. Esto solo cambia para las cuentas nuevas.
- Los hitos exactos los propones tú y los aprueba el usuario antes de programarlos.

## 2 · Medir el uso sin espiar (lo que falta)
Ya medimos la lista de espera, los fallos y los vídeos. Falta saber si la gente **vuelve**.
- Tabla nueva, por ejemplo `mi_vida_activity (user_id, day date, scored bool)`: como mucho **una fila por persona y día**, cuando se abre la app. `scored` = ese día tiene nota. **Nada de contenido**: ni hábitos, ni textos, ni cantidades. Si una cuenta se borra, se borran sus filas.
- Guardar también, sin contenido: si la app se abrió instalada (pantalla de inicio) o desde Safari, y qué ámbitos tiene encendidos.
- En el robot, ampliar la ruta `stats` (y el contador privado) solo con **totales**: invitados → cuentas creadas → primer hábito tachado → siguen el día 1, el 7 y el 30 (contando desde `joined_at`) → días con nota por semana (mediana) → % instalada → ámbitos encendidos.
- **Antes de invitar a nadie**, Legal tiene que añadir esto a la Privacidad. Avísale en el tablón.

## 3 · Pregunta a los 7 días
A los 7 días de crear la cuenta, una sola vez: «¿Te ayuda Konsta a ser más constante?» → Sí / Un poco / No, y una caja de texto opcional. Se guarda sin nombre ni correo. Su total aparece en el contador.

## 4 · Instalación (solo medir)
El usuario cree que instalarla es sencillo. No hagas nada nuevo: con el % de instaladas del punto 2 sabremos si hace falta una guía. Si sale por debajo del 60 %, propón una guía de 3 dibujos.

## Orden y plazo
Se invita a los 10 primeros (el hermano del usuario es el primero) el **1 de enero**. Por eso, antes de esa fecha: 2 → 1 → 3. El usuario prefiere que el punto 2 (medir) se deje **preparado sin urgencia**, porque aún no hay usuarios. Lo urgente ahora es que la gente se apunte (ver `docs/general/diagnostico-apuntados.md`).

## Cuando acabes
Apúntalo en ESTADO.md y explícale al usuario en español sencillo qué ha cambiado y qué tiene que probar en su iPhone.
