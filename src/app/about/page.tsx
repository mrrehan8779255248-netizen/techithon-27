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
      <main className="flex-1">
        <section className="tech-grid-bg border-b border-white/10 py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-5">
            <Badge
              variant="outline"
              className="border-cyan-500/40 bg-cyan-500/10 text-cyan-300 font-mono text-xs"
            >
              ATHARVA UNIVERSITY · MUMBAI
            </Badge>
            <h1 className="font-heading text-4xl font-bold text-white sm:text-5xl">
              About{" "}
              <span className="bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                TECHITHON&apos;27
              </span>
            </h1>
            <p className="max-w-3xl text-base text-slate-300 leading-relaxed sm:text-lg">
              {settings.festival_info.tagline} — Explore how Atharva University&apos;s annual
              technology festival brings together coding, AI, robotics, hardware, and startup
              innovation onto a unified digital and campus platform.
            </p>
            <div className="flex flex-wrap gap-4 pt-2 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-slate-900/60 px-3 py-1.5">
                <Calendar className="size-3.5 text-cyan-400" />
                {settings.festival_info.date_display}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-slate-900/60 px-3 py-1.5">
                <MapPin className="size-3.5 text-blue-400" />
                {settings.festival_info.venue}
              </span>
            </div>
            <div className="pt-2">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white"
              >
                Register for TECHITHON&apos;27
                <ArrowRight className="size-4" />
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
