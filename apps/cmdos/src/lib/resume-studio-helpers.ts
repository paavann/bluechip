import { z } from "zod";
import {
  buildResumeQuotaStatus,
  MAX_JD_TEXT_CHARS,
  MAX_RESUME_TEXT_CHARS,
  MIN_RESUME_TEXT_CHARS,
  normalizeResumeText,
  RESUME_CRITERIA_META,
  sanitizeResumeErrorMessage,
  type RawResumeQuotaRow,
  type ResumeAnalysisResult,
  type ResumeCriterionKey,
  type ResumeDimensionScore,
  type ResumeLayoutMeta,
  type ResumeQuotaStatus,
} from "@bluechip/shared/resume-studio";

export const DEFAULT_RESUME_ANALYSIS_TIMEOUT_MS = 28_000;

export const resumeLayoutMetaSchema = z.object({
  pageCount: z.number().int().min(1).max(30),
  wordCount: z.number().int().min(1).max(25_000),
  lineCount: z.number().int().min(1).max(5_000),
  bulletLineCount: z.number().int().min(0).max(5_000),
  detectedHeadings: z.array(z.string().max(80)).max(25),
  avgWordsPerLine: z.number().min(0).max(500),
  hasVeryLongParagraphs: z.boolean(),
});

export const resumeCheckInputSchema = z
  .object({
    useProfileResume: z.boolean().default(false),
    resumeText: z
      .string()
      .transform((v) => normalizeResumeText(v))
      .transform((v) => (v.length > MAX_RESUME_TEXT_CHARS ? v.slice(0, MAX_RESUME_TEXT_CHARS) : v))
      .optional(),
    layoutMeta: resumeLayoutMetaSchema.optional(),
    targetCompany: z.string().trim().max(120).optional().nullable(),
    targetRole: z.string().trim().max(160).optional().nullable(),
    jdText: z.string().trim().max(MAX_JD_TEXT_CHARS).optional().nullable(),
    allowCoinSpend: z.boolean().default(false),
  })
  .superRefine((val, ctx) => {
    if (val.useProfileResume) {
      return;
    }
    if (!val.resumeText || val.resumeText.length < MIN_RESUME_TEXT_CHARS) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["resumeText"],
        message: "Resume text is too short. Please upload a text-selectable PDF resume.",
      });
    }
    if (!val.layoutMeta) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["layoutMeta"],
        message: "Resume layout metadata is required.",
      });
    }
  });

export type ResumeCheckInput = z.infer<typeof resumeCheckInputSchema>;

export const criterionScoreAiSchema = z.object({
  key: z.enum(["results_with_numbers", "confident_tone", "clear_layout", "field_fit"]),
  score: z.number().min(1).max(100),
  verdict: z.string().trim().min(1).max(360),
  improvementHint: z.string().trim().min(1).max(360),
});

export const qstarRewriteAiSchema = z.object({
  sectionLabel: z.string().trim().min(1).max(100),
  whyWeak: z.string().trim().min(1).max(280),
  before: z.string().trim().min(1).max(1000),
  afterQStar: z.string().trim().min(1).max(1000),
});

export const jobMatchAiSchema = z.object({
  matchPercent: z.number().min(0).max(100),
  matchingStrengths: z.array(z.string().trim().min(1).max(240)).min(1).max(6),
  missingSkills: z.array(z.string().trim().min(1).max(240)).max(6),
  honestEdits: z.array(z.string().trim().min(1).max(360)).min(1).max(5),
});

export const resumeCheckAiOutputSchema = z.object({
  overallScore: z.number().min(1).max(100),
  summary: z.string().trim().min(1).max(650),
  criteria: z.array(criterionScoreAiSchema).min(4).max(4),
  topFixes: z.array(z.string().trim().min(1).max(320)).min(3).max(3),
  qstarRewrites: z.array(qstarRewriteAiSchema).min(3).max(4),
  jobMatch: jobMatchAiSchema.nullable(),
});

export type ResumeCheckAiOutput = z.infer<typeof resumeCheckAiOutputSchema>;

export type NonSensitiveProfileContext = {
  job_title: string | null;
  industry: string | null;
  years_experience: number | null;
  target_role: string | null;
};

