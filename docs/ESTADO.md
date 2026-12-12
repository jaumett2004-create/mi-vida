# Tablón de Datum

Lo actualiza cada conversación de Claude al terminar algo. Lo más nuevo va arriba.

## Conversaciones

| Conversación | Lleva | Carpeta |
|---|---|---|
| 🛠 **App** | La app, la web de apúntate, la nube (Supabase), errores | `src/`, `public/`, `docs/app/` |
| 📣 **Marketing** | Reels, redes, calendario, estadísticas | `docs/marketing/` |
| ⚖️ **Legal** | Privacidad, términos, impuestos, ventas | `docs/legal/` |
| 🌐 **Web** | Web de apúntate (usadatum.pages.dev), contador | `public/apuntate.html`, `scripts/web.mjs` |
| 🧭 **General** | Asesor: visión de conjunto, prioridades, decisiones entre temas | `docs/README.md`, este tablón |

## Pendientes

| Tema | Qué | Quién |
|---|---|---|
| 📣 | Revisar la cuenta de Instagram (pública, de creador, publicado como Reel) | Usuario |
| 📣 | Sáb 12 dic: capturas del Reel 2 explicado (Resumen de TikTok + guardados; IG y YT si se puede) | Usuario → Marketing |
| 📣 | Vie 18 dic: subir **Reel 2 v3** (`entregas/Reel2-66dias-v3.mp4`) en TT · IG · YT | Usuario |
| 📣 | **1 vídeo al día** del 12 al 18 dic según `docs/marketing/calendario.md` (pies de foto en `reels/fase3/README.md`). Escuchar antes con cascos | Usuario |
| 📣 | Cada lunes: capturas de estadísticas de la semana → Marketing ajusta los siguientes | Usuario → Marketing |
| 📣 | Ya existen los apartados Sueño y Tareas y el gimnasio nuevo: material para reels (el vídeo de «dormir 6 h» ya tiene pantalla en la app) | Marketing |
| 🛠 | Invitar a la lista de espera (dentro de ~1 semana): pasos 1, 3 y 4 de `docs/app/pasos-usuario.md` | Usuario |
| 🛠 | Borrar en Cloudflare el proyecto viejo `mi-vida` (mi-vida-dzl.pages.dev) | Usuario |
| 🛠 | Más adelante: mudar la app a una dirección propia sin perder datos | App |
| 📣 | Grabar tomas reales (lista en `docs/marketing/tomas.md`) y pasarlas a Marketing | Usuario |
| 🛠 | Privacidad punto 6: cambiar a «Tu cuenta → 📦 Descargar mis datos» (texto exacto en `docs/legal/encargo-privacidad.md`, Encargo 2) | App |
| 🛠 | Correo de invitación: usar los textos de `docs/legal/fundadores.md` («Correo de invitación»): avisa de usar el **mismo correo** y de los 30 días | App |
| ⚖️ | Guardar las facturas de ElevenLabs en una carpeta del correo | Usuario |
| ⚖️ | **8 ene 2027**: revisar si seguir pagando ElevenLabs según las estadísticas (el 11 ene se renueva y cobra 7 €) | Usuario + Legal + Marketing |
| 🛠 | Aviso: Supabase tiene mantenimiento el **15 dic, 15:15–16:15**: la app y la lista de espera pueden fallar esa hora. No publicar vídeos justo entonces | Todos |

