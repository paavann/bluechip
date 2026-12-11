import * as Accordion from "@radix-ui/react-accordion";
import {
  ArrowDown,
  ArrowRight,
  Check,
  ChevronDown,
  Compass,
  Diamond,
  Flag,
  Focus,
  Quote,
  Route as RouteIcon,
  Sparkles,
  Target,
  TrendingUp,
  Users,
} from "lucide-react";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { FlankedEyebrow, LetterTile } from "@bluechip/ui";
import {
  brand,
  careerOs,
  engines,
  faqs,
  outcomes,
  results,
  settings,
  stages,
  stageImages,
} from "@/content";
import { scrollToVoucher, trackDiamondEvent } from "@/components/diamond/actions";
import { DiamondHeader } from "@/components/diamond/DiamondHeader";
import { DiamondHero } from "@/components/diamond/DiamondHero";
import { BriefingSection } from "@/components/diamond/BriefingSection";

function ActionButton({
  children = "Claim Your Diamond Voucher →",
  variant = "primary",
  onClick = scrollToVoucher,
  type = "button",
  pressed,
}: {
  children?: ReactNode;
  variant?: "primary" | "ghost" | "command";
  onClick?: () => void;
  type?: "button" | "submit";
  pressed?: boolean;
}) {
  const classes =
    variant === "command"
      ? `flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors ${
          pressed
            ? "pill-ivory border-ivory"
            : "border-ivory/15 bg-emerald-deep/75 text-soft hover:border-gold/40"
        }`
      : variant === "primary"
        ? "inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full pill-ivory px-7 py-3.5 text-sm font-bold transition-transform hover:scale-[1.02]"
        : "inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full pill-emerald-outline px-6 py-3.5 text-sm font-semibold transition-colors hover:bg-white/10";

  return (
    <button type={type} onClick={onClick} aria-pressed={pressed} className={classes}>
      {children}
    </button>
  );
}

function SectionHeading({
  eyebrow,
  title,
  intro,
}: {
  eyebrow?: string;
  title: string;
  intro?: string;
}) {
  return (
    <div className="mx-auto max-w-3xl text-center">
      {eyebrow && <FlankedEyebrow>{eyebrow}</FlankedEyebrow>}
      <h2 className="mt-4 font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-ivory">
        {title}
      </h2>
      {intro && <p className="mt-4 text-base text-muted-foreground leading-relaxed">{intro}</p>}
    </div>
  );
}

function PortraitSlot({ name, large = false }: { name: string; large?: boolean }) {
  if (large) {
    return (
      <div className="overflow-hidden rounded-3xl emerald-card-elevated p-2">
        <img
          src={brand.portraitUrl}
          alt={brand.portraitAlt}
          width={1254}
          height={1254}
          loading="lazy"
          className="aspect-square w-full rounded-2xl object-cover object-top"
        />
      </div>
    );
  }
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2);
  return <LetterTile letter={initials} size="md" />;
}

