import { m as motion } from "framer-motion";
import { XCircle, CheckCircle2 } from "lucide-react";

const old = [
  "Endless applications, no replies",
  "Low response rates from recruiters",
  "Generic, ATS-rejected resumes",
  "Zero recruiter visibility",
  "Weak, inactive LinkedIn profile",
  "Salary underestimated by 30–50%",
];

const newWay = [
  "Recruiter positioning that pulls inbound offers",
  "Authority that signals senior-level value",
  "AI-powered career operating systems",
  "Executive personal branding",
  "Strategic networking, not cold spraying",
  "Premium, hidden-market opportunities",
];

export function Problem() {
  return (
    <section className="relative py-28">
      <div className="container mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-3xl text-center"
        >
          <p className="text-xs uppercase tracking-[0.2em] text-electric font-semibold">The Shift</p>
          <h2 className="mt-3 text-4xl md:text-5xl font-bold tracking-tight">
            The old playbook is{" "}
            <span className="text-[color:var(--danger)]">broken</span>. We rebuilt it.
          </h2>
        </motion.div>

        <div className="mt-16 grid gap-6 lg:grid-cols-2">
          {/* Old */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="rounded-2xl border border-[oklch(0.4_0.18_25_/_30%)] bg-[oklch(0.2_0.08_25_/_15%)] p-8"
          >
            <h3 className="font-display text-2xl font-bold text-[color:var(--danger)]">
              Traditional Job Search
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">Slow, generic, invisible.</p>
            <div className="mt-6 space-y-3">
              {old.map((t, i) => (
                <motion.div
                  key={t}
                  initial={{ opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05 }}
                  className="flex items-start gap-3 rounded-xl bg-[oklch(0.18_0.04_25_/_40%)] p-4 transition hover:bg-[oklch(0.22_0.06_25_/_50%)]"
                >
                  <XCircle className="h-5 w-5 shrink-0 text-[color:var(--danger)]" />
                  <p className="text-sm">{t}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* New */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative rounded-2xl glass-strong p-8 glow-electric-sm border-glow"
          >
            <h3 className="font-display text-2xl font-bold gradient-text">
              BlueChip Career OS™
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">Strategic, magnetic, premium.</p>
            <div className="mt-6 space-y-3">
              {newWay.map((t, i) => (
                <motion.div
                  key={t}
                  initial={{ opacity: 0, x: 10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05 }}
                  className="group flex items-start gap-3 rounded-xl bg-white/[0.03] p-4 transition hover:bg-white/[0.08]"
                >
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-electric" />
                  <p className="text-sm">{t}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
