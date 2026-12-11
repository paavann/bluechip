import { FlankedEyebrow } from "@bluechip/ui";
import { m as motion } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";

const comparisons = [
  ["Knowing what to do", "Doing it every week"],
  ["Learning alone", "A system and a tribe around you"],
  ["AI as a threat", "AI as a copilot"],
  ["Silent expertise", "Visible authority"],
  ["Motivation that fades", "Tracking and accountability"],
  ["Scattered courses", "One connected implementation environment"],
] as const;

export function ComparisonSection() {
  return (
    <section className="relative py-20 sm:py-24">
      <div className="container mx-auto max-w-5xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.55 }}
          className="mx-auto max-w-3xl text-center"
        >
          <FlankedEyebrow>The Distinction</FlankedEyebrow>
          <h2 className="mt-4 font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-ivory">
            Same market. <span className="gradient-gold-text italic font-semibold">Two speeds.</span>
          </h2>
        </motion.div>

        <div className="mt-12 overflow-hidden rounded-3xl emerald-card-elevated">
          {/* Header Row */}
          <div className="hidden grid-cols-[1fr_auto_1fr] items-center gap-4 border-b border-ivory/12 bg-emerald-deep/75 px-6 py-4 sm:grid">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Learning the path
            </span>
            <span className="w-5" aria-hidden="true" />
            <span className="inline-flex w-fit rounded-full pill-ivory px-3.5 py-1 font-slab text-[11px] font-bold uppercase tracking-wider">
              Moving faster with Apex
            </span>
          </div>

          <div className="divide-y divide-ivory/10">
            {comparisons.map(([from, to], idx) => (
              <motion.div
                key={from}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-30px" }}
                transition={{ duration: 0.35, delay: idx * 0.04 }}
                className="grid items-center gap-3 p-5 sm:grid-cols-[1fr_auto_1fr] sm:px-6 sm:py-5"
              >
                <span className="rounded-xl border border-ivory/10 bg-emerald-deep/50 px-4 py-2.5 text-sm text-muted-foreground">
                  {from}
                </span>
                <ArrowRight className="hidden h-4 w-4 text-gold sm:block" aria-hidden="true" />
                <div className="flex items-center gap-3 rounded-xl border border-gold/30 bg-emerald-deep/85 px-4 py-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gold/20 text-gold">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <strong className="font-display text-sm sm:text-base font-semibold text-ivory">
                    {to}
                  </strong>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
