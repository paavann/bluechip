import { motion } from "framer-motion";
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
    <section id="features" className="relative py-28">
      <div className="container mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-3xl text-center"
        >
          <p className="text-xs uppercase tracking-[0.2em] text-electric font-semibold">
            The Platform
          </p>
          <h2 className="mt-3 text-4xl md:text-5xl font-bold tracking-tight">
            Every tool to{" "}
            <span className="gradient-text">engineer your next chapter.</span>
          </h2>
        </motion.div>

        <div className="mt-16 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.05 }}
              className="group relative overflow-hidden rounded-2xl glass p-6 transition hover:-translate-y-1"
            >
              <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full opacity-0 blur-2xl transition group-hover:opacity-100"
                style={{ background: "var(--electric)" }}
              />
              <div className="relative">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl glass-strong text-electric">
                  <f.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 font-display text-base font-semibold">{f.title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{f.desc}</p>

                {/* Mini bar viz */}
                <div className="mt-5 flex h-1 gap-1 overflow-hidden rounded-full bg-white/[0.05]">
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: `${60 + (i * 7) % 35}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.2, delay: 0.3 }}
                    className="h-full rounded-full gradient-electric"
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
