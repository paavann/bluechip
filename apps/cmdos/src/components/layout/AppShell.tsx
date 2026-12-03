import { useEffect, useRef } from "react";
import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  LayoutDashboard,
  Compass,
  Sparkles,
  GraduationCap,
  Users,
  CalendarDays,
  Trophy,
  User,
  Flame,
  Coins,
  Zap,
  LogOut,
  Shield,
  ShieldCheck,
  Briefcase,
  Award,
} from "lucide-react";
import { supabase } from "@bluechip/supabase";
import { getMe } from "@/lib/me.functions";
import { toast } from "sonner";

type NavRoute =
  | "/"
  | "/missions"
  | "/journey"
  | "/career"
  | "/courses"
  | "/ai"
  | "/jobs"
  | "/community"
  | "/events"
  | "/store"
  | "/profile"
  | "/admin";
type NavItem = { to: NavRoute; label: string; icon: typeof LayoutDashboard; exact?: boolean };
type NavGroup = { label: string; items: NavItem[] };

const baseGroups: NavGroup[] = [
  {
    label: "Daily",
    items: [
      { to: "/", label: "Command", icon: LayoutDashboard, exact: true },
      { to: "/missions", label: "Missions", icon: Trophy },
    ],
  },
  {
    label: "Strategize",
    items: [
      { to: "/journey", label: "Journey", icon: Compass },
      { to: "/career", label: "C.A.R.E.E.R.", icon: Sparkles },
    ],
  },
  {
    label: "Build",
    items: [
      { to: "/courses", label: "Learn", icon: GraduationCap },
      { to: "/ai", label: "AI Hub", icon: Zap },
    ],
  },
  {
    label: "Convert",
    items: [{ to: "/jobs", label: "Job Tracker", icon: Briefcase }],
  },
  {
    label: "Compound",
    items: [
      { to: "/community", label: "Community", icon: Users },
      { to: "/events", label: "Live", icon: CalendarDays },
    ],
  },
  {
    label: "You",
    items: [
      { to: "/store", label: "Coin Store", icon: Coins },
      { to: "/profile", label: "Profile", icon: User },
    ],
  },
];

