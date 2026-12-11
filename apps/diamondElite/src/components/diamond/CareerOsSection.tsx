import { FlankedEyebrow } from "@bluechip/ui";
import { m as motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  Compass,
  Diamond,
  Flag,
  Focus,
  Route as RouteIcon,
  Target,
  TrendingUp,
  Users,
} from "lucide-react";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import { careerOs } from "@/content";
import { scrollToVoucher } from "./actions";

const pillarIcons = [Target, RouteIcon, Flag];
const moveIcons = [Compass, TrendingUp, Users, Focus];

export function CareerOsSection() {
  const [selected, setSelected] = useState(0);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const idPrefix = useId();
  const move = careerOs.moves[selected] ?? careerOs.moves[0];

  if (!move) return null;

  const onTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const count = careerOs.moves.length;
    let next: number | null = null;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") next = (index + 1) % count;
    else if (event.key === "ArrowUp" || event.key === "ArrowLeft") next = (index - 1 + count) % count;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = count - 1;

    if (next !== null) {
      event.preventDefault();
      setSelected(next);
      tabRefs.current[next]?.focus();
    }
  };

  const selectedTabId = `${idPrefix}-tab-${selected}`;
  const panelId = `${idPrefix}-panel-${selected}`;

  return (
    <section id="career-os" className="relative py-20 sm:py-24" aria-labelledby="command-title">
      <div className="container mx-auto max-w-7xl px-6">
        {/* Split Editorial Intro */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.55 }}
          className="grid items-end gap-8 lg:grid-cols-[1.08fr_0.92fr]"
        >
          <div>
            <FlankedEyebrow>{careerOs.eyebrow}</FlankedEyebrow>
            <h2
              id="command-title"
              className="mt-4 font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight leading-[1.1] text-ivory"
            >
              Command Center —{" "}
              <span className="gradient-gold-text italic font-semibold">Bluechip CareerOS™</span>
            </h2>
          </div>
          <div className="space-y-3">
            <p className="font-display text-lg sm:text-xl font-medium leading-snug text-ivory/95">
              {careerOs.intro}
            </p>
            <p className="text-sm sm:text-base leading-relaxed text-muted-foreground">
              {careerOs.description}
            </p>
          </div>
        </motion.div>

        {/* 3 Architectural Pillars */}
        <div className="mt-10 overflow-hidden rounded-2xl emerald-card">
          <div className="grid divide-y divide-ivory/10 md:grid-cols-3 md:divide-x md:divide-y-0">
            {careerOs.pillars.map((pillar, index) => {
              const Icon = pillarIcons[index] ?? Target;
              return (
                <div key={pillar.title} className="p-6 sm:p-7">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-gold/25 bg-emerald-deep text-gold">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold text-ivory">{pillar.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {pillar.text}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Interactive CareerOS Workspace */}
        <div className="mt-8 overflow-hidden rounded-3xl emerald-card-elevated">
          {/* Console Header Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ivory/12 bg-emerald-deep/60 px-6 py-5 sm:px-8">
            <div className="flex items-center gap-3.5">
              <div className="amber-tile flex h-11 w-11 shrink-0 items-center justify-center rounded-xl">
                <Diamond className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold">
                  {careerOs.workspaceLabel}
                </p>
                <h3 className="font-display text-lg sm:text-xl font-bold text-ivory">
                  {careerOs.workspaceTitle}
                </h3>
              </div>
            </div>
            <span className="rounded-full border border-gold/30 bg-emerald-deep px-3.5 py-1 font-slab text-xs font-bold text-gold">
              0{selected + 1} / 0{careerOs.moves.length}
            </span>
          </div>

          <div className="grid lg:grid-cols-[290px_1fr]">
            {/* Left Tab Rail */}
            <div
              role="tablist"
              aria-label={careerOs.workspaceLabel}
              className="grid grid-cols-2 gap-2 border-b border-ivory/12 bg-emerald-deep/40 p-4 sm:p-5 lg:grid-cols-1 lg:border-r lg:border-b-0"
            >
              {careerOs.moves.map((item, index) => {
                const Icon = moveIcons[index] ?? Compass;
                const active = selected === index;
                return (
                  <button
                    key={item.label}
                    ref={(el) => {
                      tabRefs.current[index] = el;
                    }}
                    id={`${idPrefix}-tab-${index}`}
                    role="tab"
                    type="button"
                    aria-selected={active}
                    aria-controls={`${idPrefix}-panel-${index}`}
                    tabIndex={active ? 0 : -1}
                    onClick={() => setSelected(index)}
                    onKeyDown={(e) => onTabKeyDown(e, index)}
                    className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-3 text-left text-xs sm:text-sm font-semibold transition-all ${
                      active
                        ? "pill-ivory border-ivory shadow-lg"
                        : "border-ivory/12 bg-emerald-deep/65 text-soft hover:border-gold/40 hover:text-ivory"
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 ${active ? "text-gold-deep" : "text-gold"}`}
                      aria-hidden="true"
                    />
                    <span className="min-w-0 flex-1">{item.label}</span>
                    <ArrowRight
                      className={`hidden h-4 w-4 shrink-0 lg:block ${
                        active ? "text-ivory-foreground" : "text-muted-foreground"
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>

            {/* Right Active Move Panel */}
            <motion.div
              key={move.label}
              id={panelId}
              role="tabpanel"
              aria-labelledby={selectedTabId}
              aria-live="polite"
              aria-atomic="true"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="flex flex-col justify-between p-6 sm:p-8 lg:p-10"
            >
              <div>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-ivory">
                  {move.title}
                </h3>
                <p className="mt-2 text-sm sm:text-base leading-relaxed text-muted-foreground">
                  {move.description}
                </p>

                <p className="mt-7 text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
                  {careerOs.planLabel}
                </p>
                <ul className="mt-3.5 space-y-3">
                  {move.actions.map((action) => (
                    <li
                      key={action}
                      className="flex items-start gap-3 rounded-xl border border-ivory/10 bg-emerald-deep/60 p-3.5 text-sm text-ivory/95"
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-emerald-deep text-gold">
                        <Check className="h-3 w-3" aria-hidden="true" />
                      </span>
                      <span>{action}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 grid gap-4 border-t border-ivory/12 pt-6 sm:grid-cols-2">
                <div className="rounded-2xl border border-gold/25 bg-emerald-deep/75 p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold">
                    {careerOs.outcomeLabel}
                  </p>
                  <p className="mt-1.5 text-sm font-medium text-ivory">{move.outcome}</p>
                </div>
                <div className="rounded-2xl border border-ivory/12 bg-emerald-deep/55 p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold">
                    {careerOs.supportLabel}
                  </p>
                  <p className="mt-1.5 text-sm font-medium text-soft">{move.support}</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Closing Bar */}
        <div className="mt-6 flex flex-col items-start justify-between gap-5 rounded-2xl emerald-card p-6 sm:flex-row sm:items-center sm:p-7">
          <div>
            <h3 className="font-display text-xl font-bold text-ivory">{careerOs.closingTitle}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{careerOs.closingText}</p>
          </div>
          <button
            type="button"
            onClick={scrollToVoucher}
            className="group inline-flex min-h-12 shrink-0 cursor-pointer items-center gap-2 rounded-full pill-ivory px-6 py-3 text-sm font-bold transition-transform hover:scale-[1.02]"
          >
            <span>{careerOs.cta.replace(" →", "")}</span>
            <ArrowRight
              className="h-4 w-4 text-gold-deep transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </section>
  );
}
