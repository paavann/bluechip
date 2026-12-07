import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  CircleNotch as Loader2,
  FloppyDisk as Save,
  Flame,
  CalendarBlank as Calendar,
  Sparkle as Sparkles,
  GraduationCap,
  Robot as Bot,
  Lightning as Zap,
  Lock,
  Medal as Award,
  Target,
  TrendUp as TrendingUp,
  FileText,
  LinkedinLogo as Linkedin,
  Briefcase,
  ArrowUpRight,
  Coins,
  ShieldCheck,
  Receipt as ReceiptText,
  ArrowDownLeft,
  ArrowUpRight as ArrowSpend,
} from "@phosphor-icons/react";
import { toast } from "sonner";
import { useMe } from "@/components/layout/AppShell";
import { ProfileResumeCard } from "@/components/profile/ProfileResumeCard";
import { getProfileStats, updateProfile } from "@/lib/me.functions";
import { listTransactions, type TransactionListItem } from "@/lib/rewards.functions";
import { COURSES } from "@bluechip/shared/courses";
import { MAX_STREAK_SHIELDS } from "@bluechip/shared/rewards";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const profileSearchSchema = z.object({
  tab: z.enum(["overview", "history"]).optional(),
});

export const Route = createFileRoute("/_authenticated/profile")({
  validateSearch: profileSearchSchema,
  head: () => ({ meta: [{ title: "Profile — Bluechip CareerOS™" }] }),
  component: Profile,
});

type MeData = NonNullable<ReturnType<typeof useMe>["data"]>;
type MeProfile = MeData["profile"];
type MeScores = MeData["scores"];
type ProfileStatsData = Awaited<ReturnType<typeof getProfileStats>>;

const SCORE_KEYS = [
  ["C·Clarity", "clarity"],
  ["A·Authority", "authority"],
  ["R·Reach", "reach"],
  ["E·Evidence", "evidence"],
  ["E·Energy", "energy"],
  ["R·Revenue", "revenue"],
] as const;

const GOAL_OPTIONS = [
  "Get promoted",
  "Find a new job",
  "Get a salary raise",
  "Build external visibility",
  "Grow my consulting income",
];
const TIMELINE_OPTIONS = ["3 months", "6 months", "12 months"];
const INDUSTRY_OPTIONS = ["Tech", "BFSI", "Consulting", "Manufacturing", "Healthcare", "Other"];

function Profile() {
  const { data, isLoading } = useMe();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const fetchStats = useServerFn(getProfileStats);
  const { data: stats } = useQuery({
    queryKey: ["profile-stats"],
    queryFn: () => fetchStats(),
    staleTime: 30_000,
  });

  if (isLoading || !data) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-20 grid place-items-center">
        <Loader2 className="size-5 animate-spin" />
      </div>
    );
  }

  const activeTab = search.tab === "history" ? "history" : "overview";

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 space-y-8">
      <IdentityCard p={data.profile} />

      <Tabs
        value={activeTab}
        onValueChange={(next) => {
          void navigate({
            search: (prev) => ({
              ...prev,
              tab: next === "history" ? "history" : undefined,
            }),
            replace: true,
          });
        }}
        className="space-y-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-3">
          <TabsList className="h-auto bg-card/50 border border-border p-1 rounded-xl">
            <TabsTrigger
              value="overview"
              className="px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] rounded-lg border-b-2 border-transparent data-[state=active]:border-gold data-[state=active]:bg-surface-elevated data-[state=active]:text-foreground"
            >
              Overview
            </TabsTrigger>
            <TabsTrigger
              value="history"
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] rounded-lg border-b-2 border-transparent data-[state=active]:border-gold data-[state=active]:bg-surface-elevated data-[state=active]:text-foreground"
            >
              <ReceiptText className="size-3.5" />
              Transaction History
            </TabsTrigger>
          </TabsList>

          <div className="flex items-center gap-3 text-xs font-medium">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold/10 border border-gold/30 text-gold font-semibold">
              <Coins className="size-3.5" /> {data.profile.coins.toLocaleString()} Coins
            </span>
            <Link
              to="/store"
              className="inline-flex items-center gap-1 text-royal-text hover:underline"
            >
              Coin Store <ArrowUpRight className="size-3.5" />
            </Link>
          </div>
        </div>

        <TabsContent value="overview" className="mt-0 space-y-8">
          <CpiBreakdown cpi={data.profile.cpi_score} scores={data.scores} />
          <ProfileResumeCard userId={data.profile.id} variant="full" />
          <ProgressTracker stats={stats} />
          <AchievementsGrid profile={data.profile} scores={data.scores} stats={stats} />
          <EditableProfile profile={data.profile} />
          <QuickLinks linkedinUrl={data.profile.linkedin_url} savedResume={data.savedResume} />
        </TabsContent>

        <TabsContent value="history" className="mt-0">
          <TransactionHistoryTab profile={data.profile} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

