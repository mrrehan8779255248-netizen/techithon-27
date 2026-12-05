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
      <main className="flex-1">
        <section className="tech-grid-bg border-b border-white/10 py-14 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-3">
            <Badge
              variant="outline"
              className="border-cyan-500/40 bg-cyan-500/10 text-cyan-300 font-mono text-xs"
            >
              COMPETITION DIRECTORY
            </Badge>
            <h1 className="font-heading text-4xl font-bold text-white sm:text-5xl">
              Technical Events &amp; Competitions
            </h1>
            <p className="max-w-2xl text-sm text-slate-400 sm:text-base">
              Browse all tracks at TECHITHON&apos;27. Filter by category or participation mode and
              register directly with your Google-verified pass.
            </p>
          </div>
        </section>

        <section className="py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <EventsCatalog events={events} categories={categories} />
          </div>
        </section>
      </main>
      <Footer contact={settings.contact_info} university={settings.university_info} />
    </div>
  );
}
