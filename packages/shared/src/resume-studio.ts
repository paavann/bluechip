export const PRIVACY_GUARANTEE_TEXT =
  "Opt-in Profile Resume enabled: Load your saved Profile Resume in one click, or upload any PDF for an ad-hoc check without overwriting your Profile unless you choose to save it.";

export const FREE_DAILY_RESUME_CHECKS_LIMIT = 2;
export const EXTRA_RESUME_CHECK_COIN_COST = 50;
export const MAX_RESUME_PDF_BYTES = 10 * 1024 * 1024;
export const MIN_RESUME_TEXT_CHARS = 80;
export const MAX_RESUME_TEXT_CHARS = 40_000;
export const MAX_JD_TEXT_CHARS = 15_000;

export const RESUME_CRITERIA_META = [
  { key: "results_with_numbers", label: "Results with numbers" },
  { key: "confident_tone", label: "Confident tone" },
  { key: "clear_layout", label: "Clear layout" },
  { key: "field_fit", label: "Fit for the field" },
] as const;

export type ResumeCriterionKey = (typeof RESUME_CRITERIA_META)[number]["key"];

export type ResumeLayoutMeta = {
  pageCount: number;
  wordCount: number;
  lineCount: number;
  bulletLineCount: number;
  detectedHeadings: string[];
  avgWordsPerLine: number;
  hasVeryLongParagraphs: boolean;
};

export type ResumeDimensionScore = {
  key: ResumeCriterionKey;
  label: string;
  score: number;
  verdict: string;
  improvementHint: string;
};

export type ResumeRewriteItem = {
  sectionLabel: string;
  whyWeak: string;
  before: string;
  afterQStar: string;
};

export type ResumeJobMatch = {
  matchPercent: number;
  targetCompany: string | null;
  targetRole: string | null;
  matchingStrengths: string[];
  missingSkills: string[];
  honestEdits: string[];
};

export type ResumeAnalysisResult = {
  overallScore: number;
  summary: string;
  criteria: [
    ResumeDimensionScore,
    ResumeDimensionScore,
    ResumeDimensionScore,
    ResumeDimensionScore,
  ];
  topFixes: [string, string, string];
  qstarRewrites: ResumeRewriteItem[];
  jobMatch: ResumeJobMatch | null;
};

export type ResumeQuotaStatus = {
  istDate: string;
  freeLimit: number;
  freeUsed: number;
  freeRemaining: number;
  extraCredits: number;
  coins: number;
  coinCost: number;
  canRunFree: boolean;
  canRunWithCredit: boolean;
  canRunWithCoins: boolean;
  coinsNeeded: number;
  resetsAtLabel: string;
};

export type RawResumeQuotaRow = {
  ist_date: string;
  free_used: number;
  free_remaining?: number | null;
  extra_credits: number;
  coins: number;
};

const KNOWN_SECTION_HEADINGS = new Set([
  "summary",
  "professional summary",
  "executive summary",
  "profile",
  "about",
  "objective",
  "experience",
  "work experience",
  "professional experience",
  "employment",
  "career history",
  "skills",
  "core competencies",
  "technical skills",
  "competencies",
  "education",
  "projects",
  "key projects",
  "certifications",
  "achievements",
  "awards",
  "leadership",
  "publications",
  "languages",
]);

const BULLET_LINE_RE = /^(?:[•●◦▪▫■□▸►▻‣⁃➢➣➤✓✔✦◆◇❖\uE000-\uF8FF]\s*\S|(?:[–—*-]|\d+[.)])\s+\S)/;

export function normalizeResumeText(text: string): string {
  const normalized = text
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => line.replace(/[ \t]+/g, " ").trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  if (normalized.length <= MAX_RESUME_TEXT_CHARS) {
    return normalized;
  }
  return normalized.slice(0, MAX_RESUME_TEXT_CHARS).trim();
}

export function validateExtractedResumeText(
  text: string,
): { ok: true; normalizedText: string } | { ok: false; code: "too_short"; message: string } {
  const normalizedText = normalizeResumeText(text);
  if (normalizedText.length < MIN_RESUME_TEXT_CHARS) {
    return {
      ok: false,
      code: "too_short",
      message:
        "Could not extract enough readable text from this PDF. Please upload a text-selectable PDF resume rather than a scanned image.",
    };
  }
  return { ok: true, normalizedText };
}

