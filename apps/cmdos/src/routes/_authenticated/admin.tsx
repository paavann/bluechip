import { createFileRoute, Outlet, Link, redirect, useRouterState } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  ArrowLeft,
  ChartBar as BarChart3,
  Brain,
  CalendarDots as CalendarClock,
  GraduationCap,
  Shield,
  Trophy,
  Users,
} from "@phosphor-icons/react";
import { getMe } from "@/lib/me.functions";
import { supabase } from "@bluechip/supabase";

export const Route = createFileRoute("/_authenticated/admin")({
  beforeLoad: async () => {
    if (typeof window === "undefined") return;
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/login" });
  },
  component: AdminLayout,
});

type AdminRoutePath = "/admin" | "/admin/members" | "/admin/missions" | "/admin/ai-usage";

type AdminModuleItem = {
  id: string;
  label: string;
  to?: AdminRoutePath;
  exact?: boolean;
  icon: typeof Users;
  badge?: string;
};

type AdminModuleGroup = {
  heading: string;
  items: AdminModuleItem[];
};

const ADMIN_MODULE_GROUPS: AdminModuleGroup[] = [
  {
    heading: "Operations",
    items: [
      { id: "members", to: "/admin/members", label: "Memberships", icon: Users },
      { id: "overview", to: "/admin", label: "Overview", icon: BarChart3, exact: true },
      { id: "missions", to: "/admin/missions", label: "Missions", icon: Trophy },
      { id: "ai-usage", to: "/admin/ai-usage", label: "AI Usage", icon: Brain },
    ],
  },
  {
    heading: "Upcoming Modules",
    items: [
      {
        id: "courses",
        label: "Courses & Lessons",
        icon: GraduationCap,
        badge: "Soon",
      },
      {
        id: "live-classes",
        label: "Live Classes",
        icon: CalendarClock,
        badge: "Soon",
      },
    ],
  },
];

function AdminLayout() {
  const fetchMe = useServerFn(getMe);
  const { data, isLoading } = useQuery({ queryKey: ["me"], queryFn: () => fetchMe() });
  const { location } = useRouterState();

  if (isLoading) {
    return <div className="p-10 text-sm text-muted-foreground">Loading…</div>;
  }
  if (!data?.isAdmin) {
    return (
      <div className="max-w-md mx-auto px-6 py-20 text-center">
        <Shield className="size-12 mx-auto text-muted-foreground" />
        <h1 className="font-display font-bold text-2xl mt-4">Restricted</h1>
        <p className="text-sm text-muted-foreground mt-2">Admin access required.</p>
        <Link to="/" className="inline-flex items-center gap-2 mt-6 text-royal-text hover:underline text-sm">
          <ArrowLeft className="size-3" /> Back to Command
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="size-10 rounded-lg bg-gold/15 border border-gold/40 grid place-items-center shrink-0">
          <Shield className="size-5 text-gold" />
        </div>
        <div>
          <div className="bc-eyebrow text-gold">
            Staff Console
          </div>
          <h1 className="font-display font-bold text-3xl">Admin Workspace</h1>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[230px_1fr] gap-6 items-start">
        <aside className="bc-card rounded-xl p-3 space-y-5 lg:sticky lg:top-20">
          {ADMIN_MODULE_GROUPS.map((group) => (
            <div key={group.heading}>
              <div className="px-3 mb-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                {group.heading}
              </div>
              <nav className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  if (!item.to) {
                    return (
                      <div
                        key={item.id}
                        aria-disabled="true"
                        className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-sm text-muted-foreground/60 cursor-not-allowed whitespace-nowrap"
                        title="Planned module slot"
                      >
                        <span className="flex items-center gap-2.5">
                          <Icon className="size-4" />
                          {item.label}
                        </span>
                        {item.badge && (
                          <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-secondary text-muted-foreground">
                            {item.badge}
                          </span>
                        )}
                      </div>
                    );
                  }

                  const active = item.exact
                    ? location.pathname === item.to
                    : location.pathname.startsWith(item.to);

                  return (
                    <Link
                      key={item.id}
                      to={item.to}
                      className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                        active
                          ? "bg-royal/15 text-foreground border border-royal/40"
                          : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
                      }`}
                    >
                      <Icon className={`size-4 ${active ? "text-royal-text" : ""}`} />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </div>
          ))}
        </aside>

        <div className="min-w-0">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
