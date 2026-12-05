import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState, useEffect, useId, useRef, type ReactNode } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import ReactMarkdown from "react-markdown";
import {
  Plus,
  Briefcase,
  X,
  Warning as AlertTriangle,
  Sparkle as Sparkles,
  EnvelopeSimple as Mail,
  FileMagnifyingGlass as FileSearch,
  SealCheck as FileCheck2,
  DownloadSimple as Download,
  Trash as Trash2,
  ArrowSquareOut as ExternalLink,
  CalendarDots as CalendarClock,
  CaretRight as ChevronRight,
  Confetti as PartyPopper,
  CircleNotch as Loader2,
  MagicWand as Wand2,
  Info,
  CalendarBlank as Calendar,
  DotsSixVertical as GripVertical,
} from "@phosphor-icons/react";
import { toast } from "sonner";
import {
  CLOSED_OUTCOMES,
  detectSourceFromUrl,
  findDuplicateJobs,
  getFollowUpStatus,
  getJobSourceMeta,
  getJobStageLabel,
  isKnownWalledJobPortal,
  JOB_SOURCES,
  normalizeJobSource,
  toLocalDateIso,
  type FollowUpStatus,
} from "@bluechip/shared/jobs";
import { formatRewardFeedback } from "@bluechip/shared/rewards";
import {
  listJobs,
  createJob,
  updateJob,
  moveJobStage,
  addJobNote,
  deleteJob,
  extractJobFromUrl,
  aiPrepStage,
  aiAnalyzeJd,
  aiFollowUp,
  STAGES,
  STAGE_LABELS,
  type Job,
  type Stage,
} from "@/lib/jobs.functions";

export const Route = createFileRoute("/_authenticated/jobs")({
  head: () => ({ meta: [{ title: "Job Tracker — Bluechip CareerOS™" }] }),
  component: JobsPage,
});

const daysBetween = (iso: string) => Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);

const fmtCTC = (min: number | null, max: number | null) => {
  if (!min && !max) return "—";
  if (min && max) return `₹${min}–${max} LPA`;
  return `₹${min ?? max} LPA`;
};

function stageColor(days: number) {
  if (days >= 14) return "bg-red-500";
  if (days >= 7) return "bg-amber-400";
  return "bg-success";
}

function fmtFollowUpDate(isoDate: string) {
  const [y, m, d] = isoDate.slice(0, 10).split("-").map(Number);
  if (!y || !m || !d) return isoDate;
  return new Date(y, m - 1, d).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
}

function followUpBadgeMeta(
  status: FollowUpStatus,
  followUpDate: string | null,
): { label: string; className: string } | null {
  if (status === "none" || !followUpDate) return null;
  const formatted = fmtFollowUpDate(followUpDate);
  if (status === "overdue") {
    return {
      label: `Overdue · ${formatted}`,
      className: "bg-red-500/15 text-red-300 border-red-500/40",
    };
  }
  if (status === "today") {
    return {
      label: "Follow up today",
      className: "bg-amber-400/15 text-amber-300 border-amber-400/45",
    };
  }
  return {
    label: `Follow-up · ${formatted}`,
    className: "bg-success/15 text-success border-success/35",
  };
}

const FOLLOW_UP_SORT_RANK: Record<FollowUpStatus, number> = {
  overdue: 0,
  today: 1,
  upcoming: 2,
  none: 3,
};

function sortJobsForColumn(list: Job[], today: string): Job[] {
  return [...list].sort((a, b) => {
    const statusA = getFollowUpStatus(a.follow_up_date, a.stage, today);
    const statusB = getFollowUpStatus(b.follow_up_date, b.stage, today);
    const rankDiff = FOLLOW_UP_SORT_RANK[statusA] - FOLLOW_UP_SORT_RANK[statusB];
    if (rankDiff !== 0) return rankDiff;
    if (statusA === "overdue" || statusA === "upcoming") {
      const dateA = a.follow_up_date?.slice(0, 10) ?? "";
      const dateB = b.follow_up_date?.slice(0, 10) ?? "";
      if (dateA !== dateB) return dateA.localeCompare(dateB);
    }
    return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
  });
}

