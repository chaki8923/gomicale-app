set local lock_timeout = '3s';

revoke all privileges on table public.user_integrations, public.line_links, public.line_link_codes
  from public, anon, authenticated;
grant select, insert, update, delete on table public.user_integrations, public.line_links, public.line_link_codes
  to service_role;

create function app_private.decode_google_token(p_token text, p_key text) returns text
language plpgsql stable set search_path = '' as $$
begin
  if p_token is null or not starts_with(p_token, 'v1:') then return p_token; end if;
  if p_key is null then raise exception 'GOOGLE_TOKEN_KEY_MISSING'; end if;
  return extensions.pgp_sym_decrypt(decode(substr(p_token, 4), 'hex'), p_key);
end;
$$;
revoke all on function app_private.decode_google_token(text, text) from public, anon, authenticated, service_role;

create function app_private.read_google_tokens(p_user_id uuid)
returns table(refresh_token text, access_token text, selected_calendar_id text)
language sql stable security definer set search_path = '' as $$
  select app_private.decode_google_token(i.google_refresh_token_enc, k.secret),
         app_private.decode_google_token(i.google_access_token_enc, k.secret),
         i.selected_calendar_id
  from public.user_integrations i
  left join lateral (
    select decrypted_secret as secret from vault.decrypted_secrets where name = 'gomicale_google_token_key_v1'
  ) k on true
  where i.user_id = p_user_id;
$$;
revoke all on function app_private.read_google_tokens(uuid) from public, anon, authenticated;
grant execute on function app_private.read_google_tokens(uuid) to service_role;

create function public.read_google_tokens(p_user_id uuid)
returns table(refresh_token text, access_token text, selected_calendar_id text)
language sql stable security invoker set search_path = '' as $$
  select * from app_private.read_google_tokens(p_user_id);
$$;
revoke all on function public.read_google_tokens(uuid) from public, anon, authenticated;
grant execute on function public.read_google_tokens(uuid) to service_role;

-- The Vault key is created only after all token readers use the service RPC.
create function app_private.encrypt_google_tokens() returns trigger
language plpgsql security definer set search_path = '' as $$
declare encryption_key text;
begin
  select decrypted_secret into encryption_key from vault.decrypted_secrets
    where name = 'gomicale_google_token_key_v1';
  if encryption_key is null then return new; end if;
  if new.google_refresh_token_enc is not null and not starts_with(new.google_refresh_token_enc, 'v1:') then
    new.google_refresh_token_enc := 'v1:' ||
      encode(extensions.pgp_sym_encrypt(new.google_refresh_token_enc, encryption_key, 'cipher-algo=aes256'), 'hex');
  end if;
  if new.google_access_token_enc is not null and not starts_with(new.google_access_token_enc, 'v1:') then
    new.google_access_token_enc := 'v1:' ||
      encode(extensions.pgp_sym_encrypt(new.google_access_token_enc, encryption_key, 'cipher-algo=aes256'), 'hex');
  end if;
  return new;
end;
$$;
revoke all on function app_private.encrypt_google_tokens() from public, anon, authenticated, service_role;
create trigger encrypt_google_tokens before insert or update of google_refresh_token_enc, google_access_token_enc
  on public.user_integrations for each row execute function app_private.encrypt_google_tokens();

-- Honour the deployed unlink endpoint, which clears the legacy marker.
create function app_private.clear_line_links_on_unlink() returns trigger
language plpgsql set search_path = '' as $$
begin
  delete from public.line_links where user_id = new.user_id;
  delete from public.line_link_codes where user_id = new.user_id;
  return new;
end;
$$;
revoke all on function app_private.clear_line_links_on_unlink() from public, anon, authenticated;
create trigger clear_line_links_on_unlink after update of line_user_id on public.user_integrations
  for each row when (new.line_user_id is null) execute function app_private.clear_line_links_on_unlink();

-- Private destinations without a private marker were left behind by the old unlink path.
delete from public.line_links l
where l.line_source_id like 'U%'
  and not exists (
    select 1 from public.user_integrations i where i.user_id = l.user_id and i.line_user_id is not null
  );

create function public.unlink_line_account(p_user_id uuid) returns void
language plpgsql set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtextextended(p_user_id::text, 0));
  delete from public.line_links where user_id = p_user_id;
  delete from public.line_link_codes where user_id = p_user_id;
  update public.user_integrations set line_user_id = null where user_id = p_user_id and line_user_id is not null;
end;
$$;
revoke all on function public.unlink_line_account(uuid) from public, anon, authenticated;
grant execute on function public.unlink_line_account(uuid) to service_role;

create function public.consume_line_link_code(p_code text, p_source_id text) returns text
language plpgsql set search_path = '' as $$
declare link_code public.line_link_codes%rowtype;
declare owner_id uuid;
begin
  if p_source_id is null or p_source_id !~ '^[UCR][0-9a-f]{32}$' then return 'invalid'; end if;
  select user_id into owner_id from public.line_link_codes where code = p_code;
  if not found then return 'invalid'; end if;
  perform pg_advisory_xact_lock(hashtextextended(owner_id::text, 0));
  select * into link_code from public.line_link_codes where code = p_code and user_id = owner_id for update;
  if not found or not public.account_is_active(owner_id) then return 'invalid'; end if;
  if link_code.used_at is not null then return 'used'; end if;
  if link_code.expires_at <= clock_timestamp() then return 'expired'; end if;

  insert into public.line_links(user_id, line_source_id) values (owner_id, p_source_id)
    on conflict (line_source_id) do update set user_id = excluded.user_id
    where line_links.user_id = excluded.user_id;
  if not found then return 'linked_elsewhere'; end if;

  if starts_with(p_source_id, 'U') then
    insert into public.user_integrations(user_id, line_user_id) values (owner_id, p_source_id)
      on conflict (user_id) do update set line_user_id = excluded.line_user_id;
  end if;
  update public.line_link_codes set used_at = clock_timestamp() where id = link_code.id;
  return 'linked';
exception when unique_violation then
  return 'linked_elsewhere';
end;
$$;
revoke all on function public.consume_line_link_code(text, text) from public, anon, authenticated;
grant execute on function public.consume_line_link_code(text, text) to service_role;
