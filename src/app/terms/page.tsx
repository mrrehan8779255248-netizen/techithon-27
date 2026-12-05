import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/site-header";
import { Footer } from "@/components/layout/footer";
import { getSiteSettings } from "@/lib/services/festival-data";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "Competition code of conduct, fair play, and participation terms for TECHITHON'27.",
};

export default async function TermsPage() {
  const settings = await getSiteSettings();
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="flex-1 bg-[#F8FAFC] py-16 outline-none">
        <article className="mx-auto max-w-3xl px-4 sm:px-6 space-y-6 text-[#475569]">
          <h1 className="font-heading text-3xl font-bold text-[#172554] sm:text-4xl">
            Terms &amp; Conditions
          </h1>
          <section className="minimal-card rounded-lg bg-[#FFFFFF] p-6 space-y-4 text-sm leading-relaxed">
            <h2 className="font-heading text-lg font-semibold text-[#172554]">
              1. Eligibility &amp; Verification
            </h2>
            <p>
              Participants must authenticate with a valid Google account and carry institutional
              identification along with their TECHITHON&apos;27 registration QR pass for on-campus
              check-in.
            </p>
            <h2 className="font-heading text-lg font-semibold text-[#172554] pt-2">
              2. Fair Play &amp; Integrity
            </h2>
            <p>
              Any attempt to manipulate scores, bypass server timers, duplicate registrations, or
              engage in plagiarism in competitions or interactive online games results in
              disqualification.
            </p>
            <h2 className="font-heading text-lg font-semibold text-[#172554] pt-2">
              3. Official Results
            </h2>
            <p>
              Only results marked as Officially Published by authorized Results Managers and
              administrators constitute final competition outcomes.
            </p>
          </section>
        </article>
      </main>
      <Footer contact={settings.contact_info} university={settings.university_info} />
    </div>
  );
}
