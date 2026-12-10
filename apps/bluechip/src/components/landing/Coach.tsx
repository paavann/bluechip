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


const pillars = [
  { icon: TrendingUp, title: "Influence", desc: "Become the name that opens doors." },
  { icon: Heart, title: "Impact", desc: "Lead work that compounds your equity." },
  { icon: User, title: "Income", desc: "Engineer ₹50L–₹2Cr trajectories." },
];

export function Coach() {

  return (
    <section id="coach" className="relative py-28">
      {/* Ambient glow */}
      <div
        className="absolute left-1/2 top-20 h-[420px] w-[720px] -translate-x-1/2 rounded-full opacity-30 blur-3xl pointer-events-none"
        style={{ background: "radial-gradient(circle, oklch(0.6 0.22 250 / 60%), transparent 70%)" }}
      />

      <div className="container relative mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-3xl text-center"
        >
          <p className="text-xs uppercase tracking-[0.3em] text-electric font-semibold">
            Meet Your Coach
          </p>
        </motion.div>

        <div className="mt-12 grid gap-10 lg:grid-cols-[420px_1fr] items-start">
          {/* LEFT — Portrait + Identity card */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="space-y-5"
          >
            {/* Portrait */}
            <div className="relative overflow-hidden rounded-3xl glass-strong border-glow">
              <div className="aspect-[4/5] w-full overflow-hidden">
                <img
                  src={coachPortrait}
                  alt="Deepa Rajan — Career Coach and Founder of BlueChip Career OS, Bangalore India"
                  width={840}
                  height={1043}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover scale-105"
                />
              </div>

              {/* Top right LinkedIn pill */}
              <div className="absolute top-5 right-5 flex items-center gap-1.5 rounded-full glass-strong px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider">
                <Linkedin className="h-3 w-3 text-electric" />
                Top Voice
              </div>

              {/* Bottom-left "20+ years" badge */}
              <div className="absolute bottom-5 left-5">
                <div className="relative rounded-2xl gradient-electric p-[1px] glow-electric-sm">
                  <div className="rounded-2xl bg-background/85 backdrop-blur-xl px-5 py-4">
                    <div className="font-display text-3xl font-bold gradient-text leading-none">
                      20+
                    </div>
                    <div className="mt-1.5 text-[9px] uppercase tracking-[0.18em] text-muted-foreground font-semibold leading-tight">
                      Years In Recruitment<br />& Hiring Decisions
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Identity card */}
            <div className="rounded-2xl glass-strong p-6 text-center">
              <div className="font-display text-xl font-semibold tracking-tight">
                Deepa Rajan
              </div>
              <div className="mt-1 text-xs text-electric font-medium uppercase tracking-[0.2em]">
                Corporate Recruiter Insider
              </div>
              <div className="my-4 h-px w-full bg-gradient-to-r from-transparent via-white/15 to-transparent" />
              <p className="font-display italic text-sm text-muted-foreground leading-relaxed">
                “I don't teach careers. I decode how decisions are actually made.”
              </p>
            </div>
          </motion.div>

          {/* RIGHT — Story + pillars + stats */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.1 }}
          >
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight leading-[1.1]">
              I've Walked This Journey <span className="gradient-text italic">Myself.</span>
            </h2>

            <div className="mt-7 space-y-5 text-[15px] text-muted-foreground leading-relaxed max-w-2xl">
              <p>
                With over <span className="text-foreground font-semibold">20+ years of corporate experience</span>, I understand the
                challenges senior professionals face firsthand. I've navigated career
                transitions, faced visibility struggles, and rebuilt my professional
                identity in an ever-shifting market.
              </p>
              <p>
                Now I help professionals build careers that amplify their{" "}
                <span className="text-electric font-semibold">Influence</span>, multiply
                their <span className="text-electric font-semibold">Impact</span>, and
                grow their <span className="text-electric font-semibold">Income</span>.
                My system is practical, not motivational — I don't sell dreams, I build
                positioning.
              </p>
              <p>
                I deeply understand working professionals' fears because I've lived them.
                My approach combines{" "}
                <span className="text-foreground font-semibold">
                  AI + personal branding + recruiter strategy
                </span>{" "}
                to create long-term career assets, not just short-term job wins.
              </p>
              <p>
                Based in Bangalore, Deepa coaches professionals across India — Mumbai,
                Delhi, Hyderabad, Pune, Chennai — and internationally.
              </p>
            </div>

            {/* Influence / Impact / Income */}
            <div className="mt-9 grid grid-cols-3 gap-3 sm:gap-4">
              {pillars.map((p, i) => (
                <motion.div
                  key={p.title}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: 0.15 + i * 0.08 }}
                  className="group relative rounded-2xl glass p-5 text-center hover:bg-white/[0.06] transition border-glow"
                >
                  <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-electric/10 ring-1 ring-electric/30">
                    <p.icon className="h-5 w-5 text-electric" />
                  </div>
                  <div className="mt-3 font-display font-semibold text-sm md:text-base">
                    {p.title}
                  </div>
                  <div className="mt-1 hidden sm:block text-[11px] text-muted-foreground leading-snug">
                    {p.desc}
                  </div>
                </motion.div>
              ))}
            </div>


            {/* Pull quote + CTA */}
            <div className="mt-8 relative rounded-2xl glass-strong p-6 border-glow">
              <Quote className="absolute -top-3 -left-3 h-7 w-7 rotate-180 text-electric opacity-80" />
              <p className="font-display text-lg md:text-xl leading-snug">
                “The market doesn't reward the most qualified. It rewards the most{" "}
                <span className="gradient-text">strategically visible.</span> I'll show
                you how to become both — live.”
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <RegistrationButton

                  className="group inline-flex items-center gap-2 rounded-xl gradient-electric px-5 py-3 text-sm font-semibold text-primary-foreground glow-electric-sm transition hover:scale-[1.02]"
                >
                  <Mic2 className="h-4 w-4" />
                  Learn Live From Deepa — Free Masterclass
                </RegistrationButton>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
