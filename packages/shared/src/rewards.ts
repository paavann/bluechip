export const DAILY_XP_CAP = 250;
export const DAILY_COIN_CAP = 50;
export const PROOF_DAILY_LIMIT = 3;
export const MAX_STREAK_SHIELDS = 2;
export const FREE_DAILY_RESUME_CHECKS = 2;

export const DAILY_LIMIT_MESSAGE =
  "Daily points limit reached (250 XP / 50 Coins). All tools keep working normally.";

export type RewardActionKey =
  "career_proof" | "job_applied" | "job_interview" | "job_offer" | "weekly_review" | "pillar_check";

export type RewardRule = {
  key: RewardActionKey;
  label: string;
  xp: number;
  coins: number;
  cadence: string;
};

export const REWARD_MATRIX: readonly RewardRule[] = [
  {
    key: "career_proof",
    label: "Add a Career Proof Point",
    xp: 25,
    coins: 5,
    cadence: "Up to 3 times a day",
  },
  {
    key: "job_applied",
    label: "Submit a job application",
    xp: 30,
    coins: 5,
    cadence: "Once per job",
  },
  {
    key: "job_interview",
    label: "Reach the Interview stage",
    xp: 50,
    coins: 10,
    cadence: "Once per job",
  },
  {
    key: "job_offer",
    label: "Get a formal job offer",
    xp: 100,
    coins: 25,
    cadence: "Once per job",
  },
  {
    key: "weekly_review",
    label: "Complete the Weekly Career Review",
    xp: 50,
    coins: 10,
    cadence: "Once a week",
  },
  {
    key: "pillar_check",
    label: "Complete a pillar check",
    xp: 50,
    coins: 10,
    cadence: "Once per pillar, per week",
  },
] as const;

export const REWARD_BY_KEY: Record<RewardActionKey, RewardRule> = {
  career_proof: REWARD_MATRIX[0]!,
  job_applied: REWARD_MATRIX[1]!,
  job_interview: REWARD_MATRIX[2]!,
  job_offer: REWARD_MATRIX[3]!,
  weekly_review: REWARD_MATRIX[4]!,
  pillar_check: REWARD_MATRIX[5]!,
};

export type StoreItemSlug = "extra_resume_check" | "streak_shield";

export type StoreCatalogItem = {
  slug: StoreItemSlug;
  name: string;
  description: string;
  priceCoins: number;
  maxReserve: number | null;
};

export const STORE_ITEMS: readonly StoreCatalogItem[] = [
  {
    slug: "extra_resume_check",
    name: "Extra Resume Check",
    description: "One more full resume check on top of the 2 free ones each day.",
    priceCoins: 50,
    maxReserve: null,
  },
  {
    slug: "streak_shield",
    name: "Streak Shield",
    description:
      "Protects your daily streak automatically if an urgent work matter stops you from logging in for a day.",
    priceCoins: 75,
    maxReserve: MAX_STREAK_SHIELDS,
  },
] as const;

export function getStoreItem(slug: string): StoreCatalogItem | undefined {
  return STORE_ITEMS.find((item) => item.slug === slug);
}

const IST_OFFSET_MS = 330 * 60_000;

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

/** Returns the YYYY-MM-DD calendar date in Asia/Kolkata (IST). */
export function getIstDateIso(date: Date = new Date()): string {
  const shifted = new Date(date.getTime() + IST_OFFSET_MS);
  const year = shifted.getUTCFullYear();
  const month = shifted.getUTCMonth() + 1;
  const day = shifted.getUTCDate();
  return `${year}-${pad2(month)}-${pad2(day)}`;
}

/** Returns the Monday YYYY-MM-DD start of the current Asia/Kolkata (IST) week. */
export function getIstWeekStartIso(date: Date = new Date()): string {
  const shifted = new Date(date.getTime() + IST_OFFSET_MS);
  const weekday = shifted.getUTCDay();
  const offsetDays = weekday === 0 ? 6 : weekday - 1;
  shifted.setUTCDate(shifted.getUTCDate() - offsetDays);
  const year = shifted.getUTCFullYear();
  const month = shifted.getUTCMonth() + 1;
  const day = shifted.getUTCDate();
  return `${year}-${pad2(month)}-${pad2(day)}`;
}

