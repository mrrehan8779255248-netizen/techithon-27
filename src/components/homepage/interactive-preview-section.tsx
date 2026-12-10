import Link from "next/link";
import { ArrowRight, Flame, Gamepad2, Lock, Medal, Terminal } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { GameRow, LeaderboardRow } from "@/lib/services/festival-data";

export function InteractivePreviewSection({
  games,
  topLeaderboard,
}: {
  games: GameRow[];
  topLeaderboard: LeaderboardRow[];
}) {
  return (
    <section className="border-b border-[#E5E7EB] bg-[#FFFFFF] py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#2563EB]">
              05 · Interactive Activities
            </p>
            <h2 className="font-heading text-3xl font-bold text-[#172554] sm:text-4xl">
              Online Arena &amp; Live Standings
            </h2>
            <p className="max-w-2xl text-sm text-[#64748B] sm:text-base">
              Attempt server-verified technical games, daily engineering problems, and track your
              ranking on the real-time leaderboard.
            </p>
          </div>
          <Link
            href="/games"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:text-[#172554] transition"
          >
            Enter Game Arena
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Games Preview */}
          <div className="lg:col-span-7 grid gap-4 sm:grid-cols-2">
            {games.slice(0, 4).map((game) => (
              <Link
                key={game.slug}
                href={`/games?play=${game.slug}`}
                className="minimal-card minimal-card-hover group rounded-lg p-5 flex flex-col justify-between bg-[#FFFFFF]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <Badge
                      variant="outline"
                      className="rounded border-blue-200 bg-blue-50 text-[#1D4ED8] uppercase font-mono text-[10px]"
                    >
                      {game.game_type}
                    </Badge>
                    <span className="font-mono text-xs font-semibold text-[#2563EB]">
                      +{game.max_points} pts
                    </span>
                  </div>
                  <h3 className="font-heading text-lg font-bold text-[#172554] group-hover:text-[#2563EB] transition">
                    {game.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#64748B] line-clamp-2">
                    {game.description}
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-[#E5E7EB] pt-3 text-[11px] text-[#64748B]">
                  <span className="inline-flex items-center gap-1">
                    <Lock className="size-3 text-emerald-600" aria-hidden="true" />
                    Server-verified
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#2563EB]">
                    Play <ArrowRight className="size-3" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            ))}

            <Link
              href="/games?play=daily-challenge"
              className="sm:col-span-2 minimal-card minimal-card-hover flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-lg border-blue-200 bg-gradient-to-r from-blue-50/70 via-[#FFFFFF] to-indigo-50/60 p-5"
            >
              <div className="flex items-start gap-3.5">
                <div className="inline-flex size-10 shrink-0 items-center justify-center rounded-md border border-blue-200 bg-[#FFFFFF] text-[#2563EB]">
                  <Flame className="size-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-heading text-base font-bold text-[#172554]">
                    Daily Tech Challenge
                  </h3>
                  <p className="text-xs text-[#64748B]">
                    Daily engineering problem to earn verified points toward your festival ranking.
                  </p>
                </div>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-[#172554] px-3.5 py-2 text-xs font-semibold text-[#FFFFFF]">
                <Terminal className="size-3.5 text-sky-300" aria-hidden="true" />
                Attempt Today
              </span>
            </Link>
          </div>

          {/* Live Leaderboard Preview */}
          <div className="lg:col-span-5 minimal-card rounded-lg bg-[#FFFFFF] p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-5 border-b border-[#E5E7EB] pb-4">
                <div className="flex items-center gap-2">
                  <Medal className="size-5 text-[#2563EB]" aria-hidden="true" />
                  <h3 className="font-heading text-lg font-bold text-[#172554]">
                    Live Standings
                  </h3>
                </div>
                <Badge
                  variant="outline"
                  className="rounded border-emerald-200 bg-emerald-50 text-emerald-700 font-mono text-[10px]"
                >
                  REALTIME
                </Badge>
              </div>

              {topLeaderboard.length === 0 ? (
                <div className="rounded-md border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-8 text-center space-y-2">
                  <Gamepad2 className="mx-auto size-8 text-[#2563EB]" aria-hidden="true" />
                  <p className="text-sm font-semibold text-[#172554]">
                    Leaderboard ready for challengers
                  </p>
                  <p className="text-xs text-[#64748B]">
                    Sign in with Google and complete a challenge round to claim Rank #1.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {topLeaderboard.map((entry, idx) => (
                    <div
                      key={entry.id}
                      className="flex items-center justify-between rounded-md border border-[#E5E7EB] bg-[#F8FAFC] px-4 py-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`flex size-7 shrink-0 items-center justify-center rounded font-mono text-xs font-bold ${
                            idx === 0
                              ? "bg-[#172554] text-[#FFFFFF]"
                              : "border border-blue-200 bg-blue-50 text-[#1E40AF]"
                          }`}
                        >
                          #{idx + 1}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[#172554]">
                            {entry.display_name}
                          </p>
                          <p className="font-mono text-[11px] text-[#64748B]">
                            {entry.registration_code || "Registered Player"}
                          </p>
                        </div>
                      </div>
                      <span className="font-mono text-sm font-bold text-[#2563EB]">
                        {entry.points} pts
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-6 pt-4 border-t border-[#E5E7EB]">
              <Link
                href="/leaderboard"
                className="flex w-full items-center justify-center gap-2 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] py-2.5 text-xs font-semibold text-[#172554] hover:border-[#2563EB] hover:text-[#2563EB] transition"
              >
                View Full Leaderboard
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
