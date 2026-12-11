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
import { FlankedEyebrow } from "@/components/brand/BrandPrimitives";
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
    <div className="flex flex-col items-center rounded-xl border border-ivory/15 bg-emerald-deep/80 px-3 py-2.5 min-w-[3.4rem]">
      <div className="font-slab text-2xl md:text-3xl font-bold tabular-nums text-gold text-center">
        {String(value).padStart(2, "0")}
      </div>
      <div className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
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
    <section id="masterclass" className="relative py-24 sm:py-28">
      <div className="container mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-3xl text-center"
        >
          <FlankedEyebrow>Live · Free · Limited Seats</FlankedEyebrow>
          <h2 className="mt-4 font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-ivory">
            The 90-Minute Masterclass That{" "}
            <span className="gradient-gold-text italic font-semibold">
              Rewires Your Career.
            </span>
          </h2>
          <p className="mt-4 text-base text-muted-foreground">
            Join Deepa live and walk away with the exact system used by professionals landing
            ₹50L+ roles — without applying to a single job board.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.65 }}
          className="relative mt-14 overflow-hidden rounded-3xl emerald-card-elevated"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-32 -left-20 h-80 w-80 rounded-full opacity-30 blur-3xl"
            style={{
              background: "radial-gradient(circle, oklch(0.76 0.125 68), transparent 70%)",
            }}
          />

          <div className="relative grid lg:grid-cols-[1.18fr_0.82fr]">
            {/* Left — invitation details */}
            <div className="border-b border-ivory/12 p-7 sm:p-10 md:p-12 lg:border-b-0 lg:border-r">
              <div className="flex flex-wrap items-center gap-3">
                <span className="amber-tile inline-flex items-center gap-1.5 rounded-md px-3 py-1 font-slab text-[11px] font-bold uppercase tracking-wider">
                  <Zap className="h-3 w-3" aria-hidden="true" /> Cohort #14
                </span>
                <span className="text-xs font-medium text-muted-foreground">
                  Hosted by Deepa Rajan
                </span>
              </div>

              <h3 className="mt-5 font-display text-2xl md:text-3xl font-bold leading-tight text-ivory">
                Become the Candidate Recruiters Chase — Live in 90 Minutes
              </h3>

              <div className="mt-6 grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
                <div className="rounded-xl border border-ivory/12 bg-emerald-deep/75 p-3.5">
                  <CalendarDays className="h-4 w-4 text-gold" aria-hidden="true" />
                  <div className="mt-2 font-semibold text-ivory">{weekdayLong || "Monday"}</div>
                  <div className="text-xs text-muted-foreground">
                    {dateLabel || "Next session"}
                  </div>
                </div>
                <div className="rounded-xl border border-ivory/12 bg-emerald-deep/75 p-3.5">
                  <Clock className="h-4 w-4 text-gold" aria-hidden="true" />
                  <div className="mt-2 font-semibold text-ivory">{time || "7:30 PM IST"}</div>
                  <div className="text-xs text-muted-foreground">90 minutes</div>
                </div>
                <div className="col-span-2 rounded-xl border border-ivory/12 bg-emerald-deep/75 p-3.5 sm:col-span-1">
                  <Video className="h-4 w-4 text-gold" aria-hidden="true" />
                  <div className="mt-2 font-semibold text-ivory">Live on Zoom</div>
                  <div className="text-xs text-muted-foreground">Replay included</div>
                </div>
              </div>

              <div className="mt-7">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
                  What you&apos;ll walk away with
                </p>
                <ul className="mt-3 space-y-2.5">
                  {outcomes.map((o) => (
                    <li key={o} className="flex items-start gap-3 text-sm text-ivory/90">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-gold"
                        aria-hidden="true"
                      />
                      <span>{o}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-7 rounded-2xl border border-gold/25 bg-emerald-deep/75 p-4">
                <div className="flex items-center gap-2 text-xs">
                  <Gift className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                  <span className="font-semibold uppercase tracking-[0.2em] text-gold">
                    Bonus stack · Worth ₹12,000
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {bonuses.map((b) => (
                    <span
                      key={b}
                      className="rounded-full border border-ivory/15 bg-background/60 px-3 py-1 text-[11px] font-medium text-soft"
                    >
                      {b}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right — countdown + registration stub */}
            <div className="flex flex-col justify-between bg-emerald-deep/55 p-7 sm:p-10 md:p-12">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
                  Doors close in
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  <TimeUnit value={days} label="Days" />
                  <span aria-hidden="true" className="font-slab text-xl text-gold/55">
                    :
                  </span>
                  <TimeUnit value={hours} label="Hrs" />
                  <span aria-hidden="true" className="font-slab text-xl text-gold/55">
                    :
                  </span>
                  <TimeUnit value={minutes} label="Min" />
                  <span aria-hidden="true" className="font-slab text-xl text-gold/55">
                    :
                  </span>
                  <TimeUnit value={seconds} label="Sec" />
                </div>

                <div className="mt-8">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 text-muted-foreground">
                      <Users className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                      {seatsTaken.toLocaleString()} / {seatsTotal.toLocaleString()} seats reserved
                    </span>
                    <span className="font-semibold text-gold">
                      {seatsTotal - seatsTaken} left
                    </span>
                  </div>
                  <div
                    role="progressbar"
                    aria-valuenow={seatsTaken}
                    aria-valuemin={0}
                    aria-valuemax={seatsTotal}
                    aria-label="Masterclass seats reserved"
                    className="mt-2 h-2 w-full overflow-hidden rounded-full bg-ivory/10"
                  >
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${pct}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 1, ease: "easeOut" }}
                      className="h-full gradient-gold"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-10">
                <div className="flex items-baseline gap-3">
                  <span className="font-slab text-4xl font-extrabold text-ivory">₹0</span>
                  <span className="text-sm text-muted-foreground line-through">₹4,999</span>
                  <span className="text-xs font-semibold uppercase tracking-wider text-gold">
                    Free this cohort
                  </span>
                </div>

                <RegistrationButton className="group mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full pill-ivory px-6 py-4 text-sm font-bold transition-transform hover:scale-[1.01]">
                  <span>Reserve My Free Seat</span>
                  <ArrowRight
                    className="h-4 w-4 text-gold-deep transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </RegistrationButton>

                <p className="mt-4 text-center text-[11px] text-muted-foreground">
                  Last cohort:{" "}
                  <span className="font-semibold text-ivory">2,847 attendees</span> · Rated{" "}
                  <span className="font-semibold text-gold">4.9★</span> · No spam, ever
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
