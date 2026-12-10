import { m as motion } from "framer-motion";
import { TrendingUp, Eye, MessageSquare, Award, Briefcase } from "lucide-react";

export function HeroDashboard() {
  return (
    <div className="relative">
      {/* Glow */}
      <div className="absolute -inset-10 rounded-full opacity-60 blur-3xl"
        style={{ background: "radial-gradient(circle, oklch(0.5 0.25 240 / 50%), transparent 70%)" }}
      />

      {/* Main dashboard card */}
      <motion.div
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        className="relative glass-strong rounded-2xl p-6 border-glow"
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-foreground">Career Authority Score</p>
            <p className="mt-1 text-3xl font-bold gradient-text font-display">94.2</p>
          </div>
          <div className="rounded-lg gradient-electric px-2 py-1 text-xs font-semibold text-primary-foreground">
            +28%
          </div>
        </div>

        {/* Chart */}
        <div className="mt-6 flex h-32 items-end gap-1.5">
          {[40, 55, 45, 68, 60, 78, 72, 85, 80, 92, 88, 96].map((h, i) => (
            <motion.div
              key={i}
              initial={false}
              animate={{ height: `${h}%` }}
              transition={{ duration: 1, delay: 0.5 + i * 0.05, ease: "easeOut" }}
              className="flex-1 rounded-t-md"
              style={{
                background: `linear-gradient(to top, oklch(0.5 0.2 245 / 80%), oklch(0.75 0.2 235))`,
              }}
            />
          ))}
        </div>

        <div className="mt-5 grid grid-cols-3 gap-3 text-xs">
          {[
            { icon: Eye, label: "Profile Views", val: "12.4k" },
            { icon: MessageSquare, label: "Recruiter DMs", val: "238" },
            { icon: Briefcase, label: "Offers", val: "7" },
          ].map((s) => (
            <div key={s.label} className="rounded-lg bg-white/[0.03] p-3">
              <s.icon className="h-3.5 w-3.5 text-electric" />
              <p className="mt-1.5 text-base font-semibold text-foreground">{s.val}</p>
              <p className="text-[10px] text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Floating recruiter notification */}
      <motion.div
        initial={false}
        animate={{ opacity: 1, x: 0, y: [0, -10, 0] }}
        transition={{ opacity: { delay: 1, duration: 0.6 }, y: { duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 } }}
        className="absolute -left-6 top-20 hidden md:block"
      >
        <div className="glass-strong rounded-xl p-3.5 pr-5 shadow-2xl max-w-[230px]">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-full gradient-electric flex items-center justify-center text-xs font-bold text-primary-foreground">
              SR
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold truncate">Senior Recruiter, Stripe</p>
              <p className="text-[10px] text-muted-foreground">Let's chat about a role…</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Floating LinkedIn authority card */}
      <motion.div
        initial={false}
        animate={{ opacity: 1, x: 0, y: [0, 8, 0] }}
        transition={{ opacity: { delay: 1.2, duration: 0.6 }, y: { duration: 7, repeat: Infinity, ease: "easeInOut" } }}
        className="absolute -right-4 -bottom-6 hidden md:block"
      >
        <div className="glass-strong rounded-xl p-4 shadow-2xl">
          <div className="flex items-center gap-2 text-xs">
            <Award className="h-4 w-4 text-electric" />
            <span className="font-semibold">LinkedIn Authority</span>
          </div>
          <div className="mt-2 flex items-center gap-2">
            <TrendingUp className="h-3.5 w-3.5" style={{ color: "var(--electric-glow)" }} />
            <span className="text-lg font-bold gradient-text font-display">+412%</span>
            <span className="text-[10px] text-muted-foreground">reach</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
