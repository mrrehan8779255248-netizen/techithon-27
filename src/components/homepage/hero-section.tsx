"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Calendar,
  Cpu,
  Gamepad2,
  Layers,
  MapPin,
  QrCode,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { EventWithCategory, FestivalInfoSetting } from "@/lib/services/festival-data";

const HERO_TABS = [
  { id: "tracks", label: "Tracks", icon: Cpu },
  { id: "games", label: "Online Arena", icon: Gamepad2 },
  { id: "pass", label: "Digital Pass", icon: QrCode },
] as const;

const TRACK_COLORS: Record<string, string> = {
  blue: "bg-blue-50 text-[#1D4ED8] border-blue-200",
  indigo: "bg-indigo-50 text-[#4338CA] border-indigo-200",
  sky: "bg-sky-50 text-[#0369A1] border-sky-200",
  emerald: "bg-emerald-50 text-[#047857] border-emerald-200",
  amber: "bg-amber-50 text-[#B45309] border-amber-200",
  violet: "bg-violet-50 text-[#6D28D9] border-violet-200",
};

export function HeroSection({
  festival,
  featuredEvents,
}: {
  festival: FestivalInfoSetting;
  featuredEvents: EventWithCategory[];
}) {
  const prefersReducedMotion = useReducedMotion();
  const [activeTab, setActiveTab] = useState<"tracks" | "games" | "pass">("tracks");
  const [selectedEventIdx, setSelectedEventIdx] = useState(0);
  const [spotlight, setSpotlight] = useState({ x: 50, y: 35 });

  const showcaseEvents = featuredEvents.slice(0, 4);
  const activeEvent = showcaseEvents[selectedEventIdx] ?? showcaseEvents[0];

  return (
    <section
      onPointerMove={(e) => {
        if (prefersReducedMotion) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const x = Math.round(((e.clientX - rect.left) / Math.max(1, rect.width)) * 100);
        const y = Math.round(((e.clientY - rect.top) / Math.max(1, rect.height)) * 100);
        setSpotlight({ x, y });
      }}
      className="minimal-grid-bg relative flex min-h-[calc(100vh-4rem)] items-center overflow-hidden border-b border-[#E5E7EB]"
    >
      {/* Dynamic pointer-reactive highlight glow */}
      {!prefersReducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            background: `radial-gradient(560px circle at ${spotlight.x}% ${spotlight.y}%, rgba(37, 99, 235, 0.08), transparent 65%)`,
          }}
        />
      )}

      {/* Subtle animated decorative rings */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 size-[420px] rounded-full border border-blue-200/60 bg-gradient-to-br from-sky-100/40 via-blue-50/20 to-transparent animate-float-slow"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-24 size-[360px] rounded-full border border-indigo-200/50 bg-gradient-to-tr from-indigo-100/35 to-transparent"
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          {/* Left Hero Column — Always visible (never SSR opacity:0) */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex flex-wrap items-center gap-4 rounded-xl border border-[#E5E7EB] bg-[#FFFFFF]/95 px-4 py-2.5 shadow-sm">
              <img
                src="/images/logos/atharva-university-logo.png"
                alt="Atharva University, Mumbai Official Logo"
                fetchPriority="high"
                width={310}
                height={112}
                className="h-11 sm:h-12 w-auto object-contain"
              />
              <span className="hidden sm:inline-block h-8 w-px bg-[#E5E7EB]" aria-hidden="true" />
              <div className="hidden sm:flex flex-col text-left leading-tight">
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#64748B]">
                  Host University
                </span>
                <span className="text-xs font-semibold text-[#172554]">
                  Official Annual Tech Fest
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Badge
                variant="outline"
                className="inline-flex items-center gap-2 rounded-full border-blue-200 bg-blue-50/90 px-3.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1E40AF]"
              >
                <span className="inline-block size-2 rounded-full bg-[#2563EB] animate-pulse" />
                Atharva University · Mumbai
              </Badge>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-1 text-xs font-medium text-[#475569]">
                <Calendar className="size-3.5 text-[#2563EB]" aria-hidden="true" />
                {festival.date_display}
              </span>
            </div>

            <div className="space-y-3">
              <h1 className="font-heading text-5xl font-bold tracking-tight text-[#172554] sm:text-7xl lg:text-[5.25rem] leading-[1.02]">
                TECHITHON
                <span className="bg-gradient-to-r from-[#2563EB] via-[#0EA5E9] to-[#4F46E5] bg-clip-text text-transparent">
                  &apos;27
                </span>
              </h1>
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-[#2563EB] sm:text-sm">
                {festival.tagline}
              </p>
            </div>

            <p className="max-w-2xl text-base leading-relaxed text-[#475569] sm:text-xl">
              {festival.subtitle} Compete across algorithmic coding, applied AI, autonomous
              robotics, and full-stack software challenges on Atharva University&apos;s interactive
              festival platform.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <motion.div whileHover={prefersReducedMotion ? undefined : { y: -1 }} whileTap={prefersReducedMotion ? undefined : { scale: 0.99 }}>
                <Link
                  href="/register"
                  className="inline-flex h-12 items-center gap-2 rounded-md bg-gradient-to-r from-[#172554] via-[#1E40AF] to-[#2563EB] px-6 text-sm font-semibold text-[#FFFFFF] shadow-md shadow-blue-900/15 hover:opacity-95 transition"
                >
                  <Sparkles className="size-4 text-sky-300" aria-hidden="true" />
                  Register Now
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </motion.div>

              <Link
                href="/events"
                className="inline-flex h-12 items-center gap-2 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-6 text-sm font-semibold text-[#172554] hover:border-[#2563EB] hover:bg-blue-50/40 transition"
              >
                <Layers className="size-4 text-[#2563EB]" aria-hidden="true" />
                Explore Events
              </Link>
            </div>

            {/* Interactive Metric Pills */}
            <div className="grid grid-cols-3 gap-3 max-w-xl pt-2">
              <div className="rounded-md border border-[#E5E7EB] bg-[#FFFFFF]/90 px-3.5 py-2.5">
                <p className="font-mono text-lg font-bold text-[#172554]">8 Tracks</p>
                <p className="text-[11px] text-[#64748B]">Solo &amp; Team Arenas</p>
              </div>
              <div className="rounded-md border border-[#E5E7EB] bg-[#FFFFFF]/90 px-3.5 py-2.5">
                <p className="font-mono text-lg font-bold text-[#2563EB]">5 Games</p>
                <p className="text-[11px] text-[#64748B]">Server-Verified Ranks</p>
              </div>
              <div className="rounded-md border border-[#E5E7EB] bg-[#FFFFFF]/90 px-3.5 py-2.5">
                <p className="font-mono text-lg font-bold text-[#4F46E5]">QR + PDF</p>
                <p className="text-[11px] text-[#64748B]">Instant Pass IDs</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#E5E7EB] pt-5 text-xs text-[#64748B]">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-4 text-[#2563EB]" aria-hidden="true" />
                {festival.venue}
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono">
                <ShieldCheck className="size-4 text-[#059669]" aria-hidden="true" />
                Google OAuth 2.0 PKCE Verified
              </span>
            </div>
          </div>

          {/* Right Interactive Live Festival Explorer */}
          <div className="lg:col-span-5">
            <div className="minimal-card relative overflow-hidden rounded-xl border-[#CBD5E1] bg-[#FFFFFF] shadow-xl shadow-blue-950/10">
              {/* Top Color Accent Strip */}
              <div className="h-1.5 w-full bg-gradient-to-r from-[#172554] via-[#2563EB] to-[#0EA5E9]" />

              <div className="p-5 sm:p-6 space-y-5">
                {/* Interactive Switcher Header */}
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#2563EB]">
                      Interactive Preview
                    </p>
                    <h2 className="font-heading text-base font-bold text-[#172554]">
                      Explore TECHITHON&apos;27 Live
                    </h2>
                  </div>
                  <img
                    src="/images/logos/atharva-crest.png"
                    alt="Atharva University"
                    width={40}
                    height={40}
                    className="size-10 object-contain"
                  />
                </div>

                {/* Animated Tab Selector */}
                <div
                  role="tablist"
                  aria-label="Hero interactive showcase"
                  className="grid grid-cols-3 gap-1.5 rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] p-1"
                >
                  {HERO_TABS.map((t) => {
                    const active = activeTab === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setActiveTab(t.id)}
                        className={`relative flex items-center justify-center gap-1.5 rounded-md py-2 text-xs font-semibold transition cursor-pointer ${
                          active ? "text-[#FFFFFF]" : "text-[#64748B] hover:text-[#172554]"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="heroExplorerTab"
                            transition={{ type: "spring", stiffness: 360, damping: 30 }}
                            className="absolute inset-0 rounded-md bg-[#172554]"
                          />
                        )}
                        <span className="relative z-10 inline-flex items-center gap-1.5">
                          <t.icon className="size-3.5" aria-hidden="true" />
                          {t.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Tab Content */}
                <AnimatePresence mode="wait">
                  {activeTab === "tracks" && activeEvent && (
                    <motion.div
                      key={`tracks-${activeEvent.slug}`}
                      initial={prefersReducedMotion ? false : { opacity: 0.7, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? undefined : { opacity: 0.7, y: -4 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-4"
                    >
                      <div className="flex flex-wrap gap-1.5">
                        {showcaseEvents.map((ev, idx) => (
                          <button
                            key={ev.slug}
                            type="button"
                            onClick={() => setSelectedEventIdx(idx)}
                            className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition cursor-pointer ${
                              idx === selectedEventIdx
                                ? "bg-blue-50 text-[#1D4ED8] border border-blue-200 font-semibold"
                                : "border border-[#E5E7EB] bg-[#FFFFFF] text-[#64748B] hover:text-[#172554]"
                            }`}
                          >
                            {ev.category.name}
                          </button>
                        ))}
                      </div>

                      <div className="rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] p-4 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <Badge
                            variant="outline"
                            className={
                              TRACK_COLORS[activeEvent.category.accentColor] ||
                              TRACK_COLORS.blue
                            }
                          >
                            {activeEvent.category.name}
                          </Badge>
                          <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#64748B]">
                            <Users className="size-3 text-[#2563EB]" aria-hidden="true" />
                            {activeEvent.participation_mode === "team"
                              ? `Team ${activeEvent.min_team_size}-${activeEvent.max_team_size}`
                              : `1-${activeEvent.max_team_size} seats/entry`}
                          </span>
                        </div>

                        <h3 className="font-heading text-lg font-bold text-[#172554]">
                          {activeEvent.title}
                        </h3>
                        <p className="text-xs leading-relaxed text-[#475569]">
                          {activeEvent.short_description}
                        </p>

                        <div className="flex items-center gap-2 pt-1">
                          <Link
                            href={`/register?event=${activeEvent.slug}`}
                            className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-md bg-[#2563EB] text-xs font-semibold text-[#FFFFFF] hover:bg-[#1D4ED8] transition"
                          >
                            Register Track
                            <ArrowRight className="size-3.5" aria-hidden="true" />
                          </Link>
                          <Link
                            href={`/events/${activeEvent.slug}`}
                            className="inline-flex h-9 items-center justify-center rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 text-xs font-semibold text-[#172554] hover:border-[#172554]"
                          >
                            Details
                          </Link>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {activeTab === "games" && (
                    <motion.div
                      key="games-tab"
                      initial={prefersReducedMotion ? false : { opacity: 0.7, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? undefined : { opacity: 0.7, y: -4 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-3"
                    >
                      {[
                        {
                          slug: "tech-quiz",
                          title: "Tech Quiz Blitz",
                          meta: "180s Timer · +100 pts",
                          tag: "MCQ",
                        },
                        {
                          slug: "coding-challenge",
                          title: "Coding Output Trace",
                          meta: "300s Timer · +150 pts",
                          tag: "ALGO",
                        },
                        {
                          slug: "memory-challenge",
                          title: "Circuit Memory Matrix",
                          meta: "Moves Ranked · +120 pts",
                          tag: "MEMORY",
                        },
                      ].map((g) => (
                        <Link
                          key={g.slug}
                          href={`/games?play=${g.slug}`}
                          className="flex items-center justify-between rounded-md border border-[#E5E7EB] bg-[#F8FAFC] p-3 hover:border-[#2563EB] hover:bg-blue-50/30 transition"
                        >
                          <div>
                            <p className="text-sm font-semibold text-[#172554]">{g.title}</p>
                            <p className="text-[11px] text-[#64748B] font-mono">{g.meta}</p>
                          </div>
                          <span className="rounded bg-blue-100/70 px-2 py-1 font-mono text-[10px] font-bold text-[#1D4ED8]">
                            {g.tag} &rarr;
                          </span>
                        </Link>
                      ))}
                      <Link
                        href="/games"
                        className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-md bg-[#172554] text-xs font-semibold text-[#FFFFFF]"
                      >
                        Open Game Arena
                        <ArrowRight className="size-3.5" aria-hidden="true" />
                      </Link>
                    </motion.div>
                  )}

                  {activeTab === "pass" && (
                    <motion.div
                      key="pass-tab"
                      initial={prefersReducedMotion ? false : { opacity: 0.7, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? undefined : { opacity: 0.7, y: -4 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-3"
                    >
                      <div className="rounded-lg border border-blue-200 bg-gradient-to-br from-[#172554] to-[#1E3A8A] p-4 text-[#FFFFFF] space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[10px] uppercase tracking-widest text-sky-300">
                            TECHITHON&apos;27 DIGITAL PASS
                          </span>
                          <Badge className="bg-sky-400/20 text-sky-200 border border-sky-300/30 text-[10px]">
                            PKCE Verified
                          </Badge>
                        </div>
                        <div className="grid grid-cols-2 gap-3 pt-1">
                          <div>
                            <p className="text-[10px] text-slate-300">Participant ID</p>
                            <p className="font-mono text-sm font-bold text-white">TECH27-000001</p>
                          </div>
                          <div>
                            <p className="text-[10px] text-slate-300">Event Reg ID</p>
                            <p className="font-mono text-sm font-bold text-sky-300">REG27-000001</p>
                          </div>
                        </div>
                      </div>

                      <Link
                        href="/login"
                        className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-md bg-[#2563EB] text-xs font-semibold text-[#FFFFFF] hover:bg-[#1D4ED8] transition"
                      >
                        Sign in with Google to Claim Pass
                        <ArrowRight className="size-3.5" aria-hidden="true" />
                      </Link>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
