-- Streamline database strictly to user-related tables, queries, and RPCs.
-- Drops all non-user catalog/seed tables so Supabase stays clean and intuitive.

drop trigger if exists trg_sync_event_registered_count on public.registrations;

drop function if exists public.sync_event_registered_count() cascade;
drop function if exists public.start_game_attempt(text) cascade;
drop function if exists public.submit_game_attempt(uuid, jsonb) cascade;
drop function if exists public.admin_upsert_game_question(uuid, text, text, text, jsonb, text, integer, text, text, jsonb, date, uuid) cascade;
drop function if exists public.admin_set_winner_status(uuid, text) cascade;
drop function if exists public.register_for_event(uuid, text, text, text, text, text, text, text, text, text, jsonb, jsonb) cascade;
drop function if exists public.staff_checkin_qr(uuid) cascade;
drop function if exists public.admin_update_registration_status(uuid, text, text) cascade;

drop table if exists public.attendance cascade;
drop table if exists public.registration_members cascade;
drop table if exists public.team_members cascade;
drop table if exists public.teams cascade;
drop table if exists public.registrations cascade;
drop table if exists public.winners cascade;
drop table if exists public.leaderboard_entries cascade;
drop table if exists public.game_scores cascade;
drop table if exists public.game_attempts cascade;
drop table if exists private.game_question_keys cascade;
drop table if exists public.game_questions cascade;
drop table if exists public.games cascade;
drop table if exists public.event_schedules cascade;
drop table if exists public.events cascade;
drop table if exists public.event_categories cascade;
drop table if exists public.announcements cascade;
drop table if exists public.sponsors cascade;
drop table if exists public.gallery cascade;
drop table if exists public.notifications cascade;
drop table if exists public.audit_logs cascade;
drop table if exists public.site_settings cascade;

-- Sequences for human-readable user & registration IDs
create sequence if not exists public.participant_code_seq start 1;
create sequence if not exists public.event_registration_seq start 1;
create sequence if not exists public.team_code_seq start 1;

-- Clean Registrations table storing only user registration, team info, QR pass, and check-in state
create table public.registrations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  participant_id uuid not null references public.participants(id) on delete cascade,
  event_slug text not null,
  event_title text not null,
  event_registration_code text not null unique
    default ('REG27-' || lpad(nextval('public.event_registration_seq')::text, 6, '0')),
  participation_type text not null check (participation_type in ('individual', 'team')),
  team_name text,
  team_code text,
  team_members jsonb not null default '[]'::jsonb,
  custom_answers jsonb not null default '{}'::jsonb,
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'waitlisted', 'cancelled', 'rejected')),
  qr_token uuid not null unique default gen_random_uuid(),
  checked_in_at timestamptz,
  checked_in_by uuid references auth.users(id) on delete set null,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (participant_id, event_slug)
);

create index idx_registrations_user_id on public.registrations(user_id);
create index idx_registrations_participant_id on public.registrations(participant_id);
create index idx_registrations_event_slug on public.registrations(event_slug);
create index idx_registrations_status on public.registrations(status);

create trigger trg_registrations_updated_at
  before update on public.registrations
  for each row execute function public.set_updated_at();

alter table public.registrations enable row level security;

create policy "Users view own registrations"
  on public.registrations for select
  to authenticated
  using (
    user_id = (select auth.uid())
    or private.has_role(array['super_admin', 'event_admin', 'results_manager'])
  );

create policy "Users cancel own pending registration"
  on public.registrations for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "Admins manage all registrations"
  on public.registrations for all
  to authenticated
  using (private.has_role(array['super_admin', 'event_admin']))
  with check (private.has_role(array['super_admin', 'event_admin']));

-- Clean User Game Scores table (no quiz/question table bloat in DB)
create table public.user_game_scores (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null,
  registration_code text,
  game_slug text not null,
  game_title text not null,
  game_type text not null,
  best_score int not null default 0,
  total_points int not null default 0,
  attempts_count int not null default 0,
  last_played_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, game_slug)
);

create index idx_user_game_scores_points on public.user_game_scores(total_points desc);
create index idx_user_game_scores_game on public.user_game_scores(game_slug, best_score desc);

create trigger trg_user_game_scores_updated_at
  before update on public.user_game_scores
  for each row execute function public.set_updated_at();

alter table public.user_game_scores enable row level security;

