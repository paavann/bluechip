import { FlankedEyebrow } from "@bluechip/ui";
import { m as motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { engines } from "@/content";

export function EnginesSection() {
  return (
    <section id="engines" className="relative py-20 sm:py-24">
      <div className="container mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.55 }}
          className="mx-auto max-w-3xl text-center"
        >
          <FlankedEyebrow>The Diamond Advantage</FlankedEyebrow>
          <h2 className="mt-4 font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-ivory">
            Your experience is not the problem.{" "}
            <span className="gradient-gold-text italic font-semibold">
              The missing ecosystem is.
            </span>
          </h2>
          <p className="mt-5 font-slab text-sm sm:text-base font-bold tracking-wide text-gold">
            Ten career barriers. Ten strategic solutions. One integrated system.
          </p>
          <p className="mt-4 text-base text-muted-foreground leading-relaxed">
            Extraordinary career growth rarely comes from isolated efforts. Diamond brings together
            career intelligence, AI readiness, strategic positioning, execution and collective
            growth — so every action strengthens your next move.
          </p>
          <p className="mt-4 font-display text-lg sm:text-xl font-semibold italic text-ivory">
            Stop navigating your career by chance. Start engineering it by design.
          </p>
        </motion.div>

        <div className="mt-14 grid gap-4 md:grid-cols-2">
          {engines.map(([problem, behaviour, engine], idx) => (
            <motion.article
              key={problem}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.4, delay: (idx % 2) * 0.05 }}
              className="group emerald-card flex flex-col justify-between rounded-2xl p-5 sm:p-6 transition-transform hover:-translate-y-0.5 hover:border-gold/35"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="amber-tile inline-flex min-w-9 items-center justify-center rounded-lg px-2.5 py-1 font-slab text-xs font-extrabold">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span className="rounded-full border border-gold/25 bg-emerald-deep/80 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-gold">
                  {engine}
                </span>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2.5 sm:gap-3">
                <span className="rounded-full pill-emerald-outline px-3.5 py-1.5 text-xs sm:text-sm font-medium text-soft">
                  {problem}
                </span>
                <ArrowRight className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                <span className="font-display text-lg sm:text-xl font-bold text-ivory">
                  {behaviour}
                </span>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