## Últimos cambios
- 12 dic 2026 · Marketing: vídeo nuevo «¿Cuántos días has entrenado este mes?» (fase 4: reto + promesa «al final: el truco» + dato + app en el giro), para hoy. Voz de pago: 544 letras (v1 descartada por falta de promesa); quedan 31.966.
- **12 dic 2026 · App**: «Simple, pero no simpleza»: menos texto y menos bloques. **Hoy** pasa de 9 bloques a 5 (Saludo → ＋ Apuntar → Nota de hoy → Stats → Organizar mi día; y la Misión). Fuera de Hoy: las 3 rachas (ya en Perfil), el párrafo largo de stats (la stat floja ya se marca en su pastilla), Respirar (sigue en el menú ☰) y «Para pensar hoy» (ahora dentro del **Diario**). **Sueño**: fuera Regularidad, Jet lag social y las explicaciones de cada paso del plan; «Lo que dice la ciencia» pasa a un botón «📚 Consejos». **Perfil**: sin la tarjeta repetida «Sueño y rendimiento». **Hábitos**: sin «fuerza media». **Dinero**: «Añadir tus cuentas» en una línea. **Menú**: sin Sonido ni Copia (están en Ajustes) y sin descripciones. Frases de ayuda recortadas en Estudios, Entreno, Dinero y Tareas. No se ha borrado ningún dato. Hoy: 150 → 81 palabras; Sueño: 425 → 205.
- **12 dic 2026 · App**: «Apuntar» más agradable: (1) las pastillas de «Hoy llevas» se pueden tocar y te llevan a su sitio (💶 → Dinero, ✅ → Hábitos, 😴 → Sueño, 📚 → Estudios, 🏋️ → Entreno; ánimo y agua → registro del día); (2) al guardar algo desde Apuntar (botón grande o ＋ flotante) sale un ✓ verde «¡Apuntado!» con sonido, y la pastilla que ha cambiado da un saltito. Si cierras sin guardar, no sale nada. Probado en iPhone y iPad.
- **12 dic 2026 · App**: botón flotante **＋** (abajo a la derecha) en Hábitos, Agenda, Tareas, Entreno, Sueño, Estudios y Dinero: abre el mismo menú «Apuntar» sin volver a Hoy. No sale en Hoy (ya está el botón grande), Perfil ni Ajustes. Las listas tienen un hueco al final para que el ＋ no tape lo último. Probado en iPhone y iPad. Ideas propuestas y pendientes de que el usuario elija: fila «lo de siempre», chips de «Hoy llevas» tocables, celebración al guardar.
- **12 dic 2026 · App**: Hoy más limpio: los 6 botones rápidos, el «Registro rápido del día» y el botón del Diario pasan a **un solo botón «＋ Apuntar»** (con lo que llevas hoy: ✅ hábitos · 💶 gasto · 😴 sueño…). Al tocarlo, un menú de 9 ámbitos (Hábito, Dinero, Evento, Tarea, Estudio, Entreno, Sueño, Mi día, Diario) que abre la ficha completa de cada uno (evento con tipo, título, movible…). Los ámbitos apagados en Ajustes no salen. Arreglado también un fallo antiguo: al abrir una hoja después de otra, lo que dejaba «escuchando» la anterior podía dar errores. Pendiente: la caja para escribir «gasté 10 € en café» (decidido: con reglas, gratis y sin sacar datos del móvil).
- **12 dic 2026 · App**: arreglado el aviso «😴 a la cama» (y briefings / eventos): el robot los lee de una lista que la app sube a la nube, pero la app solo la subía **al cambiar algo**. Abrir la app o traer datos del otro aparato no la ponía al día, así que la nube podía quedarse con una lista vieja (sin el aviso de dormir) o vacía tras 7 días sin tocar nada. Ahora se prepara al abrir y, si cambió, se sube (una sola vez por versión: iPhone e iPad no se la pasan en bucle). Probado con Playwright. Pendiente: que el usuario confirme si esta noche le llega.
- 12 dic 2026 · Marketing: Día 66 descartado (parece anuncio); Comida pasa al 16, Frase al 17, Reel 2 v3 al 18. Franklin empieza directo en «app de hábitos» (23 s).
- 12 dic 2026 · Marketing: 5 pasos de historia aplicados a los 7 vídeos por subir (final corto, Día 66 a 14,6 s con la frase final fija, pies de foto con pregunta). Sin gastar ElevenLabs.
- 12 dic 2026 · Marketing: se queda el orden original (hoy Reto, Día 66 el mié 16).

