export const JOB_STAGES = ["saved", "applied", "interview", "offer", "closed"] as const;
export type JobStage = (typeof JOB_STAGES)[number];

export const JOB_STAGE_LABELS: Record<JobStage, string> = {
  saved: "Saved",
  applied: "Applied",
  interview: "Interview",
  offer: "Offer",
  closed: "Closed",
};

export const LEGACY_STAGE_MAP: Record<string, JobStage> = {
  wishlist: "saved",
  saved: "saved",
  applied: "applied",
  phone_screen: "interview",
  interview: "interview",
  final_round: "interview",
  offer: "offer",
  closed: "closed",
};

const LEGACY_STAGE_DISPLAY_LABELS: Record<string, string> = {
  ...JOB_STAGE_LABELS,
  wishlist: "Wishlist",
  phone_screen: "Phone Screen",
  final_round: "Final Round",
};

export const JOB_STAGE_XP: Partial<Record<JobStage, number>> = {
  applied: 30,
  interview: 50,
  offer: 100,
};

export const JOB_STAGE_COINS: Partial<Record<JobStage, number>> = {
  applied: 5,
  interview: 10,
  offer: 25,
};

export const CLOSED_OUTCOMES = ["Offer accepted", "Declined", "Rejected", "Cancelled"] as const;

export const JOB_SOURCE_NAMES = [
  "LinkedIn",
  "Indeed",
  "IIM Jobs",
  "Naukri",
  "Company Career Websites",
  "Recruiter Headhunts",
  "Executive Referrals",
  "Other",
] as const;
export type JobSource = (typeof JOB_SOURCE_NAMES)[number];

export type JobSourceMeta = {
  value: JobSource;
  shortLabel: string;
  badgeClass: string;
  dotClass: string;
};

export const JOB_SOURCES: readonly JobSourceMeta[] = [
  {
    value: "LinkedIn",
    shortLabel: "LinkedIn",
    badgeClass: "bg-sky-500/15 text-sky-300 border-sky-500/30",
    dotClass: "bg-sky-400",
  },
  {
    value: "Indeed",
    shortLabel: "Indeed",
    badgeClass: "bg-indigo-500/15 text-indigo-300 border-indigo-500/30",
    dotClass: "bg-indigo-400",
  },
  {
    value: "IIM Jobs",
    shortLabel: "IIM Jobs",
    badgeClass: "bg-purple-500/15 text-purple-300 border-purple-500/30",
    dotClass: "bg-purple-400",
  },
  {
    value: "Naukri",
    shortLabel: "Naukri",
    badgeClass: "bg-cyan-500/15 text-cyan-300 border-cyan-500/30",
    dotClass: "bg-cyan-400",
  },
  {
    value: "Company Career Websites",
    shortLabel: "Career Site",
    badgeClass: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    dotClass: "bg-emerald-400",
  },
  {
    value: "Recruiter Headhunts",
    shortLabel: "Recruiter",
    badgeClass: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    dotClass: "bg-amber-400",
  },
  {
    value: "Executive Referrals",
    shortLabel: "Referral",
    badgeClass: "bg-yellow-500/15 text-yellow-300 border-yellow-500/30",
    dotClass: "bg-yellow-400",
  },
  {
    value: "Other",
    shortLabel: "Other",
    badgeClass: "bg-slate-500/15 text-slate-300 border-slate-500/30",
    dotClass: "bg-slate-400",
  },
] as const;

const SOURCE_BY_KEY = new Map<string, JobSourceMeta>(
  JOB_SOURCES.map((meta) => [meta.value.toLowerCase(), meta]),
);

const LEGACY_SOURCE_ALIASES: Record<string, JobSource> = {
  linkedin: "LinkedIn",
  indeed: "Indeed",
  "iim jobs": "IIM Jobs",
  iimjobs: "IIM Jobs",
  naukri: "Naukri",
  "company website": "Company Career Websites",
  "company career website": "Company Career Websites",
  "company career websites": "Company Career Websites",
  "career site": "Company Career Websites",
  recruiter: "Recruiter Headhunts",
  "recruiter headhunt": "Recruiter Headhunts",
  "recruiter headhunts": "Recruiter Headhunts",
  referral: "Executive Referrals",
  "executive referral": "Executive Referrals",
  "executive referrals": "Executive Referrals",
  other: "Other",
};

