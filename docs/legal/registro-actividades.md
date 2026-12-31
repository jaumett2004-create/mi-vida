# Registro de Actividades de Tratamiento (RAT) · Konsta

> Obligatorio por el art. 30 del RGPD. La excepción para quien tiene menos de 250 empleados (art. 30.5) **no vale**
> porque Konsta trata datos de salud (bienestar).
> Es un documento **interno**: no se publica en la app. Se enseña solo si lo pide la Agencia Española de Protección
> de Datos (AEPD).
> ⚠️ Este repositorio es público. Los datos del responsable van como **[HUECO]**: el usuario los rellena en una copia
> privada (por ejemplo, en sus notas o en un PDF en su iCloud), **nunca aquí**.
> Versión 1 · 26 dic 2026 · Legal. Revisar cada vez que cambie qué datos se guardan o quién los guarda.
> Lista de control, no asesoría legal.

## Responsable
| | |
|---|---|
| Nombre y apellidos | **[HUECO: nombre y apellidos]** (persona física, proyecto personal) |
| NIF | **[HUECO]** (hace falta al darse de alta para cobrar) |
| Dirección | **[HUECO]** |
| Contacto | usadatum.support@gmail.com |
| Delegado de protección de datos (DPD) | No hace falta (art. 37: no es tratamiento a gran escala ni actividad principal de vigilancia) |

## Medidas de seguridad (comunes a todo)
- Todo viaja cifrado (HTTPS). Contraseñas cifradas (las guarda Supabase).
- Reglas en la base de datos (RLS, *Row Level Security*: cada cuenta solo lee lo suyo).
- La llave maestra (`service_role`) solo vive en el servidor; el token de despliegue solo en los Secrets de GitHub.
- Copia en el aparato de la persona para que funcione sin internet.
- Paneles privados del responsable (Despacho, Fundadores): con llave o sesión comprobada en el servidor, sin indexar, sin analítica, sin exportar; los correos se piden de uno en uno, con límite por hora (30). Para contarlos se apunta qué Nº se miró y cuándo, nunca el correo, y se borra a los 30 días.
- Sin publicidad, sin venta de datos, sin perfiles automáticos con efectos sobre la persona.

---

## Actividad 1 · Cuentas y contenido de la app
| | |
|---|---|
| Finalidad | Dar el servicio: cuenta, sincronizar lo que apuntas entre aparatos |
| Base legal | Contrato / servicio pedido (art. 6.1.b) |
| Personas | Usuarios de la app (desde 14 años) |
| Datos | Correo, nombre de usuario, contraseña cifrada; hábitos, agenda, tareas, estudios, entrenos (con kcal estimadas), dinero apuntado a mano (y fotos o logos de cuentas), diario, ajustes, respuesta a la pregunta de la 1.ª semana; Nº de Fundador si lo es |
| Destinatarios / encargados | Supabase (base de datos, Irlanda, UE). Cloudflare Pages y GitHub Pages sirven la app (ven la IP al cargarla) |
| Fuera de la UE | Solo excepcional (soporte de Supabase), con cláusulas contractuales tipo. Cloudflare y GitHub: empresas de EE. UU. adheridas al Marco de Privacidad de Datos UE-EE. UU. |
| Plazo | Mientras exista la cuenta. Al borrarla, se borra al momento; copias de seguridad cifradas: 4 semanales en Supabase y mensuales fuera, máx. 3 meses (cuando App las active) |

## Actividad 2 · Bienestar (datos de salud)
| | |
|---|---|
| Finalidad | Enseñar a la persona su sueño, ánimo, agua y peso |
| Base legal | Consentimiento expreso (art. 9.2.a), dado al activar «Bienestar» en una pantalla aparte (se guarda la fecha). Se retira en Ajustes → Bienestar, con opción de borrar lo anterior |
| Personas | Usuarios que lo activan (desde 14 años) |
| Datos | Horas y sensaciones de sueño, estado de ánimo, agua, peso; fecha del consentimiento |
| Destinatarios | Supabase (Irlanda, UE) |
| Plazo | Hasta que retire el consentimiento y elija borrar, o borre la cuenta |
| Extra | Datos de categoría especial. Sin uso para nada más que enseñárselos a la persona. Evaluación de impacto (EIPD): no obligatoria hoy por volumen pequeño; **revisar al pasar de unos 1.000 usuarios** |

## Actividad 3 · Avisos (notificaciones)
| | |
|---|---|
| Finalidad | Mandar el resumen de la mañana y de la noche |
| Base legal | Servicio pedido (art. 6.1.b): solo si la persona activa los avisos |
| Datos | Dirección de envío del aparato, horas elegidas |
| Destinatarios | Supabase (robot de avisos); Apple y Google entregan la notificación |
| Plazo | Hasta que se desactiven o se borre la cuenta |

