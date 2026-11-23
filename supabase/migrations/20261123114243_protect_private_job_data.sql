set local lock_timeout = '3s';

drop policy if exists "parsed_pdfs: select authenticated" on public.parsed_pdfs;
revoke all privileges on table public.parsed_pdfs from public, anon, authenticated;
grant select, insert, update, delete on table public.parsed_pdfs to service_role;

-- Match the upload and manual key formats already used by both deployed producers.
alter table public.jobs add constraint jobs_owned_object_key check (
  r2_object_key ~ ('^uploads/' || user_id::text || '/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}[.](pdf|jpg|jpeg|png|webp)$')
  or r2_object_key ~ ('^manual/' || user_id::text || '/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}[.]json$')
);

-- The deployed upload routes still reserve pending jobs using the user's session.
-- Only the server may set cache hashes, replace object keys, or advance a job.
revoke insert, update on table public.jobs from public, anon, authenticated;
grant insert (user_id, status, r2_object_key), update (status, error_message, result_data)
  on table public.jobs to authenticated;
grant insert, update on table public.jobs to service_role;

drop policy if exists "jobs: insert own" on public.jobs;
create policy "jobs: insert own pending" on public.jobs for insert to authenticated
  with check (auth.uid() = user_id and status = 'pending');

drop policy if exists "jobs: update own" on public.jobs;
create policy "jobs: record own upload failure" on public.jobs for update to authenticated
  using (auth.uid() = user_id and status = 'pending')
  with check (auth.uid() = user_id and status = 'error');
