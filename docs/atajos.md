# Avisos y apuntes automáticos · cómo se instala el robot

Son **dos copias y pegas** en Supabase (unos 5 minutos, una sola vez).

## 1. Las tablas y el reloj
1. Abre: https://supabase.com/dashboard/project/fbhkpswrmqqrnkzxwyks/sql/new
2. Pega todo el contenido de [`docs/nube-avisos.sql`](nube-avisos.sql) (en GitHub, botón 📋 «Copy raw file»).
3. Pulsa **Run** (y **Run query** si sale el aviso naranja). Debe salir «Success».

## 2. El robot (Edge Function)
1. Abre: https://supabase.com/dashboard/project/fbhkpswrmqqrnkzxwyks/functions
2. **Deploy a new function → Via Editor**.
3. Nombre: **`mi-vida`** (exactamente así).
4. Borra lo que haya y pega todo [`supabase/functions/mi-vida/index.ts`](../supabase/functions/mi-vida/index.ts).
5. **Deploy function**.
6. Dentro de la función → **Details / Settings** → desactiva **«Enforce JWT verification»** (o «Verify JWT») → **Save**.
   (Hace falta porque los Atajos y el reloj llaman sin iniciar sesión; el robot comprueba él mismo tu código personal.)

## 3. En la app
- **Perfil → Ajustes → 🔔 Avisos → Activar** (con la app instalada en la pantalla de inicio) → «Mandarme un aviso de prueba».
- **Perfil → Ajustes → ⚡ Que se apunte solo** → «Probar ahora», y luego crea los atajos siguiendo los pasos que salen ahí.

## Si algo falla
Supabase → Edge Functions → mi-vida → **Logs**: ahí sale el error. Mándale captura a Claude.
