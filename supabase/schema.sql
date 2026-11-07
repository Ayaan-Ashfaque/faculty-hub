-- ============================================================================
-- Faculty-hub database schema
-- Paste this whole file into the Supabase SQL Editor and press Run.
-- It is safe to run again later: nothing here deletes existing data.
--
-- How the privacy model works:
--   * Everything a visitor can read lives in `public`.
--   * Individual ratings live in `private`, which the website API cannot reach.
--     Visitors only ever see the averages stored on the faculty row.
--   * A rating stores a one-way code, never a user id or an email. The code is
--     different for each faculty, so one student's ratings cannot be linked
--     together, and it is what limits a student to one rating per faculty.
--   * All writes go through the functions below. Browsers cannot write to any
--     table directly.
--   * Faculty phone numbers are readable only by signed-in @vitbhopal.ac.in
--     students. Everything else that is public needs no account.
-- ============================================================================

create extension if not exists pgcrypto with schema extensions;
create extension if not exists pg_trgm with schema extensions;

create schema if not exists private;
revoke all on schema private from public;
revoke all on schema private from anon, authenticated;
grant usage on schema private to service_role;

-- ----------------------------------------------------------------------------
-- Private tables
-- ----------------------------------------------------------------------------

create table if not exists private.app_secrets (
  name  text primary key,
  value text not null
);

-- Random value that makes the one-way rater codes impossible to recompute
-- from a user id alone. Created once and never replaced by re-running.
insert into private.app_secrets (name, value)
values ('rater_pepper', encode(extensions.gen_random_bytes(32), 'hex'))
on conflict (name) do nothing;

create table if not exists private.rate_limits (
  actor_hash text    not null,
  action     text    not null,
  day        date    not null default ((now() at time zone 'utc')::date),
  count      integer not null default 0,
  primary key (actor_hash, action, day)
);

-- Words that are rejected in remarks and faculty names. Add a row to block more.
create table if not exists private.blocked_terms (
  term text primary key
);

insert into private.blocked_terms (term) values
  ('fuck'), ('fucks'), ('fucked'), ('fucker'), ('fuckers'), ('fucking'),
  ('motherfucker'), ('motherfuckers'), ('shit'), ('shitty'), ('bullshit'),
  ('bitch'), ('bitches'), ('bastard'), ('bastards'), ('asshole'), ('assholes'),
  ('dickhead'), ('cock'), ('cocks'), ('pussy'), ('slut'),
  ('sluts'), ('whore'), ('whores'), ('cunt'), ('cunts'), ('retard'), ('retards'),
  ('nigger'), ('niggers'), ('nigga'), ('faggot'), ('faggots'), ('porn'),
  ('madarchod'), ('madarchodd'), ('maderchod'), ('behenchod'), ('bhenchod'),
  ('benchod'), ('bhosdike'), ('bhosdika'), ('bhosadike'), ('bsdk'), ('chutiya'),
  ('chutiye'), ('chutiyapa'), ('chodu'), ('gandu'), ('gaandu'), ('randi'),
  ('randwa'), ('harami'), ('haramzada'), ('haramzadi'), ('lund'), ('lauda'),
  ('lawda'), ('loda'), ('lodu')
on conflict (term) do nothing;

-- ----------------------------------------------------------------------------
-- Helpers
-- ----------------------------------------------------------------------------

-- Lower-cases a name and strips titles so "Dr. A. Kumar" and "a kumar" match.
create or replace function private.normalize_name(p_name text)
returns text
language sql
immutable
parallel safe
set search_path = ''
as $$
  select btrim(regexp_replace(
    regexp_replace(lower(coalesce(p_name, '')),
      '^\s*((dr|prof|professor|mr|mrs|ms|shri|smt)\.?\s+)+', '', 'g'),
    '[^a-z0-9]+', ' ', 'g'));
$$;

create or replace function private.slugify(p_text text)
returns text
language sql
immutable
parallel safe
set search_path = ''
as $$
  select btrim(regexp_replace(lower(coalesce(p_text, '')), '[^a-z0-9]+', '-', 'g'), '-');
$$;

-- One-way code for an identifier.
create or replace function private.one_way_code(p_input text)
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_pepper text;
begin
  select s.value into v_pepper from private.app_secrets s where s.name = 'rater_pepper';
  if v_pepper is null then
    raise exception 'SERVER_NOT_CONFIGURED';
  end if;
  return encode(extensions.hmac(p_input, v_pepper, 'sha256'), 'hex');
