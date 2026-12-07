import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  BookmarkSimple as Bookmark,
  ChatText,
  Clock,
  Compass,
  CircleNotch as Loader2,
  MagnifyingGlass,
  RocketLaunch,
  ShieldWarning,
  Sparkle as Sparkles,
} from "@phosphor-icons/react";
import { toast } from "sonner";
import {
  formatInrCompact,
  MOONLIGHT_CATEGORIES,
  MOONLIGHT_CATEGORY_META,
  type MoonlightCategory,
  type MoonlightConflictRisk,
  type MoonlightOpportunity,
  type MoonlightServiceRunRecord,
  type SkillAuditOutput,
} from "@bluechip/shared/moonlight";
import { Button } from "@/components/ui/button";
import {
  runMoonlightService,
  runOpportunityRadar,
  toggleSaveOpportunity,
} from "@/lib/moonlight.functions";

type Props = {
  hasResume: boolean;
  opportunities: MoonlightOpportunity[];
  latestSkillAudit: MoonlightServiceRunRecord | null;
  onOpenLaunchStudio: (opportunityId: string) => void;
  onOpenCoachChat: (opportunityId: string) => void;
};

const RISK_BADGE: Record<MoonlightConflictRisk, string> = {
  low: "bg-success/15 border-success/40 text-emerald-300",
  medium: "bg-amber-500/15 border-amber-500/40 text-amber-300",
  high: "bg-rose-500/15 border-rose-500/40 text-rose-300",
};

