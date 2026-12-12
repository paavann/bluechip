import { FlankedEyebrow } from "@bluechip/ui";
import { m as motion } from "framer-motion";
import { Cpu, EyeOff, Layers } from "lucide-react";

const gapShifts = [
  {
    number: "01",
    title: "The AI Velocity Shift",
    icon: Cpu,
    text: "AI now compresses execution that once required entire teams. Without daily AI leverage woven into your workflow, deep domain experience risks appearing slower on paper.",
  },
  {
    number: "02",
    title: "The Visibility Deficit",
    icon: EyeOff,
    text: "Quiet competence stays trapped inside past job titles. Decision-makers reward visible authority, clear positioning, and active strategic networks over tenure alone.",
  },
  {
    number: "03",
    title: "The Isolated Effort Trap",
    icon: Layers,
    text: "Collecting standalone courses rarely changes career momentum. Busy professionals stall without an integrated system that turns ambition into weekly implementation.",
  },
] as const;

export function RelevanceGapSection() {
  return (
    <section
      id="relevance-gap"
      aria-labelledby="relevance-gap-heading"
      className="relative py-20 sm:py-24"
    >
      <div className="container mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.55 }}
          className="mx-auto max-w-3xl text-center"
        >
          <FlankedEyebrow>The Career Relevance Gap</FlankedEyebrow>
          <h2
            id="relevance-gap-heading"
            className="mt-4 font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-ivory"
          >
            Capability alone no longer guarantees{" "}
            <span className="gradient-gold-text italic font-semibold">
              market visibility or leverage.
            </span>
          </h2>
          <p className="mt-4 text-base text-muted-foreground leading-relaxed">
            Most experienced professionals do not stall from a lack of skill. They stall in the
            widening gap between what got them here and what the evolving market now rewards.
          </p>
        </motion.div>

        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {gapShifts.map((shift, idx) => {
            const Icon = shift.icon;
            return (
              <motion.article
                key={shift.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.45, delay: idx * 0.06 }}
                className="emerald-card-elevated flex flex-col rounded-3xl p-7"
              >
                <div className="flex items-center justify-between">
                  <span className="amber-tile inline-flex min-w-9 items-center justify-center rounded-lg px-2.5 py-1 font-slab text-xs font-extrabold">
                    {shift.number}
                  </span>
                  <span className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/30 bg-emerald-deep text-gold">
                    <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                  </span>
                </div>

                <h3 className="mt-5 font-display text-xl sm:text-2xl font-bold text-ivory">
                  {shift.title}
                </h3>
                <p className="mt-3 text-sm sm:text-base leading-relaxed text-muted-foreground">
                  {shift.text}
                </p>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