create policy "Public read leaderboard scores"
  on public.user_game_scores for select
  to anon, authenticated
  using (true);

create policy "Admins manage scores"
  on public.user_game_scores for all
  to authenticated
  using (private.has_role(array['super_admin', 'results_manager']))
  with check (private.has_role(array['super_admin', 'results_manager']));

-- Atomic User Registration RPC
create or replace function public.register_for_event(
  p_event_slug text,
  p_event_title text,
  p_full_name text,
  p_email text,
  p_mobile text,
  p_college text,
  p_department text,
  p_academic_year text,
  p_city text,
  p_participation_type text,
  p_team_name text default null,
  p_team_members jsonb default '[]'::jsonb,
  p_custom_answers jsonb default '{}'::jsonb,
  p_capacity int default 150
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_participant_id uuid;
  v_reg_code text;
  v_event_reg_code text;
  v_team_code text;
  v_reg_id uuid;
  v_qr_token uuid;
  v_active_count int;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  if p_participation_type not in ('individual', 'team') then
    raise exception 'Invalid participation type';
  end if;

  perform pg_advisory_xact_lock(hashtext(p_event_slug));

  select count(*)::int into v_active_count
  from public.registrations
  where event_slug = p_event_slug
    and status in ('pending', 'confirmed');

  if v_active_count >= p_capacity then
    raise exception 'Event capacity has been reached';
  end if;

  insert into public.participants (
    user_id, full_name, email, mobile, college, department, academic_year, city, custom_fields
  )
  values (
    v_uid, p_full_name, p_email, p_mobile, p_college, p_department, p_academic_year, p_city, coalesce(p_custom_answers, '{}'::jsonb)
  )
  on conflict (user_id) do update
  set
    full_name = excluded.full_name,
    email = excluded.email,
    mobile = excluded.mobile,
    college = excluded.college,
    department = excluded.department,
    academic_year = excluded.academic_year,
    city = excluded.city,
    custom_fields = public.participants.custom_fields || excluded.custom_fields
  returning id, registration_code into v_participant_id, v_reg_code;

  update public.profiles
  set
    full_name = p_full_name,
    phone = p_mobile,
    college = p_college,
    department = p_department,
    academic_year = p_academic_year,
    city = p_city
  where id = v_uid;

  if exists (
    select 1 from public.registrations
    where participant_id = v_participant_id
      and event_slug = p_event_slug
      and status in ('pending', 'confirmed', 'waitlisted')
  ) then
    raise exception 'You are already registered for this event';
  end if;

  if p_participation_type = 'team' then
    if p_team_name is null or char_length(trim(p_team_name)) < 2 then
      raise exception 'Team name is required for team registrations';
    end if;
    v_team_code := 'TEAM27-' || lpad(nextval('public.team_code_seq')::text, 5, '0');
  end if;

  insert into public.registrations (
    user_id, participant_id, event_slug, event_title, participation_type,
    team_name, team_code, team_members, custom_answers, status
  )
  values (
    v_uid, v_participant_id, p_event_slug, p_event_title, p_participation_type,
    case when p_participation_type = 'team' then trim(p_team_name) else null end,
    v_team_code,
    coalesce(p_team_members, '[]'::jsonb),
    coalesce(p_custom_answers, '{}'::jsonb),
    'pending'
  )
  returning id, qr_token, event_registration_code into v_reg_id, v_qr_token, v_event_reg_code;

  return jsonb_build_object(
    'registration_id', v_reg_id,
    'participant_id', v_participant_id,
    'registration_code', v_reg_code,
    'event_registration_code', v_event_reg_code,
    'qr_token', v_qr_token,
    'status', 'pending',
    'team_code', v_team_code
  );
end;
$$;

-- Admin Status Update RPC
create or replace function public.admin_update_registration_status(
  p_registration_id uuid,
  p_status text,
  p_notes text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.registrations%rowtype;
begin
  if not private.has_role(array['super_admin', 'event_admin']) then
    raise exception 'Unauthorized: admin privileges required';
  end if;

  if p_status not in ('pending', 'confirmed', 'waitlisted', 'cancelled', 'rejected') then
    raise exception 'Invalid registration status';
  end if;

  update public.registrations
  set status = p_status, notes = coalesce(p_notes, notes)
  where id = p_registration_id
  returning * into v_row;

  if not found then
    raise exception 'Registration not found';
  end if;

  return jsonb_build_object(
    'id', v_row.id,
    'status', v_row.status,
    'event_registration_code', v_row.event_registration_code
  );
end;
$$;

-- Staff QR Attendance Check-in RPC
create or replace function public.staff_checkin_qr(p_qr_token uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_reg record;
begin
  if not private.has_role(array['super_admin', 'event_admin']) then
    raise exception 'Unauthorized: staff/admin privileges required';
  end if;

  select
    r.id, r.status, r.checked_in_at, r.participation_type,
    r.event_registration_code, r.event_title,
    p.full_name, p.registration_code, p.college, p.department
  into v_reg
  from public.registrations r
  join public.participants p on p.id = r.participant_id
  where r.qr_token = p_qr_token
  for update of r;

  if not found then
    raise exception 'Invalid QR token: registration not found';
  end if;

  if v_reg.status <> 'confirmed' then
    raise exception 'Registration status is %, must be confirmed before check-in', v_reg.status;
  end if;

  if v_reg.checked_in_at is not null then
    raise exception 'Participant % (%) already checked in at %', v_reg.full_name, v_reg.registration_code, v_reg.checked_in_at;
  end if;

  update public.registrations
  set checked_in_at = now(), checked_in_by = v_uid
  where id = v_reg.id;

  return jsonb_build_object(
    'registration_id', v_reg.id,
    'registration_code', v_reg.registration_code,
    'event_registration_code', v_reg.event_registration_code,
    'full_name', v_reg.full_name,
    'college', v_reg.college,
    'department', v_reg.department,
    'event_title', v_reg.event_title,
    'participation_type', v_reg.participation_type,
    'checked_in_at', now()
  );
end;
$$;

-- Authenticated Game Score Saver (called by Next.js server after server-side grading)
create or replace function public.record_user_game_score(
  p_game_slug text,
  p_game_title text,
  p_game_type text,
  p_score int
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_display text;
  v_code text;
  v_row public.user_game_scores%rowtype;
  v_overall int;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  select coalesce(p.full_name, split_part(p.email, '@', 1), 'Participant')
  into v_display
  from public.profiles p
  where p.id = v_uid;

  select pt.registration_code into v_code
  from public.participants pt
  where pt.user_id = v_uid;

  insert into public.user_game_scores (
    user_id, display_name, registration_code, game_slug, game_title, game_type,
    best_score, total_points, attempts_count, last_played_at
  )
  values (
    v_uid, coalesce(v_display, 'Participant'), v_code, p_game_slug, p_game_title, p_game_type,
    greatest(0, p_score), greatest(0, p_score), 1, now()
  )
  on conflict (user_id, game_slug) do update
  set
    display_name = excluded.display_name,
    registration_code = coalesce(excluded.registration_code, public.user_game_scores.registration_code),
    best_score = greatest(public.user_game_scores.best_score, excluded.best_score),
    total_points = public.user_game_scores.total_points + greatest(0, p_score),
    attempts_count = public.user_game_scores.attempts_count + 1,
    last_played_at = now()
  returning * into v_row;

  select coalesce(sum(best_score), 0)::int into v_overall
  from public.user_game_scores
  where user_id = v_uid;

  return jsonb_build_object(
    'best_score', v_row.best_score,
    'total_points', v_row.total_points,
    'attempts_count', v_row.attempts_count,
    'overall_points', v_overall
  );
end;
$$;

revoke execute on function public.register_for_event(text, text, text, text, text, text, text, text, text, text, text, jsonb, jsonb, int) from public, anon;
grant execute on function public.register_for_event(text, text, text, text, text, text, text, text, text, text, text, jsonb, jsonb, int) to authenticated;

revoke execute on function public.admin_update_registration_status(uuid, text, text) from public, anon;
grant execute on function public.admin_update_registration_status(uuid, text, text) to authenticated;

revoke execute on function public.staff_checkin_qr(uuid) from public, anon;
grant execute on function public.staff_checkin_qr(uuid) to authenticated;

revoke execute on function public.record_user_game_score(text, text, text, int) from public, anon;
grant execute on function public.record_user_game_score(text, text, text, int) to authenticated;

alter publication supabase_realtime add table public.registrations;
alter publication supabase_realtime add table public.user_game_scores;
