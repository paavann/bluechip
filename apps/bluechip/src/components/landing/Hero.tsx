import { m as motion } from "framer-motion";
import { useEffect, useState } from "react";
import { ArrowRight, Sparkles, Calendar, Clock, Video, Globe } from "lucide-react";
import { HeroDashboard } from "./HeroDashboard";
import { RegistrationButton } from "@/components/RegistrationButton";
import { getNextMasterclass } from "@/lib/masterclass-schedule";


const badges = [
  "AI Powered",
  "Recruiter Backed",
  "ATS Optimized",
  "LinkedIn Authority System",
];

export function Hero() {
  const [session, setSession] = useState(() => getNextMasterclass());
  useEffect(() => {
    const refresh = () => {
      const next = getNextMasterclass();
      setSession((current) => current.utcMs === next.utcMs ? current : next);
    };
    refresh();
    const id = setInterval(refresh, 1000);
    return () => clearInterval(id);
  }, []);
  return (

    <section className="relative overflow-hidden pt-32 pb-24 lg:pt-40 lg:pb-32">
      <div className="absolute inset-0 grid-bg" />
      <div className="absolute inset-0" style={{ background: "var(--gradient-hero)" }} />

      <div className="container relative mx-auto max-w-7xl px-6">
        <div className="grid items-center gap-16 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <motion.div
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 text-xs font-medium text-muted-foreground"
            >
              <Sparkles className="h-3.5 w-3.5 text-electric" />
              The AI Career Operating System
            </motion.div>

            <motion.p
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.05 }}
              className="mt-5 text-xs font-semibold uppercase tracking-[0.18em] text-electric"
              style={{ color: "var(--electric)" }}
            >
              Attention! Working professionals with 5+ Years of Experience
            </motion.p>

            <motion.h1
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="mt-4 text-3xl font-bold leading-[1.15] tracking-tight md:text-4xl lg:text-5xl"
            >
              How To Get <span className="gradient-text">10X More Interview Opportunities</span> Using AI-Powered Career Systems — Even During Layoffs, Slow Hiring & Market Uncertainty
            </motion.h1>




            <motion.p
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="mt-6 max-w-2xl text-lg text-muted-foreground"
            >
              Build Your AI-Powered Career System To Get Seen, Shortlisted & Paid Better In A Shifting Job Market.
            </motion.p>


            <motion.div
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.25 }}
              className="mt-8 flex flex-wrap items-center gap-2.5"
            >
              {[
                { icon: Calendar, label: session?.dateLabel ?? "Next session" },
                { icon: Clock, label: session?.timeLabel ?? "—" },
                { icon: Video, label: "90 min Live Masterclass" },
                { icon: Globe, label: "English" },
              ].map(({ icon: Icon, label }) => (
                <span
                  key={label}
                  className="inline-flex items-center gap-1.5 rounded-full glass px-3 py-1.5 text-xs font-medium text-foreground"
                >
                  <Icon className="h-3.5 w-3.5" style={{ color: "var(--electric)" }} />
                  {label}
                </span>
              ))}
            </motion.div>

            <motion.div
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.3 }}
              className="mt-6 flex flex-wrap gap-4"
            >
              <RegistrationButton
                className="group inline-flex items-center gap-2 rounded-xl gradient-electric px-6 py-3.5 text-sm font-semibold text-primary-foreground glow-electric-sm transition hover:scale-[1.02] hover:glow-electric"
              >

                <Calendar className="h-4 w-4" />
                Attend Free Live Masterclass
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </RegistrationButton>
              <a
                href="#coach"
                className="inline-flex items-center gap-2 rounded-xl glass-strong px-6 py-3.5 text-sm font-semibold text-foreground transition hover:bg-white/10"
              >
                Meet Your Coach
              </a>
            </motion.div>

            <motion.div
              initial={false}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.5 }}
              className="mt-10 flex flex-wrap gap-2.5"
            >
              {badges.map((b) => (
                <span
                  key={b}
                  className="rounded-full glass px-3.5 py-1.5 text-xs font-medium text-muted-foreground"
                >
                  <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-electric animate-pulse-glow" style={{ backgroundColor: "var(--electric)" }} />
                  {b}
                </span>
              ))}
            </motion.div>
          </div>

          <motion.div
            initial={false}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.3 }}
          >
            <HeroDashboard />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
