import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Play } from "lucide-react";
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

function SectionHeading({ eyebrow, title, dark = false }: { eyebrow?: string; title: string; dark?: boolean }) {
  return (
    <div className="mx-auto max-w-3xl text-center">
      {eyebrow && (
        <p className={`text-xs font-semibold uppercase tracking-[0.25em] ${dark ? "text-gold" : "text-berry"}`}>
          {eyebrow}
        </p>
      )}
      <h2
        className={`mt-3 font-serif text-3xl font-bold leading-tight sm:text-4xl ${dark ? "text-cream" : "text-navy"}`}
      >
        {title}
      </h2>
    </div>
  );
}

function Home() {
  return (
    <Layout>
      {/* 1. Hero */}
      <section className="hero-stage overflow-hidden text-cream">
        <div className="mx-auto grid min-h-[720px] max-w-[1120px] items-center gap-14 px-4 py-16 sm:px-6 md:grid-cols-[1.12fr_0.88fr] md:py-20 lg:gap-24">
          <div className="fade-in max-w-[650px]">
            <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.25em] text-gold">
              <span className="h-px w-8 bg-gold" />
              {HERO.eyebrow}
            </p>
            <h1 className="mt-7 font-serif text-5xl font-bold leading-[1.04] sm:text-6xl lg:text-7xl">
              Become the professional <span className="text-gold">AI cannot replace.</span>
            </h1>
            <p className="mt-7 max-w-xl text-base leading-relaxed text-cream/65 sm:text-lg">{HERO.subhead}</p>
            <div className="mt-8 flex flex-col items-start gap-5 sm:flex-row sm:items-center">
              <ReserveButton />
              <Link
                to="/stories"
                className="group inline-flex min-h-12 items-center gap-3 font-semibold text-gold transition-colors hover:text-gold-soft"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full border border-gold/60 transition-colors group-hover:bg-gold/10">
                  <Play size={12} fill="currentColor" />
                </span>
                See success stories
              </Link>
              <DiagnosisButton />
            </div>
            <div className="mt-10 grid max-w-xl grid-cols-3 border-t border-cream/10 pt-6">
              {[
                ["20+", "Years in recruitment"],
                ["3,000+", "Professionals trained"],
                ["1,000+", "Community members"],
              ].map(([number, label]) => (
                <div key={label} className="border-r border-cream/10 pr-3 last:border-r-0 sm:pr-6">
                  <p className="font-serif text-xl font-bold text-cream sm:text-2xl">{number}</p>
                  <p className="mt-1 text-[11px] leading-snug text-cream/45 sm:text-xs">{label}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="fade-in relative mx-auto w-full max-w-[430px] md:mx-0 md:justify-self-end">
            <div className="absolute -left-5 top-10 h-[88%] w-px bg-gold/50" />
            <div className="absolute -left-5 top-10 h-px w-20 bg-gold/50" />
            <img src={portraitUrl} alt="Deepa Rajan, AI Career Strategist and Coach, at her desk" className="portrait-frame aspect-square w-full object-contain" fetchPriority="high" />
            <div className="absolute -bottom-5 right-0 max-w-[90%] border border-gold/50 bg-navy-deep px-5 py-3 text-right shadow-2xl">
              <p className="font-serif text-base font-semibold text-cream">{SITE.name}</p>
              <p className="mt-0.5 text-[10px] uppercase tracking-[0.18em] text-gold">{SITE.title}</p>
            </div>
          </div>
        </div>
        {/* Formula band */}
        <div className="border-t border-gold/15 bg-navy-deep/80">
          <div className="mx-auto flex max-w-[1120px] flex-col items-center justify-center gap-2 px-4 py-7 text-center font-serif text-lg sm:flex-row sm:gap-4 sm:text-xl">
            <span className="text-cream/90">Human Intelligence</span>
            <span className="text-gold">+</span>
            <span className="text-cream/90">Artificial Intelligence</span>
            <span className="text-gold">=</span>
            <span className="text-2xl font-bold tracking-wide text-gold sm:text-3xl">
              IRREPLACEABLE
            </span>
          </div>
        </div>
      </section>

      {/* 2. Trust strip */}
      <section className="bg-pearl">
        <div className="mx-auto grid max-w-[1120px] gap-6 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
          {STATS.map((s) => (
            <div key={s} className="flex items-start gap-3">
              <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-gold" />
              <p className="font-medium text-navy">{s}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. The shift */}
      <section className="bg-cream">
        <div className="mx-auto max-w-[800px] px-4 py-20 sm:px-6">
          <SectionHeading title="The market changed. The rules of being valuable changed with it." />
          <p className="mt-8 text-center text-lg leading-relaxed text-navy/80">
            AI now handles the tasks. Recruiters and leaders now look for the person who directs it. When your
            value sits only in tasks, it is easier to replace. When your value sits in judgment, influence and
            visible leadership, it is much harder. I know how that decision gets made. I sat on the hiring side
            for 20 years.
          </p>
        </div>
      </section>

      {/* 4. The BlueChip Method */}
      <section className="bg-pearl">
        <div className="mx-auto max-w-[1120px] px-4 py-20 sm:px-6">
          <SectionHeading eyebrow="The BlueChip Method" title="Persona. Positioning. Power." />
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {METHOD.map((m) => (
              <div
                key={m.title}
                className="premium-panel rounded-md p-8 transition-all hover:-translate-y-1"
              >
                <h3 className="font-serif text-2xl font-bold text-navy">{m.title}</h3>
                <span className="mt-2 block h-0.5 w-10 bg-gold" />
                <p className="mt-4 leading-relaxed text-navy/75">{m.text}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            {FRAMEWORKS.map((f) => (
              <span
                key={f}
                className="rounded-full border border-gold/35 bg-cream px-4 py-2 text-sm font-medium text-berry"
              >
                {f}
              </span>
            ))}
          </div>
        </div>
      </section>

      <MethodologySection />

      {/* Human + AI */}
      <section className="navy-luxe text-cream">
        <div className="mx-auto max-w-[1120px] px-4 py-20 sm:px-6">
          <SectionHeading dark title="AI gives you speed. You give it meaning." />
          <p className="mt-8 text-center font-serif text-2xl text-gold sm:text-3xl">
            Human Intelligence + Artificial Intelligence = IRREPLACEABLE
          </p>
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            <div className="rounded-lg bg-navy-card p-8">
              <h3 className="font-serif text-xl font-bold text-gold">Human Intelligence</h3>
              <p className="mt-4 leading-relaxed text-cream/85">
                Judgment. Empathy. Storytelling. Leadership presence. Trust. What AI cannot copy.
              </p>
            </div>
            <div className="rounded-lg bg-navy-card p-8">
              <h3 className="font-serif text-xl font-bold text-gold">Artificial Intelligence</h3>
              <p className="mt-4 leading-relaxed text-cream/85">
                Research. Drafting. Practice. Analysis. Scale. What gives you your time back.
              </p>
            </div>
          </div>
          <p className="mt-10 text-center text-lg text-cream/80">
            Human Intelligence earns trust. AI earns time. Together they earn the next level.
          </p>
        </div>
      </section>

      <ProgramShowcase />
      <EventsSection />

      {/* 7. Verified results */}
      <section className="bg-pearl">
        <div className="mx-auto max-w-[1120px] px-4 py-20 sm:px-6">
          <SectionHeading title="Real people. Meaningful momentum." />
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {RESULTS.map((r) => (
              <div key={r.name} className="premium-panel rounded-md p-6 text-center">
                <div className="img-slot mx-auto aspect-square w-24 rounded-full text-xs">Photo</div>
                <p className="mt-5 font-serif text-2xl font-bold text-berry">{r.result}</p>
                <p className="mt-1 text-sm text-navy/70">{r.context}</p>
                <p className="mt-3 text-sm font-semibold text-navy">{r.name}</p>
              </div>
            ))}
          </div>
          <p className="mt-8 text-center text-xs text-navy/50">Individual results. Not typical. See disclaimer below.</p>
          <p className="mt-6 text-center">
            <Link to="/stories" className="font-medium text-berry underline-offset-4 hover:underline">
              <span className="inline-flex items-center gap-2">Read their stories <ArrowRight size={16} /></span>
            </Link>
          </p>
        </div>
      </section>

      {/* 8. Career Clarity Diagnosis */}
      {LINKS.DIAGNOSIS_URL && (
        <section className="navy-luxe text-cream">
          <div className="mx-auto max-w-[800px] px-4 py-20 text-center sm:px-6">
            <SectionHeading dark title="Not sure where you stand? Find out in a few minutes." />
            <p className="mt-6 text-lg leading-relaxed text-cream/80">
              Take the Career Clarity Diagnosis. Get a clear scorecard of where your career stands today and what
              to fix first.
            </p>
            <DiagnosisButton className="mt-8" />
          </div>
        </section>
      )}

      {/* 9. Meet Deepa */}
      <section className="bg-cream">
        <div className="mx-auto grid max-w-[1120px] items-center gap-12 px-4 py-20 sm:px-6 md:grid-cols-2">
          <img src={portraitUrl} alt="Deepa Rajan at her desk" className="aspect-square w-full object-contain" loading="lazy" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-berry">Meet Deepa</p>
            <h2 className="mt-3 font-serif text-3xl font-bold text-navy sm:text-4xl">
              Twenty years on the hiring side. Now on yours.
            </h2>
            <p className="mt-6 leading-relaxed text-navy/80">
              I spent 20+ years inside corporate recruitment and L&D at Kelly OCG, Coca-Cola and Tata. I sat on
              the hiring side. I know what gets a profile shortlisted and what gets it ignored. Today I help
              mid-to-senior professionals combine that insight with AI to become the person the market cannot
              overlook. My values are Family, Financial Freedom and Service.
            </p>
            <Link
              to="/about"
              className="mt-8 inline-flex min-h-12 items-center justify-center rounded-md border border-navy/30 px-6 py-3 font-medium text-navy transition-all hover:-translate-y-0.5 hover:border-gold hover:text-berry"
            >
              Read my story
            </Link>
          </div>
        </div>
      </section>

      {/* 10. FAQ */}
      <section className="bg-pearl">
        <div className="mx-auto max-w-[800px] px-4 py-20 sm:px-6">
          <SectionHeading title="Questions, answered." />
          <Accordion type="single" collapsible className="mt-10">
            {HOME_FAQ.map((f, i) => (
              <AccordionItem key={f.q} value={`faq-${i}`} className="border-gold/30">
                <AccordionTrigger className="min-h-12 text-left font-medium text-navy">{f.q}</AccordionTrigger>
                <AccordionContent className="leading-relaxed text-navy/75">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* 11. Final CTA */}
      <section className="jewel-stage text-cream">
        <div className="mx-auto max-w-[800px] px-4 py-24 text-center sm:px-6">
          <h2 className="font-serif text-3xl font-bold leading-tight sm:text-5xl">
            Your experience is strong. Make it impossible to overlook.
          </h2>
          <ReserveButton className="mt-10" />
        </div>
      </section>
    </Layout>
  );
}
