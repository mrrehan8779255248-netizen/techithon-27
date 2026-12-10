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
  const [selectedGameSlug, setSelectedGameSlug] = useState<string>(games[0]?.slug ?? "");
  const [search, setSearch] = useState("");
  const [rawScores, setRawScores] = useState<LeaderboardRow[] | null>(null);

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel("live-user-scores")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "user_game_scores" },
        async () => {
          const { data } = await supabase
            .from("user_game_scores")
            .select("*")
            .order("best_score", { ascending: false })
            .limit(200);
          if (data) {
            setRawScores(
              data.map((r) => ({
                id: r.id,
                user_id: r.user_id,
                display_name: r.display_name,
                registration_code: r.registration_code,
                game_slug: r.game_slug,
                game_title: r.game_title,
                game_type: r.game_type,
                points: r.best_score,
                achievement: r.game_title,
              }))
            );
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const rows = useMemo(() => {
    const source = rawScores ?? initialGameEntries;

    let base: LeaderboardRow[];
    if (tab === "overall") {
      if (!rawScores) {
        base = initialOverall;
      } else {
        const byUser = new Map<string, LeaderboardRow>();
        for (const r of rawScores) {
          const existing = byUser.get(r.user_id);
          if (existing) {
            existing.points += r.points;
          } else {
            byUser.set(r.user_id, {
              ...r,
              id: r.user_id,
              game_slug: "overall",
              achievement: "Verified TECHITHON'27 Challenger",
            });
          }
        }
        base = Array.from(byUser.values());
      }
    } else if (tab === "daily_challenge") {
      base = rawScores
        ? source.filter((e) => e.game_slug === "daily-challenge")
        : initialDaily;
    } else {
      base = source.filter(
        (e) => !selectedGameSlug || e.game_slug === selectedGameSlug
      );
    }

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
  }, [tab, rawScores, initialOverall, initialDaily, initialGameEntries, selectedGameSlug, search]);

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
              value={selectedGameSlug}
              onChange={(e) => setSelectedGameSlug(e.target.value)}
              className="h-9 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 text-xs text-[#172554]"
            >
              {games.map((g) => (
                <option key={g.id} value={g.slug}>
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
            className="rounded border-emerald-200 bg-emerald-50 text-emerald-700 font-mono text-[10px]"
          >
            <Radio className="mr-1 size-3" aria-hidden="true" />
            LIVE
          </Badge>
        </div>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          icon={Trophy}
          title="No leaderboard entries yet"
          description="Sign in with Google and complete any ranked online challenge to publish your verified score."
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
                  <th className="px-5 py-3.5">Pass ID</th>
                  <th className="px-5 py-3.5">Track</th>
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
                              ? "border border-[#2563EB] bg-blue-50 text-[#1E40AF]"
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
                        <Medal className="size-3.5 text-[#2563EB]" aria-hidden="true" />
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
