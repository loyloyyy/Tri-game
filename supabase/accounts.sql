-- TRI accounts and access codes
-- Run once in Supabase: SQL Editor -> New query -> paste all of this -> Run.
-- It is safe to run again: it only adds what is missing and replaces the functions.
--
-- What it sets up
--   access_codes  codes you sell: 40 accounts each, 60 days from first use, first use by the end of the term
--   players       one row per player account: username and the code it was created with
--   saves         each player's game progress, so they can carry on from any device
--   board         the team board, now showing only players on the same access code (one class)
--   admins        who can use the admin dashboard
-- All checks happen here in the database, so they cannot be skipped by changing the game.

create extension if not exists pgcrypto with schema extensions;

-- ---------- tables ----------
create table if not exists public.access_codes (
  id            uuid primary key default gen_random_uuid(),
  code          text not null unique,                 -- e.g. TRI-7KQ2-M9XD
  licensee      text not null default '',            -- customer name
  licence_type  text not null default 'company' check (licence_type in ('company', 'training', 'internal')),
  kind          text not null default 'course' check (kind in ('course', 'preview')),
  cap           int  not null default 40 check (cap between 1 and 1000),
  use_by        timestamptz not null,                 -- end of the term: first use must be before this
  activated_at  timestamptz,                          -- first account created with the code
  expires_at    timestamptz,                          -- activated_at + 60 days (preview codes: use_by)
  suspended     boolean not null default false,
  replaced_by   uuid references public.access_codes(id),
  note          text not null default '',
  created_at    timestamptz not null default now()
);

create table if not exists public.players (
  user_id     uuid primary key references auth.users on delete cascade,
  username    text not null unique,
  code_id     uuid not null references public.access_codes(id),
  created_at  timestamptz not null default now(),
  logins      int not null default 1,
  last_login  timestamptz not null default now()
);
create index if not exists players_code_idx on public.players(code_id);

create table if not exists public.saves (
  user_id     uuid primary key references auth.users on delete cascade,
  data        jsonb not null default '{}'::jsonb,
  updated_at  timestamptz not null default now()
);

create table if not exists public.admins (
  user_id  uuid primary key references auth.users on delete cascade,
  email    text not null
);
-- Emails allowed to create an admin account (used once, then removed).
create table if not exists public.admin_invites (email text primary key);

-- The team board (created earlier for the public board) gets the class it belongs to.
create table if not exists public.board (
  user_id   uuid primary key default auth.uid() references auth.users on delete cascade,
  name      text not null check (char_length(name) between 1 and 24),
  look      jsonb not null default '{}'::jsonb,
  type      text,
  scenarios int  not null default 0 check (scenarios between 0 and 100),
  pct       int  not null default 0 check (pct between 0 and 100),
  stars     int  not null default 0 check (stars between 0 and 12),
  notes     int  not null default 0 check (notes between 0 and 100),
  chapters  int  not null default 0 check (chapters between 0 and 4),
  updated   timestamptz not null default now()
);
alter table public.board add column if not exists code_id uuid references public.access_codes(id) on delete cascade;
-- Rows from the old public board (before accounts) belong to no class; remove them.
delete from public.board where code_id is null;

-- ---------- helpers ----------
create or replace function public.tri_norm(c text) returns text
language sql immutable as $$ select regexp_replace(upper(coalesce(c, '')), '[^A-Z0-9]', '', 'g') $$;

-- unused | active | expired | suspended
create or replace function public.tri_state(c public.access_codes) returns text
language sql stable as $$
  select case
    when c.suspended then 'suspended'
    when c.kind = 'preview' then case when now() >= c.use_by then 'expired' else 'active' end
    when c.activated_at is null then case when now() >= c.use_by then 'expired' else 'unused' end
    when now() >= c.expires_at then 'expired'
    else 'active' end
$$;

-- 60 days counting the day of first use, in Singapore time: access ends at midnight after day 60.
create or replace function public.tri_sixty_days(t timestamptz) returns timestamptz
language sql immutable as $$ select ((t at time zone 'Asia/Singapore')::date + 60)::timestamp at time zone 'Asia/Singapore' $$;

create or replace function public.tri_is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid())
$$;

create or replace function public.tri_my_code() returns uuid
language sql stable security definer set search_path = public as $$
  select code_id from public.players where user_id = auth.uid()
$$;

create or replace function public.tri_has_access() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.players p join public.access_codes c on c.id = p.code_id
                 where p.user_id = auth.uid() and public.tri_state(c) = 'active')
$$;

