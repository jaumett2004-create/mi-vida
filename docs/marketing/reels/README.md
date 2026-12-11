# Reels de Datum · guía de estilo

Todo reel nuevo sigue esta guía, para que se reconozca la marca sin ver el nombre.

## Identidad
- **Fondo** casi negro `#050507`, con un halo cálido naranja (`#warm`) y viñeta en los bordes.
- **Letra**: Inter, muy gruesa (800), con poco espacio entre letras.
- **Colores de acento**: naranja `#ff7a2a` (lo bueno, lo que suma) y rojo `#ff4d5e` (lo que baja o se pierde).
- **El punto naranja** es el hilo de la marca: todo acaba concentrándose en él.
- **Final**: el punto latiendo y la palabra `PRONTO` (fase 1). En las fases 2 y 3 cambiará a «Datum.» y luego a «Link en bio».
- **Formato**: 1080×1920, 30 fotogramas por segundo, entre 13 y 16 segundos.
- **Sin voz ni personas.** La música la elige quien lo sube, desde TikTok/Instagram, entre las canciones de moda.

> Lo que funciona y lo que no, con datos reales: `../aprendido.md`.

## Las 5 reglas
1. **El primer fotograma ya lleva el gancho**: una pregunta o frase fuerte, nunca un logo.
2. **Una idea por reel.**
3. **Siempre la misma identidad** (la de arriba).
4. **Acaba con una puerta abierta**, que deje ganas del siguiente.
5. **Nunca inventar números ni hechos.** Ni usuarios, ni tiempos, ni porcentajes.

## Zonas seguras (corregido en la versión 2)
- **El 35 % inferior (por debajo de ~1250 px) va libre**: ahí van la descripción y los botones (guía de Reels de Meta).
- Los textos, entre 250 y 1200 px; nada pegado al borde derecho (iconos de me gusta y comentarios).
- Los reels de la fase 1 (versión 1) ponían los rótulos a 1230 px: por eso se rehacen.

## Cómo se renderiza
```
cd docs/marketing/reels
AT=0,3,6 node render.cjs fase1/reel1.html          # fotos sueltas para revisar
node render.cjs fase1/reel1.html 14.5 /ruta/Reel1.mp4  # vídeo completo
```
Cada reel es un HTML con una función `render(t)` que dibuja el segundo `t`. `base.css` y `base.js` tienen lo común: rótulos, punto y final. Las capturas `g_*.png` son trozos reales de la app, sacados a 3× con Playwright.

---

## Fase 1 · La intriga

| # | Reel | Gancho | Duración |
|---|---|---|---|
| 1 | ¿Cuánto vale tu día? | «¿Cuánto vale tu día?» | 14,5 s |
| 2 | Los 66 días | «Hay algo que no te dicen de los hábitos.» | 15,3 s |
| 3 | En secreto | «Estoy construyendo algo en secreto.» | 15,3 s |

**Orden de publicación:** 1 → 2 → 3 (un martes y un viernes, por ejemplo).

### Textos para publicar

**Reel 1**
> Dormir, estudiar, entrenar… Todo cuenta. Lo malo es que no lo ves. 👀
>
> Pronto.
>
> #habitos #productividad #disciplina #motivacion #estudiar #mejoratuvida

**Reel 2**
> No son 21 días. Nunca lo fueron. 🧠
> (Lally et al., University College London, 2009: de media, 66 días para que un hábito sea automático.)
>
> #habitos #66dias #disciplina #psicologia #productividad #oposiciones

**Reel 3**
> Aún no puedo enseñarlo entero. Pero ya falta poco. 🟠
>
> #buildinpublic #apps #habitos #productividad #disciplina #proximamente

### Fuente del dato de los 66 días
Lally, P., van Jaarsveld, C., Potts, H. y Wardle, J. (2010). *How are habits formed: Modelling habit formation in the real world.* European Journal of Social Psychology. El estudio se hizo en 2009 en la UCL: mediana de 66 días (con un rango de 18 a 254), y saltarse un día suelto no afectó al resultado.

---

## Reglas de retención (contrastadas, dic. 2026)
Fuentes oficiales: TikTok Creative Codes, TikTok Newsroom, blog de creadores de Instagram, Meta (Trial Reels).
1. **Gancho en los 3 primeros segundos**; en el fotograma 0 ya tiene que estar pasando algo (no un texto quieto).
2. **Estructura gancho → cuerpo → cierre.** Suspense, sorpresa o emoción.
3. **Estimular sin parar:** un cambio cada 0,4-0,8 s (movimiento, transición, texto, golpe de sonido). Sin cortes bruscos: transformaciones.
4. **Con sonido**, pero legible sin él (todo el mensaje está en el texto).
5. **Profesional, nunca cutre.** Nada de capturas de pantalla con texto encima al estilo editor de Instagram o CapCut (se probó y se descartó: parece un anuncio barato). Todo en el estilo animado de la marca.
6. **Un motivo para enviarlo** («mándaselo a quien…»): en Instagram los envíos ayudan a llegar a quien no te sigue.
7. **Original**: subir el archivo propio a cada red, nunca un vídeo descargado de otra con marca de agua.
8. **Bucle**: el final enlaza con el principio (consejo, no regla oficial).
9. **Probar dos ganchos** (dentro del estilo animado) con los «Reels de prueba» de Instagram y quedarse con el que retenga más.
10. **Se respetan las fases**: en la fase 1 se enseña poco (intriga); la app entera no aparece hasta la fase 2.

Bulos sin fuente oficial: «umbral de retención a los 3 s», «un envío vale 3-5 me gusta», «el 85 % lo ve sin sonido».

