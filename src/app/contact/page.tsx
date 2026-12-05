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
      <main className="flex-1 py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 space-y-3">
            <Badge
              variant="outline"
              className="border-cyan-500/40 bg-cyan-500/10 text-cyan-300 font-mono text-xs"
            >
              ORGANIZING DESK
            </Badge>
            <h1 className="font-heading text-4xl font-bold text-white sm:text-5xl">
              Contact TECHITHON&apos;27
            </h1>
            <p className="max-w-2xl text-sm text-slate-400 sm:text-base">
              Questions about registrations, event rules, campus logistics, or sponsorship
              partnerships? Send an inquiry directly to the festival team.
            </p>
          </div>

          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-5">
              <div className="glass-panel rounded-2xl p-6 space-y-5">
                <h2 className="font-heading text-xl font-bold text-white">
                  Campus &amp; Desk Details
                </h2>
                <div className="space-y-4 text-sm text-slate-300">
                  <div className="flex items-start gap-3">
                    <MapPin className="size-5 text-cyan-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-white">Venue Address</p>
                      <p className="text-slate-400">{settings.contact_info.address}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Mail className="size-5 text-blue-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-white">Official Email</p>
                      <p className="text-slate-400 break-all">{settings.contact_info.email}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Phone className="size-5 text-violet-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-white">Coordinator Desk</p>
                      <p className="text-slate-400">{settings.contact_info.phone}</p>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#040814]/80 p-4 text-xs text-slate-400 flex items-start gap-2.5">
                  <ShieldCheck className="size-4 text-emerald-400 shrink-0 mt-0.5" />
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
