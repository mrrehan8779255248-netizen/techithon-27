import { CheckCircle2, ExternalLink, GraduationCap } from "lucide-react";
import type { UniversityInfoSetting } from "@/lib/services/festival-data";

export function AboutUniversitySection({
  university,
}: {
  university: UniversityInfoSetting;
}) {
  return (
    <section className="border-b border-white/10 bg-[#050b1a] py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="glass-panel relative overflow-hidden rounded-2xl p-8 sm:p-12">
          <div className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-blue-600/15 blur-[90px]" />
          <div className="relative z-10 grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="flex items-center gap-3">
                <img
                  src="/images/logos/atharva-emblem.svg"
                  alt={`${university.name} Emblem`}
                  className="size-12 rounded-xl"
                />
                <div>
                  <p className="font-mono text-xs uppercase tracking-[0.2em] text-cyan-400">
                    02 // Host Institution
                  </p>
                  <h2 className="font-heading text-2xl font-bold text-white sm:text-3xl">
                    {university.name}, Mumbai
                  </h2>
                </div>
              </div>

              <p className="text-sm font-medium text-blue-300">
                {university.tagline}
              </p>

              <p className="text-base text-slate-300 leading-relaxed">
                {university.description}
              </p>

              <div className="pt-2">
                <a
                  href={university.website_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/35 bg-cyan-500/10 px-5 py-2.5 text-sm font-semibold text-cyan-300 hover:bg-cyan-500/20 transition"
                >
                  <GraduationCap className="size-4" />
                  Visit Official University Website
                  <ExternalLink className="size-3.5" />
                </a>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-3 rounded-xl border border-white/10 bg-[#040814]/80 p-6">
              <p className="font-mono text-xs uppercase tracking-wider text-slate-400">
                Academic &amp; Innovation Ecosystem
              </p>
              <ul className="space-y-3">
                {university.highlights.map((point) => (
                  <li key={point} className="flex items-start gap-2.5 text-sm text-slate-300">
                    <CheckCircle2 className="size-4 text-cyan-400 shrink-0 mt-0.5" />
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
