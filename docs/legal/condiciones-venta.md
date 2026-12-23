# Condiciones de venta de Konsta · BORRADOR

> Estado: **aprobado por el usuario (23 dic 2026)**. No publicar hasta estar dado de alta (falta nombre, NIF y pasarela).
> Cuando se publique, App lo convierte en `public/condiciones.html` (mismo estilo que `terminos.html`).
> Lista de control, no asesoría legal: enseñarlo en el PAE o la gestoría antes de cobrar.

## Esquema

```
 1 Quién vende           6 Cancelar
 2 Qué compras           7 Devoluciones (14 días)
 3 Prueba gratis (7 días) 8 Menores de 18
 4 Precio                9 Fundadores
 5 Renovación            10 Cambios de precio · 11 Ley · 12 Contacto
```

---

## 1. Quién vende
Konsta es un proyecto de **[NOMBRE Y APELLIDOS], NIF [NIF], [CIUDAD], España** — *pendiente: se rellena al darse de alta*.
El cobro lo hace **[Stripe / Paddle]**, que actúa como **revendedor**: te cobra, pone el IVA y te manda el recibo.
Por eso en tu banco verás su nombre.

## 2. Qué compras
Una **suscripción a Konsta**: puedes usar **toda la app** mientras la suscripción esté activa.
Sin suscripción (y sin ser Fundador):
- **tus datos no se borran nunca** por no pagar;
- puedes **verlos** y **descargarlos** (Perfil → Ajustes → Tu cuenta → Descargar mis datos);
- no puedes apuntar cosas nuevas hasta que vuelvas a suscribirte.

## 3. Prueba gratis
Al crear la cuenta tienes **7 días gratis** con todo Konsta. **No pedimos tarjeta**: al acabar la prueba no se cobra
nada solo; eliges tú si te suscribes.

## 4. Precio
| Plan | Precio (IVA incluido) |
|---|---|
| Mensual | **3,99 € al mes** |
| Anual | **24,99 € al año** (unos 2,08 € al mes) |

## 5. Renovación
- La suscripción **se renueva sola** al final de cada mes o año, hasta que la canceles.
- En el plan **anual**, te avisamos por correo **7 días antes** de renovar.

## 6. Cancelar
- En **2 toques**: Perfil → Ajustes → Tu cuenta → **Cancelar suscripción**. Tan fácil como suscribirte.
- Sigues teniendo todo Konsta **hasta el final del periodo pagado**. Después pasa lo del punto 2.

## 7. Devoluciones
- **14 días sin preguntas.** Si no te convence, escríbenos en los 14 días siguientes a un pago (el primero o una
  renovación anual) y te devolvemos **todo** el dinero de ese pago.
- Es más de lo que pide la ley (derecho de desistimiento de 14 días en compras a distancia).
  Para pedirlo, basta un correo a usadatum.support@gmail.com. Si quieres, puedes usar este modelo:

> **Formulario de desistimiento**
> A la atención de [titular], [dirección], usadatum.support@gmail.com:
> Por la presente le comunico que desisto de mi contrato de suscripción a Konsta.
> Fecha del pago: … · Nombre: … · Correo de la cuenta: … · Fecha y firma (solo si es en papel): …

## 8. Menores de 18
Konsta se puede usar desde los 14 años, pero **la compra la tiene que hacer una persona adulta** (tu madre, padre o tutor).

## 9. Fundadores
Las **50 primeras personas** de la lista de espera tienen **todo Konsta gratis para siempre** (ver Términos, punto 5).
Nunca verán la pantalla de pago.

## 10. Cambios de precio
Si cambia el precio, te avisamos **al menos 30 días antes** de que te afecte. Puedes cancelar antes sin pagar
el precio nuevo. Nunca se cambia el precio de un periodo que ya has pagado.

## 11. Ley
Se aplica la ley española de consumidores. Puedes reclamar ante los tribunales de tu domicilio o en la oficina de
consumo de tu comunidad autónoma.

## 12. Contacto
usadatum.support@gmail.com

---

## Decisiones del usuario (✅ aprobadas el 23 dic 2026)
| # | Qué | Propuesta de Legal |
|---|---|---|
| 1 | Al acabar la prueba sin pagar | Datos a salvo, **ver y descargar** sí, apuntar cosas nuevas no |
| 0 | Duración de la prueba | **7 días** (decidido por el usuario, 23 dic; antes se propusieron 14) |
| 2 | Prueba con o sin tarjeta | **Sin tarjeta** (nadie se lleva un cobro por sorpresa) |
| 3 | Aviso antes de renovar el plan anual | **Sí, 7 días antes** |

## Pendiente antes de publicar
- Datos del titular (nombre, NIF, ciudad) y la pasarela final (Stripe Managed Payments o Paddle).
- Privacidad: añadir la pasarela como proveedor (recibe nombre, correo, país y pago; Konsta no ve la tarjeta).
- App: pantalla de pago (nunca para `founder = true`), botón «Cancelar suscripción», modo «solo ver» sin suscripción,
  aviso por correo 7 días antes de renovar el anual, y que en los **7 días de prueba** se vea rápido para qué sirve
  (por ejemplo, un resumen de la primera semana).
