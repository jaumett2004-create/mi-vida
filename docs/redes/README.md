# Redes de Datum: paso a paso

```
            ┌──────────────── Gmail de Datum ────────────────┐
            │      (una sola llave para abrir todo)          │
            └───────┬───────────────┬───────────────┬────────┘
                    ▼               ▼               ▼
                 TikTok         Instagram        YouTube
                (personal)      (creador)        (Shorts)
                    │               │               │
                    └──── mismo vídeo .mp4 ─────────┘
                                    ▼
                   usadatum.pages.dev/?src=tiktok · instagram · youtube
                                    ▼
                         lista de espera (Supabase)
```

Ejemplo cotidiano: es como abrir una tienda. El **Gmail** es la llave del local. Las tres redes
son **escaparates** en tres calles distintas. El **enlace** es la puerta y la **lista de espera**
es el libro de visitas.

---

## 0. Antes de nada: el nombre (@)

Lo ideal es **el mismo @ en las tres**, para que te encuentren igual en todas. En orden de preferencia:

| # | @ | Por qué |
|---|---|---|
| 1 | **usadatum** | Suena a orden ("usa Datum"). Sirve también para el dominio futuro (usadatum.com / .app). |
| 2 | **datumapp** | Clarísimo, pero es el más probable de estar cogido. |
| 3 | **holadatum** | Cercano, fácil de decir en voz alta. |
| 4 | **getdatum** | Estilo startup (inglés). |
| 5 | **datum.vida** | Te une al nombre del repo. En YouTube y TikTok se permiten puntos. |

⚠️ **Desde aquí no puedo comprobarlo**: la red de mi entorno bloquea TikTok, Instagram y YouTube.
Cómo lo compruebas tú en 2 minutos, **antes** de crear nada:

1. En Safari abre `instagram.com/usadatum`, `tiktok.com/@usadatum` y `youtube.com/@usadatum`.
2. Si sale *"Esta página no está disponible"* / *"No se encuentra la cuenta"* → **está libre**.
3. Si sale un perfil → cogido, pasa al siguiente de la lista.
4. El primero que esté libre en las tres → ese es. Créalo **el mismo día** en las tres para que nadie te lo quite.

El **nombre visible** (no el @) siempre: **Datum**.

---

## 1. El Gmail de Datum (5 min)

1. ✅ Creado: `usadatum.support@gmail.com`
2. Activa la **verificación en dos pasos** (2FA, "doble llave": contraseña + código en el móvil).
3. Este correo sirve para: las tres redes, el contacto de la página de privacidad (ya puesto)
   y para escribir a los apuntados el día del lanzamiento.

## 1b. El enlace bonito: usadatum.pages.dev (10 min, gratis)

```
 Antes:  jaumett2004-create.github.io/mi-vida/apuntate.html   ← largo y con tu usuario de GitHub
 Ahora:  usadatum.pages.dev                                    ← corto, limpio, gratis
```

La **app** se queda donde está (si la movemos ahora, los iPhone que ya la tienen instalada
perderían lo guardado en el aparato). Solo la **página de apúntate** estrena dirección.

1. Entra en **dash.cloudflare.com** → *Sign up* con `usadatum.support@gmail.com` (plan **Free**).
2. Menú izquierdo: **Workers & Pages** → *Create* → pestaña **Pages** → **Connect to Git**.
3. *Connect GitHub* → da acceso **solo** al repositorio `mi-vida` → elígelo → *Begin setup*.
4. Rellena así:

   | Campo | Valor |
   |---|---|
   | Project name | `usadatum` ← esto decide la dirección |
   | Production branch | `main` |
   | Framework preset | `None` |
   | Build command | `npm run build:web` |
   | Build output directory | `dist-web` |

5. *Save and Deploy* → en 1–2 minutos: **https://usadatum.pages.dev** ✅
6. Desde entonces, cada vez que yo suba cambios a `main`, Cloudflare la actualiza solo.

Si `usadatum` ya estuviera cogido, Cloudflare añade letras al final: dime cuál te ha dado y cambio los enlaces.
Cuando algún día compremos un dominio (`usadatum.com`), se conecta aquí mismo en *Custom domains*.

---

## 2. TikTok (10 min)

**Tipo de cuenta: personal** (la normal). Las cuentas de empresa solo pueden usar la "biblioteca
comercial" de música y pierden muchos sonidos en tendencia.

Paso a paso:
1. Descarga TikTok → *Registrarse* → **con correo** (el de Datum), no con tu Apple ID ni tu número.
2. Fecha de nacimiento: la tuya real (mayor de 18, importa para funciones).
3. *Perfil → Editar perfil*:
   - **Foto**: `perfil-datum.png`
   - **Nombre**: `Datum`
   - **Usuario**: el @ elegido
   - **Biografía** (máx. 80 caracteres):
     ```
     Tu día vale algo. Pronto sabrás cuánto.
     ↓ Apúntate antes que nadie
     ```