- **11 dic 2026 · App**: Ajustes ordenados en 5 apartados (elegido por el usuario, opción A: una página con títulos): 👤 Tu cuenta (nombre, cuenta, copia) · 🗓️ Tu día (horario base, ámbitos, avisos) · 🎨 La app (partes, modo juego, sonidos, colores día/noche) · ❓ Ayuda (tutoriales, bienvenida) · 📄 Legal (privacidad, términos). No cambia ninguna opción, solo el orden.
- **11 dic 2026 · App**: el usuario ha probado en el iPhone Términos, «Descargar mis datos» y el aviso al crear cuenta ✅.
- **11 dic 2026 · Legal**: el usuario ha ocultado el Reel 3 (voz del plan gratis) ✅. Ya no queda publicado nada con voz del plan gratis. Revisión de ElevenLabs confirmada el **8 ene**.
- **11 dic 2026 · App**: ① privacidad.html punto 6 → «Tu cuenta → 📦 Descargar mis datos» (texto del Encargo 2). ② Invitaciones: página privada **usadatum.pages.dev/invitar#llave** (misma llave que el contador). Enseña los 10 siguientes de la lista; «✉️ Escribir correo» abre el correo ya escrito con el texto de Legal (versión 🏅 Fundador o normal, con su Nº, su correo y la fecha límite = hoy + 30 días); «✅ Ya lo he mandado» apunta `invited_at`. La norma 2 ya es automática: si un invitado no entra en 30 días, su plaza pasa al siguiente (también al marcar Fundador al crear la cuenta).
- **11 dic 2026 · Legal**: revisado lo publicado por App ✅. Decidido: (1) privacidad punto 6 → «Descargar mis datos» (Encargo 2); (2) el correo de invitación avisa de usar el mismo correo, da el plazo de 30 días y una salida si se equivocan (textos en `fundadores.md`). Fecha de revisión de ElevenLabs unificada: 8 ene.
- **11 dic 2026 · Web**: enlace «Términos» en el pie de apuntate.html, junto a Privacidad y con el mismo estilo (encargo de Legal, punto 3). Probado: abre `terminos.html`.
- **11 dic 2026 · App**: Términos hechos. `public/terminos.html` con los 14 puntos (mismo estilo que privacidad; también en la web de apúntate: `usadatum.pages.dev/terminos.html`). Al crear cuenta: «Al crear tu cuenta aceptas los Términos y la Privacidad» con enlaces. Ajustes: fila «Términos de uso» bajo Privacidad. Tu cuenta: botón **📦 Descargar mis datos** → archivo `datum-mis-datos-FECHA.json` con todo lo apuntado + correo, usuario y Nº de Fundador (sirve también como copia para recuperar). Los encargos de Fundadores y privacidad ya estaban hechos.
- **11 dic 2026 · Web**: `scripts/web.mjs` ya publica `terminos.html` en usadatum.pages.dev en cuanto exista. El enlace «Términos» en el pie de apuntate.html se pone cuando App cree la página (si no, sería un enlace roto). **App: avisad en el tablón cuando esté.**
- **11 dic 2026 · Legal**: Términos de uso **aprobados** (`docs/legal/terminos.md`): titular «proyecto personal» por ahora, 30 días de aviso si cierra, 15 si cambian. Encargos a App y Web.
- **11 dic 2026 · App**: privacidad.html al día (encargo de Legal): en Supabase «Tus datos se guardan en servidores de Irlanda, dentro de la Unión Europea» + texto nuevo de las cláusulas; fila nueva **Cloudflare Pages** (web «apúntate») tras GitHub Pages; «Última actualización: 11 de diciembre de 2026».
- **11 dic 2026 · App**: Fundadores hecho. ① Al borrar la cuenta, si es Fundador sale antes «⭐ Eres Fundador Nº X. Si borras tu cuenta dejarás de ser Fundador y no se puede recuperar.» ② En la nube cada persona de la lista tiene ya su **Nº fijo** (columna `no`; antes se contaba y podía cambiar al borrar correos), y al entrar en la app con el mismo correo se apunta su `user_id`, `joined_at` (fecha de alta) y `founder` (Nº 1–100). La fila de un Fundador **no se puede borrar** ni por error; solo se borra si la persona borra su cuenta (norma 4). Solo columnas nuevas: no se ha borrado nada. En «Tu cuenta» sale «⭐ Fundador Nº X». Probado con una base de datos de prueba y con Playwright.
- **11 dic 2026 · Legal**: borrador de los Términos de uso (14 puntos, con las normas de Fundadores). Pendiente de aprobar; luego App crea `terminos.html` y un botón «Descargar mis datos».
- **11 dic 2026 · Legal**: región de Supabase comprobada: **West EU (Ireland)** → los datos no salen de la UE. Encargo para App con el texto exacto de privacidad (y añadir Cloudflare Pages).
- **11 dic 2026 · Web**: textos de Fundadores en `apuntate.html` (encargo de Legal): «Las 100 primeras personas en apuntarse tendrán:» y, en «¿Cuánto cuesta?», «Y si eres de los 100 primeros, nunca.». El mensaje tras apuntarse no se ha tocado.
- **11 dic 2026 · Marketing**: voces rehechas con ElevenLabs **Starter (pago)**: Reto, Sueño, Café, Franklin, Comida y Frase (mismo guion, voz Jaime, eleven_v4; cada frase recolocada en su sitio) + **Reel 2 v3** (voz nueva + primer segundo nuevo: racha de 21 días que se rompe), puesto el sáb 19 dic. Listado de voces con fecha e ID en `docs/marketing/voces.md`. Gastadas 1.880 de 34.390 letras. **Ojo Legal:** el Reel 3 publicado también lleva voz del plan gratis → ocultarlo.
- **11 dic 2026 · Legal**: Fundadores decididos: Nº 1–100, 30 días para entrar, todo Datum gratis mientras exista, borrar cuenta = renunciar, 1 plaza por persona. Encargo para App en `docs/legal/fundadores.md`.
- **11 dic 2026 · Legal**: el usuario ha ocultado Reel 1 con voz y Reel 2 explicado en TT, IG y YT ✅. Encargo a Marketing enviado.
- **11 dic 2026 · Legal**: vídeos con voz del plan gratis → **ocultar, no borrar** (para no parecer contenido repetido ni perder estadísticas). Reel 2 vuelve como versión nueva; Reel 1 con voz no.
- **11 dic 2026 · Legal**: ✅ **ElevenLabs Starter contratado** (comprobado: plan *starter* activo, 34.390 letras/mes, contador a 0). 1 € este mes, 7 €/mes después. Los audios nuevos ya tienen uso comercial. Marketing: rehacer las 8 voces.
- **11 dic 2026 · Legal**: decidido **pagar ElevenLabs Starter cada mes** (uso comercial permitido). Marketing rehace las voces de los 8 vídeos hechos en gratis. Revisión el 11 ene 2027.
- **11 dic 2026 · Legal**: ElevenLabs revisado: el plan gratis **no permite uso comercial**, y los vídeos de Datum lo son. Citar a ElevenLabs no lo arregla. Opciones en `docs/legal/elevenlabs.md`. Parar los vídeos con voz de la fase 3 hasta decidir.
- **11 dic 2026 · General**: el usuario ha probado las 9 mejoras en el iPhone: todo va bien y le gustan. Quitado de pendientes. Siguiente foco: Legal (primero ElevenLabs).
- **11 dic 2026 · General**: abierta la conversación General (asesor de conjunto). Añadida al cuadro de conversaciones.
- **11 dic 2026 · Marketing**: nuevo vídeo «¿Quién sigue estudiando el día 66?» (carrera de eliminación, sin voz, 0 créditos) → `entregas/Dia66-quien-sigue.mp4`, puesto el mié 16 en el calendario.
- **11 dic 2026 · Marketing**: primer segundo en movimiento en Sueño, Café, Franklin, Comida y Frase (misma voz, 0 créditos de ElevenLabs). Analizado el reel viral «Who still gets up at 4:30?» (en referencias.md) → propuesta «¿Quién sigue en el día 66?».
- **11 dic 2026 · Marketing**: nueva página `docs/marketing/aprendido.md` con lo que funciona y lo que no (marcador de los vídeos, pruebas en marcha, 5 lecciones). Se actualiza con cada estadística.
- **11 dic 2026 · Marketing**: datos de YouTube del Reel 2 explicado (957 vis. en 5 h, 58,7 % se queda, media 18 s): YouTube Shorts pasa del techo de ~500 de TikTok → subir siempre también a YouTube. Apuntado en calendario.md.
- **11 dic 2026 · App**: Tareas → ayudita ⚡: en tareas difíciles (prioridad alta o ≥ 45 min), el primer hueco que cae en tu hora de más energía (2-5 h después de despertarte) sale primero con ⚡. Solo si se sabe tu hora de despertar (apuntada o puesta en Sueño); si no, no aparece nada. El resto de huecos, igual que antes.
- **11 dic 2026 · App**: Sueño → en «Tu plan para esta noche» se pone directamente «Me quiero despertar a las…» y «Quiero dormir X h». El plan (café, cena, pantallas, cama) y el aviso «deja el móvil» se recalculan al momento con esa hora. Quitada la casilla confusa de «calcular sola».
- **11 dic 2026 · App**: Sueño → aviso «🌙 En 60 min, a la cama: deja el móvil» cada noche (va con los avisos del iPhone; se elige 30/45/60/90 min en Avisos). La hora sale del objetivo de horas y la hora de levantarse que apunta el usuario. Sin adivinar nada y sin tocar el robot ni la base de datos (usa la cola de avisos de eventos).
- **11 dic 2026 · App**: lista grande de mejoras publicada (9 cosas): ① marcar hábitos de ayer (hasta 3 días atrás) · ② Ajustes como apartado propio (ruedita al final del menú) y «Resumen semanal» en el menú · ③ 🐜 gastos hormiga en Dinero · ④ Hábitos → Mes por colores (calendario y tabla tipo Franklin) · ⑤ Perfil rediseñado (rango visible, menos naranja) y 19 logros nuevos difíciles (43 en total) · ⑥ Entreno: gimnasio tipo Hevy (serie anterior, ✓, descanso, plantillas, récord al momento), 25 deportes con calorías del Compendium y calorías del reloj · ⑦ apartado nuevo 😴 **Sueño** (nota de la noche, 14 noches, deuda, regularidad, jet lag social, plan para esta noche, qué te quita sueño, consejos con fuentes) · ⑧ apartado nuevo 📋 **Tareas** (te propone hasta 5 huecos y pregunta; nada se pone solo) · ⑨ tutorial al entrar por primera vez en cada apartado (saltar / apagar / volver a verlos en Ajustes). 96 pruebas OK; probado en iPhone y iPad.
- **11 dic 2026 · Marketing**: fase 3 · 6 vídeos de curiosidad con voz (reto de atención, dormir 6 h, café 547 €, Franklin, apuntar comida, frase falsa de Drucker) en `entregas/`. Reel 4 descartado (aburría). Ritmo nuevo: 1 vídeo al día. Regla 13 en `reels/fase3/README.md`.

