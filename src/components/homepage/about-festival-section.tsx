import Link from "next/link";
import { ArrowUpRight, Cpu, Layers, Users, Zap } from "lucide-react";

const PILLARS = [
  {
    icon: Cpu,
    title: "Technical Excellence",
    description:
      "Multi-track competitions spanning Algorithms, Artificial Intelligence, Autonomous Robotics, Web Engineering, and IoT Hardware.",
  },
  {
    icon: Zap,
    title: "Applied Innovation",
    description:
      "Hands-on problem solving under real engineering constraints, transforming classroom theory into working software and hardware.",
  },
  {
    icon: Users,
    title: "Collaborative Community",
    description:
      "Cross-disciplinary teams unite programmers, designers, and hardware builders to prototype ambitious solutions together.",
  },
  {
    icon: Layers,
    title: "Interactive Digital Arena",
    description:
      "Beyond campus stages, compete online in server-verified tech quizzes, coding sprints, logic ciphers, and live leaderboards.",
  },
];

export function AboutFestivalSection() {
  return (
    <section id="about" className="border-b border-white/10 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5 space-y-5">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-cyan-400">
              01 // About TECHITHON&apos;27
            </p>
            <h2 className="font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl">
              A Premier Stage for Student Builders &amp; Technologists
            </h2>
            <p className="text-base text-slate-300 leading-relaxed">
              TECHITHON&apos;27 is the flagship annual technology festival of Atharva University,
              Mumbai. Designed as a convergence point for engineering curiosity, competitive
              problem-solving, and creative product building, the festival brings students together
              to test ideas, ship real systems, and learn from peers and mentors.
            </p>
            <p className="text-sm text-slate-400 leading-relaxed">
              Every participant receives a verified <code className="font-mono text-cyan-300">TECH27</code>{" "}
              digital pass, access to individual and team competitions, interactive online challenges,
              and transparent live result publishing.
            </p>
            <div className="pt-2">
              <Link
                href="/about"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-400 hover:text-cyan-300 transition"
              >
                Explore the Full Festival Story
                <ArrowUpRight className="size-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 grid gap-4 sm:grid-cols-2">
            {PILLARS.map((item) => (
              <div
                key={item.title}
                className="glass-panel glass-panel-hover rounded-xl p-6 space-y-3"
              >
                <div className="inline-flex size-10 items-center justify-center rounded-lg border border-cyan-500/30 bg-cyan-500/10 text-cyan-300">
                  <item.icon className="size-5" />
                </div>
                <h3 className="font-heading text-lg font-semibold text-white">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed">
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
