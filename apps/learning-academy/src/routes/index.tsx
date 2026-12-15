import { FlankedEyebrow, LetterTile, PositioningBridge, SectionHeader } from "@bluechip/ui";
import { createFileRoute, Link } from "@tanstack/react-router";
import { m as motion } from "framer-motion";
import { ArrowRight, BadgeCheck, Play } from "lucide-react";
import portraitUrl from "@/assets/deepa-rajan.png";
import { EventsSection, MethodologySection, ProgramShowcase } from "@/components/BlueChipJourney";
import { DiagnosisButton, Layout, ReserveButton } from "@/components/Layout";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { FRAMEWORKS, HERO, HOME_FAQ, LINKS, METHOD, RESULTS, SITE, STATS } from "@/content";

export const Route = createFileRoute("/")({
  component: Home,
  head: () => ({
    meta: [
      { title: "Deepa Rajan | AI Career Strategist & Coach in India" },
      {
        name: "description",
        content:
          "Become the professional AI cannot replace. Career coaching for mid-to-senior professionals from India's Recruiter-Turned-AI Career Strategist.",
      },
      { property: "og:title", content: "Deepa Rajan | AI Career Strategist & Coach in India" },
      {
        property: "og:description",
        content:
          "Become the professional AI cannot replace. Career coaching for mid-to-senior professionals from India's Recruiter-Turned-AI Career Strategist.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Person",
          name: SITE.name,
          jobTitle: SITE.title,
          worksFor: { "@type": "Organization", name: "BlueChip Circle" },
          url: `https://${SITE.domain}`,
          address: { "@type": "PostalAddress", addressLocality: SITE.city, addressCountry: "IN" },
        }),
      },
    ],
  }),
});

