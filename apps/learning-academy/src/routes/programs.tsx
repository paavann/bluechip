import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Layout } from "@/components/Layout";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { PROGRAMS_FAQ } from "@/content";
import { EventsSection, MethodologySection, ProgramShowcase } from "@/components/BlueChipJourney";
import { Button } from "@/components/ui/button";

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
        content: "Upskill yourself and become the top 10% in your industry — one proven step at a time.",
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
      <section className="jewel-stage relative overflow-hidden text-cream">
        <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/3 h-[420px] w-[820px] max-w-full -translate-x-1/2 -translate-y-1/2 rounded-full bg-plum-soft/30 blur-[120px]" />
        <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-[26%] h-[260px] w-[420px] max-w-full -translate-x-1/2 rounded-full bg-gold/10 blur-[100px]" />
        <div className="relative mx-auto flex max-w-[1000px] flex-col items-center px-4 py-24 text-center sm:px-6">
          <p className="gold-kicker justify-center"><span className="gold-kicker-line" />Programs<span className="gold-kicker-line" /></p>
          <h1 className="mt-8 font-serif text-5xl font-bold leading-[1.05] sm:text-7xl">
            Your <span className="font-medium italic text-gold">Transformation</span>
            <br />
            <span className="bg-gradient-to-b from-cream to-pearl/45 bg-clip-text text-transparent">Journey</span>
          </h1>
          <p className="mx-auto mt-8 max-w-2xl text-lg font-light leading-relaxed text-pearl/70">
            Upskill yourself and become the <span className="font-medium text-pearl">top 10%</span> in your industry. The BlueChip journey moves you from where you are to career breakthrough — one proven step at a time.
          </p>
          <div className="relative mt-14 flex flex-wrap items-center justify-center gap-4 md:flex-nowrap md:gap-0">
            <div aria-hidden="true" className="absolute left-0 right-0 top-1/2 hidden h-px -translate-y-1/2 bg-gradient-to-r from-transparent via-navy-card/60 to-transparent md:block" />
            {[
              { phase: "Phase 01", label: "See where you stand" },
              { phase: "Phase 02", label: "Build your edge" },
              { phase: "Phase 03", label: "Accelerate with AI" },
            ].map((step, i) => (
              <div key={step.phase} className="relative flex items-center">
                <div className={`z-10 flex flex-col items-center gap-1 rounded-xl border px-7 py-4 backdrop-blur-md transition-colors duration-500 ${i === 1 ? "scale-110 border-gold/40 bg-navy-deep/60" : "border-cream/10 bg-navy-deep/40 hover:border-gold/30"}`}>
                  <span className="text-[10px] font-bold uppercase text-gold/80">{step.phase}</span>
                  <span className={`whitespace-nowrap ${i === 1 ? "text-base font-semibold text-cream" : "text-sm font-medium text-pearl/75"}`}>{step.label}</span>
                </div>
                {i < 2 && <ArrowRight aria-hidden="true" className="z-0 mx-1 hidden w-5 shrink-0 text-gold/40 md:block" />}
              </div>
            ))}
          </div>
          <div aria-hidden="true" className="mt-16 flex flex-col items-center opacity-30">
            <div className="h-12 w-px bg-gradient-to-b from-gold/60 to-transparent" />
          </div>
        </div>
      </section>

      <ProgramShowcase />
      <MethodologySection />
      <EventsSection />

      {/* FAQ */}
      <section className="bg-cream">
        <div className="mx-auto max-w-[800px] px-4 py-20 sm:px-6">
          <p className="gold-kicker"><span className="gold-kicker-line" />FAQ<span className="gold-kicker-line" /></p>
          <h2 className="mt-6 text-center font-serif text-3xl font-bold text-navy sm:text-4xl">Frequently Asked Questions</h2>
          <Accordion type="single" collapsible className="mt-10">
            {PROGRAMS_FAQ.map((f, i) => (
              <AccordionItem key={f.q} value={`faq-${i}`} className="border-gold/30">
                <AccordionTrigger className="min-h-12 text-left font-medium text-navy">{f.q}</AccordionTrigger>
                <AccordionContent className="leading-relaxed text-navy/75">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      <section className="bg-pearl">
        <div className="mx-auto flex max-w-[1120px] flex-col gap-6 px-4 py-12 sm:px-6 md:flex-row md:items-center md:justify-between">
          <div><h2 className="font-serif text-2xl font-bold text-navy">Career Documents</h2><p className="mt-3 max-w-xl text-sm leading-relaxed text-navy/75">ATS-ready resumes and LinkedIn strategy for professionals across geographies.</p></div>
          <Button asChild variant="outline" className="h-auto min-h-12 border-gold/40 px-6 py-3 text-navy"><Link to="/contact">Enquire</Link></Button>
        </div>
      </section>
    </Layout>
  );
}
