import { FlankedEyebrow } from "@bluechip/ui";
import { m as motion } from "framer-motion";
import { Brain, Cpu, Sparkles } from "lucide-react";

const intelligenceColumns = [
  {
    eyebrow: "Human Intelligence (HI)",
    title: "Judgment, Context & Leadership",
    icon: Brain,
    points: [
      "Twenty years of nuanced domain pattern-recognition",
      "Stakeholder empathy, negotiation, and boardroom credibility",
      "Strategic taste that separates signal from automated noise",
    ],
  },
  {
    eyebrow: "Artificial Intelligence (AI)",
    title: "Velocity, Leverage & Scale",
    icon: Cpu,
    points: [
      "Gen AI workflows built around real executive and role deliverables",
      "Faster research, synthesis, positioning, and opportunity execution",
      "Practical automation that multiplies output without adding hours",
    ],
  },
] as const;

export function IntelligenceSection() {
  return (
    <section
      id="differentiation"
      aria-labelledby="differentiation-heading"
      className="relative overflow-hidden py-20 sm:py-24"
    >
      <div className="container relative mx-auto max-w-6xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.55 }}
          className="mx-auto max-w-3xl text-center"
        >
          <FlankedEyebrow>The Differentiation</FlankedEyebrow>
          <h2
            id="differentiation-heading"
            className="mt-4 font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-ivory"
          >
            Human Intelligence + Artificial Intelligence ={" "}
            <span className="gradient-gold-text italic font-semibold">Irreplaceable.</span>
          </h2>
          <p className="mt-4 text-base text-muted-foreground leading-relaxed">
            AI does not replace experienced leaders. Professionals who know how to pair lived human
            judgment with AI leverage replace those who do not.
          </p>
        </motion.div>

        <div className="mt-12 grid items-stretch gap-6 md:grid-cols-[1fr_auto_1fr]">
          <motion.article
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.45 }}
            className="emerald-card rounded-3xl p-7"
          >
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
                {intelligenceColumns[0].eyebrow}
              </p>
              <Brain className="h-5 w-5 text-gold" aria-hidden="true" />
            </div>
            <h3 className="mt-3 font-display text-2xl font-bold text-ivory">
              {intelligenceColumns[0].title}
            </h3>
            <ul className="mt-5 space-y-3 text-sm sm:text-base text-muted-foreground">
              {intelligenceColumns[0].points.map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold"
                  />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </motion.article>

          <div className="flex items-center justify-center">
            <span
              aria-hidden="true"
              className="amber-tile flex h-12 w-12 items-center justify-center rounded-full font-slab text-xl font-extrabold shadow-lg"
            >
              +
            </span>
          </div>

          <motion.article
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.45, delay: 0.06 }}
            className="emerald-card rounded-3xl p-7"
          >
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
                {intelligenceColumns[1].eyebrow}
              </p>
              <Cpu className="h-5 w-5 text-gold" aria-hidden="true" />
            </div>
            <h3 className="mt-3 font-display text-2xl font-bold text-ivory">
              {intelligenceColumns[1].title}
            </h3>
            <ul className="mt-5 space-y-3 text-sm sm:text-base text-muted-foreground">
              {intelligenceColumns[1].points.map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold"
                  />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </motion.article>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3 rounded-2xl emerald-card-elevated border border-gold/30 px-6 py-4 text-center">
          <Sparkles className="h-4 w-4 text-gold shrink-0" aria-hidden="true" />
          <p className="font-display text-base sm:text-lg font-semibold text-ivory">
            Combined inside Diamond, your experience stops competing on hours and starts{" "}
            <span className="gradient-gold-text italic">compounding on leverage.</span>
          </p>
        </div>
      </div>
    </section>
  );
}