/* ---------- 1. Identity Card ---------- */
function IdentityCard({ p }: { p: MeProfile }) {
  const joinDate = p.created_at
    ? new Date(p.created_at).toLocaleDateString("en-US", { month: "short", year: "numeric" })
    : "—";
  return (
    <div className="bc-card rounded-xl p-6 sm:p-8 relative overflow-hidden">
      <div className="relative flex flex-col md:flex-row items-start md:items-center gap-6">
        <div className="size-24 sm:size-28 rounded-2xl bg-surface-elevated border-2 border-gold/60 grid place-items-center text-4xl font-display font-bold text-gold uppercase">
          {p.display_name?.slice(0, 1) ?? "O"}
        </div>
        <div className="flex-1 min-w-0">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold/15 border border-gold/40 bc-eyebrow text-gold mb-3">
            <Award className="size-3" /> BlueChip Member
          </div>
          <h1 className="font-display font-bold text-3xl sm:text-4xl tracking-tight">
            {p.display_name}
          </h1>
          <p className="text-muted-foreground mt-1.5 text-sm">
            {p.job_title ? `${p.job_title}` : "Add your current role"}
            {p.industry ? ` · ${p.industry}` : ""}
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-4 text-xs">
            {p.primary_goal && (
              <span className="inline-flex items-center gap-1.5">
                <Target className="size-3.5 text-royal-text" />
                <span className="text-muted-foreground">Goal:</span>
                <span className="font-semibold">{p.primary_goal}</span>
              </span>
            )}
            {p.target_timeline && (
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="size-3.5 text-gold" />
                <span className="text-muted-foreground">Target:</span>
                <span className="font-semibold">{p.target_timeline}</span>
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 text-muted-foreground">
              <Award className="size-3.5 text-gold" />
              BlueChip Member since{" "}
              <span className="text-foreground font-semibold">{joinDate}</span>
            </span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-5">
          <StreakBox label="Current" value={p.streak_days} />
          <StreakBox label="Longest" value={p.streak_days /* best we have */} muted />
        </div>
      </div>
    </div>
  );
}

function StreakBox({ label, value, muted }: { label: string; value: number; muted?: boolean }) {
  return (
    <div
      className={`rounded-xl border px-5 py-4 text-center ${muted ? "border-border bg-surface-elevated/50" : "border-gold/40 bg-gold/10"}`}
    >
      <div className="flex items-center justify-center gap-1 font-display font-bold text-2xl tabular-nums">
        <Flame className={`size-4 ${muted ? "text-muted-foreground" : "text-orange-400"}`} />
        {value}
      </div>
      <div className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground font-semibold mt-1">
        {label} streak
      </div>
    </div>
  );
}

/* ---------- 2. CPI Breakdown ---------- */
function CpiBreakdown({ cpi, scores }: { cpi: number; scores: MeScores }) {
  const entries = SCORE_KEYS.map(([label, key]) => ({ label, key, value: scores[key] as number }));
  const strongest = [...entries].sort((a, b) => b.value - a.value)[0];
  const weakest = [...entries].sort((a, b) => a.value - b.value)[0];

  return (
    <div className="bc-card rounded-xl p-6 md:p-8">
      <SectionHeader eyebrow="Telemetry" title="Career Power Index" />
      <div className="grid md:grid-cols-[1fr_1.2fr] gap-8 mt-6 items-center">
        <div className="flex flex-col items-center">
          <RadarChart entries={entries} />
          <div className="mt-4 text-center">
            <div className="font-display font-bold text-5xl text-gold tabular-nums">{cpi}</div>
            <div className="bc-eyebrow text-muted-foreground mt-1">Overall CPI Score</div>
          </div>
        </div>
        <div className="space-y-3.5">
          {entries.map((e) => (
            <div key={e.key}>
              <div className="flex justify-between bc-eyebrow mb-1.5">
                <span className="text-muted-foreground">{e.label}</span>
                <span className="font-bold text-foreground">{e.value}</span>
              </div>
              <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                <div
                  className="h-full bg-royal transition-all"
                  style={{ width: `${Math.min(100, Math.max(0, e.value))}%` }}
                />
              </div>
            </div>
          ))}
          <div className="flex flex-wrap gap-2 pt-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-success/15 border border-success/40 bc-eyebrow text-success">
              <TrendingUp className="size-3" /> Strongest · {strongest.label}
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gold/15 border border-gold/40 bc-eyebrow text-gold">
              <Target className="size-3" /> Focus · {weakest.label}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function RadarChart({ entries }: { entries: { label: string; value: number }[] }) {
  const size = 240;
  const cx = size / 2;
  const cy = size / 2;
  const r = 90;
  const n = entries.length;
  const point = (i: number, v: number) => {
    const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
    const ratio = Math.min(1, Math.max(0, v / 100));
    return [cx + Math.cos(angle) * r * ratio, cy + Math.sin(angle) * r * ratio];
  };
  const axis = (i: number) => {
    const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
    return [cx + Math.cos(angle) * r, cy + Math.sin(angle) * r];
  };
  const poly = entries.map((e, i) => point(i, e.value).join(",")).join(" ");

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {[0.25, 0.5, 0.75, 1].map((s) => (
        <polygon
          key={s}
          points={entries
            .map((_, i) => {
              const [x, y] = axis(i);
              return `${cx + (x - cx) * s},${cy + (y - cy) * s}`;
            })
            .join(" ")}
          fill="none"
          stroke="var(--border-control)"
          strokeWidth={1}
          opacity={0.3}
        />
      ))}
      {entries.map((_, i) => {
        const [x, y] = axis(i);
        return (
          <line
            key={i}
            x1={cx}
            y1={cy}
            x2={x}
            y2={y}
            stroke="var(--border-control)"
            strokeWidth={1}
            opacity={0.3}
          />
        );
      })}
      <polygon
        points={poly}
        fill="#2a5dfa"
        fillOpacity={0.28}
        stroke="#82a6ff"
        strokeWidth={1.75}
      />
      {entries.map((e, i) => {
        const [x, y] = axis(i);
        const lx = cx + (x - cx) * 1.18;
        const ly = cy + (y - cy) * 1.18;
        return (
          <text
            key={i}
            x={lx}
            y={ly}
            textAnchor="middle"
            dominantBaseline="middle"
            className="fill-muted-foreground"
            fontSize={9}
            fontFamily="ui-monospace, monospace"
          >
            {e.label.split("·")[0]}
          </text>
        );
      })}
    </svg>
  );
}

/* ---------- 3. Progress Tracker ---------- */
function ProgressTracker({ stats }: { stats: ProfileStatsData | undefined }) {
  const xpThis = stats?.xpThisMonth ?? 0;
  const xpLast = stats?.xpLastMonth ?? 0;
  const diff = xpThis - xpLast;
  const inProgress = (stats?.coursesProgress ?? []).filter((c) => !c.done && c.completed > 0);

  return (
    <div className="bc-card rounded-xl p-6 md:p-8">
      <SectionHeader eyebrow="Momentum" title="This month's progress" />
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-6">
        <StatTile
          icon={<Zap className="size-4 text-gold" />}
          label="XP this month"
          value={xpThis.toLocaleString()}
          sub={diff >= 0 ? `+${diff} vs last month` : `${diff} vs last month`}
          good={diff >= 0}
        />
        <StatTile
          icon={<Sparkles className="size-4 text-gold" />}
          label="Career proofs"
          value={`${stats?.proofsCount ?? 0}`}
          sub={`${stats?.applicationsCount ?? 0} apps · ${stats?.weeklyReviewsCount ?? 0} reviews`}
        />
        <StatTile
          icon={<GraduationCap className="size-4 text-royal-text" />}
          label="Courses completed"
          value={`${stats?.coursesCompleted ?? 0} / ${COURSES.length}`}
          sub={inProgress.length ? `${inProgress.length} in progress` : "Pick a course to start"}
        />
        <StatTile
          icon={<Briefcase className="size-4 text-emerald-400" />}
          label="Interviews landed"
          value={`${stats?.interviewsCount ?? 0}`}
          sub={`${stats?.applicationsCount ?? 0} tracked apps`}
        />
        <StatTile
          icon={<Bot className="size-4 text-fuchsia-400" />}
          label="AI tools used"
          value={`${stats?.aiToolsUsed ?? 0}`}
          sub="Unique copilots"
        />
        <StatTile
          icon={<TrendingUp className="size-4 text-amber-400" />}
          label="C.A.R.E.E.R. engines"
          value={`${stats?.enginesOpened ?? 0}`}
          sub="Opened"
        />
      </div>

      {inProgress.length > 0 && (
        <div className="mt-6 space-y-3">
          <div className="bc-eyebrow text-muted-foreground">In-progress courses</div>
          {inProgress.map((c) => {
            const course = COURSES.find((x) => x.slug === c.slug);
            if (!course) return null;
            const pct = Math.round((c.completed / course.modules.length) * 100);
            return (
              <Link
                key={c.slug}
                to="/courses/$slug"
                params={{ slug: c.slug }}
                className="block group"
              >
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-medium group-hover:text-gold">{course.title}</span>
                  <span className="font-medium tabular-nums text-muted-foreground">{pct}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
                  <div className="h-full bg-royal" style={{ width: `${pct}%` }} />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

function StatTile({
  icon,
  label,
  value,
  sub,
  good,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub?: string;
  good?: boolean;
}) {
  return (
    <div className="rounded-xl border border-border bg-surface-elevated p-4">
      <div className="flex items-center gap-2 bc-eyebrow text-muted-foreground">
        {icon}
        {label}
      </div>
      <div className="font-display font-bold text-2xl mt-2 tabular-nums">{value}</div>
      {sub && (
        <div
          className={`text-[11px] mt-0.5 ${good === undefined ? "text-muted-foreground" : good ? "text-emerald-400" : "text-orange-400"}`}
        >
          {sub}
        </div>
      )}
    </div>
  );
}

/* ---------- 4. Achievements ---------- */
function AchievementsGrid({
  profile,
  scores,
  stats,
}: {
  profile: MeProfile;
  scores: MeScores;
  stats: ProfileStatsData | undefined;
}) {
  const courseSlugsDone = new Set(
    (stats?.coursesProgress ?? []).filter((c) => c.done).map((c) => c.slug),
  );
  const BADGES = [
    {
      key: "day1",
      label: "Day 1",
      desc: "Joined BlueChip CareerOS",
      earned: !!profile.created_at,
      date: profile.created_at,
    },
    {
      key: "first-proof",
      label: "First Proof",
      desc: "Logged your first Career Proof Point",
      earned: (stats?.proofsCount ?? 0) >= 1,
    },
    {
      key: "7-streak",
      label: "7-Day Streak",
      desc: "7 day streak maintained",
      earned: (profile.streak_days ?? 0) >= 7,
    },
    {
      key: "course-grad",
      label: "Course Graduate",
      desc: "Finished a full course",
      earned: (stats?.coursesCompleted ?? 0) >= 1,
    },
    {
      key: "authority",
      label: "Authority Builder",
      desc: "Authority score > 50",
      earned: (scores.authority ?? 0) > 50,
    },
    {
      key: "negotiator",
      label: "Negotiator",
      desc: "Finished Negotiate Like a Director",
      earned: courseSlugsDone.has("negotiate-director"),
    },
    {
      key: "ai-op",
      label: "AI Operator",
      desc: "Finished AI-First Career Operator",
      earned: courseSlugsDone.has("ai-first-operator"),
    },
    {
      key: "first-app",
      label: "In the Arena",
      desc: "Submitted your first tracked job application",
      earned: (stats?.applicationsCount ?? 0) >= 1,
    },
    {
      key: "power",
      label: "Power Player",
      desc: "CPI score > 75",
      earned: (profile.cpi_score ?? 0) > 75,
    },
  ];

  return (
    <div className="bc-card rounded-xl p-6 md:p-8">
      <SectionHeader eyebrow="Achievements" title="Badge vault" />
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 gap-3 mt-6">
        {BADGES.map((b) => (
          <div
            key={b.key}
            className={`rounded-xl border p-4 flex items-start gap-3 transition-colors ${
              b.earned
                ? "border-gold/45 bg-surface-elevated"
                : "border-border bg-surface/60 opacity-60"
            }`}
          >
            <div
              className={`size-10 shrink-0 rounded-lg grid place-items-center ${
                b.earned ? "bg-gold text-primary-foreground" : "bg-secondary text-muted-foreground"
              }`}
            >
              {b.earned ? <Award className="size-5" /> : <Lock className="size-4" />}
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold leading-tight">{b.label}</div>
              <div className="text-[11px] text-muted-foreground leading-snug mt-0.5">{b.desc}</div>
              {b.earned && b.date && (
                <div className="text-[11px] font-semibold text-gold mt-1.5">
                  {new Date(b.date).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- 5. Editable Profile ---------- */
type EditableProfileForm = {
  display_name: string;
  job_title: string;
  industry: string;
  current_company: string;
  city: string;
  years_experience: string;
  linkedin_url: string;
  target_role: string;
  primary_goal: string;
  target_timeline: string;
};

function profileToForm(profile: MeProfile): EditableProfileForm {
  return {
    display_name: profile.display_name ?? "",
    job_title: profile.job_title ?? "",
    industry: profile.industry ?? "",
    current_company: profile.current_company ?? "",
    city: profile.city ?? "",
    years_experience: profile.years_experience != null ? String(profile.years_experience) : "",
    linkedin_url: profile.linkedin_url ?? "",
    target_role: profile.target_role ?? "",
    primary_goal: profile.primary_goal ?? "",
    target_timeline: profile.target_timeline ?? "",
  };
}

function EditableProfile({ profile }: { profile: MeProfile }) {
  const qc = useQueryClient();
  const update = useServerFn(updateProfile);
  const [f, setF] = useState<EditableProfileForm>(() => profileToForm(profile));

  useEffect(() => {
    setF(profileToForm(profile));
  }, [profile]);

  const set = (k: keyof EditableProfileForm, v: string) => setF((s) => ({ ...s, [k]: v }));

  const mut = useMutation({
    mutationFn: () =>
      update({
        data: {
          display_name: f.display_name.trim() || undefined,
          job_title: f.job_title.trim() || undefined,
          industry: f.industry || undefined,
          current_company: f.current_company.trim() || undefined,
          city: f.city.trim() || undefined,
          years_experience: f.years_experience === "" ? null : Number(f.years_experience),
          linkedin_url: f.linkedin_url.trim() || "",
          target_role: f.target_role.trim() || undefined,
          primary_goal: f.primary_goal || undefined,
          target_timeline: f.target_timeline || undefined,
        },
      }),
    onSuccess: () => {
      toast.success("Profile updated");
      qc.invalidateQueries({ queryKey: ["me"] });
    },
    onError: (e: Error) => toast.error(e.message || "Failed"),
  });

  return (
    <div className="bc-card rounded-xl p-6 md:p-8">
      <SectionHeader eyebrow="Identity" title="My career profile" />
      <div className="grid md:grid-cols-2 gap-4 mt-6">
        <TextField
          label="Full name"
          value={f.display_name}
          onChange={(v) => set("display_name", v)}
        />
        <TextField
          label="Current role / title"
          value={f.job_title}
          onChange={(v) => set("job_title", v)}
        />
        <SelectField
          label="Industry / sector"
          value={f.industry}
          onChange={(v) => set("industry", v)}
          options={INDUSTRY_OPTIONS}
        />
        <TextField
          label="Current company"
          value={f.current_company}
          onChange={(v) => set("current_company", v)}
          placeholder="Optional"
        />
        <TextField
          label="City"
          value={f.city}
          onChange={(v) => set("city", v)}
          placeholder="Bengaluru"
        />
        <TextField
          label="Years of experience"
          type="number"
          value={String(f.years_experience)}
          onChange={(v) => set("years_experience", v)}
        />
        <TextField
          label="LinkedIn URL"
          value={f.linkedin_url}
          onChange={(v) => set("linkedin_url", v)}
          placeholder="https://linkedin.com/in/…"
        />
        <TextField
          label="Target role"
          value={f.target_role}
          onChange={(v) => set("target_role", v)}
          placeholder="What you're aiming for"
        />
        <SelectField
          label="Career goal"
          value={f.primary_goal}
          onChange={(v) => set("primary_goal", v)}
          options={GOAL_OPTIONS}
        />
        <SelectField
          label="Target timeline"
          value={f.target_timeline}
          onChange={(v) => set("target_timeline", v)}
          options={TIMELINE_OPTIONS}
        />
      </div>
      <button
        onClick={() => mut.mutate()}
        disabled={mut.isPending}
        className="bc-btn-motion bc-btn-gold mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold disabled:opacity-50 cursor-pointer"
      >
        {mut.isPending ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
        Save changes
      </button>
    </div>
  );
}

function TextField({
  label,
  value,
  onChange,
  placeholder,
  type,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <label className="space-y-1.5 block">
      <div className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
        {label}
      </div>
      <input
        type={type ?? "text"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3.5 py-2 rounded-lg bg-input border border-border-control text-base md:text-sm text-foreground focus-visible:border-gold focus-visible:outline-2 focus-visible:outline-gold/30"
      />
    </label>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  return (
    <label className="space-y-1.5 block">
      <div className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
        {label}
      </div>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3.5 py-2 rounded-lg bg-input border border-border-control text-base md:text-sm text-foreground focus-visible:border-gold focus-visible:outline-2 focus-visible:outline-gold/30"
      >
        <option value="">Select…</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </label>
  );
}

/* ---------- 6. Quick Links ---------- */
type QuickLinkRoute = "/courses" | "/jobs" | "/store" | "/resume-studio";

function QuickLinks({
  linkedinUrl,
  savedResume,
}: {
  linkedinUrl: string | null;
  savedResume: MeData["savedResume"];
}) {
  return (
    <div className="bc-card rounded-xl p-6 md:p-8">
      <SectionHeader eyebrow="Shortcuts" title="Quick links" />
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mt-6">
        <QuickBtn
          icon={<FileText className="size-4" />}
          label="My Resume"
          sub={savedResume ? savedResume.fileName : "Upload or review"}
          to="/resume-studio"
        />
        <QuickBtn
          icon={<Linkedin className="size-4" />}
          label="My LinkedIn"
          sub={linkedinUrl ? "View profile" : "Add URL above"}
          href={linkedinUrl || undefined}
          onClick={
            !linkedinUrl
              ? () => toast.info("Add your LinkedIn URL in My career profile")
              : undefined
          }
        />
        <QuickBtn
          icon={<GraduationCap className="size-4" />}
          label="My Courses"
          sub="Track progress"
          to="/courses"
        />
        <QuickBtn
          icon={<Briefcase className="size-4" />}
          label="Job Tracker"
          sub="Pipeline & offers"
          to="/jobs"
        />
        <QuickBtn
          icon={<Coins className="size-4" />}
          label="Coin Store"
          sub="Shields & resume checks"
          to="/store"
        />
      </div>
    </div>
  );
}

function QuickBtn({
  icon,
  label,
  sub,
  to,
  href,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  sub: string;
  to?: QuickLinkRoute;
  href?: string;
  onClick?: () => void;
}) {
  const body = (
    <div className="group bc-btn-motion rounded-xl border border-border bg-surface-elevated p-4 hover:border-border-control transition-colors h-full flex flex-col">
      <div className="flex items-center justify-between">
        <div className="size-9 rounded-lg bg-gold/15 border border-gold/40 grid place-items-center text-gold">
          {icon}
        </div>
        <ArrowUpRight className="size-4 text-muted-foreground group-hover:text-gold transition-colors" />
      </div>
      <div className="mt-3 text-sm font-bold">{label}</div>
      <div className="text-[11px] text-muted-foreground mt-0.5">{sub}</div>
    </div>
  );
  if (href) {
    return (
      <a href={href} target="_blank" rel="noreferrer noopener" className="block">
        {body}
      </a>
    );
  }
  if (to) {
    return (
      <Link to={to} className="block">
        {body}
      </Link>
    );
  }
  return (
    <button type="button" onClick={onClick} className="text-left block">
      {body}
    </button>
  );
}

/* ---------- 7. Transaction History Tab ---------- */
type TxFilter = "all" | "earn" | "spend";

const FILTER_OPTIONS: { value: TxFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "earn", label: "Earned" },
  { value: "spend", label: "Spent" },
];

const KIND_BADGE: Record<TransactionListItem["event_kind"], { label: string; cls: string }> = {
  earn: {
    label: "Earned",
    cls: "border-success/40 bg-success/15 text-success",
  },
  spend: {
    label: "Spent",
    cls: "border-amber-500/40 bg-amber-500/10 text-amber-300",
  },
  shield: {
    label: "Shield",
    cls: "border-royal/40 bg-royal/15 text-royal-text",
  },
  admin: {
    label: "Adjustment",
    cls: "border-gold/40 bg-gold/15 text-gold",
  },
  legacy: {
    label: "Legacy",
    cls: "border-border bg-card/60 text-muted-foreground",
  },
};

function formatTxTimestamp(createdAt: string): string {
  const dt = new Date(createdAt);
  if (Number.isNaN(dt.getTime())) return createdAt;
  return dt.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function formatSignedDelta(value: number, unit: string): string {
  if (value === 0) return "—";
  const prefix = value > 0 ? "+" : "";
  return `${prefix}${value.toLocaleString()} ${unit}`;
}

function TransactionHistoryTab({ profile }: { profile: MeProfile }) {
  const [filter, setFilter] = useState<TxFilter>("all");
  const fetchTransactions = useServerFn(listTransactions);

  const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage, error } =
    useInfiniteQuery({
      queryKey: ["transactions", filter],
      initialPageParam: 0,
      queryFn: ({ pageParam }) =>
        fetchTransactions({ data: { filter, limit: 25, offset: pageParam } }),
      getNextPageParam: (lastPage, allPages) => {
        if (!lastPage.hasMore) return undefined;
        return allPages.reduce((sum, page) => sum + page.items.length, 0);
      },
      staleTime: 15_000,
    });

  const items = data?.pages.flatMap((p) => p.items) ?? [];
  const total = data?.pages[0]?.total ?? 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatTile
          icon={<Zap className="size-4 text-gold" />}
          label="Total XP balance"
          value={profile.xp.toLocaleString()}
          sub="Reconciled ledger total"
        />
        <StatTile
          icon={<Coins className="size-4 text-gold" />}
          label="Coins balance"
          value={profile.coins.toLocaleString()}
          sub="Available to spend"
        />
        <StatTile
          icon={<ShieldCheck className="size-4 text-emerald-400" />}
          label="Streak Shields"
          value={`${profile.streak_shields ?? 0} / ${MAX_STREAK_SHIELDS}`}
          sub="Auto-protects missed IST day"
        />
        <StatTile
          icon={<FileText className="size-4 text-gold" />}
          label="Extra resume checks"
          value={`${profile.extra_resume_checks ?? 0}`}
          sub="Store credits ready"
        />
      </div>

      <div className="bc-card rounded-xl p-6 md:p-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="bc-eyebrow text-gold">Bank Statement</div>
            <h2
              id="tx-history-heading"
              className="font-display font-bold text-2xl tracking-tight mt-1"
            >
              XP &amp; Coin Ledger
            </h2>
            <p className="text-xs text-muted-foreground mt-1">
              Newest entries first · timestamps shown in IST (Asia/Kolkata).
            </p>
          </div>

          <div
            role="group"
            aria-label="Filter ledger entries"
            className="inline-flex rounded-xl border border-border bg-card/50 p-1"
          >
            {FILTER_OPTIONS.map((opt) => {
              const active = filter === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(opt.value)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-[0.14em] border-b-2 transition-colors cursor-pointer ${
                    active
                      ? "bg-surface-elevated text-foreground border-gold"
                      : "text-muted-foreground border-transparent hover:text-foreground"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {isLoading ? (
          <div className="py-16 grid place-items-center text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-2">
              <Loader2 className="size-4 animate-spin" /> Loading transaction history…
            </span>
          </div>
        ) : error ? (
          <div className="mt-6 rounded-xl border border-destructive/40 bg-destructive/10 p-6 text-sm text-[#fca5a5]">
            Could not load transaction history:{" "}
            {error instanceof Error ? error.message : "Unknown error"}
          </div>
        ) : items.length === 0 ? (
          <div className="mt-6 rounded-xl border border-border bg-surface-elevated/40 p-8 text-center space-y-2">
            <div className="text-sm font-semibold">
              {filter === "spend"
                ? "No store spends yet"
                : filter === "earn"
                  ? "No earned rewards recorded yet"
                  : "No transactions recorded yet"}
            </div>
            <p className="text-xs text-muted-foreground max-w-md mx-auto">
              {filter === "spend"
                ? "Purchases made in the Coin Store (Extra Resume Checks and Streak Shields) will appear here."
                : "Earn XP and Coins from Career Proof Points, Job Tracker milestones, Weekly Career Reviews, and C.A.R.E.E.R. pillar checks."}
            </p>
            <div className="pt-2 flex items-center justify-center gap-4 text-xs font-semibold uppercase tracking-[0.14em]">
              <Link to="/" className="text-royal-text hover:underline">
                Go to Command Center
              </Link>
              <Link to="/store" className="text-gold hover:underline">
                Visit Coin Store
              </Link>
            </div>
          </div>
        ) : (
          <div
            tabIndex={0}
            role="region"
            aria-labelledby="tx-history-heading"
            className="mt-6 overflow-x-auto rounded-xl border border-border bg-surface-elevated/40 focus-visible:outline-2 focus-visible:outline-gold"
          >
            <table className="hidden sm:table w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-border bg-surface-elevated bc-eyebrow text-muted-foreground">
                  <th scope="col" className="py-3 px-4">
                    Date &amp; Time (IST)
                  </th>
                  <th scope="col" className="py-3 px-4">
                    Cause
                  </th>
                  <th scope="col" className="py-3 px-4">
                    Type
                  </th>
                  <th scope="col" className="py-3 px-4 text-right">
                    XP
                  </th>
                  <th scope="col" className="py-3 px-4 text-right">
                    Coins
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {items.map((item) => {
                  const badge = KIND_BADGE[item.event_kind];
                  return (
                    <tr key={item.id} className="hover:bg-accent/20 transition-colors">
                      <td className="py-3.5 px-4 whitespace-nowrap tabular-nums text-xs text-muted-foreground">
                        {formatTxTimestamp(item.created_at)}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-medium text-foreground">{item.displayLabel}</div>
                        {item.reason && item.reason !== item.displayLabel && (
                          <div className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                            {item.reason}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border bc-eyebrow ${badge.cls}`}
                        >
                          {item.event_kind === "spend" ? (
                            <ArrowSpend className="size-3" />
                          ) : item.event_kind === "earn" ? (
                            <ArrowDownLeft className="size-3" />
                          ) : item.event_kind === "shield" ? (
                            <ShieldCheck className="size-3" />
                          ) : null}
                          {badge.label}
                        </span>
                      </td>
                      <td
                        className={`py-3.5 px-4 whitespace-nowrap text-right tabular-nums text-xs font-semibold ${
                          item.amount > 0
                            ? "text-emerald-300"
                            : item.amount < 0
                              ? "text-red-300"
                              : "text-muted-foreground"
                        }`}
                      >
                        {formatSignedDelta(item.amount, "XP")}
                      </td>
                      <td
                        className={`py-3.5 px-4 whitespace-nowrap text-right tabular-nums text-xs font-semibold ${
                          item.coins_delta > 0
                            ? "text-gold"
                            : item.coins_delta < 0
                              ? "text-amber-300"
                              : "text-muted-foreground"
                        }`}
                      >
                        {formatSignedDelta(item.coins_delta, "Coins")}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            <ul className="sm:hidden divide-y divide-border/70">
              {items.map((item) => {
                const badge = KIND_BADGE[item.event_kind];
                return (
                  <li key={item.id} className="p-4 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-medium text-sm">{item.displayLabel}</div>
                        {item.reason && item.reason !== item.displayLabel && (
                          <div className="text-xs text-muted-foreground mt-0.5">{item.reason}</div>
                        )}
                      </div>
                      <span
                        className={`shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full border bc-eyebrow ${badge.cls}`}
                      >
                        {badge.label}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs tabular-nums">
                      <span className="text-muted-foreground">
                        {formatTxTimestamp(item.created_at)}
                      </span>
                      <span className="flex items-center gap-3">
                        <span
                          className={
                            item.amount > 0
                              ? "text-emerald-300"
                              : item.amount < 0
                                ? "text-red-300"
                                : "text-muted-foreground"
                          }
                        >
                          {formatSignedDelta(item.amount, "XP")}
                        </span>
                        <span
                          className={
                            item.coins_delta > 0
                              ? "text-gold"
                              : item.coins_delta < 0
                                ? "text-amber-300"
                                : "text-muted-foreground"
                          }
                        >
                          {formatSignedDelta(item.coins_delta, "Coins")}
                        </span>
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {items.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
            <span className="tabular-nums">
              Showing {items.length} of {total} entries
            </span>
            {hasNextPage && (
              <button
                type="button"
                onClick={() => void fetchNextPage()}
                disabled={isFetchingNextPage}
                className="bc-btn-motion bc-btn-secondary inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-border-control bg-surface-elevated hover:bg-secondary text-foreground text-xs font-semibold uppercase tracking-[0.14em] disabled:opacity-50 cursor-pointer"
              >
                {isFetchingNextPage ? <Loader2 className="size-3.5 animate-spin" /> : null}
                Load older entries
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- shared ---------- */
function SectionHeader({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div>
      <div className="bc-eyebrow text-gold">{eyebrow}</div>
      <h2 className="font-display font-bold text-2xl tracking-tight mt-1">{title}</h2>
    </div>
  );
}
