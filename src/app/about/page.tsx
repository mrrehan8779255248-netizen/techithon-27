import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/site-header";
import { Footer } from "@/components/layout/footer";
import { AboutFestivalSection } from "@/components/homepage/about-festival-section";
import { AboutUniversitySection } from "@/components/homepage/about-university-section";
import { WhyParticipateSection } from "@/components/homepage/why-participate-section";
import { getSiteSettings } from "@/lib/services/festival-data";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Calendar, MapPin } from "lucide-react";

export const metadata: Metadata = {
  title: "About TECHITHON'27 & Atharva University",
  description:
    "Learn about TECHITHON'27 — the annual technology festival organized by Atharva University, Mumbai, Maharashtra, India.",
};

export default async function AboutPage() {
  const settings = await getSiteSettings();

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        <section className="minimal-grid-bg border-b border-[#E5E7EB] py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-5">
            <Badge
              variant="outline"
              className="rounded border-[#CBD5E1] bg-[#FFFFFF] text-[#172554] font-mono text-[11px]"
            >
              ATHARVA UNIVERSITY · MUMBAI
            </Badge>
            <h1 className="font-heading text-4xl font-bold text-[#172554] sm:text-5xl">
              About TECHITHON&apos;27
            </h1>
            <p className="max-w-3xl text-base leading-relaxed text-[#475569] sm:text-lg">
              {settings.festival_info.tagline} — Explore how Atharva University&apos;s annual
              technology festival connects coding, AI, robotics, hardware, and software engineering
              on one unified platform.
            </p>
            <div className="flex flex-wrap gap-3 pt-1 text-xs text-[#64748B]">
              <span className="inline-flex items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-1.5 font-medium text-[#172554]">
                <Calendar className="size-3.5 text-[#172554]" aria-hidden="true" />
                {settings.festival_info.date_display}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-1.5 font-medium text-[#172554]">
                <MapPin className="size-3.5 text-[#172554]" aria-hidden="true" />
                {settings.festival_info.venue}
              </span>
            </div>
            <div className="pt-2">
              <Link
                href="/register"
                className="inline-flex h-11 items-center gap-2 rounded-md bg-[#172554] px-5 text-sm font-semibold text-[#FFFFFF] hover:bg-[#172554]/90 transition"
              >
                Register for TECHITHON&apos;27
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        <AboutFestivalSection />
        <AboutUniversitySection university={settings.university_info} />
        <WhyParticipateSection />
      </main>
      <Footer contact={settings.contact_info} university={settings.university_info} />
    </div>
  );
}
