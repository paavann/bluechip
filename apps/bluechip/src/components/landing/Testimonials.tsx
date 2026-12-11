import { AnimatePresence, m as motion, useInView } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Quote, Linkedin, Pause, Play, ArrowRight } from "lucide-react";
import tShanmukh from "@/assets/test-shanmukh.webp";
import tLukka from "@/assets/test-lukka.webp";
import tHariharaRaman from "@/assets/test-arjun.webp";
import { FlankedEyebrow } from "@/components/brand/BrandPrimitives";

const testimonials = [
  {
    name: "Shanmukh",
    role: "103% salary hike in just 45 days",
    img: tShanmukh,
    imgAlt: "Shanmukh — BlueChip member who achieved 103% salary hike in 45 days",
    company: "New Role",
    quote:
      "I followed Deepa's system to the letter — repositioning, recruiter outreach, and negotiation. In 45 days I closed an offer with a 103% hike. No luck involved — just the framework, executed.",
    tag: "+103% in 45 days",
    before: "Stuck · plateaued comp",
    after: "+103% hike · 45 days",
  },
  {
    name: "Lukka Jignesh",
    role: "Promoted to Finance Director, Dubai",
    img: tLukka,
    imgAlt: "Lukka Jignesh — BlueChip member promoted to Director",
    company: "Dubai",
    quote:
      "The LinkedIn positioning and authority-building playbook completely changed how leadership saw me. Within months I was promoted to Finance Director in Dubai — the right approach made the difference, not more hours.",
    tag: "Promoted · Director",
    before: "Sr. Finance Manager",
    after: "Finance Director · Dubai",
  },
  {
    name: "HariharaRaman",
    role: "5+ interview calls in 3 weeks + passive income",
    img: tHariharaRaman,
    imgAlt: "HariharaRaman — received 5 interview calls in 3 weeks with BlueChip Career OS",
    company: "Active Job Search",
    quote:
      "In just 3 weeks I got more than 5 interview calls from top companies — and on the side I built a passive income stream using the personal brand I'd created. The system pays you twice: in offers and in inbound opportunities.",
    tag: "5+ calls · 3 wks",
    before: "Zero recruiter inbound",
    after: "5+ interviews + side income",
  },
];

const companies = [
  { name: "Google", className: "font-medium tracking-tight" },
  { name: "Microsoft", className: "font-light tracking-tight" },
  { name: "Amazon", className: "font-semibold italic tracking-tight" },
  { name: "Meta", className: "font-semibold tracking-tight" },
  { name: "Stripe", className: "font-bold tracking-tight" },
  { name: "Deloitte", className: "font-light tracking-wide" },
  { name: "McKinsey & Co.", className: "font-display tracking-tight" },
  { name: "Goldman Sachs", className: "font-display tracking-wide" },
  { name: "JPMorgan", className: "font-display tracking-wide" },
  { name: "Accenture", className: "font-medium tracking-tight" },
  { name: "Flipkart", className: "font-bold tracking-tight" },
  { name: "Razorpay", className: "font-semibold tracking-tight" },
  { name: "Swiggy", className: "font-bold italic tracking-tight" },
  { name: "PwC", className: "font-slab font-bold tracking-wide" },
  { name: "EY", className: "font-slab font-bold tracking-wide" },
  { name: "Zomato", className: "font-bold tracking-tight" },
];

