"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Calendar, MapPin, Search, Users } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import type { EventCategoryRow, EventWithCategory } from "@/lib/services/festival-data";

export function EventsCatalog({
  events,
  categories,
  initialCategory = "all",
}: {
  events: EventWithCategory[];
  categories: EventCategoryRow[];
  initialCategory?: string;
}) {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [modeFilter, setModeFilter] = useState<"all" | "individual" | "team">("all");
  const [nowMs, setNowMs] = useState<number | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setNowMs(Date.now()), 0);
    return () => clearTimeout(t);
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return events.filter((ev) => {
      if (selectedCategory !== "all" && ev.category?.slug !== selectedCategory) {
        return false;
      }
      if (modeFilter === "individual" && ev.participation_mode === "team") {
        return false;
      }
      if (modeFilter === "team" && ev.participation_mode === "individual") {
        return false;
      }
      if (!q) return true;
      return (
        ev.title.toLowerCase().includes(q) ||
        ev.short_description.toLowerCase().includes(q) ||
        ev.organizing_department.toLowerCase().includes(q) ||
        (ev.category?.name.toLowerCase().includes(q) ?? false)
      );
    });
  }, [events, search, selectedCategory, modeFilter]);

  return (
    <div className="space-y-8">
      {/* Search & Mode Filters */}
      <div className="glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search events, categories, or departments..."
              className="pl-9 bg-[#040814]/80 border-white/15"
            />
          </div>

          <div className="flex items-center gap-2">
            {(["all", "individual", "team"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setModeFilter(mode)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-medium capitalize transition cursor-pointer ${
                  modeFilter === mode
                    ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40"
                    : "border border-white/10 bg-slate-900/60 text-slate-400 hover:text-white"
                }`}
              >
                {mode === "all" ? "All Formats" : mode}
              </button>
            ))}
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
              selectedCategory === "all"
                ? "bg-gradient-to-r from-blue-600 to-cyan-500 text-white"
                : "border border-white/10 bg-[#040814]/70 text-slate-300 hover:border-cyan-400/40"
            }`}
          >
            All Categories ({events.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.slug)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                selectedCategory === cat.slug
                  ? "bg-gradient-to-r from-blue-600 to-cyan-500 text-white"
                  : "border border-white/10 bg-[#040814]/70 text-slate-300 hover:border-cyan-400/40"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Event Grid */}
      {filtered.length === 0 ? (
        <div className="glass-panel rounded-2xl p-12 text-center space-y-2">
          <p className="font-heading text-lg font-semibold text-white">
            No matching competitions found
          </p>
          <p className="text-sm text-slate-400">
            Try clearing your search filter or selecting another technical track.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((event) => {
            const isFull = event.registered_count >= event.capacity;
            const deadlinePassed =
              nowMs !== null &&
              new Date(event.registration_deadline).getTime() <= nowMs;
            const isOpen = event.is_registration_open && !isFull && !deadlinePassed;

            return (
              <article
                key={event.id}
                className="glass-panel glass-panel-hover flex flex-col overflow-hidden rounded-xl"
              >
                <div className="relative aspect-[16/9] border-b border-white/10 bg-[#040814]">
                  <img
                    src={event.banner_url || "/images/events/coding.svg"}
                    alt={event.title}
                    className="h-full w-full object-cover"
                  />
                  {event.category && (
                    <Badge className="absolute top-3 left-3 border border-cyan-400/30 bg-[#040814]/85 text-cyan-300">
                      {event.category.name}
                    </Badge>
                  )}
                  <Badge
                    variant="outline"
                    className={`absolute top-3 right-3 ${
                      isOpen
                        ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-300"
                        : "border-amber-400/40 bg-amber-500/15 text-amber-300"
                    }`}
                  >
                    {isFull ? "Full" : isOpen ? "Open" : "Closed"}
                  </Badge>
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <h2 className="font-heading text-xl font-bold text-white">
                    {event.title}
                  </h2>
                  <p className="mt-2 flex-1 text-sm text-slate-400 leading-relaxed">
                    {event.short_description}
                  </p>

                  <div className="mt-4 space-y-2 border-t border-white/10 pt-4 text-xs text-slate-400">
                    <p className="flex items-center gap-2">
                      <Calendar className="size-3.5 text-cyan-400 shrink-0" />
                      <span>
                        {event.event_date} · {event.start_time.slice(0, 5)} –{" "}
                        {event.end_time.slice(0, 5)}
                      </span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Users className="size-3.5 text-blue-400 shrink-0" />
                      <span>
                        {event.registered_count}/{event.capacity} registered ·{" "}
                        {event.participation_mode === "team"
                          ? `Team (${event.min_team_size}–${event.max_team_size})`
                          : event.participation_mode === "individual"
                            ? "Individual"
                            : `Individual or Team (${event.min_team_size}–${event.max_team_size})`}
                      </span>
                    </p>
                    <p className="flex items-center gap-2">
                      <MapPin className="size-3.5 text-violet-400 shrink-0" />
                      <span className="truncate">{event.venue}</span>
                    </p>
                  </div>

                  <div className="mt-6 grid grid-cols-2 gap-3">
                    <Link
                      href={`/events/${event.slug}`}
                      className="inline-flex h-10 items-center justify-center rounded-lg border border-white/15 bg-slate-900/70 text-xs font-semibold text-slate-200 hover:border-cyan-400/40 hover:text-white transition"
                    >
                      View Details
                    </Link>
                    <Link
                      href={`/register?event=${event.slug}`}
                      className={`inline-flex h-10 items-center justify-center rounded-lg text-xs font-semibold transition ${
                        isOpen
                          ? "bg-gradient-to-r from-blue-600 to-cyan-500 text-white hover:opacity-95"
                          : "pointer-events-none bg-slate-800 text-slate-500"
                      }`}
                    >
                      {isFull ? "Capacity Full" : isOpen ? "Register Now" : "Closed"}
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