export function hasTargetJobContext(input: {
  targetCompany?: string | null;
  targetRole?: string | null;
  jdText?: string | null;
}): boolean {
  return Boolean(input.jdText?.trim() || input.targetRole?.trim() || input.targetCompany?.trim());
}

export function buildResumeAnalysisPrompts(params: {
  resumeText: string;
  layoutMeta: ResumeLayoutMeta;
  profileContext?: NonSensitiveProfileContext | null;
  targetCompany?: string | null;
  targetRole?: string | null;
  jdText?: string | null;
}): { system: string; prompt: string; hasJobContext: boolean } {
  const company = params.targetCompany?.trim() || null;
  const role = params.targetRole?.trim() || null;
  const jdText = params.jdText?.trim() || null;
  const hasJobContext = Boolean(company || role || jdText);

  const system = [
    "You are Bluechip CareerOS Executive Resume Strategist conducting a fast, private, in-memory resume audit. Respond strictly in clean English.",
    "Evaluate strictly across 4 criteria keys:",
    "1) results_with_numbers: concrete metrics, business impact, percentages, revenue/cost/time deltas.",
    "2) confident_tone: ownership verbs, active voice, decisive seniority without filler.",
    "3) clear_layout: scannability, bullet density, section hierarchy, line length (factor in provided PDF layout metrics).",
    "4) field_fit: alignment with the target domain/role and seniority.",
    "",
    "Strict output requirements (keep every text field crisp and direct so the review is fast to scan):",
    "- overallScore: integer 1..100.",
    "- summary: crisp 2 concise sentences (~25-35 words).",
    "- criteria: exact 4 items [results_with_numbers, confident_tone, clear_layout, field_fit], verdict <= 22 words, improvementHint <= 16 words.",
    "- topFixes: exact 3 short high-leverage action bullets.",
    "- qstarRewrites: find 3 to 4 of the weakest lines/bullets verbatim in `before` (keep each `before` concise <= 260 chars by picking a crisp sentence/bullet, and `afterQStar` <= 280 chars) rewritten as natural, polished single-sentence Quantified Q-STAR statements (Quantified Situation, Task, Action, Result — no bracketed labels like [SITUATION:]). STRICT RULE: NEVER invent numeric values (like 22% or $45k) not present in the original resume — ALWAYS write [X%], [$Y], or [N] placeholders where exact numbers are missing! Also preserve honest scope (never change 'Assisted' to 'Led'; say 'Partnered with senior architects to...').",
    "- TRUTHFULNESS & ANTI-FABRICATION: Never invent companies, titles, degrees, certifications, tools, invented metrics, or inflated seniority claims not grounded in the resume text.",
    hasJobContext
      ? "- jobMatch: REQUIRED non-null object scoring 0..100 matchPercent, <= 4 matchingStrengths, <= 4 honest missingSkills, and <= 4 honestEdits grounded strictly in real resume experience."
      : "- jobMatch: MUST be null because no target job description or role was provided.",
  ].join("\n");

  const profileLines = [
    `Current title: ${params.profileContext?.job_title || "Not set"}`,
    `Industry: ${params.profileContext?.industry || "Not set"}`,
    `Years experience: ${params.profileContext?.years_experience ?? "Not set"}`,
    `Target role: ${params.profileContext?.target_role || "Not set"}`,
  ].join(" | ");

  const layoutLines = [
    `Pages: ${params.layoutMeta.pageCount}`,
    `Words: ${params.layoutMeta.wordCount}`,
    `Lines: ${params.layoutMeta.lineCount}`,
    `Bullet lines: ${params.layoutMeta.bulletLineCount}`,
    `Avg words/line: ${params.layoutMeta.avgWordsPerLine}`,
    `Long paragraphs (>65 words/line): ${params.layoutMeta.hasVeryLongParagraphs ? "Yes" : "No"}`,
    `Detected headings: ${params.layoutMeta.detectedHeadings.join(", ") || "None detected"}`,
  ].join(" | ");

  const jobSection = hasJobContext
    ? [
        "",
        "## Target Job Context",
        `Company: ${company || "Not specified"}`,
        `Role: ${role || "Not specified"}`,
        jdText
          ? `Job Description:\n${jdText}`
          : "Job Description: Not pasted (score fit using role & company context).",
      ].join("\n")
    : "";

  const prompt = [
    `## Member Career Context (No PII)\n${profileLines}`,
    `\n## PDF Structural Layout Metrics\n${layoutLines}`,
    jobSection,
    `\n## Resume Text\n${params.resumeText}`,
  ]
    .filter(Boolean)
    .join("\n");

  return { system, prompt, hasJobContext };
}

