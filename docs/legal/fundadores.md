> **24 dic 2026 · Entrada directa:** las invitaciones y la norma 2 (30 días) ya no se usan. Nº 2–50 entran directamente con el mismo correo; si no han creado la cuenta cuando empiece el cobro, la plaza pasa al siguiente (aviso 15 días antes). Textos vigentes: `entrada-directa.md`.

# Promesa a los Fundadores

> **23 dic 2026 · cambio:** los Fundadores pasan de **100 a 50** (Nº 1 al 50). Decidido por el usuario con Legal
> cuando había **0 apuntados** (solo la prueba del propio usuario), así que nadie pierde nada. Motivo: con 100 se
> tardarían meses en tener el primer usuario que paga. Todo lo de abajo que dice 100 vale ahora para **50**.
> El **Nº 1 es el propio usuario** (su cuenta es «Fundador Nº 1»): quedan **49 plazas** para el público (Nº 2 al 50).

**Decisión (10 dic 2026, usuario + Legal):** se mantiene la promesa **«Datum gratis para siempre»**
para los Fundadores, tal y como está publicada en `public/apuntate.html`.

## Qué se ha prometido en público

| Promesa | Texto publicado |
|---|---|
| 🆓 Gratis | «Datum gratis para siempre.» · «Y si entras como Fundador, nunca [pagarás].» |
| 🏅 Insignia | «Una insignia de Fundador que nadie más podrá tener.» |
| 📞 Línea directa | «Lo que pidas, se tiene en cuenta.» |

## Cómo se cumple

```
  Fundador  ──►  nunca paga por Datum
                 (aunque un día los demás paguen)
             ──►  tiene una insignia exclusiva
             ──►  puede escribir y se le lee
```

- **Nunca** borrar la lista de quién es Fundador: es la prueba de la promesa.
  Al pasar los 12 meses de la lista de espera se borra el correo de quien no ha entrado,
  pero **no** el de quien ya es Fundador y tiene cuenta.
- Si algún día hay planes de pago, el Fundador recibe **todo** gratis.
  Solo se le podría cobrar por algo que no sea Datum (otra app distinta).
- La insignia no se da nunca a nadie que no sea Fundador.

## ✅ Las 5 normas (decididas el 11 dic 2026, usuario + Legal)

```
            🏅 FUNDADOR DE DATUM
  ┌───────────────────────────────────────────┐
  │ 1. ¿Quién?        Nº 1 al 50 de la lista  │
  │ 2. ¿Plazo?        30 días para entrar     │
  │ 3. ¿Qué incluye?  todo Datum, gratis      │
  │ 4. ¿Y si se va?   borrar cuenta = perderlo│
  │ 5. ¿Trampas?      1 plaza por persona     │
  └───────────────────────────────────────────┘
```

1. **Quién:** las personas con número **1 al 50** de la lista de espera (por orden de apuntarse).
2. **Plazo:** tras recibir la invitación, tiene **30 días** para crear su cuenta. Si no lo hace,
   pierde la plaza y pasa al siguiente de la lista (Nº 51, 52…), que tendrá también 30 días.
3. **Qué incluye:** **todo** lo que sea Datum, también lo que salga en el futuro, gratis,
   **mientras Datum exista**. Si Datum cierra, la promesa termina.
4. **Borrar la cuenta = renunciar a ser Fundador.** La ley obliga a borrarlo todo si alguien lo pide,
   número incluido. Antes de borrar, la app avisa: «Si borras tu cuenta dejarás de ser Fundador y no
   se puede recuperar».
5. **Una plaza por persona.** Es personal: no se vende, no se regala, no se pasa a otra persona.
   Si alguien se apunta con varios correos, solo cuenta uno.

Estas normas irán en los **Términos de uso** antes del lanzamiento.

## Encargo para App (código)
- `public/apuntate.html`: cambiar «Quien entre en las primeras tandas tendrá:» por
  «Las **100 primeras personas** en apuntarse tendrán:» y, en Preguntas, «¿Cuánto cuesta?» →
  «… Y si eres de los 100 primeros, nunca.»
