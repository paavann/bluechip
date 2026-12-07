import { useId, useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  Briefcase,
  CheckFat as Check,
  Copy,
  CurrencyInr,
  FileText,
  CircleNotch as Loader2,
  PaperPlaneTilt,
  ShieldCheck,
  Sparkle as Sparkles,
  UsersThree,
  Warning as AlertTriangle,
} from "@phosphor-icons/react";
import { toast } from "sonner";
import {
  DAY_JOB_SAFETY_DISCLAIMER,
  formatInrCompact,
  MOONLIGHT_CATEGORY_META,
  MOONLIGHT_SERVICES,
  type BioCopyOutput,
  type IcpPlatformsOutput,
  type MoonlightOpportunity,
  type MoonlightRunnableServiceSlug,
  type MoonlightServiceRunRecord,
  type OfferBuilderOutput,
  type OutreachKitOutput,
  type RateModelerOutput,
  type SafetyPlannerOutput,
} from "@bluechip/shared/moonlight";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { runMoonlightService } from "@/lib/moonlight.functions";

type Props = {
  hasResume: boolean;
  opportunities: MoonlightOpportunity[];
  selectedOpportunityId: string | null;
  onSelectOpportunity: (id: string | null) => void;
  serviceRuns: MoonlightServiceRunRecord[];
};

type StudioSlug = Exclude<MoonlightRunnableServiceSlug, "skill_audit">;

const STUDIO_ICONS: Record<StudioSlug, typeof Briefcase> = {
  offer_builder: Briefcase,
  rate_modeler: CurrencyInr,
  bio_copy: FileText,
  icp_platforms: UsersThree,
  outreach_kit: PaperPlaneTilt,
  safety_planner: ShieldCheck,
};

