import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/site-header";
import { Footer } from "@/components/layout/footer";
import { EventsCatalog } from "@/components/events/events-catalog";
import {
  getEventCategories,
  getEvents,
  getSiteSettings,
} from "@/lib/services/festival-data";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Technical Events & Competitions",
  description:
    "Explore coding sprints, AI hackathons, autonomous robotics, web engineering, electronics, startup pitches, esports, and technical quizzes at TECHITHON'27.",
};

export default async function EventsPage() {
  const [settings, categories, events] = await Promise.all([
    getSiteSettings(),
    getEventCategories(),
    getEvents(),
  ]);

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
              COMPETITION DIRECTORY
            </Badge>
            <h1 className="font-heading text-4xl font-bold text-[#172554] sm:text-5xl">
              Technical Events &amp; Competitions
            </h1>
            <p className="max-w-2xl text-sm text-[#64748B] sm:text-base">
              Browse all tracks at TECHITHON&apos;27. Filter by category or participation mode and
              register directly with your Google-verified pass.
            </p>
          </div>
        </section>

        <section className="bg-[#F8FAFC] py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <EventsCatalog events={events} categories={categories} />
          </div>
        </section>
      </main>
      <Footer contact={settings.contact_info} university={settings.university_info} />
    </div>
  );
}
