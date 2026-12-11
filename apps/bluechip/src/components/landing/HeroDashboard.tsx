import { m as motion } from "framer-motion";
import { TrendingUp, Eye, MessageSquare, Award, Briefcase } from "lucide-react";
import { FlankedEyebrow, LetterTile } from "@/components/brand/BrandPrimitives";

const barHeights = [40, 55, 45, 68, 60, 78, 72, 85, 80, 92, 88, 96];

export function HeroDashboard() {
  return (
    <div className="relative">
      {/* Subtle warm radial spotlight behind the executive dossier */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-8 rounded-full opacity-45 blur-3xl"
        style={{
          background: "radial-gradient(circle, oklch(0.76 0.125 68 / 22%), transparent 70%)",
        }}
      />

      {/* Main Executive Career Scorecard */}
      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        className="relative emerald-card-elevated rounded-3xl p-6 sm:p-7"
      >
        {/* Top signature B.L.U.E. C.H.I.P. mini-tile header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ivory/12 pb-5">
          <FlankedEyebrow className="text-[10px] tracking-[0.22em]">
            BlueChip Dossier
          </FlankedEyebrow>
          <div className="flex items-center gap-1.5" aria-hidden="true">
            {["C", "H", "I", "P"].map((letter) => (
              <LetterTile key={letter} letter={letter} size="sm" className="h-8 w-8 rounded-lg text-base" />
            ))}
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
              Career Authority Score
            </p>
            <p className="mt-1 font-display text-4xl font-bold text-ivory">94.2</p>
          </div>
          <div className="rounded-full pill-ivory px-3.5 py-1.5 font-slab text-xs font-bold">
            +28% YoY
          </div>
        </div>

        {/* Trajectory Bar Chart in warm amber-gold */}
        <div className="mt-6 flex h-32 items-end gap-1.5" aria-hidden="true">
          {barHeights.map((h, i) => (
            <motion.div
              key={i}
              initial={false}
              animate={{ height: `${h}%` }}
              transition={{ duration: 0.9, delay: 0.35 + i * 0.04, ease: "easeOut" }}
              className="flex-1 rounded-t-md"
              style={{
                background:
                  i >= barHeights.length - 3
                    ? "linear-gradient(to top, oklch(0.68 0.13 62), oklch(0.84 0.115 74))"
                    : "linear-gradient(to top, oklch(0.38 0.08 167), oklch(0.76 0.125 68 / 75%))",
              }}
            />
          ))}
        </div>
        <p className="sr-only">
          Career Authority Score trajectory trending upward from 40% to 96% across 12 checkpoints.
        </p>

        <div className="mt-5 grid grid-cols-3 gap-3 text-xs">
          {[
            { icon: Eye, label: "Profile Views", val: "12.4k" },
            { icon: MessageSquare, label: "Recruiter DMs", val: "238" },
            { icon: Briefcase, label: "Offers", val: "7" },
          ].map((s) => (
            <div
              key={s.label}
              className="rounded-xl border border-ivory/12 bg-emerald-deep/70 p-3"
            >
              <s.icon className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
              <p className="mt-1.5 font-slab text-base font-bold text-ivory">{s.val}</p>
              <p className="text-[11px] text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Floating recruiter notification */}
      <motion.div
        initial={false}
        animate={{ opacity: 1, x: 0, y: [0, -8, 0] }}
        transition={{
          opacity: { delay: 0.8, duration: 0.5 },
          y: { duration: 6, repeat: Infinity, ease: "easeInOut", delay: 0.8 },
        }}
        className="absolute -left-5 top-24 hidden md:block"
      >
        <div className="emerald-card-elevated rounded-2xl p-3.5 pr-5 shadow-2xl max-w-[235px]">
          <div className="flex items-center gap-2.5">
            <div className="amber-tile flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-slab text-xs font-extrabold">
              SR
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-ivory">Senior Recruiter, Stripe</p>
              <p className="text-[11px] text-muted-foreground">Let&apos;s chat about a role…</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Floating LinkedIn authority card — warm ivory pill aesthetic */}
      <motion.div
        initial={false}
        animate={{ opacity: 1, x: 0, y: [0, 6, 0] }}
        transition={{
          opacity: { delay: 1, duration: 0.5 },
          y: { duration: 7, repeat: Infinity, ease: "easeInOut" },
        }}
        className="absolute -right-4 -bottom-5 hidden md:block"
      >
        <div className="ivory-card rounded-2xl p-4 shadow-2xl">
          <div className="flex items-center gap-2 text-xs">
            <Award className="h-4 w-4 text-gold-deep" aria-hidden="true" />
            <span className="font-semibold text-ivory-foreground">LinkedIn Authority</span>
          </div>
          <div className="mt-1.5 flex items-center gap-2">
            <TrendingUp className="h-3.5 w-3.5 text-gold-deep" aria-hidden="true" />
            <span className="font-slab text-lg font-extrabold text-ivory-foreground">+412%</span>
            <span className="text-[11px] font-medium text-ivory-foreground/75">reach</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
