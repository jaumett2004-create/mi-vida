-- Mi vida · avisos en el iPhone y apuntes automáticos (Atajos de Apple).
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
alter table public.mi_vida_push enable row level security;
drop policy if exists "cada uno sus avisos" on public.mi_vida_push;
create policy "cada uno sus avisos" on public.mi_vida_push
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 3) Código personal para los Atajos (para que nadie más pueda apuntar en tu cuenta)
create table if not exists public.mi_vida_tokens (
  user_id uuid primary key references auth.users on delete cascade,
  token text not null unique
);
alter table public.mi_vida_tokens enable row level security;
drop policy if exists "cada uno su codigo" on public.mi_vida_tokens;
create policy "cada uno su codigo" on public.mi_vida_tokens
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 4) Bandeja: lo que llega de los Atajos espera aquí hasta que la app lo coloca
create table if not exists public.mi_vida_inbox (
  id bigserial primary key,
  user_id uuid not null references auth.users on delete cascade,
  payload jsonb not null,
  created_at timestamptz not null default now()
);
alter table public.mi_vida_inbox enable row level security;
drop policy if exists "cada uno su bandeja" on public.mi_vida_inbox;
create policy "cada uno su bandeja" on public.mi_vida_inbox
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Permisos (las tablas nuevas de Supabase vienen cerradas)
grant select, insert, update, delete on public.mi_vida_push, public.mi_vida_tokens, public.mi_vida_inbox to authenticated;
grant usage, select on sequence public.mi_vida_inbox_id_seq to authenticated;

-- 5) Reloj: cada 5 minutos el robot mira si toca mandar algún aviso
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
