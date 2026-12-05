"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Calendar, MapPin, ShieldCheck, Layers } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { FestivalInfoSetting } from "@/lib/services/festival-data";

export function HeroSection({ festival }: { festival: FestivalInfoSetting }) {
  const prefersReducedMotion = useReducedMotion();

  const fadeUp = (delay = 0) =>
    prefersReducedMotion
      ? {}
      : {
          initial: { opacity: 0, y: 12 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.4, delay },
        };

  return (
    <section className="minimal-grid-bg relative flex min-h-[calc(100vh-4rem)] items-center border-b border-[#E5E7EB] bg-[#FFFFFF]">
      <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-8">
            <motion.div
              {...fadeUp(0)}
              className="mb-6 flex flex-wrap items-center gap-3"
            >
              <Badge
                variant="outline"
                className="rounded-md border-[#CBD5E1] bg-[#FFFFFF] px-3 py-1 font-mono text-[11px] uppercase tracking-[0.16em] text-[#172554]"
              >
                Atharva University · Mumbai, India
              </Badge>
              <span className="inline-flex items-center gap-1.5 rounded-md border border-[#E5E7EB] bg-[#F8FAFC] px-3 py-1 text-xs font-medium text-[#64748B]">
                <Calendar className="size-3.5 text-[#172554]" aria-hidden="true" />
                {festival.date_display}
              </span>
            </motion.div>

            <motion.h1
              {...fadeUp(0.06)}
              className="font-heading text-5xl font-bold tracking-tight text-[#172554] sm:text-7xl lg:text-8xl"
            >
              TECHITHON&apos;27
            </motion.h1>

            <motion.p
              {...fadeUp(0.12)}
              className="mt-4 font-mono text-xs font-semibold uppercase tracking-[0.22em] text-[#64748B] sm:text-sm"
            >
              {festival.tagline}
            </motion.p>

            <motion.p
              {...fadeUp(0.18)}
              className="mt-6 max-w-2xl text-base leading-relaxed text-[#475569] sm:text-xl"
            >
              {festival.subtitle} Join software engineers, AI builders, robotics teams, and
              designers at Atharva University&apos;s annual technology festival.
            </motion.p>

            <motion.div
              {...fadeUp(0.24)}
              className="mt-9 flex flex-wrap items-center gap-3.5"
            >
              <Link
                href="/register"
                className="inline-flex h-12 items-center gap-2 rounded-md bg-[#172554] px-6 text-sm font-semibold text-[#FFFFFF] hover:bg-[#172554]/90 transition"
              >
                Register Now
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>

              <Link
                href="/events"
                className="inline-flex h-12 items-center gap-2 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-6 text-sm font-semibold text-[#172554] hover:border-[#172554] hover:bg-[#F8FAFC] transition"
              >
                <Layers className="size-4 text-[#64748B]" aria-hidden="true" />
                Explore Events
              </Link>
            </motion.div>

            <motion.div
              {...fadeUp(0.3)}
              className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-[#E5E7EB] pt-6 text-xs text-[#64748B]"
            >
              <span className="inline-flex items-center gap-2">
                <MapPin className="size-4 text-[#172554]" aria-hidden="true" />
                {festival.venue}
              </span>
              <span className="inline-flex items-center gap-2 font-mono">
                <ShieldCheck className="size-4 text-[#172554]" aria-hidden="true" />
                Google OAuth 2.0 · TECH27 Pass · Live Standings
              </span>
            </motion.div>
          </div>

          {/* Architectural Specification Card */}
          <motion.aside
            {...fadeUp(0.2)}
            aria-label="Festival platform overview"
            className="lg:col-span-4 minimal-card rounded-lg bg-[#FFFFFF] p-6 space-y-5"
          >
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-4">
              <div className="flex items-center gap-2.5">
                <img
                  src="/images/logos/atharva-emblem.svg"
                  alt="Atharva University Emblem"
                  width={36}
                  height={36}
                  className="size-9 rounded-md"
                />
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-widest text-[#64748B]">
                    Edition 2027
                  </p>
                  <p className="font-heading text-sm font-bold text-[#172554]">
                    Official Festival Portal
                  </p>
                </div>
              </div>
              <Badge
                variant="outline"
                className="rounded-md border-[#CBD5E1] font-mono text-[10px] text-[#172554]"
              >
                PHASE 01
              </Badge>
            </div>

            <dl className="space-y-3.5 text-sm">
              <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-2.5">
                <dt className="text-[#64748B]">Participant ID</dt>
                <dd className="font-mono text-xs font-semibold text-[#172554]">TECH27-XXXXXX</dd>
              </div>
              <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-2.5">
                <dt className="text-[#64748B]">Registration ID</dt>
                <dd className="font-mono text-xs font-semibold text-[#172554]">REG27-XXXXXX</dd>
              </div>
              <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-2.5">
                <dt className="text-[#64748B]">Participation</dt>
                <dd className="text-xs font-semibold text-[#172554]">Solo &amp; Team</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-[#64748B]">Authentication</dt>
                <dd className="text-xs font-semibold text-[#172554]">Google OAuth 2.0</dd>
              </div>
            </dl>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <Link
                href="/games"
                className="inline-flex h-9 items-center justify-center rounded-md border border-[#CBD5E1] bg-[#F8FAFC] text-xs font-semibold text-[#172554] hover:border-[#172554] transition"
              >
                Online Arena
              </Link>
              <Link
                href="/university"
                className="inline-flex h-9 items-center justify-center rounded-md border border-[#CBD5E1] bg-[#FFFFFF] text-xs font-semibold text-[#172554] hover:border-[#172554] transition"
              >
                Host Campus
              </Link>
            </div>
          </motion.aside>
        </div>
      </div>
    </section>
  );
}
