import { FlankedEyebrow } from "@bluechip/ui";
import { m as motion } from "framer-motion";
import { resolveVideoEmbed, trackDiamondEvent } from "@/components/diamond/actions";
import { YouTubeFacadePlayer } from "@/components/diamond/YouTubeFacadePlayer";
import { results } from "@/content";

export function ResultsSection() {
  return (
    <section id="results" className="relative py-20 sm:py-24">
      <div className="container mx-auto max-w-6xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.55 }}
          className="mx-auto max-w-3xl text-center"
        >
          <FlankedEyebrow>Verified Results</FlankedEyebrow>
          <h2 className="mt-4 font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-ivory">
            Real people.{" "}
            <span className="gradient-gold-text italic font-semibold">Meaningful momentum.</span>
          </h2>
          <p className="mt-4 text-base text-muted-foreground leading-relaxed">
            Hear directly from professionals applying the Diamond system to create measurable career
            and income breakthroughs.
          </p>
        </motion.div>

        <div className="mt-14 grid gap-6 md:grid-cols-2">
          {results.map((item, idx) => {
            const resolved = resolveVideoEmbed(item.videoUrl);
            if (resolved?.kind !== "youtube") return null;

            return (
              <motion.article
                key={resolved.videoId}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className="emerald-card-elevated flex flex-col rounded-3xl p-3.5 sm:p-4 transition-transform hover:-translate-y-0.5"
              >
                <YouTubeFacadePlayer
                  embed={resolved}
                  iframeTitle={item.title}
                  playAriaLabel={`Play video: ${item.title}`}
                  playBadgeSize="lg"
                  onPlay={() => trackDiamondEvent("VideoPlay")}
                />

                <div className="mt-3 flex flex-1 items-center rounded-2xl border border-ivory/10 bg-emerald-deep/80 px-5 py-4">
                  <h3 className="font-display text-lg sm:text-xl font-bold leading-snug text-ivory">
                    {item.title}
                  </h3>
                </div>
              </motion.article>
            );
          })}
        </div>

        <p className="mt-8 text-center text-xs text-muted-foreground">
          Individual results. Not typical. See disclaimer below.
        </p>
      </div>
    </section>
  );
}
