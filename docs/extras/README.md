# Extras de Konsta (regalos)

Conversación **EXTRAS**: regalos que dan valor a Konsta sin coste. La IA los hace y el usuario los revisa.
Nada se publica ni se reparte sin el «sí» del usuario.

**Estilo que pide el usuario (31 dic): limpio, Liquid Glass, diseño de iOS y el orbe.** Mucho aire, frase pequeña, cristal.
Descartado: dibujos (caracol), colores planos y frases gigantes.

| Extra | Estado |
|---|---|
| Fondos de pantalla (`fondos/`) | 5 diseños, iPhone y iPad. Rehechos el 31 dic; pendientes del visto bueno del usuario |
| Mini libro, plantilla de hábitos, «Mi 2027», guía rápida, carnet de Fundador, bingo… | Ideas, sin empezar |

## Fondos
| Archivo | Frase | Qué se ve |
|---|---|---|
| `dia` | Un día a la vez (del usuario) | El orbe y los 7 puntos de la semana, uno encendido |
| `despacio` | Progresa despacio, que tienes prisa (del usuario) | Una barra de cristal de iOS; el orbe es el botón |
| `amanecer` | Un día bueno no es suerte | El orbe sale como el sol |
| `gota` | Pequeño cada día, enorme en un año | Gotas de cristal que crecen hasta ser el orbe |
| `hoy` | Hoy también cuenta | Una lente de cristal sobre la luz del orbe |

- iPhone 1320 × 2868; iPad 2752 × 2752 (cuadrado, para que valga de pie y tumbado).
- Se rehacen con `NODE_PATH=$(npm root -g) node fondos.cjs`. Usa el orbe de la app (`src/ui/halo/orb.js`) y la letra Geist de la web.
