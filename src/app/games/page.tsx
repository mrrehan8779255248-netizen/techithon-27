import type { Metadata } from "next";
import { Suspense } from "react";
import { SiteHeader } from "@/components/layout/site-header";
import { Footer } from "@/components/layout/footer";
import { GamesArena } from "@/components/games/games-arena";
import { getCurrentUserContext } from "@/lib/auth/session";
import { getActiveGames, getSiteSettings } from "@/lib/services/festival-data";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Interactive Games & Challenges",
  description:
    "Play Tech Quiz Blitz, Coding Challenge, Circuit Memory Matrix, Logic Puzzles, and the Daily Tech Challenge at TECHITHON'27.",
};

async function GamesContent({
  searchParams,
}: {
  searchParams: Promise<{ play?: string }>;
}) {
  const [params, ctx, games] = await Promise.all([
    searchParams,
    getCurrentUserContext(),
    getActiveGames(),
  ]);

  return (
    <GamesArena
      games={games}
      isAuthenticated={Boolean(ctx)}
      initialSlug={params.play}
    />
  );
}

export default async function GamesPage(props: {
  searchParams: Promise<{ play?: string }>;
}) {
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
              SERVER-VERIFIED ARENA
            </Badge>
            <h1 className="font-heading text-4xl font-bold text-white sm:text-5xl">
              Interactive Games &amp; Challenges
            </h1>
            <p className="max-w-2xl text-sm text-slate-400 sm:text-base">
              Compete in timed quizzes, coding output traces, memory matrix challenges, logic
              ciphers, and the daily engineering challenge. All scores are verified server-side.
            </p>
          </div>
        </section>

        <section className="py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Suspense
              fallback={
                <div className="glass-panel h-[460px] animate-pulse rounded-2xl p-8" />
              }
            >
              <GamesContent searchParams={props.searchParams} />
            </Suspense>
          </div>
        </section>
      </main>
      <Footer contact={settings.contact_info} university={settings.university_info} />
    </div>
  );
}
