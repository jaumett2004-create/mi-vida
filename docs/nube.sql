-- Mi vida · tabla para sincronizar iPhone e iPad.
-- Cópialo entero en Supabase → SQL Editor → New query → Run.
create table if not exists public.mi_vida (
  user_id uuid primary key references auth.users on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  device text
);

-- Seguridad: cada persona solo puede ver y cambiar SUS datos.
alter table public.mi_vida enable row level security;

drop policy if exists "cada uno lo suyo" on public.mi_vida;
create policy "cada uno lo suyo" on public.mi_vida
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
