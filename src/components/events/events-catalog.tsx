"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Calendar, MapPin, Search, Users } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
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
      <div className="minimal-card rounded-lg bg-[#FFFFFF] p-5 space-y-4">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#64748B]"
              aria-hidden="true"
            />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search events, categories, or departments..."
              className="h-10 pl-9 bg-[#FFFFFF] border-[#CBD5E1] text-[#172554]"
            />
          </div>

          <div className="flex items-center gap-2">
            {(["all", "individual", "team"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setModeFilter(mode)}
                className={`rounded-md px-3.5 py-2 text-xs font-medium capitalize transition cursor-pointer ${
                  modeFilter === mode
                    ? "bg-[#172554] text-[#FFFFFF]"
                    : "border border-[#CBD5E1] bg-[#FFFFFF] text-[#64748B] hover:text-[#172554] hover:border-[#172554]"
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
            className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
              selectedCategory === "all"
                ? "bg-[#172554] text-[#FFFFFF]"
                : "border border-[#E5E7EB] bg-[#F8FAFC] text-[#64748B] hover:border-[#172554] hover:text-[#172554]"
            }`}
          >
            All Categories ({events.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.slug)}
              className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                selectedCategory === cat.slug
                  ? "bg-[#172554] text-[#FFFFFF]"
                  : "border border-[#E5E7EB] bg-[#F8FAFC] text-[#64748B] hover:border-[#172554] hover:text-[#172554]"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Event Grid */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No matching competitions found"
          description="Try clearing your search filter or selecting another technical track."
          actionLabel="Reset Filters"
          onAction={() => {
            setSearch("");
            setSelectedCategory("all");
            setModeFilter("all");
          }}
        />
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
                className="minimal-card minimal-card-hover flex flex-col overflow-hidden rounded-lg bg-[#FFFFFF]"
              >
                <div className="relative aspect-[16/9] border-b border-[#E5E7EB] bg-[#F8FAFC]">
                  <img
                    src={event.banner_url || "/images/events/coding.svg"}
                    alt={event.title}
                    className="h-full w-full object-cover"
                  />
                  {event.category && (
                    <Badge className="absolute top-3 left-3 rounded border border-[#CBD5E1] bg-[#FFFFFF]/95 text-[#172554] font-mono text-[10px]">
                      {event.category.name}
                    </Badge>
                  )}
                  <Badge
                    variant="outline"
                    className={`absolute top-3 right-3 rounded text-[10px] ${
                      isOpen
                        ? "border-[#172554] bg-[#172554] text-[#FFFFFF]"
                        : "border-[#CBD5E1] bg-[#FFFFFF] text-[#64748B]"
                    }`}
                  >
                    {isFull ? "Full" : isOpen ? "Open" : "Closed"}
                  </Badge>
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <h2 className="font-heading text-xl font-bold text-[#172554]">
                    {event.title}
                  </h2>
                  <p className="mt-2 flex-1 text-sm text-[#64748B] leading-relaxed">
                    {event.short_description}
                  </p>

                  <div className="mt-4 space-y-2 border-t border-[#E5E7EB] pt-4 text-xs text-[#64748B]">
                    <p className="flex items-center gap-2">
                      <Calendar className="size-3.5 text-[#172554] shrink-0" aria-hidden="true" />
                      <span>
                        {event.event_date} · {event.start_time.slice(0, 5)} –{" "}
                        {event.end_time.slice(0, 5)}
                      </span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Users className="size-3.5 text-[#172554] shrink-0" aria-hidden="true" />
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
                      <MapPin className="size-3.5 text-[#172554] shrink-0" aria-hidden="true" />
                      <span className="truncate">{event.venue}</span>
                    </p>
                  </div>

                  <div className="mt-6 grid grid-cols-2 gap-3">
                    <Link
                      href={`/events/${event.slug}`}
                      className="inline-flex h-10 items-center justify-center rounded-md border border-[#CBD5E1] bg-[#FFFFFF] text-xs font-semibold text-[#172554] hover:border-[#172554] hover:bg-[#F8FAFC] transition"
                    >
                      View Details
                    </Link>
                    <Link
                      href={`/register?event=${event.slug}`}
                      className={`inline-flex h-10 items-center justify-center rounded-md text-xs font-semibold transition ${
                        isOpen
                          ? "bg-[#172554] text-[#FFFFFF] hover:bg-[#172554]/90"
                          : "pointer-events-none bg-[#E5E7EB] text-[#64748B]"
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
