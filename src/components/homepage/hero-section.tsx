"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Calendar, MapPin, Sparkles, Terminal } from "lucide-react";
import { HeroCanvas } from "@/components/homepage/hero-canvas";
import { Badge } from "@/components/ui/badge";
import type { FestivalInfoSetting } from "@/lib/services/festival-data";

export function HeroSection({ festival }: { festival: FestivalInfoSetting }) {
  return (
    <section className="tech-grid-bg relative flex min-h-[calc(100vh-4rem)] items-center overflow-hidden border-b border-white/10">
      {/* Ambient glows */}
      <div className="pointer-events-none absolute -top-32 left-1/4 size-[520px] rounded-full bg-blue-600/15 blur-[140px]" />
      <div className="pointer-events-none absolute bottom-0 right-1/4 size-[440px] rounded-full bg-violet-600/15 blur-[130px]" />

      {/* Three.js lightweight 3D core & particles */}
      <HeroCanvas />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="mb-6 flex flex-wrap items-center gap-3"
          >
            <Badge
              variant="outline"
              className="border-cyan-400/40 bg-cyan-500/10 px-3 py-1 font-mono text-[11px] uppercase tracking-widest text-cyan-300"
            >
              Atharva University · Mumbai, India
            </Badge>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-slate-900/70 px-3 py-1 text-xs text-slate-300">
              <Calendar className="size-3.5 text-blue-400" />
              {festival.date_display}
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08 }}
            className="font-heading text-5xl font-bold tracking-tight text-white sm:text-7xl lg:text-8xl"
          >
            TECHITHON
            <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-violet-400 bg-clip-text text-transparent">
              &apos;27
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.16 }}
            className="mt-4 font-mono text-sm font-semibold uppercase tracking-[0.22em] text-cyan-300 sm:text-base"
          >
            {festival.tagline}
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.24 }}
            className="mt-5 max-w-2xl text-base text-slate-300 leading-relaxed sm:text-xl"
          >
            {festival.subtitle} Join developers, AI researchers, robotics engineers, and
            creators at Atharva University&apos;s flagship annual technology festival.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.32 }}
            className="mt-9 flex flex-wrap items-center gap-4"
          >
            <Link
              href="/register"
              className="inline-flex h-12 items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-cyan-500 to-blue-600 px-6 text-sm font-semibold text-white shadow-xl shadow-cyan-500/25 hover:opacity-95 transition"
            >
              <Sparkles className="size-4" />
              Register Now
              <ArrowRight className="size-4" />
            </Link>

            <Link
              href="/events"
              className="inline-flex h-12 items-center gap-2 rounded-xl border border-white/15 bg-slate-900/75 px-6 text-sm font-semibold text-slate-100 hover:border-cyan-400/50 hover:bg-slate-900 transition"
            >
              <Terminal className="size-4 text-cyan-400" />
              Explore Events
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.44 }}
            className="mt-12 flex flex-wrap items-center gap-6 border-t border-white/10 pt-6 text-xs text-slate-400"
          >
            <span className="inline-flex items-center gap-2">
              <MapPin className="size-4 text-cyan-400" />
              {festival.venue}
            </span>
            <span className="font-mono text-slate-500">
              Google OAuth 2.0 · Instant TECH27 Pass · Live Leaderboards
            </span>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
