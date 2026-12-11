-- Bucket de fotos de reportes: lectura pública, escritura solo con cuenta real.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'report-photos', 'report-photos', true, 5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Cualquiera ve las fotos del radar.
drop policy if exists "fotos_lectura_publica" on storage.objects;
create policy "fotos_lectura_publica"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'report-photos');

-- Subir exige cuenta no anónima y solo dentro de tu propia carpeta {auth.uid()}/.
drop policy if exists "fotos_insert_autenticados" on storage.objects;
create policy "fotos_insert_autenticados"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'report-photos'
    and coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) = false
    and (storage.foldername(name))[1] = auth.uid()::text
  );
