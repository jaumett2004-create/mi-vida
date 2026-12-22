# Publicar solo (programado) en TikTok, Instagram y YouTube

Desde el 22 dic 2026 Marketing programa los vídeos con **vidIQ** (ya conectado a las 3 cuentas, publicar es gratis).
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