function EnginesSection() {
  return (
    <section id="engines" className="relative py-20 sm:py-24">
      <div className="container mx-auto max-w-7xl px-6">
        <SectionHeading
          eyebrow="The connected system"
          title="Ten problems keep capable professionals stuck. Each one has an engine."
          intro="You do not need another random course. These problems are connected. Diamond connects the engines so your career, opportunity, execution and environment start reinforcing each other."
        />
        <div className="mt-12 grid gap-4 md:grid-cols-2">
          {engines.map(([problem, behaviour, engine]) => (
            <article className="emerald-card rounded-2xl p-6" key={problem}>
              <p className="text-sm text-muted-foreground">{problem}</p>
              <ArrowDown className="my-2 h-4 w-4 text-gold" aria-hidden="true" />
              <strong className="font-display text-xl text-ivory">{behaviour}</strong>
              <div className="mt-3 text-xs font-semibold uppercase tracking-wider text-gold">
                {engine}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function FormulaSection() {
  const cards = [
    [
      "YOU",
      "Human Intelligence",
      "Future-ready identity, confidence, mindset, disciplined execution and wealth thinking.",
    ],
    [
      "SYSTEM",
      "Artificial Intelligence",
      "Goals, actions, habits, checkups, points, projects and certification. Powered by CareerOS.",
    ],
    [
      "TRIBE",
      "Human Intelligence",
      "Peers, leaders, industry experts, coffee clubs and strategic relationships.",
    ],
  ];
  return (
    <section className="relative py-20 sm:py-24">
      <div className="container mx-auto max-w-7xl px-6">
        <SectionHeading
          eyebrow="The Irreplaceable Accelerator"
          title="Knowledge alone has not solved it. Three things must change together."
        />
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {cards.map(([name, type, text]) => (
            <article className="emerald-card-elevated rounded-2xl p-7" key={name}>
              <Sparkles className="h-5 w-5 text-gold" aria-hidden="true" />
              <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-gold">{type}</p>
              <h3 className="mt-2 font-display text-2xl font-bold text-ivory">{name}</h3>
              <p className="mt-3 text-sm text-muted-foreground">{text}</p>
            </article>
          ))}
        </div>
        <p className="mt-10 text-center font-display text-lg text-soft">
          YOU changes the player. <span className="text-gold italic">SYSTEM changes the process.</span>{" "}
          TRIBE changes the environment.
        </p>
      </div>
    </section>
  );
}

function StagesSection() {
  return (
    <section id="stages" className="relative py-20 sm:py-24">
      <div className="container mx-auto max-w-7xl px-6">
        <SectionHeading
          eyebrow="Your progress map"
          title="Which stage are you in? Your next system becomes obvious."
        />
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {stages.map((stage) => (
            <article className="emerald-card-elevated flex flex-col rounded-3xl p-6" key={stage.name}>
              <h3 className="font-display text-2xl font-bold text-ivory">{stage.name}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{stage.description}</p>
              <figure className="mt-5 overflow-hidden rounded-2xl">
                <img
                  src={stageImages[stage.name].src}
                  alt={stageImages[stage.name].alt}
                  width={1024}
                  height={640}
                  loading="lazy"
                  className="aspect-[16/10] w-full object-cover"
                />
              </figure>
              <div className="mt-5 rounded-xl border border-ivory/10 bg-emerald-deep/70 p-4">
                <small className="text-[10px] font-bold uppercase tracking-widest text-gold">
                  FINISH LINE
                </small>
                <p className="mt-1 text-sm text-ivory/90">{stage.finish}</p>
              </div>
              <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-soft">
                {stage.engines}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function OutcomesSection() {
  return (
    <section id="outcomes" className="relative py-20 sm:py-24">
      <div className="container mx-auto max-w-7xl px-6">
        <SectionHeading eyebrow="The environment" title="One connected environment. Six outcomes." />
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {outcomes.map(([name, text]) => (
            <article className="emerald-card rounded-2xl p-6" key={name}>
              <h3 className="font-display text-xl font-bold text-ivory">{name}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function CareerOsSection() {
  const [selected, setSelected] = useState(0);
  const move = careerOs.moves[selected] ?? careerOs.moves[0];
  const moveIcons = [Compass, TrendingUp, Users, Focus];
  const pillarIcons = [Target, RouteIcon, Flag];
  if (!move) return null;

  return (
    <section id="career-os" className="relative py-20 sm:py-24" aria-labelledby="command-title">
      <div className="container mx-auto max-w-7xl px-6">
        <SectionHeading
          eyebrow={careerOs.eyebrow}
          title={careerOs.title}
          intro={`${careerOs.intro} ${careerOs.description}`}
        />

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {careerOs.pillars.map((pillar, index) => {
            const Icon = pillarIcons[index] ?? Target;
            return (
              <div className="emerald-card rounded-2xl p-6" key={pillar.title}>
                <Icon className="h-5 w-5 text-gold" aria-hidden="true" />
                <h3 className="mt-4 font-display text-lg font-bold text-ivory">{pillar.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{pillar.text}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-8 rounded-3xl emerald-card-elevated p-6 sm:p-8">
          <div className="flex items-center gap-3 border-b border-ivory/12 pb-5">
            <Diamond className="h-6 w-6 text-gold" aria-hidden="true" />
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
                {careerOs.workspaceLabel}
              </p>
              <h3 id="command-title" className="font-display text-xl font-bold text-ivory">
                {careerOs.workspaceTitle}
              </h3>
            </div>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-[280px_1fr]">
            <nav className="flex flex-col gap-2.5" aria-label={careerOs.workspaceLabel}>
              {careerOs.moves.map((item, index) => {
                const Icon = moveIcons[index] ?? Compass;
                return (
                  <ActionButton
                    key={item.label}
                    variant="command"
                    pressed={selected === index}
                    onClick={() => setSelected(index)}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="flex-1">{item.label}</span>
                    <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </ActionButton>
                );
              })}
            </nav>

            <div className="rounded-2xl border border-ivory/12 bg-emerald-deep/70 p-6" aria-live="polite" aria-atomic="true">
              <h3 className="font-display text-2xl font-bold text-ivory">{move.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{move.description}</p>
              <p className="mt-5 text-xs font-semibold uppercase tracking-widest text-gold">
                {careerOs.planLabel}
              </p>
              <ul className="mt-3 space-y-2.5">
                {move.actions.map((action) => (
                  <li key={action} className="flex items-start gap-2.5 text-sm text-ivory/90">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                    <span>{action}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-6 border-t border-ivory/12 pt-4">
                <p className="text-xs font-semibold uppercase tracking-widest text-gold">
                  {careerOs.outcomeLabel}
                </p>
                <p className="mt-1 text-sm text-ivory">{move.outcome}</p>
                <p className="mt-3 text-xs text-muted-foreground">{move.support}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl emerald-card p-6 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-display text-xl font-bold text-ivory">{careerOs.closingTitle}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{careerOs.closingText}</p>
          </div>
          <ActionButton>{careerOs.cta}</ActionButton>
        </div>
      </div>
    </section>
  );
}

function ComparisonSection() {
  const comparisons = [
    ["Knowing what to do", "Doing it every week"],
    ["Learning alone", "A system and a tribe around you"],
    ["AI as a threat", "AI as a copilot"],
    ["Silent expertise", "Visible authority"],
    ["Motivation that fades", "Tracking and accountability"],
    ["Scattered courses", "One connected implementation environment"],
  ];
  return (
    <section className="relative py-20 sm:py-24">
      <div className="container mx-auto max-w-5xl px-6">
        <SectionHeading eyebrow="The distinction" title="Same market. Two speeds." />
        <div className="mt-12 overflow-hidden rounded-3xl emerald-card-elevated divide-y divide-ivory/10">
          {comparisons.map(([from, to]) => (
            <div className="grid items-center gap-3 p-5 sm:grid-cols-[1fr_auto_1fr]" key={from}>
              <span className="text-sm text-muted-foreground">{from}</span>
              <ArrowRight className="hidden h-4 w-4 text-gold sm:block" aria-hidden="true" />
              <strong className="inline-flex items-center gap-2 text-sm font-semibold text-ivory">
                <Check className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                <span>{to}</span>
              </strong>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ResultsSection() {
  return (
    <section id="results" className="relative py-20 sm:py-24">
      <div className="container mx-auto max-w-7xl px-6">
        <SectionHeading eyebrow="Verified member results" title="Real people. Meaningful momentum." />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {results.map((result) => (
            <article className="emerald-card-elevated rounded-2xl p-6" key={result.name}>
              <PortraitSlot name={result.name} />
              <Quote className="mt-5 h-5 w-5 text-gold" aria-hidden="true" />
              <h3 className="mt-2 font-display text-xl font-bold text-ivory">{result.result}</h3>
              <p className="mt-1 text-sm font-medium text-gold">{result.name}</p>
              {result.quote && <small className="mt-2 block text-xs text-soft">{result.quote}</small>}
            </article>
          ))}
        </div>
        <p className="mt-6 text-center text-xs text-muted-foreground">
          Individual results. Not typical. See disclaimer below.
        </p>
      </div>
    </section>
  );
}

function FitSection() {
  const forItems = [
    "Want to build their next career and income chapter faster",
    "Want to use AI, visibility and new opportunities to grow",
    "Have strong experience the market does not yet see",
    "Are ready to implement every week with a system and a tribe",
  ];
  const notItems = [
    "Anyone looking for a guaranteed job or placement",
    "Anyone who wants more content but not more action",
  ];
  return (
    <section className="relative py-20 sm:py-24">
      <div className="container mx-auto max-w-6xl px-6">
        <SectionHeading eyebrow="A clear fit" title="Diamond is built for action." />
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <article className="emerald-card-elevated rounded-3xl p-7">
            <p className="text-xs font-semibold uppercase tracking-widest text-gold">
              DIAMOND IS BUILT FOR PROFESSIONALS WHO
            </p>
            <ul className="mt-5 space-y-3">
              {forItems.map((x) => (
                <li key={x} className="flex items-start gap-3 text-sm text-ivory">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                  <span>{x}</span>
                </li>
              ))}
            </ul>
          </article>
          <article className="rounded-3xl border border-danger/30 bg-emerald-deep/80 p-7">
            <p className="text-xs font-semibold uppercase tracking-widest text-[color:var(--danger)]">
              DIAMOND IS NOT FOR
            </p>
            <ul className="mt-5 space-y-3">
              {notItems.map((x) => (
                <li key={x} className="flex items-start gap-3 text-sm text-soft">
                  <span className="text-[color:var(--danger)] font-bold">×</span>
                  <span>{x}</span>
                </li>
              ))}
            </ul>
          </article>
        </div>
      </div>
    </section>
  );
}

function DeepaSection() {
  return (
    <section className="relative py-20 sm:py-24">
      <div className="container mx-auto max-w-6xl px-6">
        <div className="grid items-center gap-10 lg:grid-cols-[0.85fr_1.15fr]">
          <PortraitSlot name="Deepa Rajan" large />
          <div>
            <FlankedEyebrow>Meet your guide</FlankedEyebrow>
            <h2 className="mt-4 font-display text-3xl sm:text-4xl font-bold text-ivory">
              Deepa Rajan
            </h2>
            <blockquote className="mt-6 border-l-2 border-gold pl-5 font-display text-xl italic text-ivory/95">
              “I spent 20+ years inside corporate recruitment and L&amp;D at Kelly OCG, Coca-Cola
              and Tata. I sat on the hiring side. I know what gets a profile shortlisted and what
              gets it ignored.”
            </blockquote>
            <p className="mt-5 text-base leading-relaxed text-muted-foreground">
              Today I help mid-to-senior professionals combine that insight with AI to become the
              person the market cannot overlook. I have trained 3,000+ professionals. My values are
              Family, Financial Freedom and Service. They shape how I coach.
            </p>
            <div className="mt-5 text-xs font-semibold uppercase tracking-[0.2em] text-gold">
              Recruiter-Turned-AI Career Strategist
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function VoucherForm() {
  const [submitted, setSubmitted] = useState(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const params = new URLSearchParams(window.location.search);
    ["src", "utm_source", "utm_medium", "utm_campaign"].forEach((key) =>
      data.append(key, params.get(key) ?? ""),
    );
    data.append("page_url", window.location.href);
    data.append("timestamp", new Date().toISOString());
    if (settings.formWebhookUrl) {
      await fetch(settings.formWebhookUrl, { method: "POST", mode: "no-cors", body: data });
    }
    window.fbq?.("track", "Lead");
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="rounded-3xl emerald-card-elevated p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full pill-ivory">
          <Check className="h-6 w-6 text-ivory-foreground" aria-hidden="true" />
        </div>
        <p className="mt-5 text-xs font-semibold uppercase tracking-[0.2em] text-gold">
          Application received
        </p>
        <h3 className="mt-2 font-display text-3xl font-bold text-ivory">
          Your voucher request is in.
        </h3>
        {(settings.showcaseDate || settings.showcaseTime) && (
          <div className="mt-4 font-display text-xl text-gold">
            {settings.showcaseDate} <span className="block text-sm">{settings.showcaseTime}</span>
          </div>
        )}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {settings.zoomUrl && (
            <a className="rounded-full pill-ivory px-6 py-3 text-sm font-bold" href={settings.zoomUrl}>
              Join the Zoom
            </a>
          )}
          {settings.showcaseWhatsappGroupUrl && (
            <a
              className="rounded-full pill-emerald-outline px-6 py-3 text-sm font-semibold"
              href={settings.showcaseWhatsappGroupUrl}
            >
              Join the WhatsApp group
            </a>
          )}
        </div>
        <ol className="mt-8 grid gap-4 text-left sm:grid-cols-3">
          <li className="rounded-2xl border border-ivory/12 bg-emerald-deep/70 p-4 text-sm text-soft">
            1. Join the group.
          </li>
          <li className="rounded-2xl border border-ivory/12 bg-emerald-deep/70 p-4 text-sm text-soft">
            2. Write down the one outcome you refuse to postpone for another year.
          </li>
          <li className="rounded-2xl border border-ivory/12 bg-emerald-deep/70 p-4 text-sm text-soft">
            3. Keep 75 minutes distraction-free and bring your 12-month goal.
          </li>
        </ol>
      </div>
    );
  }

  return (
    <form className="mt-10 rounded-3xl emerald-card-elevated p-6 sm:p-10 space-y-5" onSubmit={submit}>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="grid gap-2 text-xs font-semibold uppercase tracking-wider text-soft">
          Full name
          <input className="diamond-input" name="full_name" required autoComplete="name" />
        </label>
        <label className="grid gap-2 text-xs font-semibold uppercase tracking-wider text-soft">
          Email
          <input className="diamond-input" name="email" type="email" required autoComplete="email" />
        </label>
      </div>
      <label className="grid gap-2 text-xs font-semibold uppercase tracking-wider text-soft">
        WhatsApp number
        <input className="diamond-input" name="whatsapp" type="tel" required autoComplete="tel" />
      </label>
      <label className="grid gap-2 text-xs font-semibold uppercase tracking-wider text-soft">
        What is the number one career or income outcome you want in the next 12 months?
        <textarea className="diamond-input min-h-24" name="outcome" required rows={3} />
      </label>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="grid gap-2 text-xs font-semibold uppercase tracking-wider text-soft">
          Which stage are you in right now?
          <select className="diamond-input diamond-select" name="stage" required defaultValue="">
            <option value="" disabled>
              Select your stage
            </option>
            {stages.map((x) => (
              <option key={x.name} value={x.name}>
                {x.name} ({x.label})
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-2 text-xs font-semibold uppercase tracking-wider text-soft">
          What is the biggest obstacle stopping you?
          <select className="diamond-input diamond-select" name="obstacle" required defaultValue="">
            <option value="" disabled>
              Select an obstacle
            </option>
            {engines.map((x) => (
              <option key={x[0]}>{x[0]}</option>
            ))}
            <option>Other</option>
          </select>
        </label>
      </div>
      <label className="grid gap-2 text-xs font-semibold uppercase tracking-wider text-soft">
        What have you already tried?
        <textarea className="diamond-input min-h-24" name="tried" required rows={3} />
      </label>
      <label className="grid gap-2 text-xs font-semibold uppercase tracking-wider text-soft">
        How committed are you to implementing over the next 12 months?
        <select className="diamond-input diamond-select" name="commitment" required defaultValue="">
          <option value="" disabled>
            Select your commitment
          </option>
          {["Fully committed", "Very committed", "Somewhat committed", "Still exploring"].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </label>
      <label className="grid gap-2 text-xs font-semibold uppercase tracking-wider text-soft">
        Why do you believe Diamond could be the right next step now?
        <textarea className="diamond-input min-h-24" name="why_now" required rows={3} />
      </label>
      <label className="flex items-start gap-3 text-sm text-soft cursor-pointer">
        <input
          className="mt-1 h-4 w-4 accent-[var(--gold)]"
          name="consent"
          type="checkbox"
          required
        />
        <span>
          I agree to receive Showcase details by WhatsApp and email.
          {settings.privacyUrl && (
            <>
              {" "}
              Read the{" "}
              <a className="text-gold underline" href={settings.privacyUrl}>
                Privacy Policy
              </a>
              .
            </>
          )}
        </span>
      </label>
      <ActionButton type="submit" onClick={() => undefined}>
        CLAIM YOUR DIAMOND VOUCHER
      </ActionButton>
      <p className="text-center text-xs text-muted-foreground">
        No pressure. Join the Showcase live and decide after you see the full picture.
      </p>
    </form>
  );
}

function VoucherSection() {
  return (
    <section id="voucher" className="relative py-20 sm:py-24">
      <div className="container mx-auto max-w-3xl px-6">
        <SectionHeading
          eyebrow="Your invitation"
          title="Ready to build your next career + income chapter faster?"
          intro="Claim your BlueChip Diamond voucher and see if you qualify for the next Diamond Elite Showcase."
        />
        <VoucherForm />
      </div>
    </section>
  );
}

function FaqSection() {
  return (
    <section id="faq" className="relative py-20 sm:py-24">
      <div className="container mx-auto max-w-4xl px-6">
        <SectionHeading eyebrow="Before you apply" title="Questions, answered honestly." />
        <div className="mt-12 rounded-3xl emerald-card-elevated p-3 md:p-6">
          <Accordion.Root type="single" collapsible className="w-full divide-y divide-ivory/12">
            {faqs.map(([q, a]) => (
              <Accordion.Item value={q} key={q}>
                <Accordion.Header>
                  <Accordion.Trigger className="flex w-full cursor-pointer items-center justify-between px-4 py-5 text-left font-display text-base md:text-lg font-semibold text-ivory hover:text-gold [&[data-state=open]>svg]:rotate-180">
                    {q}
                    <ChevronDown
                      className="h-4 w-4 shrink-0 text-gold transition-transform duration-200"
                      aria-hidden="true"
                    />
                  </Accordion.Trigger>
                </Accordion.Header>
                <Accordion.Content className="px-4 pb-5 text-sm sm:text-base leading-relaxed text-muted-foreground">
                  <p>{a}</p>
                </Accordion.Content>
              </Accordion.Item>
            ))}
          </Accordion.Root>
        </div>
      </div>
    </section>
  );
}

function FinalCtaSection() {
  return (
    <section className="relative py-20 sm:py-24">
      <div className="container mx-auto max-w-5xl px-6">
        <div className="rounded-3xl emerald-card-elevated p-10 text-center">
          <Diamond className="mx-auto h-7 w-7 text-gold" aria-hidden="true" />
          <h2 className="mt-5 font-display text-3xl sm:text-5xl font-bold text-ivory">
            Your experience is strong.
            <br />
            <span className="gradient-gold-text italic">Make it impossible to overlook.</span>
          </h2>
          <div className="mt-8">
            <ActionButton />
          </div>
        </div>
      </div>
    </section>
  );
}

function DiamondFooter() {
  const links = [
    ["Privacy Policy", settings.privacyUrl],
    ["Terms", settings.termsUrl],
    ["Refund Policy", settings.refundUrl],
  ];
  return (
    <footer className="border-t border-ivory/12 bg-emerald-deep/65 py-12 text-sm text-muted-foreground">
      <div className="container mx-auto max-w-7xl px-6">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <span className="font-display text-lg font-bold text-ivory">BlueChip Circle</span>
          <nav className="flex flex-wrap gap-6" aria-label="Legal">
            {links
              .filter(([, url]) => url)
              .map(([name, url]) => (
                <a href={url} key={name} className="hover:text-gold transition-colors">
                  {name}
                </a>
              ))}
            {settings.contactEmail && (
              <a
                href={`mailto:${settings.contactEmail}`}
                className="hover:text-gold transition-colors"
              >
                {settings.contactEmail}
              </a>
            )}
          </nav>
        </div>
        <p className="mt-8 border-t border-ivory/10 pt-6 text-xs leading-relaxed text-muted-foreground">
          Results shown are individual outcomes from BlueChip Circle members. They are not typical
          and are not a guarantee. Outcomes depend on your effort, profile, experience and market
          conditions. BlueChip Diamond Elite is career coaching, tools and community. It is not
          a placement or recruitment service. This site is not part of Facebook or Meta Platforms,
          Inc. and is not endorsed by Facebook or Meta in any way. © BlueChip Circle.
        </p>
      </div>
    </footer>
  );
}

export function DiamondLanding() {
  useEffect(() => {
    if (settings.pixelId) {
      const script = document.createElement("script");
      script.async = true;
      script.src = "https://connect.facebook.net/en_US/fbevents.js";
      document.head.appendChild(script);
      window.fbq =
        window.fbq ??
        function (...args: unknown[]) {
          const fbq = window.fbq as unknown as { queue?: unknown[] };
          fbq.queue = fbq.queue ?? [];
          fbq.queue.push(args);
        };
      window.fbq("init", settings.pixelId);
      window.fbq("track", "PageView");
    }
    let fired = false;
    const onScroll = () => {
      if (!fired && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight / 2) {
        fired = true;
        trackDiamondEvent("ViewContent");
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="relative min-h-screen">
      <DiamondHeader />
      <main id="main-content">
        <DiamondHero />
        <BriefingSection />
        <EnginesSection />
        <FormulaSection />
        <StagesSection />
        <OutcomesSection />
        <CareerOsSection />
        <ComparisonSection />
        <ResultsSection />
        <FitSection />
        <DeepaSection />
        <VoucherSection />
        <FaqSection />
        <FinalCtaSection />
      </main>
      <DiamondFooter />
      {settings.whatsappUrl && (
        <a
          className="fixed right-5 bottom-5 z-40 inline-flex h-12 items-center gap-2 rounded-full pill-ivory px-4 text-xs font-bold shadow-2xl"
          href={settings.whatsappUrl}
          aria-label="Open WhatsApp"
        >
          WA
        </a>
      )}
    </div>
  );
}
