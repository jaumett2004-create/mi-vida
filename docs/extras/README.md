# Extras de Konsta (regalos)

Conversación **EXTRAS**: regalos que dan valor a Konsta sin coste. La IA los hace y el usuario los revisa.
Nada se publica ni se reparte sin el «sí» del usuario.

**Estilo que pide el usuario (31 dic):** limpio, con el orbe de cristal, y además:
- la frase **sigue la curva** del círculo, nunca recta;
- la **palabra importante** va en otra letra y otro color (Newsreader cursiva, naranja; el resto, Geist);
- **mucha calidad**: textura, luz real y grano, como las fotos con frase de Pinterest que mandó.

Descartado: la ladera nevada, dibujos (caracol), colores planos, degradados pastel y frases gigantes.

| Extra | Estado |
|---|---|
| Fondos de pantalla (`fondos/`) | 5 diseños, iPhone y iPad. Elegidos por el usuario el 31 dic. El reparto lo ve a partir del 2 de enero; no publicar antes |
| Mini libro, plantilla de hábitos, «Mi 2027», guía rápida, carnet de Fundador, bingo… | Ideas, sin empezar |

## Fondos
| Archivo | Frase | Escena |
|---|---|---|
| `dia` | Un día *a la vez* | El orbe sobre papel, con su sombra y su luz de color |
| `despacio` | Progresa *despacio,* que tienes prisa | Jardín zen: arena oscura rastrillada en círculos alrededor del orbe |
| `amanecer` | Un día bueno no es *suerte* | Eclipse |
| `enorme` | Pequeño cada día, *enorme* en un año | Un orbe diminuto y otro gigante |
| `hoy` | Hoy también *cuenta* | El orbe ilumina un muro a oscuras |

- iPhone 1320 × 2868; iPad 2752 × 2752 (cuadrado, para que valga de pie y tumbado).
- Todo está dibujado con código (`escena.glsl`): no hay fotos de otros ni derechos que pagar. Letra Newsreader con licencia libre (`Newsreader-OFL.txt`).
- Se rehacen con `NODE_PATH=$(npm root -g) node fondos.cjs` (o `node fondos.cjs hoy 0.5` para una prueba rápida).