function JobsPage() {
  const qc = useQueryClient();
  const listFn = useServerFn(listJobs);
  const moveFn = useServerFn(moveJobStage);
  const { data: jobs = [], isLoading } = useQuery({
    queryKey: ["jobs"],
    queryFn: () => listFn(),
  });

  const [openNew, setOpenNew] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [celebration, setCelebration] = useState<{
    xp: number;
    coins: number;
    dailyCapReached: boolean;
  } | null>(null);
  const [mobileStage, setMobileStage] = useState<Stage>("saved");
  const [draggedJobId, setDraggedJobId] = useState<string | null>(null);
  const [dragOverStage, setDragOverStage] = useState<Stage | null>(null);
  const tabRefs = useRef<Partial<Record<Stage, HTMLButtonElement | null>>>({});

  const moveMut = useMutation({
    mutationFn: (v: { id: string; stage: Stage }) => moveFn({ data: v }),
    onMutate: async (vars) => {
      await qc.cancelQueries({ queryKey: ["jobs"] });
      const previous = qc.getQueryData<Job[]>(["jobs"]);
      const nowIso = new Date().toISOString();
      qc.setQueryData<Job[]>(["jobs"], (curr = []) =>
        curr.map((j) =>
          j.id === vars.id
            ? {
                ...j,
                stage: vars.stage,
                stage_entered_at: nowIso,
                updated_at: nowIso,
              }
            : j,
        ),
      );
      return { previous };
    },
    onSuccess: (res, vars) => {
      qc.invalidateQueries({ queryKey: ["jobs"] });
      qc.invalidateQueries({ queryKey: ["me"] });
      qc.invalidateQueries({ queryKey: ["transactions"] });
      qc.invalidateQueries({ queryKey: ["daily-reward-status"] });
      qc.invalidateQueries({ queryKey: ["profile-stats"] });
      if (res.xp > 0 || res.coins > 0 || res.daily_cap_reached) {
        const fb = formatRewardFeedback({
          actionLabel: STAGE_LABELS[vars.stage],
          xpAwarded: res.xp,
          coinsAwarded: res.coins,
          dailyCapReached: res.daily_cap_reached,
        });
        if (res.daily_cap_reached && res.xp === 0 && res.coins === 0) {
          toast.info(fb.title, fb.detail ? { description: fb.detail } : undefined);
        } else {
          toast.success(fb.title, fb.detail ? { description: fb.detail } : undefined);
        }
      } else {
        toast.success(`Moved to ${STAGE_LABELS[vars.stage]}`);
      }
      if (vars.stage === "offer") {
        setCelebration({
          xp: res.xp,
          coins: res.coins,
          dailyCapReached: res.daily_cap_reached,
        });
        setTimeout(() => setCelebration(null), 4000);
      }
    },
    onError: (e: unknown, _vars, ctx) => {
      if (ctx?.previous) qc.setQueryData(["jobs"], ctx.previous);
      toast.error(e instanceof Error ? e.message : "Failed");
    },
  });

  const today = toLocalDateIso();
  const jobsById = useMemo(() => new Map(jobs.map((j) => [j.id, j])), [jobs]);
  const draggedJob = draggedJobId ? (jobsById.get(draggedJobId) ?? null) : null;

  const handleMove = (id: string, stage: Stage) => {
    const existing = jobsById.get(id);
    if (!existing || existing.stage === stage) return;
    moveMut.mutate({ id, stage });
  };

  const selectMobileStage = (next: Stage, focusTab = false) => {
    setMobileStage(next);
    const el = tabRefs.current[next];
    if (el) {
      el.scrollIntoView({ block: "nearest", inline: "nearest" });
      if (focusTab) el.focus();
    }
  };

  const byStage = useMemo(() => {
    const grouped = Object.fromEntries(STAGES.map((s) => [s, [] as Job[]])) as Record<Stage, Job[]>;
    for (const j of jobs) grouped[j.stage]?.push(j);
    for (const s of STAGES) grouped[s] = sortJobsForColumn(grouped[s], today);
    return grouped;
  }, [jobs, today]);

  const active = jobs.filter((j) => j.stage !== "closed");
  const applied = jobs.filter((j) => ["applied", "interview", "offer"].includes(j.stage));
  const interviewed = jobs.filter((j) => ["interview", "offer"].includes(j.stage));
  const offers = jobs.filter((j) => j.stage === "offer");
  const interviewRate = applied.length
    ? Math.round((interviewed.length / applied.length) * 100)
    : 0;
  const offerRate = applied.length ? Math.round((offers.length / applied.length) * 100) : 0;
  const avgDays = (() => {
    if (!jobs.length) return 0;
    const total = jobs.reduce((s, j) => s + daysBetween(j.stage_entered_at), 0);
    return Math.round(total / jobs.length);
  })();

  const weekAgo = Date.now() - 7 * 86400000;
  const addedThisWeek = jobs.filter((j) => new Date(j.created_at).getTime() >= weekAgo).length;
  const movedThisWeek = jobs.filter(
    (j) => new Date(j.stage_entered_at).getTime() >= weekAgo,
  ).length;
  const followUpsDue = jobs.filter((j) => {
    const status = getFollowUpStatus(j.follow_up_date, j.stage, today);
    return status === "today" || status === "overdue";
  });
  const nextInterview = jobs
    .filter((j) => j.follow_up_date && j.stage === "interview")
    .sort((a, b) => (a.follow_up_date! < b.follow_up_date! ? -1 : 1))[0];

  // 8-week chart
  const weeks = useMemo(() => {
    const out: { label: string; count: number }[] = [];
    const now = new Date();
    for (let i = 7; i >= 0; i--) {
      const start = new Date(now);
      start.setDate(now.getDate() - i * 7 - now.getDay());
      start.setHours(0, 0, 0, 0);
      const end = new Date(start);
      end.setDate(start.getDate() + 7);
      const count = jobs.filter((j) => {
        const t = new Date(j.created_at).getTime();
        return t >= start.getTime() && t < end.getTime();
      }).length;
      out.push({ label: `${start.getMonth() + 1}/${start.getDate()}`, count });
    }
    return out;
  }, [jobs]);
  const maxCount = Math.max(1, ...weeks.map((w) => w.count));

  const exportCsv = () => {
    const headers: readonly (keyof Job)[] = [
      "company",
      "role",
      "stage",
      "ctc_min",
      "ctc_max",
      "source",
      "recruiter_name",
      "priority",
      "follow_up_date",
      "outcome",
      "created_at",
      "stage_entered_at",
      "notes",
    ];
    const rows = jobs.map((j) =>
      headers
        .map((h) => {
          const v = j[h];
          if (v === null || v === undefined) return "";
          return `"${String(v).replace(/"/g, '""')}"`;
        })
        .join(","),
    );
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `jobs-${today}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="px-4 sm:px-6 py-6 sm:py-8 max-w-[1600px] mx-auto">
      {celebration !== null && (
        <Celebrate
          xp={celebration.xp}
          coins={celebration.coins}
          dailyCapReached={celebration.dailyCapReached}
        />
      )}

      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div className="min-w-0">
          <div className="bc-eyebrow text-gold flex items-center gap-2">
            <Briefcase className="size-3" /> Pipeline
          </div>
          <h1 className="font-display font-bold text-3xl md:text-4xl tracking-tight mt-1">
            Job Tracker
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Run your search like an operator. Track every conversation, drive every stage.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={exportCsv}
            className="min-h-11 px-4 py-2 rounded-xl border border-border text-sm font-medium inline-flex items-center gap-2 hover:bg-accent/50"
          >
            <Download className="size-4" /> Export CSV
          </button>
          <button
            type="button"
            onClick={() => setOpenNew(true)}
            className="bc-btn-motion bc-btn-gold min-h-11 px-4 py-2 rounded-lg text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <Plus className="size-4" /> Add Job
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        <Kpi label="Active applications" value={active.length} />
        <Kpi label="Interview rate" value={`${interviewRate}%`} />
        <Kpi label="Offer rate" value={`${offerRate}%`} />
        <Kpi label="Avg days / stage" value={avgDays} />
      </div>

      {/* This week */}
      <div className="bc-card rounded-xl p-5 mb-6 grid grid-cols-2 md:grid-cols-4 gap-4">
        <Mini label="Added this week" value={addedThisWeek} />
        <Mini label="Stages moved" value={movedThisWeek} />
        <Mini
          label="Follow-ups due"
          value={followUpsDue.length}
          tone={followUpsDue.length ? "amber" : "neutral"}
        />
        <Mini
          label="Next interview"
          value={nextInterview ? `${nextInterview.company} · ${nextInterview.follow_up_date}` : "—"}
          small
        />
      </div>

      {/* Pipeline */}
      {isLoading ? (
        <div className="text-muted-foreground text-sm">Loading pipeline…</div>
      ) : (
        <>
          {/* Mobile / Tablet (< 1024px): Stage tabs + full-width cards */}
          <div className="lg:hidden">
            <div
              role="tablist"
              aria-label="Pipeline stages"
              className="flex flex-nowrap overflow-x-auto gap-1 border-b border-border"
            >
              {STAGES.map((s, idx) => {
                const selected = mobileStage === s;
                return (
                  <button
                    key={s}
                    ref={(el) => {
                      tabRefs.current[s] = el;
                    }}
                    role="tab"
                    id={`stage-tab-${s}`}
                    type="button"
                    aria-selected={selected}
                    aria-controls={`stage-panel-${s}`}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => selectMobileStage(s)}
                    onKeyDown={(e) => {
                      if (e.key === "ArrowRight") {
                        e.preventDefault();
                        selectMobileStage(STAGES[(idx + 1) % STAGES.length], true);
                      } else if (e.key === "ArrowLeft") {
                        e.preventDefault();
                        selectMobileStage(STAGES[(idx - 1 + STAGES.length) % STAGES.length], true);
                      } else if (e.key === "Home") {
                        e.preventDefault();
                        selectMobileStage(STAGES[0], true);
                      } else if (e.key === "End") {
                        e.preventDefault();
                        selectMobileStage(STAGES[STAGES.length - 1], true);
                      }
                    }}
                    className={`min-h-11 px-3 py-2 shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 text-xs border-b-2 transition-colors focus-visible:outline-2 focus-visible:outline-gold ${
                      selected
                        ? "border-gold text-foreground font-semibold"
                        : "border-transparent text-muted-foreground hover:text-foreground font-medium"
                    }`}
                  >
                    <span>{STAGE_LABELS[s]}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[10px] font-semibold tabular-nums ${
                        selected ? "bg-gold/20 text-gold" : "bg-secondary text-muted-foreground"
                      }`}
                    >
                      {byStage[s].length}
                    </span>
                  </button>
                );
              })}
            </div>

            <div
              role="tabpanel"
              id={`stage-panel-${mobileStage}`}
              aria-labelledby={`stage-tab-${mobileStage}`}
              className="pt-3 space-y-2.5"
            >
              {byStage[mobileStage].length === 0 ? (
                <div className="rounded-xl border border-dashed border-border bg-surface/60 px-4 py-8 text-center text-xs text-muted-foreground">
                  No jobs in {STAGE_LABELS[mobileStage]} yet.
                </div>
              ) : (
                byStage[mobileStage].map((job) => (
                  <JobCard
                    key={job.id}
                    job={job}
                    today={today}
                    variant="mobile"
                    onOpen={(id) => setOpenId(id)}
                    onMove={handleMove}
                  />
                ))
              )}
            </div>
          </div>

          {/* Desktop (>= 1024px): 5 flexible columns with drag-and-drop */}
          <div className="hidden lg:grid lg:grid-cols-5 gap-3 items-start pb-2">
            {STAGES.map((s) => (
              <Column
                key={s}
                stage={s}
                jobs={byStage[s]}
                today={today}
                draggedJobId={draggedJobId}
                isDropTarget={dragOverStage === s && (!draggedJob || draggedJob.stage !== s)}
                onOpen={(id) => setOpenId(id)}
                onMove={handleMove}
                onDragStart={(id) => setDraggedJobId(id)}
                onDragEnd={() => {
                  setDraggedJobId(null);
                  setDragOverStage(null);
                }}
                onDragEnterStage={(target) => setDragOverStage(target)}
                onDragLeaveStage={(target) =>
                  setDragOverStage((curr) => (curr === target ? null : curr))
                }
              />
            ))}
          </div>
        </>
      )}

      {/* 8-week chart */}
      <div className="bc-card rounded-xl p-5 mt-8">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-display font-bold">Applications · last 8 weeks</h3>
          <div className="bc-eyebrow text-muted-foreground">
            Trend
          </div>
        </div>
        <div className="flex items-end gap-1.5 sm:gap-3 h-32">
          {weeks.map((w, i) => (
            <div key={i} className="flex-1 min-w-0 flex flex-col items-center gap-1">
              <div
                className="w-full rounded-t-md bg-royal"
                style={{ height: `${(w.count / maxCount) * 100}%`, minHeight: 2 }}
                title={`${w.count} applications`}
              />
              <div className="text-[10px] font-medium text-muted-foreground truncate max-w-full">
                {w.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Panels */}
      {openNew && (
        <NewJobPanel
          jobs={jobs}
          onClose={() => setOpenNew(false)}
          onOpenExisting={(id) => {
            setOpenNew(false);
            setOpenId(id);
          }}
        />
      )}
      {openId && (
        <JobDetailPanel
          jobId={openId}
          today={today}
          onClose={() => setOpenId(null)}
          onMoveStage={handleMove}
        />
      )}
    </div>
  );
}

/* ───────── components ───────── */

function Kpi({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="bc-card rounded-xl p-5">
      <div className="bc-eyebrow text-muted-foreground">
        {label}
      </div>
      <div className="font-display font-bold text-3xl text-gold tabular-nums mt-1">{value}</div>
    </div>
  );
}

function Mini({
  label,
  value,
  tone,
  small,
}: {
  label: string;
  value: ReactNode;
  tone?: "amber" | "neutral";
  small?: boolean;
}) {
  return (
    <div className="min-w-0">
      <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
        {label}
      </div>
      <div
        className={`font-display font-bold mt-1 break-words ${small ? "text-base" : "text-2xl"} ${tone === "amber" ? "text-amber-400" : ""}`}
      >
        {value}
      </div>
    </div>
  );
}

function Column({
  stage,
  jobs,
  today,
  draggedJobId,
  isDropTarget,
  onOpen,
  onMove,
  onDragStart,
  onDragEnd,
  onDragEnterStage,
  onDragLeaveStage,
}: {
  stage: Stage;
  jobs: Job[];
  today: string;
  draggedJobId: string | null;
  isDropTarget: boolean;
  onOpen: (id: string) => void;
  onMove: (id: string, stage: Stage) => void;
  onDragStart: (jobId: string) => void;
  onDragEnd: () => void;
  onDragEnterStage: (stage: Stage) => void;
  onDragLeaveStage: (stage: Stage) => void;
}) {
  return (
    <div
      data-stage-column={stage}
      onDragOver={(e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
        onDragEnterStage(stage);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          onDragLeaveStage(stage);
        }
      }}
      onDrop={(e) => {
        e.preventDefault();
        const droppedId = e.dataTransfer.getData("text/plain") || draggedJobId;
        onDragEnd();
        if (droppedId) onMove(droppedId, stage);
      }}
      className={`min-w-0 bg-surface border rounded-xl flex flex-col max-h-[72vh] transition-colors ${
        isDropTarget ? "border-gold bg-gold/10" : "border-border"
      }`}
    >
      <div className="px-3.5 py-3 border-b border-border flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="bc-eyebrow text-muted-foreground truncate">
            {STAGE_LABELS[stage]}
          </div>
          <div className="font-display font-bold text-lg">{jobs.length}</div>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-2 space-y-2">
        {isDropTarget && (
          <div className="rounded-lg border border-dashed border-gold/60 bg-gold/15 px-2 py-1.5 text-center text-[11px] font-medium text-gold">
            Drop to move to {STAGE_LABELS[stage]}
          </div>
        )}
        {jobs.length === 0 && !isDropTarget && (
          <div className="text-xs text-muted-foreground italic px-2 py-4 text-center">No cards</div>
        )}
        {jobs.map((job) => (
          <JobCard
            key={job.id}
            job={job}
            today={today}
            variant="board"
            isDragging={draggedJobId === job.id}
            onOpen={onOpen}
            onMove={onMove}
            onDragStart={onDragStart}
            onDragEnd={onDragEnd}
          />
        ))}
      </div>
    </div>
  );
}

