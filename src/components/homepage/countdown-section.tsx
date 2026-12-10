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
    <section className="border-b border-[#E5E7EB] bg-[#F8FAFC] py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-xl bg-gradient-to-r from-[#172554] via-[#1E3A8A] to-[#172554] p-6 sm:p-8 flex flex-col items-center justify-between gap-8 lg:flex-row text-white shadow-lg shadow-blue-950/15">
          <div className="space-y-1.5 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em] text-sky-300">
              <Clock className="size-3.5 text-sky-300" aria-hidden="true" />
              Festival Countdown
            </div>
            <h2 className="font-heading text-2xl font-bold text-white sm:text-3xl">
              {timeLeft?.expired
                ? "TECHITHON'27 Schedule Window Reached"
                : "Counting Down to Ignition"}
            </h2>
            <p className="text-sm text-slate-300">
              {festival.date_display}
            </p>
          </div>

          <div className="grid grid-cols-4 gap-3 sm:gap-4">
            {blocks.map((block) => (
              <div
                key={block.label}
                className="flex min-w-[68px] flex-col items-center rounded-lg border border-white/15 bg-white/10 backdrop-blur px-3 py-3.5 sm:min-w-[92px] sm:px-5"
              >
                <span className="font-mono text-2xl font-bold tabular-nums text-sky-300 sm:text-4xl">
                  {block.value}
                </span>
                <span className="mt-1 text-[10px] font-mono uppercase tracking-widest text-slate-200">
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
