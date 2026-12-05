"use client";

import { useEffect, useState } from "react";
import { Clock } from "lucide-react";
import type { FestivalInfoSetting } from "@/lib/services/festival-data";

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  expired: boolean;
}

function calcTimeLeft(targetIso: string): TimeLeft {
  const diff = new Date(targetIso).getTime() - Date.now();
  if (Number.isNaN(diff) || diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
  }
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    expired: false,
  };
}

export function CountdownSection({ festival }: { festival: FestivalInfoSetting }) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);

  useEffect(() => {
    const init = setTimeout(() => {
      setTimeLeft(calcTimeLeft(festival.start_date));
    }, 0);
    const timer = setInterval(() => {
      setTimeLeft(calcTimeLeft(festival.start_date));
    }, 1000);
    return () => {
      clearTimeout(init);
      clearInterval(timer);
    };
  }, [festival.start_date]);

  const blocks = [
    { label: "Days", value: timeLeft ? String(timeLeft.days).padStart(2, "0") : "--" },
    { label: "Hours", value: timeLeft ? String(timeLeft.hours).padStart(2, "0") : "--" },
    { label: "Minutes", value: timeLeft ? String(timeLeft.minutes).padStart(2, "0") : "--" },
    { label: "Seconds", value: timeLeft ? String(timeLeft.seconds).padStart(2, "0") : "--" },
  ];

  return (
    <section className="border-b border-white/10 bg-[#050a18] py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="glass-panel flex flex-col items-center justify-between gap-8 rounded-2xl p-6 sm:p-8 lg:flex-row">
          <div className="space-y-2 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em] text-cyan-400">
              <Clock className="size-3.5" />
              Festival Countdown
            </div>
            <h2 className="font-heading text-2xl font-bold text-white sm:text-3xl">
              {timeLeft?.expired
                ? "TECHITHON'27 Is Live"
                : "Counting Down to Ignition"}
            </h2>
            <p className="text-sm text-slate-400">
              {festival.date_display}
              {!festival.is_date_confirmed && (
                <span className="ml-2 font-mono text-[11px] text-amber-300/90">
                  [Configurable via Admin]
                </span>
              )}
            </p>
          </div>

          <div className="grid grid-cols-4 gap-3 sm:gap-5">
            {blocks.map((block) => (
              <div
                key={block.label}
                className="flex min-w-[70px] flex-col items-center rounded-xl border border-cyan-500/20 bg-[#040814]/90 px-3 py-4 sm:min-w-[96px] sm:px-5"
              >
                <span className="font-mono text-2xl font-bold tabular-nums text-white sm:text-4xl">
                  {block.value}
                </span>
                <span className="mt-1 text-[10px] font-mono uppercase tracking-widest text-cyan-400">
                  {block.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