export function MoonlightDiscoverView({
  hasResume,
  opportunities,
  latestSkillAudit,
  onOpenLaunchStudio,
  onOpenCoachChat,
}: Props) {
  const qc = useQueryClient();
  const radarFn = useServerFn(runOpportunityRadar);
  const serviceFn = useServerFn(runMoonlightService);
  const saveFn = useServerFn(toggleSaveOpportunity);

  const [categoryFilter, setCategoryFilter] = useState<MoonlightCategory | "all">("all");
  const [riskFilter, setRiskFilter] = useState<MoonlightConflictRisk | "all">("all");

  const radarMut = useMutation({
    mutationFn: () => radarFn(),
    onSuccess: async (rows) => {
      toast.success(`Discovered ${rows.length} personalized Moonlight pathways`);
      await qc.invalidateQueries({ queryKey: ["moonlight-workspace"] });
    },
    onError: (err: Error) => {
      toast.error(err.message || "Could not run Opportunity Radar.");
    },
  });

  const auditMut = useMutation({
    mutationFn: () => serviceFn({ data: { serviceSlug: "skill_audit" } }),
    onSuccess: async () => {
      toast.success("Skill Monetization Audit complete");
      await qc.invalidateQueries({ queryKey: ["moonlight-workspace"] });
    },
    onError: (err: Error) => {
      toast.error(err.message || "Could not run Skill Monetization Audit.");
    },
  });

  const saveMut = useMutation({
    mutationFn: ({ opportunityId, isSaved }: { opportunityId: string; isSaved: boolean }) =>
      saveFn({ data: { opportunityId, isSaved } }),
    onSuccess: async (updated) => {
      toast.success(
        updated.isSaved ? `Saved "${updated.title}" to 30-Day Tracker` : `Removed from Saved Paths`,
      );
      await qc.invalidateQueries({ queryKey: ["moonlight-workspace"] });
    },
    onError: (err: Error) => {
      toast.error(err.message || "Could not update pathway bookmark.");
    },
  });

  const filteredOpportunities = useMemo(() => {
    return opportunities.filter((opp) => {
      if (categoryFilter !== "all" && opp.category !== categoryFilter) return false;
      if (riskFilter !== "all" && opp.conflictRisk !== riskFilter) return false;
      return true;
    });
  }, [opportunities, categoryFilter, riskFilter]);

  const skillAuditData = latestSkillAudit?.outputPayload as unknown as SkillAuditOutput | undefined;

  return (
    <div className="space-y-8">
      {/* Service 1: Opportunity Radar */}
      <section aria-labelledby="radar-heading" className="space-y-5">
        <div className="bc-card rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="bc-eyebrow text-gold flex items-center gap-1.5">
              <Compass className="size-3.5" aria-hidden="true" />
              Service 1 · Opportunity Radar
            </div>
            <h2 id="radar-heading" className="font-display font-bold text-2xl">
              Ways You Can Earn From Your Resume
            </h2>
            <p className="text-sm text-muted-foreground max-w-2xl">
              Generates 6–10 personalized moonlighting pathways across advisory, freelance
              consulting, coaching, audits, workshops, and digital assets using your saved Profile
              Resume, CPI, Proofs, and calibration. Saved pathways are always preserved.
            </p>
          </div>
          <Button
            type="button"
            disabled={!hasResume || radarMut.isPending}
            onClick={() => radarMut.mutate()}
            className="min-h-11 px-5 shrink-0"
          >
            {radarMut.isPending ? (
              <>
                <Loader2 className="size-4 mr-2 animate-spin" aria-hidden="true" />
                Scanning Opportunities…
              </>
            ) : (
              <>
                <Sparkles className="size-4 mr-2" aria-hidden="true" />
                {opportunities.length > 0
                  ? "Refresh Opportunity Radar"
                  : "Discover Side-Income Paths"}
              </>
            )}
          </Button>
        </div>

        {!hasResume && (
          <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-200">
            Attach your PDF resume in the bar above first to unlock personalized Opportunity Radar
            matching.
          </div>
        )}

        {opportunities.length > 0 && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by category">
              <button
                type="button"
                aria-pressed={categoryFilter === "all"}
                onClick={() => setCategoryFilter("all")}
                className={`min-h-8 px-3 py-1 rounded-full border text-xs font-medium cursor-pointer ${
                  categoryFilter === "all"
                    ? "bg-gold/15 border-gold text-gold"
                    : "bg-surface-elevated border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                All ({opportunities.length})
              </button>
              {MOONLIGHT_CATEGORIES.filter((cat) =>
                opportunities.some((o) => o.category === cat),
              ).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={categoryFilter === cat}
                  onClick={() => setCategoryFilter(cat)}
                  className={`min-h-8 px-3 py-1 rounded-full border text-xs font-medium cursor-pointer ${
                    categoryFilter === cat
                      ? "bg-gold/15 border-gold text-gold"
                      : "bg-surface-elevated border-border text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {MOONLIGHT_CATEGORY_META[cat].shortLabel}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-muted-foreground">Risk:</span>
              {(["all", "low", "medium", "high"] as const).map((risk) => (
                <button
                  key={risk}
                  type="button"
                  aria-pressed={riskFilter === risk}
                  onClick={() => setRiskFilter(risk)}
                  className={`min-h-8 px-2.5 py-1 rounded-md border capitalize cursor-pointer ${
                    riskFilter === risk
                      ? "bg-royal/15 border-royal/40 text-foreground"
                      : "border-border text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {risk}
                </button>
              ))}
            </div>
          </div>
        )}

        {filteredOpportunities.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredOpportunities.map((opp) => (
              <article
                key={opp.id}
                className={`bc-card rounded-xl p-6 flex flex-col justify-between gap-4 ${
                  opp.isSaved ? "border-gold/55" : ""
                }`}
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-royal/15 border border-royal/30 text-[11px] font-semibold uppercase tracking-[0.12em] text-royal-text">
                      {MOONLIGHT_CATEGORY_META[opp.category].label}
                    </span>
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full border text-[11px] font-semibold capitalize inline-flex items-center gap-1 ${RISK_BADGE[opp.conflictRisk]}`}
                      >
                        <ShieldWarning className="size-3" aria-hidden="true" />
                        {opp.conflictRisk} risk
                      </span>
                      {opp.isSaved && (
                        <span className="px-2 py-0.5 rounded-full bg-gold/15 border border-gold/40 text-[11px] font-semibold text-gold">
                          Saved
                        </span>
                      )}
                    </div>
                  </div>

                  <div>
                    <h3 className="font-display font-bold text-lg text-foreground leading-snug">
                      {opp.title}
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1">{opp.tagline}</p>
                  </div>

                  <div className="grid grid-cols-3 gap-2 rounded-lg bg-surface-elevated border border-border p-3 text-center">
                    <div>
                      <div className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                        Est. Monthly
                      </div>
                      <div className="text-xs sm:text-sm font-bold text-gold tabular-nums mt-0.5">
                        {formatInrCompact(opp.estMonthlyMinInr)}–
                        {formatInrCompact(opp.estMonthlyMaxInr)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                        Hourly Anchor
                      </div>
                      <div className="text-xs sm:text-sm font-bold text-foreground tabular-nums mt-0.5">
                        {formatInrCompact(opp.estHourlyInr)}/hr
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                        First Revenue
                      </div>
                      <div className="text-xs font-semibold text-foreground mt-0.5 inline-flex items-center gap-1">
                        <Clock className="size-3 text-royal-text" aria-hidden="true" />
                        {opp.timeToFirstRupee}
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-muted-foreground leading-relaxed">
                    <strong className="text-foreground">Why it fits you:</strong> {opp.fitRationale}
                  </p>

                  {opp.resumeSignals.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {opp.resumeSignals.map((sig, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 rounded-md bg-surface-elevated border border-border text-[11px] text-foreground/90"
                        >
                          {sig}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-border flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant={opp.isSaved ? "secondary" : "outline"}
                    disabled={saveMut.isPending}
                    onClick={() => saveMut.mutate({ opportunityId: opp.id, isSaved: !opp.isSaved })}
                    className="min-h-9"
                  >
                    <Bookmark className="size-3.5 mr-1.5" aria-hidden="true" />
                    {opp.isSaved ? "Saved" : "Save Path"}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => onOpenLaunchStudio(opp.id)}
                    className="min-h-9"
                  >
                    <RocketLaunch className="size-3.5 mr-1.5" aria-hidden="true" />
                    Build Offer &amp; Pitch
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => onOpenCoachChat(opp.id)}
                    className="min-h-9"
                  >
                    <ChatText className="size-3.5 mr-1.5" aria-hidden="true" />
                    Ask Coach
                  </Button>
                </div>
              </article>
            ))}
          </div>
        ) : opportunities.length > 0 ? (
          <div className="bc-card rounded-xl p-8 text-center text-sm text-muted-foreground">
            No opportunities match the active category/risk filters.
          </div>
        ) : null}
      </section>

      {/* Service 2: Skill Monetization Audit */}
      <section aria-labelledby="skill-audit-heading" className="bc-card rounded-xl p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="bc-eyebrow text-gold flex items-center gap-1.5">
              <MagnifyingGlass className="size-3.5" aria-hidden="true" />
              Service 2 · Skill Monetization Audit
            </div>
            <h2 id="skill-audit-heading" className="font-display font-bold text-xl">
              Highest-Value Skills &amp; Quick Monetization Gaps
            </h2>
            <p className="text-xs text-muted-foreground">
              Ranks which skills from your resume buyers pay most for today, plus quick weekend
              bridges for higher retainers.
            </p>
          </div>
          <Button
            type="button"
            variant="secondary"
            disabled={!hasResume || auditMut.isPending}
            onClick={() => auditMut.mutate()}
            className="min-h-10 shrink-0"
          >
            {auditMut.isPending ? (
              <>
                <Loader2 className="size-4 mr-2 animate-spin" aria-hidden="true" />
                Auditing Skills…
              </>
            ) : skillAuditData ? (
              "Re-run Skill Audit"
            ) : (
              "Run Skill Monetization Audit"
            )}
          </Button>
        </div>

        {skillAuditData && (
          <div className="space-y-5 pt-2 border-t border-border">
            <p className="text-sm text-foreground leading-relaxed">{skillAuditData.summary}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-gold">
                  Top Monetizable Skills
                </h3>
                {skillAuditData.topMonetizableSkills.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-border bg-surface-elevated/60 p-4 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-sm text-foreground">{item.skill}</span>
                      <span className="text-xs font-bold text-gold">{item.marketRateBand}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">{item.buyerNeed}</p>
                    <p className="text-[11px] text-emerald-300">Proof: {item.proofFromResume}</p>
                  </div>
                ))}
              </div>
              <div className="space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-royal-text">
                  Small Bridge Gaps For Higher Rates
                </h3>
                {skillAuditData.bridgeGaps.map((gap, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-border bg-surface-elevated/60 p-4 space-y-1.5"
                  >
                    <div className="font-semibold text-sm text-foreground">{gap.gap}</div>
                    <p className="text-xs text-muted-foreground">{gap.whyItUnlocksHigherPay}</p>
                    <p className="text-[11px] text-gold">Weekend fix: {gap.quickWeekendFix}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
