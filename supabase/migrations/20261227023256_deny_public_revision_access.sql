-- Make the default-deny intent explicit for the private revision history.
create policy "No public access to content revisions"
  on public.content_revisions
  for all
  to anon, authenticated
  using (false)
  with check (false);
