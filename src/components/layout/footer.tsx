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
    <footer className="border-t border-white/10 bg-[#030611] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img
                src="/images/logos/techithon-mark.svg"
                alt="TECHITHON'27"
                loading="lazy"
                width={40}
                height={40}
                className="size-10 rounded-xl"
              />
              <div>
                <p className="font-heading text-lg font-bold text-white">
                  TECHITHON<span className="text-cyan-400">&apos;27</span>
                </p>
                <p className="text-xs font-mono uppercase tracking-widest text-slate-400">
                  {university.name}
                </p>
              </div>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              Where Innovation Meets Imagination. The annual technology festival of{" "}
              {university.name}, {university.location}.
            </p>
            <a
              href={university.website_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-400 hover:text-cyan-300"
            >
              Official University Website
              <ExternalLink className="size-3.5" />
            </a>
          </div>

          <div>
            <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-white mb-4">
              Festival
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li><Link href="/about" className="hover:text-cyan-300 transition">About TECHITHON&apos;27</Link></li>
              <li><Link href="/events" className="hover:text-cyan-300 transition">Technical Events</Link></li>
              <li><Link href="/schedule" className="hover:text-cyan-300 transition">Festival Schedule</Link></li>
              <li><Link href="/games" className="hover:text-cyan-300 transition">Interactive Games</Link></li>
              <li><Link href="/leaderboard" className="hover:text-cyan-300 transition">Live Leaderboard</Link></li>
              <li><Link href="/winners" className="hover:text-cyan-300 transition">Official Winners</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-white mb-4">
              Participation
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li><Link href="/register" className="hover:text-cyan-300 transition">Event Registration</Link></li>
              <li><Link href="/dashboard" className="hover:text-cyan-300 transition">Participant Dashboard</Link></li>
              <li><Link href="/login" className="hover:text-cyan-300 transition">Google OAuth Sign-In</Link></li>
              <li><Link href="/contact" className="hover:text-cyan-300 transition">Contact &amp; Inquiries</Link></li>
              <li><Link href="/privacy" className="hover:text-cyan-300 transition">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-cyan-300 transition">Terms &amp; Conditions</Link></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-white mb-4">
              Contact
            </h3>
            <p className="flex items-start gap-2.5 text-sm text-slate-400">
              <MapPin className="size-4 text-cyan-400 shrink-0 mt-0.5" />
              <span>{contact.address}</span>
            </p>
            <p className="flex items-center gap-2.5 text-sm text-slate-400">
              <Mail className="size-4 text-cyan-400 shrink-0" />
              <span className="break-all">{contact.email}</span>
            </p>
            <p className="flex items-center gap-2.5 text-sm text-slate-400">
              <Phone className="size-4 text-cyan-400 shrink-0" />
              <span>{contact.phone}</span>
            </p>
            {!contact.is_verified && (
              <p className="text-[11px] font-mono text-amber-300/80">
                * Contact fields are admin-configurable placeholders until verified.
              </p>
            )}
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-slate-500 sm:flex-row">
          <p>
            &copy; 2027 TECHITHON&apos;27 · Organized by {university.name}, Mumbai.
          </p>
          <div className="flex items-center gap-5">
            <Link href="/privacy" className="hover:text-slate-300">Privacy</Link>
            <Link href="/terms" className="hover:text-slate-300">Terms</Link>
            <Link href="/contact" className="hover:text-slate-300">Support</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
