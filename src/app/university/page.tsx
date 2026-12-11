import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/site-header";
import { Footer } from "@/components/layout/footer";
import { getSiteSettings } from "@/lib/services/festival-data";
import { Badge } from "@/components/ui/badge";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ExternalLink,
  GraduationCap,
  MapPin,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Atharva University, Mumbai | Host Institution",
  description:
    "Explore Atharva University, Mumbai — host institution of TECHITHON'27, fostering engineering education, research, and student innovation.",
};

export default async function UniversityPage() {
  const settings = await getSiteSettings();
  const { university_info: university, contact_info: contact, festival_info: festival } =
    settings;

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        <section className="minimal-grid-bg border-b border-[#E5E7EB] py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="space-y-5">
              <div className="inline-block rounded-xl border border-[#E5E7EB] bg-[#FFFFFF] px-5 py-3.5 shadow-sm">
                <img
                  src="/images/logos/atharva-university-logo.png"
                  alt={`${university.name} Official Logo`}
                  width={420}
                  height={152}
                  className="h-16 sm:h-20 w-auto object-contain"
                />
              </div>
              <div>
                <Badge
                  variant="outline"
                  className="rounded border-[#CBD5E1] bg-[#FFFFFF] text-[#172554] font-mono text-[11px] uppercase"
                >
                  HOST INSTITUTION
                </Badge>
                <h1 className="mt-2 font-heading text-4xl font-bold text-[#172554] sm:text-5xl">
                  {university.name}
                </h1>
              </div>
            </div>

            <p className="max-w-3xl text-lg font-medium text-[#172554]">
              {university.tagline}
            </p>
            <p className="max-w-3xl text-base leading-relaxed text-[#475569]">
              {university.description}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href={university.website_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-md bg-[#172554] px-5 text-sm font-semibold text-[#FFFFFF] hover:bg-[#172554]/90 transition"
              >
                <GraduationCap className="size-4" aria-hidden="true" />
                Visit Official University Portal
                <ExternalLink className="size-3.5" aria-hidden="true" />
              </a>
              <Link
                href="/events"
                className="inline-flex h-11 items-center gap-2 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-5 text-sm font-semibold text-[#172554] hover:border-[#172554] transition"
              >
                Explore Festival Events
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        <section className="border-b border-[#E5E7EB] bg-[#F8FAFC] py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7 minimal-card rounded-lg bg-[#FFFFFF] p-8 space-y-5">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#64748B]">
                Campus &amp; Innovation Ecosystem
              </p>
              <h2 className="font-heading text-2xl font-bold text-[#172554]">
                Why Atharva University Hosts TECHITHON&apos;27
              </h2>
              <p className="text-sm leading-relaxed text-[#475569]">
                TECHITHON&apos;27 extends classroom theory into practical product engineering,
                robotics fabrication, cybersecurity, and collaborative problem-solving across campus
                venues in Mumbai.
              </p>
              <ul className="space-y-3 pt-2">
                {university.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-[#172554]">
                    <CheckCircle2
                      className="size-4 text-[#172554] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <aside className="lg:col-span-5 minimal-card rounded-lg bg-[#FFFFFF] p-8 space-y-5">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#64748B]">
                Campus &amp; Festival Venue
              </p>
              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3 border-b border-[#E5E7EB] pb-4">
                  <Building2 className="size-4 text-[#172554] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-[#172554]">Institution</p>
                    <p className="text-[#64748B]">
                      {university.name} · {university.location}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 border-b border-[#E5E7EB] pb-4">
                  <MapPin className="size-4 text-[#172554] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-[#172554]">Festival Venue</p>
                    <p className="text-[#64748B]">{festival.venue}</p>
                  </div>
                </div>
                <div className="pt-1">
                  <Link
                    href="/register"
                    className="inline-flex w-full h-10 items-center justify-center gap-2 rounded-md bg-[#172554] text-xs font-semibold text-[#FFFFFF] hover:bg-[#172554]/90 transition"
                  >
                    Register for TECHITHON&apos;27
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        </section>
      </main>
      <Footer contact={contact} university={university} />
    </div>
  );
}
