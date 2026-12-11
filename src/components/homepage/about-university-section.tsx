import Link from "next/link";
import { ArrowUpRight, CheckCircle2, ExternalLink, GraduationCap } from "lucide-react";
import type { UniversityInfoSetting } from "@/lib/services/festival-data";

export function AboutUniversitySection({
  university,
}: {
  university: UniversityInfoSetting;
}) {
  return (
    <section className="border-b border-[#E5E7EB] bg-[#F8FAFC] py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="minimal-card rounded-lg bg-[#FFFFFF] p-8 sm:p-12">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-block rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] px-4 py-3">
                <img
                  src="/images/logos/atharva-university-logo.png"
                  alt={`${university.name} Official Logo`}
                  width={360}
                  height={130}
                  className="h-14 sm:h-16 w-auto object-contain"
                />
              </div>

              <div>
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#64748B]">
                  02 · Host Institution
                </p>
                <h2 className="mt-1 font-heading text-2xl font-bold text-[#172554] sm:text-3xl">
                  {university.name}, Mumbai
                </h2>
              </div>

              <p className="text-sm font-semibold text-[#172554]">
                {university.tagline}
              </p>

              <p className="text-base leading-relaxed text-[#475569]">
                {university.description}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/university"
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#172554] px-4 py-2.5 text-sm font-semibold text-[#FFFFFF] hover:bg-[#172554]/90 transition"
                >
                  <GraduationCap className="size-4" aria-hidden="true" />
                  University Overview
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </Link>
                <a
                  href={university.website_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-4 py-2.5 text-sm font-semibold text-[#172554] hover:border-[#172554] transition"
                >
                  Official Website
                  <ExternalLink className="size-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-3.5 rounded-md border border-[#E5E7EB] bg-[#F8FAFC] p-6">
              <p className="font-mono text-xs uppercase tracking-wider text-[#64748B]">
                Academic &amp; Innovation Ecosystem
              </p>
              <ul className="space-y-3">
                {university.highlights.map((point) => (
                  <li key={point} className="flex items-start gap-2.5 text-sm text-[#172554]">
                    <CheckCircle2 className="size-4 text-[#172554] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