create or replace function public.tri_new_code() returns text
language plpgsql volatile set search_path = public, extensions as $$
declare a text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; b bytea; s text; i int;
begin
  loop
    b := extensions.gen_random_bytes(8); s := '';
    for i in 0..7 loop s := s || substr(a, (get_byte(b, i) % length(a)) + 1, 1); end loop;
    s := 'TRI-' || substr(s, 1, 4) || '-' || substr(s, 5, 4);
    exit when not exists (select 1 from public.access_codes where code = s);
  end loop;
  return s;
end $$;

-- ---------- registration: every new account is checked here ----------
create or replace function public.tri_on_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare m jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb); c public.access_codes; u text; n int;
begin
  -- Admin accounts: only emails you invited.
  if m ->> 'access_code' is null then
    if exists (select 1 from public.admin_invites where lower(email) = lower(new.email)) then
      insert into public.admins (user_id, email) values (new.id, new.email) on conflict do nothing;
      delete from public.admin_invites where lower(email) = lower(new.email);
      return new;
    end if;
    raise exception 'TRI_NO_CODE';
  end if;

  select * into c from public.access_codes where public.tri_norm(code) = public.tri_norm(m ->> 'access_code') for update;
  if not found then raise exception 'TRI_BAD_CODE'; end if;
  if public.tri_state(c) = 'suspended' then raise exception 'TRI_SUSPENDED'; end if;
  if public.tri_state(c) = 'expired' then raise exception 'TRI_EXPIRED'; end if;
  select count(*) into n from public.players where code_id = c.id;
  if n >= c.cap then raise exception 'TRI_FULL'; end if;

  u := lower(coalesce(m ->> 'username', ''));
  if u !~ '^[a-z0-9._-]{3,20}$' then raise exception 'TRI_BAD_USERNAME'; end if;
  if u ~ '^[stfgm][0-9]{7}[a-z]$' then raise exception 'TRI_NRIC_USERNAME'; end if;
  if exists (select 1 from public.players where username = u) then raise exception 'TRI_TAKEN'; end if;

  insert into public.players (user_id, username, code_id) values (new.id, u, c.id);
  if c.kind = 'course' and c.activated_at is null then
    update public.access_codes set activated_at = now(), expires_at = public.tri_sixty_days(now()) where id = c.id;
  end if;
  return new;
end $$;

drop trigger if exists tri_on_new_user on auth.users;
create trigger tri_on_new_user after insert on auth.users for each row execute function public.tri_on_new_user();

-- ---------- functions the game calls ----------
-- Check a code before registering (shows places left). Anyone may call it.
create or replace function public.tri_check_code(p_code text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare c public.access_codes; n int;
begin
  select * into c from public.access_codes where public.tri_norm(code) = public.tri_norm(p_code);
  if not found then return jsonb_build_object('ok', false, 'state', 'unknown'); end if;
  select count(*) into n from public.players where code_id = c.id;
  return jsonb_build_object('ok', public.tri_state(c) in ('unused', 'active') and n < c.cap,
    'state', case when public.tri_state(c) in ('unused', 'active') and n >= c.cap then 'full' else public.tri_state(c) end,
    'places_left', greatest(c.cap - n, 0),
    'expires_at', coalesce(c.expires_at, case when c.kind = 'preview' then c.use_by else public.tri_sixty_days(now()) end));
end $$;

-- Is a username free? Anyone may call it.
create or replace function public.tri_username_free(p_username text) returns boolean
language sql stable security definer set search_path = public as $$
  select not exists (select 1 from public.players where username = lower(p_username))
$$;

-- Called after each sign-in: counts the login and says whether the account may play.
create or replace function public.tri_start_session() returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare p public.players; c public.access_codes;
begin
  select * into p from public.players where user_id = auth.uid();
  if not found then return jsonb_build_object('ok', false, 'state', 'no_account', 'admin', public.tri_is_admin()); end if;
  select * into c from public.access_codes where id = p.code_id;
  update public.players set logins = logins + 1, last_login = now() where user_id = p.user_id;
  return jsonb_build_object('ok', public.tri_state(c) = 'active', 'state', public.tri_state(c),
    'username', p.username, 'expires_at', c.expires_at, 'preview', c.kind = 'preview');
end $$;

-- ---------- row-level security ----------
alter table public.access_codes enable row level security;
alter table public.players enable row level security;
alter table public.saves enable row level security;
alter table public.admins enable row level security;
alter table public.admin_invites enable row level security;
alter table public.board enable row level security;
-- No policies on access_codes, players, admins and admin_invites: only the functions above
-- (and the admin functions below) can read or change them.

drop policy if exists "own save: read" on public.saves;
drop policy if exists "own save: add" on public.saves;
drop policy if exists "own save: change" on public.saves;
create policy "own save: read" on public.saves for select to authenticated using (user_id = auth.uid());
create policy "own save: add" on public.saves for insert to authenticated with check (user_id = auth.uid() and public.tri_has_access());
create policy "own save: change" on public.saves for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid() and public.tri_has_access());

