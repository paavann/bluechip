import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { adminOverview } from "@/lib/admin.functions";
import { Users, Lightning as Zap, Pulse as Activity, Trophy } from "@phosphor-icons/react";

export const Route = createFileRoute("/_authenticated/admin/")({
  head: () => ({ meta: [{ title: "Admin Overview — Bluechip CareerOS™" }] }),
  component: Overview,
});

function Overview() {
  const fn = useServerFn(adminOverview);
  const { data, isLoading } = useQuery({ queryKey: ["admin-overview"], queryFn: () => fn() });

  if (isLoading) return <div className="text-sm text-muted-foreground">Loading…</div>;
  if (!data) return null;

  const stats = [
    { label: "Total operators", value: data.totalUsers, icon: Users },
    { label: "Active today", value: data.activeToday, icon: Activity },
    { label: "XP distributed", value: data.totalXp.toLocaleString(), icon: Zap },
    { label: "Top performer XP", value: data.topUsers[0]?.xp?.toLocaleString() ?? "—", icon: Trophy },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="bc-card rounded-xl p-5">
              <div className="flex items-center justify-between">
                <Icon className="size-4 text-gold" />
                <div className="bc-eyebrow text-muted-foreground">{s.label}</div>
              </div>
              <div className="font-display font-bold text-3xl tabular-nums mt-3">{s.value}</div>
            </div>
          );
        })}
      </div>

      <div className="bc-card rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-border">
          <h2 className="font-display font-bold text-lg">Top Operators</h2>
        </div>
        <table className="w-full text-sm">
          <thead className="bc-eyebrow text-muted-foreground bg-surface-elevated">
            <tr className="border-b border-border">
              <th className="text-left px-6 py-3">Operator</th>
              <th className="text-right px-6 py-3">Level</th>
              <th className="text-right px-6 py-3">XP</th>
            </tr>
          </thead>
          <tbody>
            {data.topUsers.map((u: any) => (
              <tr key={u.id} className="border-b border-border last:border-0">
                <td className="px-6 py-3 font-medium">{u.display_name}</td>
                <td className="px-6 py-3 text-right">{u.level}</td>
                <td className="px-6 py-3 text-right font-semibold tabular-nums text-gold">{u.xp.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