function JobCard({
  job,
  today,
  variant,
  isDragging,
  onOpen,
  onMove,
  onDragStart,
  onDragEnd,
}: {
  job: Job;
  today: string;
  variant: "board" | "mobile";
  isDragging?: boolean;
  onOpen: (id: string) => void;
  onMove: (id: string, stage: Stage) => void;
  onDragStart?: (jobId: string) => void;
  onDragEnd?: () => void;
}) {
  const days = daysBetween(job.stage_entered_at);
  const stale = days >= 10 && job.stage !== "offer" && job.stage !== "closed";
  const stageIdx = STAGES.indexOf(job.stage);
  const sourceMeta = getJobSourceMeta(job.source);
  const followStatus = getFollowUpStatus(job.follow_up_date, job.stage, today);
  const followBadge = followUpBadgeMeta(followStatus, job.follow_up_date);
  const isBoard = variant === "board";

  return (
    <div
      data-job-card={job.id}
      draggable={isBoard}
      onDragStart={(e) => {
        if (!isBoard) return;
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", job.id);
        onDragStart?.(job.id);
      }}
      onDragEnd={() => {
        if (isBoard) onDragEnd?.();
      }}
      onClick={() => onOpen(job.id)}
      className={`bg-surface-elevated border rounded-xl cursor-pointer hover:border-border-control transition-colors ${
        isBoard ? "p-3" : "p-4"
      } ${isDragging ? "opacity-50 border-gold/60" : "border-border"}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-1.5 min-w-0">
          {isBoard && (
            <GripVertical
              className="size-3.5 text-muted-foreground/60 shrink-0 mt-1 cursor-grab active:cursor-grabbing [-webkit-user-select:none] select-none"
              aria-hidden="true"
            />
          )}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpen(job.id);
            }}
            className="font-display font-bold text-base leading-tight text-left hover:text-gold focus-visible:outline-2 focus-visible:outline-gold rounded min-w-0 break-words"
          >
            {job.company}
          </button>
        </div>
        <span
          className={`size-2 rounded-full mt-1.5 shrink-0 ${stageColor(days)}`}
          title={`Time in stage: ${days}d`}
          aria-label={`Time in stage: ${days} days`}
        />
      </div>
      <div className="text-xs text-muted-foreground mt-0.5 break-words">{job.role}</div>
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        {job.source && (
          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-medium ${sourceMeta.badgeClass}`}
          >
            <span className={`size-1.5 rounded-full ${sourceMeta.dotClass}`} />
            {sourceMeta.shortLabel}
          </span>
        )}
        {job.stage === "closed" && job.outcome && (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full border border-border bg-card/60 text-[10px] text-muted-foreground">
            {job.outcome}
          </span>
        )}
      </div>
      <div className="text-[11px] mt-2 text-royal-text font-medium tabular-nums">
        {fmtCTC(job.ctc_min, job.ctc_max)}
      </div>
      <div className="text-[10px] text-muted-foreground mt-1">
        {days}d in stage · added {new Date(job.created_at).toLocaleDateString()}
      </div>
      {followBadge && (
        <div
          className={`mt-2 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border text-[10px] font-medium ${followBadge.className}`}
        >
          <Calendar className="size-3 shrink-0" />
          {followBadge.label}
        </div>
      )}
      {job.notes && (
        <div className="text-[11px] text-muted-foreground mt-2 line-clamp-1 italic">
          "{job.notes}"
        </div>
      )}
      {stale && (
        <div className="mt-2 flex items-center gap-1 text-[10px] text-amber-400">
          <AlertTriangle className="size-3" /> No movement {days}d
        </div>
      )}

      {isBoard ? (
        <div className="mt-2.5 space-y-1.5" onClick={(e) => e.stopPropagation()}>
          <div className="flex items-center gap-1">
            {stageIdx > 0 && (
              <button
                type="button"
                onClick={() => onMove(job.id, STAGES[stageIdx - 1])}
                className="min-h-7 min-w-7 text-[10px] px-2 py-1 rounded-md border border-border hover:bg-accent/50 shrink-0"
                title={`Move to ${STAGE_LABELS[STAGES[stageIdx - 1]]}`}
                aria-label={`Move ${job.company} to ${STAGE_LABELS[STAGES[stageIdx - 1]]}`}
              >
                ←
              </button>
            )}
            {stageIdx < STAGES.length - 1 && (
              <button
                type="button"
                onClick={() => onMove(job.id, STAGES[stageIdx + 1])}
                className="min-h-7 text-[10px] px-2 py-1 rounded-md border border-border hover:bg-accent/50 ml-auto inline-flex items-center gap-0.5 max-w-full truncate"
                title={`Move to ${STAGE_LABELS[STAGES[stageIdx + 1]]}`}
                aria-label={`Move ${job.company} to ${STAGE_LABELS[STAGES[stageIdx + 1]]}`}
              >
                <span className="truncate">{STAGE_LABELS[STAGES[stageIdx + 1]]}</span>
                <ChevronRight className="inline size-3 shrink-0" />
              </button>
            )}
          </div>
          <Link
            to="/resume-studio"
            search={{ jobId: job.id }}
            onClick={(e) => e.stopPropagation()}
            className="min-h-8 w-full px-2.5 py-1 rounded-md border border-royal/35 bg-royal/15 hover:bg-royal/25 text-[11px] font-medium text-royal-text inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <FileCheck2 className="size-3 shrink-0" aria-hidden="true" />
            <span>
              Tailor Resume
              <span className="sr-only">
                {" "}
                for {job.role} at {job.company}
              </span>
            </span>
          </Link>
        </div>
      ) : (
        <div className="mt-3 space-y-2" onClick={(e) => e.stopPropagation()}>
          <div className="flex items-center gap-2">
            <label className="sr-only" htmlFor={`mobile-move-${job.id}`}>
              Move {job.company} – {job.role} to stage
            </label>
            <select
              id={`mobile-move-${job.id}`}
              value={job.stage}
              onChange={(e) => onMove(job.id, e.target.value as Stage)}
              aria-label={`Move ${job.company} – ${job.role} to stage`}
              className="min-h-11 flex-1 min-w-0 rounded-lg border border-border-control bg-input px-3 text-sm font-medium text-foreground focus-visible:outline-2 focus-visible:outline-gold focus-visible:border-gold"
            >
              {STAGES.map((s) => (
                <option key={s} value={s}>
                  Stage: {STAGE_LABELS[s]}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => onOpen(job.id)}
              className="min-h-11 px-3.5 rounded-xl border border-border bg-card/50 hover:bg-accent/50 text-xs font-semibold shrink-0"
            >
              Details
            </button>
          </div>
          <Link
            to="/resume-studio"
            search={{ jobId: job.id }}
            onClick={(e) => e.stopPropagation()}
            className="bc-btn-motion min-h-11 w-full px-3.5 rounded-lg border border-royal/40 bg-royal/15 hover:bg-royal/25 text-xs font-semibold text-royal-text inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <FileCheck2 className="size-4 shrink-0" aria-hidden="true" />
            <span>
              Tailor Resume
              <span className="sr-only">
                {" "}
                for {job.role} at {job.company}
              </span>
            </span>
          </Link>
        </div>
      )}
    </div>
  );
}

