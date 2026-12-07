import { z } from "zod";
import {
  buildFallbackProfileResumeSummary,
  MAX_PROFILE_RESUME_BYTES,
  MAX_STORED_RESUME_TEXT_CHARS,
  redactResumeContactPii,
  sanitizeResumeFileName,
  type ProfileResumeMeta,
  type ProfileResumeSummary,
  type ProfileResumeSummaryStatus,
} from "@bluechip/shared/profile-resume";
import {
  MIN_RESUME_TEXT_CHARS,
  normalizeResumeText,
  type ResumeLayoutMeta,
} from "@bluechip/shared/resume-studio";

export const profileLayoutMetaSchema = z.object({
  pageCount: z.number().int().min(1).max(30),
  wordCount: z.number().int().min(1).max(25_000),
  lineCount: z.number().int().min(1).max(5_000),
  bulletLineCount: z.number().int().min(0).max(5_000),
  detectedHeadings: z.array(z.string().max(80)).max(25),
  avgWordsPerLine: z.number().min(0).max(500),
  hasVeryLongParagraphs: z.boolean(),
});

export const saveProfileResumeInputSchema = z.object({
  storagePath: z.string().trim().min(5).max(300),
  fileName: z
    .string()
    .trim()
    .min(1)
    .max(200)
    .transform((name) => sanitizeResumeFileName(name)),
  fileSizeBytes: z.number().int().min(1).max(MAX_PROFILE_RESUME_BYTES),
  extractedText: z
    .string()
    .transform((text) => normalizeResumeText(text).slice(0, MAX_STORED_RESUME_TEXT_CHARS))
    .refine((text) => text.length >= MIN_RESUME_TEXT_CHARS, {
      message: "Resume text is too short. Please upload a text-selectable PDF resume.",
    }),
  layoutMeta: profileLayoutMetaSchema,
});

export type SaveProfileResumeInput = z.infer<typeof saveProfileResumeInputSchema>;

export const profileResumeRoleSchema = z.object({
  title: z.string().trim().min(1).max(120),
  company: z.string().trim().max(120).nullable(),
  duration: z.string().trim().max(80).nullable(),
  focus: z.string().trim().max(220).nullable(),
});

export const profileResumeSummaryAiSchema = z.object({
  headline: z.string().trim().min(1).max(180),
  currentRole: z.string().trim().max(120).nullable(),
  yearsExperience: z.number().min(0).max(60).nullable(),
  domains: z.array(z.string().trim().min(1).max(60)).max(8),
  skills: z.array(z.string().trim().min(1).max(60)).max(18),
  tools: z.array(z.string().trim().min(1).max(60)).max(15),
  roles: z.array(profileResumeRoleSchema).max(6),
  quantifiedHighlights: z.array(z.string().trim().min(1).max(260)).max(6),
  educationAndCerts: z.array(z.string().trim().min(1).max(140)).max(6),
});

export type ProfileResumeSummaryAiOutput = z.infer<typeof profileResumeSummaryAiSchema>;

function dedupeStrings(items: readonly string[], limit: number): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of items) {
    const clean = item.trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(clean);
    if (out.length >= limit) break;
  }
  return out;
}

export function normalizeProfileResumeSummary(
  raw: ProfileResumeSummaryAiOutput,
): ProfileResumeSummary {
  return {
    headline: raw.headline.trim(),
    currentRole: raw.currentRole?.trim() || null,
    yearsExperience:
      raw.yearsExperience != null && Number.isFinite(raw.yearsExperience)
        ? Math.max(0, Math.min(60, Math.round(raw.yearsExperience)))
        : null,
    domains: dedupeStrings(raw.domains, 8),
    skills: dedupeStrings(raw.skills, 18),
    tools: dedupeStrings(raw.tools, 15),
    roles: raw.roles.slice(0, 6).map((role) => ({
      title: role.title.trim(),
      company: role.company?.trim() || null,
      duration: role.duration?.trim() || null,
      focus: role.focus?.trim() || null,
    })),
    quantifiedHighlights: dedupeStrings(raw.quantifiedHighlights, 6),
    educationAndCerts: dedupeStrings(raw.educationAndCerts, 6),
  };
}

export function buildProfileResumeSummaryPrompts(params: {
  extractedText: string;
  layoutMeta: ResumeLayoutMeta;
  profileHints?: {
    jobTitle?: string | null;
    industry?: string | null;
    yearsExperience?: number | null;
  } | null;
}): { system: string; prompt: string } {
  const redactedText = redactResumeContactPii(params.extractedText).slice(0, 14_000);
  const system = [
    "You are a precise resume parser for Bluechip CareerOS.",
    "Extract a structured, non-PII career summary from the supplied resume text.",
    "STRICT ANTI-FABRICATION RULES:",
    "- Only extract roles, companies, domains, skills, tools, metrics, and credentials explicitly grounded in the resume text.",
    "- Do NOT invent employers, numbers, certifications, or seniority levels.",
    "- Omit personal phone numbers, email addresses, street addresses, or date of birth.",
    "- Keep quantifiedHighlights crisp (1 sentence each, <= 240 chars) preserving exact numbers from the resume.",
  ].join("\n");

  const hintLine = params.profileHints
    ? `Profile hints (optional fallback context): title=${params.profileHints.jobTitle ?? "unset"}, industry=${params.profileHints.industry ?? "unset"}, yoe=${params.profileHints.yearsExperience ?? "unset"}`
    : "Profile hints: none";

  const prompt = [
    hintLine,
    `Document metrics: ${params.layoutMeta.pageCount} pages, ${params.layoutMeta.wordCount} words.`,
    "",
    "Resume text (contact PII redacted):",
    redactedText,
  ].join("\n");

  return { system, prompt };
}

export type RawMemberResumeRow = {
  file_name: string;
  file_size_bytes: number;
  page_count: number;
  word_count: number;
  extracted_text?: string;
  structured_summary: unknown;
  summary_status: string;
  updated_at: string;
};

/** Parses a stored member_resumes row safely, falling back cleanly if summary JSON is incomplete. */
export function parseStoredProfileResumeMeta(
  row: RawMemberResumeRow,
  profileHints?: {
    jobTitle?: string | null;
    industry?: string | null;
    yearsExperience?: number | null;
  },
): ProfileResumeMeta {
  const parsed = profileResumeSummaryAiSchema.safeParse(row.structured_summary);
  const summary: ProfileResumeSummary = parsed.success
    ? normalizeProfileResumeSummary(parsed.data)
    : buildFallbackProfileResumeSummary(row.extracted_text ?? "", profileHints);

  const summaryStatus: ProfileResumeSummaryStatus =
    parsed.success && row.summary_status === "ready" ? "ready" : "fallback";

  return {
    fileName: row.file_name,
    fileSizeBytes: row.file_size_bytes,
    pageCount: row.page_count,
    wordCount: row.word_count,
    summaryStatus,
    structuredSummary: summary,
    updatedAt: row.updated_at,
  };
}
