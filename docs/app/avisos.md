# Avisos en el iPhone · cómo se instala el robot

Lo hace **solo la dueña o el dueño de la app, una vez** (unos 5 minutos). Tus clientes no tienen que hacer nada de esto: solo tocan «Activar avisos» en la app.

Qué avisos manda:
- ☀️ **Briefing de la mañana**: tu día en un mensaje.
- 🌙 **Briefing de la noche**: solo lo planeado para mañana (nada del día que acaba).
- 🔥 **Racha en peligro**: por la noche, si aún no has llegado al mínimo de hábitos.
- ⏰ **Tus eventos**: unos minutos antes de cada evento de la agenda.

## 1. Las tablas y el reloj (solo si no lo hiciste antes)
1. Abre: https://supabase.com/dashboard/project/fbhkpswrmqqrnkzxwyks/sql/new
2. Pega todo el contenido de [`docs/app/nube-avisos.sql`](nube-avisos.sql) (en GitHub, botón 📋 «Copy raw file»).
3. Pulsa **Run** (y **Run query** si sale el aviso naranja). Debe salir «Success».

## 2. El robot (Edge Function)

**Forma fácil (recomendada, sirve desde el iPhone):** GitHub sube el robot solo cada vez que cambia.
Solo hay que guardar una vez una llave de Supabase en GitHub:
1. https://supabase.com/dashboard/account/tokens → **Generate new token** → nombre `Moke robot` → permisos: solo Edge functions (leer y escribir) y Project (leer), nada de Database → copia la llave (empieza por `sbp_`).
2. https://github.com/jaumett2004-create/mi-vida/settings/secrets/actions/new → Name: `SUPABASE_ACCESS_TOKEN` → Secret: pega la llave → **Add secret**.
3. https://github.com/jaumett2004-create/mi-vida/actions/workflows/robot.yml → **Run workflow** → **Run workflow**. Al ponerse en verde ✅, el robot está al día.

La llave no se la mandes a nadie (tampoco a Claude): solo va en GitHub.

**Forma manual (desde un ordenador):**
1. Abre: https://supabase.com/dashboard/project/fbhkpswrmqqrnkzxwyks/functions
2. Si ya existe **`mi-vida`**: entra → **Code** → borra todo y pega el nuevo → **Deploy**.
   Si no existe: **Deploy a new function → Via Editor**, nombre **`mi-vida`** (exactamente así), pega y **Deploy function**.
3. El código está en [`supabase/functions/mi-vida/index.ts`](../supabase/functions/mi-vida/index.ts) (botón 📋 «Copy raw file»).
4. Dentro de la función → **Details / Settings** → desactiva **«Enforce JWT verification»** (o «Verify JWT») → **Save**.
   Hace falta porque el reloj y la app piden la llave de los avisos sin iniciar sesión. El robot no deja ver los datos de nadie.

## 3. En la app (en el iPhone)
1. La app tiene que estar **instalada**: Safari → Compartir → «Añadir a pantalla de inicio». Ábrela desde el icono.
2. **Perfil → Ajustes → 🔔 Avisos → Activar avisos** → di que sí.
3. Vuelve a entrar en 🔔 Avisos → **«Mandarme un aviso de prueba»** → sal a la pantalla de inicio: debe llegar en segundos.

## Si algo falla
- Supabase → Edge Functions → mi-vida → **Logs**: ahí sale el error. Mándale captura a Claude.
- Supabase → **Integrations → Cron** (o *Database → Cron Jobs*): debe aparecer `mi-vida-avisos` ejecutándose cada 5 minutos.
