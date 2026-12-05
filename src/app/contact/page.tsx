import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/site-header";
import { Footer } from "@/components/layout/footer";
import { ContactForm } from "@/components/contact/contact-form";
import { getSiteSettings } from "@/lib/services/festival-data";
import { Badge } from "@/components/ui/badge";
import { Mail, MapPin, Phone, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Contact",
  description: "Reach the TECHITHON'27 organizing committee at Atharva University, Mumbai.",
};

export default async function ContactPage() {
  const settings = await getSiteSettings();

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="flex-1 bg-[#F8FAFC] py-14 sm:py-20 outline-none">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 space-y-3">
            <Badge
              variant="outline"
              className="rounded border-[#CBD5E1] bg-[#FFFFFF] text-[#172554] font-mono text-[11px]"
            >
              ORGANIZING DESK
            </Badge>
            <h1 className="font-heading text-4xl font-bold text-[#172554] sm:text-5xl">
              Contact TECHITHON&apos;27
            </h1>
            <p className="max-w-2xl text-sm text-[#64748B] sm:text-base">
              Questions about registrations, event rules, campus logistics, or sponsorship
              partnerships? Send an inquiry directly to the festival team.
            </p>
          </div>

          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-5">
              <div className="minimal-card rounded-lg bg-[#FFFFFF] p-6 space-y-5">
                <h2 className="font-heading text-xl font-bold text-[#172554]">
                  Campus &amp; Desk Details
                </h2>
                <div className="space-y-4 text-sm text-[#475569]">
                  <div className="flex items-start gap-3">
                    <MapPin className="size-5 text-[#172554] shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-[#172554]">Venue Address</p>
                      <p className="text-[#64748B]">{settings.contact_info.address}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Mail className="size-5 text-[#172554] shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-[#172554]">Official Email</p>
                      <p className="text-[#64748B] break-all">{settings.contact_info.email}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Phone className="size-5 text-[#172554] shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-[#172554]">Coordinator Desk</p>
                      <p className="text-[#64748B]">{settings.contact_info.phone}</p>
                    </div>
                  </div>
                </div>

                <div className="rounded-md border border-[#E5E7EB] bg-[#F8FAFC] p-4 text-xs text-[#64748B] flex items-start gap-2.5">
                  <ShieldCheck className="size-4 text-[#172554] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    Inquiries are stored securely in PostgreSQL and protected by rate limiting and
                    automated spam filtering.
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <ContactForm />
            </div>
          </div>
        </div>
      </main>
      <Footer contact={settings.contact_info} university={settings.university_info} />
    </div>
  );
}
