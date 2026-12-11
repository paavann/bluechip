import { FlankedEyebrow, LetterTile } from "@bluechip/ui";
import { m as motion } from "framer-motion";
import { Award, Quote } from "lucide-react";
import { results } from "@/content";

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
    .slice(0, 2);
}

export function ResultsSection() {
  return (
    <section id="results" className="relative py-20 sm:py-24">
      <div className="container mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.55 }}
          className="mx-auto max-w-3xl text-center"
        >
          <FlankedEyebrow>Verified Member Results</FlankedEyebrow>
          <h2 className="mt-4 font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-ivory">
            Real people.{" "}
            <span className="gradient-gold-text italic font-semibold">Meaningful momentum.</span>
          </h2>
        </motion.div>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {results.map((result, idx) => (
            <motion.article
              key={result.name}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.45, delay: idx * 0.05 }}
              className="emerald-card-elevated flex flex-col rounded-3xl p-6 transition-transform hover:-translate-y-0.5"
            >
              <div className="flex items-start justify-between gap-3">
                <LetterTile letter={getInitials(result.name)} size="md" />
                <span className="inline-flex items-center gap-1 rounded-full pill-emerald-outline px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-soft">
                  <Award className="h-3 w-3 text-gold" aria-hidden="true" />
                  <span>Member</span>
                </span>
              </div>

              <h3 className="mt-6 font-display text-xl sm:text-2xl font-bold leading-snug gradient-gold-text">
                {result.result}
              </h3>

              <p className="mt-2 text-sm font-semibold text-ivory">{result.name}</p>

              {result.quote && (
                <div className="mt-auto pt-5">
                  <div className="flex items-center gap-2 rounded-xl border border-gold/25 bg-emerald-deep/75 px-3.5 py-2.5 text-xs font-medium text-soft">
                    <Quote className="h-3.5 w-3.5 shrink-0 text-gold" aria-hidden="true" />
                    <span>{result.quote}</span>
                  </div>
                </div>
              )}
            </motion.article>
          ))}
        </div>

        <p className="mt-8 text-center text-xs text-muted-foreground">
          Individual results. Not typical. See disclaimer below.
        </p>
      </div>
    </section>
  );
}