end;
$$;

-- Returns the signed-in user's id, or stops with an error when the visitor is
-- not signed in with a confirmed @vitbhopal.ac.in account. The email is read
-- from auth.users, the authoritative record, not from anything the browser sent.
create or replace function private.require_vit_user()
returns uuid
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uid       uuid := auth.uid();
  v_email     text;
  v_confirmed timestamptz;
begin
  if v_uid is null then
    raise exception 'SIGN_IN_REQUIRED';
  end if;

  select lower(u.email), u.email_confirmed_at
    into v_email, v_confirmed
    from auth.users u
   where u.id = v_uid;

  if v_email is null
     or v_email !~ '^[^@]+@vitbhopal\.ac\.in$'
     or v_confirmed is null then
    raise exception 'VIT_EMAIL_REQUIRED';
  end if;

  return v_uid;
end;
$$;

-- Counts one use of an action for an actor today and stops when over the limit.
create or replace function private.hit_rate_limit(p_actor text, p_action text, p_limit integer)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count integer;
begin
  insert into private.rate_limits as r (actor_hash, action, count)
  values (p_actor, p_action, 1)
  on conflict (actor_hash, action, day)
  do update set count = r.count + 1
  returning r.count into v_count;

  if v_count > p_limit then
    raise exception 'RATE_LIMITED';
  end if;
end;
$$;

-- True when the text contains a blocked word, including simple disguises such
-- as "sh1t" or "fuuuck".
create or replace function private.contains_blocked_term(p_text text)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_plain     text := lower(coalesce(p_text, ''));
  v_decoded   text;
  v_collapsed text;
begin
  v_decoded   := translate(v_plain, '013457@$!', 'oieastasi');
  v_collapsed := regexp_replace(v_decoded, '(.)\1{2,}', '\1', 'g');

  return exists (
    select 1
      from private.blocked_terms b
     where v_plain     ~ ('\m' || b.term || '\M')
        or v_decoded   ~ ('\m' || b.term || '\M')
        or v_collapsed ~ ('\m' || b.term || '\M')
  );
end;
$$;

-- ----------------------------------------------------------------------------
-- Public tables
-- ----------------------------------------------------------------------------

create table if not exists public.faculty (
  id                uuid primary key default gen_random_uuid(),
  slug              text not null unique,
  name              text not null check (char_length(name) between 3 and 120),
  designation       text,
  department        text not null default 'Unspecified',
  school            text,
  email             text,
  -- Background in plain language, plus the detail shown behind the Details button.
  summary           text,
  background        jsonb not null default '{}'::jsonb,
  background_status text not null default 'pending'
                    check (background_status in ('pending', 'researched', 'verified')),
  -- Averages. Written only by private.refresh_faculty_stats().
  rating_count      integer not null default 0,
  avg_evaluation    numeric(3, 2),
  avg_behaviour     numeric(3, 2),
  avg_internals     numeric(3, 2),
  avg_teaching      numeric(3, 2),
  avg_overall       numeric(3, 2),
  rank_score        numeric(4, 3),
  class_average     text check (class_average in ('low', 'medium', 'high')),
  -- Housekeeping.
  source            text not null default 'official' check (source in ('official', 'student')),
  hidden            boolean not null default false,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  name_key          text generated always as (private.normalize_name(name)) stored,
  search_text       text generated always as (
                      lower(name || ' ' || department || ' ' || coalesce(designation, ''))
                    ) stored
);

create index if not exists faculty_department_idx on public.faculty (department);
create index if not exists faculty_rank_idx on public.faculty (rank_score desc nulls last);
create index if not exists faculty_count_idx on public.faculty (rating_count desc);
create index if not exists faculty_created_idx on public.faculty (created_at desc);
-- Not unique: two different people can share a name in one department.
create index if not exists faculty_name_department_idx on public.faculty (name_key, department);
create index if not exists faculty_search_idx on public.faculty
  using gin (search_text extensions.gin_trgm_ops);

create table if not exists private.ratings (
  id                  uuid primary key default gen_random_uuid(),
  faculty_id          uuid not null references public.faculty (id) on delete cascade,
  rater_code          text not null,
  evaluation_fairness smallint not null check (evaluation_fairness between 1 and 5),
  behaviour           smallint not null check (behaviour between 1 and 5),
  internals           smallint not null check (internals between 1 and 5),
  teaching_quality    smallint not null check (teaching_quality between 1 and 5),
  -- Class average band per exam. Empty means the student did not say.
  cat1_band           text check (cat1_band in ('low', 'medium', 'high')),
  cat2_band           text check (cat2_band in ('low', 'medium', 'high')),
  tee_band            text check (tee_band in ('low', 'medium', 'high')),
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  unique (faculty_id, rater_code)
);

