import { FlankedEyebrow } from "@bluechip/ui";
import { m as motion } from "framer-motion";
import { Check, XCircle } from "lucide-react";

const forItems = [
  "Want to build their next career and income chapter faster",
  "Want to use AI, visibility and new opportunities to grow",
  "Have strong experience the market does not yet see",
  "Are ready to implement every week with a system and a tribe",
];

const notItems = [
  "Anyone looking for a guaranteed job or placement",
  "Anyone who wants more content but not more action",
];

export function FitSection() {
  return (
    <section className="relative py-20 sm:py-24">
      <div className="container mx-auto max-w-6xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.55 }}
          className="mx-auto max-w-3xl text-center"
        >
          <FlankedEyebrow>A Clear Fit</FlankedEyebrow>
          <h2 className="mt-4 font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-ivory">
            Diamond is{" "}
            <span className="gradient-gold-text italic font-semibold">built for action.</span>
          </h2>
        </motion.div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <motion.article
            initial={{ opacity: 0, x: -16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.5 }}
            className="emerald-card-elevated rounded-3xl p-7 sm:p-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
                Diamond Is Built For Professionals Who
              </p>
              <span className="rounded-full pill-ivory px-3 py-1 font-slab text-[10px] font-bold uppercase tracking-wider">
                Right Fit
              </span>
            </div>
            <ul className="mt-6 space-y-3">
              {forItems.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 rounded-xl border border-gold/20 bg-emerald-deep/65 p-4 text-sm text-ivory"
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gold/20 text-gold">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </motion.article>

          <motion.article
            initial={{ opacity: 0, x: 16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.5 }}
            className="rounded-3xl border border-danger/30 bg-emerald-deep/85 p-7 sm:p-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[color:var(--danger)]">
                Diamond Is Not For
              </p>
              <span className="rounded-full border border-danger/30 px-3 py-1 font-slab text-[10px] font-bold uppercase tracking-wider text-[color:var(--danger)]">
                Not a Match
              </span>
            </div>
            <ul className="mt-6 space-y-3">
              {notItems.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 rounded-xl border border-ivory/10 bg-background/45 p-4 text-sm text-soft"
                >
                  <XCircle
                    className="mt-0.5 h-5 w-5 shrink-0 text-[color:var(--danger)]"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </motion.article>
        </div>
      </div>
    </section>
  );
}
