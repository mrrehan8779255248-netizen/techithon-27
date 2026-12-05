import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/layout/site-header";
import { Footer } from "@/components/layout/footer";
import { LoadingState } from "@/components/ui/loading-state";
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
    <div className="minimal-card overflow-hidden rounded-lg bg-[#FFFFFF]">
      <div className="border-b border-[#E5E7EB] bg-[#F8FAFC]">
        <div className="relative aspect-[21/9] w-full overflow-hidden border-b border-[#E5E7EB]">
          <img
            src={event.banner_url || "/images/events/coding.svg"}
            alt={event.title}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="flex flex-col gap-4 p-6 sm:p-8 sm:flex-row sm:items-end sm:justify-between bg-[#FFFFFF]">
          <div className="space-y-2.5">
            <div className="flex flex-wrap gap-2">
              {event.category && (
                <Badge
                  variant="outline"
                  className="rounded border-[#CBD5E1] bg-[#F8FAFC] text-[#172554] font-mono text-xs"
                >
                  {event.category.name}
                </Badge>
              )}
              <Badge
                variant="outline"
                className={
                  isOpen
                    ? "rounded border-[#172554] bg-[#172554] text-[#FFFFFF]"
                    : "rounded border-[#CBD5E1] bg-[#F8FAFC] text-[#64748B]"
                }
              >
                {isFull
                  ? "Capacity Full"
                  : isOpen
                    ? "Registration Open"
                    : "Registration Closed"}
              </Badge>
            </div>
            <h1 className="font-heading text-3xl font-bold text-[#172554] sm:text-4xl">
              {event.title}
            </h1>
          </div>

          {isOpen && (
            <Link
              href={`/register?event=${event.slug}`}
              className="inline-flex h-11 shrink-0 items-center gap-2 rounded-md bg-[#172554] px-6 text-sm font-semibold text-[#FFFFFF] hover:bg-[#172554]/90 transition"
            >
              Register for Event
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>

      <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-8">
          <section className="space-y-2.5">
            <h2 className="font-heading text-xl font-bold text-[#172554]">Overview</h2>
            <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
              {event.description}
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-xl font-bold text-[#172554] flex items-center gap-2">
              <ShieldAlert className="size-5 text-[#172554]" aria-hidden="true" />
              Rules &amp; Regulations
            </h2>
            <div className="rounded-md border border-[#E5E7EB] bg-[#F8FAFC] p-5 text-sm text-[#475569] whitespace-pre-line leading-relaxed">
              {event.rules}
            </div>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-heading text-xl font-bold text-[#172554] flex items-center gap-2">
              <UserCheck className="size-5 text-[#172554]" aria-hidden="true" />
              Eligibility
            </h2>
            <p className="text-sm text-[#475569] leading-relaxed">{event.eligibility}</p>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-xl font-bold text-[#172554] flex items-center gap-2">
              <Trophy className="size-5 text-[#172554]" aria-hidden="true" />
              Prizes &amp; Recognition
            </h2>
            <div className="grid gap-3 sm:grid-cols-3">
              {Object.entries(prizes).map(([place, reward]) => (
                <div
                  key={place}
                  className="rounded-md border border-[#E5E7EB] bg-[#F8FAFC] p-4"
                >
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[#64748B]">
                    {place} place
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#172554]">{reward}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside className="lg:col-span-4 space-y-5">
          <div className="rounded-md border border-[#E5E7EB] bg-[#F8FAFC] p-5 space-y-4 text-sm">
            <h3 className="font-heading text-base font-bold text-[#172554]">Event Logistics</h3>
            <div className="space-y-3 text-[#64748B] text-xs sm:text-sm">
              <p className="flex items-start gap-2.5">
                <Calendar className="size-4 text-[#172554] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong className="text-[#172554] block">Date</strong>
                  {event.event_date}
                </span>
              </p>
              <p className="flex items-start gap-2.5">
                <Clock className="size-4 text-[#172554] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong className="text-[#172554] block">Timing</strong>
                  {event.start_time.slice(0, 5)} – {event.end_time.slice(0, 5)} IST
                </span>
              </p>
              <p className="flex items-start gap-2.5">
                <MapPin className="size-4 text-[#172554] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong className="text-[#172554] block">Venue</strong>
                  {event.venue}
                </span>
              </p>
              <p className="flex items-start gap-2.5">
                <Users className="size-4 text-[#172554] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong className="text-[#172554] block">Team Size</strong>
                  {event.participation_mode === "individual"
                    ? "Individual only (1 participant)"
                    : event.participation_mode === "team"
                      ? `Team (${event.min_team_size}–${event.max_team_size} members)`
                      : `Individual or Team (${event.min_team_size}–${event.max_team_size} members)`}
                </span>
              </p>
              <p className="flex items-start gap-2.5">
                <Building2 className="size-4 text-[#172554] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong className="text-[#172554] block">Organizing Department</strong>
                  {event.organizing_department}
                </span>
              </p>
              <p className="flex items-start gap-2.5">
                <Mail className="size-4 text-[#172554] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong className="text-[#172554] block">Contact Person</strong>
                  {event.contact_person}
                  {event.contact_email ? ` (${event.contact_email})` : ""}
                </span>
              </p>
            </div>

            <div className="border-t border-[#E5E7EB] pt-4 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#64748B]">Seat Occupancy</span>
                <span className="font-mono font-semibold text-[#172554]">
                  {event.registered_count} / {event.capacity}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#E5E7EB]">
                <div
                  className="h-full rounded-full bg-[#172554]"
                  style={{ width: `${capacityPct}%` }}
                />
              </div>
              <p className="text-[11px] text-[#64748B]">
                Deadline:{" "}
                {new Date(event.registration_deadline).toLocaleString("en-IN", {
                  timeZone: "Asia/Kolkata",
                })}
              </p>
            </div>

            {isOpen ? (
              <Link
                href={`/register?event=${event.slug}`}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[#172554] text-sm font-semibold text-[#FFFFFF] hover:bg-[#172554]/90 transition"
              >
                Register Now
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            ) : (
              <div className="rounded-md border border-[#CBD5E1] bg-[#FFFFFF] p-3 text-center text-xs text-[#64748B]">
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
      <main id="main-content" tabIndex={-1} className="flex-1 bg-[#F8FAFC] py-10 sm:py-14 outline-none">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-8">
          <Link
            href="/events"
            className="inline-flex items-center gap-2 text-xs font-medium text-[#64748B] hover:text-[#172554] transition"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Back to All Events
          </Link>

          <Suspense
            fallback={<LoadingState title="Loading event details..." rows={6} />}
          >
            <EventDetailContent params={props.params} />
          </Suspense>
        </div>
      </main>
      <Footer contact={settings.contact_info} university={settings.university_info} />
    </div>
  );
}
