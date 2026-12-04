-- Run in the Supabase SQL Editor for the SAME project configured in Vercel.
-- Idempotently provisions public published covers and private draft covers.
-- Uploaded objects are preserved; only bucket settings and these named policies are refreshed.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('covers', 'covers', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
set name = excluded.name,
    public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('draft-covers', 'draft-covers', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
set name = excluded.name,
    public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Anyone can read cover images" on storage.objects;
drop policy if exists "Signed in users can upload cover images" on storage.objects;
drop policy if exists "Users can update their cover images" on storage.objects;
drop policy if exists "Users can delete their cover images" on storage.objects;
drop policy if exists "Authors can read their draft covers" on storage.objects;
drop policy if exists "Authors can upload their draft covers" on storage.objects;
drop policy if exists "Authors can update their draft covers" on storage.objects;
drop policy if exists "Authors can delete their draft covers" on storage.objects;

create policy "Anyone can read cover images"
  on storage.objects for select
  using (bucket_id = 'covers');

create policy "Signed in users can upload cover images"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'covers' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Users can update their cover images"
  on storage.objects for update to authenticated
  using (bucket_id = 'covers' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'covers' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Users can delete their cover images"
  on storage.objects for delete to authenticated
  using (bucket_id = 'covers' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Authors can read their draft covers"
  on storage.objects for select to authenticated
  using (bucket_id = 'draft-covers' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Authors can upload their draft covers"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'draft-covers' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Authors can update their draft covers"
  on storage.objects for update to authenticated
  using (bucket_id = 'draft-covers' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'draft-covers' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Authors can delete their draft covers"
  on storage.objects for delete to authenticated
  using (bucket_id = 'draft-covers' and (storage.foldername(name))[1] = auth.uid()::text);
