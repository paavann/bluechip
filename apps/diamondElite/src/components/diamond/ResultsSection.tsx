import { FlankedEyebrow, LetterTile } from "@bluechip/ui";
import { m as motion } from "framer-motion";
import { Play } from "lucide-react";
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
          <FlankedEyebrow>Verified Member Results</FlankedEyebrow>
          <h2 className="mt-4 font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-ivory">
            Real people.{" "}
            <span className="gradient-gold-text italic font-semibold">Meaningful momentum.</span>
          </h2>
          <p className="mt-4 text-base text-muted-foreground leading-relaxed">
            Hear directly from members navigating their next career chapter with BlueChip Diamond.
          </p>
        </motion.div>

        <div className="mt-14 grid gap-6 md:grid-cols-2">
          {results.map((member, idx) => {
            const resolved = resolveVideoEmbed(member.videoUrl);
            if (resolved?.kind !== "youtube") return null;

            return (
              <motion.article
                key={resolved.videoId}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.45, delay: (idx % 2) * 0.06 }}
                className="emerald-card-elevated flex flex-col rounded-3xl p-3 sm:p-4 transition-transform hover:-translate-y-0.5"
              >
                <YouTubeFacadePlayer
                  embed={resolved}
                  iframeTitle={`${member.name} — Diamond Elite member testimonial`}
                  playAriaLabel={`Play ${member.name}'s member testimonial video`}
                  playBadgeSize="md"
                  onPlay={() => trackDiamondEvent("VideoPlay")}
                />

                <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl border border-ivory/10 bg-emerald-deep/80 px-4 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <LetterTile letter={member.name[0] ?? "D"} size="sm" />
                    <div className="min-w-0">
                      <h3 className="truncate font-display text-lg font-bold text-ivory">
                        {member.name}
                      </h3>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold">
                        Member Testimonial
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full pill-emerald-outline px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-soft">
                    <Play className="h-3 w-3 text-gold" aria-hidden="true" />
                    <span>Story 0{idx + 1}</span>
                  </span>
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
