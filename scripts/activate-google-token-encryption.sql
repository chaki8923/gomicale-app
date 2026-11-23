-- Run after the Web and Lambda both use read_google_tokens for every token read.
begin;
set local lock_timeout = '5s';
lock table public.user_integrations in share row exclusive mode;

do $$
begin
  if not exists (select 1 from vault.secrets where name = 'gomicale_google_token_key_v1') then
    perform vault.create_secret(
      encode(extensions.gen_random_bytes(32), 'hex'),
      'gomicale_google_token_key_v1',
      'Encrypts Google OAuth tokens stored by GomiCale'
    );
  end if;
end;
$$;

update public.user_integrations
set google_refresh_token_enc = google_refresh_token_enc,
    google_access_token_enc = google_access_token_enc
where (google_refresh_token_enc is not null and not starts_with(google_refresh_token_enc, 'v1:'))
   or (google_access_token_enc is not null and not starts_with(google_access_token_enc, 'v1:'));

commit;

select
  count(*) filter (where starts_with(google_refresh_token_enc, 'v1:')) as encrypted_refresh_tokens,
  count(*) filter (where google_refresh_token_enc is not null and not starts_with(google_refresh_token_enc, 'v1:')) as plaintext_refresh_tokens,
  count(*) filter (where starts_with(google_access_token_enc, 'v1:')) as encrypted_access_tokens,
  count(*) filter (where google_access_token_enc is not null and not starts_with(google_access_token_enc, 'v1:')) as plaintext_access_tokens
from public.user_integrations;