-- Team board: you see your own class (everyone on your access code).
drop policy if exists "anyone can read the board" on public.board;
drop policy if exists "players add their own row" on public.board;
drop policy if exists "players update their own row" on public.board;
drop policy if exists "players remove their own row" on public.board;
drop policy if exists "class board: read" on public.board;
drop policy if exists "class board: add" on public.board;
drop policy if exists "class board: change" on public.board;
drop policy if exists "class board: remove" on public.board;
create policy "class board: read" on public.board for select to authenticated using (code_id = public.tri_my_code());
create policy "class board: add" on public.board for insert to authenticated with check (user_id = auth.uid() and public.tri_has_access());
create policy "class board: change" on public.board for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid() and public.tri_has_access());
create policy "class board: remove" on public.board for delete to authenticated using (user_id = auth.uid());

-- The class on a board row always comes from the player's account, never from the game.
create or replace function public.tri_board_class() returns trigger
language plpgsql security definer set search_path = public as $$
begin new.code_id := (select code_id from public.players where user_id = new.user_id); return new; end $$;
drop trigger if exists tri_board_class on public.board;
create trigger tri_board_class before insert or update on public.board for each row execute function public.tri_board_class();

revoke all on public.access_codes, public.players, public.admins, public.admin_invites from anon, authenticated;
revoke all on public.board, public.saves from anon;
grant select, insert, update, delete on public.board to authenticated;
grant select, insert, update on public.saves to authenticated;

-- ---------- admin dashboard functions (admins only) ----------
create or replace function public.tri_need_admin() returns void
language plpgsql stable security definer set search_path = public as $$
begin if not public.tri_is_admin() then raise exception 'TRI_NOT_ADMIN'; end if; end $$;

