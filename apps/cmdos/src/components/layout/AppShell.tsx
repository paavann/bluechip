import { useEffect, useRef, useState } from "react";
import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  SquaresFour as LayoutDashboard,
  Compass,
  GraduationCap,
  Trophy,
  User,
  Flame,
  Coins,
  Lightning as Zap,
  SignOut as LogOut,
  Shield,
  ShieldCheck,
  Briefcase,
  Medal as Award,
  SealCheck as FileCheck2,
  List,
  Moon,
} from "@phosphor-icons/react";
import { supabase } from "@bluechip/supabase";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useClickWaves } from "@/hooks/use-click-waves";
import { getMe } from "@/lib/me.functions";
import { toast } from "sonner";

type NavRoute =
  | "/"
  | "/missions"
  | "/journey"
  | "/courses"
  | "/resume-studio"
  | "/ai"
  | "/jobs"
  | "/moonlight"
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
    items: [{ to: "/journey", label: "Journey", icon: Compass }],
  },
  {
    label: "Build",
    items: [
      { to: "/courses", label: "Learn", icon: GraduationCap },
      { to: "/resume-studio", label: "Resume Studio", icon: FileCheck2 },
      { to: "/ai", label: "AI Hub", icon: Zap },
    ],
  },
  {
    label: "Convert",
    items: [
      { to: "/jobs", label: "Job Tracker", icon: Briefcase },
      { to: "/moonlight", label: "Moonlight", icon: Moon },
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

  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const groups: NavGroup[] = data?.isAdmin
    ? [...baseGroups, { label: "Ops", items: [{ to: "/admin", label: "Admin", icon: Shield }] }]
    : baseGroups;

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    toast.success("Signed out");
    navigate({ to: "/login" });
  };

  return (
    <div className="min-h-screen text-foreground flex">
      <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-border bg-surface sticky top-0 h-screen">
        <SidebarContent
          groups={groups}
          pathname={location.pathname}
          displayName={data?.profile.display_name}
          cpiScore={data?.profile.cpi_score ?? 0}
          onSignOut={handleSignOut}
        />
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar
          level={data?.profile.level ?? 1}
          xp={data?.profile.xp ?? 0}
          coins={data?.profile.coins ?? 0}
          streak={data?.profile.streak_days ?? 0}
          streakShields={data?.profile.streak_shields ?? 0}
          name={data?.profile.display_name}
          mobileNav={
            <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
              <SheetTrigger asChild>
                <button
                  type="button"
                  aria-label="Open navigation menu"
                  aria-expanded={mobileNavOpen}
                  aria-controls="mobile-nav-drawer"
                  className="bc-btn-motion lg:hidden inline-flex size-9 items-center justify-center rounded-lg border border-border-control bg-surface-elevated text-foreground hover:bg-secondary cursor-pointer focus-visible:outline-2 focus-visible:outline-gold"
                >
                  <List className="size-5" aria-hidden="true" />
                </button>
              </SheetTrigger>
              <SheetContent
                id="mobile-nav-drawer"
                side="left"
                className="w-72 p-0 flex flex-col border-r border-border bg-surface"
              >
                <SheetTitle className="sr-only">Navigation menu</SheetTitle>
                <SidebarContent
                  groups={groups}
                  pathname={location.pathname}
                  displayName={data?.profile.display_name}
                  cpiScore={data?.profile.cpi_score ?? 0}
                  onNavigate={() => setMobileNavOpen(false)}
                  onSignOut={async () => {
                    setMobileNavOpen(false);
                    await handleSignOut();
                  }}
                />
              </SheetContent>
            </Sheet>
          }
        />
        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}

function SidebarContent({
  groups,
  pathname,
  displayName,
  cpiScore,
  onNavigate,
  onSignOut,
}: {
  groups: NavGroup[];
  pathname: string;
  displayName?: string;
  cpiScore: number;
  onNavigate?: () => void;
  onSignOut: () => void;
}) {
  const { triggerWave, waveElements } = useClickWaves();

  return (
    <>
      <div className="px-5 py-5 border-b border-border/70">
        <Link
          to="/"
          onClick={onNavigate}
          className="block rounded-lg focus-visible:outline-2 focus-visible:outline-gold"
        >
          <BrandLogo size="md" subtitle="Career Command" />
        </Link>
        <div className="mt-4 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-sm font-semibold text-foreground truncate">
              {displayName ?? "Operator"}
            </div>
            <div className="mt-1 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-gold/15 border border-gold/40 text-[11px] font-semibold uppercase tracking-[0.14em] text-gold">
              <Award className="size-3" aria-hidden="true" /> Member
            </div>
          </div>
        </div>
      </div>

      <nav aria-label="Primary navigation" className="flex-1 px-3 py-4 overflow-y-auto">
        {groups.map((group, gi) => (
          <div key={group.label} className={gi === 0 ? "" : "mt-5"}>
            <div className="px-3 mb-2 flex items-center gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                {group.label}
              </span>
              <span className="flex-1 h-px bg-border" />
            </div>
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = item.exact ? pathname === item.to : pathname.startsWith(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={`bc-btn-motion flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-gold ${
                      active
                        ? "bg-royal/15 border border-royal/40 text-foreground"
                        : "border border-transparent text-muted-foreground hover:text-foreground hover:bg-surface-elevated/80"
                    }`}
                  >
                    <Icon
                      className={`size-4 shrink-0 ${active ? "text-royal-text" : ""}`}
                      aria-hidden="true"
                    />
                    <span className="truncate">{item.label}</span>
                    {active && (
                      <span
                        aria-hidden="true"
                        className="ml-auto size-1.5 rounded-full bg-gold shrink-0"
                      />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-4 m-3 rounded-xl border border-border bg-surface-elevated">
        <div className="bc-eyebrow text-muted-foreground">Career Power Index</div>
        <div className="mt-1 flex items-baseline justify-between gap-2">
          <div className="font-display font-bold text-3xl text-gold tabular-nums">{cpiScore}</div>
          <div className="text-xs inline-flex items-center gap-1 text-gold font-semibold">
            <Award className="size-3.5" aria-hidden="true" /> Live CPI
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={(e) => {
          triggerWave(e);
          onSignOut();
        }}
        className="bc-btn-motion bc-btn-secondary mx-3 mb-3 px-3 py-2.5 rounded-lg text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-surface-elevated flex items-center gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-gold"
      >
        <LogOut className="size-3.5" aria-hidden="true" />
        <span>Sign out</span>
        {waveElements}
      </button>
    </>
  );
}

function TopBar({
  level,
  xp,
  coins,
  streak,
  streakShields,
  name,
  mobileNav,
}: {
  level: number;
  xp: number;
  coins: number;
  streak: number;
  streakShields: number;
  name?: string;
  mobileNav: React.ReactNode;
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/95">
      <div className="px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
        <div className="lg:hidden flex items-center gap-2.5 min-w-0">
          {mobileNav}
          <Link
            to="/"
            className="min-w-0 rounded-lg focus-visible:outline-2 focus-visible:outline-gold"
          >
            <BrandLogo size="sm" />
          </Link>
        </div>
        <div className="flex items-center gap-2 ml-auto shrink-0">
          <div className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gold/15 border border-gold/40 text-xs font-semibold text-gold">
            <Award className="size-3.5" aria-hidden="true" /> Member
          </div>
          <Pill
            icon={<span className="size-2 rounded-full bg-gold" aria-hidden="true" />}
            label={`LVL ${level}`}
          />
          <Pill
            icon={<Zap className="size-3.5 text-gold" aria-hidden="true" />}
            label={`${xp.toLocaleString()} XP`}
          />
          <Link
            to="/store"
            title="Open Coin Store"
            aria-label={`Open Coin Store (${coins} Career Coins)`}
            className="bc-btn-motion flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-elevated border border-border-control/70 hover:border-gold/60 text-xs font-semibold tabular-nums text-foreground transition-colors focus-visible:outline-2 focus-visible:outline-gold"
          >
            <Coins className="size-3.5 text-gold" aria-hidden="true" />
            <span>{coins}</span>
          </Link>
          <Pill
            icon={<Flame className="size-3.5 text-gold" aria-hidden="true" />}
            label={`${streak}d streak`}
          />
          {streakShields > 0 && (
            <Link
              to="/store"
              title={`Streak Shields held: ${streakShields} / 2`}
              aria-label={`Streak Shields held: ${streakShields} of 2`}
              className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-success/15 border border-success/40 text-xs font-semibold tabular-nums text-success hover:bg-success/20 transition-colors focus-visible:outline-2 focus-visible:outline-gold"
            >
              <ShieldCheck className="size-3.5" aria-hidden="true" />
              <span>{streakShields}</span>
            </Link>
          )}
          <Link
            to="/profile"
            aria-label={`Open profile${name ? ` for ${name}` : ""}`}
            title={name}
            className="size-9 rounded-full bg-surface-elevated border border-gold/50 text-gold hover:bg-gold/15 ml-1 grid place-items-center text-xs font-bold uppercase transition-colors focus-visible:outline-2 focus-visible:outline-gold"
          >
            {name?.slice(0, 1) ?? "O"}
          </Link>
        </div>
      </div>
    </header>
  );
}

function Pill({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-elevated border border-border text-xs font-medium tabular-nums text-foreground">
      {icon}
      <span>{label}</span>
    </div>
  );
}
