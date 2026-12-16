import { m as motion } from "framer-motion";
import { Compass, Target, BarChart3, Sparkles, Linkedin, Mic, Zap } from "lucide-react";
import { useState } from "react";
import { FlankedEyebrow } from "@/components/brand/BrandPrimitives";

const tools = [
  {
    icon: Compass,
    name: "ClarityOS",
    title: "Self Discovery & Career Clarity",
    desc: "AI-mapped value, drivers and edge so every move compounds.",
    metric: "12 min audit",
  },
  {
    icon: Target,
    name: "TrajectoryAI",
    title: "Career Vision & Goal Mapping",
    desc: "Engineer a 3-year executive roadmap with quarterly milestones.",
    metric: "3-yr roadmap",
  },
  {
    icon: BarChart3,
    name: "MarketScope",
    title: "AI-Powered Market Research",
    desc: "Decode roles, companies and salary bands in your target market.",
    metric: "10k+ signals",
  },
  {
    icon: Sparkles,
    name: "BrandForge",
    title: "Personal Branding + Resume Mastery",
    desc: "Signature narrative, ATS-ready resume and portfolio engineered for recruiters and decision-makers.",
    metric: "Resume + Story",
  },
  {
    icon: Linkedin,
    name: "AuthorityEngine",
    title: "LinkedIn Authority Engine™",
    desc: "Turn your profile into a recruiter magnet with inbound flow.",
    metric: "10x inbound",
  },
  {
    icon: Mic,
    name: "OfferLab",
    title: "Interview & Salary Negotiation",
    desc: "Frameworks to add ₹15–50L to your next offer with confidence.",
    metric: "+₹15–50L",
  },
];

export function System() {
  const [active, setActive] = useState(0);
  const ActiveIcon = tools[active].icon;

  return (
    <section id="system" className="relative overflow-hidden py-24 sm:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-20 h-72 w-72 -translate-x-1/2 rounded-full bg-gold/10 blur-[120px]"
      />

      <div className="container relative mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-3xl text-center"
        >
          <FlankedEyebrow>The AI Stack</FlankedEyebrow>
          <h2 className="mt-4 font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-ivory">
            6 AI Tools.{" "}
            <span className="gradient-gold-text italic font-semibold">One Unfair Advantage.</span>
          </h2>
          <p className="mt-4 text-base text-muted-foreground">
            A purpose-built operating system of six intelligent tools — engineered to compress
            months of career work into weeks.
          </p>
        </motion.div>

        {/* Interactive tool showcase */}
        <div className="mt-16 grid items-center gap-8 lg:grid-cols-[1fr_1.1fr]">
          {/* Left: fixed-height preview card so hovering longer titles never shifts layout */}
          <div className="relative flex min-h-[465px] flex-col overflow-hidden rounded-3xl emerald-card-elevated p-7 sm:p-9">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 -right-20 h-56 w-56 rounded-full bg-gold/15 blur-[70px]"
            />

            <div className="relative flex items-start justify-between">
              <div className="amber-tile flex h-14 w-14 items-center justify-center rounded-2xl">
                <ActiveIcon className="h-6 w-6" aria-hidden="true" />
              </div>
              <div className="text-right">
                <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-muted-foreground">
                  Module
                </p>
                <p className="font-slab text-2xl font-bold text-ivory">
                  0{active + 1}
                  <span className="text-muted-foreground">/06</span>
                </p>
              </div>
            </div>

            <motion.div
              key={active}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="relative mt-8 flex-1"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
                {tools[active].name}
              </p>
              <h3 className="mt-2 font-display text-2xl md:text-3xl font-bold text-ivory">
                {tools[active].title}
              </h3>
              <p className="mt-3 text-base leading-relaxed text-muted-foreground">
                {tools[active].desc}
              </p>
            </motion.div>

            <div className="relative mt-auto pt-8">
              <div className="flex items-center justify-between rounded-xl border border-gold/25 bg-emerald-deep/80 p-4">
                <div className="flex items-center gap-2.5">
                  <span aria-hidden="true" className="h-2 w-2 rounded-full bg-gold" />
                  <span className="text-xs font-medium text-soft">AI module ready</span>
                </div>
                <div className="inline-flex items-center gap-1.5 rounded-full pill-ivory px-3 py-1 font-slab text-xs font-bold">
                  <Zap className="h-3.5 w-3.5 text-gold-deep" aria-hidden="true" />
                  <span>{tools[active].metric}</span>
                </div>
              </div>

              {/* Progress segments */}
              <div className="mt-6 flex gap-1.5" aria-hidden="true">
                {tools.map((_, i) => (
                  <div
                    key={i}
                    className={`h-1 flex-1 rounded-full transition-colors ${
                      i === active ? "bg-gold" : "bg-ivory/15"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Right: tool selector */}
          <div className="grid gap-3 sm:grid-cols-2" role="tablist" aria-label="AI Career Tools">
            {tools.map((t, i) => {
              const isActive = i === active;
              return (
                <motion.button
                  key={t.name}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => setActive(i)}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.35, delay: i * 0.04 }}
                  className={`group relative cursor-pointer rounded-2xl p-5 text-left transition-all ${
                    isActive
                      ? "emerald-card-elevated border-gold/55"
                      : "emerald-card hover:border-ivory/30"
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${
                        isActive ? "amber-tile" : "border border-gold/25 bg-emerald-deep text-gold"
                      }`}
                    >
                      <t.icon className="h-4.5 w-4.5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold">
                          {t.name}
                        </p>
                        <span className="font-slab text-[10px] text-muted-foreground">
                          0{i + 1}
                        </span>
                      </div>
                      <h4 className="mt-0.5 truncate font-display text-sm font-semibold text-ivory">
                        {t.title}
                      </h4>
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
