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

-- ── Fundadores (docs/legal/fundadores.md) ─────────────────────────────────────
-- Cada persona de la lista tiene su Nº para siempre («no»): ya no se calcula contando filas,
-- así que aunque se borre el correo de otros (pasados 12 meses) nadie cambia de número.
-- «user_id» y «joined_at»: cuándo creó su cuenta en la app. «founder»: es Fundador (Nº 1–50).
-- Todo son columnas NUEVAS: no se borra ni se cambia nada de lo que ya hay.
alter table public.mi_vida_waitlist add column if not exists no int;
alter table public.mi_vida_waitlist add column if not exists user_id uuid; -- sin «on delete cascade»: no se borra solo
alter table public.mi_vida_waitlist add column if not exists joined_at timestamptz;
alter table public.mi_vida_waitlist add column if not exists founder boolean not null default false;
-- «feedback»: permiso aparte y opcional para pedirle su opinión por correo (frase y fecha). Vacío = no se le escribe.
-- Si responde «baja», borra lo que ponga en esta casilla.
alter table public.mi_vida_waitlist add column if not exists feedback text;
-- Página privada «Fundadores» (docs/legal/correos-fundadores.md): último correo, bienvenida y baja.
alter table public.mi_vida_waitlist add column if not exists last_mail_at timestamptz;
alter table public.mi_vida_waitlist add column if not exists welcome_sent_at timestamptz;
alter table public.mi_vida_waitlist add column if not exists feedback_off_at timestamptz;
create unique index if not exists mi_vida_waitlist_no_key on public.mi_vida_waitlist (no);
-- a quien aún no tiene Nº se le da por orden de llegada, después del más alto (solo rellena huecos)
update public.mi_vida_waitlist w set no = r.n
from (
  select id, (select coalesce(max(no), 0) from public.mi_vida_waitlist) + row_number() over (order by id) as n
  from public.mi_vida_waitlist where no is null
) r
where w.id = r.id;
-- quien se apunte a partir de ahora recibe el siguiente Nº solo
create or replace function public.mi_vida_waitlist_next_no() returns trigger
language plpgsql set search_path = public as $$
begin
  if new.no is null then
    perform pg_advisory_xact_lock(7710100); -- de uno en uno: dos personas a la vez no sacan el mismo Nº
    select coalesce(max(no), 0) + 1 into new.no from public.mi_vida_waitlist;
  end if;
  return new;
end $$;
drop trigger if exists mi_vida_waitlist_next_no on public.mi_vida_waitlist;
create trigger mi_vida_waitlist_next_no before insert on public.mi_vida_waitlist
  for each row execute function public.mi_vida_waitlist_next_no();
-- Candado: la fila de un Fundador no se puede borrar por error (ni desde el Table Editor).
-- Solo se borra cuando la propia persona borra su cuenta (norma 4), a través de la función de abajo.
create or replace function public.mi_vida_waitlist_keep_founders() returns trigger
language plpgsql set search_path = public as $$
begin
  if old.founder and coalesce(current_setting('mi_vida.borrar_fundador', true), '') <> 'si' then
    raise exception 'No se puede borrar a un Fundador (Nº %). Solo se borra si la persona borra su cuenta.', old.no;
  end if;
  return old;
end $$;
drop trigger if exists mi_vida_waitlist_keep_founders on public.mi_vida_waitlist;
create trigger mi_vida_waitlist_keep_founders before delete on public.mi_vida_waitlist
  for each row execute function public.mi_vida_waitlist_keep_founders();
-- La usa el robot cuando alguien borra su cuenta: borra su fila de la lista (con su Nº)
create or replace function public.mi_vida_forget_waitlist(uid uuid, mail text) returns int
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  perform set_config('mi_vida.borrar_fundador', 'si', true);
  delete from public.mi_vida_waitlist where user_id = uid or (mail is not null and email = lower(mail));
  get diagnostics n = row_count;
  return n;
end $$;
revoke all on function public.mi_vida_forget_waitlist(uuid, text) from public, anon, authenticated;
grant execute on function public.mi_vida_forget_waitlist(uuid, text) to service_role;