## Actividad 4 · Lista de espera y plazas de Fundador
| | |
|---|---|
| Finalidad | Dar la plaza de Fundador (Nº 1–50) y reconocerla al crear la cuenta; avisar cuando se pueda entrar (Nº 51+); **si marca la 2.ª casilla**, pedirle opinión por correo (máx. 1 a la semana) |
| Base legal | Consentimiento (art. 6.1.a): casilla de la lista y, aparte, casilla opcional de opinión (se guarda con fecha) |
| Personas | Quien se apunta en la web (desde 14 años) |
| Datos | Correo, fecha, de dónde llegó (p. ej. TikTok), Nº de la lista, aceptación; permiso de opinión (fecha), fecha del último correo, de la bienvenida y de la baja |
| Destinatarios | Supabase (Irlanda); Cloudflare Pages sirve la web. Lo consulta solo el responsable, en el panel privado «Despacho» (con llave; los correos, de uno en uno) |
| Plazo | Hasta darle acceso o que pida borrarlo; como mucho 12 meses (Fundadores: mientras tengan cuenta). Permiso de opinión: hasta que lo retire (sin cuenta, máx. 12 meses) |

## Actividad 5 · Registro de fallos
| | |
|---|---|
| Finalidad | Arreglar errores de la app |
| Base legal | Servicio (art. 6.1.b) |
| Datos | Qué falló, pantalla, tipo de navegador o aparato, cuenta. **Nunca** lo que la persona ha apuntado |
| Destinatarios | Supabase |
| Plazo | Máximo 12 meses |

## Actividad 6 · Recuento de visitas de la web «apúntate»
| | |
|---|---|
| Finalidad | Saber cuántas visitas tiene la web y de dónde llegan |
| Base legal | Interés legítimo (art. 6.1.f). Sin cookies ni almacenamiento en el aparato (no aplica el art. 22.2 de la LSSI) |
| Datos | Totales: página, de dónde llega, país, tipo de aparato. Sin identificar a nadie |
| Destinatarios | Cloudflare Web Analytics |
| Plazo | El que aplique Cloudflare a sus estadísticas |

## Actividad 7 · Ventas (⏸ cuando empiece el cobro, aún no existe)
| | |
|---|---|
| Finalidad | Cobrar el pago único, devoluciones, obligaciones de Hacienda |
| Base legal | Contrato (6.1.b) y obligación legal (6.1.c) |
| Datos | Nombre, correo, país, importe, fecha; la tarjeta la ve solo la pasarela |
| Destinatarios | Pasarela (Stripe o Paddle, como revendedor); gestoría si la hay; Hacienda |
| Plazo | Facturas y datos fiscales: 4–6 años (ley tributaria y Código de Comercio) |

---

## Historial
- 26 dic 2026 · v1 · creado por Legal.
- 26 dic 2026 · v1.1 · casilla opcional para pedir opinión por correo.
- 26 dic 2026 · v1.2 · plazos de las copias de seguridad. Pendiente: añadir el proveedor de correos de cuenta (Brevo o Gmail) cuando se elija.
- 27 dic 2026 · v1.3 · fechas de correos a Fundadores (página privada «Fundadores»).

## Actividad 8 · Opiniones y sugerencias (29 dic 2026, v1.4)
| | |
|---|---|
| Para qué | Leer sugerencias para mejorar Konsta; publicar opiniones en la web solo con permiso |
| Personas | Quien escribe desde la web (correo a usadatum.support) |
| Datos | Correo, texto, nombre elegido para publicar |
| Base legal | Interés legítimo (leer y responder) · consentimiento (publicar, casilla aparte) |
| Quién lo ve | El responsable; Google (Gmail) guarda los correos |
| Fuera de la UE | Posible (Google, Data Privacy Framework) |
| Plazo | Publicadas: hasta que pida quitarlas (máx. 7 días en quitarla). Correos: máx. 2 años |
- 31 dic 2026 · v1.5 · Despacho Konsta: consulta privada de la lista de apuntados (actividad 4 y medidas).
- 31 dic 2026 · v1.6 · registro de consultas del Despacho (Nº y hora, 30 días) en medidas de seguridad.
- 31 dic 2026 · v1.7 · Portal «Mis apps»: sin tratamiento nuevo, no guarda datos de usuarios de ninguna app (`docs/legal/portal.md`). Mismas medidas que el Despacho y llave aparte.
