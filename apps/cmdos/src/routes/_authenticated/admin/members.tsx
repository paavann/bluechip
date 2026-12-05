import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useMemo, useState } from "react";
import {
  CheckCircle as CheckCircle2,
  Clock,
  PauseCircle,
  PlayCircle,
  MagnifyingGlass as Search,
  UploadSimple as Upload,
  UserPlus,
  Users,
  type Icon as LucideIcon,
} from "@phosphor-icons/react";
import { toast } from "sonner";
import type { ExpiryPreset } from "@bluechip/shared/membership";
import { AddMemberDialog } from "@/components/admin/AddMemberDialog";
import { BatchImportDialog } from "@/components/admin/BatchImportDialog";
import { MemberDetailDrawer } from "@/components/admin/MemberDetailDrawer";
import {
  adminListMemberships,
  adminSetMemberExpiry,
  adminSetMemberStatus,
  type AdminMemberRow,
} from "@/lib/admin.functions";

export const Route = createFileRoute("/_authenticated/admin/members")({
  head: () => ({ meta: [{ title: "Admin · Memberships — Bluechip CareerOS™" }] }),
  component: MembersAdmin,
});

const STATUS_TABS = [
  { v: "all", label: "All" },
  { v: "active", label: "Active" },
  { v: "paused", label: "Paused" },
  { v: "expired", label: "Expired" },
] as const;

const GOALS = [
  "Get promoted",
  "Find a new job",
  "Get a salary raise",
  "Build external visibility",
  "Grow my consulting income",
];

const INDUSTRIES = ["Tech", "BFSI", "Consulting", "Manufacturing", "Healthcare", "Other"];

