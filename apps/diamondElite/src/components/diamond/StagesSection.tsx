import { FlankedEyebrow, LetterTile } from "@bluechip/ui";
import { m as motion } from "framer-motion";
import { Flag } from "lucide-react";
import { stageImages, stages } from "@/content";

const identityArc = [
  {
    phase: "Reinvent",
    stageRange: "LAUNCH",
    summary:
      "Clarify your next-chapter direction and reposition years of depth for an AI-enabled market.",
  },
  {
    phase: "Elevate",
    stageRange: "EARN & SCALE",
    summary:
      "Turn expertise and AI leverage into active income pathways, authority, and strategic relationships.",
  },
  {
    phase: "Lead",
    stageRange: "IMPACT",
    summary:
      "Compound into wealth habits, freedom, and lasting leadership contribution on your own terms.",
  },
] as const;

export function StagesSection() {
  return (
    <section id="stages" className="relative py-20 sm:py-24">
      <div className="container mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.55 }}
          className="mx-auto max-w-3xl text-center"
        >
          <FlankedEyebrow>The Reinvent – Elevate – Lead Roadmap</FlankedEyebrow>
          <h2 className="mt-4 font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-ivory">
            From your current role to{" "}
            <span className="gradient-gold-text italic font-semibold">
              Reinvent · Elevate · Lead.
            </span>
          </h2>
          <p className="mt-4 text-base text-muted-foreground leading-relaxed">
            Four structured stages guide your future identity — so your next move becomes obvious.
          </p>
        </motion.div>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {identityArc.map((arc, idx) => (
            <div
              key={arc.phase}
              className="emerald-card rounded-2xl border border-gold/25 px-6 py-5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-slab text-xs font-extrabold uppercase tracking-[0.2em] text-gold">
                  0{idx + 1} · {arc.phase}
                </span>
                <span className="rounded-full border border-ivory/15 bg-emerald-deep/75 px-3 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-soft">
                  {arc.stageRange}
                </span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{arc.summary}</p>
            </div>
          ))}
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-2">
          {stages.map((stage, idx) => (
            <motion.article
              key={stage.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.45, delay: (idx % 2) * 0.06 }}
              className="group emerald-card-elevated flex flex-col overflow-hidden rounded-3xl"
            >
              {/* Photographic Header */}
              <figure className="relative aspect-[16/10] w-full overflow-hidden border-b border-ivory/12 bg-emerald-deep">
                <img
                  src={stageImages[stage.name].src}
                  alt={stageImages[stage.name].alt}
                  width={1024}
                  height={640}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-emerald-deep/90 via-emerald-deep/20 to-transparent" />
                <div className="absolute top-4 left-4">
                  <LetterTile letter={stage.name[0] ?? ""} size="sm" />
                </div>
                <span className="absolute bottom-4 left-4 rounded-full pill-ivory px-3.5 py-1 font-slab text-[11px] font-bold uppercase tracking-wider">
                  Stage 0{idx + 1} · {stage.label}
                </span>
              </figure>

              {/* Content Body */}
              <div className="flex flex-1 flex-col p-6 sm:p-7">
                <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ivory">
                  {stage.name}
                </h3>
                <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-muted-foreground">
                  {stage.description}
                </p>

                <div className="mt-6 rounded-2xl border border-gold/25 bg-emerald-deep/75 p-4">
                  <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-gold">
                    <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Finish Line</span>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-ivory/95">{stage.finish}</p>
                </div>

                <div className="mt-auto pt-5">
                  <p className="border-t border-ivory/10 pt-4 text-xs font-semibold uppercase tracking-[0.14em] text-soft">
                    {stage.engines}
                  </p>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
