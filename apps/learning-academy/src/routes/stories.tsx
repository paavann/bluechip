import { createFileRoute } from "@tanstack/react-router";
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
  const stories = RESULTS.filter((r, i, all) =>
    all.findIndex((person) => person.name.trim().toLowerCase() === r.name.trim().toLowerCase()) === i,
  );
  return (
    <Layout>
      {/* Hero */}
      <section className="bg-ink text-cream">
        <div className="mx-auto max-w-[1120px] px-4 pb-10 pt-16 sm:px-6 sm:pt-20">
          <p className="gold-kicker justify-center"><span className="gold-kicker-line" />Success Stories<span className="gold-kicker-line" /></p>
          <h1 className="mt-6 text-center font-serif text-4xl font-bold leading-tight sm:text-5xl">
            What They <span className="text-gold">Say</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-center text-base leading-relaxed text-pearl/70">
            Real people. Real career milestones. Stories from the BlueChip community.
          </p>
        </div>
      </section>

      {/* Testimonial cards */}
      <section className="bg-ink text-cream">
        <div className="mx-auto max-w-[1120px] px-4 pb-16 sm:px-6 sm:pb-20">
          <div className="grid gap-5 md:grid-cols-2">
            {stories.map((r) => (
              <article
                key={r.name}
                className="flex min-h-[242px] flex-col rounded-lg border border-pearl/10 bg-plum/20 p-6 transition-colors duration-300 hover:border-gold/40 sm:p-8"
              >
                <div className="flex items-center gap-3 text-gold">
                  <Quote aria-hidden="true" size={23} />
                  <span className="text-xs font-semibold uppercase">Career milestone</span>
                </div>
                {r.quote ? (
                  <blockquote className="mb-7 mt-5 text-lg italic leading-relaxed text-cream">“{r.quote}”</blockquote>
                ) : (
                  <p className="mb-7 mt-5 text-lg italic leading-relaxed text-cream">{r.story}</p>
                )}
                <div className="mt-auto flex items-center gap-3">
                  <div aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-pearl/10 text-sm font-semibold text-gold">
                    {r.name.charAt(0)}
                  </div>
                  <div>
                    <h2 className="flex flex-wrap items-center gap-1.5 text-base font-semibold text-cream">
                      {r.name}
                      <BadgeCheck aria-label="Verified" size={16} className="text-gold" />
                    </h2>
                    {r.city && <p className="text-sm text-pearl/60">{r.city}</p>}
                  </div>
                </div>
              </article>
            ))}
          </div>
          <p className="mt-8 text-center text-xs leading-relaxed text-pearl/60">
            Career milestones summarised from member results, not direct quotes. Individual outcomes are not typical or guaranteed.
          </p>
        </div>
      </section>

      {/* Testimonial videos — renders only once videos are added */}
      {videos.length > 0 && (
        <section className="bg-plum text-cream">
          <div className="mx-auto max-w-[1120px] px-4 py-20 sm:px-6">
            <p className="gold-kicker"><span className="gold-kicker-line" />Hear it from them<span className="gold-kicker-line" /></p>
            <h2 className="mt-7 text-center font-serif text-4xl font-bold sm:text-5xl">
              Testimonial <span className="text-gold">Videos</span>
            </h2>
            <div className="mt-12 grid gap-6 md:grid-cols-2">
              {videos.map((v) => (
                <article key={v.name} className="dark-panel rounded-md p-5">
                  <a
                    href={v.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="img-slot group relative block aspect-video overflow-hidden rounded-md"
                    aria-label={`Play testimonial from ${v.name}`}
                  >
                    <Play aria-hidden="true" size={44} className="opacity-80 transition-transform duration-300 group-hover:scale-110" />
                  </a>
                  <div className="mt-4 flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-navy-card font-serif text-base font-bold text-gold">
                      {v.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-cream">{v.name}</p>
                      {v.city && <p className="text-xs text-pearl/60">{v.city}</p>}
                    </div>
                  </div>
                  {v.quote && <p className="mt-3 text-sm leading-relaxed text-pearl/75">“{v.quote}”</p>}
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="jewel-stage text-cream">
        <div className="mx-auto max-w-[800px] px-4 py-20 text-center sm:px-6">
          <h2 className="font-serif text-3xl font-bold sm:text-4xl">Your story could be next.</h2>
          <ReserveButton className="mt-8" />
        </div>
      </section>
    </Layout>
  );
}
