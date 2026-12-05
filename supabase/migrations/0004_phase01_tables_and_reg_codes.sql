-- Phase 01 Database Alignment:
-- 1) Unique event_registration_code (REG27-XXXXXX) on public.registrations
-- 2) public.registration_members table with strict RLS
-- 3) public.attendance table with strict RLS
-- 4) Updated register_for_event & staff_checkin_qr RPCs (SECURITY DEFINER, authenticated-only)

create sequence if not exists public.event_registration_seq start 1;

alter table public.registrations
  add column if not exists event_registration_code text unique
    default ('REG27-' || lpad(nextval('public.event_registration_seq')::text, 6, '0'));

update public.registrations
set event_registration_code = 'REG27-' || lpad(nextval('public.event_registration_seq')::text, 6, '0')
where event_registration_code is null;

alter table public.registrations
  alter column event_registration_code set not null;

-- Registration Members (tracks verified solo & team roster snapshots per registration)
create table if not exists public.registration_members (
  id uuid primary key default gen_random_uuid(),
  registration_id uuid not null references public.registrations(id) on delete cascade,
  participant_id uuid references public.participants(id) on delete set null,
  member_name text not null,
  member_email text,
  member_mobile text,
  role text not null default 'member' check (role in ('leader', 'member', 'solo')),
  created_at timestamptz not null default now()
);

create index if not exists idx_registration_members_reg on public.registration_members(registration_id);
create index if not exists idx_registration_members_participant on public.registration_members(participant_id);

alter table public.registration_members enable row level security;

create policy "Users view own registration members"
  on public.registration_members for select
  to authenticated
  using (
    exists (
      select 1
      from public.registrations r
      join public.participants p on p.id = r.participant_id
      where r.id = registration_members.registration_id
        and p.user_id = (select auth.uid())
    )
    or private.has_role(array['super_admin', 'event_admin', 'results_manager', 'moderator'])
  );

create policy "Admins manage registration members"
  on public.registration_members for all
  to authenticated
  using (private.has_role(array['super_admin', 'event_admin']))
  with check (private.has_role(array['super_admin', 'event_admin']));

-- Attendance Table (dedicated normalized check-in ledger preventing duplicate scans)
create table if not exists public.attendance (
  id uuid primary key default gen_random_uuid(),
  registration_id uuid not null unique references public.registrations(id) on delete cascade,
  participant_id uuid not null references public.participants(id) on delete cascade,
  event_id uuid not null references public.events(id) on delete cascade,
  checked_in_by uuid references auth.users(id) on delete set null,
  checked_in_at timestamptz not null default now(),
  method text not null default 'qr' check (method in ('qr', 'manual')),
  notes text
);

create index if not exists idx_attendance_event on public.attendance(event_id);
create index if not exists idx_attendance_participant on public.attendance(participant_id);

alter table public.attendance enable row level security;

create policy "Participants view own attendance"
  on public.attendance for select
  to authenticated
  using (
    exists (
      select 1
      from public.participants p
      where p.id = attendance.participant_id
        and p.user_id = (select auth.uid())
    )
    or private.has_role(array['super_admin', 'event_admin'])
  );

create policy "Event admins manage attendance"
  on public.attendance for all
  to authenticated
  using (private.has_role(array['super_admin', 'event_admin']))
  with check (private.has_role(array['super_admin', 'event_admin']));

-- Update register_for_event RPC to populate registration_members & return event_registration_code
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
  v_event_reg_code text;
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

  -- Sync profile fields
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

  -- Team creation if applicable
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
  returning id, qr_token, event_registration_code into v_reg_id, v_qr_token, v_event_reg_code;

  -- Populate registration_members snapshot
  if p_participation_type = 'team' then
    insert into public.registration_members (registration_id, participant_id, member_name, member_email, member_mobile, role)
    values (v_reg_id, v_participant_id, p_full_name, p_email, p_mobile, 'leader');

    for v_member in select * from jsonb_array_elements(coalesce(p_team_members, '[]'::jsonb))
    loop
      insert into public.registration_members (registration_id, member_name, member_email, member_mobile, role)
      values (
        v_reg_id,
        coalesce(v_member->>'name', ''),
        coalesce(v_member->>'email', ''),
        v_member->>'mobile',
        'member'
      );
    end loop;
  else
    insert into public.registration_members (registration_id, participant_id, member_name, member_email, member_mobile, role)
    values (v_reg_id, v_participant_id, p_full_name, p_email, p_mobile, 'solo');
  end if;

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

-- Update staff_checkin_qr RPC to record normalized attendance row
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
    r.id, r.participant_id, r.event_id, r.status, r.checked_in_at, r.participation_type, r.event_registration_code,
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

  insert into public.attendance (registration_id, participant_id, event_id, checked_in_by, method)
  values (v_reg.id, v_reg.participant_id, v_reg.event_id, v_uid, 'qr')
  on conflict (registration_id) do nothing;

  insert into public.audit_logs (actor_id, action, entity_type, entity_id, new_data)
  values (
    v_uid,
    'qr_check_in',
    'registrations',
    v_reg.id::text,
    jsonb_build_object(
      'registration_code', v_reg.registration_code,
      'event_registration_code', v_reg.event_registration_code
    )
  );

  return jsonb_build_object(
    'registration_id', v_reg.id,
    'registration_code', v_reg.registration_code,
    'event_registration_code', v_reg.event_registration_code,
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

revoke execute on function public.register_for_event(uuid, text, text, text, text, text, text, text, text, text, jsonb, jsonb) from public, anon;
grant execute on function public.register_for_event(uuid, text, text, text, text, text, text, text, text, text, jsonb, jsonb) to authenticated;

revoke execute on function public.staff_checkin_qr(uuid) from public, anon;
grant execute on function public.staff_checkin_qr(uuid) to authenticated;
