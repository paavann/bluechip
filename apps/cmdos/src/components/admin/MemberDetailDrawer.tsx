import { computeCpi } from "@bluechip/shared/cpi";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import {
  Briefcase,
  Buildings as Building2,
  CalendarBlank as Calendar,
  ArrowSquareOut as ExternalLink,
  Flame,
  GraduationCap,
  LinkedinLogo as Linkedin,
  MapPin,
  ChatText as MessageSquare,
  PauseCircle,
  PlayCircle,
  FloppyDisk as Save,
  Shield,
  ShieldSlash as ShieldOff,
  Target,
  TrendUp as TrendingUp,
  Trophy,
  X,
  type Icon as LucideIcon,
} from "@phosphor-icons/react";
import { toast } from "sonner";
import {
  buildExpiryPayload,
  toIstDateInputValue,
  type ExpirySelection,
} from "@bluechip/shared/membership";
import {
  adminAdjustUser,
  adminGrantRole,
  adminSetMemberExpiry,
  adminSetMemberStatus,
  adminUpdateMemberNote,
  type AdminMemberRow,
} from "@/lib/admin.functions";
import { ExpiryPresetField } from "./ExpiryPresetField";

function daysSince(iso: string | null) {
  if (!iso) return null;
  const d = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  return d < 0 ? 0 : d;
}

function cpiFromScores(s: AdminMemberRow["scores"]) {
  return computeCpi(s);
}

