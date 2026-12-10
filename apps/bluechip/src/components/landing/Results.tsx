import { m as motion } from "framer-motion";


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
    <section id="results" className="relative py-28">
      <div className="container mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-3xl text-center"
        >
          <p className="text-xs uppercase tracking-[0.2em] text-electric font-semibold">
            The Outcome
          </p>
          <h2 className="mt-3 text-4xl md:text-5xl font-bold tracking-tight">
            Numbers that <span className="gradient-text">compound careers.</span>
          </h2>
        </motion.div>

        <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.07 }}
              className="relative overflow-hidden rounded-2xl glass-strong p-8 border-glow"
            >
              <div className="absolute -top-12 -right-12 h-32 w-32 rounded-full opacity-30 blur-3xl"
                style={{ background: "var(--electric)" }}
              />
              <p className="relative text-5xl md:text-6xl font-bold tracking-tight">
                <span className="font-display gradient-text">{s.value}</span>
              </p>
              <p className="relative mt-3 text-sm text-muted-foreground">{s.label}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