create table if not exists public.remarks (
  id           uuid primary key default gen_random_uuid(),
  faculty_id   uuid not null references public.faculty (id) on delete cascade,
  rating_id    uuid not null unique references private.ratings (id) on delete cascade,
  body         text not null check (char_length(body) between 3 and 600),
  report_count integer not null default 0,
  hidden       boolean not null default false,
  -- Set to true after checking a reported remark: it can no longer be auto-hidden.
  reviewed     boolean not null default false,
  created_at   timestamptz not null default now()
);

create index if not exists remarks_faculty_idx on public.remarks (faculty_id, created_at desc);

create table if not exists private.remark_reports (
  remark_id     uuid not null references public.remarks (id) on delete cascade,
  reporter_code text not null,
  created_at    timestamptz not null default now(),
  primary key (remark_id, reporter_code)
);

create table if not exists public.directory (
  id          uuid primary key default gen_random_uuid(),
  faculty_id  uuid references public.faculty (id) on delete set null,
  name        text not null,
  department  text,
  designation text,
  email       text,
  created_at  timestamptz not null default now()
);

create index if not exists directory_name_idx on public.directory (name);
create unique index if not exists directory_email_idx on public.directory (email);

-- Phone numbers are kept apart from the directory on purpose. Visitors cannot read
-- this table at all. Only a signed-in @vitbhopal.ac.in student can get a number,
-- through public.get_directory_phones.
create table if not exists public.directory_phones (
  directory_id uuid primary key references public.directory (id) on delete cascade,
  -- May hold several numbers separated by commas.
  phone        text not null
);

-- ----------------------------------------------------------------------------
-- Keeping the averages up to date
-- ----------------------------------------------------------------------------

