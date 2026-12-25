# Encargo · Cloudflare en Privacidad (25 dic 2026)

Desde la mudanza, Cloudflare Pages sirve también la app (`konsta-app.pages.dev`). La dirección antigua de GitHub Pages
sigue funcionando. Cloudflare Web Analytics está activo desde el 24 dic **solo en la web «apúntate»** (`usadatum.pages.dev`).
Se activó desde el panel de Cloudflare: no hay código suyo en `src/` ni en `public/`.

## 1. Punto 4, tabla de proveedores (`public/privacidad.html`) · texto exacto

**Fila Cloudflare Pages** (va primero, ahora es la principal):
> **Cloudflare Pages** · Sirve la app (konsta-app.pages.dev) y la web «apúntate» (usadatum.pages.dev). Como cualquier web,
> ve tu dirección IP al cargarlas. En la web «apúntate» usamos también **Cloudflare Web Analytics** para contar visitas:
> **sin cookies**, sin guardar nada en tu aparato y sin seguirte de una web a otra. Solo vemos totales (por ejemplo, cuántas
> visitas hubo, desde qué página llegaron, el país o el tipo de aparato), nunca quién eres.

**Fila GitHub Pages**:
> **GitHub Pages** · Sirve la dirección antigua de la app, que sigue funcionando. Como cualquier web, ve tu dirección IP al cargarla.

## 2. Arreglo obligatorio: la tarjeta del resumen de arriba
Ahora dice «🚫 Sin anuncios ni rastreo · No usamos publicidad, **analítica** ni cookies de seguimiento». Con Web Analytics
ya no es verdad. Cambiar a:
> 🚫 **Sin anuncios ni rastreo** · Sin publicidad ni cookies de seguimiento. Solo contamos visitas de la web «apúntate», sin cookies y sin saber quién eres.

## 3. Punto 3, base legal · añadir una línea
> Nuestro **interés legítimo** (art. 6.1.f del RGPD) en saber cuántas visitas tiene la web «apúntate» para mejorarla.
> Es un recuento sin cookies y sin identificarte. Si no quieres que se cuente tu visita, puedes usar un bloqueador de contenido.

(No hace falta casilla ni aviso de cookies: no se guarda nada en el aparato, así que no aplica el art. 22.2 de la LSSI.)

## 4. Fecha de «Última actualización»
El día en que App lo publique.