/* ───────── New Job panel ───────── */

function NewJobPanel({
  jobs,
  onClose,
  onOpenExisting,
}: {
  jobs: Job[];
  onClose: () => void;
  onOpenExisting: (id: string) => void;
}) {
  const qc = useQueryClient();
  const createFn = useServerFn(createJob);
  const extractFn = useServerFn(extractJobFromUrl);
  const mut = useMutation({
    mutationFn: createFn,
    onSuccess: (res) => {
      const fb = formatRewardFeedback({
        actionLabel: "Job added",
        xpAwarded: res.xp_awarded,
        coinsAwarded: res.coins_awarded,
        dailyCapReached: res.daily_cap_reached,
      });
      if (res.daily_cap_reached && res.xp_awarded === 0 && res.coins_awarded === 0) {
        toast.info(fb.title, fb.detail ? { description: fb.detail } : undefined);
      } else {
        toast.success(fb.title, fb.detail ? { description: fb.detail } : undefined);
      }
      qc.invalidateQueries({ queryKey: ["jobs"] });
      qc.invalidateQueries({ queryKey: ["me"] });
      qc.invalidateQueries({ queryKey: ["transactions"] });
      qc.invalidateQueries({ queryKey: ["daily-reward-status"] });
      qc.invalidateQueries({ queryKey: ["profile-stats"] });
      onClose();
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : "Failed to save job"),
  });

  const urlId = useId();
  const [form, setForm] = useState({
    company: "",
    role: "",
    job_url: "",
    jd_text: "",
    ctc_min: "",
    ctc_max: "",
    source: "LinkedIn",
    recruiter_name: "",
    recruiter_contact: "",
    target_start_date: "",
    priority: "medium" as "high" | "medium" | "low",
    notes: "",
    stage: "saved" as Stage,
    follow_up_date: "",
  });
  const [sourceManual, setSourceManual] = useState(false);
  const [allowDuplicate, setAllowDuplicate] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [extractHint, setExtractHint] = useState<{
    tone: "info" | "success";
    text: string;
  } | null>(null);

  const dupMatch = useMemo(
    () =>
      findDuplicateJobs(jobs, {
        company: form.company,
        role: form.role,
        job_url: form.job_url,
      }),
    [jobs, form.company, form.role, form.job_url],
  );

  const activeDupId = dupMatch.activeMatch?.id ?? null;
  useEffect(() => {
    setAllowDuplicate(false);
  }, [activeDupId]);

  const handleUrlChange = (nextUrl: string) => {
    const detected = !sourceManual ? detectSourceFromUrl(nextUrl) : null;
    setForm((prev) => ({
      ...prev,
      job_url: nextUrl,
      ...(detected ? { source: detected } : {}),
    }));
    if (extractHint) setExtractHint(null);
  };

  const handleAutoFill = async () => {
    const url = form.job_url.trim();
    if (!url || extracting) return;
    setExtracting(true);
    setExtractHint(null);
    try {
      const res = await extractFn({ data: { url } });
      if (res.ok) {
        setForm((prev) => ({
          ...prev,
          company: prev.company.trim() || res.company || prev.company,
          role: prev.role.trim() || res.role || prev.role,
          jd_text: prev.jd_text.trim() || res.jd_text || prev.jd_text,
        }));
        setExtractHint({
          tone: "success",
          text: "Pulled details from link — review and save.",
        });
      } else {
        setExtractHint({
          tone: "info",
          text: res.message ?? "Could not pull details automatically. Please enter them manually.",
        });
      }
    } catch {
      setExtractHint({
        tone: "info",
        text: "Could not pull details automatically. Please enter them manually.",
      });
    } finally {
      setExtracting(false);
    }
  };

  const walledHint = isKnownWalledJobPortal(form.job_url);
  const latestClosedMatch = dupMatch.closedMatches[0] ?? null;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.company.trim() || !form.role.trim()) {
      toast.error("Company and role are required");
      return;
    }
    if (dupMatch.activeMatch && !allowDuplicate) {
      toast.warning("Review the existing active card match before adding");
      return;
    }
    mut.mutate({
      data: {
        ...form,
        ctc_min: form.ctc_min ? Number(form.ctc_min) : null,
        ctc_max: form.ctc_max ? Number(form.ctc_max) : null,
        target_start_date: form.target_start_date || null,
        follow_up_date: form.follow_up_date || null,
        job_url: form.job_url || null,
        jd_text: form.jd_text || null,
        source: form.source || null,
        recruiter_name: form.recruiter_name || null,
        recruiter_contact: form.recruiter_contact || null,
      },
    });
  };

  return (
    <SlideOver title="Add Job" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground block mb-1.5">
            Where did this job come from?
          </span>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Job source">
            {JOB_SOURCES.map((s) => {
              const selected = form.source === s.value;
              return (
                <button
                  key={s.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    setSourceManual(true);
                    setForm((prev) => ({ ...prev, source: s.value }));
                  }}
                  className={`min-h-9 px-2.5 py-1.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 transition-all ${
                    selected
                      ? `${s.badgeClass} ring-1 ring-current/40`
                      : "border-border bg-card/40 text-muted-foreground hover:text-foreground hover:bg-accent/40"
                  }`}
                >
                  <span className={`size-2 rounded-full ${s.dotClass}`} aria-hidden="true" />
                  {s.value}
                </button>
              );
            })}
          </div>
        </div>

        <Field label="Job URL" htmlFor={urlId}>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              id={urlId}
              type="url"
              className="inp flex-1 min-w-0"
              placeholder="https://…"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              value={form.job_url}
              onChange={(e) => handleUrlChange(e.target.value)}
            />
            <button
              type="button"
              onClick={handleAutoFill}
              disabled={extracting || !form.job_url.trim()}
              className="min-h-11 sm:min-h-0 px-3 py-2 rounded-lg border border-border bg-card/60 hover:bg-accent/50 text-xs font-medium inline-flex items-center justify-center gap-1.5 disabled:opacity-50 shrink-0"
            >
              {extracting ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Wand2 className="size-3.5 text-gold" />
              )}
              {extracting ? "Reading…" : "Auto-fill"}
            </button>
          </div>
          {extractHint && (
            <p
              role="status"
              className={`text-xs mt-1.5 ${
                extractHint.tone === "success" ? "text-emerald-400" : "text-muted-foreground"
              }`}
            >
              {extractHint.text}
            </p>
          )}
          {!extractHint && walledHint && (
            <p className="text-xs text-muted-foreground mt-1.5">
              Source auto-selected. Major job boards block automated scraping — paste the JD below.
            </p>
          )}
        </Field>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label="Company *">
            <input
              required
              className="inp"
              value={form.company}
              onChange={(e) => setForm({ ...form, company: e.target.value })}
            />
          </Field>
          <Field label="Role / Title *">
            <input
              required
              className="inp"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            />
          </Field>
        </div>

        {dupMatch.activeMatch && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-xl border border-amber-400/50 bg-amber-400/10 p-3.5 space-y-2.5"
          >
            <div className="flex items-start gap-2 text-amber-300 text-xs leading-relaxed">
              <AlertTriangle className="size-4 shrink-0 mt-0.5" />
              <span>
                You already have an active card for <strong>{dupMatch.activeMatch.role}</strong> at{" "}
                <strong>{dupMatch.activeMatch.company}</strong> in your{" "}
                <strong>{getJobStageLabel(dupMatch.activeMatch.stage)}</strong> stage.
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onOpenExisting(dupMatch.activeMatch!.id)}
                className="min-h-9 px-3 py-1.5 rounded-lg bg-amber-400/20 border border-amber-400/40 hover:bg-amber-400/30 text-xs font-semibold text-amber-200"
              >
                Open existing
              </button>
              {!allowDuplicate ? (
                <button
                  type="button"
                  onClick={() => setAllowDuplicate(true)}
                  className="min-h-9 px-3 py-1.5 rounded-lg border border-border bg-background/50 hover:bg-accent/50 text-xs font-medium"
                >
                  Add anyway
                </button>
              ) : (
                <span className="text-[11px] text-emerald-300 font-medium">
                  Confirmed — ready to add as a separate card.
                </span>
              )}
            </div>
          </div>
        )}

        {!dupMatch.activeMatch && latestClosedMatch && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-xl border border-sky-400/35 bg-sky-400/10 p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-sky-200"
          >
            <span className="flex items-start gap-2">
              <Info className="size-4 shrink-0 mt-0.5 text-sky-300" />
              <span>
                You previously closed{" "}
                <strong>
                  {latestClosedMatch.role} at {latestClosedMatch.company}
                </strong>{" "}
                on{" "}
                {new Date(
                  latestClosedMatch.updated_at || latestClosedMatch.created_at,
                ).toLocaleDateString()}
                .
              </span>
            </span>
            <button
              type="button"
              onClick={() => onOpenExisting(latestClosedMatch.id)}
              className="text-xs font-semibold text-sky-300 hover:underline shrink-0"
            >
              View closed card
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label="CTC min (₹ LPA)">
            <input
              type="number"
              className="inp"
              value={form.ctc_min}
              onChange={(e) => setForm({ ...form, ctc_min: e.target.value })}
            />
          </Field>
          <Field label="CTC max (₹ LPA)">
            <input
              type="number"
              className="inp"
              value={form.ctc_max}
              onChange={(e) => setForm({ ...form, ctc_max: e.target.value })}
            />
          </Field>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label="Priority">
            <select
              className="inp"
              value={form.priority}
              onChange={(e) =>
                setForm({ ...form, priority: e.target.value as "high" | "medium" | "low" })
              }
            >
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </Field>
          <Field label="Current stage">
            <select
              className="inp"
              value={form.stage}
              onChange={(e) => setForm({ ...form, stage: e.target.value as Stage })}
            >
              {STAGES.map((s) => (
                <option key={s} value={s}>
                  {STAGE_LABELS[s]}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label="Recruiter name">
            <input
              className="inp"
              value={form.recruiter_name}
              onChange={(e) => setForm({ ...form, recruiter_name: e.target.value })}
            />
          </Field>
          <Field label="Recruiter LinkedIn / Email">
            <input
              className="inp"
              value={form.recruiter_contact}
              onChange={(e) => setForm({ ...form, recruiter_contact: e.target.value })}
            />
          </Field>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label="Target start date">
            <input
              type="date"
              className="inp"
              value={form.target_start_date}
              onChange={(e) => setForm({ ...form, target_start_date: e.target.value })}
            />
          </Field>
          <Field label="Follow-up date">
            <input
              type="date"
              className="inp"
              value={form.follow_up_date}
              onChange={(e) => setForm({ ...form, follow_up_date: e.target.value })}
            />
          </Field>
        </div>

        <Field label={`Full job description (${form.jd_text.length.toLocaleString()} / 20,000)`}>
          <textarea
            maxLength={20000}
            className="inp h-28"
            placeholder="Paste full JD text so it stays saved even if the listing is removed…"
            value={form.jd_text}
            onChange={(e) => setForm({ ...form, jd_text: e.target.value })}
          />
        </Field>
        <Field label="Initial notes">
          <textarea
            className="inp h-20"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
        </Field>

        <button
          type="submit"
          disabled={mut.isPending}
          className="bc-btn-motion bc-btn-gold w-full min-h-11 py-3 rounded-lg font-semibold mt-2 disabled:opacity-50 cursor-pointer"
        >
          {mut.isPending ? "Saving…" : "Save job"}
        </button>
      </form>
    </SlideOver>
  );
}

/* ───────── Detail panel ───────── */

function JobDetailPanel({
  jobId,
  today,
  onClose,
  onMoveStage,
}: {
  jobId: string;
  today: string;
  onClose: () => void;
  onMoveStage: (id: string, stage: Stage) => void;
}) {
  const qc = useQueryClient();
  const listFn = useServerFn(listJobs);
  const updFn = useServerFn(updateJob);
  const noteFn = useServerFn(addJobNote);
  const delFn = useServerFn(deleteJob);
  const prepFn = useServerFn(aiPrepStage);
  const jdFn = useServerFn(aiAnalyzeJd);
  const followFn = useServerFn(aiFollowUp);

  const { data: jobs = [] } = useQuery({ queryKey: ["jobs"], queryFn: () => listFn() });
  const job = jobs.find((j) => j.id === jobId);
  const [noteText, setNoteText] = useState("");
  const [aiOut, setAiOut] = useState<{ kind: string; content: string } | null>(null);
  const [aiBusy, setAiBusy] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const detailUrlId = useId();

  const [patch, setPatch] = useState<
    Partial<
      Pick<
        Job,
        | "company"
        | "role"
        | "source"
        | "outcome"
        | "priority"
        | "ctc_min"
        | "ctc_max"
        | "recruiter_name"
        | "recruiter_contact"
        | "follow_up_date"
        | "target_start_date"
        | "job_url"
        | "jd_text"
        | "notes"
      >
    >
  >({});
  useEffect(() => setPatch({}), [jobId]);

  if (!job) return null;
  const merged = { ...job, ...patch };
  const isDirty = Object.keys(patch).length > 0;
  const sourceMeta = getJobSourceMeta(merged.source);
  const canonicalSource = merged.source ? normalizeJobSource(merged.source) : "Other";
  const followStatus = getFollowUpStatus(merged.follow_up_date, merged.stage, today);
  const followBadge = followUpBadgeMeta(followStatus, merged.follow_up_date);

  const persistPatch = async (closeAfter: boolean) => {
    if (!isDirty) {
      if (closeAfter) onClose();
      return;
    }
    setSaving(true);
    try {
      await updFn({ data: { id: job.id, ...patch } });
      toast.success("Saved");
      setPatch({});
      await qc.invalidateQueries({ queryKey: ["jobs"] });
      if (closeAfter) onClose();
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const addNote = async () => {
    if (!noteText.trim()) return;
    await noteFn({ data: { id: job.id, text: noteText.trim() } });
    setNoteText("");
    qc.invalidateQueries({ queryKey: ["jobs"] });
  };

  const runAI = async (kind: "prep" | "jd" | "follow") => {
    setAiBusy(kind);
    setAiOut(null);
    try {
      const fn = kind === "prep" ? prepFn : kind === "jd" ? jdFn : followFn;
      const { content } = await fn({ data: { id: job.id } });
      setAiOut({ kind, content });
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "AI failed");
    } finally {
      setAiBusy(null);
    }
  };

  const del = async () => {
    if (!confirm(`Delete ${job.company} – ${job.role}?`)) return;
    await delFn({ data: { id: job.id } });
    toast.success("Deleted");
    qc.invalidateQueries({ queryKey: ["jobs"] });
    onClose();
  };

  const stale =
    daysBetween(job.stage_entered_at) >= 10 && job.stage !== "closed" && job.stage !== "offer";

  return (
    <SlideOver
      title={merged.company}
      subtitle={merged.role}
      onClose={() => void persistPatch(true)}
      wide
    >
      <div className="flex flex-wrap items-center justify-between gap-2 -mt-2 mb-4">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11px] font-medium ${sourceMeta.badgeClass}`}
          >
            <span className={`size-1.5 rounded-full ${sourceMeta.dotClass}`} />
            {sourceMeta.label}
          </span>
          {followBadge && (
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11px] font-medium ${followBadge.className}`}
            >
              <Calendar className="size-3" />
              {followBadge.label}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={del}
          className="text-xs text-muted-foreground hover:text-destructive inline-flex items-center gap-1 min-h-9 px-2"
        >
          <Trash2 className="size-3" /> Delete
        </button>
      </div>

      {stale && (
        <div className="rounded-xl border border-amber-400/40 bg-amber-400/10 p-4 mb-4">
          <div className="flex items-center gap-2 text-amber-400 text-sm font-semibold">
            <AlertTriangle className="size-4" /> No movement in {daysBetween(job.stage_entered_at)}{" "}
            days
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Draft a warm follow-up to keep this alive.
          </p>
          <button
            type="button"
            onClick={() => runAI("follow")}
            className="mt-2 text-xs px-3 py-1.5 rounded-lg bg-amber-400/20 border border-amber-400/40 hover:bg-amber-400/30 inline-flex items-center gap-1"
          >
            <Mail className="size-3" /> Draft follow-up
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Field label="Company">
          <input
            className="inp"
            value={merged.company}
            onChange={(e) => setPatch({ ...patch, company: e.target.value })}
          />
        </Field>
        <Field label="Role">
          <input
            className="inp"
            value={merged.role}
            onChange={(e) => setPatch({ ...patch, role: e.target.value })}
          />
        </Field>
        <Field label="Stage">
          <select
            className="inp"
            value={job.stage}
            onChange={(e) => onMoveStage(job.id, e.target.value as Stage)}
          >
            {STAGES.map((s) => (
              <option key={s} value={s}>
                {STAGE_LABELS[s]}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Source">
          <select
            className="inp"
            value={canonicalSource}
            onChange={(e) => setPatch({ ...patch, source: e.target.value })}
          >
            {JOB_SOURCES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.value}
              </option>
            ))}
          </select>
        </Field>
        {merged.stage === "closed" && (
          <Field label="Closed outcome (optional)">
            <select
              className="inp"
              value={merged.outcome ?? ""}
              onChange={(e) => setPatch({ ...patch, outcome: e.target.value || null })}
            >
              <option value="">Unspecified</option>
              {CLOSED_OUTCOMES.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          </Field>
        )}
        <Field label="Priority">
          <select
            className="inp"
            value={merged.priority}
            onChange={(e) =>
              setPatch({ ...patch, priority: e.target.value as "high" | "medium" | "low" })
            }
          >
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </Field>
        <Field label="CTC min (₹ LPA)">
          <input
            type="number"
            className="inp"
            value={merged.ctc_min ?? ""}
            onChange={(e) =>
              setPatch({ ...patch, ctc_min: e.target.value ? Number(e.target.value) : null })
            }
          />
        </Field>
        <Field label="CTC max (₹ LPA)">
          <input
            type="number"
            className="inp"
            value={merged.ctc_max ?? ""}
            onChange={(e) =>
              setPatch({ ...patch, ctc_max: e.target.value ? Number(e.target.value) : null })
            }
          />
        </Field>
        <Field label="Recruiter">
          <input
            className="inp"
            value={merged.recruiter_name ?? ""}
            onChange={(e) => setPatch({ ...patch, recruiter_name: e.target.value })}
          />
        </Field>
        <Field label="Contact">
          <input
            className="inp"
            value={merged.recruiter_contact ?? ""}
            onChange={(e) => setPatch({ ...patch, recruiter_contact: e.target.value })}
          />
        </Field>
        <Field label="Follow-up date">
          <input
            type="date"
            className="inp"
            value={merged.follow_up_date ?? ""}
            onChange={(e) => setPatch({ ...patch, follow_up_date: e.target.value || null })}
          />
        </Field>
        <Field label="Target start date">
          <input
            type="date"
            className="inp"
            value={merged.target_start_date ?? ""}
            onChange={(e) => setPatch({ ...patch, target_start_date: e.target.value || null })}
          />
        </Field>
      </div>

      <div className="mt-3">
        <Field label="Job URL" htmlFor={detailUrlId}>
          <div className="flex gap-2">
            <input
              id={detailUrlId}
              type="url"
              className="inp flex-1 min-w-0"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              value={merged.job_url ?? ""}
              onChange={(e) => setPatch({ ...patch, job_url: e.target.value })}
            />
            {merged.job_url && (
              <a
                href={merged.job_url}
                target="_blank"
                rel="noreferrer"
                aria-label="Open job posting in new tab"
                className="min-w-10 px-3 rounded-lg border border-border inline-flex items-center justify-center hover:bg-accent/40"
              >
                <ExternalLink className="size-4" />
              </a>
            )}
          </div>
        </Field>
      </div>
      <div className="mt-3">
        <Field label={`JD text (${(merged.jd_text ?? "").length.toLocaleString()} / 20,000)`}>
          <textarea
            maxLength={20000}
            className="inp h-28"
            value={merged.jd_text ?? ""}
            onChange={(e) => setPatch({ ...patch, jd_text: e.target.value })}
          />
        </Field>
      </div>
      <div className="mt-3">
        <Field label="Notes">
          <textarea
            className="inp h-20"
            value={merged.notes ?? ""}
            onChange={(e) => setPatch({ ...patch, notes: e.target.value })}
          />
        </Field>
      </div>

      {isDirty && (
        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setPatch({})}
            className="min-h-10 px-4 py-2 rounded-xl border border-border text-xs font-medium hover:bg-accent/40"
          >
            Discard
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => void persistPatch(false)}
            className="bc-btn-motion bc-btn-gold min-h-10 px-5 py-2 rounded-lg text-xs font-semibold disabled:opacity-50 cursor-pointer"
          >
            {saving ? "Saving…" : "Save changes"}
          </button>
        </div>
      )}

      {/* AI actions */}
      <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-2">
        <AIBtn
          busy={aiBusy === "prep"}
          onClick={() => runAI("prep")}
          icon={<Sparkles className="size-4" />}
          label="Prepare for Next Stage"
        />
        <AIBtn
          busy={aiBusy === "jd"}
          onClick={() => runAI("jd")}
          icon={<FileSearch className="size-4" />}
          label="Analyze This JD"
        />
        <AIBtn
          busy={aiBusy === "follow"}
          onClick={() => runAI("follow")}
          icon={<Mail className="size-4" />}
          label="Draft Follow-up"
        />
      </div>

      <Link
        to="/resume-studio"
        search={{ jobId: job.id }}
        className="bc-btn-motion mt-2.5 w-full min-h-11 px-4 rounded-lg border border-royal/40 bg-royal/15 hover:bg-royal/25 text-xs font-semibold text-royal-text inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
      >
        <FileCheck2 className="size-4" aria-hidden="true" />
        <span>Tailor Resume for {job.company}</span>
      </Link>

      {aiOut && (
        <div className="mt-4 bc-card-elevated rounded-xl p-4 border-royal/40">
          <div className="flex items-center justify-between mb-2">
            <div className="bc-eyebrow text-royal-text">
              AI · {aiOut.kind}
            </div>
            <button
              type="button"
              onClick={() => setAiOut(null)}
              aria-label="Close AI output"
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="size-3" />
            </button>
          </div>
          <div className="prose prose-sm prose-invert max-w-none">
            <ReactMarkdown>{aiOut.content}</ReactMarkdown>
          </div>
        </div>
      )}

      {/* Stage history */}
      <div className="mt-6">
        <h4 className="font-display font-bold text-sm mb-2 flex items-center gap-2">
          <CalendarClock className="size-4 text-gold" /> Stage history
        </h4>
        <div className="space-y-1.5 text-xs">
          {[...(job.stage_history ?? [])].reverse().map((h, i) => (
            <div
              key={i}
              className="flex items-center justify-between border-l-2 border-royal/50 pl-3 py-1 gap-2"
            >
              <span className="font-medium">
                {getJobStageLabel(h.stage)}
                {h.legacy_stage ? (
                  <span className="text-muted-foreground font-normal">
                    {" "}
                    (from {getJobStageLabel(h.legacy_stage)})
                  </span>
                ) : null}
              </span>
              <span className="text-muted-foreground shrink-0">
                {new Date(h.at).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Notes log */}
      <div className="mt-6">
        <h4 className="font-display font-bold text-sm mb-2">Notes log</h4>
        <div className="flex gap-2">
          <input
            className="inp flex-1"
            placeholder='e.g. "Phone screen with Priya, discussed P&L scope"'
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.nativeEvent.isComposing && void addNote()}
          />
          <button
            type="button"
            onClick={() => void addNote()}
            className="bc-btn-motion min-h-10 px-4 rounded-lg bg-royal/20 border border-royal/40 text-royal-text font-medium text-sm cursor-pointer"
          >
            Add
          </button>
        </div>
        <div className="mt-3 space-y-2 max-h-48 overflow-y-auto">
          {(job.notes_log ?? []).map((n, i) => (
            <div key={i} className="text-xs bg-card/40 border border-border rounded-lg p-2">
              <div className="text-[11px] font-medium tabular-nums text-muted-foreground">
                {new Date(n.at).toLocaleString()}
              </div>
              <div>{n.text}</div>
            </div>
          ))}
          {!(job.notes_log ?? []).length && (
            <div className="text-xs italic text-muted-foreground">No notes yet.</div>
          )}
        </div>
      </div>
    </SlideOver>
  );
}

function AIBtn({
  busy,
  onClick,
  icon,
  label,
}: {
  busy: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      disabled={busy}
      className="px-3 py-2.5 rounded-xl border border-border bg-card/40 hover:bg-accent/40 text-xs font-medium inline-flex items-center justify-center gap-2 disabled:opacity-60"
    >
      {icon} {busy ? "Working…" : label}
    </button>
  );
}

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor?: string;
  children: React.ReactNode;
}) {
  if (htmlFor) {
    return (
      <div className="block">
        <label
          htmlFor={htmlFor}
          className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground block"
        >
          {label}
        </label>
        <div className="mt-1">{children}</div>
      </div>
    );
  }
  return (
    <label className="block">
      <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
        {label}
      </span>
      <div className="mt-1">{children}</div>
    </label>
  );
}

function SlideOver({
  title,
  subtitle,
  onClose,
  children,
  wide,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
  wide?: boolean;
}) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex" role="dialog" aria-modal="true" aria-label={title}>
      <div className="flex-1 bg-black/60 overscroll-contain" onClick={onClose} />
      <div
        className={`${
          wide ? "w-full max-w-2xl" : "w-full max-w-lg"
        } h-full bg-background border-l border-border overflow-y-auto overscroll-contain p-4 sm:p-6`}
      >
        <div className="flex items-start justify-between gap-3 mb-5">
          <div className="min-w-0">
            <h2 className="font-display font-bold text-2xl break-words">{title}</h2>
            {subtitle && <p className="text-sm text-muted-foreground break-words">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${title}`}
            className="min-h-10 min-w-10 grid place-items-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent/40 shrink-0"
          >
            <X className="size-5" />
          </button>
        </div>
        {children}
        <style>{`.inp{width:100%;background:var(--input);color:var(--foreground);border:1px solid var(--border-control);border-radius:0.5rem;padding:0.55rem 0.75rem;font-size:1rem;outline:none;transition:border-color 150ms ease}@media(min-width:640px){.inp{font-size:0.875rem}}.inp:focus{border-color:var(--gold);outline:2px solid var(--gold);outline-offset:1px}`}</style>
      </div>
    </div>
  );
}

function Celebrate({
  xp,
  coins,
  dailyCapReached,
}: {
  xp: number;
  coins: number;
  dailyCapReached: boolean;
}) {
  const earned = xp > 0 || coins > 0;
  const rewardParts = [xp > 0 ? `+${xp} XP` : null, coins > 0 ? `+${coins} Coins` : null].filter(
    Boolean,
  );
  return (
    <div className="fixed inset-0 z-[60] pointer-events-none grid place-items-center">
      <div className="bg-gold text-primary-foreground px-8 py-6 rounded-xl shadow-2xl border border-[#f8f8f8]/20 flex items-center gap-3 animate-in zoom-in-50">
        <PartyPopper className="size-8" />
        <div>
          <div className="font-display font-bold text-2xl">
            {earned || dailyCapReached ? "Offer logged!" : "Moved back to Offer"}
          </div>
          <div className="text-sm opacity-90">
            {earned
              ? `${rewardParts.join(" · ")} · Your hard work just paid off.${dailyCapReached ? " Daily limit reached for remaining headroom." : ""}`
              : dailyCapReached
                ? "Daily XP/Coin cap reached for today — offer saved!"
                : "Offer reward already claimed for this job."}
          </div>
        </div>
      </div>
    </div>
  );
}
