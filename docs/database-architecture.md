# TECHITHON'27 — Database Relationship & Security Architecture

PostgreSQL 17 (hosted on Supabase) serves as the primary relational database for TECHITHON'27 at Atharva University, Mumbai.

## Entity Relationship Diagram

```mermaid
erDiagram
    AUTH_USERS ||--|| PROFILES : "syncs profile"
    AUTH_USERS ||--o{ USER_ROLES : "has roles"
    AUTH_USERS ||--o| PARTICIPANTS : "owns participant pass"

    EVENT_CATEGORIES ||--o{ EVENTS : "categorizes"
    EVENTS ||--o{ EVENT_SCHEDULES : "schedules"
    EVENTS ||--o{ REGISTRATIONS : "receives"
    EVENTS ||--o{ TEAMS : "hosts"
    EVENTS ||--o{ WINNERS : "awards"

    PARTICIPANTS ||--o{ REGISTRATIONS : "submits"
    PARTICIPANTS ||--o{ TEAMS : "leads"
    TEAMS ||--o{ TEAM_MEMBERS : "contains"
    TEAMS ||--o{ REGISTRATIONS : "linked via team_id"
    REGISTRATIONS ||--o{ REGISTRATION_MEMBERS : "snapshots"
    REGISTRATIONS ||--o| ATTENDANCE : "records check-in"

    GAMES ||--o{ GAME_QUESTIONS : "contains"
    GAME_QUESTIONS ||--|| GAME_QUESTION_KEYS : "hidden grading key"
    GAMES ||--o{ GAME_ATTEMPTS : "tracks"
    GAMES ||--o{ GAME_SCORES : "aggregates"
    AUTH_USERS ||--o{ GAME_ATTEMPTS : "plays"
    AUTH_USERS ||--o{ GAME_SCORES : "scores"
    AUTH_USERS ||--o{ NOTIFICATIONS : "receives"
    AUTH_USERS ||--o{ AUDIT_LOGS : "audits"
```

## Identifier Formats (Server-Generated Sequences)

| Table | Column | Format | Generator |
|---|---|---|---|
| `public.participants` | `registration_code` | `TECH27-000001` | `public.participant_code_seq` |
| `public.registrations` | `event_registration_code` | `REG27-000001` | `public.event_registration_seq` |
| `public.teams` | `team_code` | `TEAM27-00001` | `public.team_code_seq` |
| `public.registrations` | `qr_token` | UUID v4 | `gen_random_uuid()` (no PII inside QR payload) |

## Core Tables & Responsibilities

1. **Identity & Access Control**
   - `public.profiles`: Synced from `auth.users` on Google OAuth sign-in (`full_name`, `email`, `avatar_url`, academic profile fields).
   - `public.user_roles`: Normalized RBAC table (`super_admin`, `event_admin`, `results_manager`, `moderator`, `participant`). Checked via `private.has_role(text[])`.
   - `public.participants`: Unique student festival pass (`TECH27-XXXXXX`) keyed 1:1 to `auth.users(id)`.

2. **Events & Schedules**
   - `public.event_categories`: Event category lookup (`AI & ML`, `Coding`, `Robotics`, etc.).
   - `public.events`: Competition details, schedule, venue, rules, eligibility, participation mode (`individual` / `team` / `both`), team size bounds, and capacity limits.
   - `public.event_schedules`: Day-by-day festival agenda slots optionally tied to events.

3. **Registrations, Teams & Attendance**
   - `public.teams`: Team entity per event (`team_code`, `leader_participant_id`).
   - `public.team_members`: Team member roster linked to `teams(id)`.
   - `public.registrations`: Event registration records linking `participant_id`, `event_id`, optional `team_id`, unique `event_registration_code` (`REG27-XXXXXX`), `status` (`pending`, `confirmed`, `waitlisted`, `cancelled`), and opaque `qr_token`.
   - `public.registration_members`: Immutable roster snapshot (`solo`, `leader`, `member`) captured per registration inside `register_for_event(...)`.
   - `public.attendance`: Normalized check-in ledger with `UNIQUE(registration_id)` enforcing zero duplicate check-ins (`qr` or `manual`), recording `checked_in_by`, `checked_in_at`, and audit entries.

4. **Interactive Games & Leaderboards**
   - `public.games`: Metadata and limits (`time_limit_seconds`, `max_points`, `game_type`, `daily_attempt_limit`).
   - `public.game_questions`: Client-visible prompts, options, sample inputs, starter code (no answer keys).
   - `private.game_question_keys`: Hidden schema (`private`) storing correct answers and explanations with RLS enabled and zero public policies.
   - `public.game_attempts`: Server-started timed game attempts graded atomically inside `submit_game_attempt(...)`.
   - `public.game_scores`: High-score & cumulative score tracking per `(user_id, game_id)`.
   - `public.leaderboard_entries`: Realtime-enabled public standings table (`overall`, `daily_challenge`, `game`).

5. **Winners, Communications & Governance**
   - `public.winners`: Official results (`draft`, `published`, `archived`) controlled by `results_manager` / `super_admin`.
   - `public.announcements`, `public.sponsors`, `public.gallery`, `public.site_settings`: Admin-managed dynamic festival content.
   - `public.notifications`: Per-user transactional notification records (registration confirmations, status updates).
   - `public.contact_inquiries`: Public inquiry submissions with rate limiting & honeypot spam checks.
   - `public.audit_logs`: Immutable administrative action trail (`qr_check_in`, `registration_status_update`, `winner_status_change`, etc.).

## Row Level Security (RLS) Summary

- **Enabled on 100% of tables** in `public` and `private`.
- Anonymous / public reads are strictly scoped to non-PII public catalog data (`events`, `event_categories`, `event_schedules`, active `games`, sanitized `game_questions`, `published` `winners`, `published` `announcements`, `active` `sponsors`, `approved` `gallery`, non-secret `site_settings`, and public `leaderboard_entries`).
- Participant PII (`profiles`, `participants`, `registrations`, `registration_members`, `teams`, `team_members`, `attendance`, `notifications`) is readable only by the owning authenticated user `(select auth.uid())` or authorized admin roles verified through `private.has_role(...)`.
- All privileged mutations (`register_for_event`, `start_game_attempt`, `submit_game_attempt`, `staff_checkin_qr`, `admin_*`) execute inside `SECURITY DEFINER` PL/pgSQL functions with `set search_path = ''`, explicit `auth.uid()` / role validation, and `REVOKE EXECUTE FROM PUBLIC, ANON`.
