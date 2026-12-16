import { m as motion } from "framer-motion";
import { ArrowRight, Calendar } from "lucide-react";
import { RegistrationButton } from "@/components/RegistrationButton";
import { FlankedEyebrow, LetterTile } from "@/components/brand/BrandPrimitives";

export function FinalCta() {
  return (
    <section id="cta" className="relative py-24 sm:py-28">
      <div className="container mx-auto max-w-6xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.65 }}
          className="relative overflow-hidden rounded-3xl emerald-card-elevated p-10 sm:p-14 md:p-20 text-center"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full opacity-35 blur-3xl"
            style={{
              background: "radial-gradient(circle, oklch(0.76 0.125 68 / 35%), transparent 70%)",
            }}
          />

          <div className="relative">
            <FlankedEyebrow>Final Step</FlankedEyebrow>

            <div
              className="mt-6 flex flex-wrap items-center justify-center gap-4 sm:gap-5"
              aria-hidden="true"
            >
              <div className="flex items-center gap-2 sm:gap-2.5">
                {["B", "L", "U", "E"].map((l) => (
                  <LetterTile
                    key={l}
                    letter={l}
                    size="sm"
                    className="h-9 w-9 text-lg sm:h-10 sm:w-10 sm:text-xl"
                  />
                ))}
              </div>
              <div className="flex items-center gap-2 sm:gap-2.5">
                {["C", "H", "I", "P"].map((l) => (
                  <LetterTile
                    key={l}
                    letter={l}
                    size="sm"
                    className="h-9 w-9 text-lg sm:h-10 sm:w-10 sm:text-xl"
                  />
                ))}
              </div>
            </div>

            <h2 className="mt-6 font-display text-3xl sm:text-4xl md:text-6xl font-bold tracking-tight text-ivory">
              Your career should not{" "}
              <span className="gradient-gold-text italic font-semibold">depend on luck.</span>
            </h2>
            <p className="mx-auto mt-6 max-w-2xl text-base sm:text-lg leading-relaxed text-muted-foreground">
              The market rewards professionals who know how to position themselves. Step inside the
              system designed for the next decade of your career.
            </p>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <RegistrationButton className="group inline-flex min-h-12 items-center gap-2 rounded-full pill-ivory px-7 py-4 text-sm font-bold transition-transform hover:scale-[1.02]">
                <span>Enter BlueChip Career OS™</span>
                <ArrowRight
                  className="h-4 w-4 text-gold-deep transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </RegistrationButton>
              <RegistrationButton className="inline-flex min-h-12 items-center gap-2 rounded-full pill-emerald-outline px-7 py-4 text-sm font-semibold transition-colors hover:bg-white/10">
                <Calendar className="h-4 w-4 text-gold" aria-hidden="true" />
                <span>Book Your Free Career Strategy Session</span>
              </RegistrationButton>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
