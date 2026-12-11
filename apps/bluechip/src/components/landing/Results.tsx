import { m as motion } from "framer-motion";
import { FlankedEyebrow } from "@/components/brand/BrandPrimitives";

const stats = [
  { value: "312%", label: "More recruiter visibility" },
  { value: "4x", label: "Faster interview calls" },
  { value: "43%", label: "Higher salary offers" },
  { value: "12k+", label: "LinkedIn followers gained" },
  { value: "78%", label: "Land leadership roles" },
  { value: "6 wks", label: "Avg. career acceleration" },
];

export function Results() {
  return (
    <section id="results" className="relative py-24 sm:py-28">
      <div className="container mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-3xl text-center"
        >
          <FlankedEyebrow>The Outcome</FlankedEyebrow>
          <h2 className="mt-4 font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-ivory">
            Numbers that{" "}
            <span className="gradient-gold-text italic font-semibold">compound careers.</span>
          </h2>
        </motion.div>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: i * 0.06 }}
              className="relative overflow-hidden rounded-2xl emerald-card-elevated p-8"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-12 -right-12 h-32 w-32 rounded-full bg-gold/15 blur-3xl"
              />
              <p className="relative font-slab text-5xl md:text-6xl font-extrabold tracking-tight gradient-gold-text">
                {s.value}
              </p>
              <p className="relative mt-3 text-sm font-medium text-soft">{s.label}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
