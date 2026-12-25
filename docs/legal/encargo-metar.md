# Encargo · quitar METAR de los textos legales (25 dic 2026)

App quitó el apartado METAR el 23 dic: la app ya no se conecta a aviationweather.gov (comprobado en `src/` y `public/`:
no queda ninguna llamada). Siguen la asignatura de Meteorología y las fichas de conceptos de vuelo (QNH, V1, hipoxia…),
así que el aviso de «solo para estudiar» se queda.

## 1. Términos (`public/terminos.html`), punto 8 · texto exacto
Sustituir la línea de Aviación por:

> **Aviación (estudio)**: la asignatura de Meteorología, las fichas de conceptos de vuelo y el resto del material son
> **solo para estudiar**. Pueden tener errores o no estar al día. **Nunca** los uses para preparar ni hacer un vuelo real:
> usa siempre el material oficial y lo que te diga tu escuela o tu instructor.

## 2. Privacidad (`public/privacidad.html`) · **SÍ**, borrar la fila «aviationweather.gov»
Ya no recibe nada. Quitar un proveedor es un cambio a mejor: no hace falta avisar antes (Términos, punto 12, solo
pide aviso para cambios importantes en contra del usuario).

## 3. Fecha de «Última actualización»
El día en que App publique los dos cambios, en **las dos páginas** (Términos y Privacidad).
Si es hoy: **25 de diciembre de 2026** en las dos.

## 4. `docs/legal/terminos.md`
Ya cambiado por Legal (mismo texto del punto 1).
