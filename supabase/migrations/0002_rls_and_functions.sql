-- TECHITHON'27 Row Level Security, Storage Buckets, Realtime & Server-Side RPCs

-- =============================================================================
-- ENABLE RLS ON ALL PUBLIC TABLES
-- =============================================================================
alter table public.site_settings enable row level security;
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.participants enable row level security;
alter table public.event_categories enable row level security;
alter table public.events enable row level security;
alter table public.event_schedules enable row level security;
alter table public.teams enable row level security;
alter table public.team_members enable row level security;
alter table public.registrations enable row level security;
alter table public.announcements enable row level security;
alter table public.games enable row level security;
alter table public.game_questions enable row level security;
alter table public.game_attempts enable row level security;
alter table public.game_scores enable row level security;
alter table public.leaderboard_entries enable row level security;
alter table public.winners enable row level security;
alter table public.sponsors enable row level security;
alter table public.gallery enable row level security;
alter table public.notifications enable row level security;
alter table public.contact_inquiries enable row level security;
alter table public.audit_logs enable row level security;

-- =============================================================================
-- RLS POLICIES
-- =============================================================================

-- 1. site_settings: public read, super_admin/event_admin write
create policy "site_settings_public_read" on public.site_settings
  for select to anon, authenticated using (true);
create policy "site_settings_admin_all" on public.site_settings
  for all to authenticated
  using (private.has_role(array['super_admin', 'event_admin']))
  with check (private.has_role(array['super_admin', 'event_admin']));

-- 2. profiles: own profile read/update, admin read all (never public!)
create policy "profiles_select_own_or_admin" on public.profiles
  for select to authenticated
  using ((select auth.uid()) = id or private.is_admin());
create policy "profiles_insert_own" on public.profiles
  for insert to authenticated
  with check ((select auth.uid()) = id);
create policy "profiles_update_own" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- 3. user_roles: own roles read, super_admin manage (never self-escalation!)
create policy "user_roles_select_own_or_admin" on public.user_roles
  for select to authenticated
  using ((select auth.uid()) = user_id or private.has_role(array['super_admin']));
create policy "user_roles_super_admin_write" on public.user_roles
  for all to authenticated
  using (private.has_role(array['super_admin']))
  with check (private.has_role(array['super_admin']));

-- 4. participants: own record read/update, admin read/manage
create policy "participants_select_own_or_admin" on public.participants
  for select to authenticated
  using ((select auth.uid()) = user_id or private.is_admin());
create policy "participants_insert_own" on public.participants
  for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "participants_update_own_or_admin" on public.participants
  for update to authenticated
  using ((select auth.uid()) = user_id or private.has_role(array['super_admin', 'event_admin']))
  with check ((select auth.uid()) = user_id or private.has_role(array['super_admin', 'event_admin']));

-- 5. event_categories: public read, event/super admin write
create policy "event_categories_public_read" on public.event_categories
  for select to anon, authenticated using (true);
create policy "event_categories_admin_write" on public.event_categories
  for all to authenticated
  using (private.has_role(array['super_admin', 'event_admin']))
  with check (private.has_role(array['super_admin', 'event_admin']));

-- 6. events: public read non-archived (admins read all), event/super admin write
create policy "events_public_read" on public.events
  for select to anon, authenticated
  using (is_archived = false or private.is_admin());
create policy "events_admin_write" on public.events
  for all to authenticated
  using (private.has_role(array['super_admin', 'event_admin']))
  with check (private.has_role(array['super_admin', 'event_admin']));

-- 7. event_schedules: public read, event/super admin write
create policy "event_schedules_public_read" on public.event_schedules
  for select to anon, authenticated using (true);
create policy "event_schedules_admin_write" on public.event_schedules
  for all to authenticated
  using (private.has_role(array['super_admin', 'event_admin']))
  with check (private.has_role(array['super_admin', 'event_admin']));

-- 8. teams & 9. team_members: team leader/participant or admin
create policy "teams_select_own_or_admin" on public.teams
  for select to authenticated
  using (
    exists (
      select 1 from public.participants p
      where p.id = teams.leader_participant_id and p.user_id = (select auth.uid())
    )
    or private.is_admin()
  );
