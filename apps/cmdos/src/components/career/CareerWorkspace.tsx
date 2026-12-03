import { useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { type QueryClient, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  Clipboard,
  Download,
  History,
  LoaderCircle,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from "recharts";
import { toast } from "sonner";
import { formatRewardFeedback } from "@bluechip/shared/rewards";
import { computeCpi, isQuantifiedProof } from "@bluechip/shared/cpi";
import {
  PILLARS,
  PILLAR_CONFIG,
  type Assessment,
  type EnergyRewrite as EnergyRewriteItem,
  type Pillar,
  type WorkspaceSnapshot,
} from "@bluechip/shared/career-workspace";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  askCareerFollowup,
  deleteEvidence,
  generateCareerAssessment,
  getCareerWorkspace,
  polishEvidence,
  rewriteExecutiveMessage,
  saveEvidence,
} from "@/lib/career-workspace.functions";
import { downloadElementImage, downloadElementPdf } from "@/lib/career-export";

async function invalidateCareerSync(qc: QueryClient) {
  await Promise.all([
    qc.invalidateQueries({ queryKey: ["career-workspace"] }),
    qc.invalidateQueries({ queryKey: ["me"] }),
    qc.invalidateQueries({ queryKey: ["command-center"] }),
    qc.invalidateQueries({ queryKey: ["profile-stats"] }),
    qc.invalidateQueries({ queryKey: ["daily-reward-status"] }),
    qc.invalidateQueries({ queryKey: ["transactions"] }),
    qc.invalidateQueries({ queryKey: ["leaderboard"] }),
  ]);
}

function showRewardToast(params: {
  actionLabel: string;
  xpAwarded: number;
  coinsAwarded: number;
  dailyCapReached: boolean;
  limitNote?: string;
}) {
  if (params.limitNote) {
    toast.success(params.actionLabel, { description: params.limitNote });
    return;
  }
  const fb = formatRewardFeedback({
    actionLabel: params.actionLabel,
    xpAwarded: params.xpAwarded,
    coinsAwarded: params.coinsAwarded,
    dailyCapReached: params.dailyCapReached,
  });
  if (params.dailyCapReached && params.xpAwarded === 0 && params.coinsAwarded === 0) {
    toast.info(fb.title, fb.detail ? { description: fb.detail } : undefined);
  } else {
    toast.success(fb.title, fb.detail ? { description: fb.detail } : undefined);
  }
}

export function CareerWorkspace() {
  const [selected, setSelected] = useState<Pillar | null>(null);
  const getWorkspace = useServerFn(getCareerWorkspace);
  const query = useQuery({
    queryKey: ["career-workspace"],
    queryFn: () => getWorkspace() as Promise<WorkspaceSnapshot>,
  });

  if (query.isLoading) {
    return <Loading text="Opening your C.A.R.E.E.R. workspace..." />;
  }

  if (query.error || !query.data) {
    return (
      <div className="min-h-[60vh] grid place-items-center px-6">
        <div className="text-center max-w-md">
          <p className="text-destructive font-medium">
            {query.error instanceof Error ? query.error.message : "Workspace unavailable"}
          </p>
          <Button className="mt-4" onClick={() => void query.refetch()}>
            Try again
          </Button>
        </div>
      </div>
    );
  }

  if (selected) {
    return <EnginePanel pillar={selected} snapshot={query.data} close={() => setSelected(null)} />;
  }

  const snapshot = query.data;
  const cpi = typeof snapshot.cpi === "number" ? snapshot.cpi : computeCpi(snapshot.scores);
  const checkedSet = new Set(snapshot.checkedPillars);
  const assessedCount = PILLARS.filter((key) => checkedSet.has(key)).length;
  const radar = PILLARS.map((key) => ({
    name: PILLAR_CONFIG[key].name,
    score: snapshot.scores[key] ?? 0,
  }));

  return (
    <div className="mx-auto max-w-7xl px-5 py-8 md:py-10 text-foreground">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-gold">
            Career market power
          </p>
          <h1 className="mt-2 text-3xl md:text-5xl font-display font-black">
            Your C.A.R.E.E.R. Engine
          </h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            Six dimensions. One clear Career Power Index built from your real assessments and saved
            proof.
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold/10 px-3.5 py-1.5 text-xs font-mono font-semibold text-gold">
          <Award className="size-3.5" /> BlueChip Member
        </div>
      </div>

      <section className="mt-8 grid lg:grid-cols-[0.8fr_1.2fr] gap-6 items-stretch">
        <div className="border border-gold/30 bg-card rounded-lg p-7 flex flex-col">
          <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground">
            Career Power Index
          </p>
          <div className="mt-2 text-7xl font-display font-black text-gold">{cpi}</div>
          <p className="text-sm text-muted-foreground">
            Plain average of all 6 C.A.R.E.E.R. areas ({assessedCount}/6 completed in depth)
          </p>
          <div className="h-72 mt-4">
            <ResponsiveContainer>
              <RadarChart data={radar}>
                <PolarGrid stroke="var(--border)" />
                <PolarAngleAxis
                  dataKey="name"
                  tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                />
                <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                <Radar dataKey="score" stroke="var(--gold)" fill="var(--gold)" fillOpacity={0.24} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          {PILLARS.map((key) => (
            <PillarCard
              key={key}
              pillar={key}
              score={snapshot.scores[key] ?? 0}
              checked={checkedSet.has(key)}
              open={() => setSelected(key)}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

function PillarCard({
  pillar,
  score,
  checked,
  open,
}: {
  pillar: Pillar;
  score: number;
  checked: boolean;
  open: () => void;
}) {
  const config = PILLAR_CONFIG[pillar];
  const statusLabel = checked ? "Assessed" : score > 0 ? "Baseline" : "Not started";
  return (
    <article className="border border-border bg-card rounded-lg p-5 flex flex-col">
      <div className="flex items-start justify-between">
        <div className="size-10 border border-gold/40 bg-gold/10 text-gold grid place-items-center font-display font-black text-xl rounded-md">
          {config.letter}
        </div>
        <div className="text-right">
          <div className="text-2xl font-display font-black">{score > 0 ? score : "—"}</div>
          <div className="text-[10px] uppercase text-muted-foreground">{statusLabel}</div>
        </div>
      </div>
      <h2 className="mt-5 text-xl font-display font-bold">{config.name}</h2>
      <p className="mt-2 text-sm text-muted-foreground flex-1">{config.description}</p>
      <Button
        onClick={open}
        variant="outline"
        className="mt-5 justify-between border-gold/30 hover:bg-gold/10"
      >
        Open {config.name} Engine <ArrowRight className="size-4" />
      </Button>
    </article>
  );
}

function EnginePanel({
  pillar,
  snapshot,
  close,
}: {
  pillar: Pillar;
  snapshot: WorkspaceSnapshot;
  close: () => void;
}) {
  const config = PILLAR_CONFIG[pillar];
  const current = snapshot.latest[pillar];
  const [mode, setMode] = useState<"overview" | "form" | "history">(current ? "overview" : "form");

  return (
    <div className="text-foreground">
      <div className="border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 py-4 flex items-center gap-3">
          <Button
            size="icon"
            variant="ghost"
            onClick={close}
            aria-label="Back to C.A.R.E.E.R. dashboard"
          >
            <ArrowLeft />
          </Button>
          <div className="size-9 bg-gold/10 text-gold grid place-items-center font-black rounded-md">
            {config.letter}
          </div>
          <div>
            <h1 className="font-display font-bold">{config.name} Engine</h1>
            <p className="text-xs text-muted-foreground">{config.title}</p>
          </div>
          <div className="ml-auto flex gap-2">
            {pillar !== "evidence" && (
              <Button size="sm" variant="ghost" onClick={() => setMode("history")}>
                <History className="size-4" />{" "}
                <span className="hidden sm:inline">Past Assessments</span>
              </Button>
            )}
            <Button size="sm" variant="outline" onClick={close} aria-label="Close engine">
              <X className="size-4" />
            </Button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-8">
        {pillar === "evidence" ? (
          <EvidenceVault snapshot={snapshot} />
        ) : pillar === "energy" && mode === "overview" ? (
          <>
            <ResultView result={current} name={config.name} retake={() => setMode("form")} />
            <EnergyRewrite rewrites={snapshot.rewrites} />
          </>
        ) : mode === "form" ? (
          <AssessmentForm pillar={pillar} done={() => setMode("overview")} />
        ) : mode === "history" ? (
          <HistoryView current={current} retake={() => setMode("form")} />
        ) : (
          <ResultView result={current} name={config.name} retake={() => setMode("form")} />
        )}
      </div>
    </div>
  );
}

function AssessmentForm({
  pillar,
  done,
}: {
  pillar: Exclude<Pillar, "evidence">;
  done: () => void;
}) {
  const config = PILLAR_CONFIG[pillar];
  const qc = useQueryClient();
  const followupFn = useServerFn(askCareerFollowup);
  const generateFn = useServerFn(generateCareerAssessment);
  const defaults = Object.fromEntries(
    config.fields.map((field) => [field.key, field.type === "range" ? "5" : ""]),
  );
  const [form, setForm] = useState<Record<string, string>>(defaults);
  const [stage, setStage] = useState<"form" | "followup">("form");
  const [transcript, setTranscript] = useState<Array<{ role: string; content: string }>>([]);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [asking, setAsking] = useState(false);

  const generate = useMutation({
    mutationFn: () =>
      generateFn({
        data: { pillar, formData: form, followupTranscript: transcript },
      }),
    onSuccess: async (res) => {
      await invalidateCareerSync(qc);
      showRewardToast({
        actionLabel: `${config.name} score ${res.score} · CPI ${res.cpi}`,
        xpAwarded: res.xpAwarded,
        coinsAwarded: res.coinsAwarded,
        dailyCapReached: res.dailyCapReached,
        limitNote: res.alreadyClaimed
          ? "Weekly pillar reward already claimed this week."
          : undefined,
      });
      done();
    },
    onError: (e: unknown) =>
      toast.error(e instanceof Error ? e.message : "Failed to save assessment"),
  });

  const ask = async (nextTranscript = transcript) => {
    setAsking(true);
    try {
      const result = await followupFn({
        data: { pillar, formData: form, followupTranscript: nextTranscript },
      });
      setQuestion(result.question);
      setStage("followup");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Follow-up unavailable");
    } finally {
      setAsking(false);
    }
  };

  const next = async () => {
    if (!answer.trim()) return;
    const nextTranscript = [
      ...transcript,
      { role: "assistant", content: question },
      { role: "user", content: answer.trim() },
    ];
    setTranscript(nextTranscript);
    setAnswer("");
    if (nextTranscript.length >= 4) {
      generate.mutate();
    } else {
      await ask(nextTranscript);
    }
  };

  if (generate.isPending) {
    return <Loading text={config.loading} />;
  }

  if (stage === "followup") {
    return (
      <section className="max-w-2xl mx-auto py-8">
        <p className="text-xs font-mono uppercase tracking-widest text-gold">
          Expert follow-up · {transcript.length / 2 + 1} of 2
        </p>
        <h2 className="mt-4 text-3xl font-display font-black">{question}</h2>
        <textarea
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          className="mt-7 min-h-36 w-full border border-border bg-card rounded-md p-4 outline-none focus:border-gold"
          placeholder="Give a specific, honest answer..."
        />
        <div className="mt-4 flex justify-end">
          <Button
            onClick={() => void next()}
            disabled={asking || !answer.trim()}
            className="bg-gold text-background"
          >
            {asking ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : transcript.length >= 2 ? (
              "Generate assessment"
            ) : (
              "Continue"
            )}
            {!asking && <ArrowRight className="size-4" />}
          </Button>
        </div>
      </section>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void ask();
      }}
      className="max-w-3xl mx-auto"
    >
      <p className="text-xs font-mono uppercase tracking-widest text-gold">
        {config.name} assessment
      </p>
      <h2 className="mt-3 text-4xl font-display font-black">Make the signal specific.</h2>
      <p className="mt-2 text-muted-foreground">
        Your answers and updated CPI sync straight to your BlueChip CareerOS workspace.
      </p>
      <div className="mt-8 grid md:grid-cols-2 gap-5">
        {config.fields.map((field) => (
          <FieldInput
            key={field.key}
            field={field}
            value={form[field.key] ?? ""}
            set={(value) => setForm((old) => ({ ...old, [field.key]: value }))}
          />
        ))}
      </div>
      <div className="mt-8 flex justify-end">
        <Button type="submit" disabled={asking} className="bg-gold text-background">
          {asking ? <LoaderCircle className="size-4 animate-spin" /> : null}
          Continue to expert follow-up <ArrowRight className="size-4" />
        </Button>
      </div>
    </form>
  );
}

function FieldInput({
  field,
  value,
  set,
}: {
  field: (typeof PILLAR_CONFIG.clarity.fields)[number];
  value: string;
  set: (v: string) => void;
}) {
  const base =
    "mt-2 w-full border border-border bg-card rounded-md px-3 py-3 outline-none focus:border-gold";
  return (
    <label
      className={
        field.type === "textarea" ? "md:col-span-2 text-sm font-medium" : "text-sm font-medium"
      }
    >
      {field.label}
      {field.optional && <span className="text-muted-foreground"> · optional</span>}
      {field.type === "textarea" ? (
        <textarea
          required={!field.optional}
          value={value}
          onChange={(e) => set(e.target.value)}
          className={`${base} min-h-28`}
        />
      ) : field.type === "select" ? (
        <select required value={value} onChange={(e) => set(e.target.value)} className={base}>
          <option value="">Select</option>
          {field.options?.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      ) : field.type === "range" ? (
        <div className="mt-3 flex items-center gap-4">
          <input
            type="range"
            min="1"
            max="10"
            value={value}
            onChange={(e) => set(e.target.value)}
            className="flex-1 accent-[var(--gold)]"
          />
          <span className="size-10 border border-gold/30 grid place-items-center rounded-md text-gold font-bold">
            {value}
          </span>
        </div>
      ) : (
        <input
          required={!field.optional}
          type={field.type ?? "text"}
          value={value}
          onChange={(e) => set(e.target.value)}
          className={base}
        />
      )}
    </label>
  );
}

function ResultView({
  result,
  name,
  retake,
}: {
  result?: Assessment;
  name: string;
  retake: () => void;
}) {
  const summaryRef = useRef<HTMLDivElement>(null);
  const reportRef = useRef<HTMLDivElement>(null);
  if (!result) {
    return (
      <div className="text-center py-20">
        <p>No assessment yet.</p>
        <Button className="mt-4" onClick={retake}>
          Start assessment
        </Button>
      </div>
    );
  }
  const parsedContent = JSON.parse(result.contentJson) as Record<string, unknown>;
  const ignored = new Set([
    "id",
    "member_id",
    "user_id",
    "created_at",
    "form_data",
    "followup_transcript",
    "score_reasoning",
    "verdict",
  ]);
  const content = Object.entries(parsedContent).filter(
    ([key]) => !ignored.has(key) && !key.endsWith("_score"),
  );

  return (
    <>
      <div className="flex justify-end mb-4">
        <Button variant="ghost" onClick={retake}>
          <RotateCcw className="size-4" /> Retake
        </Button>
      </div>
      <Tabs defaultValue="summary">
        <TabsList>
          <TabsTrigger value="summary">Summary Card</TabsTrigger>
          <TabsTrigger value="report">Full Report</TabsTrigger>
        </TabsList>
        <TabsContent value="summary">
          <div
            ref={summaryRef}
            className="mt-5 border border-gold/40 bg-card rounded-lg p-8 md:p-12 text-center"
          >
            <p className="text-xs uppercase tracking-[0.3em] text-gold">{name} score</p>
            <ScoreRing score={result.score} />
            <p className="mt-7 max-w-2xl mx-auto text-xl font-display font-bold">
              {result.verdict}
            </p>
            <div className="mt-10 pt-5 border-t border-gold/20 text-xs text-gold">
              BlueChip CareerOS · Member
            </div>
          </div>
          <Button
            onClick={() =>
              summaryRef.current &&
              downloadElementImage(summaryRef.current, `${result.pillar}-summary`)
            }
            className="mt-4"
          >
            <Download className="size-4" /> Download as Image
          </Button>
        </TabsContent>
        <TabsContent value="report">
          <div ref={reportRef} className="mt-5 border border-border bg-card rounded-lg p-6 md:p-9">
            <div className="flex items-end justify-between">
              <div>
                <p className="text-xs uppercase tracking-widest text-gold">
                  Full intelligence report
                </p>
                <h2 className="mt-2 text-3xl font-display font-black">{name}</h2>
              </div>
              <span className="text-5xl font-display font-black text-gold">{result.score}</span>
            </div>
            <p className="mt-5 text-muted-foreground">{result.reasoning}</p>
            <div className="mt-8 space-y-5">
              {result.breakdown.map((item) => (
                <div key={item.label}>
                  <div className="flex justify-between text-sm capitalize">
                    <span>{item.label}</span>
                    <b>{item.score}</b>
                  </div>
                  <Progress
                    className="mt-2"
                    value={item.score <= 25 ? item.score * 4 : item.score}
                  />
                  <p className="mt-1 text-xs text-muted-foreground">{item.reasoning}</p>
                </div>
              ))}
            </div>
            <div className="mt-10 grid md:grid-cols-2 gap-4">
              {content.map(([key, value]) => (
                <ContentBlock key={key} label={key} value={value} />
              ))}
            </div>
            <div className="mt-10 pt-5 border-t border-gold/20 text-xs text-gold">
              BlueChip CareerOS · Member
            </div>
          </div>
          <Button
            onClick={() =>
              reportRef.current && downloadElementPdf(reportRef.current, `${result.pillar}-report`)
            }
            className="mt-4"
          >
            <Download className="size-4" /> Download as PDF
          </Button>
        </TabsContent>
      </Tabs>
    </>
  );
}

function ScoreRing({ score }: { score: number }) {
  return (
    <div
      className="relative mt-8 mx-auto size-48 rounded-full grid place-items-center"
      style={{ background: `conic-gradient(var(--gold) ${score * 3.6}deg, var(--muted) 0deg)` }}
    >
      <div className="size-40 rounded-full bg-card grid place-items-center">
        <div>
          <span className="text-6xl font-display font-black">{score}</span>
          <span className="text-muted-foreground">/100</span>
        </div>
      </div>
    </div>
  );
}

function ContentBlock({ label, value }: { label: string; value: unknown }) {
  const values = Array.isArray(value) ? value : null;
  return (
    <section className="border border-border rounded-md p-5">
      <h3 className="text-xs uppercase tracking-widest text-gold capitalize">
        {label.replaceAll("_", " ")}
      </h3>
      {values ? (
        <ul className="mt-3 space-y-2 text-sm">
          {values.map((item, i) => (
            <li key={i} className="flex gap-2">
              <Check className="size-4 text-gold shrink-0 mt-0.5" />
              <span>{typeof item === "object" ? JSON.stringify(item) : String(item)}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm whitespace-pre-wrap">{String(value ?? "")}</p>
      )}
    </section>
  );
}

function HistoryView({ current, retake }: { current?: Assessment; retake: () => void }) {
  return (
    <section>
      <h2 className="text-3xl font-display font-black">Past Assessments</h2>
      <p className="mt-2 text-muted-foreground">
        Your latest saved assessment appears below. Every retake creates a new timestamped record.
      </p>
      {current ? (
        <div className="mt-7 border border-border rounded-md p-5 flex items-center justify-between">
          <div>
            <b>{new Date(current.createdAt).toLocaleDateString("en-IN", { dateStyle: "long" })}</b>
            <p className="text-sm text-muted-foreground">{current.verdict}</p>
          </div>
          <div className="text-3xl font-black text-gold">{current.score}</div>
        </div>
      ) : (
        <p className="mt-7">No history yet.</p>
      )}
      <Button onClick={retake} className="mt-5">
        <Plus className="size-4" /> New assessment
      </Button>
    </section>
  );
}

function EvidenceVault({ snapshot }: { snapshot: WorkspaceSnapshot }) {
  const polish = useServerFn(polishEvidence);
  const save = useServerFn(saveEvidence);
  const remove = useServerFn(deleteEvidence);
  const qc = useQueryClient();
  const [raw, setRaw] = useState("");
  const [numbers, setNumbers] = useState("");
  const [category, setCategory] = useState("Leadership");
  const [draft, setDraft] = useState<{
    polished_bullet: string;
    quality_score: number;
    quality_note: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);

  const score = snapshot.scores.evidence ?? 0;
  const quantifiedCount = snapshot.evidence.filter((e) =>
    isQuantifiedProof({
      description: e.description || e.raw_input,
      impact: e.impact || e.polished_bullet,
      metric: e.metric,
      polished_bullet: e.polished_bullet,
    }),
  ).length;
  const categories = ["Leadership", "Revenue", "Cost", "People", "Transformation", "Customer"];

  const doPolish = async () => {
    setLoading(true);
    try {
      const result = await polish({ data: { rawInput: raw, numbers, category } });
      setDraft({
        polished_bullet: String(result.polished_bullet ?? ""),
        quality_score: Number(result.quality_score ?? 0),
        quality_note: String(result.quality_note ?? ""),
      });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not polish this achievement");
    } finally {
      setLoading(false);
    }
  };

  const doSave = async () => {
    if (!draft) return;
    setSaving(true);
    try {
      const res = await save({
        data: {
          rawInput: raw,
          polishedBullet: draft.polished_bullet,
          qualityScore: draft.quality_score,
          qualityNote: draft.quality_note,
          category,
          metric: numbers.trim() || undefined,
        },
      });
      setRaw("");
      setNumbers("");
      setDraft(null);
      await invalidateCareerSync(qc);
      showRewardToast({
        actionLabel: `Achievement saved · Evidence ${res.evidenceScore} · CPI ${res.cpi}`,
        xpAwarded: res.xpAwarded,
        coinsAwarded: res.coinsAwarded,
        dailyCapReached: res.dailyCapReached,
        limitNote: res.actionLimitReached ? "Daily proof reward limit (3/day) reached." : undefined,
      });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not save achievement");
    } finally {
      setSaving(false);
    }
  };

  const doDelete = async (id: string) => {
    try {
      const res = await remove({ data: { id } });
      await invalidateCareerSync(qc);
      toast.success(`Achievement removed · Evidence ${res.evidenceScore} · CPI ${res.cpi}`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not delete achievement");
    }
  };

  return (
    <section>
      <div className="grid lg:grid-cols-[0.7fr_1.3fr] gap-6">
        <div className="border border-gold/30 bg-card rounded-lg p-6">
          <p className="text-xs uppercase tracking-widest text-gold">Live Evidence Score</p>
          <div className="mt-2 text-6xl font-display font-black">{score}</div>
          <p className="mt-2 text-sm text-muted-foreground">
            Quantity 40% · Quality 40% · Diversity 20%
          </p>
          <p className="mt-4 text-xs text-muted-foreground">
            {quantifiedCount} of 3+ numbered results saved for your Achievement Vault milestone.
          </p>
        </div>

        <div className="border border-border bg-card rounded-lg p-6">
          <h2 className="text-2xl font-display font-black">Add a career win</h2>
          <textarea
            value={raw}
            onChange={(e) => setRaw(e.target.value)}
            className="mt-4 min-h-28 w-full border border-border bg-background p-3 rounded-md"
            placeholder="Describe the rough achievement..."
          />
          <div className="mt-3 grid sm:grid-cols-2 gap-3">
            <input
              value={numbers}
              onChange={(e) => setNumbers(e.target.value)}
              className="border border-border bg-background p-3 rounded-md"
              placeholder="Known numbers (e.g. +24% ARR, Rs 4Cr)"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="border border-border bg-background p-3 rounded-md"
            >
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <Button
            onClick={() => void doPolish()}
            disabled={loading || raw.trim().length < 10}
            className="mt-4 bg-gold text-background"
          >
            {loading ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <Sparkles className="size-4" />
            )}{" "}
            {loading ? "Polishing your achievement..." : "Draft Q-STAR bullet"}
          </Button>
          {draft && (
            <div className="mt-5 border border-gold/30 rounded-md p-4">
              <div className="flex justify-between text-xs text-gold">
                <span>EDITABLE DRAFT</span>
                <b>{draft.quality_score}/100</b>
              </div>
              <textarea
                value={draft.polished_bullet}
                onChange={(e) => setDraft({ ...draft, polished_bullet: e.target.value })}
                className="mt-3 min-h-24 w-full bg-transparent border border-border p-3 rounded-md"
              />
              <p className="mt-2 text-xs text-muted-foreground">{draft.quality_note}</p>
              <Button onClick={() => void doSave()} disabled={saving} className="mt-3">
                {saving ? (
                  <LoaderCircle className="size-4 animate-spin" />
                ) : (
                  <Check className="size-4" />
                )}{" "}
                Save to vault
              </Button>
            </div>
          )}
        </div>
      </div>

      <div ref={reportRef} className="mt-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-display font-black">Achievement Vault</h2>
            <p className="text-muted-foreground">
              {snapshot.evidence.length} evidence signals across{" "}
              {new Set(snapshot.evidence.map((e) => e.category)).size} categories.
            </p>
          </div>
          <Button
            variant="outline"
            onClick={() =>
              reportRef.current && downloadElementPdf(reportRef.current, "achievement-vault")
            }
          >
            <Download className="size-4" /> Export PDF
          </Button>
        </div>

        <div className="mt-5 grid md:grid-cols-2 gap-4">
          {snapshot.evidence.map((entry) => (
            <article key={String(entry.id)} className="border border-border bg-card rounded-md p-5">
              <div className="flex justify-between gap-2">
                <span className="text-xs text-gold uppercase">{String(entry.category)}</span>
                <span className="text-xs font-bold">
                  {entry.quality_score != null ? `${entry.quality_score}/100` : "Proof"}
                </span>
              </div>
              {entry.title && (
                <h3 className="mt-2 font-display font-bold text-sm">{entry.title}</h3>
              )}
              <p className="mt-2 text-sm">{String(entry.polished_bullet)}</p>
              {entry.quality_note && (
                <p className="mt-2 text-xs text-muted-foreground">{String(entry.quality_note)}</p>
              )}
              <Button
                size="icon"
                variant="ghost"
                className="mt-3 text-destructive"
                onClick={() => void doDelete(String(entry.id))}
                aria-label="Delete achievement"
              >
                <Trash2 className="size-4" />
              </Button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function EnergyRewrite({ rewrites }: { rewrites: EnergyRewriteItem[] }) {
  const rewrite = useServerFn(rewriteExecutiveMessage);
  const qc = useQueryClient();
  const [text, setText] = useState("");
  const [type, setType] = useState("Email");
  const [result, setResult] = useState<EnergyRewriteItem | null>(null);
  const [loading, setLoading] = useState(false);

  return (
    <section className="mt-12 border-t border-border pt-10">
      <p className="text-xs uppercase tracking-widest text-gold">Always available</p>
      <h2 className="mt-2 text-3xl font-display font-black">Executive Rewrite Studio</h2>
      <div className="mt-5 grid md:grid-cols-[0.8fr_1.2fr] gap-3">
        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="border border-border bg-card p-3 rounded-md"
        >
          <option>Email</option>
          <option>Slack</option>
          <option>Meeting</option>
          <option>Presentation</option>
        </select>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="min-h-28 border border-border bg-card p-3 rounded-md"
          placeholder="Paste your draft message..."
        />
      </div>
      <Button
        className="mt-3"
        disabled={loading || text.trim().length < 10}
        onClick={async () => {
          setLoading(true);
          try {
            const saved = await rewrite({ data: { text, contextType: type } });
            setResult(saved);
            await qc.invalidateQueries({ queryKey: ["career-workspace"] });
          } catch (e) {
            toast.error(e instanceof Error ? e.message : "Rewrite failed");
          } finally {
            setLoading(false);
          }
        }}
      >
        {loading ? (
          <LoaderCircle className="size-4 animate-spin" />
        ) : (
          <Sparkles className="size-4" />
        )}
        {loading ? "Strengthening your message..." : "Strengthen message"}
      </Button>
      {result && (
        <div className="mt-5 border border-gold/30 bg-card p-5 rounded-md">
          <p className="whitespace-pre-wrap">{result.rewritten_text}</p>
          <Button
            size="sm"
            variant="outline"
            className="mt-4"
            onClick={() => {
              void navigator.clipboard.writeText(result.rewritten_text);
              toast.success("Copied");
            }}
          >
            <Clipboard className="size-4" /> Copy
          </Button>
        </div>
      )}
      {rewrites.length > 0 && (
        <details className="mt-6 border border-border rounded-md p-4">
          <summary className="cursor-pointer font-semibold">
            Rewrite history ({rewrites.length})
          </summary>
          <div className="mt-4 space-y-3">
            {rewrites.map((item) => (
              <div key={item.id} className="border-t border-border pt-3">
                <span className="text-xs text-gold">{item.context_type}</span>
                <p className="mt-1 text-sm">{item.rewritten_text}</p>
              </div>
            ))}
          </div>
        </details>
      )}
    </section>
  );
}

function Loading({ text }: { text: string }) {
  return (
    <div className="min-h-[60vh] text-foreground grid place-items-center">
      <div className="text-center">
        <LoaderCircle className="mx-auto size-10 animate-spin text-gold" />
        <p className="mt-5 font-display font-bold">{text}</p>
        <p className="mt-2 text-sm text-muted-foreground">BlueChip AI is connecting the signals.</p>
      </div>
    </div>
  );
}
