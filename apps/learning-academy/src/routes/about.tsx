import { createFileRoute, Link } from "@tanstack/react-router";
import { Layout, ReserveButton } from "@/components/Layout";
import { ABOUT_STORY, TIMELINE, VALUES } from "@/content";
import portraitUrl from "@/assets/deepa-rajan.png";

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
      { property: "og:title", content: "About Deepa Rajan | India's Recruiter-Turned-AI Career Strategist" },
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
      <section className="navy-luxe text-cream">
        <div className="mx-auto grid max-w-[1120px] items-center gap-12 px-4 py-16 sm:px-6 md:grid-cols-2 md:py-24">
          <div className="fade-in">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">About Deepa</p>
            <h1 className="mt-4 font-serif text-4xl font-bold leading-tight sm:text-5xl">
              The recruiter who now helps you stay irreplaceable.
            </h1>
          </div>
          <img src={portraitUrl} alt="Deepa Rajan at her desk" className="aspect-square w-full object-contain" />
        </div>
      </section>

      {/* Story in four beats */}
      <section className="bg-cream">
        <div className="mx-auto max-w-[800px] px-4 py-20 sm:px-6">
          {ABOUT_STORY.map((b, i) => (
            <div key={b.heading} className="border-l-2 border-gold py-8 pl-8 first:pt-0 last:pb-0">
              <p className="text-sm font-semibold uppercase tracking-wider text-berry">
                {i + 1}. {b.heading}
              </p>
              <p className="mt-3 text-lg leading-relaxed text-navy/80">{b.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Career timeline */}
      <section className="bg-pearl">
        <div className="mx-auto max-w-[800px] px-4 py-20 sm:px-6">
          <h2 className="text-center font-serif text-3xl font-bold text-navy sm:text-4xl">The career behind the coach</h2>
          <div className="mt-12 grid gap-0">
            {TIMELINE.map((t) => (
              <div key={t.company} className="relative border-l-2 border-gold pb-10 pl-8 last:pb-0">
                <span className="absolute -left-[7px] top-1 h-3 w-3 rounded-full bg-gold" />
                <h3 className="font-serif text-xl font-bold text-navy">{t.company}</h3>
                <p className="mt-1 text-navy/70">{t.line}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* By the numbers */}
      <section className="navy-luxe text-cream">
        <div className="mx-auto grid max-w-[1120px] gap-10 px-4 py-16 text-center sm:grid-cols-3 sm:px-6">
          {[
            ["20+", "years in recruitment and L&D"],
            ["3,000+", "professionals trained"],
            ["1,000+", "community members"],
          ].map(([n, label]) => (
            <div key={label}>
              <p className="font-serif text-5xl font-bold text-gold">{n}</p>
              <p className="mt-2 text-cream/80">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Values */}
      <section className="bg-cream">
        <div className="mx-auto max-w-[1120px] px-4 py-20 sm:px-6">
          <h2 className="text-center font-serif text-3xl font-bold text-navy sm:text-4xl">What I stand for</h2>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {VALUES.map((v) => (
              <div key={v.title} className="premium-panel rounded-md p-8 text-center">
                <h3 className="font-serif text-2xl font-bold text-berry">{v.title}</h3>
                <p className="mt-4 leading-relaxed text-navy/75">{v.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="jewel-stage text-cream">
        <div className="mx-auto max-w-[800px] px-4 py-20 text-center sm:px-6">
          <h2 className="font-serif text-3xl font-bold sm:text-4xl">Ready to become irreplaceable?</h2>
          <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
            <ReserveButton />
            <Link
              to="/programs"
              className="inline-flex min-h-12 items-center justify-center rounded-md border border-gold px-6 py-3 font-medium text-gold transition-all hover:-translate-y-0.5 hover:bg-gold/10"
            >
              See all programs
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
}
