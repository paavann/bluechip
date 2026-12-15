import { FlankedEyebrow, LetterTile, SectionHeader } from "@bluechip/ui";
import { createFileRoute, Link } from "@tanstack/react-router";
import { m as motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import portraitUrl from "@/assets/deepa-rajan.png";
import { Layout, ReserveButton } from "@/components/Layout";
import { ABOUT_STORY, TIMELINE, VALUES } from "@/content";

export const Route = createFileRoute("/about")({
  component: About,
  head: () => ({
    meta: [
      { title: "About Deepa Rajan | India's Recruiter-Turned-AI Career Strategist" },
      {
        name: "description",
        content:
          "Twenty years inside corporate recruitment and L&D at Kelly OCG, Coca-Cola and Tata. Now Deepa Rajan helps mid-to-senior professionals stay irreplaceable in the age of AI.",
      },
      {
        property: "og:title",
        content: "About Deepa Rajan | India's Recruiter-Turned-AI Career Strategist",
      },
      {
        property: "og:description",
        content:
          "Twenty years inside corporate recruitment and L&D. Now helping mid-to-senior professionals stay irreplaceable in the age of AI.",
      },
      { property: "og:type", content: "profile" },
      { property: "og:url", content: "/about" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/about" }],
  }),
});

function About() {
  return (
    <Layout>
      {/* Hero */}
      <section className="relative overflow-hidden pt-28 pb-16 sm:pt-36 sm:pb-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ background: "var(--gradient-hero)" }}
        />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 stage-vignette" />

        <div className="container relative mx-auto grid max-w-7xl items-center gap-12 px-6 md:grid-cols-[1.1fr_0.9fr]">
          <motion.div
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
          >
            <FlankedEyebrow className="justify-start">About Deepa</FlankedEyebrow>
            <h1 className="mt-5 font-display text-4xl sm:text-5xl md:text-6xl font-bold leading-[1.1] tracking-tight text-ivory">
              The recruiter who now helps you stay{" "}
              <span className="gradient-gold-text italic font-semibold">irreplaceable.</span>
            </h1>
          </motion.div>

          <motion.div
            initial={false}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.12 }}
            className="mx-auto w-full max-w-[400px] md:justify-self-end"
          >
            <div className="overflow-hidden rounded-3xl emerald-card-elevated p-2">
              <div className="aspect-square w-full overflow-hidden rounded-2xl bg-emerald-deep">
                <img
                  src={portraitUrl}
                  alt="Deepa Rajan at her desk"
                  width={1254}
                  height={1254}
                  fetchPriority="high"
                  decoding="async"
                  className="h-full w-full object-contain"
                />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Story in four beats */}
      <section className="relative py-20 sm:py-24">
        <div className="container mx-auto max-w-4xl px-6">
          <div className="space-y-5">
            {ABOUT_STORY.map((b, i) => (
              <motion.article
                key={b.heading}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.45, delay: i * 0.05 }}
                className="flex flex-col gap-5 rounded-3xl emerald-card p-7 sm:flex-row sm:items-start sm:p-8"
              >
                <LetterTile letter={`0${i + 1}`} size="sm" className="w-11 text-base" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
                    {b.heading}
                  </p>
                  <p className="mt-2.5 text-base sm:text-lg leading-relaxed text-soft">{b.text}</p>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* Career timeline */}
      <section className="relative py-20 sm:py-24">
        <div className="container mx-auto max-w-4xl px-6">
          <SectionHeader eyebrow="Background" title="The career behind" emphasis="the coach" />

          <div className="mt-12 rounded-3xl emerald-card-elevated p-8 sm:p-10">
            <div className="grid gap-0">
              {TIMELINE.map((t) => (
                <div
                  key={t.company}
                  className="relative border-l-2 border-gold/60 pb-10 pl-8 last:pb-0"
                >
                  <span
                    aria-hidden="true"
                    className="absolute -left-[7px] top-1.5 h-3 w-3 rounded-full bg-gold shadow-sm"
                  />
                  <h3 className="font-display text-2xl font-bold text-ivory">{t.company}</h3>
                  <p className="mt-1.5 text-sm sm:text-base text-muted-foreground">{t.line}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* By the numbers */}
      <section className="relative py-16 sm:py-20">
        <div className="container mx-auto grid max-w-6xl gap-6 px-6 sm:grid-cols-3">
          {[
            ["20+", "years in recruitment and L&D"],
            ["3,000+", "professionals trained"],
            ["1,000+", "community members"],
          ].map(([n, label], i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.45, delay: i * 0.06 }}
              className="rounded-3xl emerald-card-elevated p-8 text-center"
            >
              <p className="font-slab text-5xl font-extrabold gradient-gold-text">{n}</p>
              <p className="mt-3 text-sm sm:text-base text-soft">{label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Values */}
      <section className="relative py-20 sm:py-24">
        <div className="container mx-auto max-w-7xl px-6">
          <SectionHeader eyebrow="Principles" title="What I" emphasis="stand for" />

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {VALUES.map((v, i) => (
              <motion.article
                key={v.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.45, delay: i * 0.06 }}
                className="rounded-3xl emerald-card p-8 text-center"
              >
                <div className="flex justify-center">
                  <LetterTile letter={v.title.charAt(0)} size="sm" />
                </div>
                <h3 className="mt-5 font-display text-2xl font-bold text-ivory">{v.title}</h3>
                <p className="mt-3 text-sm sm:text-base leading-relaxed text-muted-foreground">
                  {v.text}
                </p>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative py-20 sm:py-24">
        <div className="container mx-auto max-w-5xl px-6">
          <div className="rounded-3xl emerald-card-elevated p-10 sm:p-14 text-center">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-ivory">
              Ready to become{" "}
              <span className="gradient-gold-text italic font-semibold">irreplaceable?</span>
            </h2>
            <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
              <ReserveButton />
              <Link
                to="/programs"
                className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-full pill-emerald-outline px-6 py-3 text-sm font-semibold transition-colors hover:bg-white/10"
              >
                <span>See all programs</span>
                <ArrowRight
                  className="h-4 w-4 text-gold transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
