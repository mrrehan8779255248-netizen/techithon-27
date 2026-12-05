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
    <section className="border-b border-[#E5E7EB] bg-[#F8FAFC] py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="minimal-card flex flex-col items-center justify-between gap-8 rounded-lg bg-[#FFFFFF] p-6 sm:p-8 lg:flex-row">
          <div className="space-y-1.5 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em] text-[#64748B]">
              <Clock className="size-3.5 text-[#172554]" aria-hidden="true" />
              Festival Countdown
            </div>
            <h2 className="font-heading text-2xl font-bold text-[#172554] sm:text-3xl">
              {timeLeft?.expired
                ? "TECHITHON'27 Schedule Window Reached"
                : "Counting Down to TECHITHON'27"}
            </h2>
            <p className="text-sm text-[#64748B]">
              {festival.date_display}
              {!festival.is_date_confirmed && (
                <span className="ml-2 font-mono text-[11px] text-[#64748B]">
                  (Configurable placeholder — official dates announced by Atharva University)
                </span>
              )}
            </p>
          </div>

          <div className="grid grid-cols-4 gap-3 sm:gap-4">
            {blocks.map((block) => (
              <div
                key={block.label}
                className="flex min-w-[68px] flex-col items-center rounded-md border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-3.5 sm:min-w-[92px] sm:px-5"
              >
                <span className="font-mono text-2xl font-bold tabular-nums text-[#172554] sm:text-4xl">
                  {block.value}
                </span>
                <span className="mt-1 text-[10px] font-mono uppercase tracking-widest text-[#64748B]">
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