export function MoonlightLaunchStudioView({
  hasResume,
  opportunities,
  selectedOpportunityId,
  onSelectOpportunity,
  serviceRuns,
}: Props) {
  const qc = useQueryClient();
  const runFn = useServerFn(runMoonlightService);

  const oppSelectId = useId();
  const focusInputId = useId();

  const [activeService, setActiveService] = useState<StudioSlug>("offer_builder");
  const [customFocus, setCustomFocus] = useState("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const studioServices = useMemo(
    () =>
      MOONLIGHT_SERVICES.filter(
        (s): s is (typeof MOONLIGHT_SERVICES)[number] & { slug: StudioSlug } =>
          s.slug !== "opportunity_radar" && s.slug !== "skill_audit" && s.slug !== "launch_tracker",
      ),
    [],
  );

  const runMut = useMutation({
    mutationFn: (slug: StudioSlug) =>
      runFn({
        data: {
          serviceSlug: slug,
          opportunityId: selectedOpportunityId,
          customFocus: customFocus.trim() || null,
        },
      }),
    onSuccess: async (run) => {
      const meta = MOONLIGHT_SERVICES.find((s) => s.slug === run.serviceSlug);
      toast.success(`${meta?.name ?? "Service"} generated`);
      await qc.invalidateQueries({ queryKey: ["moonlight-workspace"] });
    },
    onError: (err: Error) => {
      toast.error(err.message || "Could not run Moonlight service.");
    },
  });

  const latestRunForService = useMemo(() => {
    const exactMatch = serviceRuns.find(
      (r) =>
        r.serviceSlug === activeService &&
        (selectedOpportunityId
          ? r.opportunityId === selectedOpportunityId
          : r.opportunityId === null),
    );
    return exactMatch ?? serviceRuns.find((r) => r.serviceSlug === activeService) ?? null;
  }, [serviceRuns, activeService, selectedOpportunityId]);

  async function copyText(text: string, key: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1800);
    } catch {
      toast.error("Clipboard unavailable.");
    }
  }

  const activeMeta = studioServices.find((s) => s.slug === activeService)!;
  const activeOpportunity = opportunities.find((o) => o.id === selectedOpportunityId) ?? null;

  return (
    <div className="space-y-6">
      {/* Context Selector */}
      <div className="bc-card rounded-xl p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
        <div className="lg:col-span-5 space-y-1.5">
          <Label htmlFor={oppSelectId}>Target Moonlight Pathway</Label>
          <select
            id={oppSelectId}
            value={selectedOpportunityId ?? ""}
            onChange={(e) => onSelectOpportunity(e.target.value || null)}
            className="w-full min-h-10 rounded-lg border border-border-control bg-input px-3 py-2 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-gold"
          >
            <option value="">General Profile (No specific pathway)</option>
            {opportunities.map((opp) => (
              <option key={opp.id} value={opp.id}>
                {opp.title} ({MOONLIGHT_CATEGORY_META[opp.category].shortLabel})
                {opp.isSaved ? " ★" : ""}
              </option>
            ))}
          </select>
        </div>
        <div className="lg:col-span-5 space-y-1.5">
          <Label htmlFor={focusInputId}>Optional focus instruction for this service</Label>
          <Input
            id={focusInputId}
            placeholder="e.g., Target Series A SaaS CTOs or focus on 5 hrs/wk weekend delivery"
            value={customFocus}
            onChange={(e) => setCustomFocus(e.target.value)}
            maxLength={500}
            className="min-h-10"
          />
        </div>
        <div className="lg:col-span-2">
          <Button
            type="button"
            disabled={runMut.isPending || !hasResume}
            onClick={() => runMut.mutate(activeService)}
            className="w-full min-h-10"
          >
            {runMut.isPending ? (
              <Loader2 className="size-4 mr-1.5 animate-spin" aria-hidden="true" />
            ) : (
              <Sparkles className="size-4 mr-1.5" aria-hidden="true" />
            )}
            Run Tool
          </Button>
        </div>
      </div>

      {/* 6 Launch Studio Services Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {studioServices.map((svc, idx) => {
          const Icon = STUDIO_ICONS[svc.slug];
          const isSelected = activeService === svc.slug;
          const hasRun = serviceRuns.some((r) => r.serviceSlug === svc.slug);
          return (
            <button
              key={svc.slug}
              type="button"
              onClick={() => setActiveService(svc.slug)}
              className={`text-left rounded-xl border p-4 transition-colors cursor-pointer ${
                isSelected
                  ? "bg-royal/15 border-gold/60 text-foreground"
                  : "bg-surface-elevated/60 border-border hover:border-border-control text-muted-foreground hover:text-foreground"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-gold">
                  <Icon className="size-4" aria-hidden="true" />
                  Service {idx + 3}
                </div>
                {hasRun && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-success/15 border border-success/40 text-emerald-300 font-semibold">
                    Ready
                  </span>
                )}
              </div>
              <div className="font-display font-bold text-base text-foreground mt-2">
                {svc.name}
              </div>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{svc.tagline}</p>
            </button>
          );
        })}
      </div>

      {/* Active Service Output Panel */}
      <section
        aria-labelledby="active-studio-service-heading"
        className="bc-card rounded-xl p-6 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-4">
          <div>
            <div className="bc-eyebrow text-gold">
              {activeOpportunity ? `Pathway: ${activeOpportunity.title}` : "General Profile Run"}
            </div>
            <h3 id="active-studio-service-heading" className="font-display font-bold text-xl mt-1">
              {activeMeta.name}
            </h3>
          </div>
          <Button
            type="button"
            variant="secondary"
            disabled={runMut.isPending || !hasResume}
            onClick={() => runMut.mutate(activeService)}
            className="min-h-10 shrink-0"
          >
            {runMut.isPending ? (
              <>
                <Loader2 className="size-4 mr-2 animate-spin" aria-hidden="true" />
                Generating…
              </>
            ) : latestRunForService ? (
              "Regenerate"
            ) : (
              `Run ${activeMeta.name}`
            )}
          </Button>
        </div>

        {!hasResume ? (
          <p className="text-sm text-amber-200">
            Attach your Profile Resume above first to run Launch Studio services.
          </p>
        ) : !latestRunForService ? (
          <div className="py-10 text-center space-y-2">
            <p className="text-sm text-muted-foreground">
              No saved run yet for <strong>{activeMeta.name}</strong>. Click{" "}
              <strong>Run {activeMeta.name}</strong> to generate a tailored output from your resume
              and calibration.
            </p>
          </div>
        ) : (
          <ServiceOutputRenderer
            slug={activeService}
            payload={latestRunForService.outputPayload}
            copiedKey={copiedKey}
            onCopy={copyText}
          />
        )}
      </section>
    </div>
  );
}

function CopyButton({
  text,
  copyId,
  copiedKey,
  onCopy,
}: {
  text: string;
  copyId: string;
  copiedKey: string | null;
  onCopy: (text: string, key: string) => void;
}) {
  const copied = copiedKey === copyId;
  return (
    <Button
      type="button"
      size="sm"
      variant="ghost"
      onClick={() => onCopy(text, copyId)}
      className="h-8 px-2.5 text-xs"
    >
      {copied ? (
        <>
          <Check className="size-3.5 mr-1 text-emerald-400" aria-hidden="true" />
          Copied
        </>
      ) : (
        <>
          <Copy className="size-3.5 mr-1" aria-hidden="true" />
          Copy
        </>
      )}
    </Button>
  );
}

