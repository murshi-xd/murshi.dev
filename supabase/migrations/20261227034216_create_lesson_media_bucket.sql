-- Public, read-only media bucket for approved lesson visuals.
-- The bucket contains only teaching assets; website clients cannot upload, update or delete objects.

insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'lesson-media',
  'lesson-media',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
);

create policy "Public can read lesson media"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'lesson-media');