function Home() {
  return (
    <Layout>
      {/* 1. Hero */}
      <section className="relative overflow-hidden pt-28 pb-20 lg:pt-36 lg:pb-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ background: "var(--gradient-hero)" }}
        />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 stage-vignette" />

        <div className="container relative mx-auto max-w-7xl px-6">
          <div className="grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
            <motion.div
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
            >
              <FlankedEyebrow className="justify-start">{HERO.eyebrow}</FlankedEyebrow>

              <h1
                className="mt-5 font-display font-bold leading-[1.08] tracking-tight text-ivory"
                style={{ fontSize: "clamp(2.25rem, 1.45rem + 2.7vw, 4rem)" }}
              >
                Become the professional{" "}
                <span className="gradient-gold-text italic font-semibold">AI cannot replace.</span>
              </h1>

              <p className="mt-6 max-w-xl text-base sm:text-lg leading-relaxed text-muted-foreground">
                {HERO.subhead}
              </p>

              <div className="mt-7">
                <PositioningBridge
                  from="Human Intelligence"
                  toPrefix="+ AI ="
                  toEmphasis="IRREPLACEABLE"
                  compact
                  className="justify-start"
                />
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <ReserveButton />
                <Link
                  to="/stories"
                  className="group inline-flex min-h-12 items-center gap-2.5 rounded-full pill-emerald-outline px-6 py-3 text-sm font-semibold transition-colors hover:bg-white/10"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full border border-gold/60 text-gold">
                    <Play size={11} fill="currentColor" aria-hidden="true" />
                  </span>
                  <span>See success stories</span>
                </Link>
                <DiagnosisButton />
              </div>

              <div className="mt-10 grid max-w-xl grid-cols-3 border-t border-ivory/12 pt-6">
                {[
                  ["20+", "Years in recruitment"],
                  ["3,000+", "Professionals trained"],
                  ["1,000+", "Community members"],
                ].map(([number, label]) => (
                  <div
                    key={label}
                    className="border-r border-ivory/12 pr-3 last:border-r-0 sm:pr-6"
                  >
                    <p className="font-slab text-2xl sm:text-3xl font-extrabold text-ivory">
                      {number}
                    </p>
                    <p className="mt-1 text-[11px] sm:text-xs leading-snug text-muted-foreground">
                      {label}
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={false}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.65, delay: 0.15 }}
              className="mx-auto w-full max-w-[420px] space-y-4 lg:justify-self-end"
            >
              <div className="relative overflow-hidden rounded-3xl emerald-card-elevated p-2">
                <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-emerald-deep">
                  <img
                    src={portraitUrl}
                    alt="Deepa Rajan, AI Career Strategist and Coach, at her desk"
                    width={1254}
                    height={1254}
                    fetchPriority="high"
                    decoding="async"
                    className="h-full w-full object-contain"
                  />
                  <div className="absolute top-4 right-4 rounded-full pill-ivory px-3 py-1 text-[10px] font-bold uppercase tracking-wider">
                    Recruiter Insider
                  </div>
                  <div className="absolute bottom-4 left-4 amber-tile rounded-2xl px-4 py-3 text-left">
                    <div className="font-slab text-2xl font-extrabold leading-none">20+</div>
                    <div className="mt-1 text-[9px] font-bold uppercase tracking-[0.16em] leading-tight">
                      Years Hiring
                      <br />
                      &amp; L&amp;D
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl emerald-card p-5 text-center">
                <p className="font-display text-lg font-bold text-ivory">{SITE.name}</p>
                <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
                  {SITE.title}
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. Trust strip */}
      <section className="border-y border-ivory/12 bg-emerald-deep/50">
        <div className="container mx-auto grid max-w-7xl gap-5 px-6 py-10 sm:grid-cols-2 lg:grid-cols-4">
          {STATS.map((s) => (
            <div key={s} className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className="mt-2 h-2 w-2 shrink-0 rounded-full bg-gold shadow-sm"
              />
              <p className="text-sm font-medium leading-relaxed text-soft">{s}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. The shift */}
      <section className="relative py-20 sm:py-24">
        <div className="container mx-auto max-w-5xl px-6">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.55 }}
            className="relative overflow-hidden rounded-3xl emerald-card-elevated p-8 sm:p-12 md:p-14 text-center"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 left-1/2 h-56 w-80 -translate-x-1/2 rounded-full bg-gold/12 blur-3xl"
            />
            <div className="relative">
              <SectionHeader
                eyebrow="The Shift"
                title="The market changed. The rules of being valuable"
                emphasis="changed with it."
              />
              <p className="mx-auto mt-6 max-w-3xl text-base sm:text-lg leading-relaxed text-muted-foreground">
                AI now handles the tasks. Recruiters and leaders now look for the person who directs
                it. When your value sits only in tasks, it is easier to replace. When your value
                sits in judgment, influence and visible leadership, it is much harder. I know how
                that decision gets made. I sat on the hiring side for 20 years.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 4. The BlueChip Method */}
      <section className="relative py-20 sm:py-24">
        <div className="container mx-auto max-w-7xl px-6">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.55 }}
          >
            <SectionHeader
              eyebrow="The BlueChip Method"
              title="Persona. Positioning."
              emphasis="Power."
            />
          </motion.div>

          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {METHOD.map((m, i) => (
              <motion.article
                key={m.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.45, delay: i * 0.06 }}
                className="emerald-card rounded-3xl p-8 transition-transform hover:-translate-y-1 hover:border-gold/40"
              >
                <div className="flex items-center justify-between">
                  <LetterTile letter={`0${i + 1}`} size="sm" className="w-11 text-base" />
                  <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
                    Pillar 0{i + 1}
                  </span>
                </div>
                <h3 className="mt-6 font-display text-2xl font-bold text-ivory">{m.title}</h3>
                <div className="mt-2 h-0.5 w-10 bg-gold" />
                <p className="mt-4 text-sm sm:text-base leading-relaxed text-muted-foreground">
                  {m.text}
                </p>
              </motion.article>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap justify-center gap-3">
            {FRAMEWORKS.map((f) => (
              <span
                key={f}
                className="inline-flex items-center gap-2 rounded-full pill-emerald-outline px-4 py-2 text-xs sm:text-sm font-medium text-soft"
              >
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-gold" />
                <span>{f}</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      <MethodologySection />

      {/* Human + AI */}
      <section className="relative py-20 sm:py-24">
        <div className="container mx-auto max-w-6xl px-6">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.55 }}
          >
            <SectionHeader
              eyebrow="The Formula"
              title="AI gives you speed."
              emphasis="You give it meaning."
            />
          </motion.div>

          <div className="mt-8 flex justify-center">
            <PositioningBridge
              from="Human Intelligence"
              toPrefix="+ AI ="
              toEmphasis="IRREPLACEABLE"
            />
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.45 }}
              className="emerald-card-elevated rounded-3xl p-8"
            >
              <div className="flex items-center gap-4">
                <LetterTile letter="HI" size="sm" className="w-12 text-base" />
                <h3 className="font-display text-2xl font-bold text-ivory">Human Intelligence</h3>
              </div>
              <p className="mt-5 text-base leading-relaxed text-muted-foreground">
                Judgment. Empathy. Storytelling. Leadership presence. Trust. What AI cannot copy.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.45, delay: 0.08 }}
              className="emerald-card-elevated rounded-3xl p-8"
            >
              <div className="flex items-center gap-4">
                <LetterTile letter="AI" size="sm" className="w-12 text-base" />
                <h3 className="font-display text-2xl font-bold text-ivory">
                  Artificial Intelligence
                </h3>
              </div>
              <p className="mt-5 text-base leading-relaxed text-muted-foreground">
                Research. Drafting. Practice. Analysis. Scale. What gives you your time back.
              </p>
            </motion.div>
          </div>

          <p className="mt-10 text-center font-display text-lg italic text-soft">
            Human Intelligence earns trust. AI earns time. Together they earn the next level.
          </p>
        </div>
      </section>

      <ProgramShowcase />
      <EventsSection />

      {/* 7. Verified results */}
      <section className="relative py-20 sm:py-24">
        <div className="container mx-auto max-w-7xl px-6">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.55 }}
          >
            <SectionHeader
              eyebrow="Verified Outcomes"
              title="Real people."
              emphasis="Meaningful momentum."
            />
          </motion.div>

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {RESULTS.map((r, i) => (
              <motion.article
                key={r.name}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.45, delay: i * 0.05 }}
                className="flex flex-col rounded-3xl emerald-card-elevated p-7 transition-transform hover:-translate-y-1"
              >
                <div className="flex items-center justify-between gap-3">
                  <LetterTile letter={r.name.charAt(0)} size="sm" />
                  <span className="inline-flex items-center gap-1 rounded-full pill-emerald-outline px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-gold">
                    <BadgeCheck className="h-3 w-3" aria-hidden="true" />
                    <span>Member</span>
                  </span>
                </div>
                <p className="mt-6 font-slab text-3xl font-extrabold gradient-gold-text">
                  {r.result}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-soft">{r.context}</p>
                <p className="mt-auto pt-5 font-display text-base font-semibold text-ivory">
                  {r.name}
                </p>
              </motion.article>
            ))}
          </div>

          <p className="mt-8 text-center text-xs text-muted-foreground">
            Individual results. Not typical. See disclaimer below.
          </p>
          <div className="mt-6 flex justify-center">
            <Link
              to="/stories"
              className="group inline-flex min-h-11 items-center gap-2 rounded-full pill-emerald-outline px-6 py-2.5 text-sm font-semibold transition-colors hover:bg-white/10"
            >
              <span>Read their stories</span>
              <ArrowRight
                className="h-4 w-4 text-gold transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>
      </section>

      {/* 8. Career Clarity Diagnosis */}
      {LINKS.DIAGNOSIS_URL && (
        <section className="relative py-16 sm:py-20">
          <div className="container mx-auto max-w-5xl px-6">
            <div className="rounded-3xl emerald-card-elevated p-8 sm:p-12 text-center">
              <SectionHeader
                eyebrow="Diagnostic"
                title="Not sure where you stand? Find out in"
                emphasis="a few minutes."
                subtitle="Take the Career Clarity Diagnosis. Get a clear scorecard of where your career stands today and what to fix first."
              />
              <DiagnosisButton className="mt-8" />
            </div>
          </div>
        </section>
      )}

      {/* 9. Meet Deepa */}
      <section className="relative py-20 sm:py-24">
        <div className="container mx-auto max-w-7xl px-6">
          <div className="grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr]">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.55 }}
              className="mx-auto w-full max-w-[420px]"
            >
              <div className="overflow-hidden rounded-3xl emerald-card-elevated p-2">
                <div className="aspect-square w-full overflow-hidden rounded-2xl bg-emerald-deep">
                  <img
                    src={portraitUrl}
                    alt="Deepa Rajan at her desk"
                    width={1254}
                    height={1254}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-contain"
                  />
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.55, delay: 0.08 }}
            >
              <SectionHeader
                align="left"
                eyebrow="Meet Deepa"
                title="Twenty years on the hiring side."
                emphasis="Now on yours."
              />
              <p className="mt-6 text-base sm:text-lg leading-relaxed text-muted-foreground">
                I spent 20+ years inside corporate recruitment and L&amp;D at Kelly OCG, Coca-Cola
                and Tata. I sat on the hiring side. I know what gets a profile shortlisted and what
                gets it ignored. Today I help mid-to-senior professionals combine that insight with
                AI to become the person the market cannot overlook. My values are Family, Financial
                Freedom and Service.
              </p>
              <Link
                to="/about"
                className="group mt-8 inline-flex min-h-12 items-center gap-2 rounded-full pill-emerald-outline px-6 py-3 text-sm font-semibold transition-colors hover:bg-white/10"
              >
                <span>Read my story</span>
                <ArrowRight
                  className="h-4 w-4 text-gold transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 10. FAQ */}
      <section className="relative py-20 sm:py-24">
        <div className="container mx-auto max-w-4xl px-6">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.55 }}
          >
            <SectionHeader eyebrow="FAQ" title="Questions," emphasis="answered." />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.55, delay: 0.06 }}
            className="mt-12 rounded-3xl emerald-card-elevated p-3 md:p-6"
          >
            <Accordion type="single" collapsible className="w-full">
              {HOME_FAQ.map((f, i) => (
                <AccordionItem
                  key={f.q}
                  value={`faq-${i}`}
                  className="border-ivory/12 last:border-b-0"
                >
                  <AccordionTrigger className="min-h-12 px-4 py-5 text-left font-display text-base md:text-lg font-semibold text-ivory hover:no-underline hover:text-gold">
                    {f.q}
                  </AccordionTrigger>
                  <AccordionContent className="px-4 pb-5 text-sm sm:text-base leading-relaxed text-muted-foreground">
                    {f.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </motion.div>
        </div>
      </section>

      {/* 11. Final CTA */}
      <section className="relative py-20 sm:py-24">
        <div className="container mx-auto max-w-6xl px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.55 }}
            className="relative overflow-hidden rounded-3xl emerald-card-elevated p-10 sm:p-14 md:p-20 text-center"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-gold/18 blur-3xl"
            />
            <div className="relative">
              <FlankedEyebrow>Your Next Chapter</FlankedEyebrow>

              <div
                className="mt-6 flex flex-wrap items-center justify-center gap-2"
                aria-hidden="true"
              >
                {["B", "L", "U", "E"].map((l) => (
                  <LetterTile key={l} letter={l} size="sm" />
                ))}
                <span className="mx-1 font-slab text-gold">·</span>
                {["C", "H", "I", "P"].map((l) => (
                  <LetterTile key={l} letter={l} size="sm" />
                ))}
              </div>

              <h2 className="mt-7 font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-ivory">
                Your experience is strong.{" "}
                <span className="gradient-gold-text italic font-semibold">
                  Make it impossible to overlook.
                </span>
              </h2>
              <div className="mt-9 flex justify-center">
                <ReserveButton />
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </Layout>
  );
}
