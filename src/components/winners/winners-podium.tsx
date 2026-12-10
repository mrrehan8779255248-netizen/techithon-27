"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, ShieldCheck, Trophy, ArrowRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import type { EventWithCategory } from "@/lib/services/festival-data";

export function WinnersPodium({
  events,
}: {
  events: EventWithCategory[];
}) {
  const [selectedSlug, setSelectedSlug] = useState<string>("all");
  const [search, setSearch] = useState("");

  const matchingEvents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return events.filter((e) => {
      if (selectedSlug !== "all" && e.slug !== selectedSlug) return false;
      if (!q) return true;
      return (
        e.title.toLowerCase().includes(q) ||
        e.category.name.toLowerCase().includes(q)
      );
    });
  }, [events, selectedSlug, search]);

  return (
    <div className="space-y-8">
      <div className="minimal-card rounded-lg bg-[#FFFFFF] p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#64748B]"
            aria-hidden="true"
          />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter competition tracks..."
            className="h-10 pl-9 bg-[#FFFFFF] border-[#CBD5E1] text-[#172554]"
          />
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedSlug}
            onChange={(e) => setSelectedSlug(e.target.value)}
            className="h-10 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 text-xs text-[#172554]"
          >
            <option value="all">All Competition Tracks ({events.length})</option>
            {events.map((e) => (
              <option key={e.id} value={e.slug}>
                {e.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="minimal-card rounded-lg bg-[#FFFFFF] p-12 text-center space-y-4">
        <div className="mx-auto inline-flex size-14 items-center justify-center rounded-lg border border-blue-200 bg-blue-50 text-[#2563EB]">
          <Trophy className="size-7" aria-hidden="true" />
        </div>
        <h2 className="font-heading text-2xl font-bold text-[#172554]">
          Official Results Pending Verification
        </h2>
        <p className="mx-auto max-w-xl text-sm text-[#64748B] leading-relaxed">
          To uphold competition integrity, no provisional or invented winner names are displayed
          before official evaluation concludes at Atharva University. Meanwhile, verified game
          challengers are tracked on the live leaderboard.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Badge
            variant="outline"
            className="rounded border-[#CBD5E1] bg-[#F8FAFC] text-[#172554] font-mono text-xs px-3 py-1"
          >
            <ShieldCheck className="mr-1.5 size-3.5 text-[#2563EB]" aria-hidden="true" />
            {matchingEvents.length} Official Tracks Monitored
          </Badge>
          <Link
            href="/leaderboard"
            className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#172554] px-3.5 text-xs font-semibold text-[#FFFFFF] hover:bg-[#172554]/90 transition"
          >
            View Live Arena Leaderboard
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
