import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  BookmarkSimple,
  ChatText,
  CheckCircle as CheckCircle2,
  Circle,
  RocketLaunch,
  Trash as Trash2,
} from "@phosphor-icons/react";
import { toast } from "sonner";
import {
  formatInrCompact,
  MOONLIGHT_CATEGORY_META,
  type MoonlightOpportunity,
} from "@bluechip/shared/moonlight";
import { Button } from "@/components/ui/button";
import { toggleMoonlightSprintStep, toggleSaveOpportunity } from "@/lib/moonlight.functions";

type Props = {
  opportunities: MoonlightOpportunity[];
  onOpenLaunchStudio: (opportunityId: string) => void;
  onOpenCoachChat: (opportunityId: string) => void;
  onSwitchToDiscover: () => void;
};

export function MoonlightTrackerView({
  opportunities,
  onOpenLaunchStudio,
  onOpenCoachChat,
  onSwitchToDiscover,
}: Props) {
  const qc = useQueryClient();
  const toggleStepFn = useServerFn(toggleMoonlightSprintStep);
  const toggleSaveFn = useServerFn(toggleSaveOpportunity);

  const savedPaths = opportunities.filter((o) => o.isSaved);

  const stepMut = useMutation({
    mutationFn: ({ opportunityId, stepId }: { opportunityId: string; stepId: string }) =>
      toggleStepFn({ data: { opportunityId, stepId } }),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["moonlight-workspace"] });
    },
    onError: (err: Error) => {
      toast.error(err.message || "Could not update sprint step.");
    },
  });

  const unsaveMut = useMutation({
    mutationFn: (opportunityId: string) =>
      toggleSaveFn({ data: { opportunityId, isSaved: false } }),
    onSuccess: async () => {
      toast.success("Removed pathway from Saved Paths");
      await qc.invalidateQueries({ queryKey: ["moonlight-workspace"] });
    },
    onError: (err: Error) => {
      toast.error(err.message || "Could not remove saved pathway.");
    },
  });

  if (savedPaths.length === 0) {
    return (
      <section className="bc-card rounded-xl p-10 text-center space-y-3">
        <BookmarkSimple className="size-8 text-gold mx-auto" aria-hidden="true" />
        <h2 className="font-display font-bold text-xl">No Saved Moonlight Pathways Yet</h2>
        <p className="text-sm text-muted-foreground max-w-md mx-auto">
          Bookmark one or two high-fit pathways from Opportunity Radar to unlock your 30-day
          first-client sprint checklist here.
        </p>
        <Button type="button" onClick={onSwitchToDiscover} className="mt-2 min-h-10">
          Browse Opportunity Radar
        </Button>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      {savedPaths.map((opp) => {
        const completedCount = opp.sprintSteps.filter((s) => s.completed).length;
        const totalCount = opp.sprintSteps.length;
        const pct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

        return (
          <article key={opp.id} className="bc-card rounded-xl p-6 space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="bc-eyebrow text-gold">
                    {MOONLIGHT_CATEGORY_META[opp.category].label}
                  </span>
                  <span className="text-xs text-muted-foreground tabular-nums">
                    · {formatInrCompact(opp.estMonthlyMinInr)}–
                    {formatInrCompact(opp.estMonthlyMaxInr)}/mo · {opp.hoursPerWeek} hrs/wk
                  </span>
                </div>
                <h2 className="font-display font-bold text-xl text-foreground">{opp.title}</h2>
                <p className="text-xs text-muted-foreground">{opp.tagline}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <Button
                  type="button"
                  size="sm"
                  onClick={() => onOpenLaunchStudio(opp.id)}
                  className="min-h-9"
                >
                  <RocketLaunch className="size-3.5 mr-1.5" aria-hidden="true" />
                  Launch Studio
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => onOpenCoachChat(opp.id)}
                  className="min-h-9"
                >
                  <ChatText className="size-3.5 mr-1.5" aria-hidden="true" />
                  Ask Coach
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={unsaveMut.isPending}
                  onClick={() => unsaveMut.mutate(opp.id)}
                  aria-label={`Remove ${opp.title} from Saved Paths`}
                  className="min-h-9 text-muted-foreground hover:text-rose-300"
                >
                  <Trash2 className="size-3.5" aria-hidden="true" />
                </Button>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-foreground">30-Day Launch Progress</span>
                <span className="text-gold font-bold tabular-nums">
                  {completedCount} / {totalCount} steps ({pct}%)
                </span>
              </div>
              <progress
                max={Math.max(1, totalCount)}
                value={completedCount}
                aria-label={`30-day launch progress for ${opp.title}: ${completedCount} of ${totalCount} steps completed`}
                className="w-full h-2 accent-gold"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {opp.sprintSteps.map((step) => (
                <button
                  key={step.id}
                  type="button"
                  disabled={stepMut.isPending}
                  aria-pressed={step.completed}
                  onClick={() => stepMut.mutate({ opportunityId: opp.id, stepId: step.id })}
                  className={`text-left rounded-xl border p-4 flex items-start gap-3 transition-colors cursor-pointer ${
                    step.completed
                      ? "bg-success/10 border-success/40"
                      : "bg-surface-elevated/60 border-border hover:border-border-control"
                  }`}
                >
                  {step.completed ? (
                    <CheckCircle2
                      className="size-5 text-emerald-400 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  ) : (
                    <Circle
                      className="size-5 text-muted-foreground shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  )}
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-gold">
                      Week {step.week}
                    </div>
                    <div
                      className={`text-sm font-semibold mt-0.5 ${
                        step.completed ? "line-through text-muted-foreground" : "text-foreground"
                      }`}
                    >
                      {step.title}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                      {step.detail}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </article>
        );
      })}
    </div>
  );
}
