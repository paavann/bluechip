import { FlankedEyebrow, LetterTile } from "@bluechip/ui";
import { m as motion } from "framer-motion";
import { Cpu, Sparkles, Users } from "lucide-react";

const acceleratorPillars = [
  {
    name: "YOU",
    glyph: "01",
    type: "Human Intelligence",
    text: "Future-ready identity, confidence, mindset, disciplined execution and wealth thinking.",
    icon: Sparkles,
    featured: false,
  },
  {
    name: "SYSTEM",
    glyph: "02",
    type: "Artificial Intelligence",
    text: "Goals, actions, habits, checkups, points, projects and certification. Powered by CareerOS.",
    icon: Cpu,
    featured: true,
  },
  {
    name: "TRIBE",
    glyph: "03",
    type: "Human Intelligence",
    text: "Peers, leaders, industry experts, coffee clubs and strategic relationships.",
    icon: Users,
    featured: false,
  },
] as const;

export function FormulaSection() {
  return (
    <section className="relative overflow-hidden py-20 sm:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-16 h-[380px] w-[680px] -translate-x-1/2 rounded-full opacity-30 blur-3xl"
        style={{
          background: "radial-gradient(circle, oklch(0.76 0.125 68 / 20%), transparent 70%)",
        }}
      />

      <div className="container relative mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.55 }}
          className="mx-auto max-w-3xl text-center"
        >
          <FlankedEyebrow>The Irreplaceable Accelerator</FlankedEyebrow>
          <h2 className="mt-4 font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-ivory">
            Knowledge alone has not solved it.{" "}
            <span className="gradient-gold-text italic font-semibold">
              Three things must change together.
            </span>
          </h2>
        </motion.div>

        {/* Compact Equation Pill Bar */}
        <div className="mx-auto mt-10 flex max-w-3xl flex-wrap items-center justify-center gap-3 rounded-2xl emerald-card px-5 py-4">
          <span className="rounded-full pill-emerald-outline px-4 py-1.5 font-display text-sm font-medium">
            Human Intelligence
          </span>
          <span aria-hidden="true" className="font-slab text-lg font-bold text-gold">
            +
          </span>
          <span className="rounded-full pill-emerald-outline px-4 py-1.5 font-display text-sm font-medium">
            Artificial Intelligence
          </span>
          <span aria-hidden="true" className="font-slab text-lg font-bold text-gold">
            =
          </span>
          <span className="rounded-full pill-ivory px-5 py-1.5 font-slab text-sm font-extrabold uppercase tracking-wider">
            IRREPLACEABLE
          </span>
        </div>

        {/* Triptych */}
        <div className="mt-10 grid gap-5 lg:grid-cols-3">
          {acceleratorPillars.map((card, idx) => {
            const Icon = card.icon;
            return (
              <motion.article
                key={card.name}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.45, delay: idx * 0.06 }}
                className={`relative overflow-hidden rounded-3xl p-7 sm:p-8 ${
                  card.featured
                    ? "emerald-card-elevated border-gold/45"
                    : "emerald-card"
                }`}
              >
                {card.featured && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-20 -right-20 h-44 w-44 rounded-full bg-gold/15 blur-3xl"
                  />
                )}

                <div className="relative flex items-start justify-between">
                  <LetterTile
                    letter={card.glyph}
                    size="sm"
                    className={card.featured ? "" : "opacity-90"}
                  />
                  <span className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/30 bg-emerald-deep text-gold">
                    <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                  </span>
                </div>

                <p className="relative mt-6 text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
                  {card.type}
                </p>
                <h3 className="relative mt-2 font-display text-2xl sm:text-3xl font-bold text-ivory">
                  {card.name}
                </h3>
                <p className="relative mt-3 text-sm sm:text-base leading-relaxed text-muted-foreground">
                  {card.text}
                </p>
              </motion.article>
            );
          })}
        </div>

        <p className="mt-10 text-center font-display text-lg sm:text-xl text-soft">
          YOU changes the player.{" "}
          <span className="gradient-gold-text italic font-semibold">
            SYSTEM changes the process.
          </span>{" "}
          TRIBE changes the environment.
        </p>
      </div>
    </section>
  );
}
