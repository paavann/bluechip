import { m as motion } from "framer-motion";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  Clock,
  Gift,
  Users,
  Video,
  CheckCircle2,
  Zap,
} from "lucide-react";
import { RegistrationButton } from "@/components/RegistrationButton";
import { getNextMasterclass, type MasterclassInfo } from "@/lib/masterclass-schedule";

const outcomes = [
  "The exact positioning shift that makes recruiters reach out to YOU",
  "A LinkedIn profile teardown framework used by 12,000+ professionals",
  "How to add ₹15–50L to your next offer (live negotiation script)",
  "The 7-day plan to unlock the hidden 70% job market",
];

const bonuses = [
  "Resume Power-Audit Checklist (PDF)",
  "LinkedIn Authority Template Pack",
  "Recruiter Outreach Script Library",
];

function useCountdown() {
  const [mounted, setMounted] = useState(false);
  const [session, setSession] = useState<MasterclassInfo | null>(null);
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setSession(getNextMasterclass());
    setNow(Date.now());
    setMounted(true);
    const id = setInterval(() => {
      const n = Date.now();
      setNow(n);
      const next = getNextMasterclass(n);
      setSession((s) => (s?.utcMs === next.utcMs ? s : next));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  if (!mounted || !session || now === null) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      weekdayLong: "Monday",
      time: "7:30 PM IST",
      dateLabel: "",
      ready: false,
    };
  }
  const diff = Math.max(0, session.utcMs - now);
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    weekdayLong: session.weekdayLong,
    time: session.timeLabel,
    dateLabel: session.shortDateLabel,
    ready: true,
  };
}

function TimeUnit({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <div className="font-display text-2xl md:text-3xl font-bold tabular-nums gradient-text min-w-[2.5ch] text-center">
        {String(value).padStart(2, "0")}
      </div>
      <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground mt-1">
        {label}
      </div>
    </div>
  );
}

