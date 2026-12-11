import { FlankedEyebrow } from "@bluechip/ui";
import { m as motion } from "framer-motion";
import { Quote } from "lucide-react";
import { brand } from "@/content";

const guideValues = ["Family", "Financial Freedom", "Service"];

export function GuideSection() {
  return (
    <section className="relative overflow-hidden py-20 sm:py-24">
      <div className="container relative mx-auto max-w-6xl px-6">
        <div className="grid items-center gap-10 lg:grid-cols-[0.82fr_1.18fr]">
          {/* Left Portrait Frame */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.55 }}
            className="mx-auto w-full max-w-[400px]"
          >
            <div className="rounded-3xl emerald-card-elevated p-2.5">
              <div className="relative aspect-square overflow-hidden rounded-2xl bg-emerald-deep">
                <img
                  src={brand.portraitUrl}
                  alt={brand.portraitAlt}
                  width={1254}
                  height={1254}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-top"
                />
              </div>
              <div className="mt-2.5 flex items-center justify-between rounded-2xl border border-ivory/10 bg-emerald-deep/80 px-4 py-3">
                <span className="font-display text-base font-bold text-ivory">Deepa Rajan</span>
                <span className="rounded-full pill-ivory px-3 py-0.5 font-slab text-[10px] font-bold uppercase tracking-wider">
                  20+ Yrs
                </span>
              </div>
            </div>
          </motion.div>

          {/* Right Narrative */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.55, delay: 0.08 }}
          >
            <FlankedEyebrow>Meet Your Guide</FlankedEyebrow>
            <h2 className="mt-4 font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-ivory">
              Deepa Rajan
            </h2>

            <div className="mt-7 rounded-2xl emerald-card p-6">
              <Quote className="h-6 w-6 rotate-180 text-gold opacity-80" aria-hidden="true" />
              <blockquote className="mt-3 font-display text-lg sm:text-xl italic leading-relaxed text-ivory/95">
                “I spent 20+ years inside corporate recruitment and L&amp;D at Kelly OCG, Coca-Cola
                and Tata. I sat on the hiring side. I know what gets a profile shortlisted and what
                gets it ignored.”
              </blockquote>
            </div>

            <p className="mt-6 text-base leading-relaxed text-muted-foreground">
              Today I help mid-to-senior professionals combine that insight with AI to become the
              person the market cannot overlook. I have trained 3,000+ professionals. My values are
              Family, Financial Freedom and Service. They shape how I coach.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              {guideValues.map((val) => (
                <span
                  key={val}
                  className="inline-flex items-center gap-2 rounded-full border border-ivory/14 bg-emerald-deep/70 px-3.5 py-1.5 text-xs font-medium text-soft"
                >
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-gold" />
                  <span>{val}</span>
                </span>
              ))}
            </div>

            <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-gold">
              Recruiter-Turned-AI Career Strategist
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
