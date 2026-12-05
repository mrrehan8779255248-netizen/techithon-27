import Link from "next/link";
import { ArrowRight, Calendar, Users, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import type { EventWithCategory } from "@/lib/services/festival-data";

export function FeaturedEventsSection({
  events,
}: {
  events: EventWithCategory[];
}) {
  return (
    <section id="events" className="border-b border-[#E5E7EB] bg-[#FFFFFF] py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#64748B]">
              03 · Featured Competitions
            </p>
            <h2 className="font-heading text-3xl font-bold text-[#172554] sm:text-4xl">
              Flagship Technical Tracks
            </h2>
            <p className="max-w-2xl text-sm text-[#64748B] sm:text-base">
              Choose your track across algorithmic sprints, AI engineering, autonomous robotics,
              and full-stack software development.
            </p>
          </div>
          <Link
            href="/events"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#172554] underline-offset-4 hover:underline"
          >
            View All Events
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        {events.length === 0 ? (
          <EmptyState
            title="Event tracks are being published"
            description="Technical competitions for TECHITHON'27 will appear here as soon as administrators publish the schedule."
            actionLabel="Explore Registration"
            actionHref="/register"
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {events.map((event) => {
              const isFull = event.registered_count >= event.capacity;
              const isOpen = event.is_registration_open && !isFull;

              return (
                <article
                  key={event.id}
                  className="minimal-card minimal-card-hover flex flex-col overflow-hidden rounded-lg"
                >
                  <div className="relative aspect-[16/9] overflow-hidden border-b border-[#E5E7EB] bg-[#F8FAFC]">
                    <img
                      src={event.banner_url || "/images/events/coding.svg"}
                      alt={event.title}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute top-3 left-3 flex gap-2">
                      {event.category && (
                        <Badge className="rounded border border-[#CBD5E1] bg-[#FFFFFF]/95 text-[#172554] font-mono text-[10px]">
                          {event.category.name}
                        </Badge>
                      )}
                    </div>
                    <div className="absolute top-3 right-3">
                      <Badge
                        variant="outline"
                        className={
                          isOpen
                            ? "rounded border-[#172554] bg-[#172554] text-[#FFFFFF] text-[10px]"
                            : "rounded border-[#CBD5E1] bg-[#FFFFFF] text-[#64748B] text-[10px]"
                        }
                      >
                        {isFull ? "Full" : isOpen ? "Open" : "Closed"}
                      </Badge>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="font-heading text-lg font-bold text-[#172554] line-clamp-1">
                      {event.title}
                    </h3>
                    <p className="mt-2 flex-1 text-xs leading-relaxed text-[#64748B] line-clamp-3">
                      {event.short_description}
                    </p>

                    <div className="mt-4 space-y-1.5 border-t border-[#E5E7EB] pt-3 text-[11px] text-[#64748B]">
                      <p className="flex items-center gap-1.5">
                        <Calendar className="size-3.5 text-[#172554] shrink-0" aria-hidden="true" />
                        <span>
                          {event.event_date} · {event.start_time.slice(0, 5)}
                        </span>
                      </p>
                      <p className="flex items-center gap-1.5">
                        <Users className="size-3.5 text-[#172554] shrink-0" aria-hidden="true" />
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
                        <MapPin className="size-3.5 text-[#172554] shrink-0" aria-hidden="true" />
                        <span className="truncate">{event.venue}</span>
                      </p>
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-2">
                      <Link
                        href={`/events/${event.slug}`}
                        className="inline-flex h-9 items-center justify-center rounded-md border border-[#CBD5E1] bg-[#FFFFFF] text-xs font-medium text-[#172554] hover:border-[#172554] hover:bg-[#F8FAFC] transition"
                      >
                        Details
                      </Link>
                      <Link
                        href={`/register?event=${event.slug}`}
                        className={`inline-flex h-9 items-center justify-center rounded-md text-xs font-semibold transition ${
                          isOpen
                            ? "bg-[#172554] text-[#FFFFFF] hover:bg-[#172554]/90"
                            : "pointer-events-none bg-[#E5E7EB] text-[#64748B]"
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
        )}
      </div>
    </section>
  );
}
