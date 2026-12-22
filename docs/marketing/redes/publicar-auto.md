# Publicar solo (programado) en TikTok, Instagram y YouTube

22 dic (última decisión): el usuario acepta **publicar con vidIQ** porque no gasta créditos. Cada vídeo se le enseña antes y solo se programa con su «sí». El borrador de «el lunes empiezo» queda **sin publicar**.

## Así se programa gratis (lo hace el usuario, 1 vez por semana)
| Red | Dónde |
|---|---|
| YouTube | App de YouTube o YouTube Studio → subir Short → Visibilidad → **Programar** |
| Instagram | Al subir el Reel → Configuración avanzada → **Programar** (o Meta Business Suite, gratis) |
| TikTok | En la web TikTok Studio (tiktok.com desde el iPad, versión de ordenador) → Subir → **Programar** (hasta 10 días). En el móvil, si sale, «Más opciones» → Programar |

Marketing prepara cada semana el **paquete**: vídeos numerados por día y hora + textos de cada red listos para copiar.

## Con vidIQ (reserva, no usar salvo que lo pida)
No hace falta la contraseña de ninguna red. Nunca pedirla.

## Cómo va
1. Marketing hace los vídeos de la semana.
2. Se suben a la biblioteca de vidIQ (`vidiq_video_upload`) y se hace **un borrador por vídeo** con las 3 redes y su hora (14:00 / 19:30, hora de España).
3. Se le enseña al usuario la lista (vídeo, texto de cada red, día y hora). **Solo se publica cuando el usuario dice «sí» al ver la lista.**
4. Quedan programados. Para cambiar o quitar uno: `vidiq_social_post_draft_update` con `replaceScheduled`.

## Elecciones del usuario (22 dic) — usar siempre
| Red | Ajuste | Valor |
|---|---|---|
| TikTok | Quién lo ve | Todo el mundo (`PUBLIC_TO_EVERYONE`) |
| TikTok | Comentarios | Sí |
| TikTok | Confirmación de uso de música | Aceptada |
| YouTube | Privacidad | Público (sube oculto y se hace público a la hora) |
| YouTube | Título | lleva `#shorts` |

## Cuentas (vidIQ)
| Red | platformAccountId |
|---|---|
| TikTok | `_000PEB75cvI7pI4r_iIbTvixTyTLhZ7iDC9` |
| Instagram | `29548744711441544` |
| YouTube | `UCAby1YLHwi4rip03T3-llJA` |

## Lo que sigue haciendo el usuario
- Música de la biblioteca de cada app (desde fuera no se puede).
- El primer comentario.