create policy "teams_insert_own" on public.teams
  for insert to authenticated
  with check (
    exists (
      select 1 from public.participants p
      where p.id = leader_participant_id and p.user_id = (select auth.uid())
    )
  );
create policy "teams_admin_manage" on public.teams
  for all to authenticated
  using (private.has_role(array['super_admin', 'event_admin']))
  with check (private.has_role(array['super_admin', 'event_admin']));

create policy "team_members_select_own_or_admin" on public.team_members
  for select to authenticated
  using (
    exists (
      select 1 from public.teams t
      join public.participants p on p.id = t.leader_participant_id
      where t.id = team_members.team_id and p.user_id = (select auth.uid())
    )
    or private.is_admin()
  );
create policy "team_members_insert_leader" on public.team_members
  for insert to authenticated
  with check (
    exists (
      select 1 from public.teams t
      join public.participants p on p.id = t.leader_participant_id
      where t.id = team_id and p.user_id = (select auth.uid())
    )
  );
create policy "team_members_admin_manage" on public.team_members
  for all to authenticated
  using (private.has_role(array['super_admin', 'event_admin']))
  with check (private.has_role(array['super_admin', 'event_admin']));

-- 10. registrations: own read/cancel-insert, ONLY admins can change status
create policy "registrations_select_own_or_admin" on public.registrations
  for select to authenticated
  using (
    exists (
      select 1 from public.participants p
      where p.id = registrations.participant_id and p.user_id = (select auth.uid())
    )
    or private.is_admin()
  );
create policy "registrations_admin_manage" on public.registrations
  for all to authenticated
  using (private.has_role(array['super_admin', 'event_admin']))
  with check (private.has_role(array['super_admin', 'event_admin']));

-- 11. announcements: public read published, admin write
create policy "announcements_public_read" on public.announcements
  for select to anon, authenticated
  using (is_published = true or private.is_admin());
create policy "announcements_admin_write" on public.announcements
  for all to authenticated
  using (private.is_admin())
  with check (private.is_admin());

-- 12. games & 13. game_questions: public read active (no answers in this table!)
create policy "games_public_read" on public.games
  for select to anon, authenticated
  using (is_active = true or private.is_admin());
create policy "games_admin_write" on public.games
  for all to authenticated
  using (private.has_role(array['super_admin', 'event_admin']))
  with check (private.has_role(array['super_admin', 'event_admin']));

create policy "game_questions_public_read" on public.game_questions
  for select to anon, authenticated
  using (is_active = true or private.is_admin());
create policy "game_questions_admin_write" on public.game_questions
  for all to authenticated
  using (private.has_role(array['super_admin', 'event_admin']))
  with check (private.has_role(array['super_admin', 'event_admin']));

-- 14. game_attempts & 15. game_scores: own read, server RPC updates scores
create policy "game_attempts_select_own_or_admin" on public.game_attempts
  for select to authenticated
  using ((select auth.uid()) = user_id or private.is_admin());

create policy "game_scores_select_public_or_own" on public.game_scores
  for select to anon, authenticated using (true);

-- 16. leaderboard_entries: public read (non-PII display_name & registration_code only), admin/RPC write
create policy "leaderboard_public_read" on public.leaderboard_entries
  for select to anon, authenticated using (true);
create policy "leaderboard_admin_write" on public.leaderboard_entries
  for all to authenticated
  using (private.has_role(array['super_admin', 'event_admin', 'results_manager']))
  with check (private.has_role(array['super_admin', 'event_admin', 'results_manager']));

-- 17. winners: public read published only; admins read all including provisional
create policy "winners_public_read" on public.winners
  for select to anon, authenticated
  using (status = 'published' or private.is_admin());
create policy "winners_results_admin_write" on public.winners
  for all to authenticated
  using (private.has_role(array['super_admin', 'results_manager']))
  with check (private.has_role(array['super_admin', 'results_manager']));

-- 18. sponsors: public read active, admin write
create policy "sponsors_public_read" on public.sponsors
  for select to anon, authenticated
  using (is_active = true or private.is_admin());
create policy "sponsors_admin_write" on public.sponsors
  for all to authenticated
  using (private.has_role(array['super_admin', 'event_admin']))
  with check (private.has_role(array['super_admin', 'event_admin']));

