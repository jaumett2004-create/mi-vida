# Portal «Mis apps» · normas de privacidad (31 dic 2026)

El portal (`usadatum.pages.dev/portal`) es la **recepción**: el usuario lleva ahí el negocio de todas sus apps. Cada app tiene su **despacho**, con su propia llave.

```
 🔑 llave del Portal            🔑 llave de cada Despacho
 Portal: dinero, tareas,  ──▶   Despacho de Konsta: apuntados, vídeos…
 facturas, textos legales ──▶   Despacho de otra app (en el futuro)
```

**Respuesta corta:** la Privacidad de Konsta no cambia. El portal no guarda, ni lee, ni enseña datos de los usuarios de ninguna app.

## Normas
| # | Norma | Dónde se cumple |
|---|---|---|
| 1 | El Portal **solo** toca sus dos tablas (`mi_vida_portal`, `mi_vida_portal_key`) y su cajón de archivos (`portal`) | `portal.js`, lo comprueba `tests/portal.test.mjs` |
| 2 | **Una llave por sitio.** La del Portal no abre ningún Despacho, ni al revés. Se guarda la huella, no la llave | Página Fundadores |
| 3 | No se guardan correos de nadie: el robot los rechaza | `portal.js` |
| 4 | Ventas: solo importe, fecha y concepto. **Sin nombres de clientes ni facturas de clientes**: esas se quedan en la pasarela | El usuario |
| 5 | Facturas de **proveedores** (lo que se paga): sí. Cajón cerrado y enlaces que caducan en 1 hora | `portal.js` |
| 6 | Tablas cerradas desde fuera (RLS, sin permisos) y nada en los registros | `nube-errores.sql` |
| 7 | `noindex`, sin analítica, sin nada de fuera, sin poder meterse en otra página | `scripts/web.mjs` |
| 8 | Este repositorio es público: aquí solo hay código, nunca datos ni llaves | Todos |

## Para añadir otra app
1. En el portal, crear su ficha. No hace falta nada más mientras no tenga despacho.
2. Si tiene despacho: **llave propia y tablas propias**, nunca las de Konsta ni las del Portal. En el portal solo se pone el enlace.
3. Si esa app tiene usuarios, necesita **sus propios** textos (Privacidad, Términos) y su registro de actividades. Tener el portal no la cubre.
4. Si el despacho está en esta misma web se abre sin salir de la app. Si está en otra, se abre aparte.

## Límite conocido
Portal y Despacho están en la misma web, así que el navegador guarda las dos llaves en el mismo sitio. Por eso ninguna de las dos páginas puede cargar nada de fuera (norma 7). No añadir a esa web guiones de terceros.

*Lista de control, no asesoría legal. Revisar con la gestoría al empezar a vender.*
