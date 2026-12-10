// Masterclass schedule (IST = UTC+5:30)
// Regular sessions: Monday 7:30 PM IST and Thursday 7:30 PM IST.
// Auto-rotate: switch to the next session at 3:00 PM IST on session day.
// One-off override: the next session is Thu 12 Nov 2026 at 7:30 PM IST,
// and it is the next session from now (skipping Mon 9 Nov).

const IST_OFFSET_MIN = 330; // +5:30
const IST_OFFSET_MS = IST_OFFSET_MIN * 60_000;
// On a session day the displayed date flips to the next session at this IST hour.
const FLIP_HOUR_IST = 15; // 3:00 PM IST

function nowInIST(nowMs: number): Date {
  // Shift UTC clock by IST offset so getUTC* methods read as IST wall-clock.
  return new Date(nowMs + IST_OFFSET_MS);
}

function ordinal(n: number): string {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const MONTHS_SHORT = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];
const WEEKDAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const WEEKDAYS_LONG = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export interface MasterclassInfo {
  dateLabel: string;       // e.g. "Mon, 8th June"
  shortDateLabel: string;  // e.g. "Mon, 8 Jun"
  weekdayLong: string;     // e.g. "Monday"
  timeLabel: string;       // e.g. "7:30 PM IST"
  utcMs: number;           // exact UTC timestamp of session start
}

function istWallToUtcMs(year: number, monthIndex: number, day: number, hour: number, minute: number): number {
  return Date.UTC(year, monthIndex, day, hour, minute, 0) - IST_OFFSET_MS;
}

// One-off Thursday session: Thu 12 Nov 2026, 7:30 PM IST.
const OVERRIDE_SESSION_UTC_MS = istWallToUtcMs(2026, 10, 12, 19, 30);
// The override is the "next session" immediately (from Thu 5 Nov, 7:00 PM IST),
// so the site shows Thu 12 Nov right away and skips Mon 9 Nov.
const OVERRIDE_ACTIVE_FROM_UTC_MS = istWallToUtcMs(2026, 10, 5, 19, 0);
// Flip to the following session at 3:00 PM IST on the session day.
const OVERRIDE_CUTOFF_UTC_MS = OVERRIDE_SESSION_UTC_MS - (4 * 60 + 30) * 60_000;

function buildInfo(utcMs: number, timeLabel: string): MasterclassInfo {
  const ist = new Date(utcMs + IST_OFFSET_MS);
  const day = ist.getUTCDate();
  const month = MONTHS[ist.getUTCMonth()];
  const monthShort = MONTHS_SHORT[ist.getUTCMonth()];
  const weekday = WEEKDAYS_SHORT[ist.getUTCDay()];
  const weekdayLong = WEEKDAYS_LONG[ist.getUTCDay()];
  return {
    dateLabel: `${weekday}, ${ordinal(day)} ${month}`,
    shortDateLabel: `${weekday}, ${day} ${monthShort}`,
    weekdayLong,
    timeLabel,
    utcMs,
  };
}

export function getNextMasterclass(nowMs = Date.now()): MasterclassInfo {
  if (nowMs >= OVERRIDE_ACTIVE_FROM_UTC_MS && nowMs < OVERRIDE_CUTOFF_UTC_MS) {
    return buildInfo(OVERRIDE_SESSION_UTC_MS, "7:30 PM IST");
  }

  const ist = nowInIST(nowMs);
  const dow = ist.getUTCDay(); // 0=Sun..6=Sat (in IST wall-clock)
  const hour = ist.getUTCHours();

  // Candidate event weekdays: Monday (1) and Thursday (4).
  // On event day, flip at 3:00 PM IST; the actual start remains 7:30 PM IST.
  const candidates = [1, 4];
  let bestDays = Infinity;
  for (const d of candidates) {
    let daysTo = (d - dow + 7) % 7;
    if (daysTo === 0 && hour >= FLIP_HOUR_IST) daysTo = 7;
    if (daysTo < bestDays) bestDays = daysTo;
  }

  const target = new Date(ist.getTime() + bestDays * 86_400_000);
  // Set the session start to 7:30 PM IST wall-clock.
  target.setUTCHours(19, 30, 0, 0);

  // Convert the IST wall-clock time back to a real UTC timestamp.
  const utcMs = target.getTime() - IST_OFFSET_MS;

  return buildInfo(utcMs, "7:30 PM IST");
}
