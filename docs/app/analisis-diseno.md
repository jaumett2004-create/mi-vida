# Análisis de diseño y funciones · 23 dic 2026

Hecho por App tras consultar a General, Marketing, Web y Legal. **El usuario lo aprobó todo el 23 dic.** Al final, qué está hecho.
La maqueta «más limpia, con halo en tres intensidades» le gusta al usuario.

**Idea:** sencilla al entrar, completa cuando la conoces. Se quita muy poco y se esconde bastante. Ningún dato se borra
y a quien ya usa la app no se le apaga nada.

## Comprobado en la app
- 7 pantallas antes de llegar a Hoy: cuenta, 5 de bienvenida y tutorial. El nombre se pide dos veces.
- Las 6 partes y «Oposición» vienen ya marcadas. Hay 11 hábitos diarios, 3 semanales y 3 retos de serie.
- El tutorial de Hoy enseña 1 paso de 4: los demás buscan piezas del diseño viejo (`src/ui/tour.js`).
- Estudios no deja empezar el cronómetro sin crear antes un curso (un vídeo del 31 dic enseña los 25 minutos).
- Se empieza con 0 comodines: un fallo la primera semana rompe la racha (un vídeo del 27 dic dice lo contrario).
- La guía para instalarla en iPhone solo sale dentro de Avisos.
- Quedan sin verse: 3 prioridades, frase y pregunta del día, `state/learn.js`, `logComplete`. Las 10 vistas viejas siguen cargándose.

## Decisión por función
| Se queda | Cambia | Se esconde | Se quita | Falta |
|---|---|---|---|---|
| Orbe y nota (sin tocar pesos), marcar hábitos, tareas, agenda, noche de sueño, entreno rápido, exámenes, METAR, resumen semanal | Hábitos de serie (elegir 1–3), «Ayer», comodín de regalo, organizar el día (un solo nombre), kcal «aprox.», cronómetro sin curso, Diario junto a Notas, menos pestañas en Dinero, Respirar a Sueño, interruptor de Bienestar | Dinero (solo gente nueva), extras de Sueño, gimnasio completo, tarjetas/test/plan, rueda | «¡Semana perfecta!» y tono de juego, restos sin ver, diseño viejo por dentro, botón noche/papel en Hoy | Guía para instalarla, imagen para compartir, pregunta a los 7 días, pantallas vacías que ayuden |

## Orden propuesto
1. Diseño aprobado en todas las pantallas (noche y papel). 2. Primer minuto. 3. Bienestar con permiso (Legal).
4. Mudanza de dirección y guía para instalarla. 5. Invitar a 5–10 personas. 6. Compartir, 25 minutos y limpieza.

## Cómo va (23 dic)
- **Hecho:** pasos 1, 2, 3 y 6 del orden, la guía para instalarla y el comodín de regalo.
- **Falta (App):** quitar por dentro el código del diseño viejo (no se ve; hay que hacerlo poco a poco) y menos pestañas en Dinero.
- **Falta (usuario):** dirección nueva (`konsta.pages.dev` está ocupada; propuesta `konsta-app.pages.dev`, a juego con el @ `konsta_app`, desde su Cloudflare) e invitar a 5–10 personas.
