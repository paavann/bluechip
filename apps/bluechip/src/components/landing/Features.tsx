import { m as motion } from "framer-motion";
import {
  FileCheck,
  Linkedin,
  Map,
  MessageCircle,
  DollarSign,
  Target,
  PenSquare,
  Users,
} from "lucide-react";
import { FlankedEyebrow } from "@/components/brand/BrandPrimitives";

const features = [
  { icon: FileCheck, title: "AI Resume Optimizer", desc: "ATS-perfect resumes engineered per role." },
  { icon: Linkedin, title: "LinkedIn Branding Engine", desc: "Profile, banner, headline & SEO — done right." },
  { icon: Map, title: "Career Roadmap Generator", desc: "Personalized 12-month executive playbook." },
  { icon: MessageCircle, title: "Interview Intelligence", desc: "Real recruiter questions decoded with AI." },
  { icon: DollarSign, title: "Salary Negotiation", desc: "Frameworks to add 30–50% to any offer." },
  { icon: Target, title: "Smart Job Match", desc: "AI-curated roles that match your trajectory." },
  { icon: PenSquare, title: "LinkedIn Content System", desc: "Posts that compound authority every week." },
  { icon: Users, title: "Networking Workflows", desc: "Warm intro scripts that actually get replies." },
];

export function Features() {
  return (
    <section id="features" className="relative py-24 sm:py-28">
      <div className="container mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-3xl text-center"
        >
          <FlankedEyebrow>The Platform</FlankedEyebrow>
          <h2 className="mt-4 font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-ivory">
            Every tool to{" "}
            <span className="gradient-gold-text italic font-semibold">
              engineer your next chapter.
            </span>
          </h2>
        </motion.div>

        <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.05 }}
              className="group relative overflow-hidden rounded-2xl emerald-card p-6 transition-transform hover:-translate-y-1 hover:border-gold/35"
            >
              <div className="relative">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-gold/25 bg-emerald-deep text-gold transition-colors group-hover:bg-gold group-hover:text-primary-foreground">
                  <f.icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-5 font-display text-base font-semibold text-ivory">{f.title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{f.desc}</p>

                {/* Mini bar viz */}
                <div className="mt-5 flex h-1 gap-1 overflow-hidden rounded-full bg-ivory/10">
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: `${60 + (i * 7) % 35}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.1, delay: 0.25 }}
                    className="h-full rounded-full gradient-gold"
                  />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