export function Testimonials() {
  const sectionRef = useRef<HTMLElement>(null);
  const isVisible = useInView(sectionRef);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [marqueePaused, setMarqueePaused] = useState(false);
  const DURATION = 6000;

  useEffect(() => {
    if (!isVisible || paused) return;
    const id = setInterval(() => {
      setActive((i) => (i + 1) % testimonials.length);
    }, DURATION);
    return () => clearInterval(id);
  }, [isVisible, paused]);

  const t = testimonials[active];

  return (
    <section ref={sectionRef} id="stories" className="relative overflow-hidden py-24 sm:py-28">
      <div className="container mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-3xl text-center"
        >
          <FlankedEyebrow>Member Stories</FlankedEyebrow>
          <h2 className="mt-4 font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-ivory">
            Executives who{" "}
            <span className="gradient-gold-text italic font-semibold">
              rewrote their trajectory.
            </span>
          </h2>
          <p className="mt-4 text-base text-muted-foreground">
            Real names. Real numbers. Real recruiters — spotlighted one at a time.
          </p>
        </motion.div>

        {/* Spotlight stage */}
        <div className="relative mx-auto mt-14 max-w-5xl">
          <div className="relative min-h-[440px] overflow-hidden rounded-3xl emerald-card-elevated md:min-h-[380px]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-28 -right-24 h-72 w-72 rounded-full bg-gold/15 blur-3xl"
            />

            <AnimatePresence mode="wait">
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -18 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="relative grid gap-8 p-7 sm:p-10 md:grid-cols-[250px_1fr]"
              >
                {/* Portrait */}
                <div className="relative mx-auto w-full max-w-[250px]">
                  <div className="relative rounded-3xl border-2 border-gold/55 p-1 bg-emerald-deep">
                    <img
                      src={t.img}
                      alt={t.imgAlt}
                      width={512}
                      height={512}
                      loading="lazy"
                      decoding="async"
                      className="aspect-square h-full w-full rounded-[1.25rem] object-cover"
                    />
                  </div>
                  <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 rounded-full pill-ivory px-3.5 py-1 text-[10px] font-bold uppercase tracking-wider">
                    <Linkedin className="h-3 w-3 text-gold-deep" aria-hidden="true" />
                    <span>Verified</span>
                  </div>
                </div>

                {/* Content */}
                <div className="flex flex-col">
                  <div className="flex flex-wrap items-center gap-3">
                    <p className="font-display text-2xl font-bold text-ivory">{t.name}</p>
                    <span className="amber-tile rounded-full px-3 py-1 font-slab text-[11px] font-bold">
                      {t.tag}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-medium text-muted-foreground">{t.role}</p>

                  <div className="relative mt-5">
                    <Quote className="h-6 w-6 text-gold opacity-75" aria-hidden="true" />
                    <p className="mt-2 text-base md:text-lg leading-relaxed text-ivory/95">
                      &ldquo;{t.quote}&rdquo;
                    </p>
                  </div>

                  {/* Before -> After matching the screenshot's Positioning -> Opportunities bridge */}
                  <div className="mt-auto pt-6">
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ivory/12 bg-emerald-deep/70 p-3.5">
                      <span className="rounded-full pill-emerald-outline px-3.5 py-1.5 text-xs font-medium">
                        <span className="mr-1.5 text-[10px] uppercase tracking-wider text-muted-foreground">
                          Before:
                        </span>
                        {t.before}
                      </span>
                      <ArrowRight className="h-4 w-4 text-gold shrink-0" aria-hidden="true" />
                      <span className="rounded-full pill-ivory px-3.5 py-1.5 font-slab text-xs font-bold">
                        {t.after}
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Story navigation + WCAG 2.2.2 Pause control */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-4">
            <div className="flex items-center gap-2" role="tablist" aria-label="Member stories">
              {testimonials.map((item, idx) => (
                <button
                  key={item.name}
                  type="button"
                  role="tab"
                  aria-selected={idx === active}
                  aria-label={`View story from ${item.name}`}
                  onClick={() => setActive(idx)}
                  className={`min-h-6 min-w-6 cursor-pointer rounded-full px-2.5 py-1 text-xs font-semibold transition-colors ${
                    idx === active
                      ? "pill-ivory"
                      : "pill-emerald-outline hover:bg-white/10"
                  }`}
                >
                  {item.name}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? "Play story rotation" : "Pause story rotation"}
              className="inline-flex min-h-8 items-center gap-1.5 rounded-full pill-emerald-outline px-3 py-1 text-xs font-medium hover:bg-white/10 cursor-pointer"
            >
              {paused ? (
                <>
                  <Play className="h-3 w-3 text-gold" aria-hidden="true" />
                  <span>Play</span>
                </>
              ) : (
                <>
                  <Pause className="h-3 w-3 text-gold" aria-hidden="true" />
                  <span>Pause</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Companies wordmark marquee */}
      <div className="relative mt-24">
        <div className="container mx-auto max-w-7xl px-6 mb-6 text-center">
          <FlankedEyebrow>Where Members Land</FlankedEyebrow>
          <h3 className="mt-4 font-display text-2xl md:text-3xl font-semibold tracking-tight text-ivory">
            Offers placed across the world&apos;s most{" "}
            <span className="gradient-gold-text italic">recognised companies</span>
          </h3>
        </div>

        <div className="relative">
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-32 bg-gradient-to-r from-background to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-32 bg-gradient-to-l from-background to-transparent" />

          <div className="overflow-hidden border-y border-ivory/12 bg-emerald-deep/45 py-8">
            <div
              className="flex animate-marquee gap-14 md:gap-20 whitespace-nowrap will-change-transform"
              style={marqueePaused ? { animationPlayState: "paused" } : undefined}
            >
              {[...companies, ...companies].map((c, idx) => (
                <div key={idx} className="group inline-flex items-center">
                  <span
                    className={`text-[22px] md:text-[26px] text-soft/75 transition-colors duration-300 group-hover:text-ivory ${c.className}`}
                  >
                    {c.name}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-3 flex justify-center">
            <button
              type="button"
              onClick={() => setMarqueePaused((p) => !p)}
              aria-label={marqueePaused ? "Play company marquee" : "Pause company marquee"}
              className="inline-flex min-h-7 items-center gap-1.5 rounded-full pill-emerald-outline px-3 py-1 text-[11px] font-medium text-muted-foreground hover:text-ivory cursor-pointer"
            >
              {marqueePaused ? (
                <>
                  <Play className="h-3 w-3 text-gold" aria-hidden="true" />
                  <span>Resume marquee</span>
                </>
              ) : (
                <>
                  <Pause className="h-3 w-3 text-gold" aria-hidden="true" />
                  <span>Pause marquee</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