function clampScore(value: number, min = 1, max = 100): number {
  return Math.max(min, Math.min(max, Math.round(value)));
}

export function normalizeResumeAnalysisResult(
  raw: ResumeCheckAiOutput,
  options: {
    hasJobContext: boolean;
    targetCompany?: string | null;
    targetRole?: string | null;
  },
): ResumeAnalysisResult {
  const byKey = new Map<ResumeCriterionKey, z.infer<typeof criterionScoreAiSchema>>();
  for (const item of raw.criteria) {
    if (!byKey.has(item.key)) {
      byKey.set(item.key, item);
    }
  }

  const orderedCriteria = RESUME_CRITERIA_META.map((meta, index): ResumeDimensionScore => {
    const matched = byKey.get(meta.key) ?? raw.criteria[index]!;
    return {
      key: meta.key,
      label: meta.label,
      score: clampScore(matched.score, 1, 100),
      verdict: matched.verdict.trim(),
      improvementHint: matched.improvementHint.trim(),
    };
  }) as ResumeAnalysisResult["criteria"];

  const topFixes: ResumeAnalysisResult["topFixes"] = [
    raw.topFixes[0]!.trim(),
    raw.topFixes[1]!.trim(),
    raw.topFixes[2]!.trim(),
  ];

  const qstarRewrites = raw.qstarRewrites.slice(0, 4).map((item) => ({
    sectionLabel: item.sectionLabel.trim(),
    whyWeak: item.whyWeak.trim(),
    before: item.before.trim(),
    afterQStar: item.afterQStar.trim(),
  }));

  let jobMatch: ResumeAnalysisResult["jobMatch"] = null;
  if (options.hasJobContext) {
    if (!raw.jobMatch) {
      throw new Error("Incomplete job match analysis returned");
    }
    jobMatch = {
      matchPercent: clampScore(raw.jobMatch.matchPercent, 0, 100),
      targetCompany: options.targetCompany?.trim() || null,
      targetRole: options.targetRole?.trim() || null,
      matchingStrengths: raw.jobMatch.matchingStrengths.map((s) => s.trim()).filter(Boolean),
      missingSkills: raw.jobMatch.missingSkills.map((s) => s.trim()).filter(Boolean),
      honestEdits: raw.jobMatch.honestEdits.map((s) => s.trim()).filter(Boolean),
    };
  }

  return {
    overallScore: clampScore(raw.overallScore, 1, 100),
    summary: raw.summary.trim(),
    criteria: orderedCriteria,
    topFixes,
    qstarRewrites,
    jobMatch,
  };
}

export function buildQuotaBlockedMessage(
  quota: ResumeQuotaStatus,
  reason: "coins_required" | "insufficient_coins",
): string {
  if (reason === "coins_required") {
    return `You have used your ${quota.freeLimit} free daily checks today. Spend ${quota.coinCost} Career Coins to unlock another check now, or wait until 00:00 IST.`;
  }
  return `You have used your ${quota.freeLimit} free daily checks today. Earn ${quota.coinsNeeded} more Career Coin${quota.coinsNeeded === 1 ? "" : "s"} to unlock a check for ${quota.coinCost} Coins, or try again after 00:00 IST.`;
}

export function mapRawQuotaRow(row: RawResumeQuotaRow): ResumeQuotaStatus {
  return buildResumeQuotaStatus(row);
}

export function buildSafeAnalysisError(
  err: unknown,
  input: { resumeText: string; jdText?: string | null },
): Error {
  const safeMessage = sanitizeResumeErrorMessage(err, [input.resumeText, input.jdText ?? ""]);
  return new Error(safeMessage);
}
