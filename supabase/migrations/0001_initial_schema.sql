-- TECHITHON'27 Initial Relational Database Schema
-- Organization: Atharva University, Mumbai
-- Security: Strict RLS, non-exposed private schema for RBAC & answer keys, server-side sequences

create extension if not exists pgcrypto;

-- Non-exposed schema for internal RBAC helpers & sensitive game answer keys
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to postgres, service_role;

-- Sequence for human-readable registration IDs: TECH27-000001
create sequence if not exists public.registration_seq start 1 increment 1;

-- Updated_at trigger helper
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. Site Settings (Admin-configurable placeholders for dates, university info, contacts, custom form fields)
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null,
  description text,
  updated_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

-- 2. Profiles (1:1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  avatar_url text,
  phone text,
  college text,
  department text,
  academic_year text,
  city text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_profiles_email on public.profiles(email);

create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- 3. User Roles (Database-backed RBAC; never trust browser claims)
create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null check (role in ('super_admin', 'event_admin', 'results_manager', 'participant')),
  assigned_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, role)
);

create index if not exists idx_user_roles_user_id on public.user_roles(user_id);

create trigger trg_user_roles_updated_at
  before update on public.user_roles
  for each row execute function public.set_updated_at();

-- Private RBAC helper functions (not exposed via Data API)
create or replace function private.has_role(target_roles text[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when (select auth.uid()) is null then false
    else exists (
      select 1
      from public.user_roles ur
      where ur.user_id = (select auth.uid())
        and ur.role = any(target_roles)
    )
  end;
$$;

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.has_role(array['super_admin', 'event_admin', 'results_manager']);
$$;

-- Trigger to auto-create profile and default 'participant' role on OAuth signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', ''),
    coalesce(new.raw_user_meta_data->>'avatar_url', new.raw_user_meta_data->>'picture', '')
  )
  on conflict (id) do update
  set
    email = excluded.email,
    full_name = case when public.profiles.full_name is null or public.profiles.full_name = '' then excluded.full_name else public.profiles.full_name end,
    avatar_url = case when public.profiles.avatar_url is null or public.profiles.avatar_url = '' then excluded.avatar_url else public.profiles.avatar_url end;

  insert into public.user_roles (user_id, role)
  values (new.id, 'participant')
  on conflict (user_id, role) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 4. Participants (stores central participant record & unique server-generated TECH27-XXXXXX ID)
create table if not exists public.participants (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  registration_code text not null unique default ('TECH27-' || lpad(nextval('public.registration_seq')::text, 6, '0')),
  full_name text not null,
  email text not null,
  mobile text not null,
  college text not null,
  department text not null,
  academic_year text not null,
  city text not null,
  custom_fields jsonb not null default '{}'::jsonb,
  qr_token uuid not null unique default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_participants_reg_code on public.participants(registration_code);
create index if not exists idx_participants_qr_token on public.participants(qr_token);

create trigger trg_participants_updated_at
  before update on public.participants
  for each row execute function public.set_updated_at();

-- 5. Event Categories
create table if not exists public.event_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  description text,
  icon text,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_event_categories_updated_at
  before update on public.event_categories
  for each row execute function public.set_updated_at();

-- 6. Events
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.event_categories(id) on delete set null,
  slug text not null unique,
  title text not null,
  short_description text not null,
  description text not null,
  rules text not null,
  eligibility text not null,
  banner_url text,
  participation_mode text not null default 'both' check (participation_mode in ('individual', 'team', 'both')),
  min_team_size int not null default 1 check (min_team_size >= 1),
  max_team_size int not null default 4 check (max_team_size >= min_team_size),
  event_date date not null,
  start_time time not null,
  end_time time not null,
  venue text not null,
  registration_deadline timestamptz not null,
  capacity int not null default 100 check (capacity > 0),
  registered_count int not null default 0 check (registered_count >= 0),
  is_registration_open boolean not null default true,
  is_featured boolean not null default false,
  is_archived boolean not null default false,
  prize_details jsonb not null default '{}'::jsonb,
  organizing_department text not null,
  contact_person text not null,
  contact_email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_events_category on public.events(category_id);
create index if not exists idx_events_slug on public.events(slug);
create index if not exists idx_events_date on public.events(event_date);

create trigger trg_events_updated_at
  before update on public.events
  for each row execute function public.set_updated_at();

-- 7. Event Schedules
create table if not exists public.event_schedules (
  id uuid primary key default gen_random_uuid(),
  event_id uuid references public.events(id) on delete cascade,
  day_number int not null default 1 check (day_number >= 1),
  title text not null,
  description text,
  start_time timestamptz not null,
  end_time timestamptz not null,
  venue text not null,
  stage text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_event_schedules_event_id on public.event_schedules(event_id);
create index if not exists idx_event_schedules_start_time on public.event_schedules(start_time);

create trigger trg_event_schedules_updated_at
  before update on public.event_schedules
  for each row execute function public.set_updated_at();

-- 8. Teams & 9. Team Members
create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  name text not null,
  leader_participant_id uuid not null references public.participants(id) on delete cascade,
  team_code text not null unique default ('TM-' || upper(substr(md5(gen_random_uuid()::text), 1, 6))),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_teams_event_id on public.teams(event_id);
create index if not exists idx_teams_leader on public.teams(leader_participant_id);

create trigger trg_teams_updated_at
  before update on public.teams
  for each row execute function public.set_updated_at();

create table if not exists public.team_members (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams(id) on delete cascade,
  participant_id uuid references public.participants(id) on delete set null,
  member_name text not null,
  member_email text not null,
  member_mobile text,
  is_leader boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_team_members_team_id on public.team_members(team_id);

create trigger trg_team_members_updated_at
  before update on public.team_members
  for each row execute function public.set_updated_at();

-- 10. Registrations
create table if not exists public.registrations (
  id uuid primary key default gen_random_uuid(),
  participant_id uuid not null references public.participants(id) on delete cascade,
  event_id uuid not null references public.events(id) on delete cascade,
  team_id uuid references public.teams(id) on delete set null,
  participation_type text not null check (participation_type in ('individual', 'team')),
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'waitlisted', 'cancelled', 'rejected')),
  qr_token uuid not null unique default gen_random_uuid(),
  checked_in_at timestamptz,
  checked_in_by uuid references public.profiles(id) on delete set null,
  custom_answers jsonb not null default '{}'::jsonb,
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (participant_id, event_id)
);

create index if not exists idx_registrations_participant on public.registrations(participant_id);
create index if not exists idx_registrations_event on public.registrations(event_id);
create index if not exists idx_registrations_status on public.registrations(status);
create index if not exists idx_registrations_qr_token on public.registrations(qr_token);

create trigger trg_registrations_updated_at
  before update on public.registrations
  for each row execute function public.set_updated_at();

-- 11. Announcements
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  content text not null,
  category text not null default 'notice' check (category in ('notice', 'registration', 'schedule', 'competition', 'winner')),
  is_pinned boolean not null default false,
  is_published boolean not null default true,
  published_at timestamptz default now(),
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_announcements_published on public.announcements(is_published, published_at desc);

create trigger trg_announcements_updated_at
  before update on public.announcements
  for each row execute function public.set_updated_at();

-- 12. Games & 13. Game Questions (+ private answer keys)
create table if not exists public.games (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text not null,
  game_type text not null check (game_type in ('quiz', 'coding', 'memory', 'puzzle', 'daily')),
  time_limit_seconds int not null default 300 check (time_limit_seconds > 0),
  max_points int not null default 100 check (max_points > 0),
  is_active boolean not null default true,
  config jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_games_updated_at
  before update on public.games
  for each row execute function public.set_updated_at();

create table if not exists public.game_questions (
  id uuid primary key default gen_random_uuid(),
  game_id uuid not null references public.games(id) on delete cascade,
  difficulty text not null default 'medium' check (difficulty in ('easy', 'medium', 'hard')),
  prompt text not null,
  question_type text not null check (question_type in ('mcq', 'logic', 'coding', 'daily')),
  options jsonb not null default '[]'::jsonb,
  sample_cases jsonb not null default '[]'::jsonb,
  starter_code text,
  points int not null default 20 check (points > 0),
  active_date date,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_game_questions_game_id on public.game_questions(game_id);
create index if not exists idx_game_questions_active_date on public.game_questions(active_date);

create trigger trg_game_questions_updated_at
  before update on public.game_questions
  for each row execute function public.set_updated_at();

-- Private table storing correct answers & hidden test cases (never exposed to browser!)
create table if not exists private.game_question_keys (
  question_id uuid primary key references public.game_questions(id) on delete cascade,
  correct_answer text not null,
  explanation text,
  hidden_test_cases jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 14. Game Attempts & 15. Game Scores
create table if not exists public.game_attempts (
  id uuid primary key default gen_random_uuid(),
  game_id uuid not null references public.games(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  participant_id uuid references public.participants(id) on delete set null,
  question_ids uuid[] not null default '{}',
  started_at timestamptz not null default now(),
  expires_at timestamptz not null,
  submitted_at timestamptz,
  answers jsonb not null default '{}'::jsonb,
  score int not null default 0,
  max_score int not null default 0,
  duration_seconds int,
  status text not null default 'in_progress' check (status in ('in_progress', 'completed', 'expired')),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_game_attempts_user_game on public.game_attempts(user_id, game_id);

create trigger trg_game_attempts_updated_at
  before update on public.game_attempts
  for each row execute function public.set_updated_at();

create table if not exists public.game_scores (
  id uuid primary key default gen_random_uuid(),
  game_id uuid not null references public.games(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  participant_id uuid references public.participants(id) on delete set null,
  best_score int not null default 0,
  total_points int not null default 0,
  attempts_count int not null default 0,
  last_played_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (game_id, user_id)
);

create index if not exists idx_game_scores_game_best on public.game_scores(game_id, best_score desc);

create trigger trg_game_scores_updated_at
  before update on public.game_scores
  for each row execute function public.set_updated_at();

-- 16. Leaderboard Entries
create table if not exists public.leaderboard_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  participant_id uuid references public.participants(id) on delete set null,
  event_id uuid references public.events(id) on delete cascade,
  game_id uuid references public.games(id) on delete cascade,
  scope text not null check (scope in ('overall', 'event', 'daily_challenge', 'game')),
  display_name text not null,
  registration_code text,
  points int not null default 0,
  achievement text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists idx_leaderboard_unique_scope
  on public.leaderboard_entries(user_id, scope, coalesce(event_id, '00000000-0000-0000-0000-000000000000'::uuid), coalesce(game_id, '00000000-0000-0000-0000-000000000000'::uuid));
create index if not exists idx_leaderboard_scope_points on public.leaderboard_entries(scope, points desc);

create trigger trg_leaderboard_entries_updated_at
  before update on public.leaderboard_entries
  for each row execute function public.set_updated_at();

-- 17. Winners
create table if not exists public.winners (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  position int not null check (position in (1, 2, 3)),
  team_id uuid references public.teams(id) on delete set null,
  participant_id uuid references public.participants(id) on delete set null,
  winner_display_name text not null,
  member_names text[] not null default '{}',
  prize_title text not null,
  announcement_text text,
  photo_url text,
  status text not null default 'provisional' check (status in ('provisional', 'published', 'unpublished')),
  published_at timestamptz,
  published_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_winners_event_status on public.winners(event_id, status);

create trigger trg_winners_updated_at
  before update on public.winners
  for each row execute function public.set_updated_at();

-- 18. Sponsors
create table if not exists public.sponsors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null default 'Partner' check (category in ('Title', 'Platinum', 'Gold', 'Silver', 'Academic', 'Community', 'Partner')),
  logo_url text,
  website_url text,
  description text,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_sponsors_updated_at
  before update on public.sponsors
  for each row execute function public.set_updated_at();

-- 19. Gallery
create table if not exists public.gallery (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  caption text,
  category text not null default 'Exhibition',
  image_url text not null,
  is_approved boolean not null default true,
  sort_order int not null default 0,
  uploaded_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_gallery_updated_at
  before update on public.gallery
  for each row execute function public.set_updated_at();

-- 20. Notifications (Transactional Email & In-App Notification log)
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  recipient_email text not null,
  type text not null,
  subject text not null,
  body text not null,
  status text not null default 'pending' check (status in ('pending', 'sent', 'failed', 'skipped')),
  provider_id text,
  error_message text,
  is_read boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_notifications_user_id on public.notifications(user_id);

create trigger trg_notifications_updated_at
  before update on public.notifications
  for each row execute function public.set_updated_at();

-- 21. Contact Inquiries
create table if not exists public.contact_inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text not null,
  message text not null,
  status text not null default 'new' check (status in ('new', 'read', 'replied')),
  ip_hash text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_contact_inquiries_updated_at
  before update on public.contact_inquiries
  for each row execute function public.set_updated_at();

-- 22. Audit Logs
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id text,
  old_data jsonb,
  new_data jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_audit_logs_entity on public.audit_logs(entity_type, created_at desc);

-- =============================================================================
-- REGISTERED COUNT TRIGGER (Zero-PII capacity counter on events)
-- =============================================================================
create or replace function public.sync_event_registered_count()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_event_id uuid;
begin
  target_event_id := coalesce(new.event_id, old.event_id);
  update public.events
  set registered_count = (
    select count(*)::int
    from public.registrations r
    where r.event_id = target_event_id
      and r.status in ('pending', 'confirmed')
  )
  where id = target_event_id;
  return null;
end;
$$;

drop trigger if exists trg_sync_event_registered_count on public.registrations;
create trigger trg_sync_event_registered_count
  after insert or update or delete on public.registrations
  for each row execute function public.sync_event_registered_count();
