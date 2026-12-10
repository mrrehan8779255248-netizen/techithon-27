# TECHITHON'27 — Atharva University Annual Technology Festival

Official full-stack web platform for **TECHITHON'27** (**"WHERE INNOVATION MEETS IMAGINATION."**), organized by **Atharva University, Mumbai, Maharashtra, India**.

## Technology Stack

- **Frontend**: Next.js 16.5 (App Router, Cache Components, Partial Prerendering), React 19, TypeScript, Tailwind CSS v4, shadcn/ui (`@base-ui/react`), Framer Motion
- **Backend & Database**: Supabase PostgreSQL 17, Supabase Auth (Google OAuth 2.0 + OIDC + PKCE), Supabase Realtime, Row Level Security (RLS), Server-side PL/pgSQL RPCs
- **PDF & QR**: `pdf-lib` confirmation pass PDFs + `qrcode` opaque UUID check-in tokens
- **Email & Observability**: Resend transactional emails + Sentry (`techithon-27`)
- **Testing**: Vitest (`npm test`), TypeScript (`tsc --noEmit`), ESLint (`npm run lint`)

## Streamlined User-Only Database Architecture

Supabase PostgreSQL (`public` schema) stores strictly user-related records with RLS enabled and zero dummy/catalog table bloat:

1. `public.profiles` — Authenticated Google OAuth user profiles (`auth.users` synced via trigger)
2. `public.user_roles` — Database-backed RBAC roles (`participant`, `event_admin`, `results_manager`, `super_admin`)
3. `public.participants` — Unique student pass (`TECH27-000001`, server-side sequence)
4. `public.registrations` — User event registrations, team roster metadata, unique `event_registration_code` (`REG27-000001`), opaque `qr_token`, and attendance check-in timestamp
5. `public.user_game_scores` — User game scores powering `/dashboard` and realtime `/leaderboard`
6. `public.contact_inquiries` — User inquiries submitted from `/contact`

Public catalog/showcase config lives cleanly in `src/config/festival.ts`, and server-side game grading lives in `src/lib/server/game-catalog.ts`.

## Google OAuth 2.0 Setup

1. Add `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and `NEXT_PUBLIC_SITE_URL` in `.env.local` and Vercel Project Environment Variables.
2. In **Google Cloud Console → Google Auth Platform → Clients**, ensure your Authorized Redirect URI includes `https://techithon-27.vercel.app/` (and `http://localhost:3000/` for local testing).
3. In **Supabase Dashboard → Authentication → Providers → Google**, toggle **Google Enabled** ON and enter the matching Google Client ID and Client Secret so `signInWithIdToken` creates verified user sessions.
4. To promote a user to `super_admin` after first Google sign-in:
   ```sql
   insert into public.user_roles (user_id, role)
   select id, 'super_admin' from public.profiles where email = 'your-admin-email@gmail.com'
   on conflict do nothing;
   ```
