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
    <section className="relative py-28 overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-50" />
      <div className="container relative mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-3xl text-center"
        >
          <p className="text-xs uppercase tracking-[0.2em] text-electric font-semibold">
            Why BlueChip
          </p>
          <h2 className="mt-3 text-4xl md:text-5xl font-bold tracking-tight">
            Most platforms help you apply faster.{" "}
            <span className="gradient-text">We help you become irreplaceable.</span>
          </h2>
        </motion.div>

        <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((it, i) => (
            <motion.div
              key={it.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.05 }}
              className="group relative rounded-2xl glass p-6 transition hover:-translate-y-1 hover:bg-white/[0.06]"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/[0.05] text-electric transition group-hover:gradient-electric group-hover:text-primary-foreground">
                <it.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-5 font-display text-base font-semibold">{it.title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{it.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
