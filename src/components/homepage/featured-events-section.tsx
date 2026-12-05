import Link from "next/link";
import { ArrowRight, Calendar, Users, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { EventWithCategory } from "@/lib/services/festival-data";

export function FeaturedEventsSection({
  events,
}: {
  events: EventWithCategory[];
}) {
  return (
    <section id="events" className="border-b border-white/10 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-cyan-400">
              03 // Featured Competitions
            </p>
            <h2 className="font-heading text-3xl font-bold text-white sm:text-4xl">
              Flagship Technical Tracks
            </h2>
            <p className="max-w-2xl text-sm text-slate-400 sm:text-base">
              Choose your arena — from algorithmic sprints and 24-hour AI hackathons to autonomous
              robotics and full-stack product builds.
            </p>
          </div>
          <Link
            href="/events"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-400 hover:text-cyan-300 transition"
          >
            View All Events
            <ArrowRight className="size-4" />
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {events.map((event) => {
            const isFull = event.registered_count >= event.capacity;
            const isOpen = event.is_registration_open && !isFull;

            return (
              <article
                key={event.id}
                className="glass-panel glass-panel-hover flex flex-col overflow-hidden rounded-xl"
              >
                <div className="relative aspect-[16/9] overflow-hidden border-b border-white/10 bg-[#040814]">
                  <img
                    src={event.banner_url || "/images/events/coding.svg"}
                    alt={event.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                  <div className="absolute top-3 left-3 flex gap-2">
                    {event.category && (
                      <Badge className="border border-cyan-400/30 bg-[#040814]/85 text-cyan-300 backdrop-blur">
                        {event.category.name}
                      </Badge>
                    )}
                  </div>
                  <div className="absolute top-3 right-3">
                    <Badge
                      variant="outline"
                      className={
                        isOpen
                          ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-300 backdrop-blur"
                          : "border-amber-400/40 bg-amber-500/15 text-amber-300 backdrop-blur"
                      }
                    >
                      {isFull ? "Full" : isOpen ? "Open" : "Closed"}
                    </Badge>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-heading text-lg font-bold text-white line-clamp-1">
                    {event.title}
                  </h3>
                  <p className="mt-2 flex-1 text-xs text-slate-400 leading-relaxed line-clamp-3">
                    {event.short_description}
                  </p>

                  <div className="mt-4 space-y-1.5 border-t border-white/10 pt-3 text-[11px] text-slate-400">
                    <p className="flex items-center gap-1.5">
                      <Calendar className="size-3.5 text-cyan-400 shrink-0" />
                      <span>
                        {event.event_date} · {event.start_time.slice(0, 5)}
                      </span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Users className="size-3.5 text-blue-400 shrink-0" />
                      <span>
                        {event.registered_count}/{event.capacity} seats ·{" "}
                        {event.participation_mode === "team"
                          ? `Team (${event.min_team_size}-${event.max_team_size})`
                          : event.participation_mode === "individual"
                            ? "Solo"
                            : `Solo / Team (${event.max_team_size})`}
                      </span>
                    </p>
                    <p className="flex items-center gap-1.5 truncate">
                      <MapPin className="size-3.5 text-violet-400 shrink-0" />
                      <span className="truncate">{event.venue}</span>
                    </p>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-2">
                    <Link
                      href={`/events/${event.slug}`}
                      className="inline-flex h-9 items-center justify-center rounded-lg border border-white/15 bg-slate-900/70 text-xs font-medium text-slate-200 hover:border-cyan-400/40 hover:text-white transition"
                    >
                      View Details
                    </Link>
                    <Link
                      href={`/register?event=${event.slug}`}
                      className={`inline-flex h-9 items-center justify-center rounded-lg text-xs font-semibold transition ${
                        isOpen
                          ? "bg-gradient-to-r from-blue-600 to-cyan-500 text-white hover:opacity-95"
                          : "pointer-events-none bg-slate-800 text-slate-500"
                      }`}
                    >
                      Register
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
