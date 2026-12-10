import type { Metadata } from "next";
import { Suspense } from "react";
import { SiteHeader } from "@/components/layout/site-header";
import { Footer } from "@/components/layout/footer";
import {
  ParticipantDashboardClient,
  type DashboardGameScoreItem,
  type DashboardRegistrationItem,
} from "@/components/dashboard/participant-dashboard-client";
import { LoadingState } from "@/components/ui/loading-state";
import { requireUserContext } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import {
  getEventSchedules,
  getLeaderboardEntries,
  getSiteSettings,
} from "@/lib/services/festival-data";
import { FESTIVAL_EVENTS } from "@/config/festival";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Participant Dashboard",
  description:
    "View your TECHITHON'27 registration ID, QR check-in pass, registered events, schedules, and game scores.",
};

async function DashboardContent() {
  const ctx = await requireUserContext("/dashboard");
  const supabase = await createClient();

  const [schedules, leaderboard, scoresRes, regsRes] = await Promise.all([
    getEventSchedules(),
    getLeaderboardEntries("overall", 100),
    supabase
      .from("user_game_scores")
      .select("id, game_slug, game_title, best_score, total_points, attempts_count")
      .eq("user_id", ctx.userId)
      .order("best_score", { ascending: false }),
    supabase
      .from("registrations")
      .select(
        "id, event_slug, event_title, event_registration_code, participation_type, team_name, team_code, status, qr_token, checked_in_at, created_at"
      )
      .eq("user_id", ctx.userId)
      .order("created_at", { ascending: false }),
  ]);

  const registrations: DashboardRegistrationItem[] = (regsRes.data ?? []).map((r) => {
    const ev = FESTIVAL_EVENTS.find((e) => e.slug === r.event_slug);
    return {
      ...r,
      event_date: ev?.event_date ?? "2027-02-18",
      start_time: ev?.start_time ?? "09:00",
      venue: ev?.venue ?? "Atharva University, Mumbai",
    };
  });

  const rankIndex = leaderboard.findIndex((entry) => entry.user_id === ctx.userId);
  const overallRank = rankIndex >= 0 ? rankIndex + 1 : null;
  const overallPoints = rankIndex >= 0 ? leaderboard[rankIndex].points : 0;

  return (
    <ParticipantDashboardClient
      profile={ctx.profile}
      participant={ctx.participant}
      initialRegistrations={registrations}
      schedules={schedules}
      gameScores={(scoresRes.data ?? []) as DashboardGameScoreItem[]}
      overallPoints={overallPoints}
      overallRank={overallRank}
    />
  );
}

export default async function DashboardPage() {
  const settings = await getSiteSettings();

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="flex-1 bg-[#F8FAFC] py-10 sm:py-14 outline-none">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="space-y-2">
            <Badge
              variant="outline"
              className="rounded border-blue-200 bg-blue-50 text-[#1E40AF] font-mono text-[11px]"
            >
              PARTICIPANT PORTAL
            </Badge>
            <h1 className="font-heading text-3xl font-bold text-[#172554] sm:text-4xl">
              My TECHITHON&apos;27 Dashboard
            </h1>
          </div>

          <Suspense
            fallback={<LoadingState title="Loading your dashboard..." rows={6} />}
          >
            <DashboardContent />
          </Suspense>
        </div>
      </main>
      <Footer contact={settings.contact_info} university={settings.university_info} />
    </div>
  );
}