export function analyzeTextStructure(text: string, pageCount = 1): ResumeLayoutMeta {
  const safePageCount = Math.max(1, Math.round(pageCount));
  const lines = text
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  let totalWords = 0;
  let bulletLineCount = 0;
  let hasVeryLongParagraphs = false;
  const detectedHeadings: string[] = [];
  const seenHeadings = new Set<string>();

  for (const line of lines) {
    const words = line.split(/\s+/).filter(Boolean);
    const wordCount = words.length;
    totalWords += wordCount;

    if (wordCount > 65) {
      hasVeryLongParagraphs = true;
    }
    if (BULLET_LINE_RE.test(line)) {
      bulletLineCount += 1;
    }

    const headingCandidate = line.replace(/[:|—–-]+$/g, "").trim();
    const headingKey = headingCandidate.toLowerCase();
    if (
      headingCandidate.length > 0 &&
      headingCandidate.length <= 48 &&
      wordCount <= 5 &&
      !BULLET_LINE_RE.test(line) &&
      KNOWN_SECTION_HEADINGS.has(headingKey) &&
      !seenHeadings.has(headingKey)
    ) {
      seenHeadings.add(headingKey);
      detectedHeadings.push(headingCandidate);
    }
  }

  const lineCount = lines.length;
  const avgWordsPerLine = lineCount > 0 ? Math.round((totalWords / lineCount) * 10) / 10 : 0;

  return {
    pageCount: safePageCount,
    wordCount: totalWords,
    lineCount,
    bulletLineCount,
    detectedHeadings,
    avgWordsPerLine,
    hasVeryLongParagraphs,
  };
}

export function buildResumeQuotaStatus(row: RawResumeQuotaRow): ResumeQuotaStatus {
  const freeUsed = Math.max(0, Math.min(FREE_DAILY_RESUME_CHECKS_LIMIT, row.free_used));
  const freeRemaining =
    row.free_remaining != null
      ? Math.max(0, Math.min(FREE_DAILY_RESUME_CHECKS_LIMIT, row.free_remaining))
      : Math.max(0, FREE_DAILY_RESUME_CHECKS_LIMIT - freeUsed);
  const extraCredits = Math.max(0, row.extra_credits);
  const coins = Math.max(0, row.coins);

  const canRunFree = freeRemaining > 0;
  const canRunWithCredit = !canRunFree && extraCredits > 0;
  const canRunWithCoins = !canRunFree && !canRunWithCredit && coins >= EXTRA_RESUME_CHECK_COIN_COST;
  const coinsNeeded =
    !canRunFree && !canRunWithCredit ? Math.max(0, EXTRA_RESUME_CHECK_COIN_COST - coins) : 0;

  return {
    istDate: row.ist_date,
    freeLimit: FREE_DAILY_RESUME_CHECKS_LIMIT,
    freeUsed,
    freeRemaining,
    extraCredits,
    coins,
    coinCost: EXTRA_RESUME_CHECK_COIN_COST,
    canRunFree,
    canRunWithCredit,
    canRunWithCoins,
    coinsNeeded,
    resetsAtLabel: "Resets daily at 00:00 IST",
  };
}

const DEFAULT_SAFE_ERROR =
  "Resume analysis could not be completed right now. No check or Career Coins were used.";

const SECRET_OR_STACK_RE =
  /(nvapi-[a-z0-9_-]+|bearer\s+[a-z0-9._-]+|\bat\s+\S+\s+\(|stack:|"resumeText"|"jdText")/i;

export function sanitizeResumeErrorMessage(
  rawError: unknown,
  sensitiveInputs: readonly string[] = [],
): string {
  const raw =
    rawError instanceof Error ? rawError.message : typeof rawError === "string" ? rawError : "";
  const trimmed = raw.trim();
  if (!trimmed) {
    return DEFAULT_SAFE_ERROR;
  }

  if (trimmed.startsWith("MEMBERSHIP_PAUSED") || trimmed.startsWith("MEMBERSHIP_EXPIRED")) {
    return trimmed;
  }

  let sanitized = trimmed;
  const normalizedSanitized = sanitized
    .toLowerCase()
    .replace(/[^a-z0-9\s]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  for (const input of sensitiveInputs) {
    const cleanInput = input.trim();
    if (!cleanInput) continue;

    if (cleanInput.length >= 6 && sanitized.toLowerCase().includes(cleanInput.toLowerCase())) {
      return DEFAULT_SAFE_ERROR;
    }

    const lines = cleanInput
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.length >= 16);
    for (const line of lines) {
      if (sanitized.toLowerCase().includes(line.toLowerCase())) {
        return DEFAULT_SAFE_ERROR;
      }
    }

    const words = cleanInput
      .toLowerCase()
      .replace(/[^a-z0-9\s]+/g, " ")
      .split(/\s+/)
      .filter((word) => word.length >= 3);
    for (let i = 0; i <= words.length - 3; i += 1) {
      const phrase = words.slice(i, i + 3).join(" ");
      if (phrase.length >= 14 && normalizedSanitized.includes(phrase)) {
        return DEFAULT_SAFE_ERROR;
      }
    }
  }

  sanitized = sanitized.replace(/[\r\n]+/g, " ").trim();
  if (sanitized.length > 260 || SECRET_OR_STACK_RE.test(sanitized)) {
    return DEFAULT_SAFE_ERROR;
  }

  return sanitized;
}
