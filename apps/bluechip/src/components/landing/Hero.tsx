import { m as motion } from "framer-motion";
import { useEffect, useState } from "react";
import { ArrowRight, Calendar } from "lucide-react";
import { HeroVideo } from "./HeroVideo";
import { RegistrationButton } from "@/components/RegistrationButton";
import { FlankedEyebrow } from "@/components/brand/BrandPrimitives";
import { getNextMasterclass } from "@/lib/masterclass-schedule";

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
    <section className="relative overflow-hidden pt-28 pb-20 lg:pt-36 lg:pb-28">
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: "var(--gradient-hero)" }}
      />
      <div className="pointer-events-none absolute inset-0 stage-vignette" />

      <div className="container relative mx-auto max-w-7xl px-6">
        <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.06fr] xl:gap-16">
          <div>
            <motion.div
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <FlankedEyebrow>For 5+ Yrs Experience · Free Live Masterclass</FlankedEyebrow>
            </motion.div>

            <motion.h1
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.08 }}
              className="mt-4 font-display font-bold leading-[1.14] tracking-tight text-ivory"
              style={{ fontSize: "clamp(1.85rem, 1.3rem + 1.8vw, 2.75rem)" }}
            >
              Get{" "}
              <span className="gradient-gold-text italic font-semibold">
                10X More Interview Opportunities
              </span>{" "}
              Using AI Career Systems
            </motion.h1>

            <motion.p
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.14 }}
              className="mt-5 max-w-xl text-base sm:text-lg leading-relaxed text-muted-foreground"
            >
              Build an AI-powered career system to get seen, shortlisted, and paid better — even
              during layoffs and slow hiring.
            </motion.p>

            <motion.div
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-soft"
            >
              <span className="inline-flex items-center gap-2 font-medium text-ivory">
                <Calendar className="h-4 w-4 text-gold" aria-hidden="true" />
                <span>{session?.dateLabel ?? "Next session"}</span>
              </span>
              <span aria-hidden="true" className="text-gold/55">
                ·
              </span>
              <span>{session?.timeLabel ?? "—"}</span>
              <span aria-hidden="true" className="text-gold/55">
                ·
              </span>
              <span>90 min Live · English</span>
            </motion.div>

            <motion.div
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.25 }}
              className="mt-7 flex flex-wrap items-center gap-3.5"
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
