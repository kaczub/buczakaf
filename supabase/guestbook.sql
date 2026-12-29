begin;
-- Guestbook schema, RLS, spam protection, and atomic visit counter.
-- Idempotent: safe to run repeatedly.

create table if not exists public.guestbook (
  id bigint generated always as identity primary key,
  name text not null,
  message text not null,
  approved boolean not null default false,
  created_at timestamptz not null default now(),
  constraint guestbook_name_length check (char_length(btrim(name)) between 1 and 40),
  constraint guestbook_message_length check (char_length(btrim(message)) between 1 and 500)
);

create index if not exists guestbook_approved_created_idx
  on public.guestbook (created_at desc, id desc)
  where approved = true;

-- Private visit counter (not exposed through the API).
create schema if not exists portfolio_private;
revoke all on schema portfolio_private from public;
revoke all on schema portfolio_private from anon, authenticated;

create table if not exists portfolio_private.counters (
  name text primary key,
  value bigint not null default 0
);

alter table portfolio_private.counters enable row level security;
revoke all on table portfolio_private.counters from public, anon, authenticated;

insert into portfolio_private.counters (name, value)
values ('visits', 0)
on conflict (name) do nothing;

create or replace function public.visit(increment_visit boolean default false)
returns bigint
language sql
security definer
set search_path = ''
as $$
  insert into portfolio_private.counters as c (name, value)
  values ('visits', case when increment_visit then 1 else 0 end)
  on conflict (name) do update
    set value = c.value + case when increment_visit then 1 else 0 end
  returning c.value;
$$;

revoke all on function public.visit(boolean) from public, anon, authenticated;
grant execute on function public.visit(boolean) to anon, authenticated;

-- Reject exact duplicates submitted within a short window (spam protection).
create or replace function portfolio_private.guestbook_guard()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.name := regexp_replace(new.name, '^[[:space:]]+|[[:space:]]+$', '', 'g');
  new.message := regexp_replace(new.message, '^[[:space:]]+|[[:space:]]+$', '', 'g');

  perform pg_advisory_xact_lock(
    hashtextextended(lower(new.name) || E'\n' || new.message, 0)
  );

  if exists (
    select 1
    from public.guestbook as g
    where lower(btrim(g.name)) = lower(new.name)
      and btrim(g.message) = new.message
      and g.created_at > now() - interval '10 minutes'
  ) then
    raise exception 'duplicate submission'
      using errcode = '23505';
  end if;

  return new;
end;
$$;

revoke all on function portfolio_private.guestbook_guard() from public, anon, authenticated;

drop trigger if exists guestbook_guard on public.guestbook;
create trigger guestbook_guard
  before insert on public.guestbook
  for each row
  execute function portfolio_private.guestbook_guard();

-- Row level security: anyone can read approved entries; anon can only insert.
alter table public.guestbook enable row level security;

drop policy if exists guestbook_select_approved on public.guestbook;
create policy guestbook_select_approved
  on public.guestbook
  for select
  to anon, authenticated
  using (approved = true);

drop policy if exists guestbook_insert_anon on public.guestbook;
create policy guestbook_insert_anon
  on public.guestbook
  for insert
  to anon
  with check (approved = false);

-- Restrict table and sequence grants.
revoke all on table public.guestbook from public, anon, authenticated;
grant select on table public.guestbook to anon, authenticated;
grant insert (name, message) on table public.guestbook to anon;

notify pgrst, 'reload schema';
commit;
