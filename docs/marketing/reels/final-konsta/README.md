# El final de todos los vídeos (desde el 25 dic 2026)
Decidido por el usuario: todos acaban igual. Voz (Candela): «Konsta. Los cincuenta primeros entran gratis, para siempre.» En pantalla, lo mismo y **dónde entrar**:

| Red | Botón final | Pie de foto |
|---|---|---|
| Instagram | Enlace en el perfil | Konsta: los 50 primeros entran gratis para siempre. Enlace en el perfil. |
| YouTube | Enlace en el canal | Konsta: los 50 primeros entran gratis para siempre. Enlace en el canal: usadatum.pages.dev/yt |
| TikTok | `usadatum.pages.dev/tt` (aún no hay enlace en el perfil; cuando la cuenta de empresa lo permita, «Enlace en el perfil») | Konsta: los 50 primeros entran gratis para siempre en usadatum.pages.dev/tt |

- **Cuando se llenen las 50 plazas**, parar los programados y cambiar el final ese mismo día: dejaría de ser verdad.
- Prohibido en vídeos y pies: stats, rangos, premios, «lista de espera», «te avisaremos», «Moke».
- Cómo se hace: `bash monta.sh nombre inicio_del_título fin_de_la_voz "ig tt yt"` (cortes en `todos.txt`; hace falta `vf.wav` = `final_konsta_raw.mp3` sin silencio inicial y `atempo=1.12`). Corta justo antes de que saliera «Moke» y funde con la tarjeta. Tarjeta: `fin.html`.
- `monta.sh` congela la imagen 0,08 s antes del corte; sin eso, en el fundido asomaba «Moke» unos fotogramas. Deja los vídeos en `out2/`.
