import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import type { SponsorRow } from "@/lib/services/festival-data";

export function SponsorsSection({ sponsors }: { sponsors: SponsorRow[] }) {
  return (
    <section className="border-b border-[#E5E7EB] bg-[#FFFFFF] py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#64748B]">
              07 · Sponsors &amp; Partners
            </p>
            <h2 className="font-heading text-3xl font-bold text-[#172554] sm:text-4xl">
              Academic &amp; Ecosystem Partners
            </h2>
            <p className="max-w-2xl text-sm text-[#64748B]">
              Placeholder ecosystem partners replaceable anytime via the Admin Dashboard.
            </p>
          </div>
          <Link
            href="/sponsors"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#172554] underline-offset-4 hover:underline"
          >
            All Partners &amp; Tiers
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        {sponsors.length === 0 ? (
          <EmptyState
            title="Sponsor lineup opening soon"
            description="Official partners supporting TECHITHON'27 at Atharva University will be listed here."
            actionLabel="Partner With Us"
            actionHref="/contact"
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {sponsors.map((sponsor) => (
              <div
                key={sponsor.id}
                className="minimal-card minimal-card-hover flex flex-col justify-between rounded-lg bg-[#FFFFFF] p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <Badge
                      variant="outline"
                      className="rounded border-[#CBD5E1] bg-[#F8FAFC] text-[#172554] font-mono text-[10px] uppercase"
                    >
                      {sponsor.category}
                    </Badge>
                    {sponsor.website_url && (
                      <a
                        href={sponsor.website_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-[#64748B] hover:text-[#172554] inline-flex items-center gap-1"
                      >
                        Visit <ExternalLink className="size-3" aria-hidden="true" />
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

                  <h3 className="font-heading text-lg font-bold text-[#172554]">
                    {sponsor.name}
                  </h3>
                  {sponsor.description && (
                    <p className="mt-1.5 text-xs leading-relaxed text-[#64748B]">
                      {sponsor.description}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