export function useMe() {
  const fetchMe = useServerFn(getMe);
  return useQuery({
    queryKey: ["me"],
    queryFn: () => fetchMe(),
    staleTime: 30_000,
  });
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { location } = useRouterState();
  const { data } = useMe();
  const navigate = useNavigate();
  const notifiedStreakRef = useRef<string | null>(null);

  useEffect(() => {
    if (!data?.streakNotice?.shieldUsed) return;
    const key = `${data.profile.id}:${data.streakNotice.streakDays}`;
    if (notifiedStreakRef.current === key) return;
    notifiedStreakRef.current = key;
    toast.success(
      `Streak Shield protected your streak! You're at ${data.streakNotice.streakDays} days.`,
    );
  }, [data?.profile.id, data?.streakNotice]);

  const groups: NavGroup[] = data?.isAdmin
    ? [...baseGroups, { label: "Ops", items: [{ to: "/admin", label: "Admin", icon: Shield }] }]
    : baseGroups;

  return (
    <div className="min-h-screen bg-background text-foreground flex">
      <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-border bg-navy-soft/40 backdrop-blur-xl sticky top-0 h-screen">
        <div className="px-6 py-6">
          <Link to="/" className="flex items-center gap-2">
            <div className="size-8 rounded-lg bg-gradient-brand grid place-items-center font-display font-black text-sm">
              C
            </div>
            <div className="leading-tight">
              <div className="font-display font-extrabold tracking-tight">
                Bluechip CareerOS<span className="text-gold">™</span>
              </div>
              <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
                v1.0 · live
              </div>
            </div>
          </Link>
          <div className="mt-4">
            <div className="text-sm font-semibold truncate">
              {data?.profile.display_name ?? "Operator"}
            </div>
            <div className="mt-1.5 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-gold/15 border border-gold/40 text-[10px] font-mono uppercase tracking-[0.2em] text-gold">
              <Award className="size-3" /> BlueChip Member
            </div>
          </div>
        </div>
        <nav className="flex-1 px-3 pb-3 overflow-y-auto">
          {groups.map((group, gi) => (
            <div key={group.label} className={gi === 0 ? "" : "mt-4"}>
              <div className="px-3 mb-1.5 flex items-center gap-2">
                <span className="text-[9px] font-mono uppercase tracking-[0.25em] text-muted-foreground/70">
                  {String(gi + 1).padStart(2, "0")} · {group.label}
                </span>
                <span className="flex-1 h-px bg-border/60" />
              </div>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = item.exact
                    ? location.pathname === item.to
                    : location.pathname.startsWith(item.to);
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                        active
                          ? "bg-accent text-foreground ring-1 ring-border"
                          : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
                      }`}
                    >
                      <Icon className="size-4" />
                      {item.label}
                      {active && (
                        <span className="ml-auto size-1.5 rounded-full bg-electric shadow-[0_0_8px_var(--electric)]" />
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
        <div className="p-4 m-3 rounded-xl border border-border bg-gradient-to-br from-purple/15 to-electric/10">
          <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
            Career Power Index
          </div>
          <div className="font-display font-black text-3xl text-gradient-brand">
            {data?.profile.cpi_score ?? 0}
          </div>
          <div className="text-xs mt-1 inline-flex items-center gap-1 text-gold font-semibold">
            <Award className="size-3" /> BlueChip Member
          </div>
        </div>
        <button
          onClick={async () => {
            await supabase.auth.signOut();
            toast.success("Signed out");
            navigate({ to: "/login" });
          }}
          className="mx-3 mb-3 px-3 py-2 rounded-lg text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-accent/50 flex items-center gap-2 transition-colors"
        >
          <LogOut className="size-3.5" /> Sign out
        </button>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar
          level={data?.profile.level ?? 1}
          xp={data?.profile.xp ?? 0}
          coins={data?.profile.coins ?? 0}
          streak={data?.profile.streak_days ?? 0}
          streakShields={data?.profile.streak_shields ?? 0}
          name={data?.profile.display_name}
        />
        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}

function TopBar({
  level,
  xp,
  coins,
  streak,
  streakShields,
  name,
}: {
  level: number;
  xp: number;
  coins: number;
  streak: number;
  streakShields: number;
  name?: string;
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/70 backdrop-blur-xl">
      <div className="px-6 py-3 flex items-center justify-between gap-4">
        <div className="lg:hidden flex items-center gap-2">
          <div className="size-7 rounded-md bg-gradient-brand grid place-items-center font-display font-black text-xs">
            C
          </div>
          <span className="font-display font-extrabold tracking-tight">Bluechip CareerOS™</span>
        </div>
        <div className="flex items-center gap-2 ml-auto">
          <div className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gold/15 border border-gold/40 text-[11px] font-mono font-semibold text-gold">
            <Award className="size-3" /> BLUECHIP MEMBER
          </div>
          <Pill
            icon={<span className="size-2 rounded-full bg-gold shadow-glow-gold" />}
            label={`LVL ${level}`}
          />
          <Pill icon={<Zap className="size-3 text-gold" />} label={`${xp.toLocaleString()} XP`} />
          <Link
            to="/store"
            title="Open Coin Store"
            aria-label={`Open Coin Store (${coins} Career Coins)`}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-card/60 border border-border hover:border-electric/60 hover:bg-accent/50 text-[11px] font-mono font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric"
          >
            <Coins className="size-3 text-electric" />
            <span>{coins}</span>
          </Link>
          <Pill icon={<Flame className="size-3 text-orange-400" />} label={`${streak} day`} />
          {streakShields > 0 && (
            <Link
              to="/store"
              title={`Streak Shields held: ${streakShields} / 2`}
              aria-label={`Streak Shields held: ${streakShields} of 2`}
              className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-[11px] font-mono font-medium text-emerald-300 hover:bg-emerald-500/20 transition-colors"
            >
              <ShieldCheck className="size-3" />
              <span>{streakShields}</span>
            </Link>
          )}
          <div
            className="size-9 rounded-full bg-gradient-to-tr from-purple to-electric ring-2 ring-border ml-1 grid place-items-center text-[10px] font-bold uppercase"
            title={name}
          >
            {name?.slice(0, 1) ?? "O"}
          </div>
        </div>
      </div>
    </header>
  );
}

function Pill({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-card/60 border border-border text-[11px] font-mono font-medium">
      {icon}
      <span>{label}</span>
    </div>
  );
}
