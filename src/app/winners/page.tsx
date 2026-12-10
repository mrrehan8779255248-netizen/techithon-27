import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/site-header";
import { Footer } from "@/components/layout/footer";
import { WinnersPodium } from "@/components/winners/winners-podium";
import { getEvents, getSiteSettings } from "@/lib/services/festival-data";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Official Winners & Results",
  description:
    "Official verified competition winners, podium rankings, and prize announcements for TECHITHON'27 at Atharva University.",
};

export default async function WinnersPage() {
  const [settings, events] = await Promise.all([
    getSiteSettings(),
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
              className="rounded border-blue-200 bg-blue-50 text-[#1E40AF] font-mono text-[11px]"
            >
              OFFICIAL PODIUM
            </Badge>
            <h1 className="font-heading text-4xl font-bold text-[#172554] sm:text-5xl">
              Winners &amp; Official Results
            </h1>
            <p className="max-w-2xl text-sm text-[#64748B] sm:text-base">
              Official competition standings and winner announcements for TECHITHON&apos;27 at
              Atharva University, Mumbai.
            </p>
          </div>
        </section>

        <section className="bg-[#F8FAFC] py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <WinnersPodium events={events} />
          </div>
        </section>
      </main>
      <Footer contact={settings.contact_info} university={settings.university_info} />
    </div>
  );
}
