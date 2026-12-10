import { SiteHeader } from "@/components/layout/site-header";
import { Footer } from "@/components/layout/footer";
import { HeroSection } from "@/components/homepage/hero-section";
import { CountdownSection } from "@/components/homepage/countdown-section";
import { AboutFestivalSection } from "@/components/homepage/about-festival-section";
import { AboutUniversitySection } from "@/components/homepage/about-university-section";
import { FeaturedEventsSection } from "@/components/homepage/featured-events-section";
import { WhyParticipateSection } from "@/components/homepage/why-participate-section";
import { InteractivePreviewSection } from "@/components/homepage/interactive-preview-section";
import { HighlightsSection } from "@/components/homepage/highlights-section";
import { SponsorsSection } from "@/components/homepage/sponsors-section";
import {
  getActiveGames,
  getActiveSponsors,
  getApprovedGallery,
  getEvents,
  getLeaderboardEntries,
  getSiteSettings,
} from "@/lib/services/festival-data";

export default async function HomePage() {
  const [settings, featuredEvents, games, topLeaderboard, gallery, sponsors] =
    await Promise.all([
      getSiteSettings(),
      getEvents({ featuredOnly: true }),
      getActiveGames(),
      getLeaderboardEntries("overall", 5),
      getApprovedGallery(),
      getActiveSponsors(),
    ]);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        <HeroSection
          festival={settings.festival_info}
          featuredEvents={featuredEvents}
        />
        <CountdownSection festival={settings.festival_info} />
        <AboutFestivalSection />
        <AboutUniversitySection university={settings.university_info} />
        <FeaturedEventsSection events={featuredEvents} />
        <WhyParticipateSection />
        <InteractivePreviewSection games={games} topLeaderboard={topLeaderboard} />
        <HighlightsSection items={gallery} />
        <SponsorsSection sponsors={sponsors} />
      </main>
      <Footer contact={settings.contact_info} university={settings.university_info} />
    </div>
  );
}
