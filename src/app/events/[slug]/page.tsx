import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/layout/site-header";
import { Footer } from "@/components/layout/footer";
import {
  getEventBySlug,
  getEvents,
  getSiteSettings,
} from "@/lib/services/festival-data";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Calendar,
  Clock,
  Mail,
  MapPin,
  ShieldAlert,
  Trophy,
  UserCheck,
  Users,
} from "lucide-react";

export async function generateStaticParams() {
  const events = await getEvents();
  return events.map((event) => ({ slug: event.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event) return { title: "Event Not Found" };
  return {
    title: event.title,
    description: event.short_description,
  };
}

async function EventDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const event = await getEventBySlug(slug);

  if (!event) {
    notFound();
  }

  const isFull = event.registered_count >= event.capacity;
  const isOpen = event.is_registration_open && !isFull;
  const prizes = (event.prize_details ?? {}) as Record<string, string>;
  const capacityPct = Math.min(
    100,
    Math.round((event.registered_count / Math.max(1, event.capacity)) * 100)
  );

  return (
    <div className="glass-panel overflow-hidden rounded-2xl">
      <div className="relative aspect-[21/9] w-full border-b border-white/10 bg-[#040814]">
        <img
          src={event.banner_url || "/images/events/coding.svg"}
          alt={event.title}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#040814] via-[#040814]/40 to-transparent" />
        <div className="absolute bottom-6 left-6 right-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap gap-2">
              {event.category && (
                <Badge className="border border-cyan-400/40 bg-cyan-500/15 text-cyan-200">
                  {event.category.name}
                </Badge>
              )}
              <Badge
                variant="outline"
                className={
                  isOpen
                    ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-300"
                    : "border-amber-400/40 bg-amber-500/15 text-amber-300"
                }
              >
                {isFull
                  ? "Capacity Full"
                  : isOpen
                    ? "Registration Open"
                    : "Registration Closed"}
              </Badge>
            </div>
            <h1 className="font-heading text-3xl font-bold text-white sm:text-4xl">
              {event.title}
            </h1>
          </div>

          {isOpen && (
            <Link
              href={`/register?event=${event.slug}`}
              className="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-6 text-sm font-semibold text-white shadow-lg shadow-cyan-500/25 hover:opacity-95"
            >
              Register for Event
              <ArrowRight className="size-4" />
            </Link>
          )}
        </div>
      </div>

      <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-8">
          <section className="space-y-2.5">
            <h2 className="font-heading text-xl font-bold text-white">Overview</h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              {event.description}
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-xl font-bold text-white flex items-center gap-2">
              <ShieldAlert className="size-5 text-cyan-400" />
              Rules &amp; Regulations
            </h2>
            <div className="rounded-xl border border-white/10 bg-[#040814]/80 p-5 text-sm text-slate-300 whitespace-pre-line leading-relaxed">
              {event.rules}
            </div>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-heading text-xl font-bold text-white flex items-center gap-2">
              <UserCheck className="size-5 text-blue-400" />
              Eligibility
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">{event.eligibility}</p>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-xl font-bold text-white flex items-center gap-2">
              <Trophy className="size-5 text-amber-400" />
              Prizes &amp; Recognition
            </h2>
            <div className="grid gap-3 sm:grid-cols-3">
              {Object.entries(prizes).map(([place, reward]) => (
                <div
                  key={place}
                  className="rounded-xl border border-white/10 bg-[#040814]/80 p-4"
                >
                  <p className="font-mono text-[11px] uppercase tracking-wider text-cyan-400">
                    {place} place
                  </p>
                  <p className="mt-1 text-sm font-medium text-white">{reward}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside className="lg:col-span-4 space-y-5">
          <div className="rounded-xl border border-white/10 bg-[#040814]/80 p-5 space-y-4 text-sm">
            <h3 className="font-heading text-base font-bold text-white">Event Logistics</h3>
            <div className="space-y-3 text-slate-300 text-xs sm:text-sm">
              <p className="flex items-start gap-2.5">
                <Calendar className="size-4 text-cyan-400 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-white block">Date</strong>
                  {event.event_date}
                </span>
              </p>
              <p className="flex items-start gap-2.5">
                <Clock className="size-4 text-blue-400 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-white block">Timing</strong>
                  {event.start_time.slice(0, 5)} – {event.end_time.slice(0, 5)} IST
                </span>
              </p>
              <p className="flex items-start gap-2.5">
                <MapPin className="size-4 text-violet-400 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-white block">Venue</strong>
                  {event.venue}
                </span>
              </p>
              <p className="flex items-start gap-2.5">
                <Users className="size-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-white block">Team Size</strong>
                  {event.participation_mode === "individual"
                    ? "Individual only (1 participant)"
                    : event.participation_mode === "team"
                      ? `Team (${event.min_team_size}–${event.max_team_size} members)`
                      : `Individual or Team (${event.min_team_size}–${event.max_team_size} members)`}
                </span>
              </p>
              <p className="flex items-start gap-2.5">
                <Building2 className="size-4 text-cyan-400 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-white block">Organizing Department</strong>
                  {event.organizing_department}
                </span>
              </p>
              <p className="flex items-start gap-2.5">
                <Mail className="size-4 text-blue-400 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-white block">Contact Person</strong>
                  {event.contact_person}
                  {event.contact_email ? ` (${event.contact_email})` : ""}
                </span>
              </p>
            </div>

            <div className="border-t border-white/10 pt-4 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Seat Occupancy</span>
                <span className="font-mono text-cyan-300">
                  {event.registered_count} / {event.capacity}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400"
                  style={{ width: `${capacityPct}%` }}
                />
              </div>
              <p className="text-[11px] text-slate-500">
                Deadline:{" "}
                {new Date(event.registration_deadline).toLocaleString("en-IN", {
                  timeZone: "Asia/Kolkata",
                })}
              </p>
            </div>

            {isOpen ? (
              <Link
                href={`/register?event=${event.slug}`}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-sm font-semibold text-white hover:opacity-95 transition"
              >
                Register Now
                <ArrowRight className="size-4" />
              </Link>
            ) : (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-center text-xs text-amber-200">
                Registrations are currently closed or capacity has been reached.
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

export default async function EventDetailPage(props: {
  params: Promise<{ slug: string }>;
}) {
  const settings = await getSiteSettings();

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1 py-10 sm:py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-8">
          <Link
            href="/events"
            className="inline-flex items-center gap-2 text-xs font-medium text-slate-400 hover:text-cyan-300 transition"
          >
            <ArrowLeft className="size-3.5" />
            Back to All Events
          </Link>

          <Suspense
            fallback={
              <div className="glass-panel h-[600px] animate-pulse rounded-2xl" />
            }
          >
            <EventDetailContent params={props.params} />
          </Suspense>
        </div>
      </main>
      <Footer contact={settings.contact_info} university={settings.university_info} />
    </div>
  );
}