/** Maps a canonical or legacy stage value to a five-stage canonical JobStage. */
export function normalizeJobStage(stage: string | null | undefined): JobStage {
  const key = (stage ?? "").trim().toLowerCase();
  return LEGACY_STAGE_MAP[key] ?? "saved";
}

/** Returns a human-readable label for both canonical and historical legacy stages. */
export function getJobStageLabel(stage: string | null | undefined): string {
  const key = (stage ?? "").trim().toLowerCase();
  return LEGACY_STAGE_DISPLAY_LABELS[key] ?? (stage?.trim() || "Saved");
}

/** Normalizes legacy and canonical job source strings into a canonical JobSource. */
export function normalizeJobSource(raw: string | null | undefined): JobSource {
  const key = (raw ?? "").trim().toLowerCase().replace(/\s+/g, " ");
  if (!key) return "Other";
  return LEGACY_SOURCE_ALIASES[key] ?? "Other";
}

/** Resolves colour tag metadata for a stored job source, preserving custom fallback labels. */
export function getJobSourceMeta(
  raw: string | null | undefined,
): JobSourceMeta & { label: string } {
  const trimmed = (raw ?? "").trim();
  const canonical = normalizeJobSource(trimmed);
  const meta = SOURCE_BY_KEY.get(canonical.toLowerCase()) ?? JOB_SOURCES[JOB_SOURCES.length - 1];
  const isRecognized = Boolean(
    trimmed && LEGACY_SOURCE_ALIASES[trimmed.toLowerCase().replace(/\s+/g, " ")],
  );
  return {
    ...meta,
    label: isRecognized ? meta.value : trimmed || meta.value,
    shortLabel: isRecognized ? meta.shortLabel : trimmed || meta.shortLabel,
  };
}

