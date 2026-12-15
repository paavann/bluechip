import { Link } from "@tanstack/react-router";
import { ArrowRight, CalendarDays, Check, Crown, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EVENTS, LINKS, METHODOLOGY_STEPS, PROGRAMS, trackCTA } from "@/content";

export function ProgramShowcase() {
  return (
    <section className="jewel-stage border-t border-gold/10 text-cream">
      <div className="mx-auto max-w-[1120px] px-4 py-20 sm:px-6">
        <div className="text-center">
          <p className="gold-kicker"><span className="gold-kicker-line" />Choose your path<span className="gold-kicker-line" /></p>
          <h2 className="mt-6 font-serif text-4xl font-bold sm:text-5xl">Program <span className="text-gold">Tiers</span></h2>
          <p className="mx-auto mt-5 max-w-2xl leading-relaxed text-pearl/65">
            Two tiers, one journey — start with the community, then accelerate inside the inner circle.
          </p>
        </div>
        <div className="mt-12 grid gap-7 md:grid-cols-2">
          {PROGRAMS.map((program, i) => {
            const Icon = i === 0 ? TrendingUp : Crown;
            return (
              <article key={program.name} className={`dark-panel flex flex-col rounded-md p-7 transition-all duration-300 hover:-translate-y-1 hover:border-gold/50 sm:p-10 ${i === 1 ? "ring-1 ring-gold/40" : ""}`}>
                <div className="flex items-center gap-5">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-gold text-navy-deep">
                    <Icon size={28} />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-gold">{i === 0 ? "Foundation" : "Accelerated"}</p>
                    <h3 className="mt-1 font-serif text-3xl font-bold">{program.name}</h3>
                  </div>
                  {i === 1 && <span className="ml-auto rounded-full border border-gold/40 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-gold">Most premium</span>}
                </div>
                <p className="mt-6 leading-relaxed text-pearl/70">{program.tagline}</p>
                <div className="mt-6 rounded-md bg-cream/5 p-5">
                  <p className="text-xs font-semibold uppercase tracking-widest text-gold">Who it is for</p>
                  <p className="mt-2 text-sm leading-relaxed text-pearl/70">{program.who}</p>
                </div>
                <p className="mt-7 text-xs font-semibold uppercase tracking-widest text-cream">What you will get</p>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {program.getsList.map(item => (
                    <li key={item} className="flex gap-3 text-sm leading-relaxed text-pearl/70">
                      <Check className="mt-0.5 shrink-0 text-gold" size={16} />
                      {item}
                    </li>
                  ))}
                </ul>
                <p className="mt-6 text-sm italic text-gold-soft">{program.outcome}</p>
                <Button asChild className="btn-gold btn-gold-hover mt-7 h-auto min-h-12 whitespace-normal px-5 py-3">
                  {LINKS[program.urlKey] ? <a href={LINKS[program.urlKey]} onClick={() => trackCTA(program.name)}>{program.cta}<ArrowRight /></a> : <Link to="/contact">{program.cta}<ArrowRight /></Link>}
                </Button>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function MethodologySection() {
  return (
    <section className="jewel-stage border-t border-gold/10 text-cream">
      <div className="mx-auto max-w-[1120px] px-4 py-20 sm:px-6">
        <div className="text-center">
          <p className="gold-kicker"><span className="gold-kicker-line" />The methodology<span className="gold-kicker-line" /></p>
          <h2 className="mt-6 font-serif text-4xl font-bold sm:text-5xl">The 6-Step <span className="text-gold">BlueChip Career</span> Framework</h2>
          <p className="mx-auto mt-5 max-w-2xl leading-relaxed text-pearl/65">From rediscovering your strengths to confidently negotiating your next opportunity.</p>
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {METHODOLOGY_STEPS.map(step => <article key={step.number} className="dark-panel rounded-md p-7"><p className="font-serif text-4xl text-gold/50">{step.number}</p><h3 className="mt-5 font-serif text-2xl font-bold">{step.title}</h3><p className="mt-4 text-sm leading-relaxed text-pearl/65">{step.text}</p></article>)}
        </div>
        <p className="mt-9 text-center text-sm text-gold-soft">Persona · Positioning · Power</p>
      </div>
    </section>
  );
}

export function EventsSection() {
  return (
    <section id="events" className="bg-ink text-cream">
      <div className="mx-auto max-w-[1120px] px-4 py-20 sm:px-6">
        <p className="gold-kicker"><span className="gold-kicker-line" />Events<span className="gold-kicker-line" /></p>
        <h2 className="mt-7 text-center font-serif text-4xl font-bold sm:text-5xl">Upcoming <span className="text-gold">Events</span></h2>
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {EVENTS.map(event => <article key={event.name} className="dark-panel rounded-md p-7"><CalendarDays className="text-gold" size={26} /><h3 className="mt-5 font-serif text-2xl font-bold">{event.name}</h3><p className="mt-4 text-sm leading-relaxed text-pearl/65">{event.text}</p><dl className="mt-5 grid gap-2 text-sm">{[["Next event", event.date || "Dates to be announced"], ["Frequency", event.frequency], ["Duration", event.duration], ["Mode", event.mode], ["For", event.audience]].filter(([,value]) => value).map(([label,value]) => <div key={label}><dt className="inline font-semibold text-gold">{label}: </dt><dd className="inline text-pearl/65">{value}</dd></div>)}</dl><Button asChild variant="link" className="mt-5 h-auto px-0 text-gold">{event.url ? <a href={event.url} onClick={() => trackCTA(event.name)}>Reserve my seat<ArrowRight /></a> : <Link to="/contact">Enquire about this event<ArrowRight /></Link>}</Button></article>)}
        </div>
      </div>
    </section>
  );
}