/** Clamps a requested XP/Coin grant independently against today's remaining IST headroom. */
export function clampDailyReward(params: {
  requestedXp: number;
  requestedCoins: number;
  earnedXpToday: number;
  earnedCoinsToday: number;
}): {
  awardedXp: number;
  awardedCoins: number;
  xpCapped: boolean;
  coinsCapped: boolean;
  dailyCapReached: boolean;
} {
  const reqXp = Math.max(0, Math.trunc(params.requestedXp));
  const reqCoins = Math.max(0, Math.trunc(params.requestedCoins));
  const usedXp = Math.max(0, Math.trunc(params.earnedXpToday));
  const usedCoins = Math.max(0, Math.trunc(params.earnedCoinsToday));

  const xpRoom = Math.max(0, DAILY_XP_CAP - usedXp);
  const coinRoom = Math.max(0, DAILY_COIN_CAP - usedCoins);

  const awardedXp = Math.min(reqXp, xpRoom);
  const awardedCoins = Math.min(reqCoins, coinRoom);

  const nextUsedXp = usedXp + awardedXp;
  const nextUsedCoins = usedCoins + awardedCoins;

  const xpCapped = (reqXp > 0 && awardedXp < reqXp) || nextUsedXp >= DAILY_XP_CAP;
  const coinsCapped = (reqCoins > 0 && awardedCoins < reqCoins) || nextUsedCoins >= DAILY_COIN_CAP;
  const dailyCapReached =
    (reqXp > 0 && awardedXp < reqXp) ||
    (reqCoins > 0 && awardedCoins < reqCoins) ||
    (nextUsedXp >= DAILY_XP_CAP && nextUsedCoins >= DAILY_COIN_CAP);

  return {
    awardedXp,
    awardedCoins,
    xpCapped,
    coinsCapped,
    dailyCapReached,
  };
}

export type TransactionKind = "earn" | "spend" | "shield" | "admin" | "legacy";

export type TransactionEntry = {
  id: string;
  amount: number;
  coins_delta: number;
  event_kind: TransactionKind;
  source: string;
  reason: string | null;
  ist_date: string;
  created_at: string;
};

export type DailyRewardStatus = {
  istDate: string;
  xpEarnedToday: number;
  coinsEarnedToday: number;
  xpCap: number;
  coinCap: number;
  xpRemaining: number;
  coinsRemaining: number;
  proofsRewardedToday: number;
  proofDailyLimit: number;
  dailyCapReached: boolean;
};

function titleCaseWord(raw: string): string {
  if (!raw) return "";
  return raw.charAt(0).toUpperCase() + raw.slice(1).toLowerCase();
}

/** Formats a transaction's cause for display, falling back cleanly for legacy source codes. */
export function formatTransactionLabel(entry: {
  source: string;
  reason?: string | null;
  event_kind?: string | null;
}): string {
  const custom = entry.reason?.trim();
  if (custom) return custom;

  const source = (entry.source ?? "").trim();
  if (!source) return "Career activity";

  if (source === "job_stage:applied") return "Submitted job application";
  if (source === "job_stage:interview") return "Reached Interview stage";
  if (source === "job_stage:offer") return "Formal job offer received";
  if (source.startsWith("career_proof")) return "Career Proof Point added";
  if (source.startsWith("weekly_review")) return "Weekly Career Review completed";
  if (source.startsWith("pillar_check:")) {
    const pillar = source.split(":")[1] ?? "";
    return pillar ? `Pillar check: ${titleCaseWord(pillar)}` : "Pillar check completed";
  }
  if (source === "store:extra_resume_check") return "Coin Store: Extra Resume Check";
  if (source === "store:streak_shield") return "Coin Store: Streak Shield";
  if (source === "streak_shield:used") return "Streak Shield protected your daily streak";
  if (source.startsWith("admin:")) return "Admin balance adjustment";
  if (source.startsWith("mission:")) return `Mission: ${source.slice("mission:".length)}`;
  if (source.startsWith("goal_mission:")) {
    const slug = source.slice("goal_mission:".length).split(":weekly:")[0] ?? "";
    return `Goal action: ${slug.replaceAll("_", " ")}`;
  }
  if (source.startsWith("diamond-foundation:")) {
    return `Foundation action: ${source.slice("diamond-foundation:".length).replaceAll("-", " ")}`;
  }
  if (source.startsWith("course:")) {
    const parts = source.split(":");
    return `Course progress: ${(parts[1] ?? "").replaceAll("-", " ")}`;
  }
  if (source.startsWith("engine:")) {
    return `C.A.R.E.E.R. engine: ${titleCaseWord(source.slice("engine:".length))}`;
  }
  return source;
}

/** Formats a user-facing reward confirmation message respecting daily cap clamping. */
export function formatRewardFeedback(params: {
  actionLabel: string;
  xpAwarded: number;
  coinsAwarded: number;
  dailyCapReached?: boolean;
}): { title: string; detail?: string; tone: "reward" | "cap" } {
  const { actionLabel, xpAwarded, coinsAwarded, dailyCapReached } = params;
  const parts: string[] = [];
  if (xpAwarded > 0) parts.push(`+${xpAwarded} XP`);
  if (coinsAwarded > 0) parts.push(`+${coinsAwarded} Coins`);

  if (parts.length > 0 && dailyCapReached) {
    return {
      title: `${actionLabel} · ${parts.join(" · ")}`,
      detail: DAILY_LIMIT_MESSAGE,
      tone: "cap",
    };
  }
  if (parts.length > 0) {
    return {
      title: `${actionLabel} · ${parts.join(" · ")}`,
      tone: "reward",
    };
  }
  if (dailyCapReached) {
    return {
      title: actionLabel,
      detail: DAILY_LIMIT_MESSAGE,
      tone: "cap",
    };
  }
  return { title: actionLabel, tone: "reward" };
}
