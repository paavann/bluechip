import { m as motion } from "framer-motion";
import { ArrowRight, Calendar } from "lucide-react";
import { RegistrationButton } from "@/components/RegistrationButton";

export function FinalCta() {

  return (
    <section id="cta" className="relative py-28">
      <div className="container mx-auto max-w-6xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="relative overflow-hidden rounded-3xl glass-strong p-12 md:p-20 text-center border-glow"
        >
          {/* Glow orbs */}
          <div className="absolute -top-20 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full opacity-40 blur-3xl animate-pulse-glow"
            style={{ background: "radial-gradient(circle, oklch(0.65 0.25 245), transparent 70%)" }}
          />
          <div className="absolute -bottom-32 right-1/4 h-80 w-80 rounded-full opacity-25 blur-3xl"
            style={{ background: "radial-gradient(circle, oklch(0.75 0.2 220), transparent 70%)" }}
          />

          <div className="relative">
            <p className="text-xs uppercase tracking-[0.25em] text-electric font-semibold">
              Final Step
            </p>
            <h2 className="mt-4 text-4xl md:text-6xl font-bold tracking-tight">
              Your career should not <span className="gradient-text">depend on luck.</span>
            </h2>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
              The market rewards professionals who know how to position themselves. Step inside the
              system designed for the next decade of your career.
            </p>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <RegistrationButton
                className="group inline-flex items-center gap-2 rounded-xl gradient-electric px-7 py-4 text-sm font-semibold text-primary-foreground glow-electric transition hover:scale-[1.03]"
              >
                Enter BlueChip Career OS™
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </RegistrationButton>
              <RegistrationButton
                className="inline-flex items-center gap-2 rounded-xl glass px-7 py-4 text-sm font-semibold text-foreground transition hover:bg-white/10"
              >

                <Calendar className="h-4 w-4" />
                Book Your Free Career Strategy Session
              </RegistrationButton>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
