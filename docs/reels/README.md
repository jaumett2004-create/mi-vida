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

## Las 5 reglas
1. **El primer fotograma ya lleva el gancho**: una pregunta o frase fuerte, nunca un logo.
2. **Una idea por reel.**
3. **Siempre la misma identidad** (la de arriba).
4. **Acaba con una puerta abierta**, que deje ganas del siguiente.
5. **Nunca inventar números ni hechos.** Ni usuarios, ni tiempos, ni porcentajes.

## Zonas seguras
- Los rótulos van a `top: 1230px`, y el gancho al centro (`780px`).
- No poner nada importante por debajo de 1500 px (ahí van los botones y la descripción de la app) ni pegado al borde derecho (iconos de me gusta y comentarios).

## Cómo se renderiza
```
cd docs/reels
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
