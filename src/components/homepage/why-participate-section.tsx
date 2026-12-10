import { Brain, Code2, Lightbulb, Rocket, Trophy, Users2 } from "lucide-react";

const REASONS = [
  {
    icon: Code2,
    title: "Technical Depth",
    color: "bg-blue-50 text-[#2563EB] border-blue-200",
    description:
      "Tackle real systems, algorithmic, and hardware engineering challenges curated by faculty and technical leads.",
  },
  {
    icon: Brain,
    title: "Problem-Solving Under Pressure",
    color: "bg-sky-50 text-[#0284C7] border-sky-200",
    description:
      "Sharpen analytical thinking and debugging speed in timed qualifiers and focused engineering sprints.",
  },
  {
    icon: Lightbulb,
    title: "Applied Innovation",
    color: "bg-amber-50 text-[#D97706] border-amber-200",
    description:
      "Move beyond conceptual slides—build working prototypes, AI workflows, and responsive software products.",
  },
  {
    icon: Users2,
    title: "Teamwork & Leadership",
    color: "bg-indigo-50 text-[#4F46E5] border-indigo-200",
    description:
      "Collaborate across disciplines with teammates, dividing architecture, interface design, and delivery roles.",
  },
  {
    icon: Rocket,
    title: "Creative Exploration",
    color: "bg-violet-50 text-[#7C3AED] border-violet-200",
    description:
      "Experiment cleanly with modern frameworks, embedded hardware, and human-centered product engineering.",
  },
  {
    icon: Trophy,
    title: "Verified Recognition",
    color: "bg-emerald-50 text-[#059669] border-emerald-200",
    description:
      "Earn official winner podium placements, verified digital credentials, and live leaderboard recognition.",
  },
];

export function WhyParticipateSection() {
  return (
    <section className="border-b border-[#E5E7EB] bg-[#F8FAFC] py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center space-y-3 mb-14">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#2563EB]">
            04 · Why Participate
          </p>
          <h2 className="font-heading text-3xl font-bold text-[#172554] sm:text-4xl">
            Built for Curious Minds &amp; Competitive Builders
          </h2>
          <p className="text-sm text-[#64748B] sm:text-base">
            Every track at TECHITHON&apos;27 is structured to reward engineering discipline,
            teamwork, and original execution.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {REASONS.map((reason) => (
            <div
              key={reason.title}
              className="minimal-card minimal-card-hover rounded-lg p-6 space-y-3 bg-[#FFFFFF]"
            >
              <div
                className={`inline-flex size-10 items-center justify-center rounded-md border ${reason.color}`}
              >
                <reason.icon className="size-5" aria-hidden="true" />
              </div>
              <h3 className="font-heading text-lg font-semibold text-[#172554]">
                {reason.title}
              </h3>
              <p className="text-sm leading-relaxed text-[#64748B]">
                {reason.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
