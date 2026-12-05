import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/site-header";
import { Footer } from "@/components/layout/footer";
import { WinnersPodium } from "@/components/winners/winners-podium";
import {
  getEvents,
  getPublishedWinners,
  getSiteSettings,
} from "@/lib/services/festival-data";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Official Winners & Results",
  description:
    "Official verified competition winners, podium rankings, and prize announcements for TECHITHON'27 at Atharva University.",
};

export default async function WinnersPage() {
  const [settings, winners, events] = await Promise.all([
    getSiteSettings(),
    getPublishedWinners(),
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
              className="border-amber-400/40 bg-amber-500/10 text-amber-300 font-mono text-xs"
            >
              OFFICIAL PODIUM
            </Badge>
            <h1 className="font-heading text-4xl font-bold text-white sm:text-5xl">
              Winners &amp; Official Results
            </h1>
            <p className="max-w-2xl text-sm text-slate-400 sm:text-base">
              Verified first, second, and third place laureates published directly by the
              TECHITHON&apos;27 Results Committee.
            </p>
          </div>
        </section>

        <section className="py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <WinnersPodium winners={winners} events={events} />
          </div>
        </section>
      </main>
      <Footer contact={settings.contact_info} university={settings.university_info} />
    </div>
  );
}