export function MemberDetailDrawer({
  member: m,
  onClose,
}: {
  member: AdminMemberRow;
  onClose: () => void;
}) {
  const qc = useQueryClient();
  const setStatusFn = useServerFn(adminSetMemberStatus);
  const setExpiryFn = useServerFn(adminSetMemberExpiry);
  const updateNoteFn = useServerFn(adminUpdateMemberNote);
  const adjustFn = useServerFn(adminAdjustUser);
  const grantFn = useServerFn(adminGrantRole);

  const [noteInput, setNoteInput] = useState(m.note ?? "");
  const [xpInput, setXpInput] = useState(String(m.xp));
  const [coinsInput, setCoinsInput] = useState(String(m.coins));
  const [expiry, setExpiry] = useState<ExpirySelection>({
    mode: m.expires_at ? "custom" : "none",
    customDate: toIstDateInputValue(m.expires_at),
  });

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["admin-members"] });
  };

  const statusMut = useMutation({
    mutationFn: (nextStatus: "active" | "paused") =>
      setStatusFn({ data: { id: m.id, status: nextStatus } }),
    onSuccess: (res, nextStatus) => {
      toast.success(
        nextStatus === "paused"
          ? "Member paused — locked out on next click."
          : res.clearedExpiredDate
            ? "Member reactivated and expired end date cleared."
            : "Member reactivated.",
      );
      refresh();
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : "Failed"),
  });

  const expiryMut = useMutation({
    mutationFn: () => setExpiryFn({ data: { id: m.id, ...buildExpiryPayload(expiry) } }),
    onSuccess: () => {
      toast.success("Access end date updated.");
      refresh();
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : "Failed"),
  });

  const noteMut = useMutation({
    mutationFn: () => updateNoteFn({ data: { id: m.id, note: noteInput } }),
    onSuccess: () => {
      toast.success("Note saved.");
      refresh();
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : "Failed"),
  });

  const roleMut = useMutation({
    mutationFn: (action: "grant" | "revoke") => {
      if (!m.user_id)
        throw new Error("User must verify sign-in once before receiving admin access.");
      return grantFn({ data: { userId: m.user_id, role: "admin", action } });
    },
    onSuccess: (_, action) => {
      toast.success(action === "grant" ? "Staff admin granted." : "Admin role revoked.");
      refresh();
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : "Failed"),
  });

  const adjustMut = useMutation({
    mutationFn: () => {
      if (!m.user_id) throw new Error("User has not signed in yet.");
      return adjustFn({
        data: {
          userId: m.user_id,
          xp: Number(xpInput),
          coins: Number(coinsInput),
        },
      });
    },
    onSuccess: () => {
      toast.success("XP & coins updated.");
      refresh();
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : "Failed"),
  });

  const cpi = cpiFromScores(m.scores);
  const days = daysSince(m.last_active_date);
  const pillars = [
    { k: "Clarity", v: m.scores.clarity },
    { k: "Authority", v: m.scores.authority },
    { k: "Reach", v: m.scores.reach },
    { k: "Evidence", v: m.scores.evidence },
    { k: "Energy", v: m.scores.energy },
    { k: "Revenue", v: m.scores.revenue },
  ];
  const weakest = pillars.reduce((a, b) => (b.v < a.v ? b : a), pillars[0]);

  return (
    <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm" onClick={onClose}>
      <div
        className="absolute right-0 top-0 h-full w-full max-w-2xl bg-card border-l border-border overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 bg-card/95 backdrop-blur border-b border-border px-6 py-4 flex items-start justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <div className="size-10 rounded-full bg-gradient-to-br from-electric/40 to-purple/40 grid place-items-center font-bold shrink-0">
              {(m.first_name?.[0] ?? m.display_name?.[0] ?? m.email[0]).toUpperCase()}
            </div>
            <div className="min-w-0">
              <h2 className="font-display font-bold text-xl flex items-center gap-2 flex-wrap">
                <span className="truncate">{m.display_name}</span>
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-gold/20 text-gold">
                  BlueChip Member
                </span>
                {m.is_admin && (
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-electric/20 text-electric">
                    Staff Admin
                  </span>
                )}
              </h2>
              <p className="text-xs text-muted-foreground truncate">{m.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="size-8 grid place-items-center rounded-lg hover:bg-muted"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <Section title="Membership Controls">
            <div className="rounded-xl border border-border bg-background/40 p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs text-muted-foreground">Effective status</div>
                  <div className="font-semibold capitalize">{m.effective_status}</div>
                </div>
                <div className="flex items-center gap-2">
                  {m.effective_status === "paused" || m.effective_status === "expired" ? (
                    <button
                      type="button"
                      disabled={statusMut.isPending}
                      onClick={() => statusMut.mutate("active")}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600/90 hover:bg-emerald-600 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <PlayCircle className="size-3.5" />
                      {m.effective_status === "expired" ? "Reactivate (No expiry)" : "Reactivate"}
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={statusMut.isPending}
                      onClick={() => statusMut.mutate("paused")}
                      className="px-3 py-1.5 rounded-lg border border-destructive/40 bg-destructive/10 hover:bg-destructive/20 text-destructive text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <PauseCircle className="size-3.5" /> Pause access
                    </button>
                  )}
                  {m.user_id && (
                    <button
                      type="button"
                      disabled={roleMut.isPending}
                      onClick={() => roleMut.mutate(m.is_admin ? "revoke" : "grant")}
                      className="px-3 py-1.5 rounded-lg border border-border hover:bg-accent/50 text-xs font-medium inline-flex items-center gap-1.5"
                    >
                      {m.is_admin ? (
                        <>
                          <ShieldOff className="size-3.5 text-destructive" /> Revoke admin
                        </>
                      ) : (
                        <>
                          <Shield className="size-3.5 text-gold" /> Make admin
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-2 border-t border-border pt-3">
                <ExpiryPresetField value={expiry} onChange={setExpiry} />
                <button
                  type="button"
                  disabled={expiryMut.isPending || (expiry.mode === "custom" && !expiry.customDate)}
                  onClick={() => expiryMut.mutate()}
                  className="px-3 py-1.5 rounded-lg bg-electric text-background text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-50"
                >
                  <Save className="size-3" /> Save end date
                </button>
              </div>

              <div className="space-y-2 border-t border-border pt-3">
                <label className="block text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
                  Administrative note
                </label>
                <div className="flex gap-2">
                  <input
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    placeholder="Batch year, referrer, billing note…"
                    className="flex-1 bg-background border border-border rounded-lg px-3 py-1.5 text-sm outline-none focus:border-electric"
                  />
                  <button
                    type="button"
                    disabled={noteMut.isPending}
                    onClick={() => noteMut.mutate()}
                    className="px-3 py-1.5 rounded-lg border border-border hover:bg-accent/50 text-xs font-medium inline-flex items-center gap-1.5"
                  >
                    <Save className="size-3" /> Save
                  </button>
                </div>
              </div>
            </div>
          </Section>

          {m.user_id && (
            <>
              <Section title="Gamification & Adjustments">
                <div className="rounded-xl border border-border bg-background/40 p-4 flex flex-wrap items-end gap-3">
                  <label className="text-xs">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground block mb-1">
                      XP (Lvl {m.level})
                    </span>
                    <input
                      type="number"
                      value={xpInput}
                      onChange={(e) => setXpInput(e.target.value)}
                      className="w-28 bg-background border border-border rounded-lg px-3 py-1.5 text-sm font-mono"
                    />
                  </label>
                  <label className="text-xs">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground block mb-1">
                      Coins
                    </span>
                    <input
                      type="number"
                      value={coinsInput}
                      onChange={(e) => setCoinsInput(e.target.value)}
                      className="w-24 bg-background border border-border rounded-lg px-3 py-1.5 text-sm font-mono"
                    />
                  </label>
                  <button
                    type="button"
                    disabled={adjustMut.isPending}
                    onClick={() => adjustMut.mutate()}
                    className="px-3 py-2 rounded-lg border border-border hover:bg-accent/50 text-xs font-medium"
                  >
                    Update XP & coins
                  </button>
                </div>
              </Section>

              <Section title="Identity">
                <Grid>
                  <Item icon={Building2} label="Company">
                    {m.current_company || "—"}
                  </Item>
                  <Item icon={Briefcase} label="Role">
                    {m.job_title || "—"}
                  </Item>
                  <Item icon={MapPin} label="City">
                    {m.city || "—"}
                  </Item>
                  <Item icon={Calendar} label="Experience">
                    {m.years_experience ? `${m.years_experience} yrs` : "—"}
                  </Item>
                  <Item icon={Target} label="Industry">
                    {m.industry || "—"}
                  </Item>
                  <Item icon={Linkedin} label="LinkedIn">
                    {m.linkedin_url ? (
                      <a
                        href={m.linkedin_url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-electric inline-flex items-center gap-1"
                      >
                        Open <ExternalLink className="size-3" />
                      </a>
                    ) : (
                      m.linkedin_status || "—"
                    )}
                  </Item>
                </Grid>
              </Section>

              <Section title="Career Intent">
                <div className="grid gap-2 text-sm">
                  <Row label="Primary goal">{m.primary_goal || "—"}</Row>
                  <Row label="Target role">{m.target_role || "—"}</Row>
                  <Row label="Timeline">{m.target_timeline || "—"}</Row>
                  <Row label="Last promotion">{m.last_promotion || "—"}</Row>
                  <Row label="Biggest challenge">
                    <span className="text-destructive">{m.biggest_challenge || "—"}</span>
                  </Row>
                </div>
              </Section>

              <Section title={`Career Power Index · ${cpi}`}>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {pillars.map((p) => (
                    <div
                      key={p.k}
                      className={`rounded-lg border p-3 ${
                        p.k === weakest.k
                          ? "border-destructive/60 bg-destructive/5"
                          : "border-border"
                      }`}
                    >
                      <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
                        {p.k}
                      </div>
                      <div className="font-display font-black text-2xl mt-1">{p.v}</div>
                      <div className="h-1 mt-2 rounded bg-muted overflow-hidden">
                        <div
                          className="h-full bg-electric"
                          style={{ width: `${Math.min(100, p.v)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </Section>

              <Section title="Engagement">
                <Grid>
                  <Item icon={Flame} label="Streak">
                    {m.streak_days}d
                  </Item>
                  <Item icon={Trophy} label="Missions done">
                    {m.missions_completed}
                  </Item>
                  <Item icon={Briefcase} label="Jobs in pipeline">
                    {m.jobs_active}/{m.jobs_total}
                  </Item>
                  <Item icon={GraduationCap} label="Courses">
                    {m.courses_completed}/{m.courses_completed + m.courses_in_progress}
                  </Item>
                  <Item icon={MessageSquare} label="AI sessions">
                    {m.ai_conversations}
                  </Item>
                  <Item icon={Calendar} label="Last active">
                    {days === null ? "Never" : `${days}d ago`}
                  </Item>
                  <Item icon={TrendingUp} label="XP · Level">
                    {m.xp.toLocaleString()} · L{m.level}
                  </Item>
                  <Item icon={Target} label="Onboarding">
                    {m.onboarding_completed ? "Complete" : "Incomplete"}
                  </Item>
                </Grid>
              </Section>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-[10px] font-mono uppercase tracking-widest text-electric mb-2">
        {title}
      </div>
      {children}
    </div>
  );
}

function Grid({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-2 gap-2">{children}</div>;
}

function Item({
  icon: Icon,
  label,
  children,
}: {
  icon: LucideIcon;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border border-border p-3 bg-background/40">
      <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
        <Icon className="size-3" /> {label}
      </div>
      <div className="text-sm font-medium mt-1">{children}</div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline gap-3 border-b border-border/50 pb-2 last:border-0">
      <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground w-32 shrink-0">
        {label}
      </span>
      <span className="text-sm flex-1">{children}</span>
    </div>
  );
}