-- ── Portero: mientras Konsta no abra a todos, solo crea cuenta quien tiene plaza de Fundador ──────────────────
-- (docs/legal/entrada-directa.md). Decidido por el usuario el 24 dic 2026. Solo mira las cuentas NUEVAS: quien ya
-- tiene cuenta entra igual que siempre y no se le toca nada.
-- Misma cuenta que founderNos() en supabase/functions/mi-vida/founders.js: primero quien ya es Fundador y, después,
-- por orden de Nº hasta llenar las 50 plazas.
-- PARA ABRIR A TODOS: cambia el «create trigger» del final por nada (deja solo el «drop trigger») y súbelo.
create or replace function public.mi_vida_has_seat(mail text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from (
      select email, founder, row_number() over (order by founder desc, no) as seat
      from public.mi_vida_waitlist where no is not null
    ) s
    where s.email = lower(trim(mail)) and (s.founder or s.seat <= 50)
  );
$$;
-- nadie puede preguntar desde fuera si un correo está en la lista
revoke all on function public.mi_vida_has_seat(text) from public, anon, authenticated;

create or replace function public.mi_vida_door() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not public.mi_vida_has_seat(new.email) then
    raise exception 'sin plaza de Fundador';
  end if;
  return new;
end $$;
revoke all on function public.mi_vida_door() from public, anon, authenticated;
drop trigger if exists mi_vida_door on auth.users;
create trigger mi_vida_door before insert on auth.users
  for each row execute function public.mi_vida_door();

-- ── Despacho: la web privada para llevar Konsta (docs/legal/despacho.md) ──────────────────────────────────────
-- Tres tablas NUEVAS y aparte, cerradas: solo las usa el robot. No se toca nada de la lista ni de los usuarios.
-- Vídeos y campañas. Nunca guardan correos (lo impide el robot y también esta tabla).
create table if not exists public.mi_vida_desk (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('video', 'campana')),
  data jsonb not null check (pg_column_size(data) < 8000 and data::text !~ '[^[:space:]@"]+@[^[:space:]@"]+[.][^[:space:]@"]{2,}'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
-- La huella de la llave (la llave en sí no se guarda) y cuándo se avisó por última vez de que se llegó al límite.
create table if not exists public.mi_vida_desk_key (
  id int primary key check (id = 1),
  hash text not null,
  made_at timestamptz not null default now(),
  warned_at timestamptz
);
-- Qué correos se han mirado, por Nº (nunca el correo). Sirve para el límite de 30 por hora.
create table if not exists public.mi_vida_desk_views (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  no int not null
);
alter table public.mi_vida_desk enable row level security;
alter table public.mi_vida_desk_key enable row level security;
alter table public.mi_vida_desk_views enable row level security;
revoke all on public.mi_vida_desk, public.mi_vida_desk_key, public.mi_vida_desk_views from public, anon, authenticated;
grant select, insert, update on public.mi_vida_desk, public.mi_vida_desk_key to service_role;
-- ¿Se puede mirar un correo más? Lo apunta y dice sí, o dice no si ya van 30 en la última hora.
create or replace function public.mi_vida_desk_view(p_no int) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  perform pg_advisory_xact_lock(7710200); -- de uno en uno: muchas peticiones a la vez tampoco se saltan el límite
  delete from public.mi_vida_desk_views where at < now() - interval '30 days';
  if (select count(*) from public.mi_vida_desk_views where at > now() - interval '1 hour') >= 30 then return false; end if;
  insert into public.mi_vida_desk_views (no) values (p_no);
  return true;
end $$;
revoke all on function public.mi_vida_desk_view(int) from public, anon, authenticated;
grant execute on function public.mi_vida_desk_view(int) to service_role;

-- ── Portal «Mis apps»: el negocio del dueño, con todas sus apps (docs/legal/portal.md) ────────────────────────
-- Dos tablas NUEVAS y aparte, cerradas: solo las usa el robot. No guardan nada de los usuarios de ninguna app.
create table if not exists public.mi_vida_portal (
  col text not null check (col in ('apps', 'money', 'tasks', 'docs', 'socials')),
  id text not null check (id ~ '^[A-Za-z0-9_-]{1,80}$'),
  data jsonb not null check (pg_column_size(data) < 40000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  primary key (col, id)
);
create table if not exists public.mi_vida_portal_key (
  id int primary key check (id = 1),
  hash text not null,
  made_at timestamptz not null default now()
);
alter table public.mi_vida_portal enable row level security;
alter table public.mi_vida_portal_key enable row level security;
revoke all on public.mi_vida_portal, public.mi_vida_portal_key from public, anon, authenticated;
grant select, insert, update on public.mi_vida_portal, public.mi_vida_portal_key to service_role;