-- 19. gallery: public read approved, admin write
create policy "gallery_public_read" on public.gallery
  for select to anon, authenticated
  using (is_approved = true or private.is_admin());
create policy "gallery_admin_write" on public.gallery
  for all to authenticated
  using (private.has_role(array['super_admin', 'event_admin']))
  with check (private.has_role(array['super_admin', 'event_admin']));

-- 20. notifications: own read, admin read/write
create policy "notifications_select_own_or_admin" on public.notifications
  for select to authenticated
  using ((select auth.uid()) = user_id or private.is_admin());
create policy "notifications_update_own_read" on public.notifications
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "notifications_admin_manage" on public.notifications
  for all to authenticated
  using (private.is_admin())
  with check (private.is_admin());

-- 21. contact_inquiries: anyone can insert (validated in API route), only admins read/update
create policy "contact_inquiries_public_insert" on public.contact_inquiries
  for insert to anon, authenticated
  with check (char_length(name) >= 2 and char_length(email) >= 5 and char_length(message) >= 5);
create policy "contact_inquiries_admin_manage" on public.contact_inquiries
  for all to authenticated
  using (private.is_admin())
  with check (private.is_admin());

-- 22. audit_logs: admin read only
create policy "audit_logs_admin_read" on public.audit_logs
  for select to authenticated
  using (private.is_admin());

-- =============================================================================
-- STORAGE BUCKETS & POLICIES
-- =============================================================================
insert into storage.buckets (id, name, public)
values
  ('event-banners', 'event-banners', true),
  ('winner-photos', 'winner-photos', true),
  ('gallery-images', 'gallery-images', true),
  ('avatars', 'avatars', true)
on conflict (id) do nothing;

create policy "public_read_festival_media" on storage.objects
  for select to anon, authenticated
  using (bucket_id in ('event-banners', 'winner-photos', 'gallery-images', 'avatars'));

create policy "admin_upload_festival_media" on storage.objects
  for insert to authenticated
  with check (
    bucket_id in ('event-banners', 'winner-photos', 'gallery-images')
    and private.is_admin()
  );

create policy "admin_update_festival_media" on storage.objects
  for update to authenticated
  using (
    bucket_id in ('event-banners', 'winner-photos', 'gallery-images')
    and private.is_admin()
  )
  with check (
    bucket_id in ('event-banners', 'winner-photos', 'gallery-images')
    and private.is_admin()
  );

create policy "admin_delete_festival_media" on storage.objects
  for delete to authenticated
  using (
    bucket_id in ('event-banners', 'winner-photos', 'gallery-images')
    and private.is_admin()
  );

-- =============================================================================
-- REALTIME PUBLICATION
-- =============================================================================
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'leaderboard_entries'
  ) then
    alter publication supabase_realtime add table public.leaderboard_entries;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'announcements'
  ) then
    alter publication supabase_realtime add table public.announcements;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'registrations'
  ) then
    alter publication supabase_realtime add table public.registrations;
  end if;
end $$;

-- =============================================================================
-- CONCURRENCY-SAFE SERVER-SIDE RPC FUNCTIONS
-- =============================================================================