-- Class average: each exam is averaged across students (low = 1, medium = 2,
-- high = 3). The exams are then combined by their marks, so TEE (out of 100)
-- counts twice as much as CAT 1 or CAT 2 (out of 50), and the result is rounded
-- to the nearest band. An exam nobody reported on is left out.
create or replace function private.refresh_faculty_stats(p_faculty_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.faculty f
     set rating_count   = s.n,
         avg_evaluation = s.e,
         avg_behaviour  = s.b,
         avg_internals  = s.i,
         avg_teaching   = s.t,
         avg_overall    = s.overall,
         rank_score     = s.rank_score,
         class_average  = s.band,
         updated_at     = now()
    from (
      select a.n,
             round(a.e, 2) as e,
             round(a.b, 2) as b,
             round(a.i, 2) as i,
             round(a.t, 2) as t,
             round((a.e + a.b + a.i + a.t) / 4, 2) as overall,
             -- Pulls faculty with very few ratings towards the middle so that a
             -- single 5-star rating cannot top the "Top Rated" list.
             round((5 * 3.5 + a.n * ((a.e + a.b + a.i + a.t) / 4)) / (5 + a.n), 3) as rank_score,
             case
               when w.total = 0 then null
               when w.score / w.total < 1.5 then 'low'
               when w.score / w.total < 2.5 then 'medium'
               else 'high'
             end as band
        from (
          select count(*)::integer as n,
                 avg(r.evaluation_fairness)::numeric as e,
                 avg(r.behaviour)::numeric as b,
                 avg(r.internals)::numeric as i,
                 avg(r.teaching_quality)::numeric as t,
                 avg(case r.cat1_band when 'low' then 1 when 'medium' then 2 when 'high' then 3 end)::numeric as c1,
                 avg(case r.cat2_band when 'low' then 1 when 'medium' then 2 when 'high' then 3 end)::numeric as c2,
                 avg(case r.tee_band  when 'low' then 1 when 'medium' then 2 when 'high' then 3 end)::numeric as tee
            from private.ratings r
           where r.faculty_id = p_faculty_id
        ) a
        cross join lateral (
          select coalesce(a.c1, 0) * 1 + coalesce(a.c2, 0) * 1 + coalesce(a.tee, 0) * 2 as score,
                 (case when a.c1 is null then 0 else 1 end)
               + (case when a.c2 is null then 0 else 1 end)
               + (case when a.tee is null then 0 else 2 end) as total
        ) w
    ) s
   where f.id = p_faculty_id;
end;
$$;

create or replace function private.on_rating_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.refresh_faculty_stats(coalesce(new.faculty_id, old.faculty_id));
  return null;
end;
$$;

drop trigger if exists ratings_refresh_stats on private.ratings;
create trigger ratings_refresh_stats
  after insert or update or delete on private.ratings
  for each row execute function private.on_rating_change();

-- ----------------------------------------------------------------------------
-- Sign-in restriction
-- ----------------------------------------------------------------------------

-- Refuses any account outside @vitbhopal.ac.in before it is created. This must be
-- switched on once in the Supabase dashboard: Authentication > Hooks > Before User
-- Created. It refuses by default: only an address exactly on the domain gets in.
create or replace function public.hook_only_vitbhopal(event jsonb)
returns jsonb
language plpgsql
stable
set search_path = ''
as $$
begin
  if lower(coalesce(event -> 'user' ->> 'email', '')) ~ '^[^@]+@vitbhopal\.ac\.in$' then
    return '{}'::jsonb;
  end if;

  return jsonb_build_object('error', jsonb_build_object(
    'http_code', 403,
    'message', 'Please use your @vitbhopal.ac.in account.'
  ));
end;
$$;

-- ----------------------------------------------------------------------------
-- Functions the website calls
-- ----------------------------------------------------------------------------

-- Search that tolerates spelling differences in names.
create or replace function public.search_faculty(p_q text default null)
returns setof public.faculty
language sql
stable
set search_path = ''
as $$
  select f.*
    from public.faculty f
   where not f.hidden
     and (
       nullif(btrim(coalesce(p_q, '')), '') is null
       or position(lower(btrim(p_q)) in f.search_text) > 0
       or extensions.word_similarity(lower(btrim(p_q)), f.search_text) > 0.45
     )
   order by
     case when nullif(btrim(coalesce(p_q, '')), '') is null then 0
          else extensions.word_similarity(lower(btrim(p_q)), f.search_text) end desc,
     f.rank_score desc nulls last,
     f.name asc;
$$;

create or replace function public.site_stats()
returns table (total_ratings bigint, total_faculty bigint)
language sql
stable
set search_path = ''
as $$
  select coalesce(sum(f.rating_count), 0)::bigint, count(*)::bigint
    from public.faculty f
   where not f.hidden;
$$;

create or replace function public.faculty_departments()
returns table (department text)
language sql
stable
set search_path = ''
as $$
  select distinct f.department
    from public.faculty f
   where not f.hidden
   order by f.department;
$$;

-- Phone numbers for the directory rows on screen. Signed-in students only.
create or replace function public.get_directory_phones(p_ids uuid[])
returns table (directory_id uuid, phone text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_vit_user();
begin
  if coalesce(array_length(p_ids, 1), 0) > 60 then
    raise exception 'TOO_MANY_ROWS';
  end if;

  perform private.hit_rate_limit(private.one_way_code(v_uid::text || ':limits'), 'get_directory_phones', 300);

  return query
    select p.directory_id, p.phone
      from public.directory_phones p
     where p.directory_id = any (p_ids);
end;
$$;

-- The signed-in student's own earlier rating, so the form can show it again.
create or replace function public.my_rating(p_faculty_id uuid)
returns table (
  evaluation_fairness smallint,
  behaviour           smallint,
  internals           smallint,
  teaching_quality    smallint,
  cat1_band           text,
  cat2_band           text,
  tee_band            text,
  remark              text
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_vit_user();
begin
  return query
    select r.evaluation_fairness, r.behaviour, r.internals, r.teaching_quality,
           r.cat1_band, r.cat2_band, r.tee_band, m.body
      from private.ratings r
      left join public.remarks m on m.rating_id = r.id
     where r.faculty_id = p_faculty_id
       and r.rater_code = private.one_way_code(v_uid::text || ':' || p_faculty_id::text);
end;
$$;

-- Adds or replaces the student's rating for a faculty, with an optional remark.
create or replace function public.submit_rating(
  p_faculty_id          uuid,
  p_evaluation_fairness integer,
  p_behaviour           integer,
  p_internals           integer,
  p_teaching_quality    integer,
  p_cat1_band           text default null,
  p_cat2_band           text default null,
  p_tee_band            text default null,
  p_remark              text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid       uuid := private.require_vit_user();
  v_remark    text := nullif(btrim(coalesce(p_remark, '')), '');
  v_rating_id uuid;
begin
  if not exists (select 1 from public.faculty f where f.id = p_faculty_id and not f.hidden) then
    raise exception 'FACULTY_NOT_FOUND';
  end if;

  perform private.hit_rate_limit(private.one_way_code(v_uid::text || ':limits'), 'submit_rating', 60);

  if v_remark is not null then
    if char_length(v_remark) < 3 or char_length(v_remark) > 600 then
      raise exception 'REMARK_LENGTH';
    end if;
    if private.contains_blocked_term(v_remark) then
      raise exception 'REMARK_BLOCKED';
    end if;
  end if;

  insert into private.ratings as r (
    faculty_id, rater_code, evaluation_fairness, behaviour, internals,
    teaching_quality, cat1_band, cat2_band, tee_band
  )
  values (
    p_faculty_id,
    private.one_way_code(v_uid::text || ':' || p_faculty_id::text),
    p_evaluation_fairness, p_behaviour, p_internals, p_teaching_quality,
    p_cat1_band, p_cat2_band, p_tee_band
  )
  on conflict (faculty_id, rater_code) do update
    set evaluation_fairness = excluded.evaluation_fairness,
        behaviour           = excluded.behaviour,
        internals           = excluded.internals,
        teaching_quality    = excluded.teaching_quality,
        cat1_band           = excluded.cat1_band,
        cat2_band           = excluded.cat2_band,
        tee_band            = excluded.tee_band,
        updated_at          = now()
  returning r.id into v_rating_id;

  if v_remark is null then
    delete from public.remarks m where m.rating_id = v_rating_id;
  else
    insert into public.remarks as m (faculty_id, rating_id, body)
    values (p_faculty_id, v_rating_id, v_remark)
    on conflict (rating_id) do update
      set body = excluded.body
    where m.body is distinct from excluded.body;
  end if;
end;
$$;

-- Adds a new faculty together with the student's rating, as one step.
-- If the faculty already exists, nothing is added and already_existed is true.
create or replace function public.add_faculty_with_rating(
  p_name                text,
  p_department          text,
  p_designation         text,
  p_evaluation_fairness integer,
  p_behaviour           integer,
  p_internals           integer,
  p_teaching_quality    integer,
  p_cat1_band           text default null,
  p_cat2_band           text default null,
  p_tee_band            text default null,
  p_remark              text default null
)
returns table (slug text, already_existed boolean)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid         uuid := private.require_vit_user();
  v_name        text := regexp_replace(btrim(coalesce(p_name, '')), '\s+', ' ', 'g');
  v_department  text := regexp_replace(btrim(coalesce(p_department, '')), '\s+', ' ', 'g');
  v_designation text := nullif(regexp_replace(btrim(coalesce(p_designation, '')), '\s+', ' ', 'g'), '');
  v_key         text := private.normalize_name(p_name);
  v_existing    text;
  v_base        text;
  v_slug        text;
  v_suffix      integer := 1;
  v_id          uuid;
begin
  if char_length(v_name) < 3 or char_length(v_name) > 120 or v_key = ''
     or v_name !~ '^[[:alpha:]][[:alpha:] .''-]*$' then
    raise exception 'NAME_INVALID';
  end if;
  if char_length(v_department) < 2 or char_length(v_department) > 120 then
    raise exception 'DEPARTMENT_INVALID';
  end if;
  if private.contains_blocked_term(v_name)
     or private.contains_blocked_term(v_department)
     or private.contains_blocked_term(v_designation) then
    raise exception 'NAME_BLOCKED';
  end if;

  select f.slug into v_existing
    from public.faculty f
   where f.name_key = v_key and lower(f.department) = lower(v_department)
   limit 1;

  if v_existing is not null then
    return query select v_existing, true;
    return;
  end if;

  perform private.hit_rate_limit(private.one_way_code(v_uid::text || ':limits'), 'add_faculty', 5);

  v_base := private.slugify(v_key);
  v_slug := v_base;
  while exists (select 1 from public.faculty f where f.slug = v_slug) loop
    v_suffix := v_suffix + 1;
    v_slug := v_base || '-' || v_suffix::text;
  end loop;

  insert into public.faculty (slug, name, department, designation, source)
  values (v_slug, v_name, v_department, v_designation, 'student')
  returning id into v_id;

  perform public.submit_rating(
    v_id, p_evaluation_fairness, p_behaviour, p_internals, p_teaching_quality,
    p_cat1_band, p_cat2_band, p_tee_band, p_remark
  );

  return query select v_slug, false;
end;
$$;

-- Anyone may report a remark, without signing in. Each visitor counts once, and
-- five different visitors hide the remark until it is checked. This must be
-- called from the browser so that the address seen here is the visitor's.
create or replace function public.report_remark(p_remark_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_headers json := nullif(current_setting('request.headers', true), '')::json;
  v_ip      text;
  v_inserted integer;
begin
  v_ip := coalesce(
    v_headers ->> 'cf-connecting-ip',
    v_headers ->> 'x-real-ip',
    btrim(split_part(v_headers ->> 'x-forwarded-for', ',', 1)),
    'unknown'
  );

  perform private.hit_rate_limit(private.one_way_code('report:' || v_ip), 'report_remark', 30);

  if not exists (select 1 from public.remarks m where m.id = p_remark_id) then
    raise exception 'REMARK_NOT_FOUND';
  end if;

  insert into private.remark_reports (remark_id, reporter_code)
  values (p_remark_id, private.one_way_code('report:' || v_ip || ':' || p_remark_id::text))
  on conflict do nothing;

  get diagnostics v_inserted = row_count;

  if v_inserted > 0 then
    update public.remarks m
       set report_count = m.report_count + 1,
           hidden = m.hidden or (not m.reviewed and m.report_count + 1 >= 5)
     where m.id = p_remark_id;
  end if;
end;
$$;

-- ----------------------------------------------------------------------------
-- Permissions: read-only for visitors, writes only through the functions above
-- ----------------------------------------------------------------------------

alter table public.faculty   enable row level security;
alter table public.remarks   enable row level security;
alter table public.directory enable row level security;
-- No policy on purpose: with row level security on, visitors get nothing.
alter table public.directory_phones enable row level security;
alter table private.ratings        enable row level security;
alter table private.remark_reports enable row level security;
alter table private.rate_limits    enable row level security;
alter table private.app_secrets    enable row level security;
alter table private.blocked_terms  enable row level security;

drop policy if exists faculty_read on public.faculty;
create policy faculty_read on public.faculty
  for select to anon, authenticated using (not hidden);

drop policy if exists remarks_read on public.remarks;
create policy remarks_read on public.remarks
  for select to anon, authenticated using (not hidden);

drop policy if exists directory_read on public.directory;
create policy directory_read on public.directory
  for select to anon, authenticated using (true);

revoke all on public.faculty, public.remarks, public.directory, public.directory_phones
  from public, anon, authenticated;
grant usage on schema public to anon, authenticated;
grant select on public.faculty, public.directory to anon, authenticated;
-- Only these remark columns are visible. Moderation fields stay private.
grant select (id, faculty_id, body, created_at) on public.remarks to anon, authenticated;

-- The site owner's service key is used for loading faculty data.
grant select, insert, update, delete
  on public.faculty, public.remarks, public.directory, public.directory_phones
  to service_role;
grant execute on function private.normalize_name(text) to service_role;

revoke all on all functions in schema private from public, anon, authenticated;

revoke execute on function public.search_faculty(text) from public;
revoke execute on function public.site_stats() from public;
revoke execute on function public.faculty_departments() from public;
revoke execute on function public.report_remark(uuid) from public;
revoke execute on function public.my_rating(uuid) from public, anon;
revoke execute on function public.get_directory_phones(uuid[]) from public, anon;
revoke execute on function public.hook_only_vitbhopal(jsonb) from public, anon, authenticated;
revoke execute on function public.submit_rating(uuid, integer, integer, integer, integer, text, text, text, text) from public, anon;
revoke execute on function public.add_faculty_with_rating(text, text, text, integer, integer, integer, integer, text, text, text, text) from public, anon;

grant execute on function public.search_faculty(text) to anon, authenticated, service_role;
grant execute on function public.site_stats() to anon, authenticated, service_role;
grant execute on function public.faculty_departments() to anon, authenticated, service_role;
grant execute on function public.report_remark(uuid) to anon, authenticated;
grant execute on function public.my_rating(uuid) to authenticated;
grant execute on function public.get_directory_phones(uuid[]) to authenticated;
grant usage on schema public to supabase_auth_admin;
grant execute on function public.hook_only_vitbhopal(jsonb) to supabase_auth_admin;
grant execute on function public.submit_rating(uuid, integer, integer, integer, integer, text, text, text, text) to authenticated;
grant execute on function public.add_faculty_with_rating(text, text, text, integer, integer, integer, integer, text, text, text, text) to authenticated;
