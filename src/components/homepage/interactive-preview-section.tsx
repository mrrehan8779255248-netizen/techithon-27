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
    <section className="border-b border-white/10 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-cyan-400">
              05 // Interactive Experience
            </p>
            <h2 className="font-heading text-3xl font-bold text-white sm:text-4xl">
              Online Arena &amp; Live Leaderboard
            </h2>
            <p className="max-w-2xl text-sm text-slate-400 sm:text-base">
              Play server-verified technical games, solve daily engineering challenges, and climb the
              real-time festival leaderboard.
            </p>
          </div>
          <Link
            href="/games"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-400 hover:text-cyan-300 transition"
          >
            Enter Game Arena
            <ArrowRight className="size-4" />
          </Link>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Games Preview */}
          <div className="lg:col-span-7 grid gap-4 sm:grid-cols-2">
            {games.slice(0, 4).map((game) => (
              <Link
                key={game.id}
                href={`/games?play=${game.slug}`}
                className="glass-panel glass-panel-hover group rounded-xl p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <Badge
                      variant="outline"
                      className="border-violet-400/35 bg-violet-500/10 text-violet-300 uppercase font-mono text-[10px]"
                    >
                      {game.game_type}
                    </Badge>
                    <span className="font-mono text-xs text-cyan-400">
                      +{game.max_points} pts
                    </span>
                  </div>
                  <h3 className="font-heading text-lg font-bold text-white group-hover:text-cyan-300 transition">
                    {game.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-slate-400 leading-relaxed line-clamp-2">
                    {game.description}
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-[11px] text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <Lock className="size-3 text-emerald-400" />
                    Server-verified
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-cyan-400">
                    Play <ArrowRight className="size-3" />
                  </span>
                </div>
              </Link>
            ))}

            <Link
              href="/games?play=daily-challenge"
              className="sm:col-span-2 glass-panel glass-panel-hover flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border-cyan-500/30 p-5"
            >
              <div className="flex items-start gap-3.5">
                <div className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-cyan-500/15 text-cyan-300">
                  <Flame className="size-5" />
                </div>
                <div>
                  <h3 className="font-heading text-base font-bold text-white">
                    Daily Tech Challenge
                  </h3>
                  <p className="text-xs text-slate-400">
                    One high-signal engineering problem every day. Earn bonus points toward your
                    overall festival rank.
                  </p>
                </div>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-cyan-500/15 px-3.5 py-2 text-xs font-semibold text-cyan-300">
                <Terminal className="size-3.5" />
                Attempt Today
              </span>
            </Link>
          </div>

          {/* Live Leaderboard Preview */}
          <div className="lg:col-span-5 glass-panel rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2">
                  <Medal className="size-5 text-cyan-400" />
                  <h3 className="font-heading text-lg font-bold text-white">
                    Live Standings
                  </h3>
                </div>
                <Badge
                  variant="outline"
                  className="border-emerald-500/40 bg-emerald-500/10 text-emerald-300 font-mono text-[10px]"
                >
                  REALTIME
                </Badge>
              </div>

              {topLeaderboard.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/15 bg-[#040814]/60 p-8 text-center space-y-2">
                  <Gamepad2 className="mx-auto size-8 text-slate-500" />
                  <p className="text-sm font-medium text-slate-300">
                    Leaderboard is ready for the first challengers
                  </p>
                  <p className="text-xs text-slate-500">
                    Sign in with Google and complete a game round to claim Rank #1.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {topLeaderboard.map((entry, idx) => (
                    <div
                      key={entry.id}
                      className="flex items-center justify-between rounded-xl border border-white/10 bg-[#040814]/70 px-4 py-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`flex size-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold ${
                            idx === 0
                              ? "bg-amber-500/20 text-amber-300 border border-amber-400/40"
                              : idx === 1
                                ? "bg-slate-400/20 text-slate-200 border border-slate-400/30"
                                : idx === 2
                                  ? "bg-orange-500/20 text-orange-300 border border-orange-400/30"
                                  : "bg-slate-800 text-slate-400"
                          }`}
                        >
                          #{idx + 1}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-white">
                            {entry.display_name}
                          </p>
                          <p className="font-mono text-[11px] text-slate-400">
                            {entry.registration_code || "Registered Player"}
                          </p>
                        </div>
                      </div>
                      <span className="font-mono text-sm font-bold text-cyan-400">
                        {entry.points} pts
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-6 pt-4 border-t border-white/10">
              <Link
                href="/leaderboard"
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-slate-900/70 py-2.5 text-xs font-semibold text-slate-200 hover:border-cyan-400/40 hover:text-white transition"
              >
                View Full Leaderboard
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
