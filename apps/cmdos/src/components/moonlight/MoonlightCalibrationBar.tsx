import { useEffect, useId, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  CaretDown,
  CaretUp,
  FloppyDisk as Save,
  CircleNotch as Loader2,
  SlidersHorizontal,
  Sparkle as Sparkles,
} from "@phosphor-icons/react";
import { toast } from "sonner";
import {
  formatInrCompact,
  MOONLIGHT_CATEGORIES,
  MOONLIGHT_CATEGORY_META,
  MOONLIGHT_VISIBILITY_META,
  MOONLIGHT_VISIBILITY_MODES,
  type MoonlightCalibration,
  type MoonlightCategory,
} from "@bluechip/shared/moonlight";
import { ProfileResumeCard } from "@/components/profile/ProfileResumeCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { saveMoonlightCalibration, type MoonlightWorkspaceData } from "@/lib/moonlight.functions";

type Props = {
  userId: string;
  workspace: MoonlightWorkspaceData;
};

export function MoonlightCalibrationBar({ userId, workspace }: Props) {
  const qc = useQueryClient();
  const saveCalFn = useServerFn(saveMoonlightCalibration);
  const [expanded, setExpanded] = useState(false);

  const [weeklyHours, setWeeklyHours] = useState(String(workspace.calibration.weeklyHours));
  const [monthlyTarget, setMonthlyTarget] = useState(
    workspace.calibration.monthlyTargetInr != null
      ? String(workspace.calibration.monthlyTargetInr)
      : "",
  );
  const [visibilityMode, setVisibilityMode] = useState(workspace.calibration.visibilityMode);
  const [dayJobConstraints, setDayJobConstraints] = useState(
    workspace.calibration.dayJobConstraints,
  );
  const [preferredFormats, setPreferredFormats] = useState<MoonlightCategory[]>(
    workspace.calibration.preferredFormats,
  );
  const [additionalNotes, setAdditionalNotes] = useState(workspace.calibration.additionalNotes);

  useEffect(() => {
    setWeeklyHours(String(workspace.calibration.weeklyHours));
    setMonthlyTarget(
      workspace.calibration.monthlyTargetInr != null
        ? String(workspace.calibration.monthlyTargetInr)
        : "",
    );
    setVisibilityMode(workspace.calibration.visibilityMode);
    setDayJobConstraints(workspace.calibration.dayJobConstraints);
    setPreferredFormats(workspace.calibration.preferredFormats);
    setAdditionalNotes(workspace.calibration.additionalNotes);
  }, [workspace.calibration]);

  const hoursId = useId();
  const targetId = useId();
  const visibilityId = useId();
  const constraintsId = useId();
  const notesId = useId();

  const saveMut = useMutation({
    mutationFn: () => {
      const parsedHours = Math.max(1, Math.min(60, Number(weeklyHours) || 5));
      const trimmedTarget = monthlyTarget.trim();
      const parsedTarget =
        trimmedTarget === "" ? null : Math.max(0, Math.round(Number(trimmedTarget) || 0));
      return saveCalFn({
        data: {
          weeklyHours: parsedHours,
          monthlyTargetInr: parsedTarget,
          visibilityMode,
          dayJobConstraints: dayJobConstraints.trim(),
          preferredFormats,
          additionalNotes: additionalNotes.trim(),
        },
      });
    },
    onSuccess: async () => {
      toast.success("Moonlight calibration saved");
      setExpanded(false);
      await qc.invalidateQueries({ queryKey: ["moonlight-workspace"] });
    },
    onError: (err: Error) => {
      toast.error(err.message || "Could not save calibration.");
    },
  });

  function toggleFormat(category: MoonlightCategory) {
    setPreferredFormats((prev) =>
      prev.includes(category) ? prev.filter((item) => item !== category) : [...prev, category],
    );
  }

  return (
    <section
      aria-labelledby="moonlight-context-heading"
      className="bc-card rounded-xl p-5 md:p-6 space-y-4"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="bc-eyebrow text-gold flex items-center gap-1.5">
            <Sparkles className="size-3.5" aria-hidden="true" />
            Unified Context Engine
          </div>
          <h2 id="moonlight-context-heading" className="font-display font-bold text-lg">
            Resume + CareerOS Signals + Calibration
          </h2>
          <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
            <span className="px-2.5 py-1 rounded-full bg-surface-elevated border border-border text-foreground font-medium">
              {workspace.profileSummary.jobTitle || "Add job title on Profile"}
              {workspace.profileSummary.industry ? ` · ${workspace.profileSummary.industry}` : ""}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-gold/10 border border-gold/30 text-gold font-semibold tabular-nums">
              CPI {workspace.profileSummary.cpiScore}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-surface-elevated border border-border text-muted-foreground tabular-nums">
              {workspace.profileSummary.proofsCount} Career Proofs
            </span>
            <span className="px-2.5 py-1 rounded-full bg-royal/15 border border-royal/30 text-royal-text font-medium">
              {workspace.calibration.weeklyHours} hrs/wk ·{" "}
              {workspace.calibration.monthlyTargetInr != null
                ? `${formatInrCompact(workspace.calibration.monthlyTargetInr)}/mo goal`
                : "Target flexible"}{" "}
              · {MOONLIGHT_VISIBILITY_META[workspace.calibration.visibilityMode].label}
            </span>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          aria-expanded={expanded}
          onClick={() => setExpanded((prev) => !prev)}
          className="min-h-10 shrink-0 self-start lg:self-center"
        >
          <SlidersHorizontal className="size-4 mr-2" aria-hidden="true" />
          Calibrate Constraints
          {expanded ? (
            <CaretUp className="size-4 ml-2" aria-hidden="true" />
          ) : (
            <CaretDown className="size-4 ml-2" aria-hidden="true" />
          )}
        </Button>
      </div>

      <ProfileResumeCard userId={userId} variant="compact" />

      {expanded && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveMut.mutate();
          }}
          className="pt-4 border-t border-border space-y-5"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor={hoursId}>Weekly spare hours (1–60)</Label>
              <Input
                id={hoursId}
                type="number"
                min={1}
                max={60}
                value={weeklyHours}
                onChange={(e) => setWeeklyHours(e.target.value)}
                className="min-h-10"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={targetId}>Monthly side-income target (₹ optional)</Label>
              <Input
                id={targetId}
                type="number"
                min={0}
                placeholder="e.g. 75000"
                value={monthlyTarget}
                onChange={(e) => setMonthlyTarget(e.target.value)}
                className="min-h-10"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={visibilityId}>Visibility preference</Label>
              <select
                id={visibilityId}
                value={visibilityMode}
                onChange={(e) =>
                  setVisibilityMode(e.target.value as MoonlightCalibration["visibilityMode"])
                }
                className="w-full min-h-10 rounded-lg border border-border-control bg-input px-3 py-2 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-gold"
              >
                {MOONLIGHT_VISIBILITY_MODES.map((mode) => (
                  <option key={mode} value={mode}>
                    {MOONLIGHT_VISIBILITY_META[mode].label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Preferred moonlighting formats (optional)
            </div>
            <div className="flex flex-wrap gap-2">
              {MOONLIGHT_CATEGORIES.map((category) => {
                const selected = preferredFormats.includes(category);
                return (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleFormat(category)}
                    className={`min-h-9 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                      selected
                        ? "bg-gold/15 border-gold text-gold"
                        : "bg-surface-elevated border-border text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {MOONLIGHT_CATEGORY_META[category].label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor={constraintsId}>Day-job / NDA / conflict boundaries</Label>
              <Textarea
                id={constraintsId}
                rows={2}
                maxLength={600}
                placeholder="e.g., No direct fintech competitors; avoid public posting with company name"
                value={dayJobConstraints}
                onChange={(e) => setDayJobConstraints(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={notesId}>Other helpful context (interests, assets, network)</Label>
              <Textarea
                id={notesId}
                rows={2}
                maxLength={800}
                placeholder="e.g., Comfortable teaching weekend cohorts; strong founder network in Bengaluru"
                value={additionalNotes}
                onChange={(e) => setAdditionalNotes(e.target.value)}
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3">
            <Button type="button" variant="ghost" onClick={() => setExpanded(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saveMut.isPending} className="min-h-10 px-5">
              {saveMut.isPending ? (
                <Loader2 className="size-4 mr-2 animate-spin" aria-hidden="true" />
              ) : (
                <Save className="size-4 mr-2" aria-hidden="true" />
              )}
              Save Calibration
            </Button>
          </div>
        </form>
      )}
    </section>
  );
}
