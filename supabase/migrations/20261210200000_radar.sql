-- FixThis — el radar: reportes geolocalizados en vivo.

create extension if not exists postgis;

create table if not exists public.reports (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  photo_url   text,
  lat         double precision not null,
  lng         double precision not null,
  location    geography(Point, 4326)
                generated always as (
                  st_setsrid(st_makepoint(lng, lat), 4326)::geography
                ) stored,
  category    text not null,
  severity    int  not null default 3 check (severity between 1 and 5),
  title       text not null,
  description text,
  status      text not null default 'abierto'
                check (status in ('abierto', 'en_proceso', 'resuelto')),
  votes_count int  not null default 0 check (votes_count >= 0)
);

create index if not exists reports_location_idx on public.reports using gist (location);
create index if not exists reports_created_at_idx on public.reports (created_at desc);

alter table public.reports enable row level security;

-- Cualquiera ve el radar, incluso sin sesión.
drop policy if exists "reports_select_todos" on public.reports;
create policy "reports_select_todos"
  on public.reports for select
  to anon, authenticated
  using (true);

-- Reportar exige una cuenta real: las sesiones anónimas no insertan.
drop policy if exists "reports_insert_autenticados" on public.reports;
create policy "reports_insert_autenticados"
  on public.reports for insert
  to authenticated
  with check (
    auth.uid() = user_id
    and coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) = false
  );

-- Realtime
alter publication supabase_realtime add table public.reports;
