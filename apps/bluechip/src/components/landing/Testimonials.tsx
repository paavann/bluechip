import { AnimatePresence, m as motion, useInView } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Quote, Linkedin } from "lucide-react";
import tShanmukh from "@/assets/test-shanmukh.webp";
import tLukka from "@/assets/test-lukka.webp";
import tHariharaRaman from "@/assets/test-arjun.webp";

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

// Premium wordmarks — companies where members have landed roles
const companies = [
  { name: "Google", className: "font-medium tracking-tight" },
  { name: "Microsoft", className: "font-light tracking-tight" },
  { name: "Amazon", className: "font-semibold italic tracking-tight" },
  { name: "Meta", className: "font-semibold tracking-tight" },
  { name: "Stripe", className: "font-bold tracking-tight" },
  { name: "Deloitte", className: "font-light tracking-wide" },
  { name: "McKinsey & Co.", className: "font-serif tracking-tight" },
  { name: "Goldman Sachs", className: "font-serif tracking-wide" },
  { name: "JPMorgan", className: "font-serif tracking-wide" },
  { name: "Accenture", className: "font-medium tracking-tight" },
  { name: "Flipkart", className: "font-bold tracking-tight" },
  { name: "Razorpay", className: "font-semibold tracking-tight" },
  { name: "Swiggy", className: "font-bold italic tracking-tight" },
  { name: "PwC", className: "font-serif font-bold tracking-wide" },
  { name: "EY", className: "font-serif font-bold tracking-wide" },
  { name: "Zomato", className: "font-bold tracking-tight" },
];

export function Testimonials() {
  const sectionRef = useRef<HTMLElement>(null);
  const isVisible = useInView(sectionRef);
  const [active, setActive] = useState(0);
  const DURATION = 6000;

  useEffect(() => {
    if (!isVisible) return;
    const id = setInterval(() => {
      setActive((i) => (i + 1) % testimonials.length);
    }, DURATION);
    return () => clearInterval(id);
  }, [isVisible]);

  const t = testimonials[active];

  return (
    <section ref={sectionRef} id="stories" className="relative py-28 overflow-hidden">
      <div className="container mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-3xl text-center"
        >
          <p className="text-xs uppercase tracking-[0.3em] text-electric font-semibold">
            Member Stories
          </p>
          <h2 className="mt-3 text-4xl md:text-5xl font-bold tracking-tight">
            Executives who <span className="gradient-text">rewrote their trajectory.</span>
          </h2>
          <p className="mt-4 text-muted-foreground">
            Real names. Real numbers. Real recruiters — spotlighted one at a time.
          </p>
        </motion.div>

        {/* Spotlight stage */}
        <div className="mt-14 relative mx-auto max-w-5xl">
          <div className="relative rounded-[2rem] glass-strong border-glow overflow-hidden min-h-[440px] md:min-h-[380px]">
            {/* ambient drifting glow */}
            <motion.div
              key={`glow-${active}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              transition={{ duration: 1.2 }}
              className="pointer-events-none absolute -top-32 -right-24 h-80 w-80 rounded-full blur-3xl"
              style={{ background: "var(--electric)" }}
            />

            <AnimatePresence mode="wait">
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 24, filter: "blur(8px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -24, filter: "blur(8px)" }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                className="relative grid md:grid-cols-[260px_1fr] gap-8 p-8 md:p-10"
              >
                {/* Portrait */}
                <div className="relative">
                  <div className="relative rounded-3xl gradient-electric p-[1.5px] glow-electric-sm">
                    <img
                      src={t.img}
                      alt={t.imgAlt}
                      width={512}
                      height={512}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full aspect-square rounded-3xl object-cover"
                    />
                  </div>
                  <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 rounded-full glass-strong px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider ring-1 ring-white/10">
                    <Linkedin className="h-3 w-3 text-electric" />
                    Verified
                  </div>
                </div>

                {/* Content */}
                <div className="flex flex-col">
                  <div className="flex flex-wrap items-center gap-3">
                    <p className="font-display font-semibold text-2xl">{t.name}</p>
                    <span className="rounded-full bg-electric/10 ring-1 ring-electric/30 px-3 py-1 text-[11px] font-semibold text-electric">
                      {t.tag}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{t.role}</p>

                  <div className="relative mt-5">
                    <Quote className="h-6 w-6 text-electric opacity-50" />
                    <p className="mt-2 text-[17px] md:text-lg leading-relaxed text-foreground/90">
                      "{t.quote}"
                    </p>
                  </div>

                  <div className="mt-auto pt-6 grid grid-cols-[1fr_auto_1fr] items-center gap-3 rounded-xl bg-white/[0.03] ring-1 ring-white/10 p-3">
                    <div>
                      <div className="text-[9px] uppercase tracking-[0.18em] text-muted-foreground/70">
                        Before
                      </div>
                      <div className="mt-0.5 text-xs font-medium">{t.before}</div>
                    </div>
                    <div className="text-electric">→</div>
                    <div className="text-right">
                      <div className="text-[9px] uppercase tracking-[0.18em] text-electric/80">
                        After
                      </div>
                      <div className="mt-0.5 text-xs font-semibold gradient-text">{t.after}</div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Auto-advance progress indicator */}
          <div className="mt-6 mx-auto max-w-xs h-[3px] rounded-full bg-white/10 overflow-hidden">
            <motion.div
              key={`progress-${active}`}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: isVisible ? 1 : 0 }}
              transition={{ duration: DURATION / 1000, ease: "linear" }}
              className="h-full origin-left gradient-electric rounded-full"
            />
          </div>
        </div>
      </div>


      {/* Companies — premium wordmark marquee */}
      <div className="relative mt-24">
        <div className="container mx-auto max-w-7xl px-6 mb-6 text-center">
          <p className="text-[11px] uppercase tracking-[0.3em] text-electric font-semibold">
            Where Members Land
          </p>
          <h3 className="mt-3 font-display text-2xl md:text-3xl font-semibold tracking-tight">
            Offers placed across the world's most <span className="gradient-text">recognised companies</span>
          </h3>
        </div>

        <div className="relative">
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-40 bg-gradient-to-r from-background to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-40 bg-gradient-to-l from-background to-transparent" />

          <div className="overflow-hidden border-y border-white/10 bg-gradient-to-b from-white/[0.02] to-transparent py-8">
            <div className="flex animate-marquee gap-14 md:gap-20 whitespace-nowrap will-change-transform">
              {[...companies, ...companies].map((c, idx) => (
                <div
                  key={idx}
                  className="group inline-flex items-center"
                >
                  <span
                    className={`text-[22px] md:text-[26px] text-foreground/55 group-hover:text-foreground transition-colors duration-500 ${c.className}`}
                  >
                    {c.name}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
