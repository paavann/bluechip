import { FlankedEyebrow, SectionHeader } from "@bluechip/ui";
import { createFileRoute, Link } from "@tanstack/react-router";
import { m as motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { EventsSection, MethodologySection, ProgramShowcase } from "@/components/BlueChipJourney";
import { Layout } from "@/components/Layout";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { PROGRAMS_FAQ } from "@/content";

export const Route = createFileRoute("/programs")({
  component: Programs,
  head: () => ({
    meta: [
      { title: "BlueChip Transformation Journey | Deepa Rajan — Programs & Events" },
      {
        name: "description",
        content:
          "Upskill yourself and become the top 10% in your industry. Explore BlueChip Ascenders, Apex Champions, the six-step career framework and upcoming events with Deepa Rajan.",
      },
      { property: "og:title", content: "BlueChip Transformation Journey | Deepa Rajan" },
      {
        property: "og:description",
        content:
          "Upskill yourself and become the top 10% in your industry — one proven step at a time.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/programs" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/programs" }],
  }),
});

function Programs() {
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

        <div className="container relative mx-auto flex max-w-5xl flex-col items-center px-6 text-center">
          <FlankedEyebrow>Programs</FlankedEyebrow>

          <h1 className="mt-6 font-display text-5xl sm:text-6xl md:text-7xl font-bold leading-[1.06] tracking-tight text-ivory">
            Your <span className="gradient-gold-text italic font-semibold">Transformation</span>{" "}
            Journey
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base sm:text-lg leading-relaxed text-muted-foreground">
            Upskill yourself and become the{" "}
            <span className="font-semibold text-ivory">top 10%</span> in your industry. The BlueChip
            journey moves you from where you are to career breakthrough — one proven step at a time.
          </p>

          <div className="relative mt-14 flex flex-wrap items-center justify-center gap-4 md:flex-nowrap md:gap-2">
            {[
              { phase: "Phase 01", label: "See where you stand" },
              { phase: "Phase 02", label: "Build your edge" },
              { phase: "Phase 03", label: "Accelerate with AI" },
            ].map((step, i) => (
              <div key={step.phase} className="relative flex items-center gap-2">
                <div
                  className={`flex flex-col items-center gap-1.5 rounded-2xl px-7 py-5 transition-transform ${
                    i === 1 ? "emerald-card-elevated border-gold/45 md:scale-105" : "emerald-card"
                  }`}
                >
                  <span className="font-slab text-[11px] font-bold uppercase tracking-[0.2em] text-gold">
                    {step.phase}
                  </span>
                  <span
                    className={`whitespace-nowrap font-display ${
                      i === 1 ? "text-lg font-bold text-ivory" : "text-base font-semibold text-soft"
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
                {i < 2 && (
                  <ArrowRight
                    aria-hidden="true"
                    className="hidden h-5 w-5 shrink-0 text-gold md:block"
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <ProgramShowcase />
      <MethodologySection />
      <EventsSection />

      {/* FAQ */}
      <section className="relative py-20 sm:py-24">
        <div className="container mx-auto max-w-4xl px-6">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.55 }}
          >
            <SectionHeader eyebrow="FAQ" title="Frequently Asked" emphasis="Questions" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.55, delay: 0.06 }}
            className="mt-12 rounded-3xl emerald-card-elevated p-3 md:p-6"
          >
            <Accordion type="single" collapsible className="w-full">
              {PROGRAMS_FAQ.map((f, i) => (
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

      <section className="relative pb-20 sm:pb-24">
        <div className="container mx-auto max-w-5xl px-6">
          <div className="flex flex-col gap-6 rounded-3xl emerald-card p-8 sm:p-10 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold text-ivory">Career Documents</h2>
              <p className="mt-2 max-w-xl text-sm sm:text-base leading-relaxed text-muted-foreground">
                ATS-ready resumes and LinkedIn strategy for professionals across geographies.
              </p>
            </div>
            <Link
              to="/contact"
              className="group inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full pill-emerald-outline px-6 py-3 text-sm font-semibold transition-colors hover:bg-white/10"
            >
              <span>Enquire</span>
              <ArrowRight
                className="h-4 w-4 text-gold transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
}
