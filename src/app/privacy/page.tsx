import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/site-header";
import { Footer } from "@/components/layout/footer";
import { getSiteSettings } from "@/lib/services/festival-data";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Data collection, OAuth 2.0 authentication, and participant privacy policy for TECHITHON'27.",
};

export default async function PrivacyPage() {
  const settings = await getSiteSettings();
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1 py-16">
        <article className="mx-auto max-w-3xl px-4 sm:px-6 space-y-6 text-slate-300">
          <h1 className="font-heading text-3xl font-bold text-white sm:text-4xl">
            Privacy &amp; Data Protection Policy
          </h1>
          <p className="text-sm text-slate-400">
            Applies to TECHITHON&apos;27 organized by Atharva University, Mumbai.
          </p>
          <section className="glass-panel rounded-xl p-6 space-y-3 text-sm leading-relaxed">
            <h2 className="font-heading text-lg font-semibold text-white">
              1. Information Collected
            </h2>
            <p>
              We collect only essential registration information: your name, Google OAuth email,
              mobile number, college/university, department, academic year, city, and event/team
              choices.
            </p>
            <h2 className="font-heading text-lg font-semibold text-white pt-2">
              2. Protection of Personal Data
            </h2>
            <p>
              Private email addresses and phone numbers are never publicly displayed on leaderboards,
              winner cards, or QR codes. QR check-in codes contain only an opaque UUID verification
              reference. Row Level Security (RLS) restricts database access to you and authorized
              festival administrators.
            </p>
            <h2 className="font-heading text-lg font-semibold text-white pt-2">
              3. Data Retention &amp; Deletion
            </h2>
            <p>
              Participant records are retained only for festival administration, attendance
              verification, and official certification. You may request account or registration
              deletion by contacting the organizing committee via the Contact page.
            </p>
          </section>
        </article>
      </main>
      <Footer contact={settings.contact_info} university={settings.university_info} />
    </div>
  );
}
