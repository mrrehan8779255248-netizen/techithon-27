import type { Metadata } from "next";
import { Suspense } from "react";
import { SiteHeader } from "@/components/layout/site-header";
import { Footer } from "@/components/layout/footer";
import { GamesArena } from "@/components/games/games-arena";
import { LoadingState } from "@/components/ui/loading-state";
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
      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        <section className="minimal-grid-bg border-b border-[#E5E7EB] py-14 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-3">
            <Badge
              variant="outline"
              className="rounded border-[#CBD5E1] bg-[#FFFFFF] text-[#172554] font-mono text-[11px]"
            >
              SERVER-VERIFIED ARENA
            </Badge>
            <h1 className="font-heading text-4xl font-bold text-[#172554] sm:text-5xl">
              Interactive Games &amp; Challenges
            </h1>
            <p className="max-w-2xl text-sm text-[#64748B] sm:text-base">
              Compete in timed quizzes, coding output traces, memory matrix challenges, logic
              ciphers, and the daily engineering challenge. All scores are verified server-side.
            </p>
          </div>
        </section>

        <section className="bg-[#F8FAFC] py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Suspense
              fallback={<LoadingState title="Loading interactive games..." rows={5} />}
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