-- A. Atomic Participant + Event Registration RPC
create or replace function public.register_for_event(
  p_event_id uuid,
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
  p_custom_answers jsonb default '{}'::jsonb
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
  v_event record;
  v_active_count int;
  v_team_id uuid;
  v_team_code text;
  v_reg_id uuid;
  v_qr_token uuid;
  v_member jsonb;
  v_total_members int;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  if p_participation_type not in ('individual', 'team') then
    raise exception 'Invalid participation type';
  end if;

  -- Lock event row to serialize capacity checks
  select * into v_event
  from public.events
  where id = p_event_id
  for update;

  if not found or v_event.is_archived then
    raise exception 'Event not found or unavailable';
  end if;

  if not v_event.is_registration_open or now() > v_event.registration_deadline then
    raise exception 'Registration for this event is closed';
  end if;

  if v_event.participation_mode = 'individual' and p_participation_type <> 'individual' then
    raise exception 'This event only allows individual participation';
  end if;
  if v_event.participation_mode = 'team' and p_participation_type <> 'team' then
    raise exception 'This event only allows team participation';
  end if;

  select count(*)::int into v_active_count
  from public.registrations
  where event_id = p_event_id
    and status in ('pending', 'confirmed');

  if v_active_count >= v_event.capacity then
    raise exception 'Event capacity has been reached';
  end if;

  -- Create or update participant record (registration_code generated once by sequence)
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

  -- Update profile fields too
  update public.profiles
  set
    full_name = p_full_name,
    phone = p_mobile,
    college = p_college,
    department = p_department,
    academic_year = p_academic_year,
    city = p_city
  where id = v_uid;

  -- Prevent duplicate active registration
  if exists (
    select 1 from public.registrations
    where participant_id = v_participant_id
      and event_id = p_event_id
      and status in ('pending', 'confirmed', 'waitlisted')
  ) then
    raise exception 'You are already registered for this event';
  end if;

  -- Team handling
  if p_participation_type = 'team' then
    if p_team_name is null or char_length(trim(p_team_name)) < 2 then
      raise exception 'Team name is required for team registrations';
    end if;

    v_total_members := 1 + coalesce(jsonb_array_length(p_team_members), 0);
    if v_total_members < v_event.min_team_size or v_total_members > v_event.max_team_size then
      raise exception 'Team size must be between % and % members (including leader)', v_event.min_team_size, v_event.max_team_size;
    end if;

    insert into public.teams (event_id, name, leader_participant_id)
    values (p_event_id, trim(p_team_name), v_participant_id)
    returning id, team_code into v_team_id, v_team_code;

    insert into public.team_members (team_id, participant_id, member_name, member_email, member_mobile, is_leader)
    values (v_team_id, v_participant_id, p_full_name, p_email, p_mobile, true);

    for v_member in select * from jsonb_array_elements(coalesce(p_team_members, '[]'::jsonb))
    loop
      insert into public.team_members (team_id, member_name, member_email, member_mobile, is_leader)
      values (
        v_team_id,
        coalesce(v_member->>'name', ''),
        coalesce(v_member->>'email', ''),
        v_member->>'mobile',
        false
      );
    end loop;
  end if;

  insert into public.registrations (
    participant_id, event_id, team_id, participation_type, status, custom_answers
  )
  values (
    v_participant_id, p_event_id, v_team_id, p_participation_type, 'pending', coalesce(p_custom_answers, '{}'::jsonb)
  )
  returning id, qr_token into v_reg_id, v_qr_token;

  return jsonb_build_object(
    'registration_id', v_reg_id,
    'participant_id', v_participant_id,
    'registration_code', v_reg_code,
    'qr_token', v_qr_token,
    'status', 'pending',
    'team_code', v_team_code
  );
end;
$$;

-- B. Start Game Attempt RPC (enforces server timer & daily limits)
create or replace function public.start_game_attempt(p_game_slug text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_game record;
  v_participant_id uuid;
  v_question_ids uuid[];
  v_attempt_id uuid;
  v_expires_at timestamptz;
  v_questions jsonb;
begin
  if v_uid is null then
    raise exception 'Sign in with Google to play ranked games';
  end if;

  select * into v_game
  from public.games
  where slug = p_game_slug and is_active = true;

  if not found then
    raise exception 'Game not found or inactive';
  end if;

  select id into v_participant_id from public.participants where user_id = v_uid;

  -- Expire stale attempts
  update public.game_attempts
  set status = 'expired'
  where user_id = v_uid and game_id = v_game.id and status = 'in_progress' and now() > expires_at;

  -- Prevent duplicate daily challenge submissions per day
  if v_game.game_type = 'daily' and exists (
    select 1 from public.game_attempts
    where user_id = v_uid
      and game_id = v_game.id
      and status = 'completed'
      and (submitted_at at time zone 'Asia/Kolkata')::date = (now() at time zone 'Asia/Kolkata')::date
  ) then
    raise exception 'You have already completed today''s Daily Tech Challenge';
  end if;

  -- Select questions for quiz / logic / coding / daily
  if v_game.game_type = 'daily' then
    select array_agg(id) into v_question_ids
    from (
      select id from public.game_questions
      where game_id = v_game.id and is_active = true
      order by coalesce(active_date, current_date) desc, created_at desc
      limit 1
    ) q;
  elsif v_game.game_type in ('quiz', 'puzzle', 'coding') then
    select array_agg(id) into v_question_ids
    from (
      select id from public.game_questions
      where game_id = v_game.id and is_active = true
      order by random()
      limit case when v_game.game_type = 'quiz' then 5 else 3 end
    ) q;
  else
    v_question_ids := '{}';
  end if;

  v_expires_at := now() + make_interval(secs => v_game.time_limit_seconds);

  insert into public.game_attempts (
    game_id, user_id, participant_id, question_ids, expires_at, max_score
  )
  values (
    v_game.id, v_uid, v_participant_id, coalesce(v_question_ids, '{}'), v_expires_at, v_game.max_points
  )
  returning id into v_attempt_id;

  select coalesce(jsonb_agg(
    jsonb_build_object(
      'id', gq.id,
      'difficulty', gq.difficulty,
      'prompt', gq.prompt,
      'question_type', gq.question_type,
      'options', gq.options,
      'sample_cases', gq.sample_cases,
      'starter_code', gq.starter_code,
      'points', gq.points
    )
  ), '[]'::jsonb)
  into v_questions
  from public.game_questions gq
  where gq.id = any(coalesce(v_question_ids, '{}'));

  return jsonb_build_object(
    'attempt_id', v_attempt_id,
    'game_slug', v_game.slug,
    'game_type', v_game.game_type,
    'time_limit_seconds', v_game.time_limit_seconds,
    'max_points', v_game.max_points,
    'expires_at', v_expires_at,
    'questions', v_questions
  );
end;
$$;

-- C. Submit Game Attempt RPC (server-side answer grading & leaderboard update)
create or replace function public.submit_game_attempt(
  p_attempt_id uuid,
  p_answers jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_attempt record;
  v_game record;
  v_profile record;
  v_participant record;
  v_score int := 0;
  v_max_score int := 0;
  v_qid uuid;
  v_q record;
  v_key record;
  v_user_ans text;
  v_duration int;
  v_moves int;
  v_pairs int;
  v_overall_points int;
  v_display_name text;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  select * into v_attempt
  from public.game_attempts
  where id = p_attempt_id and user_id = v_uid
  for update;

  if not found then
    raise exception 'Game attempt not found';
  end if;

  if v_attempt.status <> 'in_progress' then
    raise exception 'This attempt has already been submitted or expired';
  end if;

  select * into v_game from public.games where id = v_attempt.game_id;

  -- Enforce server-side timer with 5s network grace
  if now() > v_attempt.expires_at + interval '5 seconds' then
    update public.game_attempts
    set status = 'expired', submitted_at = now()
    where id = p_attempt_id;
    raise exception 'Time limit exceeded for this attempt';
  end if;

  v_duration := greatest(1, extract(epoch from (now() - v_attempt.started_at))::int);

  if v_game.game_type in ('quiz', 'puzzle', 'daily', 'coding') then
    foreach v_qid in array v_attempt.question_ids
    loop
      select * into v_q from public.game_questions where id = v_qid;
      select * into v_key from private.game_question_keys where question_id = v_qid;
      v_max_score := v_max_score + coalesce(v_q.points, 0);
      v_user_ans := lower(trim(coalesce(p_answers->>v_qid::text, '')));
      if v_key.correct_answer is not null and v_user_ans <> '' then
        if v_game.game_type = 'coding' then
          -- For coding challenges without external judge, verify canonical expected output / token match or judge verdict stored via API
          if v_user_ans = lower(trim(v_key.correct_answer)) then
            v_score := v_score + v_q.points;
          end if;
        else
          if v_user_ans = lower(trim(v_key.correct_answer)) then
            v_score := v_score + v_q.points;
          end if;
        end if;
      end if;
    end loop;
  elsif v_game.game_type = 'memory' then
    v_pairs := coalesce((p_answers->>'pairs_matched')::int, 0);
    v_moves := coalesce((p_answers->>'moves')::int, 999);
    v_max_score := v_game.max_points;
    -- Server-side plausibility checks: minimum moves >= pairs, duration >= 4s
    if v_pairs >= 6 and v_pairs <= 12 and v_moves >= v_pairs and v_duration >= 4 then
      v_score := greatest(20, least(v_game.max_points, (v_pairs * 12) - greatest(0, (v_moves - v_pairs) * 2) - (v_duration / 10)));
    else
      v_score := 0;
    end if;
  end if;

  if v_max_score = 0 then
    v_max_score := v_game.max_points;
  end if;

  update public.game_attempts
  set
    status = 'completed',
    submitted_at = now(),
    answers = p_answers,
    score = v_score,
    max_score = v_max_score,
    duration_seconds = v_duration
  where id = p_attempt_id;

  select * into v_participant from public.participants where user_id = v_uid;
  select * into v_profile from public.profiles where id = v_uid;
  v_display_name := coalesce(nullif(v_participant.full_name, ''), nullif(v_profile.full_name, ''), split_part(v_profile.email, '@', 1), 'Participant');

  insert into public.game_scores (game_id, user_id, participant_id, best_score, total_points, attempts_count, last_played_at)
  values (v_game.id, v_uid, v_participant.id, v_score, v_score, 1, now())
  on conflict (game_id, user_id) do update
  set
    participant_id = coalesce(excluded.participant_id, public.game_scores.participant_id),
    best_score = greatest(public.game_scores.best_score, excluded.best_score),
    total_points = public.game_scores.total_points + excluded.best_score,
    attempts_count = public.game_scores.attempts_count + 1,
    last_played_at = now();

  -- Update game-specific / daily leaderboard
  insert into public.leaderboard_entries (user_id, participant_id, game_id, scope, display_name, registration_code, points, achievement)
  values (
    v_uid,
    v_participant.id,
    v_game.id,
    case when v_game.game_type = 'daily' then 'daily_challenge' else 'game' end,
    v_display_name,
    v_participant.registration_code,
    v_score,
    v_game.title
  )
  on conflict (user_id, scope, coalesce(event_id, '00000000-0000-0000-0000-000000000000'::uuid), coalesce(game_id, '00000000-0000-0000-0000-000000000000'::uuid))
  do update set
    points = greatest(public.leaderboard_entries.points, excluded.points),
    display_name = excluded.display_name,
    registration_code = coalesce(excluded.registration_code, public.leaderboard_entries.registration_code);

  -- Recompute overall points across all games (sum of best scores per game)
  select coalesce(sum(best_score), 0)::int into v_overall_points
  from public.game_scores
  where user_id = v_uid;

  insert into public.leaderboard_entries (user_id, participant_id, scope, display_name, registration_code, points, achievement)
  values (v_uid, v_participant.id, 'overall', v_display_name, v_participant.registration_code, v_overall_points, 'Festival Competitor')
  on conflict (user_id, scope, coalesce(event_id, '00000000-0000-0000-0000-000000000000'::uuid), coalesce(game_id, '00000000-0000-0000-0000-000000000000'::uuid))
  do update set
    points = excluded.points,
    display_name = excluded.display_name,
    registration_code = coalesce(excluded.registration_code, public.leaderboard_entries.registration_code);

  return jsonb_build_object(
    'attempt_id', p_attempt_id,
    'score', v_score,
    'max_score', v_max_score,
    'duration_seconds', v_duration,
    'overall_points', v_overall_points
  );
end;
$$;

-- D. Admin Update Registration Status RPC (with audit log)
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
  v_uid uuid := (select auth.uid());
  v_old record;
begin
  if not private.has_role(array['super_admin', 'event_admin']) then
    raise exception 'Unauthorized: event admin or super admin role required';
  end if;

  if p_status not in ('pending', 'confirmed', 'waitlisted', 'cancelled', 'rejected') then
    raise exception 'Invalid status';
  end if;

  select r.*, p.email, p.full_name, p.registration_code, e.title as event_title
  into v_old
  from public.registrations r
  join public.participants p on p.id = r.participant_id
  join public.events e on e.id = r.event_id
  where r.id = p_registration_id;

  if not found then
    raise exception 'Registration not found';
  end if;

  update public.registrations
  set
    status = p_status,
    notes = coalesce(p_notes, notes),
    reviewed_by = v_uid,
    reviewed_at = now()
  where id = p_registration_id;

  insert into public.audit_logs (actor_id, action, entity_type, entity_id, old_data, new_data)
  values (
    v_uid,
    'registration_status_updated',
    'registrations',
    p_registration_id::text,
    jsonb_build_object('status', v_old.status),
    jsonb_build_object('status', p_status, 'notes', p_notes)
  );

  return jsonb_build_object(
    'registration_id', p_registration_id,
    'status', p_status,
    'email', v_old.email,
    'full_name', v_old.full_name,
    'registration_code', v_old.registration_code,
    'event_title', v_old.event_title
  );
end;
$$;

-- E. Staff QR Check-in RPC (prevents duplicate check-in, requires confirmed status)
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
    p.full_name, p.registration_code, p.college, p.department,
    e.title as event_title, e.venue
  into v_reg
  from public.registrations r
  join public.participants p on p.id = r.participant_id
  join public.events e on e.id = r.event_id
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

  insert into public.audit_logs (actor_id, action, entity_type, entity_id, new_data)
  values (v_uid, 'qr_check_in', 'registrations', v_reg.id::text, jsonb_build_object('registration_code', v_reg.registration_code));

  return jsonb_build_object(
    'registration_id', v_reg.id,
    'registration_code', v_reg.registration_code,
    'full_name', v_reg.full_name,
    'college', v_reg.college,
    'department', v_reg.department,
    'event_title', v_reg.event_title,
    'venue', v_reg.venue,
    'participation_type', v_reg.participation_type,
    'checked_in_at', now()
  );
end;
$$;

-- F. Admin Winner Management RPC (with audit log)
create or replace function public.admin_set_winner_status(
  p_winner_id uuid,
  p_status text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_old record;
begin
  if not private.has_role(array['super_admin', 'results_manager']) then
    raise exception 'Unauthorized: results manager or super admin role required';
  end if;

  if p_status not in ('provisional', 'published', 'unpublished') then
    raise exception 'Invalid winner status';
  end if;

  select * into v_old from public.winners where id = p_winner_id;
  if not found then
    raise exception 'Winner record not found';
  end if;

  update public.winners
  set
    status = p_status,
    published_at = case when p_status = 'published' then coalesce(published_at, now()) else published_at end,
    published_by = case when p_status = 'published' then v_uid else published_by end
  where id = p_winner_id;

  insert into public.audit_logs (actor_id, action, entity_type, entity_id, old_data, new_data)
  values (
    v_uid,
    'winner_status_updated',
    'winners',
    p_winner_id::text,
    jsonb_build_object('status', v_old.status),
    jsonb_build_object('status', p_status)
  );

  return jsonb_build_object('id', p_winner_id, 'status', p_status);
end;
$$;

-- G. Admin Upsert Game Question RPC (stores answer keys safely in private schema)
create or replace function public.admin_upsert_game_question(
  p_game_id uuid,
  p_prompt text,
  p_question_type text,
  p_difficulty text,
  p_options jsonb,
  p_correct_answer text,
  p_points int default 20,
  p_explanation text default null,
  p_starter_code text default null,
  p_sample_cases jsonb default '[]'::jsonb,
  p_active_date date default null,
  p_question_id uuid default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_qid uuid;
begin
  if not private.has_role(array['super_admin', 'event_admin']) then
    raise exception 'Unauthorized';
  end if;

  if p_question_id is null then
    insert into public.game_questions (
      game_id, prompt, question_type, difficulty, options, points, starter_code, sample_cases, active_date
    )
    values (
      p_game_id, p_prompt, p_question_type, p_difficulty, p_options, p_points, p_starter_code, p_sample_cases, p_active_date
    )
    returning id into v_qid;
  else
    update public.game_questions
    set
      prompt = p_prompt,
      question_type = p_question_type,
      difficulty = p_difficulty,
      options = p_options,
      points = p_points,
      starter_code = p_starter_code,
      sample_cases = p_sample_cases,
      active_date = p_active_date
    where id = p_question_id
    returning id into v_qid;
  end if;

  insert into private.game_question_keys (question_id, correct_answer, explanation)
  values (v_qid, p_correct_answer, p_explanation)
  on conflict (question_id) do update
  set correct_answer = excluded.correct_answer,
      explanation = excluded.explanation,
      updated_at = now();

  insert into public.audit_logs (actor_id, action, entity_type, entity_id)
  values (v_uid, 'upsert_game_question', 'game_questions', v_qid::text);

  return v_qid;
end;
$$;
