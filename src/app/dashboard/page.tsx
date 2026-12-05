import type { Metadata } from "next";
import { Suspense } from "react";
import { SiteHeader } from "@/components/layout/site-header";
import { Footer } from "@/components/layout/footer";
import {
  ParticipantDashboardClient,
  type DashboardGameScoreItem,
  type DashboardRegistrationItem,
} from "@/components/dashboard/participant-dashboard-client";
import { requireUserContext } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import {
  getEventSchedules,
  getLeaderboardEntries,
  getPublishedAnnouncements,
  getPublishedWinners,
  getSiteSettings,
} from "@/lib/services/festival-data";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Participant Dashboard",
  description:
    "View your TECHITHON'27 registration ID, QR check-in pass, registered events, schedules, announcements, and game scores.",
};

async function DashboardContent() {
  const ctx = await requireUserContext("/dashboard");
  const supabase = await createClient();

  const [schedules, announcements, leaderboard, winners, scoresRes, regsRes] =
    await Promise.all([
      getEventSchedules(),
      getPublishedAnnouncements(15),
      getLeaderboardEntries("overall", 100),
      getPublishedWinners(),
      supabase
        .from("game_scores")
        .select("id, best_score, total_points, attempts_count, game:games(title, slug, max_points)")
        .eq("user_id", ctx.userId),
      ctx.participant
        ? supabase
            .from("registrations")
            .select(
              "id, status, participation_type, qr_token, checked_in_at, created_at, event:events(id, title, slug, event_date, start_time, end_time, venue), team:teams(id, name, team_code)"
            )
            .eq("participant_id", ctx.participant.id)
            .order("created_at", { ascending: false })
        : Promise.resolve({ data: [] }),
    ]);

  const rankIndex = leaderboard.findIndex((entry) => entry.user_id === ctx.userId);
  const overallRank = rankIndex >= 0 ? rankIndex + 1 : null;
  const overallPoints = rankIndex >= 0 ? leaderboard[rankIndex].points : 0;

  return (
    <ParticipantDashboardClient
      profile={ctx.profile}
      participant={ctx.participant}
      initialRegistrations={(regsRes.data ?? []) as unknown as DashboardRegistrationItem[]}
      schedules={schedules}
      initialAnnouncements={announcements}
      gameScores={(scoresRes.data ?? []) as unknown as DashboardGameScoreItem[]}
      overallPoints={overallPoints}
      overallRank={overallRank}
      winners={winners}
    />
  );
}

export default async function DashboardPage() {
  const settings = await getSiteSettings();

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1 py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="space-y-2">
            <Badge
              variant="outline"
              className="border-cyan-500/40 bg-cyan-500/10 text-cyan-300 font-mono text-xs"
            >
              PARTICIPANT PORTAL
            </Badge>
            <h1 className="font-heading text-3xl font-bold text-white sm:text-4xl">
              My TECHITHON&apos;27 Dashboard
            </h1>
          </div>

          <Suspense
            fallback={
              <div className="glass-panel h-[520px] animate-pulse rounded-2xl p-8" />
            }
          >
            <DashboardContent />
          </Suspense>
        </div>
      </main>
      <Footer contact={settings.contact_info} university={settings.university_info} />
    </div>
  );
}
