import { FlankedEyebrow } from "@bluechip/ui";
import { m as motion } from "framer-motion";
import { ArrowRight, Diamond, Play, Sparkles } from "lucide-react";
import { brand, settings } from "@/content";
import { DIAMOND_CTA_LABEL, scrollToSection, scrollToVoucher } from "./actions";

const selfCheckQuestions = ["Where am I?", "What is my next step?", "Why take it now?"];

const trustMetrics = [
  { figure: "20+", label: "years in recruitment & L&D" },
  { figure: "3,000+", label: "professionals trained" },
  { figure: "1,000+", label: "member community" },
  { figure: "Alumni", label: "Kelly OCG · Coca-Cola · Tata" },
];

export function DiamondHero() {
  return (
    <section id="top" className="relative overflow-hidden pt-28 pb-16 lg:pt-36 lg:pb-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: "var(--gradient-hero)" }}
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 stage-vignette" />

      <div className="container relative mx-auto max-w-7xl px-6">
        <div className="grid items-center gap-12 lg:grid-cols-[1.16fr_0.84fr]">
          {/* Left editorial column */}
          <div>
            <motion.div
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <FlankedEyebrow>Diamond Elite · Apex · For BlueChip Ascenders</FlankedEyebrow>
            </motion.div>

            <motion.h1
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.08 }}
              className="mt-6 font-display font-bold leading-[1.08] tracking-tight text-ivory"
              style={{ fontSize: "clamp(2.25rem, 1.35rem + 2.7vw, 3.85rem)" }}
            >
              How to Become{" "}
              <span className="gradient-gold-text italic font-semibold">Irreplaceable</span>{" "}
              <span className="block">in the Evolving Market</span>
            </motion.h1>

            <motion.p
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.14 }}
              className="mt-5 max-w-2xl text-base sm:text-lg leading-relaxed text-muted-foreground"
            >
              Ascenders build the path. Apex helps you move through it faster, with a system and a
              tribe around you.
            </motion.p>

            {/* Diamond Equation Lockup (HI + AI = IRREPLACEABLE) */}
            <motion.div
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              aria-label="Human Intelligence plus Artificial Intelligence equals Irreplaceable"
              className="mt-7 emerald-card-elevated rounded-2xl p-4 sm:p-5"
            >
              <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                <div className="rounded-xl border border-ivory/12 bg-emerald-deep/75 px-3.5 py-2">
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                    Human
                  </span>
                  <span className="font-display text-sm sm:text-base font-bold text-ivory">
                    Intelligence
                  </span>
                </div>

                <span
                  aria-hidden="true"
                  className="font-slab text-xl font-bold text-gold select-none"
                >
                  +
                </span>

                <div className="rounded-xl border border-ivory/12 bg-emerald-deep/75 px-3.5 py-2">
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                    Artificial
                  </span>
                  <span className="font-display text-sm sm:text-base font-bold text-ivory">
                    Intelligence
                  </span>
                </div>

                <span
                  aria-hidden="true"
                  className="font-slab text-xl font-bold text-gold select-none"
                >
                  =
                </span>

                <div className="amber-tile inline-flex items-center gap-2 rounded-xl px-4 py-2.5 font-slab text-sm sm:text-base font-extrabold tracking-wider">
                  <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>IRREPLACEABLE</span>
                </div>
              </div>
            </motion.div>

            {/* Diagnostic question prompts */}
            <div className="mt-5 flex flex-wrap gap-2">
              {selfCheckQuestions.map((q) => (
                <span
                  key={q}
                  className="inline-flex items-center gap-2 rounded-full border border-ivory/14 bg-emerald-deep/60 px-3.5 py-1.5 text-xs font-medium text-soft"
                >
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-gold" />
                  <span>{q}</span>
                </span>
              ))}
            </div>

            {/* Hero Actions */}
            <motion.div
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.28 }}
              className="mt-8 flex flex-wrap items-center gap-4"
            >
              <button
                type="button"
                onClick={scrollToVoucher}
                className="group inline-flex min-h-12 cursor-pointer items-center gap-2.5 rounded-full pill-ivory px-7 py-3.5 text-sm font-bold transition-transform hover:scale-[1.02]"
              >
                <Diamond className="h-4 w-4 text-gold-deep" aria-hidden="true" />
                <span>{DIAMOND_CTA_LABEL}</span>
                <ArrowRight
                  className="h-4 w-4 text-gold-deep transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>

              <button
                type="button"
                onClick={() => scrollToSection("#video")}
                className="inline-flex min-h-12 cursor-pointer items-center gap-2.5 rounded-full pill-emerald-outline px-6 py-3.5 text-sm font-semibold transition-colors hover:bg-white/10"
              >
                <Play className="h-4 w-4 text-gold" fill="currentColor" aria-hidden="true" />
                <span>Watch the 3-minute video</span>
              </button>
            </motion.div>

            {settings.seatCount && (
              <p className="mt-4 text-xs font-semibold uppercase tracking-[0.18em] text-gold">
                {settings.seatCount} Showcase seats available
              </p>
            )}
          </div>

          {/* Right Portrait Dossier */}
          <motion.div
            initial={false}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="relative mx-auto w-full max-w-[440px]"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-6 rounded-full opacity-40 blur-3xl"
              style={{
                background: "radial-gradient(circle, oklch(0.76 0.125 68 / 24%), transparent 70%)",
              }}
            />

            <div className="relative rounded-3xl emerald-card-elevated p-2.5">
              <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-emerald-deep">
                <img
                  src={brand.portraitUrl}
                  alt={brand.portraitAlt}
                  width={1254}
                  height={1254}
                  fetchPriority="high"
                  loading="eager"
                  decoding="async"
                  className="h-full w-full object-cover object-top"
                />

                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-emerald-deep/95 via-emerald-deep/55 to-transparent" />

                <div className="absolute top-4 right-4 inline-flex items-center gap-1.5 rounded-full pill-ivory px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider">
                  <Diamond className="h-3 w-3 text-gold-deep" aria-hidden="true" />
                  <span>Apex Mentor</span>
                </div>
              </div>

              <div className="mt-2.5 rounded-2xl border border-ivory/10 bg-emerald-deep/85 px-5 py-4 text-left">
                <div className="font-display text-xl font-bold text-ivory">Deepa Rajan</div>
                <div className="mt-0.5 text-xs font-semibold uppercase tracking-[0.16em] text-gold">
                  India&apos;s Recruiter-Turned-AI Career Strategist
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Integrated Trust Metrics Ledger */}
        <motion.div
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.35 }}
          className="mt-14 overflow-hidden rounded-2xl emerald-card"
        >
          <div className="grid grid-cols-1 divide-y divide-ivory/10 sm:grid-cols-2 lg:grid-cols-4 lg:divide-y-0 lg:divide-x">
            {trustMetrics.map((metric) => (
              <div key={metric.label} className="px-6 py-5">
                <p className="font-slab text-2xl sm:text-3xl font-extrabold tracking-tight gradient-gold-text">
                  {metric.figure}
                </p>
                <p className="mt-1 text-xs sm:text-sm font-medium text-soft">{metric.label}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
