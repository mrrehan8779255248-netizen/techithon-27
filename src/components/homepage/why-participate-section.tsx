import { Brain, Code2, Lightbulb, Rocket, Trophy, Users2 } from "lucide-react";

const REASONS = [
  {
    icon: Code2,
    title: "Technical Depth",
    description: "Tackle real systems, algorithmic, and hardware engineering challenges curated by faculty and technical leads.",
  },
  {
    icon: Brain,
    title: "Problem-Solving Under Pressure",
    description: "Sharpen analytical thinking and debugging speed in timed qualifiers and live hackathon sprints.",
  },
  {
    icon: Lightbulb,
    title: "Applied Innovation",
    description: "Move beyond slides—build working prototypes, AI workflows, and responsive software products.",
  },
  {
    icon: Users2,
    title: "Teamwork & Leadership",
    description: "Collaborate across disciplines with teammates, dividing architecture, design, and delivery roles.",
  },
  {
    icon: Rocket,
    title: "Creative Exploration",
    description: "Experiment freely with emerging stacks, microcontrollers, and human-centered UI design.",
  },
  {
    icon: Trophy,
    title: "Verified Recognition",
    description: "Earn official winner podium honors, merit certificates, and live leaderboard recognition.",
  },
];

export function WhyParticipateSection() {
  return (
    <section className="border-b border-white/10 bg-[#050a18] py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center space-y-3 mb-14">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-cyan-400">
            04 // Why Participate
          </p>
          <h2 className="font-heading text-3xl font-bold text-white sm:text-4xl">
            Built for Curious Minds &amp; Competitive Builders
          </h2>
          <p className="text-sm text-slate-400 sm:text-base">
            Every track at TECHITHON&apos;27 is structured to reward real engineering craft,
            collaboration, and bold ideas.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {REASONS.map((reason) => (
            <div
              key={reason.title}
              className="glass-panel glass-panel-hover rounded-xl p-6 space-y-3"
            >
              <div className="inline-flex size-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600/20 to-cyan-500/20 border border-cyan-500/30 text-cyan-300">
                <reason.icon className="size-5" />
              </div>
              <h3 className="font-heading text-lg font-semibold text-white">
                {reason.title}
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                {reason.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
