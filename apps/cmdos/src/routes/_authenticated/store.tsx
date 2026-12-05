import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  ArrowRight,
  CheckCircle as CheckCircle2,
  Coins,
  SealCheck as FileCheck2,
  CircleNotch as Loader2,
  ShieldCheck,
  Sparkle as Sparkles,
  Lightning as Zap,
} from "@phosphor-icons/react";
import { toast } from "sonner";
import {
  DAILY_COIN_CAP,
  DAILY_XP_CAP,
  MAX_STREAK_SHIELDS,
  REWARD_MATRIX,
  STORE_ITEMS,
  type StoreItemSlug,
} from "@bluechip/shared/rewards";
import { useMe } from "@/components/layout/AppShell";
import { buyStoreItem } from "@/lib/rewards.functions";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { PageHeader } from "./tools/index";

export const Route = createFileRoute("/_authenticated/store")({
  head: () => ({ meta: [{ title: "Coin Store — Bluechip CareerOS™" }] }),
  component: CoinStorePage,
});

function CoinStorePage() {
  const { data, isLoading } = useMe();
  const qc = useQueryClient();
  const purchaseFn = useServerFn(buyStoreItem);

  const buyMut = useMutation({
    mutationFn: (itemSlug: StoreItemSlug) => purchaseFn({ data: { itemSlug } }),
    onSuccess: async (res) => {
      const label = res.itemSlug === "extra_resume_check" ? "Extra Resume Check" : "Streak Shield";
      toast.success(`Purchased ${label} · -${res.coinsSpent} Coins`);
      await Promise.all([
        qc.invalidateQueries({ queryKey: ["me"] }),
        qc.invalidateQueries({ queryKey: ["transactions"] }),
        qc.invalidateQueries({ queryKey: ["command-center"] }),
      ]);
    },
    onError: (err: Error) => {
      toast.error(err.message || "Purchase could not be completed");
    },
  });

  if (isLoading || !data) {
    return (
      <div className="max-w-5xl mx-auto px-6 py-20 grid place-items-center">
        <Loader2 className="size-5 animate-spin" />
      </div>
    );
  }

  const coins = data.profile.coins;
  const shieldsHeld = data.profile.streak_shields ?? 0;
  const resumeCredits = data.profile.extra_resume_checks ?? 0;
  const daily = data.dailyRewards;
  const xpPct = Math.min(100, Math.round((daily.xpEarnedToday / DAILY_XP_CAP) * 100));
  const coinPct = Math.min(100, Math.round((daily.coinsEarnedToday / DAILY_COIN_CAP) * 100));

  return (
    <div className="max-w-5xl mx-auto px-6 py-10 space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <PageHeader
          eyebrow="Career Coins"
          title="Coin Store"
          subtitle="Spend the Career Coins you earn from real progress on tools that protect your momentum."
        />
        <Link
          to="/profile"
          search={{ tab: "history" }}
          className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-widest text-electric hover:underline shrink-0"
        >
          View Transaction History <ArrowRight className="size-3.5" />
        </Link>
      </div>

      {/* Balance & Daily Cap Summary */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass rounded-2xl p-6 border border-electric/30 bg-gradient-to-br from-electric/10 to-transparent">
          <div className="text-[10px] font-mono uppercase tracking-widest text-electric flex items-center gap-1.5">
            <Coins className="size-3.5" /> Available Balance
          </div>
          <div className="mt-3 font-display font-black text-4xl text-foreground">
            {coins.toLocaleString()}{" "}
            <span className="text-base font-mono font-medium text-muted-foreground">Coins</span>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Earned solely through real career progress. Never sold for real money.
          </p>
        </div>

        <div className="glass rounded-2xl p-6 border">
          <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Zap className="size-3.5 text-gold" /> Today&apos;s Daily Limit (IST)
            </span>
            {daily.dailyCapReached && (
              <span className="text-amber-300 font-bold">Limit reached</span>
            )}
          </div>
          <div className="mt-4 space-y-3">
            <div>
              <div className="flex justify-between text-xs font-mono mb-1">
                <span>XP earned today</span>
                <span className="font-bold text-gold">
                  {daily.xpEarnedToday} / {DAILY_XP_CAP}
                </span>
              </div>
              <Progress value={xpPct} className="h-1.5" />
            </div>
            <div>
              <div className="flex justify-between text-xs font-mono mb-1">
                <span>Coins earned today</span>
                <span className="font-bold text-electric">
                  {daily.coinsEarnedToday} / {DAILY_COIN_CAP}
                </span>
              </div>
              <Progress value={coinPct} className="h-1.5" />
            </div>
          </div>
          {daily.dailyCapReached && (
            <p className="mt-3 text-[11px] text-amber-300">
              Daily points limit reached. All career tools continue working normally.
            </p>
          )}
        </div>

        <div className="glass rounded-2xl p-6 border">
          <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground flex items-center gap-1.5">
            <Sparkles className="size-3.5 text-purple" /> Your Store Reserves
          </div>
          <div className="mt-4 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 text-muted-foreground">
                <FileCheck2 className="size-4 text-electric" /> Extra Resume Checks
              </span>
              <span className="font-mono font-bold text-foreground">{resumeCredits} credits</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 text-muted-foreground">
                <ShieldCheck className="size-4 text-emerald-400" /> Streak Shields
              </span>
              <span className="font-mono font-bold text-foreground">
                {shieldsHeld} / {MAX_STREAK_SHIELDS}
              </span>
            </div>
          </div>
          <p className="mt-3 text-[11px] text-muted-foreground">
            Streak Shields apply automatically if you miss 1 IST calendar day.
          </p>
        </div>
      </section>

      {/* Store Items */}
      <section aria-labelledby="store-items-heading" className="space-y-4">
        <h2 id="store-items-heading" className="font-display font-bold text-xl">
          Available Benefits
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {STORE_ITEMS.map((item) => {
            const isShield = item.slug === "streak_shield";
            const atMaxReserve = isShield && shieldsHeld >= MAX_STREAK_SHIELDS;
            const notEnoughCoins = coins < item.priceCoins;
            const disabled = buyMut.isPending || atMaxReserve || notEnoughCoins;
            const Icon = isShield ? ShieldCheck : FileCheck2;

            return (
              <article
                key={item.slug}
                className="glass rounded-3xl p-6 border flex flex-col justify-between gap-6"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div
                      className={`size-12 rounded-2xl grid place-items-center ${
                        isShield
                          ? "bg-emerald-500/15 text-emerald-400"
                          : "bg-electric/15 text-electric"
                      }`}
                    >
                      <Icon className="size-6" />
                    </div>
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold/15 border border-gold/40 text-xs font-mono font-bold text-gold">
                      <Coins className="size-3.5" /> {item.priceCoins} Coins
                    </div>
                  </div>
                  <h3 className="mt-5 font-display font-bold text-xl">{item.name}</h3>
                  <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                    {item.description}
                  </p>
                  <div className="mt-4 text-xs font-mono text-muted-foreground">
                    {isShield
                      ? `Currently held: ${shieldsHeld} / ${MAX_STREAK_SHIELDS} max`
                      : `Available bonus credits: ${resumeCredits}`}
                  </div>
                </div>

                <Button
                  type="button"
                  disabled={disabled}
                  onClick={() => buyMut.mutate(item.slug)}
                  className="w-full bg-gradient-brand text-white font-bold"
                >
                  {buyMut.isPending && buyMut.variables === item.slug ? (
                    <>
                      <Loader2 className="size-4 mr-2 animate-spin" /> Processing…
                    </>
                  ) : atMaxReserve ? (
                    <>
                      <CheckCircle2 className="size-4 mr-2" /> Max reserve held (
                      {MAX_STREAK_SHIELDS}/{MAX_STREAK_SHIELDS})
                    </>
                  ) : notEnoughCoins ? (
                    `Need ${item.priceCoins - coins} more Coins`
                  ) : (
                    `Buy ${item.name} · ${item.priceCoins} Coins`
                  )}
                </Button>
              </article>
            );
          })}
        </div>
      </section>

      {/* Transparent Reward List */}
      <section aria-labelledby="reward-list-heading" className="glass rounded-3xl p-6 border">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <div className="text-[10px] font-mono uppercase tracking-[0.25em] text-electric">
              Fair Progress Rules
            </div>
            <h2 id="reward-list-heading" className="font-display font-bold text-xl mt-1">
              How XP and Career Coins are earned
            </h2>
          </div>
          <span className="text-xs font-mono text-muted-foreground">
            Max {DAILY_XP_CAP} XP &amp; {DAILY_COIN_CAP} Coins / day (IST)
          </span>
        </div>

        <div
          tabIndex={0}
          role="region"
          aria-labelledby="reward-list-heading"
          className="overflow-x-auto"
        >
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
                <th className="text-left py-3 pr-4">Real-Progress Action</th>
                <th className="text-right py-3 px-4">XP</th>
                <th className="text-right py-3 px-4">Coins</th>
                <th className="text-left py-3 pl-4">How Often</th>
              </tr>
            </thead>
            <tbody>
              {REWARD_MATRIX.map((rule) => (
                <tr key={rule.key} className="border-b border-border/60 last:border-0">
                  <td className="py-3 pr-4 font-medium">{rule.label}</td>
                  <td className="py-3 px-4 text-right font-mono font-bold text-gold">
                    +{rule.xp} XP
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-bold text-electric">
                    +{rule.coins}
                  </td>
                  <td className="py-3 pl-4 text-muted-foreground">{rule.cadence}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