4. **Enlace**: TikTok solo deja poner un enlace clicable en cuentas personales con **1.000 seguidores**.
   Mientras tanto:
   - En *Editar perfil → Instagram*, vincula tu Instagram de Datum (esto sí se puede desde el día 1).
     La gente salta de TikTok a Instagram y allí sí hay enlace.
   - Cuando llegues a 1.000: pon `https://usadatum.pages.dev/?src=tiktok`
5. *Ajustes → Privacidad*: cuenta **pública**, permite Dúos, Stitch y descargas (más alcance).

---

## 3. Instagram (10 min)

**Tipo de cuenta: profesional → Creador.** Te da estadísticas (ver cuánta gente se queda en cada
segundo del reel), **Reels de prueba** (enseñar un reel solo a gente que no te sigue) y mantiene
la biblioteca de música completa. "Empresa" la limita.

Paso a paso:
1. Instagram → *Crear cuenta nueva* → con el **correo** de Datum.
2. *Editar perfil*:
   - **Foto**: `perfil-datum.png`
   - **Nombre** (este campo **sale en las búsquedas**, por eso lleva palabras clave):
     `Datum · hábitos y disciplina`
   - **Usuario**: el @ elegido
   - **Biografía** (máx. 150):
     ```
     Tu día vale algo.
     Pronto sabrás cuánto. ●
     66 días cambian a cualquiera.
     ↓ Apúntate antes que nadie
     ```
   - **Enlaces → Añadir enlace externo**:
     `https://usadatum.pages.dev/?src=instagram`
     Título: `Lista de espera`
3. *Ajustes → Tipo de cuenta y herramientas → Cambiar a cuenta profesional* → **Creador** →
   categoría: *Aplicación* o *Producto/servicio* → **no** muestres la categoría en el perfil (queda más limpio).
4. **Historias destacadas** (los circulitos bajo la bio), cuando tengas contenido:
   `¿Qué es?` · `66 días` · `Apúntate`. Portadas: fondo negro con el punto naranja.
5. Cuando subas el primer reel: activa **Reel de prueba** (Trial Reel) para ver cómo funciona con desconocidos.

---

## 4. YouTube (opcional, pero recomendable) (10 min)

¿Merece la pena? **Sí**: es el mismo vídeo, cero trabajo extra, y YouTube Shorts manda tráfico
de gente que busca cosas ("cómo crear hábitos").

1. Entra en YouTube con el Gmail de Datum → *Tu canal → Crear canal*.
2. **Nombre**: `Datum` · **Identificador (@)**: el elegido.
3. *Personalizar canal*:
   - **Foto**: `perfil-datum.png`
   - **Banner**: `banner-youtube.png` (todo lo importante está dentro de la zona que se ve en el móvil)
   - **Descripción**:
     ```
     Datum convierte tu día en un número.
     Duermes, entrenas, estudias, ahorras… y cada cosa suma (o resta).
     66 días para que un hábito sea tuyo.

     Estamos a punto de abrir. Apúntate a la lista de espera y entra de los primeros:
     https://usadatum.pages.dev/?src=youtube
     ```
   - **Enlaces**: el de arriba + tu Instagram + tu TikTok.

---

## 5. Al subir cada vídeo

```
  Reel .mp4 original (sin marca de agua)
        │
        ├─► TikTok    + sonido en tendencia muy bajo   ← subir 1º
        ├─► Instagram + Reel de prueba                 ← mismo día
        └─► YouTube Shorts                             ← mismo día
```

- Sube **el archivo original** a cada red. Nunca descargues de TikTok para subir a Instagram:
  Instagram penaliza los vídeos con marca de agua de otra red.
- Texto del vídeo: 1 frase + 3–5 hashtags concretos (`#habitos #disciplina #productividad #66dias`).
- Ritmo: **2–3 vídeos por semana** es suficiente. Mejor constante que mucho de golpe.
- A las 48 h mira la **curva de retención**: si cae al principio → el gancho falla; si cae en medio → sobra metraje.

## 6. Primera semana (consejo habitual, no oficial)

Antes de publicar, pasa 10 minutos al día viendo y dando "me gusta" a vídeos de hábitos y
productividad con cada cuenta. Así la red entiende de qué va la cuenta. Luego publica el reel 1.

---

## Archivos

| Archivo | Para qué |
|---|---|
| `perfil-datum.png` | Foto de perfil en las 3 redes (recomendada) |
| `perfil-solo-punto.png` | Alternativa más misteriosa (solo el punto que brilla) |
| `banner-youtube.png` | Banner de YouTube 2560×1440 |
| `mk.cjs` | Script que genera las imágenes (por si cambiamos algo) |