-- Every code with its usage.
create or replace function public.admin_codes()
returns table (id uuid, code text, licensee text, licence_type text, kind text, cap int, used int, state text,
               use_by timestamptz, activated_at timestamptz, expires_at timestamptz, logins bigint, last_login timestamptz,
               note text, replaced_by text, created_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  perform public.tri_need_admin();
  return query
    select c.id, c.code, c.licensee, c.licence_type, c.kind, c.cap, count(p.user_id)::int,
           case when public.tri_state(c) in ('unused', 'active') and count(p.user_id) >= c.cap then 'full' else public.tri_state(c) end,
           c.use_by, c.activated_at, c.expires_at, coalesce(sum(p.logins), 0)::bigint, max(p.last_login), c.note,
           (select r.code from public.access_codes r where r.id = c.replaced_by), c.created_at
    from public.access_codes c left join public.players p on p.code_id = c.id
    group by c.id order by c.created_at desc, c.code;
end $$;

-- Make codes for a licence. The term is three calendar months from the start date.
create or replace function public.admin_create_codes(p_licensee text, p_licence_type text, p_count int, p_cap int, p_start date, p_kind text default 'course', p_note text default '')
returns setof public.access_codes
language plpgsql volatile security definer set search_path = public as $$
declare ub timestamptz := ((p_start + interval '3 months')::date)::timestamp at time zone 'Asia/Singapore'; i int;
begin
  perform public.tri_need_admin();
  if p_count not between 1 and 100 then raise exception 'TRI_COUNT'; end if;
  for i in 1..p_count loop
    return query insert into public.access_codes (code, licensee, licence_type, kind, cap, use_by, expires_at, note)
      values (public.tri_new_code(), coalesce(p_licensee, ''), p_licence_type, p_kind, p_cap, ub, case when p_kind = 'preview' then ub end, coalesce(p_note, ''))
      returning *;
  end loop;
end $$;

-- The accounts on one code (usernames only; no personal details are kept).
create or replace function public.admin_code_accounts(p_code_id uuid)
returns table (username text, created_at timestamptz, logins int, last_login timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  perform public.tri_need_admin();
  return query select p.username, p.created_at, p.logins, p.last_login from public.players p where p.code_id = p_code_id order by p.created_at;
end $$;

create or replace function public.admin_suspend(p_code_id uuid, p_suspended boolean) returns void
language plpgsql volatile security definer set search_path = public as $$
begin perform public.tri_need_admin(); update public.access_codes set suspended = p_suspended where id = p_code_id; end $$;

-- Extend a code (for example, days lost to a fault on our side).
create or replace function public.admin_extend(p_code_id uuid, p_days int) returns void
language plpgsql volatile security definer set search_path = public as $$
begin
  perform public.tri_need_admin();
  update public.access_codes set
    expires_at = case when expires_at is null then null else expires_at + make_interval(days => p_days) end,
    use_by = use_by + make_interval(days => p_days)
  where id = p_code_id;
end $$;

-- Replace a misused code: the new code keeps the same end date, cap and accounts; the old one stops working.
create or replace function public.admin_replace(p_code_id uuid) returns text
language plpgsql volatile security definer set search_path = public as $$
declare o public.access_codes; nid uuid; ncode text := public.tri_new_code();
begin
  perform public.tri_need_admin();
  select * into o from public.access_codes where id = p_code_id for update;
  if not found then raise exception 'TRI_BAD_CODE'; end if;
  insert into public.access_codes (code, licensee, licence_type, kind, cap, use_by, activated_at, expires_at, note)
    values (ncode, o.licensee, o.licence_type, o.kind, o.cap, o.use_by, o.activated_at, o.expires_at, trim(o.note || ' (replaces ' || o.code || ')'))
    returning id into nid;
  update public.players set code_id = nid where code_id = o.id;
  update public.board set code_id = nid where code_id = o.id;
  update public.access_codes set suspended = true, replaced_by = nid where id = o.id;
  return ncode;
end $$;

-- Set a new password for a player who forgot theirs.
create or replace function public.admin_reset_password(p_username text, p_password text) returns void
language plpgsql volatile security definer set search_path = public, extensions as $$
declare uid uuid;
begin
  perform public.tri_need_admin();
  if char_length(p_password) < 8 then raise exception 'TRI_SHORT_PASSWORD'; end if;
  select user_id into uid from public.players where username = lower(p_username);
  if uid is null then raise exception 'TRI_NO_PLAYER'; end if;
  update auth.users set encrypted_password = extensions.crypt(p_password, extensions.gen_salt('bf')), updated_at = now() where id = uid;
end $$;

-- Delete one player account (frees its place on the code).
create or replace function public.admin_delete_account(p_username text) returns void
language plpgsql volatile security definer set search_path = public as $$
declare uid uuid;
begin
  perform public.tri_need_admin();
  select user_id into uid from public.players where username = lower(p_username);
  if uid is null then raise exception 'TRI_NO_PLAYER'; end if;
  delete from public.board where user_id = uid;
  delete from auth.users where id = uid;
end $$;

-- Delete a code, with its accounts (for test and preview codes).
create or replace function public.admin_delete_code(p_code_id uuid) returns void
language plpgsql volatile security definer set search_path = public as $$
begin
  perform public.tri_need_admin();
  delete from public.board where code_id = p_code_id;
  delete from auth.users where id in (select user_id from public.players where code_id = p_code_id);
  update public.access_codes set replaced_by = null where replaced_by = p_code_id;
  delete from public.access_codes where id = p_code_id;
end $$;

-- Only signed-in users may call the game and admin functions; the two checks before registering are open.
revoke execute on function public.tri_norm(text), public.tri_state(public.access_codes), public.tri_sixty_days(timestamptz),
  public.tri_is_admin(), public.tri_my_code(), public.tri_has_access(), public.tri_new_code(), public.tri_on_new_user(),
  public.tri_check_code(text), public.tri_username_free(text), public.tri_start_session(), public.tri_board_class(), public.tri_need_admin(),
  public.admin_codes(), public.admin_create_codes(text, text, int, int, date, text, text), public.admin_code_accounts(uuid),
  public.admin_suspend(uuid, boolean), public.admin_extend(uuid, int), public.admin_replace(uuid),
  public.admin_reset_password(text, text), public.admin_delete_account(text), public.admin_delete_code(uuid) from public, anon, authenticated;
grant execute on function public.tri_check_code(text), public.tri_username_free(text) to anon, authenticated;
grant execute on function public.tri_start_session(), public.tri_is_admin(), public.tri_my_code(), public.tri_has_access(),
  public.admin_codes(), public.admin_create_codes(text, text, int, int, date, text, text), public.admin_code_accounts(uuid),
  public.admin_suspend(uuid, boolean), public.admin_extend(uuid, int), public.admin_replace(uuid),
  public.admin_reset_password(text, text), public.admin_delete_account(text), public.admin_delete_code(uuid) to authenticated;
