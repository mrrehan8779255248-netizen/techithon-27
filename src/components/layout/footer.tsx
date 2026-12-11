import Link from "next/link";
import type { ContactInfoSetting, UniversityInfoSetting } from "@/lib/services/festival-data";
import { Mail, MapPin, Phone, ExternalLink } from "lucide-react";

export function Footer({
  contact,
  university,
}: {
  contact: ContactInfoSetting;
  university: UniversityInfoSetting;
}) {
  return (
    <footer className="border-t border-[#E5E7EB] bg-[#F8FAFC] text-[#172554]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <div className="inline-block rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] px-3.5 py-2.5">
              <img
                src="/images/logos/atharva-university-logo.png"
                alt={`${university.name} Official Logo`}
                loading="lazy"
                width={260}
                height={94}
                className="h-12 w-auto object-contain"
              />
            </div>
            <div className="flex items-center gap-3">
              <img
                src="/images/logos/techithon-mark.svg"
                alt="TECHITHON'27"
                loading="lazy"
                width={40}
                height={40}
                className="size-10 rounded-md border border-[#E5E7EB]"
              />
              <div>
                <p className="font-heading text-lg font-bold text-[#172554]">
                  TECHITHON&apos;27
                </p>
                <p className="text-[11px] font-mono uppercase tracking-widest text-[#64748B]">
                  {university.name}
                </p>
              </div>
            </div>
            <p className="text-sm text-[#64748B] leading-relaxed">
              Where Innovation Meets Imagination. The annual technology festival of{" "}
              {university.name}, {university.location}.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                href="/university"
                className="text-xs font-semibold text-[#172554] underline-offset-4 hover:underline"
              >
                Host Institution
              </Link>
              <a
                href={university.website_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-[#64748B] hover:text-[#172554]"
              >
                Official Website
                <ExternalLink className="size-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div>
            <h3 className="font-heading text-xs font-semibold uppercase tracking-[0.14em] text-[#172554] mb-4">
              Festival
            </h3>
            <ul className="space-y-2.5 text-sm text-[#64748B]">
              <li><Link href="/about" className="hover:text-[#172554] transition">About TECHITHON&apos;27</Link></li>
              <li><Link href="/university" className="hover:text-[#172554] transition">Atharva University</Link></li>
              <li><Link href="/events" className="hover:text-[#172554] transition">Technical Events</Link></li>
              <li><Link href="/schedule" className="hover:text-[#172554] transition">Festival Schedule</Link></li>
              <li><Link href="/games" className="hover:text-[#172554] transition">Interactive Games</Link></li>
              <li><Link href="/leaderboard" className="hover:text-[#172554] transition">Live Leaderboard</Link></li>
              <li><Link href="/winners" className="hover:text-[#172554] transition">Official Winners</Link></li>
              <li><Link href="/sponsors" className="hover:text-[#172554] transition">Sponsors &amp; Partners</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-heading text-xs font-semibold uppercase tracking-[0.14em] text-[#172554] mb-4">
              Participation
            </h3>
            <ul className="space-y-2.5 text-sm text-[#64748B]">
              <li><Link href="/register" className="hover:text-[#172554] transition">Event Registration</Link></li>
              <li><Link href="/dashboard" className="hover:text-[#172554] transition">Participant Dashboard</Link></li>
              <li><Link href="/login" className="hover:text-[#172554] transition">Google OAuth Sign-In</Link></li>
              <li><Link href="/contact" className="hover:text-[#172554] transition">Contact &amp; Inquiries</Link></li>
              <li><Link href="/privacy" className="hover:text-[#172554] transition">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-[#172554] transition">Terms &amp; Conditions</Link></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="font-heading text-xs font-semibold uppercase tracking-[0.14em] text-[#172554] mb-4">
              Contact
            </h3>
            <p className="flex items-start gap-2.5 text-sm text-[#64748B]">
              <MapPin className="size-4 text-[#172554] shrink-0 mt-0.5" aria-hidden="true" />
              <span>{contact.address}</span>
            </p>
            <p className="flex items-center gap-2.5 text-sm text-[#64748B]">
              <Mail className="size-4 text-[#172554] shrink-0" aria-hidden="true" />
              <span className="break-all">{contact.email}</span>
            </p>
            <p className="flex items-center gap-2.5 text-sm text-[#64748B]">
              <Phone className="size-4 text-[#172554] shrink-0" aria-hidden="true" />
              <span>{contact.phone}</span>
            </p>
            {!contact.is_verified && (
              <p className="text-[11px] font-mono text-[#64748B]">
                * Contact fields are configurable placeholders until verified.
              </p>
            )}
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[#E5E7EB] pt-8 text-xs text-[#64748B] sm:flex-row">
          <p>
            &copy; 2027 TECHITHON&apos;27 · Organized by {university.name}, Mumbai.
          </p>
          <div className="flex items-center gap-5">
            <Link href="/privacy" className="hover:text-[#172554]">Privacy</Link>
            <Link href="/terms" className="hover:text-[#172554]">Terms</Link>
            <Link href="/contact" className="hover:text-[#172554]">Support</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
