import { m as motion } from "framer-motion";
import { useEffect, useState } from "react";
import { ArrowRight, Calendar, Clock, Video, Globe } from "lucide-react";
import { HeroVideo } from "./HeroVideo";
import { RegistrationButton } from "@/components/RegistrationButton";
import { FlankedEyebrow, PositioningBridge } from "@/components/brand/BrandPrimitives";
import { getNextMasterclass } from "@/lib/masterclass-schedule";

const badges = ["AI Powered", "Recruiter Backed", "ATS Optimized", "LinkedIn Authority System"];

export function Hero() {
  const [session, setSession] = useState(() => getNextMasterclass());

  useEffect(() => {
    const refresh = () => {
      const next = getNextMasterclass();
      setSession((current) => (current.utcMs === next.utcMs ? current : next));
    };
    refresh();
    const id = setInterval(refresh, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="relative overflow-hidden pt-28 pb-20 lg:pt-32 lg:pb-24">
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: "var(--gradient-hero)" }}
      />
      <div className="pointer-events-none absolute inset-0 stage-vignette" />

      <div className="container relative mx-auto max-w-7xl px-6">
        <div className="grid items-center gap-12 lg:grid-cols-[1.06fr_1fr] xl:gap-16">
          <div>
            <motion.div
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <FlankedEyebrow>The AI Career Operating System</FlankedEyebrow>
            </motion.div>

            <motion.p
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.05 }}
              className="mt-5 text-xs font-semibold uppercase tracking-[0.18em] text-gold"
            >
              Attention! Working professionals with 5+ Years of Experience
            </motion.p>

            <motion.h1
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="mt-4 font-display font-bold leading-[1.14] tracking-tight text-ivory"
              style={{ fontSize: "clamp(1.85rem, 1.3rem + 2.3vw, 3.15rem)" }}
            >
              How To Get{" "}
              <span className="gradient-gold-text italic font-semibold">
                10X More Interview Opportunities
              </span>{" "}
              Using AI-Powered Career Systems — Even During Layoffs, Slow Hiring &amp; Market
              Uncertainty
            </motion.h1>

            <motion.p
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.18 }}
              className="mt-6 max-w-2xl text-base sm:text-lg leading-relaxed text-muted-foreground"
            >
              Build Your AI-Powered Career System To Get Seen, Shortlisted &amp; Paid Better In A
              Shifting Job Market.
            </motion.p>

            {/* Signature positioning -> opportunities visual cue */}
            <motion.div
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.22 }}
              className="mt-7"
            >
              <PositioningBridge
                from="Your Positioning"
                toPrefix="Career"
                toEmphasis="OPPORTUNITIES"
                compact
                className="justify-start"
              />
            </motion.div>

            <motion.div
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.25 }}
              className="mt-7 flex flex-wrap items-center gap-2.5"
            >
              {[
                { icon: Calendar, label: session?.dateLabel ?? "Next session" },
                { icon: Clock, label: session?.timeLabel ?? "—" },
                { icon: Video, label: "90 min Live Masterclass" },
                { icon: Globe, label: "English" },
              ].map(({ icon: Icon, label }) => (
                <span
                  key={label}
                  className="inline-flex items-center gap-1.5 rounded-full pill-emerald-outline px-3.5 py-1.5 text-xs font-medium"
                >
                  <Icon className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                  <span>{label}</span>
                </span>
              ))}
            </motion.div>

            <motion.div
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="mt-8 flex flex-wrap items-center gap-4"
            >
              <RegistrationButton className="group inline-flex min-h-12 items-center gap-2.5 rounded-full pill-ivory px-7 py-3.5 text-sm font-bold transition-transform hover:scale-[1.02]">
                <Calendar className="h-4 w-4 text-ivory-foreground" aria-hidden="true" />
                <span>Attend Free Live Masterclass</span>
                <ArrowRight
                  className="h-4 w-4 text-gold-deep transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </RegistrationButton>
              <a
                href="#coach"
                className="inline-flex min-h-12 items-center gap-2 rounded-full pill-emerald-outline px-6 py-3.5 text-sm font-semibold transition-colors hover:bg-white/10"
              >
                Meet Your Coach
              </a>
            </motion.div>

            <motion.div
              initial={false}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.45 }}
              className="mt-9 flex flex-wrap gap-2.5"
            >
              {badges.map((b) => (
                <span
                  key={b}
                  className="inline-flex items-center gap-2 rounded-full border border-ivory/12 bg-emerald-deep/60 px-3.5 py-1.5 text-xs font-medium text-soft"
                >
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-gold" />
                  <span>{b}</span>
                </span>
              ))}
            </motion.div>
          </div>

          <motion.div
            initial={false}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.25 }}
            className="w-full"
          >
            <HeroVideo />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