export function Masterclass() {
  const { days, hours, minutes, seconds, weekdayLong, time, dateLabel } = useCountdown();

  const seatsTaken = 2847;
  const seatsTotal = 3500;
  const pct = Math.min(100, (seatsTaken / seatsTotal) * 100);

  return (
    <section id="masterclass" className="relative py-28">
      <div className="container mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-3xl text-center"
        >
          <div className="inline-flex items-center gap-2 rounded-full glass px-3.5 py-1.5 text-[11px] font-medium">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-electric opacity-75" style={{ backgroundColor: "var(--electric)" }} />
              <span className="relative inline-flex h-2 w-2 rounded-full" style={{ backgroundColor: "var(--electric)" }} />
            </span>
            Live · Free · Limited Seats
          </div>
          <h2 className="mt-4 text-4xl md:text-5xl font-bold tracking-tight">
            The 90-Minute Masterclass That <span className="gradient-text">Rewires Your Career.</span>
          </h2>
          <p className="mt-4 text-muted-foreground">
            Join Deepa live and walk away with the exact system used by professionals
            landing ₹50L+ roles — without applying to a single job board.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="relative mt-14 overflow-hidden rounded-3xl glass-strong border-glow"
        >
          {/* Glow accents */}
          <div className="absolute -top-32 -left-20 h-80 w-80 rounded-full opacity-40 blur-3xl animate-pulse-glow"
            style={{ background: "radial-gradient(circle, oklch(0.7 0.22 245), transparent 70%)" }}
          />
          <div className="absolute -bottom-32 -right-20 h-80 w-80 rounded-full opacity-30 blur-3xl"
            style={{ background: "radial-gradient(circle, oklch(0.82 0.18 215), transparent 70%)" }}
          />

          {/* Perforated ticket divider */}
          <div className="absolute top-1/2 left-0 right-0 hidden lg:block">
            <div className="border-t border-dashed border-white/10" />
          </div>

          <div className="relative grid lg:grid-cols-[1.15fr_0.85fr]">
            {/* Left — ticket main */}
            <div className="p-8 md:p-12 border-b lg:border-b-0 lg:border-r border-white/10">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-md gradient-electric px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-primary-foreground">
                  <Zap className="h-3 w-3" /> Cohort #14
                </span>
                <span className="text-xs text-muted-foreground">Hosted by Deepa Rajan</span>
              </div>

              <h3 className="mt-5 font-display text-2xl md:text-3xl font-semibold leading-tight">
                Become the Candidate Recruiters Chase — Live in 90 Minutes
              </h3>

              <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
                <div className="rounded-xl glass p-3">
                  <CalendarDays className="h-4 w-4 text-electric" />
                  <div className="mt-2 font-semibold text-foreground">{weekdayLong || "Monday"}</div>
                  <div className="text-xs text-muted-foreground">{dateLabel || "Next session"}</div>
                </div>
                <div className="rounded-xl glass p-3">
                  <Clock className="h-4 w-4 text-electric" />
                  <div className="mt-2 font-semibold text-foreground">{time || "7:30 PM IST"}</div>
                  <div className="text-xs text-muted-foreground">90 minutes</div>
                </div>

                <div className="rounded-xl glass p-3 col-span-2 sm:col-span-1">
                  <Video className="h-4 w-4 text-electric" />
                  <div className="mt-2 font-semibold text-foreground">Live on Zoom</div>
                  <div className="text-xs text-muted-foreground">Replay included</div>
                </div>
              </div>

              <div className="mt-7">
                <p className="text-xs uppercase tracking-[0.2em] text-electric font-semibold">
                  What you'll walk away with
                </p>
                <ul className="mt-3 space-y-2.5">
                  {outcomes.map((o) => (
                    <li key={o} className="flex items-start gap-3 text-sm text-foreground/85">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-electric" />
                      <span>{o}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-7 rounded-xl glass p-4">
                <div className="flex items-center gap-2 text-xs">
                  <Gift className="h-3.5 w-3.5 text-electric" />
                  <span className="uppercase tracking-[0.2em] text-electric font-semibold">
                    Bonus stack · Worth ₹12,000
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {bonuses.map((b) => (
                    <span
                      key={b}
                      className="rounded-full bg-white/[0.04] border border-white/10 px-3 py-1 text-[11px] text-muted-foreground"
                    >
                      {b}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right — ticket stub: countdown + CTA */}
            <div className="p-8 md:p-12 flex flex-col justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">
                  Doors close in
                </p>
                <div className="mt-4 flex items-end gap-4">
                  <TimeUnit value={days} label="Days" />
                  <span className="font-display text-2xl text-muted-foreground/40 pb-5">:</span>
                  <TimeUnit value={hours} label="Hrs" />
                  <span className="font-display text-2xl text-muted-foreground/40 pb-5">:</span>
                  <TimeUnit value={minutes} label="Min" />
                  <span className="font-display text-2xl text-muted-foreground/40 pb-5">:</span>
                  <TimeUnit value={seconds} label="Sec" />
                </div>

                <div className="mt-8">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 text-muted-foreground">
                      <Users className="h-3.5 w-3.5 text-electric" />
                      {seatsTaken.toLocaleString()} / {seatsTotal.toLocaleString()} seats reserved
                    </span>
                    <span className="text-electric font-semibold">
                      {seatsTotal - seatsTaken} left
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${pct}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 1.2, ease: "easeOut" }}
                      className="h-full gradient-electric glow-electric-sm"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-10">
                <div className="flex items-baseline gap-3">
                  <span className="font-display text-3xl font-bold gradient-text">
                    ₹0
                  </span>
                  <span className="text-sm text-muted-foreground line-through">
                    ₹4,999
                  </span>
                  <span className="text-xs text-electric font-semibold uppercase tracking-wider">
                    Free this cohort
                  </span>
                </div>

                <RegistrationButton
                  className="group mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl gradient-electric px-6 py-4 text-sm font-semibold text-primary-foreground glow-electric transition hover:scale-[1.01]"
                >
                  Reserve My Free Seat
                  <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                </RegistrationButton>

                <p className="mt-4 text-center text-[11px] text-muted-foreground">
                  Last cohort: <span className="text-foreground/80 font-semibold">2,847 attendees</span> ·
                  Rated <span className="text-foreground/80 font-semibold">4.9★</span> · No spam, ever
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
