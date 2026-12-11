import { m as motion } from "framer-motion";
import {
  Brain,
  Crown,
  Award,
  Cpu,
  Linkedin,
  Network,
  Sparkles,
  Search,
} from "lucide-react";
import { FlankedEyebrow } from "@/components/brand/BrandPrimitives";

const items = [
  { icon: Brain, title: "Recruiter Psychology", desc: "Understand exactly what hiring leaders scan for in 7 seconds." },
  { icon: Crown, title: "Executive Positioning", desc: "Communicate seniority before you even apply." },
  { icon: Award, title: "Authority Building", desc: "Compound credibility so opportunities come to you." },
  { icon: Cpu, title: "AI Leverage", desc: "Use AI as a co-pilot for research, writing, and outreach." },
  { icon: Linkedin, title: "LinkedIn Growth", desc: "Engineered reach and inbound DMs from decision-makers." },
  { icon: Network, title: "Smart Networking", desc: "Warm intros, not cold spray — the way real careers move." },
  { icon: Sparkles, title: "Personal Branding", desc: "A signature narrative that recruiters remember." },
  { icon: Search, title: "Hidden Opportunities", desc: "Tap the 70% of roles never posted publicly." },
];

export function WhyDifferent() {
  return (
    <section className="relative overflow-hidden py-24 sm:py-28">
      <div className="container relative mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-3xl text-center"
        >
          <FlankedEyebrow>Why BlueChip</FlankedEyebrow>
          <h2 className="mt-4 font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-ivory">
            Most platforms help you apply faster.{" "}
            <span className="gradient-gold-text italic font-semibold">
              We help you become irreplaceable.
            </span>
          </h2>
        </motion.div>

        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((it, i) => (
            <motion.div
              key={it.title}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: i * 0.04 }}
              className="group relative rounded-2xl emerald-card p-6 transition-transform hover:-translate-y-1 hover:border-gold/35"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-gold/25 bg-emerald-deep text-gold transition-colors group-hover:bg-gold group-hover:text-primary-foreground">
                <it.icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-5 font-display text-lg font-semibold text-ivory">{it.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{it.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
