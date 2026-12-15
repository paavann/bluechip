import { LetterTile, SectionHeader } from "@bluechip/ui";
import { createFileRoute } from "@tanstack/react-router";
import { m as motion } from "framer-motion";
import { BadgeCheck, Play, Quote } from "lucide-react";
import { Layout, ReserveButton } from "@/components/Layout";
import { RESULTS, TESTIMONIAL_VIDEOS } from "@/content";

export const Route = createFileRoute("/stories")({
  component: Stories,
  head: () => ({
    meta: [
      { title: "Success Stories | Deepa Rajan — What BlueChip Members Say" },
      {
        name: "description",
        content:
          "Real people. Meaningful momentum. Verified results and testimonials from BlueChip members coached by Deepa Rajan.",
      },
      { property: "og:title", content: "Success Stories | Deepa Rajan" },
      {
        property: "og:description",
        content: "Real people. Meaningful momentum. Verified results from BlueChip members.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/stories" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/stories" }],
  }),
});

function Stories() {
  const videos = TESTIMONIAL_VIDEOS.filter((v) => v.url);
  const stories = RESULTS.filter(
    (r, i, all) =>
      all.findIndex(
        (person) => person.name.trim().toLowerCase() === r.name.trim().toLowerCase(),
      ) === i,
  );

  return (
    <Layout>
      {/* Hero */}
      <section className="relative overflow-hidden pt-28 pb-12 sm:pt-36 sm:pb-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ background: "var(--gradient-hero)" }}
        />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 stage-vignette" />

        <div className="container relative mx-auto max-w-5xl px-6">
          <SectionHeader
            as="h1"
            eyebrow="Success Stories"
            title="What They"
            emphasis="Say"
            subtitle="Real people. Real career milestones. Stories from the BlueChip community."
          />
        </div>
      </section>

      {/* Testimonial cards */}
      <section className="relative py-12 sm:py-16">
        <div className="container mx-auto max-w-6xl px-6">
          <div className="grid gap-6 md:grid-cols-2">
            {stories.map((r, i) => (
              <motion.article
                key={r.name}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.45, delay: i * 0.06 }}
                className="flex min-h-[250px] flex-col rounded-3xl emerald-card-elevated p-7 sm:p-9 transition-transform hover:-translate-y-1"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 text-gold">
                    <Quote aria-hidden="true" size={20} />
                    <span className="text-[11px] font-semibold uppercase tracking-[0.2em]">
                      Career milestone
                    </span>
                  </div>
                  <span className="rounded-full pill-ivory px-3 py-1 font-slab text-xs font-bold">
                    {r.result}
                  </span>
                </div>

                {r.quote ? (
                  <blockquote className="mb-7 mt-5 font-display text-lg italic leading-relaxed text-ivory">
                    “{r.quote}”
                  </blockquote>
                ) : (
                  <p className="mb-7 mt-5 font-display text-lg italic leading-relaxed text-ivory">
                    {r.story}
                  </p>
                )}

                <div className="mt-auto flex items-center gap-3.5 border-t border-ivory/10 pt-5">
                  <LetterTile letter={r.name.charAt(0)} size="sm" />
                  <div>
                    <h2 className="flex flex-wrap items-center gap-1.5 font-display text-base font-bold text-ivory">
                      <span>{r.name}</span>
                      <BadgeCheck aria-label="Verified" size={16} className="text-gold" />
                    </h2>
                    <p className="text-xs text-muted-foreground">{r.city || r.context}</p>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>

          <p className="mt-8 text-center text-xs leading-relaxed text-muted-foreground">
            Career milestones summarised from member results, not direct quotes. Individual outcomes
            are not typical or guaranteed.
          </p>
        </div>
      </section>

      {/* Testimonial videos — renders only once videos are added */}
      {videos.length > 0 && (
        <section className="relative py-20 sm:py-24">
          <div className="container mx-auto max-w-6xl px-6">
            <SectionHeader eyebrow="Hear It From Them" title="Testimonial" emphasis="Videos" />
            <div className="mt-12 grid gap-6 md:grid-cols-2">
              {videos.map((v) => (
                <article key={v.name} className="rounded-3xl emerald-card p-5">
                  <a
                    href={v.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative flex aspect-video items-center justify-center overflow-hidden rounded-2xl border border-gold/30 bg-emerald-deep"
                    aria-label={`Play testimonial from ${v.name}`}
                  >
                    <Play
                      aria-hidden="true"
                      size={44}
                      className="text-gold opacity-85 transition-transform duration-300 group-hover:scale-110"
                    />
                  </a>
                  <div className="mt-4 flex items-center gap-3">
                    <LetterTile letter={v.name.charAt(0)} size="sm" />
                    <div>
                      <p className="font-display text-sm font-semibold text-ivory">{v.name}</p>
                      {v.city && <p className="text-xs text-muted-foreground">{v.city}</p>}
                    </div>
                  </div>
                  {v.quote && <p className="mt-3 text-sm leading-relaxed text-soft">“{v.quote}”</p>}
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="relative py-20 sm:py-24">
        <div className="container mx-auto max-w-5xl px-6">
          <div className="rounded-3xl emerald-card-elevated p-10 sm:p-14 text-center">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-ivory">
              Your story could be{" "}
              <span className="gradient-gold-text italic font-semibold">next.</span>
            </h2>
            <div className="mt-8 flex justify-center">
              <ReserveButton />
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
