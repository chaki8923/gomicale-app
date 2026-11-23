import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { PGlite } from '@electric-sql/pglite'
import { pgcrypto } from '@electric-sql/pglite/contrib/pgcrypto'

const alice = '00000000-0000-4000-8000-000000000001'
const bob = '00000000-0000-4000-8000-000000000002'
const aliceLine = 'U' + 'a'.repeat(32)
const group = 'C' + 'b'.repeat(32)
const staleLine = 'U' + 'c'.repeat(32)

test('Google tokens remain server-only throughout encryption, and LINE unlink removes destinations and codes', async () => {
  const db = new PGlite({ extensions: { pgcrypto } })
  try {
    await db.exec(`
      create role anon;
      create role authenticated;
      create role service_role bypassrls;
      create schema extensions;
      create extension pgcrypto with schema extensions;
      create schema app_private;
      grant usage on schema app_private to service_role;
      create schema vault;
      create table vault.secrets(id uuid default gen_random_uuid(), name text unique, value text);
      create view vault.decrypted_secrets as select name, value as decrypted_secret from vault.secrets;
      create function vault.create_secret(p_value text, p_name text, p_description text)
      returns uuid language sql as $$ insert into vault.secrets(name, value) values(p_name, p_value) returning id $$;
      create function public.account_is_active(uuid) returns boolean language sql as $$ select true $$;
      create table public.user_integrations(
        user_id uuid primary key, google_refresh_token_enc text, google_access_token_enc text,
        selected_calendar_id text, line_user_id text unique
      );
      create table public.line_links(
        id uuid primary key default gen_random_uuid(), user_id uuid not null, line_source_id text unique not null
      );
      create table public.line_link_codes(
        id uuid primary key default gen_random_uuid(), user_id uuid not null, code text unique not null,
        expires_at timestamptz not null, used_at timestamptz
      );
      grant all on public.user_integrations,public.line_links,public.line_link_codes to anon,authenticated,service_role;
    `)
    await db.query(`
      insert into user_integrations values ($1,'legacy-refresh','legacy-access','primary',$2),($3,null,null,null,null)
    `, [alice, aliceLine, bob])
    await db.query(`
      insert into line_links(user_id,line_source_id) values ($1,$2),($1,$3),($4,$5)
    `, [alice, aliceLine, group, bob, staleLine])
    const migration = await readFile(new URL('../supabase/migrations/20261123115441_secure_google_tokens_and_line_links.sql', import.meta.url), 'utf8')
    await db.exec(migration)

    for (const role of ['anon', 'authenticated']) {
      await db.exec(`set role ${role}`)
      await assert.rejects(db.query('select google_refresh_token_enc from user_integrations'), /permission denied/)
      await assert.rejects(db.query('select * from public.read_google_tokens($1)', [alice]), /permission denied/)
      await assert.rejects(db.query('select public.unlink_line_account($1)', [alice]), /permission denied/)
    }
    await db.exec('set role service_role')
    const readTokens = async () => (await db.query('select * from public.read_google_tokens($1)', [alice])).rows[0]
    assert.deepEqual(await readTokens(), {
      refresh_token: 'legacy-refresh', access_token: 'legacy-access', selected_calendar_id: 'primary',
    })
    assert.equal((await db.query('select count(*)::int as count from line_links where user_id=$1', [bob])).rows[0].count, 0)

    await db.exec('reset role')
    const activate = await readFile(new URL('../scripts/activate-google-token-encryption.sql', import.meta.url), 'utf8')
    await db.exec(activate)
    await db.exec(activate)
    await db.exec('set role service_role')
    const { rows: [encrypted] } = await db.query('select google_refresh_token_enc, google_access_token_enc from user_integrations where user_id=$1', [alice])
    assert.match(encrypted.google_refresh_token_enc, /^v1:[0-9a-f]+$/)
    assert.match(encrypted.google_access_token_enc, /^v1:[0-9a-f]+$/)
    assert.equal((await readTokens()).refresh_token, 'legacy-refresh')
    await db.query("update user_integrations set google_refresh_token_enc='new-refresh' where user_id=$1", [alice])
    assert.equal((await readTokens()).refresh_token, 'new-refresh')

    await db.query("insert into line_link_codes(user_id,code,expires_at) values ($1,'123456',now()+interval '10 min')", [alice])
    await db.query('update user_integrations set line_user_id=null where user_id=$1', [alice])
    assert.equal((await db.query('select count(*)::int as count from line_links')).rows[0].count, 0)
    assert.equal((await db.query('select count(*)::int as count from line_link_codes')).rows[0].count, 0)

    await db.query("insert into line_link_codes(user_id,code,expires_at) values ($1,'654321',now()+interval '10 min'),($2,'111111',now()+interval '10 min')", [alice, bob])
    const consume = async (code, source) => (await db.query('select public.consume_line_link_code($1,$2) as result', [code, source])).rows[0].result
    assert.equal(await consume('654321', group), 'linked')
    assert.equal(await consume('654321', aliceLine), 'used')
    assert.equal(await consume('111111', group), 'linked_elsewhere')
    await db.query('select public.unlink_line_account($1)', [alice])
    assert.equal((await db.query('select count(*)::int as count from line_links')).rows[0].count, 0)
    assert.equal(await consume('654321', group), 'invalid')
    assert.equal(await consume('111111', group), 'linked')
  } finally {
    await db.close()
  }
})