function parseUrlLenient(rawUrl: string | null | undefined): URL | null {
  const trimmed = (rawUrl ?? "").trim();
  if (!trimmed) return null;
  try {
    return new URL(trimmed);
  } catch {
    if (/^[a-z0-9.-]+\.[a-z]{2,}(\/|$|\?|#)/i.test(trimmed)) {
      try {
        return new URL(`https://${trimmed}`);
      } catch {
        return null;
      }
    }
    return null;
  }
}

/** Detects whether a URL belongs to a major job portal that commonly blocks automated scraping. */
export function isKnownWalledJobPortal(rawUrl: string | null | undefined): boolean {
  const parsed = parseUrlLenient(rawUrl);
  if (!parsed) return false;
  const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
  return (
    host === "linkedin.com" ||
    host.endsWith(".linkedin.com") ||
    host === "lnkd.in" ||
    host === "iimjobs.com" ||
    host.endsWith(".iimjobs.com") ||
    host === "naukri.com" ||
    host.endsWith(".naukri.com") ||
    host === "indeed.com" ||
    /^([a-z0-9-]+\.)?indeed\.[a-z.]{2,}$/i.test(host)
  );
}

/** Infers the matching quick-pick source from a job URL hostname. */
export function detectSourceFromUrl(rawUrl: string | null | undefined): JobSource | null {
  const parsed = parseUrlLenient(rawUrl);
  if (!parsed || (parsed.protocol !== "http:" && parsed.protocol !== "https:")) {
    return null;
  }
  const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
  if (!host.includes(".")) return null;

  if (host === "linkedin.com" || host.endsWith(".linkedin.com") || host === "lnkd.in") {
    return "LinkedIn";
  }
  if (host === "iimjobs.com" || host.endsWith(".iimjobs.com")) {
    return "IIM Jobs";
  }
  if (host === "naukri.com" || host.endsWith(".naukri.com")) {
    return "Naukri";
  }
  if (host === "indeed.com" || /^([a-z0-9-]+\.)?indeed\.[a-z.]{2,}$/i.test(host)) {
    return "Indeed";
  }
  return "Company Career Websites";
}

const TRACKING_QUERY_PARAMS = new Set([
  "trk",
  "trkinfo",
  "refid",
  "ref",
  "src",
  "source",
  "fbclid",
  "gclid",
  "msclkid",
  "mc_cid",
  "mc_eid",
  "igshid",
  "lipi",
  "ebp",
  "trackingid",
  "originalreferer",
]);

function isTrackingParam(name: string): boolean {
  const lower = name.toLowerCase();
  return lower.startsWith("utm_") || TRACKING_QUERY_PARAMS.has(lower);
}

/** Normalizes a job URL for duplicate matching by stripping protocol, www/regional LinkedIn prefix, trailing slashes, fragments, and tracking params. */
export function normalizeJobUrl(rawUrl: string | null | undefined): string {
  const trimmed = (rawUrl ?? "").trim();
  if (!trimmed) return "";
  const parsed = parseUrlLenient(trimmed);
  if (!parsed || (parsed.protocol !== "http:" && parsed.protocol !== "https:")) {
    return trimmed.toLowerCase();
  }

  let host = parsed.hostname.toLowerCase().replace(/^www\./, "");
  if (/^[a-z]{2}\.linkedin\.com$/.test(host)) {
    host = "linkedin.com";
  }

  const pathname = parsed.pathname.replace(/\/+$/, "");
  const keptParams: Array<[string, string]> = [];
  parsed.searchParams.forEach((value, key) => {
    if (!isTrackingParam(key)) {
      keptParams.push([key, value]);
    }
  });
  keptParams.sort(([aKey, aVal], [bKey, bVal]) =>
    aKey === bKey ? aVal.localeCompare(bVal) : aKey.localeCompare(bKey),
  );

  const search = keptParams.length
    ? `?${keptParams.map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join("&")}`
    : "";

  return `${host}${pathname}${search}`;
}

/** Normalizes company + role text into a comparison key for duplicate checks. */
export function normalizeCompanyRole(
  company: string | null | undefined,
  role: string | null | undefined,
): string {
  const norm = (value: string | null | undefined) =>
    (value ?? "").trim().toLowerCase().replace(/\s+/g, " ");
  const c = norm(company);
  const r = norm(role);
  if (!c || !r) return "";
  return `${c}::${r}`;
}

export type DuplicateCandidate = {
  id: string;
  company: string;
  role: string;
  job_url: string | null;
  stage: string;
  updated_at?: string;
  created_at?: string;
};

export type DuplicateMatchResult<T extends DuplicateCandidate> = {
  activeMatch: T | null;
  closedMatches: T[];
};

/** Checks candidate company/role/URL against existing job cards across active and closed tiers. */
export function findDuplicateJobs<T extends DuplicateCandidate>(
  jobs: readonly T[],
  candidate: {
    company: string;
    role: string;
    job_url?: string | null;
  },
): DuplicateMatchResult<T> {
  const targetUrl = normalizeJobUrl(candidate.job_url);
  const targetCompanyRole = normalizeCompanyRole(candidate.company, candidate.role);
  if (!targetUrl && !targetCompanyRole) {
    return { activeMatch: null, closedMatches: [] };
  }

  const activeMatches: T[] = [];
  const closedMatches: T[] = [];

  for (const job of jobs) {
    const jobUrl = normalizeJobUrl(job.job_url);
    const jobCompanyRole = normalizeCompanyRole(job.company, job.role);
    const urlMatches = Boolean(targetUrl && jobUrl && targetUrl === jobUrl);
    const titleMatches = Boolean(
      targetCompanyRole && jobCompanyRole && targetCompanyRole === jobCompanyRole,
    );

    if (!urlMatches && !titleMatches) continue;

    if (normalizeJobStage(job.stage) === "closed") {
      closedMatches.push(job);
    } else {
      activeMatches.push(job);
    }
  }

  return {
    activeMatch: activeMatches[0] ?? null,
    closedMatches,
  };
}

/** Formats a Date instance as a local calendar YYYY-MM-DD string (avoiding UTC day skew). */
export function toLocalDateIso(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export type FollowUpStatus = "none" | "upcoming" | "today" | "overdue";

/** Evaluates colour-coded follow-up urgency against the member's local calendar date, suppressing alerts on closed cards. */
export function getFollowUpStatus(
  followUpDate: string | null | undefined,
  stage: string | null | undefined,
  todayIso: string = toLocalDateIso(),
): FollowUpStatus {
  if (!followUpDate || normalizeJobStage(stage) === "closed") {
    return "none";
  }
  const datePart = followUpDate.trim().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(datePart)) {
    return "none";
  }
  if (datePart < todayIso) return "overdue";
  if (datePart === todayIso) return "today";
  return "upcoming";
}
