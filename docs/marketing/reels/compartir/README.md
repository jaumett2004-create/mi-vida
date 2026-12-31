# Botón «Comparte esta publicación» (norma del usuario, 30 dic 2026)
**Todos los vídeos nuevos lo llevan.** Motivo del usuario: los que llegaron a 1.000 en Instagram fueron porque hubo gente que los compartió con ese botón para que lo vieran sus seguidores.
- Icono: el de **compartir/republicar** (dos flechas en rectángulo) en Instagram; flecha curva en YouTube y TikTok. **Nunca** el avioncito de enviar mensaje.
- En los guiones nuevos la voz tampoco debe decir «envíaselo», sino «comparte esta publicación».
- `pil.cjs` dibuja el botón en `pil/`; `pon.sh nombre video.mp4` lo pone sobre la tarjeta final (hace falta `s.wav` = `sfx3.py ev.json 3.5 s.wav` y la carpeta `out/`).
- Los ya programados el 30 dic: cambiados solo en **Instagram** (31 dic al 7 ene, nueve vídeos). YouTube y TikTok se dejaron como estaban, por indicación suya.
- **No decir «envíaselo a quien…»** (31 dic, usuario): invita a mandarlo por mensaje. Decir «comparte la publicación» o «compártelo para que más gente la pueda obtener». Con regalo, «comenta X + comparte» va junto, como un pack, y al final la tarjeta con «Enlace en el perfil».
- **`final/`: final común «Compártelo, para que más gente lo vea»** (31 dic, voz Candela). `comp.cjs k 4` dibuja 129 fotogramas en `c/` (botón que se pulsa y gente que aparece); `sfx3.py ev.json 3.6 s.wav`; `une.sh nombre video.mp4 X C` lo pone desde X (segundo donde empezaba «Envíaselo…») hasta C (tarjeta final = duración − 4,5). Necesita `c/`, `m/` y `out/`. Sirve para cualquier vídeo de Candela con esa frase.