- **11 dic 2026 · Marketing**: Reel 4 «POV: empiezas a apuntar tu vida» (antes/después día 1 → 35, 9,5 s, sin voz) listo en `entregas/Reel4-antes-despues.mp4`.
- **11 dic 2026 · Marketing**: analizado Lock-In (@try.lockin), competidor directo que «convierte tu vida en un videojuego»: sus millones de views son anuncios pagados; lo orgánico saca 1–5K. Lecciones en `docs/marketing/referencias.md`.
- **11 dic 2026 · Marketing**: Reel 3 rehecho más rápido (17,5 s; el golpe en el segundo 1 y Datum en el 4,7): `entregas/Reel3-jueves-rapido.mp4`.
- **11 dic 2026 · Marketing**: empieza la fase 2 (se enseña la app). Reel 3 «Lunes / jueves» hecho con trozos de la app animados, listo en `entregas/Reel3-lunes-jueves.mp4`. Análisis de Rimu (competencia) en `docs/marketing/referencias.md`.
- **11 dic 2026 · Marketing**: Reel 2 explicado publicado en TikTok, Instagram y YouTube.
- **11 dic 2026 · Marketing**: nuevo Reel 2 educativo de 47 s con voz (de dónde sale el mito de los 21 días y qué dice el estudio de la UCL), listo en `entregas/Reel2-66dias-explicado.mp4`. Al final dice de qué va la cuenta.
- **11 dic 2026 · Marketing**: resultado de la prueba de voz en TikTok: la curva es igual que sin voz (3,3 s de media frente a 3,4 s). Lo que falla es el mensaje del primer segundo. Siguiente prueba: el gancho concreto del Reel 2.
- **11 dic 2026 · Web**: icono propio del contador (naranja con barras, `icons/contador-*`) para no confundirlo con la app.
- **11 dic 2026 · Web**: contador privado de apuntados en `usadatum.pages.dev/contador#llave` (total, hoy, 7 días, por red y por día; ningún correo). Nueva ruta `stats` en el robot (`supabase/functions/mi-vida`), tocada desde Web porque lo pidió el usuario: App, tenlo en cuenta. La llave la tiene solo el usuario; en el código solo está su huella.
- **11 dic 2026 · Marketing**: publicado el Reel 1 con voz en TikTok, Instagram y YouTube (el original se mantiene). Comparar a las 24 h.
- **10 dic 2026 · Marketing**: Reel 1 con voz para probar si la voz retiene más (`entregas/Reel1-cuanto-vale-voz.mp4`). Mismo vídeo, solo cambia el sonido.
- **10 dic 2026 · Marketing**: Reel 2 con voz (ElevenLabs gratis, voz «Jaime») en `entregas/Reel2-66dias-voz.mp4`, cada frase sincronizada con su texto.
- **10 dic 2026 · Marketing**: leída la curva del Reel 1 en TikTok: la mitad se va en el primer segundo (falla el gancho). Corregido el gancho del Reel 2 («21 días para un hábito» visible desde el fotograma 0) y renderizado listo para publicar. Regla 11 añadida a la guía de reels.
- **10 dic 2026 · Marketing**: primeros números del Reel 1 — TikTok 500 visitas/10 me gusta, YouTube 300/2, Instagram 5. TikTok pasa a ser la red principal; revisar por qué Instagram casi no lo enseña.
- **10 dic 2026 · App**: medida la velocidad (abre en 0,05 s; en un móvil antiguo simulado con 1 año de datos, 0,35 s; 60 fotogramas por segundo). Si la memoria del aparato se llena, ahora se guardan primero tus datos y se quitan copias viejas para hacer hueco.
- **10 dic 2026 · App**: revisión general (iPhone, iPad vertical y horizontal; 0 errores). Arreglados 5 riesgos de perder datos en la sincronización y en la memoria (aparato con solo gastos/eventos tratado como vacío, cambios pisados mientras llegaba la nube, subida «a ciegas» tras choques, memoria estropeada, recuperar copia sin respaldo), la rayita naranja que asomaba en Perfil, el día del año en verano y el aviso de versión nueva al cambiar iconos. 3 tests nuevos (`tests/revision.test.mjs`).
- **10 dic 2026 · Legal**: decidido mantener «Datum gratis para siempre» para Fundadores. Escrito qué se prometió y cómo cumplirlo en `docs/legal/fundadores.md`.
- **10 dic 2026 · App/Marketing**: docs ordenados en `app/`, `marketing/` y `legal/`. Creados este tablón y `CLAUDE.md`.
- **10 dic 2026 · Marketing**: cuentas @usadatum creadas en TikTok, Instagram y YouTube. Reel 1 v2 publicado en las tres.
- **10 dic 2026 · App**: web de apúntate en **usadatum.pages.dev** (Cloudflare Pages), con enlaces cortos `/ig` `/tt` `/yt`. Prueba real: Nº 1 apuntado ✅.
- **10 dic 2026 · Legal**: correo de contacto usadatum.support@gmail.com en la página de privacidad.
- **10 dic 2026 · App**: la sincronización entre iPhone e iPad ahora junta los cambios de los dos aparatos. Añadido el botón «Recuperar datos de este aparato».
