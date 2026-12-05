import type { Metadata } from "next";
import { Suspense } from "react";
import { SiteHeader } from "@/components/layout/site-header";
import { Footer } from "@/components/layout/footer";
import { LeaderboardClient } from "@/components/leaderboard/leaderboard-client";
import { LoadingState } from "@/components/ui/loading-state";
import {
  getActiveGames,
  getLeaderboardEntries,
  getSiteSettings,
} from "@/lib/services/festival-data";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Live Leaderboard",
  description:
    "Real-time TECHITHON'27 participant rankings across technical games, daily challenges, and festival tracks.",
};

async function LeaderboardContent() {
  const [overall, daily, gameEntries, games] = await Promise.all([
    getLeaderboardEntries("overall", 100),
    getLeaderboardEntries("daily_challenge", 100),
    getLeaderboardEntries("game", 200),
    getActiveGames(),
  ]);

  return (
    <LeaderboardClient
      initialOverall={overall}
      initialDaily={daily}
      initialGameEntries={gameEntries}
      games={games}
    />
  );
}

export default async function LeaderboardPage() {
  const settings = await getSiteSettings();

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        <section className="minimal-grid-bg border-b border-[#E5E7EB] py-14 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-3">
            <Badge
              variant="outline"
              className="rounded border-[#CBD5E1] bg-[#FFFFFF] text-[#172554] font-mono text-[11px]"
            >
              REALTIME RANKINGS
            </Badge>
            <h1 className="font-heading text-4xl font-bold text-[#172554] sm:text-5xl">
              Festival Leaderboard
            </h1>
            <p className="max-w-2xl text-sm text-[#64748B] sm:text-base">
              Live standings updated automatically via Supabase Realtime as participants complete
              verified challenges.
            </p>
          </div>
        </section>

        <section className="bg-[#F8FAFC] py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Suspense
              fallback={<LoadingState title="Loading live standings..." rows={6} />}
            >
              <LeaderboardContent />
            </Suspense>
          </div>
        </section>
      </main>
      <Footer contact={settings.contact_info} university={settings.university_info} />
    </div>
  );
}