function formatExpiry(iso: string | null) {
  if (!iso) return "No expiry";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function MembersAdmin() {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<(typeof STATUS_TABS)[number]["v"]>("all");
  const [goal, setGoal] = useState("");
  const [industry, setIndustry] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [batchOpen, setBatchOpen] = useState(false);

  const listFn = useServerFn(adminListMemberships);
  const setStatusFn = useServerFn(adminSetMemberStatus);
  const setExpiryFn = useServerFn(adminSetMemberExpiry);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-members", search, status, goal, industry],
    queryFn: () =>
      listFn({
        data: {
          search: search || undefined,
          status,
          goal: goal || undefined,
          industry: industry || undefined,
        },
      }),
  });

  const rows = useMemo(() => data?.rows ?? [], [data?.rows]);
  const counts = data?.counts ?? { all: 0, active: 0, paused: 0, expired: 0 };

  const selectedMember = useMemo(
    () => (selectedId ? (rows.find((r) => r.id === selectedId) ?? null) : null),
    [rows, selectedId],
  );

  const existingEmails = useMemo(() => rows.map((r) => r.email), [rows]);

  const statusMut = useMutation({
    mutationFn: (vars: { id: string; nextStatus: "active" | "paused" }) =>
      setStatusFn({ data: { id: vars.id, status: vars.nextStatus } }),
    onSuccess: (res, vars) => {
      toast.success(
        vars.nextStatus === "paused"
          ? "Member paused."
          : res.clearedExpiredDate
            ? "Member reactivated (expired date cleared)."
            : "Member reactivated.",
      );
      qc.invalidateQueries({ queryKey: ["admin-members"] });
    },
    onError: (e: unknown) =>
      toast.error(e instanceof Error ? e.message : "Failed to update status"),
  });

  const expiryPresetMut = useMutation({
    mutationFn: (vars: { id: string; preset: ExpiryPreset }) =>
      setExpiryFn({ data: { id: vars.id, preset: vars.preset } }),
    onSuccess: () => {
      toast.success("End date updated.");
      qc.invalidateQueries({ queryKey: ["admin-members"] });
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : "Failed to set end date"),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display font-bold text-xl">Member Directory & Access</h2>
          <p className="text-xs text-muted-foreground">
            Only active approved members can request 6-digit OTP login codes and access BlueChip
            CareerOS.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setBatchOpen(true)}
            className="px-3.5 py-2 rounded-xl border border-border bg-card hover:bg-accent/50 text-xs font-semibold inline-flex items-center gap-2 transition-colors"
          >
            <Upload className="size-3.5 text-electric" /> Batch upload / paste
          </button>
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="px-4 py-2 rounded-xl bg-gradient-brand text-white text-xs font-bold inline-flex items-center gap-2 hover:opacity-90 transition-opacity"
          >
            <UserPlus className="size-3.5" /> Add member
          </button>
        </div>
      </div>

      {/* KPI counts */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <KpiCard
          label="Active"
          value={counts.active}
          icon={CheckCircle2}
          accent="text-emerald-400"
        />
        <KpiCard label="Paused" value={counts.paused} icon={PauseCircle} accent="text-gold" />
        <KpiCard label="Expired" value={counts.expired} icon={Clock} accent="text-destructive" />
        <KpiCard label="Total listed" value={counts.all} icon={Users} accent="text-electric" />
      </div>

      {/* Search & filters */}
      <div className="glass rounded-2xl border p-3 flex flex-wrap gap-2 items-center">
        <div className="flex-1 min-w-[220px] flex items-center gap-2 bg-background/60 border border-border rounded-lg px-3 py-2">
          <Search className="size-4 text-muted-foreground shrink-0" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, or note…"
            className="flex-1 bg-transparent text-sm focus:outline-none"
          />
        </div>
        <select
          value={goal}
          onChange={(e) => setGoal(e.target.value)}
          className="bg-background/60 border border-border rounded-lg px-3 py-2 text-xs"
        >
          <option value="">All goals</option>
          {GOALS.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
        <select
          value={industry}
          onChange={(e) => setIndustry(e.target.value)}
          className="bg-background/60 border border-border rounded-lg px-3 py-2 text-xs"
        >
          <option value="">All industries</option>
          {INDUSTRIES.map((ind) => (
            <option key={ind} value={ind}>
              {ind}
            </option>
          ))}
        </select>
        <div className="flex gap-1 bg-background/60 border border-border rounded-lg p-1">
          {STATUS_TABS.map((t) => (
            <button
              key={t.v}
              type="button"
              onClick={() => setStatus(t.v)}
              className={`px-3 py-1.5 rounded text-xs font-medium transition ${
                status === t.v
                  ? "bg-electric text-background"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Member list table */}
      <div className="glass rounded-2xl border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground bg-background/40">
              <tr className="border-b border-border">
                <th className="text-left px-4 py-3">Member</th>
                <th className="text-left px-3 py-3">Status</th>
                <th className="text-left px-3 py-3">Access End Date</th>
                <th className="text-left px-3 py-3">Note</th>
                <th className="text-right px-3 py-3">Progress</th>
                <th className="text-right px-4 py-3">Quick Action</th>
              </tr>
            </thead>
            <tbody>
              {isLoading && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-muted-foreground">
                    Loading approved members…
                  </td>
                </tr>
              )}
              {!isLoading && rows.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-muted-foreground">
                    No matching members found.
                  </td>
                </tr>
              )}
              {rows.map((m) => (
                <MemberTableRow
                  key={m.id}
                  row={m}
                  pending={statusMut.isPending || expiryPresetMut.isPending}
                  onSelect={() => setSelectedId(m.id)}
                  onToggleStatus={() =>
                    statusMut.mutate({
                      id: m.id,
                      nextStatus: m.effective_status === "active" ? "paused" : "active",
                    })
                  }
                  onQuickPreset={(preset) => expiryPresetMut.mutate({ id: m.id, preset })}
                />
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <AddMemberDialog open={addOpen} onOpenChange={setAddOpen} />
      <BatchImportDialog
        open={batchOpen}
        onOpenChange={setBatchOpen}
        existingEmails={existingEmails}
      />
      {selectedMember && (
        <MemberDetailDrawer
          key={selectedMember.id}
          member={selectedMember}
          onClose={() => setSelectedId(null)}
        />
      )}
    </div>
  );
}

function MemberTableRow({
  row: m,
  pending,
  onSelect,
  onToggleStatus,
  onQuickPreset,
}: {
  row: AdminMemberRow;
  pending: boolean;
  onSelect: () => void;
  onToggleStatus: () => void;
  onQuickPreset: (preset: ExpiryPreset) => void;
}) {
  const statusStyles = {
    active: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    paused: "bg-gold/15 text-gold border-gold/30",
    expired: "bg-destructive/15 text-destructive border-destructive/30",
  }[m.effective_status];

  return (
    <tr
      onClick={onSelect}
      className="border-b border-border last:border-0 hover:bg-electric/5 cursor-pointer transition"
    >
      <td className="px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="size-8 rounded-full bg-gradient-to-br from-electric/35 to-purple/35 grid place-items-center text-xs font-bold shrink-0">
            {(m.first_name?.[0] ?? m.display_name?.[0] ?? m.email[0]).toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="font-medium truncate flex items-center gap-1.5">
              <span className="truncate">{m.display_name}</span>
              {m.is_admin && (
                <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-electric/20 text-electric">
                  admin
                </span>
              )}
              {!m.user_id && (
                <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                  invited
                </span>
              )}
            </div>
            <div className="text-xs text-muted-foreground truncate">{m.email}</div>
          </div>
        </div>
      </td>

      <td className="px-3 py-3">
        <span
          className={`inline-flex items-center px-2 py-0.5 rounded-full border text-[10px] font-mono uppercase tracking-wider ${statusStyles}`}
        >
          {m.effective_status}
        </span>
      </td>

      <td className="px-3 py-3" onClick={(e) => e.stopPropagation()}>
        <div className="flex flex-col gap-1">
          <span className="text-xs font-mono text-foreground">{formatExpiry(m.expires_at)}</span>
          {!m.is_admin && (
            <select
              aria-label={`Set end date preset for ${m.email}`}
              value=""
              disabled={pending}
              onChange={(e) => {
                const val = e.target.value as ExpiryPreset | "";
                if (val) onQuickPreset(val);
              }}
              className="w-28 bg-background/70 border border-border rounded px-1.5 py-0.5 text-[11px] text-muted-foreground"
            >
              <option value="">Set preset…</option>
              <option value="90d">+90 days</option>
              <option value="6m">+6 months</option>
              <option value="1y">+1 year</option>
              <option value="none">Clear expiry</option>
            </select>
          )}
        </div>
      </td>

      <td className="px-3 py-3 text-xs text-muted-foreground max-w-[180px] truncate">
        {m.note || "—"}
      </td>

      <td className="px-3 py-3 text-right text-xs font-mono">
        {m.user_id ? (
          <div>
            <span className="text-electric">CPI {m.cpi_score}</span>
            <span className="text-muted-foreground"> · {m.xp.toLocaleString()} XP</span>
          </div>
        ) : (
          <span className="text-muted-foreground">Pending 1st sign-in</span>
        )}
      </td>

      <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
        {!m.is_admin ? (
          <button
            type="button"
            disabled={pending}
            onClick={onToggleStatus}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold inline-flex items-center gap-1 border transition-colors ${
              m.effective_status === "active"
                ? "border-gold/40 bg-gold/10 text-gold hover:bg-gold/20"
                : "border-emerald-500/40 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20"
            }`}
          >
            {m.effective_status === "active" ? (
              <>
                <PauseCircle className="size-3.5" /> Pause
              </>
            ) : (
              <>
                <PlayCircle className="size-3.5" /> Activate
              </>
            )}
          </button>
        ) : (
          <span className="text-[11px] text-muted-foreground">Protected</span>
        )}
      </td>
    </tr>
  );
}

function KpiCard({
  label,
  value,
  icon: Icon,
  accent,
}: {
  label: string;
  value: number;
  icon: LucideIcon;
  accent: string;
}) {
  return (
    <div className="glass rounded-xl p-3.5 border">
      <div className="flex items-center justify-between">
        <Icon className={`size-4 ${accent}`} />
        <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
          {label}
        </span>
      </div>
      <div className="font-display font-black text-2xl mt-2">{value}</div>
    </div>
  );
}
