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
import { FlankedEyebrow, LetterTile } from "@/components/brand/BrandPrimitives";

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

const steps = [...blue, ...chip];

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
      className="group relative rounded-2xl emerald-card-elevated p-6 transition-transform hover:-translate-y-1"
    >
      <div className="flex items-start justify-between">
        <LetterTile letter={step.letter} size="md" />
        <div className="flex h-10 w-10 items-center justify-center rounded-full border border-ivory/15 bg-emerald-deep/80 text-gold">
          <Icon className="h-4.5 w-4.5" aria-hidden="true" />
        </div>
      </div>
      <h3 className="mt-5 font-display text-lg font-semibold tracking-tight text-ivory">
        {step.title}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.desc}</p>
    </motion.div>
  );
}

export function BlueChipSystem() {
  return (
    <section id="system-framework" className="relative py-24 sm:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-12 h-[420px] w-[720px] -translate-x-1/2 rounded-full opacity-35 blur-3xl"
        style={{
          background: "radial-gradient(circle, oklch(0.76 0.125 68 / 18%), transparent 70%)",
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
          <FlankedEyebrow>The Framework</FlankedEyebrow>
          <h2 className="mt-4 font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight leading-[1.12] text-ivory">
            The <span className="gradient-gold-text">B.L.U.E. C.H.I.P.</span> Career System
          </h2>
          <p className="mt-4 text-base text-muted-foreground leading-relaxed">
            An end-to-end operating system for your career — from market intel to long-term growth.
          </p>
        </motion.div>

        {/* Unified B.L.U.E. C.H.I.P. Career System */}
        <div className="mt-14">
          <div className="mb-10 flex flex-col items-center gap-5 text-center">
            <div
              className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 lg:gap-7"
              aria-hidden="true"
            >
              <div className="flex items-center gap-2.5 sm:gap-3.5">
                {blue.map((s) => (
                  <LetterTile
                    key={s.letter}
                    letter={s.letter}
                    size="lg"
                    className="h-14 w-14 rounded-xl text-2xl sm:h-16 sm:w-16 sm:rounded-2xl sm:text-3xl lg:h-20 lg:w-20 lg:text-4xl"
                  />
                ))}
              </div>
              <span className="hidden h-2 w-2 rotate-45 rounded-[2px] bg-gold/80 lg:inline-block" />
              <div className="flex items-center gap-2.5 sm:gap-3.5">
                {chip.map((s) => (
                  <LetterTile
                    key={s.letter}
                    letter={s.letter}
                    size="lg"
                    className="h-14 w-14 rounded-xl text-2xl sm:h-16 sm:w-16 sm:rounded-2xl sm:text-3xl lg:h-20 lg:w-20 lg:text-4xl"
                  />
                ))}
              </div>
            </div>

            <div className="inline-flex flex-wrap items-center justify-center gap-2.5 sm:gap-3.5">
              <span className="pill-emerald-outline inline-flex items-center rounded-full px-4 py-2 font-display text-sm sm:text-base font-medium">
                Market Reality
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
              <span className="pill-emerald-outline inline-flex items-center rounded-full px-4 py-2 font-display text-sm sm:text-base font-medium">
                Your Positioning
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
              <span className="pill-ivory inline-flex items-center gap-1.5 rounded-full px-5 py-2 font-display text-sm sm:text-base font-bold">
                <span>Career</span>
                <span className="font-slab uppercase tracking-wide">OPPORTUNITIES</span>
              </span>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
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
          className="mt-14 rounded-3xl emerald-card p-6 sm:p-7"
        >
          <div className="text-center">
            <FlankedEyebrow>The Full Journey</FlankedEyebrow>
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5 md:gap-3">
            {journey.map((step, i) => {
              const isLast = i === journey.length - 1;
              return (
                <div key={step} className="flex items-center gap-2.5 md:gap-3">
                  <span
                    className={
                      isLast
                        ? "rounded-full pill-ivory px-4 py-1.5 font-slab text-xs md:text-sm font-bold uppercase tracking-wide"
                        : "rounded-full pill-emerald-outline px-3.5 py-1.5 font-display text-xs md:text-sm font-medium"
                    }
                  >
                    {step}
                  </span>
                  {!isLast && <ArrowRight className="h-3.5 w-3.5 text-gold" aria-hidden="true" />}
                </div>
              );
            })}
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
            That&apos;s not a one-time job program.
          </p>
          <p className="mt-2 font-display text-2xl md:text-3xl font-bold tracking-tight text-ivory">
            That&apos;s a long-term{" "}
            <span className="gradient-gold-text italic">career operating system.</span>
          </p>

          <div className="mt-8 flex justify-center">
            <RegistrationButton className="group inline-flex min-h-12 items-center gap-2.5 rounded-full pill-ivory px-7 py-3.5 text-sm font-bold transition-transform hover:scale-[1.02]">
              <Calendar className="h-4 w-4 text-ivory-foreground" aria-hidden="true" />
              <span>Attend Free Live Masterclass</span>
              <ArrowRight
                className="h-4 w-4 text-gold-deep transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </RegistrationButton>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
