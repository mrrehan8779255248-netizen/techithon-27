import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/site-header";
import { Footer } from "@/components/layout/footer";
import { EmptyState } from "@/components/ui/empty-state";
import { getEventSchedules, getSiteSettings } from "@/lib/services/festival-data";
import { Badge } from "@/components/ui/badge";
import { Clock, MapPin, ArrowUpRight, Calendar } from "lucide-react";

export const metadata: Metadata = {
  title: "Festival Schedule",
  description: "Day-by-day event schedule, stage timings, and venue details for TECHITHON'27.",
};

export default async function SchedulePage() {
  const [settings, schedules] = await Promise.all([
    getSiteSettings(),
    getEventSchedules(),
  ]);

  const byDay = schedules.reduce<Record<number, typeof schedules>>((acc, item) => {
    acc[item.day_number] = acc[item.day_number] || [];
    acc[item.day_number].push(item);
    return acc;
  }, {});

  const days = Object.keys(byDay)
    .map(Number)
    .sort((a, b) => a - b);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        <section className="minimal-grid-bg border-b border-[#E5E7EB] py-14 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-3">
            <Badge
              variant="outline"
              className="rounded border-[#CBD5E1] bg-[#FFFFFF] text-[#172554] font-mono text-[11px]"
            >
              FESTIVAL TIMELINE
            </Badge>
            <h1 className="font-heading text-4xl font-bold text-[#172554] sm:text-5xl">
              TECHITHON&apos;27 Schedule
            </h1>
            <p className="max-w-2xl text-sm text-[#64748B] sm:text-base">
              {settings.festival_info.date_display} · {settings.festival_info.venue}
            </p>
          </div>
        </section>

        <section className="bg-[#F8FAFC] py-14">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-12">
            {days.length === 0 ? (
              <EmptyState
                icon={Calendar}
                title="Schedule slots will be published shortly"
                description="Official session timings and venue allocations will appear here once finalized."
                actionLabel="Browse Events"
                actionHref="/events"
              />
            ) : (
              days.map((day) => (
                <div key={day} className="space-y-5">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-8 items-center rounded-md bg-gradient-to-r from-[#172554] to-[#2563EB] px-3.5 font-mono text-xs font-bold uppercase tracking-widest text-[#FFFFFF]">
                      Day 0{day}
                    </span>
                    <div className="h-px flex-1 bg-[#E5E7EB]" />
                  </div>

                  <div className="space-y-4">
                    {byDay[day].map((slot) => {
                      const start = new Date(slot.start_time);
                      const end = new Date(slot.end_time);
                      return (
                        <div
                          key={slot.id}
                          className="minimal-card minimal-card-hover flex flex-col justify-between gap-4 rounded-lg bg-[#FFFFFF] p-5 sm:flex-row sm:items-center"
                        >
                          <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                              {slot.stage && (
                                <Badge
                                  variant="outline"
                                  className="rounded border-blue-200 bg-blue-50 text-[#1E40AF] font-mono text-[10px]"
                                >
                                  {slot.stage}
                                </Badge>
                              )}
                              <span className="inline-flex items-center gap-1 font-mono text-xs font-medium text-[#172554]">
                                <Clock className="size-3.5 text-[#2563EB]" aria-hidden="true" />
                                {start.toLocaleTimeString("en-IN", {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                  timeZone: "Asia/Kolkata",
                                })}{" "}
                                –{" "}
                                {end.toLocaleTimeString("en-IN", {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                  timeZone: "Asia/Kolkata",
                                })}
                              </span>
                            </div>
                            <h2 className="font-heading text-lg font-bold text-[#172554]">
                              {slot.title}
                            </h2>
                            {slot.description && (
                              <p className="text-xs text-[#64748B]">{slot.description}</p>
                            )}
                            <p className="flex items-center gap-1.5 text-xs text-[#64748B] pt-1">
                              <MapPin className="size-3.5 text-[#172554]" aria-hidden="true" />
                              {slot.venue}
                            </p>
                          </div>

                          {slot.event_slug && (
                            <Link
                              href={`/events/${slot.event_slug}`}
                              className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-4 py-2 text-xs font-semibold text-[#172554] hover:border-[#2563EB] hover:text-[#2563EB] transition"
                            >
                              Event Details
                              <ArrowUpRight className="size-3.5" aria-hidden="true" />
                            </Link>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </main>
      <Footer contact={settings.contact_info} university={settings.university_info} />
    </div>
  );
}
