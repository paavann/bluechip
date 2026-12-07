import { useCallback, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  Sparkle as Sparkles,
  type Icon as LucideIcon,
  ArrowUpRight,
  Target,
  Broadcast as Radio,
  Medal as Award,
  Money as Banknote,
  CheckCircle as CheckCircle2,
  Pulse as Activity,
  CircleNotch as Loader2,
} from "@phosphor-icons/react";
import { toast } from "sonner";
import { BRIEFING_ACTION_METADATA, type BriefingActionTarget } from "@bluechip/shared/briefings";
import { useMe } from "@/components/layout/AppShell";
import { completeMission } from "@/lib/me.functions";
import { getDailyBriefing } from "@/lib/briefings.functions";
import { TodaysBrief } from "@/components/dashboard/TodaysBrief";
import { EngineModal } from "@/components/engines/EngineModal";
import {
  CareerExecutionEngine,
  type CommandCenterModalRequest,
} from "@/components/dashboard/CareerExecutionEngine";
import { Skeleton } from "@/components/ui/skeleton";
import type { PillarKey } from "@bluechip/shared/engines";

export const Route = createFileRoute("/_authenticated/")({
  head: () => ({
    meta: [
      { title: "Command Center — Bluechip CareerOS™" },
      {
        name: "description",
        content:
          "Your Career Freedom Command Center. Track your Career Power Index, missions, and growth opportunities.",
      },
      { property: "og:title", content: "Command Center — Bluechip CareerOS™" },
      {
        property: "og:description",
        content:
          "Set your North Star, complete the next right actions, and see your career progress.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

const SCORE_KEYS = [
  { letter: "C", name: "Clarity", key: "clarity", tone: "electric" },
  { letter: "A", name: "Authority", key: "authority", tone: "electric" },
  { letter: "R", name: "Reach", key: "reach", tone: "purple" },
  { letter: "E", name: "Evidence", key: "evidence", tone: "electric" },
  { letter: "E", name: "Energy", key: "energy", tone: "electric" },
  { letter: "R", name: "Revenue", key: "revenue", tone: "purple" },
] as const;

const tools: Array<{
  slug: string;
  letter: string;
  domain: string;
  name: string;
  icon: LucideIcon;
  key: keyof typeof SCORE_FALLBACK;
  desc: string;
  featured?: boolean;
}> = [
  {
    slug: "clarity",
    letter: "C",
    domain: "Clarity",
    name: "Career Identity Scanner™",
    icon: Target,
    key: "clarity",
    desc: "Map your career DNA and surface your highest-value roles.",
  },
  {
    slug: "authority",
    letter: "A",
    domain: "Authority",
    name: "Authority Builder Engine™",
    icon: Sparkles,
    key: "authority",
    desc: "Position yourself as a pre-eminent expert in your field.",
  },
  {
    slug: "reach",
    letter: "R",
    domain: "Reach",
    name: "Visibility Amplifier™",
    icon: Radio,
    key: "reach",
    desc: "Become magnetically discoverable to elite recruiters.",
    featured: true,
  },
  {
    slug: "evidence",
    letter: "E",
    domain: "Evidence",
    name: "Proof-of-Impact Builder™",
    icon: Award,
    key: "evidence",
    desc: "Quantify business impact for senior roles.",
  },
  {
    slug: "energy",
    letter: "E",
    domain: "Energy",
    name: "Executive Presence Analyzer™",
    icon: Activity,
    key: "energy",
    desc: "Refine your executive aura and leadership communication.",
  },
  {
    slug: "revenue",
    letter: "R",
    domain: "Revenue",
    name: "Salary Intelligence Engine™",
    icon: Banknote,
    key: "revenue",
    desc: "Benchmark comp and master high-stakes negotiation.",
  },
];
const SCORE_FALLBACK = { clarity: 0, authority: 0, reach: 0, evidence: 0, energy: 0, revenue: 0 };

const journey = [
  { name: "Challenger" },
  { name: "Brand Architect" },
  { name: "Opportunity Magnet" },
  { name: "Career Closer" },
  { name: "Leadership Catalyst" },
  { name: "Freedom Creator" },
] as const;

function Dashboard() {
  const { data, isLoading } = useMe();
  const qc = useQueryClient();
  const complete = useServerFn(completeMission);
  const fetchBriefing = useServerFn(getDailyBriefing);
  const [openEngine, setOpenEngine] = useState<PillarKey | null>(null);
  const [modalRequest, setModalRequest] = useState<CommandCenterModalRequest | null>(null);

  const briefingQueryKey = [
    "daily-briefing",
    data?.profile.id ?? null,
    Boolean(data?.profile.onboarding_completed),
  ] as const;

  const briefingQuery = useQuery({
    queryKey: briefingQueryKey,
    queryFn: () => fetchBriefing(),
    enabled: Boolean(data?.profile.id),
    staleTime: 5 * 60_000,
    retry: 1,
  });

  const clearModalRequest = useCallback(() => {
    setModalRequest(null);
  }, []);

  const handleBriefingAction = useCallback((target: Exclude<BriefingActionTarget, "none">) => {
    const meta = BRIEFING_ACTION_METADATA[target];
    if (meta.kind === "engine") {
      setOpenEngine(meta.pillar as PillarKey);
    } else if (meta.kind === "modal") {
      setModalRequest({ modal: meta.modal, nonce: Date.now() });
    }
  }, []);

  const onSuccess = (res: { alreadyDone?: boolean }) => {
    if (res.alreadyDone) toast.info("Already done today");
    else toast.success("Mission completed — habit consistency logged");
    qc.invalidateQueries({ queryKey: ["me"] });
  };
  const onError = (e: unknown) => toast.error(e instanceof Error ? e.message : "Failed");

  const mut = useMutation({
    mutationFn: (id: string) => complete({ data: { userMissionId: id } }),
    onSuccess,
    onError,
  });
  if (isLoading || !data) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-20 grid place-items-center">
        <Loader2 className="size-5 animate-spin" />
      </div>
    );
  }

  const p = data.profile;
  const s = data.scores;
  const currentLevelIdx = Math.min(journey.length - 1, Math.max(0, p.level - 1));
  const progressPct = (currentLevelIdx / (journey.length - 1)) * 100;

  // Weakest pillar
  const pillars = [
    { key: "clarity", label: "Clarity" },
    { key: "authority", label: "Authority" },
    { key: "reach", label: "Reach" },
    { key: "evidence", label: "Evidence" },
    { key: "energy", label: "Energy" },
    { key: "revenue", label: "Revenue" },
  ] as const;
  const weakest = pillars.reduce((min, x) => (s[x.key] < s[min.key] ? x : min), pillars[0]);

  // Timeline math
  const WEEKS: Record<string, number> = { "3 months": 13, "6 months": 26, "12 months": 52 };
  const totalWeeks = p.target_timeline ? (WEEKS[p.target_timeline] ?? 0) : 0;
  const startedAt = p.created_at ? new Date(p.created_at).getTime() : Date.now();
  const weeksElapsed = Math.floor((Date.now() - startedAt) / (7 * 86_400_000));
  const weeksLeft = Math.max(0, totalWeeks - weeksElapsed);

  // Personalized strategist insight (2 lines)
  const goalLabel = p.primary_goal ?? "your goal";
  const goalLowercase = goalLabel.toLowerCase();
  const authoritySignal = p.headline?.trim()
    ? `your ${p.headline.trim()} is your authority signal`
    : `your experience is your authority signal — name it`;
  const pillarAction: Record<string, string> = {
    clarity: "rewrite your headline to name your niche outcome",
    authority: "ship one POV post that names a contrarian truth in your field",
    reach: "publish one LinkedIn post today",
    evidence: "quantify one win from this quarter with a hard number",
    energy: "block 25 minutes of distraction-free deep work today",
    revenue: "pull 3 comp benchmarks for your target role",
  };
  const line1 =
    totalWeeks > 0
      ? `Your ${weakest.label} is at ${s[weakest.key]}. You have ${weeksLeft} weeks to ${goalLowercase}.`
      : `Your ${weakest.label} is at ${s[weakest.key]}. Lock a target timeline to pace your push to ${goalLowercase}.`;
  const line2 = `Start with: ${pillarAction[weakest.key]} — ${authoritySignal}.`;

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 pb-16 space-y-10">
      <section className="animate-slide-up">
        <p className="bc-eyebrow text-gold mb-3">
          Intelligence Briefing ·{" "}
          {new Date().toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
          })}
        </p>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-display font-bold tracking-tight flex flex-wrap items-center gap-3 min-w-0">
          <span className="min-w-0 max-w-full break-words">
            Welcome back, {p.first_name?.trim() || p.display_name?.split(" ")[0] || "Operator"}.
          </span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-gold/15 border border-gold/40 bc-eyebrow text-gold">
            BlueChip Member
          </span>
        </h1>
        <TodaysBrief
          data={data}
          briefing={briefingQuery.data}
          isLoading={briefingQuery.isLoading}
          isError={briefingQuery.isError}
          onRetry={() => briefingQuery.refetch()}
          onAction={handleBriefingAction}
        />
      </section>

      <CareerExecutionEngine
        data={data}
        openEngine={setOpenEngine}
        modalRequest={modalRequest}
        onModalRequestHandled={clearModalRequest}
      />

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-slide-up [animation-delay:100ms]">
        <div className="lg:col-span-8 bc-card rounded-xl p-6 sm:p-8 relative overflow-hidden">
          <div className="relative flex flex-col md:flex-row items-start md:items-end justify-between gap-8">
            <div>
              <div className="bc-eyebrow text-muted-foreground flex items-center gap-2">
                Career Power Index™
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-royal/20 border border-royal/40 text-royal-text text-[10px] font-semibold tracking-wider">
                  <span className="size-1.5 rounded-full bg-success" aria-hidden="true" /> LIVE
                </span>
              </div>
              <div className="flex items-baseline gap-3 mt-2">
                <span className="font-display font-bold text-6xl sm:text-7xl md:text-8xl tracking-tight text-gold tabular-nums">
                  {p.cpi_score}
                </span>
                <span className="text-royal-text font-semibold text-sm">
                  {p.xp.toLocaleString()} XP
                </span>
              </div>
            </div>
            <div className="bg-gold/10 border border-gold/30 rounded-xl px-4 py-3">
              <div className="bc-eyebrow text-gold">Membership</div>
              <div className="font-display font-bold text-lg">BlueChip Member</div>
            </div>
          </div>

          <div className="relative mt-10 grid grid-cols-2 md:grid-cols-3 gap-x-8 gap-y-6">
            {SCORE_KEYS.map((sk) => {
              const v = s[sk.key];
              return (
                <button
                  key={sk.name}
                  onClick={() => setOpenEngine(sk.key as PillarKey)}
                  className="text-left space-y-2 group cursor-pointer"
                  title={`Open ${sk.name} engine`}
                >
                  <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.14em]">
                    <span className="text-muted-foreground group-hover:text-foreground transition-colors">
                      {sk.letter} · {sk.name}
                    </span>
                    <span className="text-foreground font-semibold">{v}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${sk.tone === "purple" ? "bg-gold" : "bg-royal"}`}
                      style={{
                        width: `${v}%`,
                        boxShadow: sk.tone === "purple" ? "0 0 12px var(--purple)" : "none",
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-4 space-y-6">
          <div className="bc-card-elevated rounded-xl p-6 border-gold/45 relative overflow-hidden">
            <div className="relative">
              <div className="bc-eyebrow text-gold flex items-center gap-2">
                <Sparkles className="size-3" aria-hidden="true" /> AI Strategist
              </div>
              {briefingQuery.isLoading && !briefingQuery.data ? (
                <div className="mt-3 space-y-2.5">
                  <Skeleton className="h-5 w-full motion-reduce:animate-none" />
                  <Skeleton className="h-4 w-5/6 motion-reduce:animate-none" />
                </div>
              ) : (
                <>
                  <p className="text-base font-display font-semibold leading-snug mt-3 text-foreground">
                    {briefingQuery.data?.kind === "ready"
                      ? briefingQuery.data.payload.strategistHeadline
                      : line1}
                  </p>
                  <p className="text-sm leading-snug mt-2 text-muted-foreground">
                    {briefingQuery.data?.kind === "ready"
                      ? briefingQuery.data.payload.strategistNextStep
                      : line2}
                  </p>
                </>
              )}
              <Link
                to="/ai/$slug"
                params={{ slug: "career-strategist" }}
                className="bc-btn-motion bc-btn-gold mt-6 inline-flex w-full items-center justify-center py-2.5 rounded-lg font-semibold text-sm text-center"
              >
                Open AI Strategist →
              </Link>
            </div>
          </div>

          <div className="bc-card rounded-xl p-6">
            <h3 className="text-sm font-semibold">Mission library</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Explore additional daily missions after completing this week's three priorities.
            </p>
            <Link
              to="/missions"
              className="mt-5 inline-flex items-center gap-1 bc-eyebrow text-gold hover:underline"
            >
              All missions <ArrowUpRight className="size-3" />
            </Link>
          </div>
        </div>
      </section>

      <section className="animate-slide-up [animation-delay:200ms]">
        <div className="flex items-center justify-between mb-6">
          <h2 className="bc-eyebrow text-muted-foreground">Career Evolution Roadmap</h2>
          <Link
            to="/journey"
            className="text-xs font-medium text-royal-text flex items-center gap-1 hover:gap-2 transition-all"
          >
            View full journey <ArrowUpRight className="size-3" />
          </Link>
        </div>
        <div className="bc-card rounded-xl px-6 py-8 sm:py-10">
          <div className="relative flex items-center justify-between">
            <div className="absolute left-0 right-0 top-5 h-px bg-border" />
            <div
              className="absolute left-0 top-5 h-px bg-gold"
              style={{ width: `${progressPct}%` }}
            />
            {journey.map((lvl, i) => {
              const active = i === currentLevelIdx;
              const done = i < currentLevelIdx;
              return (
                <div
                  key={lvl.name}
                  className="relative z-10 flex flex-col items-center gap-3 flex-1"
                >
                  <div
                    className={`size-10 rounded-full grid place-items-center text-xs font-bold tabular-nums transition-colors
                    ${
                      active
                        ? "bg-gold text-primary-foreground ring-4 ring-background"
                        : done
                          ? "bg-royal text-white ring-4 ring-background"
                          : "bg-secondary text-muted-foreground ring-4 ring-background opacity-70"
                    }`}
                  >
                    {done ? <CheckCircle2 className="size-5" /> : `L${i + 1}`}
                  </div>
                  <div className="text-center">
                    <div
                      className={`text-xs font-semibold ${active ? "text-gold" : done ? "text-foreground" : "text-muted-foreground"}`}
                    >
                      {lvl.name}
                    </div>
                    <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground/80 mt-0.5">
                      {active ? "current" : done ? "complete" : "locked"}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="animate-slide-up [animation-delay:300ms]">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-display font-bold tracking-tight">
              C.A.R.E.E.R.™ Tool Ecosystem
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              Six engines powering your transformation.
            </p>
          </div>
          <Link
            to="/tools"
            className="text-xs font-medium text-royal-text flex items-center gap-1 hover:gap-2 transition-all"
          >
            All modules <ArrowUpRight className="size-3" />
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {tools.map((t) => {
            const Icon = t.icon;
            const score = s[t.key];
            return (
              <button
                key={t.slug}
                onClick={() => setOpenEngine(t.key as PillarKey)}
                className={`group bc-btn-motion cursor-pointer text-left rounded-xl p-6 border transition-colors flex flex-col h-full
                  ${
                    t.featured
                      ? "bc-card-elevated border-gold/45 hover:border-gold"
                      : "bc-card hover:border-border-control"
                  }`}
              >
                <div className="flex justify-between items-start mb-6">
                  <div className="flex items-center gap-2">
                    <div
                      className={`size-9 rounded-lg grid place-items-center ${t.featured ? "bg-gold/15 border border-gold/35" : "bg-royal/15 border border-royal/30"}`}
                    >
                      <Icon className={`size-4 ${t.featured ? "text-gold" : "text-royal-text"}`} />
                    </div>
                    <div className="bc-eyebrow text-muted-foreground">
                      {t.letter} · {t.domain}
                    </div>
                  </div>
                  <div
                    className={`font-display font-bold text-2xl tabular-nums ${t.featured ? "text-gold" : "text-royal-text"}`}
                  >
                    {score}
                  </div>
                </div>
                <h3 className="font-display font-bold text-lg leading-tight">{t.name}</h3>
                <p className="text-sm text-muted-foreground mt-2 flex-1">{t.desc}</p>
                <div className="mt-5 bc-eyebrow flex items-center gap-1.5 text-gold group-hover:gap-2 transition-all">
                  Open engine{" "}
                  <ArrowUpRight className="size-3 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <EngineModal
        pillar={openEngine}
        currentScore={openEngine ? s[openEngine] : 0}
        onClose={() => setOpenEngine(null)}
      />
    </div>
  );
}