## Versión 2 del reel 1 (`v2/`)
- **A · animado** (`a.html`, 10 s, bucle) ← **la buena**: «¿CUÁNTO VALE TU DÍA?» con el número girando como una tragaperras → chips que se estrellan al ritmo → «¿Y si un día no haces nada?» (rojo, glitch, −60) → el número estalla y vuelve al punto → «Pronto.» + «Mándaselo a quien siempre dice el lunes empiezo».
- ~~B · nativo~~ (`rec.cjs` + `bub.cjs`): grabación de la app con rótulos estilo TikTok. **Descartada**: rompía la intriga de la fase 1 y parecía un anuncio hecho deprisa.
- **Sonido**: `sfx.py` lo genera desde cero (sin derechos de autor): golpes, pops, tictac, caída. Se puede añadir una canción de moda encima con el sonido original bajado.
- **Reel 2 · los 66 días** (`r2.html`, 10 s, bucle): «TE HAN MENTIDO.» sobre un «21» gigante con glitch → una raya roja lo tacha y estalla → los trozos forman 66 puntos que se encienden al ritmo («DE MEDIA, SON 66», fuente UCL 2009) → la cámara se acerca al día 23 vacío y desenfoca el resto («¿FALLAS UN DÍA?») → onda de luz («NO SE ROMPE.») → todo vuelve al punto: «PRONTO.» + «Mándaselo a quien siempre lo deja al tercer día».
  Texto para publicar: *No son 21 días. Nunca lo fueron. 🧠 (Lally et al., University College London, 2009: de media, 66 días para que un hábito sea automático; fallar un día suelto no lo rompe.)*

## Lo aprendido con el Reel 1 (TikTok, primeras ~24 h)
Datos: 505 visualizaciones, 98 % desde «Para ti», media de 3,4 s vistos de 10 s (34 %), 8,9 % lo vio entero, 0 seguidores nuevos.
La curva cae a la mitad **en el primer segundo**. TikTok lo enseñó en dos tandas y a las ~6 h dejó de repartirlo.
- **Causa probable**: el fotograma 0 era una pregunta abstracta («¿Cuánto vale tu día?») sobre una pantalla casi vacía. No se entiende de qué va ni a quién va dirigida.
- **Regla nueva (11)**: en el fotograma 0 tiene que entenderse **el tema** sin leer nada más: algo concreto y conocido (un número, una frase que todo el mundo ha oído), en grande y bien visible, no a medio gris.
- **Aplicado al Reel 2**: el «21» pasa de gris tenue a bien visible y lleva debajo «DÍAS PARA UN HÁBITO» desde el fotograma 0, así se entiende al instante qué es «la mentira».

## Voz (prueba en el Reel 2, dic. 2026)
- Hasta ahora la regla era «sin voz». En el Reel 2 se prueba **con voz** (`entregas/Reel2-66dias-voz.mp4`), y la versión sin voz se guarda también (`entregas/Reel2-66dias.mp4`).
- Voz: **Jaime** (ElevenLabs, español de España, «datos sorprendentes, suspense»), modelo eleven_v4, plan gratis (10.000 letras al mes; cada toma de este guion gasta ~240).
- Guion = los mismos textos de la pantalla: «Te han mentido. / No son veintiún días. / De media, son sesenta y seis. / ¿Fallas un día? / No se rompe. / Pronto.»
- Cada frase se corta y se coloca justo cuando sale su texto (ElevenLabs da el tiempo de cada palabra). Efectos al 45 %, volumen final −14 LUFS (el habitual en redes).
- ⚠️ Pendiente con Legal: comprobar si el plan gratis de ElevenLabs permite uso comercial o exige citar a ElevenLabs.

### Resultado de la prueba de voz (Reel 1, 11 dic 2026)
Mismo vídeo, con voz: media 3,3 s (antes 3,4 s), 7,9 % lo ve entero (antes 8,9 %); la mitad sigue yéndose en el primer segundo.
**Conclusión**: la voz ni ayuda ni estorba. El problema es **el mensaje del fotograma 0** («¿Cuánto vale tu día?» es abstracto), no cómo se dice. La voz puede seguir usándose, pero no sustituye a un gancho concreto (regla 11).

## Reel 2 · versión educativa (`v2/r2edu.html`, 47 s, con voz) ← la que se publica
Idea del usuario: no solo promoción, sino un vídeo de **curiosidad con el que se aprende algo**, y al final se dice de qué va la cuenta.
- Guion (voz Jaime, ElevenLabs, acelerada ×1,08): gancho «Te han mentido» + «21 días para un hábito» → de dónde sale el 21 (Maltz, 1960: «como mínimo» unos 21 días para acostumbrarse a la cara nueva; el «como mínimo» se perdió) → el estudio (UCL 2009: 96 personas, un hábito sencillo como beber agua con la comida, apuntaban cada día cuánto les costaba) → resultado (media 66; de 18 a 254) → fallar un día suelto no lo rompía → «si llevas 3 semanas y aún te cuesta, no estás fallando: aún no has llegado» → «Aquí hablamos de cómo hacer que tus días sumen. Y estoy construyendo algo para que lo veas. Pronto.»
- Tiempos de la animación = tiempos de cada palabra de la voz (transcripción de ElevenLabs). Efectos en `v2/r2edu.events`.
- Datos comprobados (dic. 2026): UCL News 2009 «How long does it take to form a habit?», BPS Research Digest, blog de la UCL «Busting the 21 days habit formation myth» (2012). El 254 es una estimación del estudio (duró 84 días). Que el 21 venga de Maltz es la explicación más extendida, por eso se dice «sobre todo».
