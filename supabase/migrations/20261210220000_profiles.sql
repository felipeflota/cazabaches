-- Perfil del jugador: personaje, XP y nivel. Cada quien ve y edita el suyo.

create table if not exists public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  character  text not null default 'ingeniera'
               check (character in ('ingeniera', 'maestro')),
  xp         int  not null default 0 check (xp >= 0),
  level      int  not null default 1 check (level between 1 and 4),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "profiles_select_dueno" on public.profiles;
create policy "profiles_select_dueno"
  on public.profiles for select
  to authenticated
  using (auth.uid() = id);

drop policy if exists "profiles_insert_dueno" on public.profiles;
create policy "profiles_insert_dueno"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

drop policy if exists "profiles_update_dueno" on public.profiles;
create policy "profiles_update_dueno"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Nivel a partir de XP. Mismos cortes que lib/gamificacion.ts.
create or replace function public.nivel_desde_xp(p_xp int)
returns int
language sql
immutable
set search_path = ''
as $$
  select case
    when p_xp >= 800 then 4
    when p_xp >= 350 then 3
    when p_xp >= 100 then 2
    else 1
  end;
$$;

-- El XP lo otorga el servidor, no el cliente: la cantidad no es negociable.
create or replace function public.sumar_xp_por_reporte()
returns public.profiles
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_perfil public.profiles;
begin
  if auth.uid() is null then
    raise exception 'Necesitas sesión para ganar XP';
  end if;

  update public.profiles
     set xp = xp + 50,
         level = public.nivel_desde_xp(xp + 50),
         updated_at = now()
   where id = auth.uid()
  returning * into v_perfil;

  if not found then
    raise exception 'No existe tu perfil todavía';
  end if;

  return v_perfil;
end;
$$;

revoke all on function public.sumar_xp_por_reporte() from public, anon;
grant execute on function public.sumar_xp_por_reporte() to authenticated;

-- Mantener el nivel coherente aunque alguien escriba xp directo.
create or replace function public.sincronizar_nivel()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.level := public.nivel_desde_xp(new.xp);
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists profiles_sincronizar_nivel on public.profiles;
create trigger profiles_sincronizar_nivel
  before insert or update of xp on public.profiles
  for each row execute function public.sincronizar_nivel();
