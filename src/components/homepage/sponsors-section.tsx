import { ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { SponsorRow } from "@/lib/services/festival-data";

export function SponsorsSection({ sponsors }: { sponsors: SponsorRow[] }) {
  return (
    <section className="border-b border-white/10 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center space-y-2 mb-12">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-cyan-400">
            07 // Sponsors &amp; Partners
          </p>
          <h2 className="font-heading text-3xl font-bold text-white sm:text-4xl">
            Powered by Academic &amp; Ecosystem Partners
          </h2>
          <p className="text-sm text-slate-400">
            Partners and sponsor tiers are dynamically managed through the Admin Dashboard.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {sponsors.map((sponsor) => (
            <div
              key={sponsor.id}
              className="glass-panel glass-panel-hover flex flex-col justify-between rounded-xl p-6"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <Badge
                    variant="outline"
                    className="border-cyan-500/35 bg-cyan-500/10 text-cyan-300 font-mono text-[10px] uppercase"
                  >
                    {sponsor.category}
                  </Badge>
                  {sponsor.website_url && (
                    <a
                      href={sponsor.website_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-slate-400 hover:text-cyan-300 inline-flex items-center gap-1"
                    >
                      Visit <ExternalLink className="size-3" />
                    </a>
                  )}
                </div>

                {sponsor.logo_url && (
                  <img
                    src={sponsor.logo_url}
                    alt={sponsor.name}
                    loading="lazy"
                    className="h-14 w-auto object-contain mb-4"
                  />
                )}

                <h3 className="font-heading text-lg font-bold text-white">
                  {sponsor.name}
                </h3>
                {sponsor.description && (
                  <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
                    {sponsor.description}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
