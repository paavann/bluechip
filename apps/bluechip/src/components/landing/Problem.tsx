import { m as motion } from "framer-motion";
import { XCircle, CheckCircle2 } from "lucide-react";
import { FlankedEyebrow, PositioningBridge } from "@/components/brand/BrandPrimitives";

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
    <section className="relative py-24 sm:py-28">
      <div className="container mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-3xl text-center"
        >
          <FlankedEyebrow>The Shift</FlankedEyebrow>
          <h2 className="mt-4 font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-ivory">
            The old playbook is{" "}
            <span className="text-[color:var(--danger)] italic">broken</span>. We rebuilt it.
          </h2>
          <div className="mt-7">
            <PositioningBridge
              from="Cold Applications"
              toPrefix="Inbound"
              toEmphasis="AUTHORITY"
              compact
            />
          </div>
        </motion.div>

        <div className="mt-14 grid gap-6 lg:grid-cols-2">
          {/* Old */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="rounded-3xl border border-danger/30 bg-emerald-deep/85 p-7 sm:p-8"
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="font-display text-2xl font-bold text-[color:var(--danger)]">
                  Traditional Job Search
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">Slow, generic, invisible.</p>
              </div>
              <span className="rounded-full border border-danger/30 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[color:var(--danger)]">
                Old Way
              </span>
            </div>
            <div className="mt-6 space-y-3">
              {old.map((t, i) => (
                <motion.div
                  key={t}
                  initial={{ opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.04 }}
                  className="flex items-start gap-3 rounded-xl border border-ivory/8 bg-background/50 p-4 transition-colors hover:border-danger/35"
                >
                  <XCircle className="h-5 w-5 shrink-0 text-[color:var(--danger)]" aria-hidden="true" />
                  <p className="text-sm text-soft">{t}</p>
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
            className="relative rounded-3xl emerald-card-elevated p-7 sm:p-8"
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="font-display text-2xl font-bold gradient-gold-text">
                  BlueChip Career OS™
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">Strategic, magnetic, premium.</p>
              </div>
              <span className="rounded-full pill-ivory px-3 py-1 font-slab text-[11px] font-bold uppercase tracking-wider">
                BlueChip Way
              </span>
            </div>
            <div className="mt-6 space-y-3">
              {newWay.map((t, i) => (
                <motion.div
                  key={t}
                  initial={{ opacity: 0, x: 10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.04 }}
                  className="group flex items-start gap-3 rounded-xl border border-gold/20 bg-emerald-deep/65 p-4 transition-colors hover:border-gold/45"
                >
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
                  <p className="text-sm text-ivory">{t}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