function ServiceOutputRenderer({
  slug,
  payload,
  copiedKey,
  onCopy,
}: {
  slug: StudioSlug;
  payload: Record<string, unknown>;
  copiedKey: string | null;
  onCopy: (text: string, key: string) => void;
}) {
  if (slug === "offer_builder") {
    const data = payload as unknown as OfferBuilderOutput;
    return (
      <div className="space-y-5">
        <div className="rounded-xl border border-gold/40 bg-gold/10 p-4 text-sm text-foreground">
          <strong className="text-gold">Positioning Hook:</strong> {data.positioningHook}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(data.tiers ?? []).map((tier, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-border bg-surface-elevated p-5 space-y-3"
            >
              <div className="bc-eyebrow text-royal-text">{tier.format}</div>
              <h4 className="font-display font-bold text-lg">{tier.tierName}</h4>
              <div className="font-display font-bold text-2xl text-gold">
                {tier.priceSuggestionInr}
              </div>
              <div className="text-xs text-muted-foreground">Turnaround: {tier.turnaround}</div>
              <ul className="space-y-1.5 text-xs text-foreground list-disc list-inside">
                {(tier.deliverables ?? []).map((del, dIdx) => (
                  <li key={dIdx}>{del}</li>
                ))}
              </ul>
              <p className="text-[11px] text-muted-foreground pt-2 border-t border-border">
                Best for: {tier.idealFor}
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (slug === "rate_modeler") {
    const data = payload as unknown as RateModelerOutput;
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-xl border border-border bg-surface-elevated p-4">
            <div className="bc-eyebrow text-muted-foreground">Hourly Anchor</div>
            <div className="font-display font-bold text-2xl text-gold mt-1">
              {formatInrCompact(data.recommendedHourlyInr)}/hr
            </div>
          </div>
          <div className="rounded-xl border border-border bg-surface-elevated p-4">
            <div className="bc-eyebrow text-muted-foreground">Starter Sprint</div>
            <div className="font-display font-bold text-2xl text-foreground mt-1">
              {formatInrCompact(data.recommendedSprintInr)}
            </div>
          </div>
          <div className="rounded-xl border border-border bg-surface-elevated p-4">
            <div className="bc-eyebrow text-muted-foreground">Monthly Retainer</div>
            <div className="font-display font-bold text-2xl text-emerald-300 mt-1">
              {formatInrCompact(data.recommendedRetainerInr)}/mo
            </div>
          </div>
        </div>
        <p className="text-sm text-foreground leading-relaxed">{data.monthlyMathSummary}</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(data.scenarios ?? []).map((sc, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-border bg-surface-elevated/60 p-4 space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-sm">{sc.label}</span>
                <span className="font-bold text-sm text-gold tabular-nums">
                  {formatInrCompact(sc.projectedMonthlyInr)}/mo
                </span>
              </div>
              <p className="text-xs text-muted-foreground">{sc.mixDescription}</p>
              <div className="text-[11px] text-royal-text">{sc.hoursPerWeek} hrs/week</div>
            </div>
          ))}
        </div>
        {data.pricingGuardrails?.length > 0 && (
          <ul className="space-y-1.5 text-xs text-muted-foreground list-disc list-inside">
            {data.pricingGuardrails.map((g, idx) => (
              <li key={idx}>{g}</li>
            ))}
          </ul>
        )}
      </div>
    );
  }

  if (slug === "bio_copy") {
    const data = payload as unknown as BioCopyOutput;
    return (
      <div className="space-y-4">
        <div className="rounded-xl border border-gold/40 bg-gold/10 p-4 flex items-start justify-between gap-3">
          <div className="text-sm">
            <span className="bc-eyebrow text-gold block mb-1">1-Line Positioning Pitch</span>
            {data.oneLinePitch}
          </div>
          <CopyButton
            text={data.oneLinePitch}
            copyId="bio-pitch"
            copiedKey={copiedKey}
            onCopy={onCopy}
          />
        </div>
        {(data.consultingBios ?? []).map((bio, idx) => (
          <div
            key={idx}
            className="rounded-xl border border-border bg-surface-elevated p-4 space-y-2"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-[0.12em] text-gold">
                {bio.label}
              </span>
              <CopyButton
                text={bio.copy}
                copyId={`bio-${idx}`}
                copiedKey={copiedKey}
                onCopy={onCopy}
              />
            </div>
            <p className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">
              {bio.copy}
            </p>
          </div>
        ))}
        <div className="rounded-xl border border-border bg-surface-elevated p-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-[0.12em] text-royal-text">
              LinkedIn Services Blurb
            </span>
            <CopyButton
              text={data.linkedinServicesBlurb}
              copyId="bio-li"
              copiedKey={copiedKey}
              onCopy={onCopy}
            />
          </div>
          <p className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">
            {data.linkedinServicesBlurb}
          </p>
        </div>
      </div>
    );
  }

  if (slug === "icp_platforms") {
    const data = payload as unknown as IcpPlatformsOutput;
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(data.idealBuyers ?? []).map((buyer, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-border bg-surface-elevated/60 p-4 space-y-1.5"
            >
              <div className="font-semibold text-sm text-foreground">{buyer.persona}</div>
              <div className="text-xs text-gold">{buyer.companyStage}</div>
              <p className="text-xs text-muted-foreground">Trigger: {buyer.painTrigger}</p>
              <p className="text-[11px] text-royal-text">Search cue: {buyer.searchFilterCue}</p>
            </div>
          ))}
        </div>
        <div className="space-y-2">
          <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-gold">
            Curated Platforms &amp; Communities
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {(data.recommendedPlatforms ?? []).map((plat, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-border bg-surface-elevated p-4 space-y-1.5"
              >
                <div className="font-bold text-sm text-foreground">{plat.platform}</div>
                <p className="text-xs text-muted-foreground">{plat.whyItFits}</p>
                <p className="text-[11px] text-emerald-300">Angle: {plat.profileAngle}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (slug === "outreach_kit") {
    const data = payload as unknown as OutreachKitOutput;
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-gold">
              Warm Network Scripts
            </h4>
            {(data.warmNetworkMessages ?? []).map((m, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-border bg-surface-elevated p-4 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold">{m.label}</span>
                  <CopyButton
                    text={m.message}
                    copyId={`warm-${idx}`}
                    copiedKey={copiedKey}
                    onCopy={onCopy}
                  />
                </div>
                <p className="text-xs text-foreground whitespace-pre-wrap leading-relaxed">
                  {m.message}
                </p>
              </div>
            ))}
          </div>
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-royal-text">
              Cold Outreach Scripts
            </h4>
            {(data.coldOutreachScripts ?? []).map((m, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-border bg-surface-elevated p-4 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold">{m.channel}</span>
                  <CopyButton
                    text={m.message}
                    copyId={`cold-${idx}`}
                    copiedKey={copiedKey}
                    onCopy={onCopy}
                  />
                </div>
                <p className="text-xs text-foreground whitespace-pre-wrap leading-relaxed">
                  {m.message}
                </p>
              </div>
            ))}
          </div>
        </div>

        {data.onePageSowOutline && (
          <div className="rounded-xl border border-gold/40 bg-surface-elevated p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="bc-eyebrow text-gold">1-Page SOW / Proposal Outline</span>
              <CopyButton
                text={`${data.onePageSowOutline.title}\n\n${data.onePageSowOutline.problemStatement}\n\nScope:\n${(data.onePageSowOutline.scopeBullets ?? []).map((b) => `- ${b}`).join("\n")}\n\nTerms: ${data.onePageSowOutline.timelineAndTerms}`}
                copyId="sow-outline"
                copiedKey={copiedKey}
                onCopy={onCopy}
              />
            </div>
            <h4 className="font-display font-bold text-base">{data.onePageSowOutline.title}</h4>
            <p className="text-xs text-muted-foreground">
              {data.onePageSowOutline.problemStatement}
            </p>
            <ul className="space-y-1 text-xs text-foreground list-disc list-inside">
              {(data.onePageSowOutline.scopeBullets ?? []).map((b, idx) => (
                <li key={idx}>{b}</li>
              ))}
            </ul>
            <p className="text-xs text-emerald-300">{data.onePageSowOutline.timelineAndTerms}</p>
          </div>
        )}
      </div>
    );
  }

  // safety_planner
  const data = payload as unknown as SafetyPlannerOutput;
  return (
    <div className="space-y-5">
      <div
        role="note"
        className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-200 flex items-start gap-2.5"
      >
        <AlertTriangle className="size-4 text-amber-300 shrink-0 mt-0.5" aria-hidden="true" />
        <span>{data.disclaimer || DAY_JOB_SAFETY_DISCLAIMER}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-3">
          <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-gold">
            Conflict &amp; Boundary Checklist (Risk: {data.overallRiskLevel})
          </h4>
          {(data.guardrailsChecklist ?? []).map((item, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-border bg-surface-elevated p-4 space-y-1"
            >
              <div className="font-semibold text-sm text-foreground">{item.area}</div>
              <div className="text-xs text-muted-foreground">{item.statusNote}</div>
              <div className="text-xs text-emerald-300">Action: {item.actionItem}</div>
            </div>
          ))}
        </div>

        <div className="space-y-3">
          <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-royal-text">
            Weekly Time-Blocking Plan
          </h4>
          {(data.weeklyTimeBlocks ?? []).map((block, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-border bg-surface-elevated p-4 space-y-1"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-sm text-foreground">{block.slot}</span>
                <span className="text-xs font-bold text-gold tabular-nums">{block.hours} hrs</span>
              </div>
              <p className="text-xs text-muted-foreground">{block.focus}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
