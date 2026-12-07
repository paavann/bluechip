import { Link } from "@tanstack/react-router";
import { ArrowUpRight, ArrowsClockwise, Compass, Lightbulb, Target } from "@phosphor-icons/react";
import {
  BRIEFING_ACTION_METADATA,
  type BriefingActionTarget,
  type BriefingResponse,
  type NormalizedBriefingAction,
} from "@bluechip/shared/briefings";
import { Skeleton } from "@/components/ui/skeleton";
import type { MeData } from "@/lib/me.functions";

const TIMELINE_WEEKS: Record<string, number> = {
  "3 months": 13,
  "6 months": 26,
  "12 months": 52,
};

function fallbackDayStats(profile: MeData["profile"]): {
  dayNumber: number;
  totalGoalDays: number | null;
} {
  const start = profile.created_at ? new Date(profile.created_at).getTime() : Date.now();
  const dayNumber = Math.max(1, Math.floor((Date.now() - start) / 86_400_000) + 1);
  const totalWeeks = profile.target_timeline ? (TIMELINE_WEEKS[profile.target_timeline] ?? 0) : 0;
  return {
    dayNumber,
    totalGoalDays: totalWeeks > 0 ? totalWeeks * 7 : null,
  };
}

type Props = {
  data: MeData;
  briefing: BriefingResponse | undefined;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  onAction: (target: Exclude<BriefingActionTarget, "none">) => void;
};

export function TodaysBrief({ data, briefing, isLoading, isError, onRetry, onAction }: Props) {
  const fallbackStats = fallbackDayStats(data.profile);
  const ready = briefing?.kind === "ready" ? briefing : null;
  const dayNumber = ready ? ready.dayNumber : fallbackStats.dayNumber;
  const totalGoalDays = ready ? ready.totalGoalDays : fallbackStats.totalGoalDays;

  const isOnboardingIncomplete =
    briefing?.kind === "onboarding_required" || !data.profile.onboarding_completed;

  return (
    <article
      className="bc-card mt-4 max-w-3xl rounded-xl overflow-hidden"
      aria-label="Today's Intelligence Briefing"
    >
      <div className="px-5 py-3 border-b border-border flex flex-wrap items-center justify-between gap-3 bg-surface-elevated">
        <div className="flex items-center gap-2">
          <span className="size-2 rounded-full bg-gold" aria-hidden="true" />
          <span className="bc-eyebrow text-gold">Today's Brief · from Deepa</span>
          {ready?.source === "fallback" && (
            <span className="text-[10px] font-semibold uppercase tracking-[0.12em] px-2 py-0.5 rounded bg-secondary text-muted-foreground">
              Signal fallback
            </span>
          )}
        </div>

        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground tabular-nums">
          Day {dayNumber}
          {totalGoalDays ? ` / ${totalGoalDays}` : ""}
        </span>
      </div>

      {isOnboardingIncomplete ? (
        <div className="px-5 py-6 text-sm text-muted-foreground">
          Complete your onboarding calibration to unlock your personalized daily intelligence
          briefing from Deepa.
        </div>
      ) : isLoading && !ready ? (
        <div className="divide-y divide-border/60">
          <progress aria-label="Generating today's intelligence briefing" className="sr-only" />
          {[0, 1, 2].map((row) => (
            <div key={row} className="px-5 py-4 flex gap-4">
              <Skeleton className="size-6 rounded-md shrink-0 mt-0.5 motion-reduce:animate-none" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3 w-28 motion-reduce:animate-none" />
                <Skeleton className="h-4 w-full max-w-xl motion-reduce:animate-none" />
              </div>
            </div>
          ))}
          <div className="px-5 py-3 bg-background/30 border-t border-border/60">
            <Skeleton className="h-3.5 w-72 motion-reduce:animate-none" />
          </div>
        </div>
      ) : isError && !ready ? (
        <div className="px-5 py-6 flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            Could not load today&apos;s intelligence briefing right now.
          </p>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 min-h-8 px-3 py-1.5 rounded-md border border-border bg-background/60 text-xs font-semibold text-foreground hover:border-border-control transition-colors cursor-pointer"
          >
            <ArrowsClockwise className="size-3.5" aria-hidden="true" />
            Try again
          </button>
        </div>
      ) : ready ? (
        <>
          <div className="divide-y divide-border/60">
            <BriefRow
              icon={<Target className="size-3.5 text-royal-text" aria-hidden="true" />}
              label="Focus today"
              body={ready.payload.focusToday}
              action={ready.payload.focusAction}
              onAction={onAction}
            />
            <BriefRow
              icon={<Compass className="size-3.5 text-gold" aria-hidden="true" />}
              label="Where you stand"
              body={ready.payload.whereYouStand}
            />
            <BriefRow
              icon={<Lightbulb className="size-3.5 text-gold" aria-hidden="true" />}
              label="Your edge this week"
              body={ready.payload.edgeThisWeek}
              action={ready.payload.edgeAction}
              onAction={onAction}
            />
          </div>

          <div className="px-5 py-3 bg-background/30 border-t border-border/60 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-muted-foreground italic">
              &ldquo;{ready.payload.closer}&rdquo;
            </p>
            {ready.source === "fallback" && (
              <span className="text-[11px] text-muted-foreground">
                Showing live telemetry summary while AI reconnects.
              </span>
            )}
          </div>
        </>
      ) : null}
    </article>
  );
}

function BriefRow({
  icon,
  label,
  body,
  action,
  onAction,
}: {
  icon: React.ReactNode;
  label: string;
  body: string;
  action?: NormalizedBriefingAction;
  onAction?: (target: Exclude<BriefingActionTarget, "none">) => void;
}) {
  return (
    <div className="px-5 py-4 flex gap-4">
      <div className="shrink-0 mt-0.5">
        <div className="size-6 rounded-md bg-background/60 border border-border grid place-items-center">
          {icon}
        </div>
      </div>
      <div className="min-w-0 flex-1">
        <div className="bc-eyebrow text-muted-foreground mb-1">{label}</div>
        <p className="text-sm leading-relaxed text-foreground">{body}</p>
        {action && action.target !== "none" && action.label && (
          <BriefActionControl target={action.target} label={action.label} onAction={onAction} />
        )}
      </div>
    </div>
  );
}

function BriefActionControl({
  target,
  label,
  onAction,
}: {
  target: Exclude<BriefingActionTarget, "none">;
  label: string;
  onAction?: (target: Exclude<BriefingActionTarget, "none">) => void;
}) {
  const meta = BRIEFING_ACTION_METADATA[target];
  const className =
    "mt-2.5 inline-flex items-center gap-1 min-h-6 text-xs font-semibold text-gold hover:underline cursor-pointer";

  if (meta.kind === "route") {
    if (meta.to === "/ai/$slug" && meta.params) {
      return (
        <Link to="/ai/$slug" params={meta.params} className={className}>
          {label}
          <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </Link>
      );
    }
    return (
      <Link
        to={meta.to as "/jobs" | "/missions" | "/courses" | "/resume-studio"}
        className={className}
      >
        {label}
        <ArrowUpRight className="size-3.5" aria-hidden="true" />
      </Link>
    );
  }

  return (
    <button type="button" onClick={() => onAction?.(target)} className={className}>
      {label}
      <ArrowUpRight className="size-3.5" aria-hidden="true" />
    </button>
  );
}
