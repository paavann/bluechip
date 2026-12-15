import { LetterTile, PositioningBridge, SectionHeader } from "@bluechip/ui";
import { Link } from "@tanstack/react-router";
import { m as motion } from "framer-motion";
import { ArrowRight, CalendarDays, Check, Crown, TrendingUp } from "lucide-react";
import { EVENTS, LINKS, METHODOLOGY_STEPS, PROGRAMS, trackCTA } from "@/content";

export function ProgramShowcase() {
  return (
    <section className="relative py-20 sm:py-24">
      <div className="container mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.55 }}
        >
          <SectionHeader
            eyebrow="Choose Your Path"
            title="Program"
            emphasis="Tiers"
            subtitle="Two tiers, one journey — start with the community, then accelerate inside the inner circle."
          />
        </motion.div>

        <div className="mt-14 grid gap-7 md:grid-cols-2">
          {PROGRAMS.map((program, i) => {
            const Icon = i === 0 ? TrendingUp : Crown;
            const isApex = i === 1;
            return (
              <motion.article
                key={program.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                className={`relative flex flex-col overflow-hidden rounded-3xl p-7 sm:p-10 transition-transform hover:-translate-y-1 ${
                  isApex ? "emerald-card-elevated" : "emerald-card"
                }`}
              >
                {isApex && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-20 -right-20 h-56 w-56 rounded-full bg-gold/15 blur-3xl"
                  />
                )}

                <div className="relative flex flex-wrap items-start gap-4">
                  <div className="amber-tile flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold">
                      {i === 0 ? "Foundation" : "Accelerated"}
                    </p>
                    <h3 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-ivory">
                      {program.name}
                    </h3>
                  </div>
                  {isApex && (
                    <span className="rounded-full pill-ivory px-3 py-1 text-[10px] font-bold uppercase tracking-wider">
                      Most Premium
                    </span>
                  )}
                </div>

                <p className="relative mt-6 text-sm sm:text-base leading-relaxed text-muted-foreground">
                  {program.tagline}
                </p>

                <div className="relative mt-6 rounded-2xl border border-ivory/12 bg-emerald-deep/70 p-5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
                    Who it is for
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-soft">{program.who}</p>
                </div>

                <p className="relative mt-7 text-[11px] font-semibold uppercase tracking-[0.2em] text-ivory">
                  What you will get
                </p>
                <ul className="relative mt-4 grid gap-3 sm:grid-cols-2">
                  {program.getsList.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-soft"
                    >
                      <Check className="mt-1 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <p className="relative mt-6 font-display text-sm italic text-gold">
                  {program.outcome}
                </p>

                <div className="relative mt-auto pt-7">
                  {LINKS[program.urlKey] ? (
                    <a
                      href={LINKS[program.urlKey]}
                      onClick={() => trackCTA(program.name)}
                      className={`group inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-bold transition-transform hover:scale-[1.01] ${
                        isApex ? "pill-ivory" : "pill-emerald-outline hover:bg-white/10"
                      }`}
                    >
                      <span>{program.cta}</span>
                      <ArrowRight
                        className={`h-4 w-4 transition-transform group-hover:translate-x-0.5 ${
                          isApex ? "text-gold-deep" : "text-gold"
                        }`}
                        aria-hidden="true"
                      />
                    </a>
                  ) : (
                    <Link
                      to="/contact"
                      className={`group inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-bold transition-transform hover:scale-[1.01] ${
                        isApex ? "pill-ivory" : "pill-emerald-outline hover:bg-white/10"
                      }`}
                    >
                      <span>{program.cta}</span>
                      <ArrowRight
                        className={`h-4 w-4 transition-transform group-hover:translate-x-0.5 ${
                          isApex ? "text-gold-deep" : "text-gold"
                        }`}
                        aria-hidden="true"
                      />
                    </Link>
                  )}
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function MethodologySection() {
  return (
    <section className="relative py-20 sm:py-24">
      <div className="container mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.55 }}
        >
          <SectionHeader
            eyebrow="The Methodology"
            title="The 6-Step BlueChip"
            emphasis="Career Framework"
            subtitle="From rediscovering your strengths to confidently negotiating your next opportunity."
          />
        </motion.div>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {METHODOLOGY_STEPS.map((step, i) => (
            <motion.article
              key={step.number}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.45, delay: i * 0.05 }}
              className="emerald-card rounded-3xl p-7 transition-transform hover:-translate-y-1 hover:border-gold/40"
            >
              <div className="flex items-center justify-between">
                <LetterTile letter={step.number} size="sm" className="w-11 text-base" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  Step {step.number}
                </span>
              </div>
              <h3 className="mt-5 font-display text-xl font-bold text-ivory">{step.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
            </motion.article>
          ))}
        </div>

        <div className="mt-10 flex justify-center">
          <PositioningBridge from="Persona · Positioning" toEmphasis="POWER" compact />
        </div>
      </div>
    </section>
  );
}

export function EventsSection() {
  return (
    <section id="events" className="relative py-20 sm:py-24">
      <div className="container mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.55 }}
        >
          <SectionHeader eyebrow="Events" title="Upcoming" emphasis="Events" />
        </motion.div>

        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {EVENTS.map((event, i) => (
            <motion.article
              key={event.name}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.45, delay: i * 0.06 }}
              className="flex flex-col rounded-3xl emerald-card p-7 transition-transform hover:-translate-y-1 hover:border-gold/40"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="amber-tile flex h-11 w-11 items-center justify-center rounded-xl">
                  <CalendarDays className="h-5 w-5" aria-hidden="true" />
                </div>
                {event.frequency && (
                  <span className="rounded-full pill-emerald-outline px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-gold">
                    {event.frequency}
                  </span>
                )}
              </div>

              <h3 className="mt-5 font-display text-2xl font-bold text-ivory">{event.name}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{event.text}</p>

              <dl className="mt-5 space-y-2 rounded-2xl border border-ivory/10 bg-emerald-deep/65 p-4 text-sm">
                {[
                  ["Next event", event.date || "Dates to be announced"],
                  ["Frequency", event.frequency],
                  ["Duration", event.duration],
                  ["Mode", event.mode],
                  ["For", event.audience],
                ]
                  .filter(([, value]) => value)
                  .map(([label, value]) => (
                    <div key={label} className="flex flex-wrap gap-1.5">
                      <dt className="font-semibold text-gold">{label}:</dt>
                      <dd className="text-soft">{value}</dd>
                    </div>
                  ))}
              </dl>

              <div className="mt-auto pt-6">
                {event.url ? (
                  <a
                    href={event.url}
                    onClick={() => trackCTA(event.name)}
                    className="group inline-flex min-h-11 items-center gap-2 rounded-full pill-ivory px-5 py-2.5 text-sm font-semibold transition-transform hover:scale-[1.02]"
                  >
                    <span>Reserve my seat</span>
                    <ArrowRight
                      className="h-4 w-4 text-gold-deep transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </a>
                ) : (
                  <Link
                    to="/contact"
                    className="group inline-flex min-h-11 items-center gap-2 rounded-full pill-emerald-outline px-5 py-2.5 text-sm font-semibold transition-colors hover:bg-white/10"
                  >
                    <span>Enquire about this event</span>
                    <ArrowRight
                      className="h-4 w-4 text-gold transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                )}
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
