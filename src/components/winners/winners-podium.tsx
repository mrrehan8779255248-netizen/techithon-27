"use client";

import { useEffect, useMemo, useState } from "react";
import confetti from "canvas-confetti";
import { Award, Crown, Medal, Search, ShieldCheck, Trophy } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import type { EventRow, WinnerRow } from "@/lib/services/festival-data";

type WinnerWithEvent = WinnerRow & {
  event: Pick<EventRow, "id" | "title" | "slug"> | null;
};

export function WinnersPodium({
  winners,
  events,
}: {
  winners: WinnerWithEvent[];
  events: EventRow[];
}) {
  const [selectedEventId, setSelectedEventId] = useState<string>("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (winners.length > 0 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      confetti({
        particleCount: 45,
        spread: 60,
        origin: { y: 0.6 },
        colors: ["#172554", "#64748B", "#CBD5E1"],
      });
    }
  }, [winners.length]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return winners.filter((w) => {
      if (selectedEventId !== "all" && w.event_id !== selectedEventId) return false;
      if (!q) return true;
      return (
        w.winner_display_name.toLowerCase().includes(q) ||
        (w.event?.title.toLowerCase().includes(q) ?? false) ||
        w.prize_title.toLowerCase().includes(q)
      );
    });
  }, [winners, selectedEventId, search]);

  const groupedByEvent = useMemo(() => {
    const map = new Map<string, { eventTitle: string; items: WinnerWithEvent[] }>();
    for (const w of filtered) {
      const key = w.event_id;
      const existing = map.get(key) ?? {
        eventTitle: w.event?.title || "Festival Competition",
        items: [],
      };
      existing.items.push(w);
      existing.items.sort((a, b) => a.position - b.position);
      map.set(key, existing);
    }
    return Array.from(map.entries());
  }, [filtered]);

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
            placeholder="Search winners, teams, or events..."
            className="h-10 pl-9 bg-[#FFFFFF] border-[#CBD5E1] text-[#172554]"
          />
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedEventId}
            onChange={(e) => setSelectedEventId(e.target.value)}
            className="h-10 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 text-xs text-[#172554]"
          >
            <option value="all">All Competition Tracks</option>
            {events.map((e) => (
              <option key={e.id} value={e.id}>
                {e.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {groupedByEvent.length === 0 ? (
        <div className="minimal-card rounded-lg bg-[#FFFFFF] p-14 text-center space-y-4">
          <div className="mx-auto inline-flex size-14 items-center justify-center rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] text-[#172554]">
            <Trophy className="size-7" aria-hidden="true" />
          </div>
          <h2 className="font-heading text-2xl font-bold text-[#172554]">
            Official Results Pending Verification
          </h2>
          <p className="mx-auto max-w-lg text-sm text-[#64748B] leading-relaxed">
            No official competition winners have been published yet. To preserve competition
            integrity, only results verified and published by authorized Results Managers appear on
            this podium.
          </p>
          <Badge
            variant="outline"
            className="rounded border-[#CBD5E1] bg-[#F8FAFC] text-[#172554] font-mono text-xs"
          >
            <ShieldCheck className="mr-1.5 size-3.5" aria-hidden="true" />
            Verified Publishing Workflow Active
          </Badge>
        </div>
      ) : (
        <div className="space-y-12">
          {groupedByEvent.map(([eventId, group]) => {
            const first = group.items.find((i) => i.position === 1);
            const second = group.items.find((i) => i.position === 2);
            const third = group.items.find((i) => i.position === 3);
            const podiumOrder = [second, first, third].filter(
              (x): x is WinnerWithEvent => Boolean(x)
            );

            return (
              <section key={eventId} className="space-y-6">
                <div className="flex items-center justify-between gap-4 border-b border-[#E5E7EB] pb-3">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-widest text-[#64748B]">
                      Official Verified Result
                    </p>
                    <h2 className="font-heading text-2xl font-bold text-[#172554]">
                      {group.eventTitle}
                    </h2>
                  </div>
                  <Badge className="rounded bg-[#172554] text-[#FFFFFF]">
                    <ShieldCheck className="mr-1 size-3.5" aria-hidden="true" />
                    Published
                  </Badge>
                </div>

                {/* Podium Grid */}
                <div className="grid gap-6 md:grid-cols-3 md:items-end">
                  {podiumOrder.map((w) => {
                    const isFirst = w.position === 1;
                    const isSecond = w.position === 2;
                    return (
                      <article
                        key={w.id}
                        className={`minimal-card rounded-lg bg-[#FFFFFF] p-6 space-y-4 ${
                          isFirst ? "border-[#172554] ring-1 ring-[#172554]" : ""
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <Badge
                            variant="outline"
                            className={
                              isFirst
                                ? "rounded border-[#172554] bg-[#172554] text-[#FFFFFF] font-mono"
                                : "rounded border-[#CBD5E1] bg-[#F8FAFC] text-[#172554] font-mono"
                            }
                          >
                            {isFirst ? (
                              <Crown className="mr-1.5 size-3.5" aria-hidden="true" />
                            ) : isSecond ? (
                              <Medal className="mr-1.5 size-3.5" aria-hidden="true" />
                            ) : (
                              <Award className="mr-1.5 size-3.5" aria-hidden="true" />
                            )}
                            {w.position === 1
                              ? "1st Place"
                              : w.position === 2
                                ? "2nd Place"
                                : "3rd Place"}
                          </Badge>
                          {w.published_at && (
                            <span className="text-[11px] text-[#64748B]">
                              {new Date(w.published_at).toLocaleDateString("en-IN")}
                            </span>
                          )}
                        </div>

                        {w.photo_url && (
                          <img
                            src={w.photo_url}
                            alt={w.winner_display_name}
                            className="aspect-[16/10] w-full rounded-md object-cover border border-[#E5E7EB]"
                          />
                        )}

                        <div>
                          <h3 className="font-heading text-xl font-bold text-[#172554]">
                            {w.winner_display_name}
                          </h3>
                          {w.member_names?.length > 0 && (
                            <p className="mt-1 text-xs text-[#64748B]">
                              {w.member_names.join(", ")}
                            </p>
                          )}
                        </div>

                        <div className="rounded-md border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5">
                          <p className="font-mono text-[10px] uppercase tracking-wider text-[#64748B]">
                            Prize / Honor
                          </p>
                          <p className="text-sm font-semibold text-[#172554]">{w.prize_title}</p>
                        </div>

                        {w.announcement_text && (
                          <p className="text-xs text-[#475569] leading-relaxed">
                            {w.announcement_text}
                          </p>
                        )}
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
