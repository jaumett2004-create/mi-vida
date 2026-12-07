-- Datum · avisos en el iPhone (briefing de mañana y de noche, racha en peligro y eventos de la agenda).
-- Cópialo entero en Supabase → SQL Editor → New query → Run (si avisa, "Run query").

-- 1) Llaves de las notificaciones (solo las usa el robot; nadie más puede leerlas)
create table if not exists public.mi_vida_keys (
  id int primary key,
  public_key text not null,
  private_key text not null
);
alter table public.mi_vida_keys enable row level security;

-- 2) Aparatos con avisos activados (cada persona gestiona los suyos)
create table if not exists public.mi_vida_push (
  endpoint text primary key,
  user_id uuid not null references auth.users on delete cascade,
  sub jsonb not null,
  tz text not null default 'Europe/Madrid',
  briefing text not null default '07:00',
  briefing_on boolean not null default true,
  evening text not null default '20:30',
  evening_on boolean not null default true,
  last_briefing date,
  last_evening date,
  updated_at timestamptz not null default now()
);
-- Briefing de la noche (lo planeado para mañana). Si la tabla ya existía, esto añade lo que falta.
alter table public.mi_vida_push add column if not exists night text not null default '22:00';
alter table public.mi_vida_push add column if not exists night_on boolean not null default true;
alter table public.mi_vida_push add column if not exists last_night date;
alter table public.mi_vida_push enable row level security;
drop policy if exists "cada uno sus avisos" on public.mi_vida_push;
create policy "cada uno sus avisos" on public.mi_vida_push
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Permisos (las tablas nuevas de Supabase vienen cerradas)
-- · cada persona, solo sus aparatos (lo limita la regla de arriba)
grant select, insert, update, delete on public.mi_vida_push to authenticated;
-- · el robot (usa la llave de servicio, que nunca sale de Supabase): sus llaves, la lista de
--   aparatos y leer los datos para preparar el aviso
grant select, insert, update, delete on public.mi_vida_keys, public.mi_vida_push to service_role;
grant select on public.mi_vida to service_role;

-- 3) Reloj: cada 5 minutos el robot mira si toca mandar algún aviso
create extension if not exists pg_cron;
create extension if not exists pg_net;
select cron.unschedule('mi-vida-avisos') where exists (select 1 from cron.job where jobname = 'mi-vida-avisos');
select cron.schedule(
  'mi-vida-avisos',
  '*/5 * * * *',
  $$ select net.http_post(
       url := 'https://fbhkpswrmqqrnkzxwyks.supabase.co/functions/v1/mi-vida/tick',
       headers := '{"Content-Type": "application/json"}'::jsonb,
       body := '{}'::jsonb
     ) $$
);
