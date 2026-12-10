import { m as motion } from "framer-motion";
import {
  BarChart3,
  Compass,
  Sparkles,
  FileText,
  Users,
  MessageSquare,
  Handshake,
  TrendingUp,
  ArrowRight,
  Calendar,
} from "lucide-react";
import { RegistrationButton } from "@/components/RegistrationButton";

const blue = [
  {
    letter: "B",
    icon: BarChart3,
    title: "Benchmark The Market",
    desc: "Understand hiring trends, role demand, salary bands, and industry movement.",
  },
  {
    letter: "L",
    icon: Compass,
    title: "Locate Hidden Opportunities",
    desc: "Find roles before they become crowded job-portal listings.",
  },
  {
    letter: "U",
    icon: Sparkles,
    title: "Upgrade Your Skill Signal",
    desc: "Identify the skills that make you relevant in the AI age.",
  },
  {
    letter: "E",
    icon: FileText,
    title: "Engineer Your Career Assets",
    desc: "Build CV, LinkedIn, portfolio, proof points, and career story.",
  },
];

const chip = [
  {
    letter: "C",
    icon: Users,
    title: "Connect With Decision Makers",
    desc: "Use referrals, networking, and smart outreach.",
  },
  {
    letter: "H",
    icon: MessageSquare,
    title: "Handle Interviews With Confidence",
    desc: "Prepare answers, stories, objections, and role-specific positioning.",
  },
  {
    letter: "I",
    icon: Handshake,
    title: "Influence The Offer",
    desc: "Negotiate salary, role, joining terms, and growth path.",
  },
  {
    letter: "P",
    icon: TrendingUp,
    title: "Progress Inside The Company",
    desc: "Grow after joining through visibility, leadership, and continuous skill-building.",
  },
];

const journey = [
  "Market",
  "Skills",
  "Assets",
  "Outreach",
  "Interview",
  "Negotiate",
  "Join",
  "Grow",
];

type Step = (typeof blue)[number];

function StepCard({ step, index }: { step: Step; index: number }) {
  const Icon = step.icon;
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.45, delay: index * 0.06 }}
      className="relative rounded-2xl glass p-6 border-glow hover:bg-white/[0.06] transition"
    >
      <div className="flex items-start justify-between">
        <div className="font-display text-5xl font-bold gradient-text leading-none">
          {step.letter}
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-electric/10 ring-1 ring-electric/30">
          <Icon className="h-5 w-5 text-electric" />
        </div>
      </div>
      <div className="mt-5 font-display text-base font-semibold tracking-tight">
        {step.title}
      </div>
      <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
        {step.desc}
      </p>
    </motion.div>
  );
}

export function BlueChipSystem() {

  return (
    <section id="system-framework" className="relative py-28">
      <div
        className="absolute left-1/2 top-10 h-[420px] w-[720px] -translate-x-1/2 rounded-full opacity-25 blur-3xl pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, oklch(0.6 0.22 250 / 60%), transparent 70%)",
        }}
      />

      <div className="container relative mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-3xl text-center"
        >
          <p className="text-xs uppercase tracking-[0.3em] text-electric font-semibold">
            The Framework
          </p>
          <h2 className="mt-4 text-4xl md:text-5xl font-bold tracking-tight leading-[1.1]">
            The <span className="gradient-text">B.L.U.E. C.H.I.P.</span> Career
            System
          </h2>
          <p className="mt-5 text-[15px] md:text-base text-muted-foreground leading-relaxed">
            An end-to-end operating system for your career — from market intel
            to long-term growth.
          </p>
        </motion.div>

        {/* B.L.U.E. */}
        <div className="mt-14">
          <div className="mb-5 flex items-center gap-3">
            <span className="rounded-full glass-strong px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.25em] text-electric">
              B.L.U.E.
            </span>
            <span className="text-xs text-muted-foreground">
              Position yourself for the right opportunities
            </span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {blue.map((s, i) => (
              <StepCard key={s.letter} step={s} index={i} />
            ))}
          </div>
        </div>

        {/* C.H.I.P. */}
        <div className="mt-10">
          <div className="mb-5 flex items-center gap-3">
            <span className="rounded-full glass-strong px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.25em] text-electric">
              C.H.I.P.
            </span>
            <span className="text-xs text-muted-foreground">
              Convert, negotiate, and compound long-term
            </span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {chip.map((s, i) => (
              <StepCard key={s.letter} step={s} index={i} />
            ))}
          </div>
        </div>

        {/* Journey strip */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mt-14 rounded-2xl glass-strong p-5 md:p-6"
        >
          <p className="text-center text-[11px] uppercase tracking-[0.25em] text-muted-foreground font-semibold">
            The full journey
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 md:gap-3">
            {journey.map((step, i) => (
              <div key={step} className="flex items-center gap-2 md:gap-3">
                <span className="rounded-full glass px-3 py-1.5 text-xs md:text-sm font-medium text-foreground">
                  {step}
                </span>
                {i < journey.length - 1 && (
                  <ArrowRight className="h-3.5 w-3.5 text-electric" />
                )}
              </div>
            ))}
          </div>
        </motion.div>

        {/* Closing */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55, delay: 0.1 }}
          className="mt-12 text-center"
        >
          <p className="font-display text-xl md:text-2xl text-muted-foreground">
            That's not a one-time job program.
          </p>
          <p className="mt-2 font-display text-2xl md:text-3xl font-semibold tracking-tight">
            That's a long-term{" "}
            <span className="gradient-text">career operating system.</span>
          </p>

          <div className="mt-8 flex justify-center">
            <RegistrationButton
              className="group inline-flex items-center gap-2 rounded-xl gradient-electric px-6 py-3.5 text-sm font-semibold text-primary-foreground glow-electric-sm transition hover:scale-[1.02] hover:glow-electric"
            >
              <Calendar className="h-4 w-4" />
              Attend Free Live Masterclass
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </RegistrationButton>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