- App → Cuenta → Borrar cuenta: si es Fundador, mostrar el aviso de la norma 4 antes de borrar.
- Guardar quién es Fundador (Nº y fecha de alta) de forma que no se pierda nunca (salvo norma 4).

### Hecho por App (11 dic 2026)
- ✅ Aviso al borrar la cuenta (con su Nº).
- ✅ Tabla `mi_vida_waitlist` (Supabase → Table Editor): `no` = Nº fijo para siempre; `user_id` + `joined_at` = ya tiene
  cuenta y desde cuándo; `founder` = es Fundador. Se rellenan solos cuando la persona entra en la app **con el mismo
  correo** con el que se apuntó (y confirmado).
- ✅ Candado: la fila de un Fundador no se puede borrar (ni a mano). Solo se borra si la persona borra su cuenta.
- Norma 2 (30 días): si alguien pierde su plaza, en el Table Editor se cambia `founder` a mano (false para quien
  la pierde, true para el siguiente cuando entre).
- Norma 5 (12 meses): se pueden borrar las filas de quien no ha entrado; las de los Fundadores están protegidas
  y los números de los demás no cambian.

## Correo de invitación (decidido por Legal, 11 dic 2026)

La app reconoce al Fundador por el **mismo correo** con el que se apuntó. Por eso el correo de invitación lo avisa
claro, y da una salida si alguien se equivoca (se arregla a mano en el Table Editor; sigue siendo 1 plaza por persona).

### Para los Nº 1–50 (Fundadores)

**Asunto:** Ya es tu turno en Konsta (antes Moke y Datum) 🏅 Eres Fundador (Nº {no})

> Hola:
>
> Te apuntaste a la lista de espera de Konsta (antes Moke y Datum) y ya es tu turno. Eres el **Nº {no}**, así que eres **Fundador**:
> Konsta gratis para siempre, tu insignia y línea directa con nosotros.
>
> 👉 Entra aquí: {enlace}
>
> ⚠️ **Importante:** crea tu cuenta con **este mismo correo** ({correo}). Así es como la app sabe que eres Fundador.
> Si usas otro correo, no saldrás como Fundador.
>
> Tienes **30 días, hasta el {fecha}**. Si no entras antes, tu plaza pasa a la siguiente persona de la lista.
>
> ¿Ya creaste la cuenta con otro correo? Escríbenos desde este correo a usadatum.support@gmail.com y lo arreglamos.
>
> Al crear tu cuenta aceptas los [Términos](https://usadatum.pages.dev/terminos.html) y la
> [Privacidad](https://usadatum.pages.dev/privacidad.html).
>
> — Konsta

### Para los Nº 51 en adelante

**Asunto:** Ya es tu turno en Konsta, antes Moke y Datum (Nº {no})

> Hola:
>
> Te apuntaste a la lista de espera de Konsta (antes Moke y Datum) y ya es tu turno (eres el **Nº {no}**).
>
> 👉 Entra aquí: {enlace}
>
> Crea tu cuenta con **este mismo correo** ({correo}), así guardamos tu número.
>
> Al crear tu cuenta aceptas los [Términos](https://usadatum.pages.dev/terminos.html) y la
> [Privacidad](https://usadatum.pages.dev/privacidad.html).
>
> — Konsta

> Nota para App: los enlaces de Términos y Privacidad deben apuntar a donde estén publicados de verdad;
> cámbialos si no es usadatum.pages.dev. Si alguien sube al Nº ≤ 50 porque otro perdió la plaza (norma 2),
> se le manda la versión de Fundador.

### Hecho por App (correo de invitación, 11 dic 2026)
- Página privada `usadatum.pages.dev/invitar#llave`: abre cada correo ya escrito con estos textos (Fundador si le toca plaza, normal si no) y apunta la fecha de invitación.
- Norma 2 automática: si un invitado no crea la cuenta en 30 días, la plaza pasa al siguiente Nº (código en `supabase/functions/mi-vida/founders.js`).
- Si alguien usó otro correo: Supabase → Table Editor → `mi_vida_waitlist` → cambiar su `email` por el de su cuenta (o rellenar `user_id`). Sigue siendo 1 plaza.
