-- Fallos que les pasan a los usuarios en la app (para poder arreglarlos).
-- Lo crea solo la automatización «Actualizar robot de avisos» de GitHub; también se puede pegar en Supabase → SQL Editor.
-- Nadie puede leerlo desde la app: solo el robot (con su llave de servicio) escribe, y tú lo ves en Supabase → Table Editor.
create table if not exists public.mi_vida_errors (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  user_id uuid references auth.users on delete cascade,
  message text,
  stack text,
  place text,
  version text,
  device text
);
alter table public.mi_vida_errors enable row level security;
create index if not exists mi_vida_errors_at on public.mi_vida_errors (at desc);

-- Permisos del robot (en este proyecto las tablas nuevas no los dan solas):
-- apuntar fallos, y poder borrar los datos de quien pide borrar su cuenta.
grant select, insert, delete on public.mi_vida_errors to service_role;
grant delete on public.mi_vida to service_role;

-- Lista de espera de la web «apúntate» (apuntate.html).
-- Solo el robot escribe; nadie puede leerla desde fuera. Tú la ves en Supabase → Table Editor → mi_vida_waitlist.
-- «src» = de dónde vino (tiktok, instagram…), para saber qué reel funciona.
-- «invited_at» lo rellenas tú cuando le das acceso a esa persona.
create table if not exists public.mi_vida_waitlist (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  email text not null unique,
  src text,
  consent text not null,
  invited_at timestamptz
);
alter table public.mi_vida_waitlist enable row level security;
grant select, insert, update, delete on public.mi_vida_waitlist to service_role;
