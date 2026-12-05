import type { Metadata } from "next";
import { Suspense } from "react";
import { SiteHeader } from "@/components/layout/site-header";
import { Footer } from "@/components/layout/footer";
import { LeaderboardClient } from "@/components/leaderboard/leaderboard-client";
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
      <main className="flex-1">
        <section className="tech-grid-bg border-b border-white/10 py-14 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-3">
            <Badge
              variant="outline"
              className="border-cyan-500/40 bg-cyan-500/10 text-cyan-300 font-mono text-xs"
            >
              REALTIME RANKINGS
            </Badge>
            <h1 className="font-heading text-4xl font-bold text-white sm:text-5xl">
              Festival Leaderboard
            </h1>
            <p className="max-w-2xl text-sm text-slate-400 sm:text-base">
              Live standings updated automatically via Supabase Realtime as participants complete
              verified challenges.
            </p>
          </div>
        </section>

        <section className="py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Suspense
              fallback={
                <div className="glass-panel h-[420px] animate-pulse rounded-2xl p-8" />
              }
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
