import { m as motion } from "framer-motion";
import {
  Compass,
  Target,
  BarChart3,
  Sparkles,
  Linkedin,
  Mic,
  Cpu,
  Zap,
} from "lucide-react";
import { useState } from "react";

const tools = [
  {
    icon: Compass,
    name: "ClarityOS",
    title: "Self Discovery & Career Clarity",
    desc: "AI-mapped value, drivers and edge so every move compounds.",
    metric: "12 min audit",
    color: "from-sky-400 to-blue-500",
  },
  {
    icon: Target,
    name: "TrajectoryAI",
    title: "Career Vision & Goal Mapping",
    desc: "Engineer a 3-year executive roadmap with quarterly milestones.",
    metric: "3-yr roadmap",
    color: "from-blue-400 to-indigo-500",
  },
  {
    icon: BarChart3,
    name: "MarketScope",
    title: "AI-Powered Market Research",
    desc: "Decode roles, companies and salary bands in your target market.",
    metric: "10k+ signals",
    color: "from-cyan-400 to-sky-500",
  },
  {
    icon: Sparkles,
    name: "BrandForge",
    title: "Personal Branding + Resume Mastery",
    desc: "Signature narrative, ATS-ready resume and portfolio engineered for recruiters and decision-makers.",
    metric: "Resume + Story",
    color: "from-indigo-400 to-violet-500",
  },
  {
    icon: Linkedin,
    name: "AuthorityEngine",
    title: "LinkedIn Authority Engine™",
    desc: "Turn your profile into a recruiter magnet with inbound flow.",
    metric: "10x inbound",
    color: "from-blue-500 to-cyan-400",
  },
  {
    icon: Mic,
    name: "OfferLab",
    title: "Interview & Salary Negotiation",
    desc: "Frameworks to add ₹15–50L to your next offer with confidence.",
    metric: "+₹15–50L",
    color: "from-sky-500 to-blue-600",
  },
];

export function System() {
  const [active, setActive] = useState(0);

  return (
    <section id="system" className="relative py-28 overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-40" />
      <div className="absolute left-1/2 top-20 h-72 w-72 -translate-x-1/2 rounded-full bg-electric/20 blur-[120px]" />

      <div className="container relative mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-3xl text-center"
        >
          <div className="inline-flex items-center gap-2 rounded-full glass px-4 py-1.5">
            <Cpu className="h-3.5 w-3.5 text-electric" />
            <p className="text-xs uppercase tracking-[0.2em] text-electric font-semibold">
              The AI Stack
            </p>
          </div>
          <h2 className="mt-5 text-4xl md:text-5xl font-bold tracking-tight">
            6 AI Tools. <span className="gradient-text">One Unfair Advantage.</span>
          </h2>
          <p className="mt-4 text-muted-foreground">
            A purpose-built operating system of six intelligent tools — engineered to
            compress months of career work into weeks.
          </p>
        </motion.div>

        {/* Orbital tool selector */}
        <div className="mt-20 grid gap-10 lg:grid-cols-[1fr_1.1fr] items-center">
          {/* Left: live preview card */}
          <motion.div
            key={active}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="relative rounded-3xl glass-strong border-glow p-8 overflow-hidden"
          >
            <div className={`absolute -top-24 -right-24 h-64 w-64 rounded-full bg-gradient-to-br ${tools[active].color} opacity-25 blur-[80px]`} />

            <div className="relative flex items-start justify-between">
              <div className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${tools[active].color} glow-electric-sm`}>
                {(() => {
                  const Icon = tools[active].icon;
                  return <Icon className="h-6 w-6 text-white" />;
                })()}
              </div>
              <div className="text-right">
                <p className="font-display text-[10px] uppercase tracking-[0.25em] text-muted-foreground">Tool</p>
                <p className="font-display text-2xl font-bold">0{active + 1}<span className="text-muted-foreground">/06</span></p>
              </div>
            </div>

            <div className="relative mt-8">
              <p className="text-xs uppercase tracking-[0.2em] text-electric font-semibold">
                {tools[active].name}
              </p>
              <h3 className="mt-2 font-display text-2xl md:text-3xl font-bold">
                {tools[active].title}
              </h3>
              <p className="mt-3 text-muted-foreground">{tools[active].desc}</p>
            </div>

            <div className="relative mt-8 flex items-center justify-between rounded-xl bg-white/[0.04] border border-white/[0.06] p-4">
              <div className="flex items-center gap-3">
                <div className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-electric opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-electric" />
                </div>
                <span className="text-xs text-muted-foreground">AI module active</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs font-display font-semibold text-electric">
                <Zap className="h-3.5 w-3.5" />
                {tools[active].metric}
              </div>
            </div>

            {/* Progress dots */}
            <div className="relative mt-6 flex gap-1.5">
              {tools.map((_, i) => (
                <div
                  key={i}
                  className={`h-1 flex-1 rounded-full transition-all ${
                    i === active ? "bg-electric" : "bg-white/10"
                  }`}
                />
              ))}
            </div>
          </motion.div>

          {/* Right: tool list */}
          <div className="grid gap-3 sm:grid-cols-2">
            {tools.map((t, i) => {
              const isActive = i === active;
              return (
                <motion.button
                  key={t.name}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => setActive(i)}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: i * 0.05 }}
                  className={`group relative text-left rounded-2xl p-5 transition-all ${
                    isActive
                      ? "glass-strong border-glow"
                      : "glass hover:bg-white/[0.06]"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${t.color} ${isActive ? "glow-electric-sm" : "opacity-80"}`}>
                      <t.icon className="h-4.5 w-4.5 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-display text-[10px] uppercase tracking-[0.2em] text-electric font-semibold">
                          {t.name}
                        </p>
                        <span className="text-[10px] text-muted-foreground">0{i + 1}</span>
                      </div>
                      <h4 className="mt-0.5 font-display text-sm font-semibold truncate">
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
