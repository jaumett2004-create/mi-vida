# «The art of app design» con el móvil en la mano (1 ene 2027)
Pedido del usuario: «las escenas tipo así, con el móvil en una mano», luego «la mano más realista, enséñame opciones» y «tiene que tener ese tono gris, así se disimulan también los fallos». Opciones A-D en `entregas/Mano-opciones.jpg`; **espera su elección**.
- Mano: malla, huesos y piel de MakeHuman (CC0, dominio público; `base.obj`, `default.mhskel`, `default_weights.mhw` del repositorio makehumancommunity/makehuman; piel del paquete npm `ara3d-data`).
- Orden: `m1.py` (extrae la mano) → `pose.mjs` (cierra los dedos) → `m2.py` (suaviza) → `w.cjs` (graba la app a pantalla completa) → `foto.cjs` (fotos; con `v` vídeo) → `son.py` y `une.sh`. Los valores de cada opción están en `ops.sh`.
