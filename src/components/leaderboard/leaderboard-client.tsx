"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Medal, Radio, Search, Trophy } from "lucide-react";
import type { GameRow, LeaderboardRow } from "@/lib/services/festival-data";

export function LeaderboardClient({
  initialOverall,
  initialDaily,
  initialGameEntries,
  games,
}: {
  initialOverall: LeaderboardRow[];
  initialDaily: LeaderboardRow[];
  initialGameEntries: LeaderboardRow[];
  games: GameRow[];
}) {
  const [tab, setTab] = useState<"overall" | "daily_challenge" | "game">("overall");
  const [selectedGameId, setSelectedGameId] = useState<string>(games[0]?.id ?? "");
  const [search, setSearch] = useState("");
  const [overall, setOverall] = useState(initialOverall);
  const [daily, setDaily] = useState(initialDaily);
  const [gameEntries, setGameEntries] = useState(initialGameEntries);

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel("live-leaderboard")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "leaderboard_entries" },
        async () => {
          const [ov, dy, gm] = await Promise.all([
            supabase
              .from("leaderboard_entries")
              .select("*")
              .eq("scope", "overall")
              .order("points", { ascending: false })
              .limit(100),
            supabase
              .from("leaderboard_entries")
              .select("*")
              .eq("scope", "daily_challenge")
              .order("points", { ascending: false })
              .limit(100),
            supabase
              .from("leaderboard_entries")
              .select("*")
              .eq("scope", "game")
              .order("points", { ascending: false })
              .limit(200),
          ]);
          if (ov.data) setOverall(ov.data);
          if (dy.data) setDaily(dy.data);
          if (gm.data) setGameEntries(gm.data);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const rows = useMemo(() => {
    const base =
      tab === "overall"
        ? overall
        : tab === "daily_challenge"
          ? daily
          : gameEntries.filter((e) => !selectedGameId || e.game_id === selectedGameId);
    const q = search.trim().toLowerCase();
    return base
      .filter((r) => {
        if (!q) return true;
        return (
          r.display_name.toLowerCase().includes(q) ||
          (r.registration_code?.toLowerCase().includes(q) ?? false) ||
          (r.achievement?.toLowerCase().includes(q) ?? false)
        );
      })
      .sort((a, b) => b.points - a.points);
  }, [tab, overall, daily, gameEntries, selectedGameId, search]);

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-2xl p-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTab("overall")}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition cursor-pointer ${
              tab === "overall"
                ? "bg-gradient-to-r from-blue-600 to-cyan-500 text-white"
                : "border border-white/10 bg-[#040814]/70 text-slate-300"
            }`}
          >
            Overall Festival Standings
          </button>
          <button
            type="button"
            onClick={() => setTab("daily_challenge")}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition cursor-pointer ${
              tab === "daily_challenge"
                ? "bg-gradient-to-r from-blue-600 to-cyan-500 text-white"
                : "border border-white/10 bg-[#040814]/70 text-slate-300"
            }`}
          >
            Daily Tech Challenge
          </button>
          <button
            type="button"
            onClick={() => setTab("game")}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition cursor-pointer ${
              tab === "game"
                ? "bg-gradient-to-r from-blue-600 to-cyan-500 text-white"
                : "border border-white/10 bg-[#040814]/70 text-slate-300"
            }`}
          >
            By Game Mode
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {tab === "game" && (
            <select
              value={selectedGameId}
              onChange={(e) => setSelectedGameId(e.target.value)}
              className="h-9 rounded-lg border border-white/15 bg-[#040814] px-3 text-xs text-white"
            >
              {games.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.title}
                </option>
              ))}
            </select>
          )}
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name or TECH27 ID..."
              className="h-9 pl-8 text-xs bg-[#040814]/80 border-white/15"
            />
          </div>
          <Badge
            variant="outline"
            className="border-emerald-400/40 bg-emerald-500/10 text-emerald-300 font-mono text-[10px]"
          >
            <Radio className="mr-1 size-3" />
            LIVE
          </Badge>
        </div>
      </div>

      <div className="glass-panel overflow-hidden rounded-2xl">
        {rows.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <Trophy className="mx-auto size-10 text-slate-500" />
            <p className="font-heading text-lg font-semibold text-white">
              No leaderboard entries match yet
            </p>
            <p className="text-sm text-slate-400">
              Complete any game or challenge to publish your official verified score.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-white/10 bg-[#040814]/90 text-xs font-mono uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-5 py-3.5">Rank</th>
                  <th className="px-5 py-3.5">Participant</th>
                  <th className="px-5 py-3.5">Registration ID</th>
                  <th className="px-5 py-3.5">Achievement / Track</th>
                  <th className="px-5 py-3.5 text-right">Points</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {rows.map((entry, idx) => (
                  <tr key={entry.id} className="hover:bg-white/[0.02]">
                    <td className="px-5 py-3.5 font-mono font-bold">
                      <span
                        className={`inline-flex size-7 items-center justify-center rounded-lg text-xs ${
                          idx === 0
                            ? "bg-amber-500/20 text-amber-300 border border-amber-400/40"
                            : idx === 1
                              ? "bg-slate-400/20 text-slate-200 border border-slate-400/30"
                              : idx === 2
                                ? "bg-orange-500/20 text-orange-300 border border-orange-400/30"
                                : "text-slate-400"
                        }`}
                      >
                        #{idx + 1}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-white">
                      {entry.display_name}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-cyan-300">
                      {entry.registration_code || "—"}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-400">
                      <span className="inline-flex items-center gap-1.5">
                        <Medal className="size-3.5 text-violet-400" />
                        {entry.achievement || "TECHITHON'27 Competitor"}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono font-bold text-cyan-400">
                      {entry.points}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
