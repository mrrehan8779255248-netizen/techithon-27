import Link from "next/link";
import { ArrowUpRight, Cpu, Layers, Users, Zap } from "lucide-react";

const PILLARS = [
  {
    icon: Cpu,
    title: "Technical Excellence",
    accent: "bg-blue-50 text-[#2563EB] border-blue-200",
    description:
      "Multi-track competitions spanning Algorithms, Artificial Intelligence, Autonomous Robotics, Web Engineering, and IoT Hardware.",
  },
  {
    icon: Zap,
    title: "Applied Innovation",
    accent: "bg-sky-50 text-[#0284C7] border-sky-200",
    description:
      "Hands-on problem solving under engineering constraints, turning classroom theory into functional software and hardware.",
  },
  {
    icon: Users,
    title: "Collaborative Community",
    accent: "bg-indigo-50 text-[#4F46E5] border-indigo-200",
    description:
      "Individual innovators and multidisciplinary teams unite engineers, designers, and researchers on one unified platform.",
  },
  {
    icon: Layers,
    title: "Interactive Digital Arena",
    accent: "bg-emerald-50 text-[#059669] border-emerald-200",
    description:
      "Compete both on campus and online with server-verified tech quizzes, coding puzzles, logic ciphers, and live standings.",
  },
];

export function AboutFestivalSection() {
  return (
    <section id="about" className="border-b border-[#E5E7EB] bg-[#FFFFFF] py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5 space-y-5">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#2563EB]">
              01 · About TECHITHON&apos;27
            </p>
            <h2 className="font-heading text-3xl font-bold tracking-tight text-[#172554] sm:text-4xl">
              A Premier Stage for Student Builders &amp; Technologists
            </h2>
            <p className="text-base leading-relaxed text-[#475569]">
              TECHITHON&apos;27 is the flagship annual technology festival of Atharva University,
              Mumbai. Designed around WHERE INNOVATION MEETS IMAGINATION, it brings students
              together to design, build, compete, and publish real technical work.
            </p>
            <p className="text-sm leading-relaxed text-[#64748B]">
              Every participant receives a unique{" "}
              <code className="rounded bg-blue-50 px-1.5 py-0.5 font-mono text-xs text-[#1E40AF] border border-blue-200">
                TECH27
              </code>{" "}
              participant identifier alongside unique per-event{" "}
              <code className="rounded bg-indigo-50 px-1.5 py-0.5 font-mono text-xs text-[#4338CA] border border-indigo-200">
                REG27
              </code>{" "}
              registration records.
            </p>
            <div className="pt-2">
              <Link
                href="/about"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:text-[#172554] transition"
              >
                Explore the Full Festival Story
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 grid gap-4 sm:grid-cols-2">
            {PILLARS.map((item) => (
              <div
                key={item.title}
                className="minimal-card minimal-card-hover rounded-lg p-6 space-y-3"
              >
                <div
                  className={`inline-flex size-10 items-center justify-center rounded-md border ${item.accent}`}
                >
                  <item.icon className="size-5" aria-hidden="true" />
                </div>
                <h3 className="font-heading text-lg font-semibold text-[#172554]">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#64748B]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
