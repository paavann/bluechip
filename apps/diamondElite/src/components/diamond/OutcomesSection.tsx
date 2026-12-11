import { FlankedEyebrow } from "@bluechip/ui";
import { m as motion } from "framer-motion";
import { outcomes } from "@/content";

export function OutcomesSection() {
  return (
    <section id="outcomes" className="relative py-20 sm:py-24">
      <div className="container mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.55 }}
          className="mx-auto max-w-3xl text-center"
        >
          <FlankedEyebrow>The Environment</FlankedEyebrow>
          <h2 className="mt-4 font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-ivory">
            One connected environment.{" "}
            <span className="gradient-gold-text italic font-semibold">Six outcomes.</span>
          </h2>
        </motion.div>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {outcomes.map(([name, text], idx) => (
            <motion.article
              key={name}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.45, delay: idx * 0.05 }}
              className="group emerald-card-elevated flex flex-col rounded-3xl p-7 transition-transform hover:-translate-y-0.5"
            >
              <span className="font-slab text-sm font-extrabold tracking-widest text-gold">
                0{idx + 1}
              </span>
              <h3 className="mt-4 font-display text-xl sm:text-2xl font-bold leading-snug text-ivory">
                {name}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{text}</p>
              <div className="mt-auto pt-6">
                <span
                  aria-hidden="true"
                  className="block h-0.5 w-8 bg-gold/65 transition-all duration-300 group-hover:w-16"
                />
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
