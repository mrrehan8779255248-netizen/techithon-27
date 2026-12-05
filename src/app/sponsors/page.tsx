import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/site-header";
import { Footer } from "@/components/layout/footer";
import { EmptyState } from "@/components/ui/empty-state";
import { Badge } from "@/components/ui/badge";
import { getActiveSponsors, getSiteSettings } from "@/lib/services/festival-data";
import { ArrowRight, ExternalLink, Handshake } from "lucide-react";

export const metadata: Metadata = {
  title: "Sponsors & Ecosystem Partners",
  description:
    "Academic, infrastructure, and ecosystem partners supporting TECHITHON'27 at Atharva University, Mumbai.",
};

export default async function SponsorsPage() {
  const [settings, sponsors] = await Promise.all([
    getSiteSettings(),
    getActiveSponsors(),
  ]);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        <section className="minimal-grid-bg border-b border-[#E5E7EB] py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-5">
            <Badge
              variant="outline"
              className="rounded border-[#CBD5E1] bg-[#FFFFFF] text-[#172554] font-mono text-[11px] uppercase"
            >
              TECHITHON&apos;27 · PARTNERSHIPS
            </Badge>
            <h1 className="font-heading text-4xl font-bold text-[#172554] sm:text-5xl">
              Sponsors &amp; Ecosystem Partners
            </h1>
            <p className="max-w-3xl text-base leading-relaxed text-[#475569] sm:text-lg">
              Organizations, technical communities, and incubation centers partnering with Atharva
              University for TECHITHON&apos;27. Placeholder listings can be updated or replaced from
              the Admin Dashboard.
            </p>
            <div>
              <Link
                href="/contact"
                className="inline-flex h-10 items-center gap-2 rounded-md bg-[#172554] px-5 text-sm font-semibold text-[#FFFFFF] hover:bg-[#172554]/90 transition"
              >
                <Handshake className="size-4" aria-hidden="true" />
                Inquire About Sponsorship
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        <section className="bg-[#F8FAFC] py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            {sponsors.length === 0 ? (
              <EmptyState
                icon={Handshake}
                title="No sponsors published yet"
                description="Official sponsors and ecosystem partners for TECHITHON'27 will appear here once added in the Admin Dashboard."
                actionLabel="Become a Partner"
                actionHref="/contact"
              />
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {sponsors.map((sponsor) => (
                  <article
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
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#64748B] hover:text-[#172554]"
                          >
                            Website <ExternalLink className="size-3" aria-hidden="true" />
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

                      <h2 className="font-heading text-xl font-bold text-[#172554]">
                        {sponsor.name}
                      </h2>
                      {sponsor.description && (
                        <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                          {sponsor.description}
                        </p>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer
        contact={settings.contact_info}
        university={settings.university_info}
      />
    </div>
  );
}
