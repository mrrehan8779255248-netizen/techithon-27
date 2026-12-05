# TECHITHON'27 — Atharva University Annual Technology Festival

Official full-stack web platform for **TECHITHON'27** (**"WHERE INNOVATION MEETS IMAGINATION."**), organized by **Atharva University, Mumbai, Maharashtra, India**.

## Technology Stack

- **Frontend**: Next.js 16.5 (App Router, Cache Components, Partial Prerendering), React 19, TypeScript, Tailwind CSS v4, shadcn/ui (`@base-ui/react`), Framer Motion
- **Design Direction**: Premium Minimal (`#FFFFFF`, `#172554`, `#E5E7EB`, `#CBD5E1`, `#64748B`)
- **Backend & Database**: Supabase PostgreSQL 17, Supabase Auth (Google OAuth 2.0 + OIDC + PKCE), Supabase Realtime, Supabase Storage, Row Level Security (RLS), Server-side PL/pgSQL RPCs
- **PDF & QR**: `pdf-lib` confirmation pass PDFs + `qrcode` opaque UUID check-in tokens
- **Email & Observability**: Resend transactional emails + Sentry Next.js project (`techithon-27`)
- **Testing**: Vitest (`npm test`), TypeScript (`tsc --noEmit`), ESLint (`npm run lint`)

## Architecture & Security Highlights

- **Google OAuth 2.0 + PKCE**: Configured via `@supabase/ssr` (`src/proxy.ts`, `/auth/callback`, `/auth/signout`).
- **Database-Backed RBAC**: Roles (`super_admin`, `event_admin`, `results_manager`, `moderator`, `participant`) live in `public.user_roles` and are checked server-side and in Postgres `private.has_role(...)`.
- **Dual Unique Server-Side IDs**:
  - Participant ID (`TECH27-000001`, ...) on `public.participants`
  - Event Registration ID (`REG27-000001`, ...) on `public.registrations`
  - Concurrency-safe PostgreSQL sequences inside `public.register_for_event(...)` with `FOR UPDATE` capacity locks and duplicate-registration prevention.
- **Hidden Game Answer Keys**: Answers and grading keys reside in `private.game_question_keys` (unreachable via Supabase Data API) and are graded server-side in `public.submit_game_attempt(...)`.
- **QR Attendance Check-In**: QR payloads store only an opaque UUID (`qr_token`). `public.staff_checkin_qr(...)` requires `confirmed` status, writes to `public.attendance`, and blocks duplicate check-ins.

## Documentation

- [Database Architecture & ERD](./docs/database-architecture.md)

## Local Setup

1. Copy `.env.example` to `.env.local` and configure your environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `NEXT_PUBLIC_SITE_URL`
   - `RESEND_API_KEY` & `EMAIL_FROM` (optional for transactional emails)
   - `NEXT_PUBLIC_SENTRY_DSN`
2. Database migrations in `supabase/migrations/` (`0001` through `0004`) and `supabase/seed.sql` are applied to Supabase.
3. Run locally:
   ```bash
   npm install
   npm run dev
   ```
4. Run checks:
   ```bash
   npx tsc --noEmit
   npm run lint
   npm test
   npm run build
   ```

## Enabling Google OAuth 2.0 & Promoting First Super Admin

1. In **Google Cloud Console → Google Auth Platform → Clients**, create a **Web application** OAuth Client ID and add your Authorized Redirect URI:
   `https://<your-supabase-project-ref>.supabase.co/auth/v1/callback`
2. In **Supabase Dashboard → Authentication → Providers → Google**, enable Google Sign-In and paste your Client ID and Client Secret.
3. In **Supabase Dashboard → Authentication → URL Configuration**, add your Site URL and Redirect URLs (`http://localhost:3000/auth/callback` and `https://<your-domain>/auth/callback`).
4. Sign in once with Google, then assign `super_admin` in Supabase SQL Editor:
   ```sql
   insert into public.user_roles (user_id, role)
   select id, 'super_admin' from public.profiles where email = 'your-admin-email@gmail.com'
   on conflict do nothing;
   ```
