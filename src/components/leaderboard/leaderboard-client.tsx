"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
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
      <div className="minimal-card rounded-lg bg-[#FFFFFF] p-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTab("overall")}
            className={`rounded-md px-4 py-2 text-xs font-semibold transition cursor-pointer ${
              tab === "overall"
                ? "bg-[#172554] text-[#FFFFFF]"
                : "border border-[#CBD5E1] bg-[#F8FAFC] text-[#64748B] hover:text-[#172554]"
            }`}
          >
            Overall Festival Standings
          </button>
          <button
            type="button"
            onClick={() => setTab("daily_challenge")}
            className={`rounded-md px-4 py-2 text-xs font-semibold transition cursor-pointer ${
              tab === "daily_challenge"
                ? "bg-[#172554] text-[#FFFFFF]"
                : "border border-[#CBD5E1] bg-[#F8FAFC] text-[#64748B] hover:text-[#172554]"
            }`}
          >
            Daily Tech Challenge
          </button>
          <button
            type="button"
            onClick={() => setTab("game")}
            className={`rounded-md px-4 py-2 text-xs font-semibold transition cursor-pointer ${
              tab === "game"
                ? "bg-[#172554] text-[#FFFFFF]"
                : "border border-[#CBD5E1] bg-[#F8FAFC] text-[#64748B] hover:text-[#172554]"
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
              className="h-9 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 text-xs text-[#172554]"
            >
              {games.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.title}
                </option>
              ))}
            </select>
          )}
          <div className="relative w-full sm:w-64">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-[#64748B]"
              aria-hidden="true"
            />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name or TECH27 ID..."
              className="h-9 pl-8 text-xs bg-[#FFFFFF] border-[#CBD5E1] text-[#172554]"
            />
          </div>
          <Badge
            variant="outline"
            className="rounded border-[#CBD5E1] bg-[#F8FAFC] text-[#172554] font-mono text-[10px]"
          >
            <Radio className="mr-1 size-3" aria-hidden="true" />
            LIVE
          </Badge>
        </div>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          icon={Trophy}
          title="No leaderboard entries match yet"
          description="Complete any online game or challenge to publish your official verified score."
          actionLabel="Play Arena Games"
          actionHref="/games"
        />
      ) : (
        <div className="minimal-card overflow-hidden rounded-lg bg-[#FFFFFF]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E5E7EB] bg-[#F8FAFC] text-xs font-mono uppercase tracking-wider text-[#64748B]">
                <tr>
                  <th className="px-5 py-3.5">Rank</th>
                  <th className="px-5 py-3.5">Participant</th>
                  <th className="px-5 py-3.5">Registration ID</th>
                  <th className="px-5 py-3.5">Achievement / Track</th>
                  <th className="px-5 py-3.5 text-right">Points</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {rows.map((entry, idx) => (
                  <tr key={entry.id} className="hover:bg-[#F8FAFC]">
                    <td className="px-5 py-3.5 font-mono font-bold">
                      <span
                        className={`inline-flex size-7 items-center justify-center rounded text-xs ${
                          idx === 0
                            ? "bg-[#172554] text-[#FFFFFF]"
                            : idx < 3
                              ? "border border-[#172554] bg-[#F8FAFC] text-[#172554]"
                              : "text-[#64748B]"
                        }`}
                      >
                        #{idx + 1}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-[#172554]">
                      {entry.display_name}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-[#64748B]">
                      {entry.registration_code || "—"}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#64748B]">
                      <span className="inline-flex items-center gap-1.5">
                        <Medal className="size-3.5 text-[#172554]" aria-hidden="true" />
                        {entry.achievement || "TECHITHON'27 Competitor"}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono font-bold text-[#172554]">
                      {entry.points}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
