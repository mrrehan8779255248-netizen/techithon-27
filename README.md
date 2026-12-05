# TECHITHON'27 — Atharva University Annual Technology Festival

Official full-stack web platform for **TECHITHON'27** ("Where Innovation Meets Imagination"), organized by **Atharva University, Mumbai, Maharashtra, India**.

## Technology Stack

- **Frontend**: Next.js 16.5 (App Router, Cache Components, Partial Prerendering), React 19, TypeScript, Tailwind CSS v4, shadcn/ui, Framer Motion, Three.js
- **Backend & Database**: Supabase PostgreSQL 17, Supabase Auth (Google OAuth 2.0 + PKCE), Supabase Realtime, Supabase Storage, Row Level Security (RLS), Server-side PL/pgSQL RPCs
- **PDF & QR**: `pdf-lib` confirmation pass PDFs + `qrcode` opaque UUID check-in tokens
- **Email & Observability**: Resend transactional emails + Sentry Next.js project (`techithon-27`)
- **Testing**: Vitest (`npm test`), TypeScript (`tsc --noEmit`), ESLint (`npm run lint`)

## Architecture & Security Highlights

- **Google OAuth 2.0 + PKCE**: Configured via `@supabase/ssr` (`src/proxy.ts`, `/auth/callback`, `/auth/signout`).
- **Database-Backed RBAC**: Roles (`super_admin`, `event_admin`, `results_manager`, `participant`) live in `public.user_roles` and are checked server-side and in Postgres `private.has_role(...)` (non-exposed `private` schema).
- **Server-Side Registration IDs**: Concurrency-safe PostgreSQL sequence (`TECH27-000001`, `TECH27-000002`, ...) inside `public.register_for_event(...)` with `FOR UPDATE` capacity locks and duplicate-registration prevention.
- **Hidden Game Answer Keys**: Answers and grading keys are stored in `private.game_question_keys` (unreachable via Supabase Data API) and graded server-side in `public.submit_game_attempt(...)` with server-enforced timers.
- **QR Attendance Check-In**: QR payloads store only an opaque UUID token (`qr_token`) — never private participant PII. Check-in requires `confirmed` status and blocks duplicate check-ins.

## Local Setup

1. Copy `.env.example` to `.env.local` and fill in your environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `NEXT_PUBLIC_SITE_URL`
   - `RESEND_API_KEY` & `EMAIL_FROM` (optional for transactional emails)
   - `NEXT_PUBLIC_SENTRY_DSN`
2. Database migrations in `supabase/migrations/` and `supabase/seed.sql` are already applied to the `techithon-27` Supabase project (`ajtmeginwlvzdcjgxwrg`).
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

1. In Google Cloud Console -> Auth Platform -> Clients, create a Web OAuth Client ID with Authorized Redirect URI:
   `https://ajtmeginwlvzdcjgxwrg.supabase.co/auth/v1/callback`
2. In Supabase Dashboard -> Authentication -> Providers -> Google, enable Google and paste your Client ID & Client Secret.
3. In Supabase Dashboard -> Authentication -> URL Configuration, add your local (`http://localhost:3000/auth/callback`) and production (`https://<your-vercel-domain>/auth/callback`) redirect URLs.
4. Sign in once with Google on your app, then promote your account to `super_admin` in Supabase SQL Editor:
   ```sql
   insert into public.user_roles (user_id, role)
   select id, 'super_admin' from public.profiles where email = 'your-admin-email@gmail.com'
   on conflict do nothing;
   ```
