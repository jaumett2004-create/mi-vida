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
