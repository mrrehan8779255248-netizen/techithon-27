import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/site-header";
import { Footer } from "@/components/layout/footer";
import { getEventSchedules, getSiteSettings } from "@/lib/services/festival-data";
import { Badge } from "@/components/ui/badge";
import { Clock, MapPin, ArrowUpRight } from "lucide-react";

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
      <main className="flex-1">
        <section className="tech-grid-bg border-b border-white/10 py-14 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-3">
            <Badge
              variant="outline"
              className="border-cyan-500/40 bg-cyan-500/10 text-cyan-300 font-mono text-xs"
            >
              3-DAY FESTIVAL TIMELINE
            </Badge>
            <h1 className="font-heading text-4xl font-bold text-white sm:text-5xl">
              TECHITHON&apos;27 Schedule
            </h1>
            <p className="max-w-2xl text-sm text-slate-400 sm:text-base">
              {settings.festival_info.date_display} · {settings.festival_info.venue}
            </p>
          </div>
        </section>

        <section className="py-14">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-12">
            {days.map((day) => (
              <div key={day} className="space-y-5">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-9 items-center rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-4 font-mono text-xs font-bold uppercase tracking-widest text-white">
                    Day 0{day}
                  </span>
                  <div className="h-px flex-1 bg-white/10" />
                </div>

                <div className="space-y-4">
                  {byDay[day].map((slot) => {
                    const start = new Date(slot.start_time);
                    const end = new Date(slot.end_time);
                    return (
                      <div
                        key={slot.id}
                        className="glass-panel glass-panel-hover flex flex-col justify-between gap-4 rounded-xl p-5 sm:flex-row sm:items-center"
                      >
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            {slot.stage && (
                              <Badge
                                variant="outline"
                                className="border-violet-400/35 bg-violet-500/10 text-violet-300 font-mono text-[10px]"
                              >
                                {slot.stage}
                              </Badge>
                            )}
                            <span className="inline-flex items-center gap-1 font-mono text-xs text-cyan-400">
                              <Clock className="size-3.5" />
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
                          <h2 className="font-heading text-lg font-bold text-white">
                            {slot.title}
                          </h2>
                          {slot.description && (
                            <p className="text-xs text-slate-400">{slot.description}</p>
                          )}
                          <p className="flex items-center gap-1.5 text-xs text-slate-400 pt-1">
                            <MapPin className="size-3.5 text-cyan-400" />
                            {slot.venue}
                          </p>
                        </div>

                        {slot.event && (
                          <Link
                            href={`/events/${slot.event.slug}`}
                            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-white/15 bg-slate-900/70 px-4 py-2 text-xs font-semibold text-cyan-300 hover:border-cyan-400/50 transition"
                          >
                            Event Details
                            <ArrowUpRight className="size-3.5" />
                          </Link>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
      <Footer contact={settings.contact_info} university={settings.university_info} />
    </div>
  );
}
