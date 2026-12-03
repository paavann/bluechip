import {
  DAILY_COIN_CAP,
  DAILY_XP_CAP,
  formatTransactionLabel,
  getIstDateIso,
  PROOF_DAILY_LIMIT,
  type DailyRewardStatus,
  type StoreItemSlug,
  type TransactionEntry,
  type TransactionKind,
} from "@bluechip/shared/rewards";

export type GrantRewardResult = {
  awardedXp: number;
  awardedCoins: number;
  xpCapped: boolean;
  coinsCapped: boolean;
  dailyCapReached: boolean;
  dailyXpUsed: number;
  dailyCoinsUsed: number;
  alreadyClaimed: boolean;
  actionLimitReached: boolean;
  newXp: number;
  newLevel: number;
  newCoins: number;
  newStreak: number;
  shieldUsed: boolean;
};

export type StorePurchaseResult = {
  ok: boolean;
  itemSlug: StoreItemSlug;
  coinsSpent: number;
  newCoins: number;
  streakShields: number;
  extraResumeChecks: number;
};

export type TransactionListItem = TransactionEntry & {
  displayLabel: string;
};

const VALID_KINDS = new Set<TransactionKind>(["earn", "spend", "shield", "admin", "legacy"]);

export function buildDailyRewardStatus(
  earnedRowsToday: Array<{ amount: number | null; coins_delta: number | null }>,
  proofsRewardedToday: number,
  now: Date = new Date(),
): DailyRewardStatus {
  const istDate = getIstDateIso(now);
  let xpEarnedToday = 0;
  let coinsEarnedToday = 0;

  for (const row of earnedRowsToday) {
    xpEarnedToday += Math.max(0, Number(row.amount ?? 0));
    coinsEarnedToday += Math.max(0, Number(row.coins_delta ?? 0));
  }

  const xpRemaining = Math.max(0, DAILY_XP_CAP - xpEarnedToday);
  const coinsRemaining = Math.max(0, DAILY_COIN_CAP - coinsEarnedToday);

  return {
    istDate,
    xpEarnedToday,
    coinsEarnedToday,
    xpCap: DAILY_XP_CAP,
    coinCap: DAILY_COIN_CAP,
    xpRemaining,
    coinsRemaining,
    proofsRewardedToday: Math.max(0, Math.trunc(proofsRewardedToday)),
    proofDailyLimit: PROOF_DAILY_LIMIT,
    dailyCapReached: xpRemaining === 0 && coinsRemaining === 0,
  };
}

export function mapGrantRewardRow(
  raw: Record<string, unknown> | null | undefined,
): GrantRewardResult {
  const row = raw ?? {};
  return {
    awardedXp: Number(row.awarded_xp ?? 0),
    awardedCoins: Number(row.awarded_coins ?? 0),
    xpCapped: Boolean(row.xp_capped),
    coinsCapped: Boolean(row.coins_capped),
    dailyCapReached: Boolean(row.daily_cap_reached),
    dailyXpUsed: Number(row.daily_xp_used ?? 0),
    dailyCoinsUsed: Number(row.daily_coins_used ?? 0),
    alreadyClaimed: Boolean(row.already_claimed),
    actionLimitReached: Boolean(row.action_limit_reached),
    newXp: Number(row.new_xp ?? 0),
    newLevel: Number(row.new_level ?? 1),
    newCoins: Number(row.new_coins ?? 0),
    newStreak: Number(row.new_streak ?? 0),
    shieldUsed: Boolean(row.shield_used),
  };
}

export function mapStorePurchaseRow(
  raw: Record<string, unknown> | null | undefined,
): StorePurchaseResult {
  const row = raw ?? {};
  const itemSlug = row.item_slug === "streak_shield" ? "streak_shield" : "extra_resume_check";
  return {
    ok: Boolean(row.ok),
    itemSlug,
    coinsSpent: Number(row.coins_spent ?? 0),
    newCoins: Number(row.new_coins ?? 0),
    streakShields: Number(row.streak_shields ?? 0),
    extraResumeChecks: Number(row.extra_resume_checks ?? 0),
  };
}

export function normalizeTransactionRows(
  rows: Array<{
    id: string;
    amount: number;
    coins_delta: number | null;
    event_kind: string | null;
    source: string;
    reason: string | null;
    ist_date: string | null;
    created_at: string;
  }>,
): TransactionListItem[] {
  return rows.map((row) => {
    const kind =
      row.event_kind && VALID_KINDS.has(row.event_kind as TransactionKind)
        ? (row.event_kind as TransactionKind)
        : "legacy";
    const entry: TransactionEntry = {
      id: row.id,
      amount: Number(row.amount ?? 0),
      coins_delta: Number(row.coins_delta ?? 0),
      event_kind: kind,
      source: row.source,
      reason: row.reason ?? null,
      ist_date: row.ist_date ?? row.created_at.slice(0, 10),
      created_at: row.created_at,
    };
    return {
      ...entry,
      displayLabel: formatTransactionLabel(entry),
    };
  });
}
