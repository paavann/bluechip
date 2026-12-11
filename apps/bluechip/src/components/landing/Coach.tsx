import { m as motion } from "framer-motion";
import {
  TrendingUp,
  Heart,
  User,
  Quote,
  Mic2,
  Linkedin,
} from "lucide-react";
import coachPortrait from "@/assets/coach-portrait.webp";
import { RegistrationButton } from "@/components/RegistrationButton";
import { FlankedEyebrow } from "@/components/brand/BrandPrimitives";

const pillars = [
  { icon: TrendingUp, title: "Influence", desc: "Become the name that opens doors." },
  { icon: Heart, title: "Impact", desc: "Lead work that compounds your equity." },
  { icon: User, title: "Income", desc: "Engineer ₹50L–₹2Cr trajectories." },
];

export function Coach() {
  return (
    <section id="coach" className="relative py-24 sm:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-20 h-[400px] w-[680px] -translate-x-1/2 rounded-full opacity-35 blur-3xl"
        style={{
          background: "radial-gradient(circle, oklch(0.76 0.125 68 / 16%), transparent 70%)",
        }}
      />

      <div className="container relative mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-3xl text-center"
        >
          <FlankedEyebrow>Meet Your Coach</FlankedEyebrow>
        </motion.div>

        <div className="mt-12 grid items-start gap-10 lg:grid-cols-[400px_1fr]">
          {/* LEFT — Portrait + Identity card */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65 }}
            className="space-y-5"
          >
            {/* Portrait */}
            <div className="relative overflow-hidden rounded-3xl emerald-card-elevated p-2">
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl">
                <img
                  src={coachPortrait}
                  alt="Deepa Rajan — Career Coach and Founder of BlueChip Career OS, Bangalore India"
                  width={840}
                  height={1043}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />

                {/* Top right LinkedIn pill */}
                <div className="absolute top-4 right-4 inline-flex items-center gap-1.5 rounded-full pill-ivory px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider">
                  <Linkedin className="h-3 w-3 text-gold-deep" aria-hidden="true" />
                  <span>Top Voice</span>
                </div>

                {/* Bottom-left "20+ years" amber tile badge */}
                <div className="absolute bottom-4 left-4">
                  <div className="amber-tile rounded-2xl px-4 py-3.5 text-left">
                    <div className="font-slab text-3xl font-extrabold leading-none">
                      20+
                    </div>
                    <div className="mt-1 text-[9px] font-bold uppercase tracking-[0.16em] leading-tight">
                      Years In Recruitment
                      <br />
                      &amp; Hiring Decisions
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Identity card */}
            <div className="rounded-2xl emerald-card p-6 text-center">
              <div className="font-display text-xl font-bold tracking-tight text-ivory">
                Deepa Rajan
              </div>
              <div className="mt-1 text-xs font-semibold uppercase tracking-[0.2em] text-gold">
                Corporate Recruiter Insider
              </div>
              <div className="my-4 h-px w-full bg-gradient-to-r from-transparent via-gold/35 to-transparent" />
              <p className="font-display italic text-sm leading-relaxed text-muted-foreground">
                “I don&apos;t teach careers. I decode how decisions are actually made.”
              </p>
            </div>
          </motion.div>

          {/* RIGHT — Story + pillars + CTA */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65, delay: 0.08 }}
          >
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight leading-[1.12] text-ivory">
              I&apos;ve Walked This Journey{" "}
              <span className="gradient-gold-text italic font-semibold">Myself.</span>
            </h2>

            <div className="mt-7 max-w-2xl space-y-5 text-[15px] leading-relaxed text-muted-foreground">
              <p>
                With over{" "}
                <span className="font-semibold text-ivory">20+ years of corporate experience</span>,
                I understand the challenges senior professionals face firsthand. I&apos;ve navigated
                career transitions, faced visibility struggles, and rebuilt my professional identity
                in an ever-shifting market.
              </p>
              <p>
                Now I help professionals build careers that amplify their{" "}
                <span className="font-semibold text-gold">Influence</span>, multiply their{" "}
                <span className="font-semibold text-gold">Impact</span>, and grow their{" "}
                <span className="font-semibold text-gold">Income</span>. My system is practical, not
                motivational — I don&apos;t sell dreams, I build positioning.
              </p>
              <p>
                I deeply understand working professionals&apos; fears because I&apos;ve lived them.
                My approach combines{" "}
                <span className="font-semibold text-ivory">
                  AI + personal branding + recruiter strategy
                </span>{" "}
                to create long-term career assets, not just short-term job wins.
              </p>
              <p>
                Based in Bangalore, Deepa coaches professionals across India — Mumbai, Delhi,
                Hyderabad, Pune, Chennai — and internationally.
              </p>
            </div>

            {/* Influence / Impact / Income */}
            <div className="mt-9 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {pillars.map((p, i) => (
                <motion.div
                  key={p.title}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: 0.1 + i * 0.06 }}
                  className="rounded-2xl emerald-card p-5 text-center transition-colors hover:border-gold/40"
                >
                  <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-gold/30 bg-emerald-deep text-gold">
                    <p.icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="mt-3 font-display text-base font-semibold text-ivory">
                    {p.title}
                  </div>
                  <div className="mt-1 text-xs leading-snug text-muted-foreground">{p.desc}</div>
                </motion.div>
              ))}
            </div>

            {/* Pull quote + CTA */}
            <div className="relative mt-8 rounded-3xl emerald-card-elevated p-6 sm:p-8">
              <Quote
                className="h-7 w-7 rotate-180 text-gold opacity-85"
                aria-hidden="true"
              />
              <p className="mt-3 font-display text-lg md:text-xl leading-snug text-ivory">
                “The market doesn&apos;t reward the most qualified. It rewards the most{" "}
                <span className="gradient-gold-text italic">strategically visible.</span> I&apos;ll
                show you how to become both — live.”
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <RegistrationButton className="group inline-flex min-h-12 items-center gap-2 rounded-full pill-ivory px-6 py-3 text-sm font-bold transition-transform hover:scale-[1.02]">
                  <Mic2 className="h-4 w-4 text-ivory-foreground" aria-hidden="true" />
                  <span>Learn Live From Deepa — Free Masterclass</span>
                </RegistrationButton>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
