-- Public read, authenticated write only into own folder: {user_id}/...
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'block-images',
  'block-images',
  true,
  10485760, -- 10 MiB
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/heic', 'image/heif']
)
on conflict (id) do nothing;

-- Read for everyone (public bucket URLs)
create policy "block_images_public_read"
on storage.objects
for select
to public
using (bucket_id = 'block-images');

-- Insert only into own user folder
create policy "block_images_authenticated_insert"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'block-images'
  and (storage.foldername(name))[1] = auth.uid()::text
);

-- Update own files
create policy "block_images_authenticated_update"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'block-images'
  and (storage.foldername(name))[1] = auth.uid()::text
)
with check (
  bucket_id = 'block-images'
  and (storage.foldername(name))[1] = auth.uid()::text
);

-- Delete own files
create policy "block_images_authenticated_delete"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'block-images'
  and (storage.foldername(name))[1] = auth.uid()::text
);
