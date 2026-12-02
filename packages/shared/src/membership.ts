export type MembershipStatus = "active" | "paused" | "expired";
export type ExpiryPreset = "90d" | "6m" | "1y" | "none";
export type ExpiryMode = ExpiryPreset | "custom";
export type AccessLockReason = "paused" | "expired";

export interface ExpirySelection {
  mode: ExpiryMode;
  customDate: string;
}

/** Converts an admin expiry UI selection into the server mutation payload shape. */
export function buildExpiryPayload(selection: ExpirySelection): {
  preset?: ExpiryPreset;
  customEndDate?: string;
} {
  if (selection.mode === "custom") {
    return { customEndDate: selection.customDate };
  }
  return { preset: selection.mode };
}

export const INITIAL_ADMIN_EMAIL = "deeparajan890@gmail.com";

export const MEMBERSHIP_RESERVED_MESSAGE =
  "Access is reserved for active BlueChip CareerOS members. Please contact administration to activate your account.";

export const MEMBERSHIP_LOCK_MESSAGES: Record<AccessLockReason, string> = {
  paused: "Your membership is currently paused. Please contact administration to restore access.",
  expired:
    "Your membership has expired and needs renewing. Please contact administration to extend your access.",
};

export const MEMBERSHIP_ERROR_CODES = {
  PAUSED: "__BLUECHIP_AUTH__:MEMBERSHIP_PAUSED",
  EXPIRED: "__BLUECHIP_AUTH__:MEMBERSHIP_EXPIRED",
} as const;

const IST_OFFSET_MS = (5 * 60 + 30) * 60 * 1000;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Normalizes an email address by trimming surrounding spaces and lowercasing all characters. */
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/** Validates basic syntactic well-formedness for a normalized email address. */
export function isValidEmail(raw: string): boolean {
  const email = normalizeEmail(raw);
  if (!email || email.length > 254) return false;
  if (!EMAIL_PATTERN.test(email)) return false;
  const atIndex = email.indexOf("@");
  const local = email.slice(0, atIndex);
  const domain = email.slice(atIndex + 1);
  if (local.length > 64 || local.startsWith(".") || local.endsWith(".") || local.includes("..")) {
    return false;
  }
  if (domain.startsWith(".") || domain.endsWith(".") || domain.includes("..")) {
    return false;
  }
  return domain
    .split(".")
    .every((label) => label.length >= 1 && !label.startsWith("-") && !label.endsWith("-"));
}

/** Resolves effective membership status against optional end-of-access expiration timestamp. */
export function resolveEffectiveMembershipStatus(
  record: { status: MembershipStatus; expires_at: string | null },
  now: Date = new Date(),
): MembershipStatus {
  if (record.status === "paused") return "paused";
  if (record.status === "expired") return "expired";
  if (record.expires_at) {
    const expiresMs = Date.parse(record.expires_at);
    if (!Number.isNaN(expiresMs) && expiresMs <= now.getTime()) {
      return "expired";
    }
  }
  return "active";
}

function getIstCalendarParts(date: Date): { year: number; month: number; day: number } {
  const istShifted = new Date(date.getTime() + IST_OFFSET_MS);
  return {
    year: istShifted.getUTCFullYear(),
    month: istShifted.getUTCMonth() + 1,
    day: istShifted.getUTCDate(),
  };
}

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

/** Converts a YYYY-MM-DD calendar date into an end-of-day IST ISO timestamp (23:59:59+05:30). */
export function dateInputToEndOfIstIso(yyyyMmDd: string): string | null {
  const trimmed = yyyyMmDd.trim();
  if (!trimmed) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) {
    throw new Error("Invalid calendar date format; expected YYYY-MM-DD");
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const probe = new Date(Date.UTC(year, month - 1, day));
  if (
    probe.getUTCFullYear() !== year ||
    probe.getUTCMonth() !== month - 1 ||
    probe.getUTCDate() !== day
  ) {
    throw new Error("Invalid calendar date");
  }
  return `${match[1]}-${match[2]}-${match[3]}T23:59:59+05:30`;
}

/** Converts a stored timestamp into an IST YYYY-MM-DD value suitable for `<input type="date">`. */
export function toIstDateInputValue(iso: string | null | undefined): string {
  if (!iso) return "";
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "";
  const { year, month, day } = getIstCalendarParts(parsed);
  return `${year}-${pad2(month)}-${pad2(day)}`;
}

/** Computes an end-of-day IST ISO expiration timestamp from a duration preset. */
export function computeExpiryIsoFromPreset(
  preset: ExpiryPreset,
  now: Date = new Date(),
): string | null {
  if (preset === "none") return null;
  const { year, month, day } = getIstCalendarParts(now);

  if (preset === "90d") {
    const target = new Date(Date.UTC(year, month - 1, day + 90));
    return `${target.getUTCFullYear()}-${pad2(target.getUTCMonth() + 1)}-${pad2(target.getUTCDate())}T23:59:59+05:30`;
  }

  const monthsToAdd = preset === "6m" ? 6 : 12;
  const totalMonths = year * 12 + (month - 1) + monthsToAdd;
  const targetYear = Math.floor(totalMonths / 12);
  const targetMonthIndex = totalMonths % 12;
  const lastDayOfTargetMonth = new Date(Date.UTC(targetYear, targetMonthIndex + 1, 0)).getUTCDate();
  const clampedDay = Math.min(day, lastDayOfTargetMonth);

  return `${targetYear}-${pad2(targetMonthIndex + 1)}-${pad2(clampedDay)}T23:59:59+05:30`;
}

/** Extracts an access lock reason from an error or message emitted by server membership enforcement. */
export function parseMembershipLockReason(err: unknown): AccessLockReason | null {
  const message =
    typeof err === "string"
      ? err
      : err instanceof Error
        ? err.message
        : err != null && typeof err === "object" && "message" in err
          ? String((err as { message: unknown }).message)
          : "";

  if (message.includes(MEMBERSHIP_ERROR_CODES.PAUSED)) return "paused";
  if (message.includes(MEMBERSHIP_ERROR_CODES.EXPIRED)) return "expired";
  return null;
}
