export const PROFILE_RESUME_BUCKET = "resumes";
export const MAX_PROFILE_RESUME_BYTES = 10 * 1024 * 1024;
export const MAX_STORED_RESUME_TEXT_CHARS = 40_000;

export type ProfileResumeSummaryStatus = "ready" | "fallback";

export type ProfileResumeRole = {
  title: string;
  company: string | null;
  duration: string | null;
  focus: string | null;
};

export type ProfileResumeSummary = {
  headline: string;
  currentRole: string | null;
  yearsExperience: number | null;
  domains: string[];
  skills: string[];
  tools: string[];
  roles: ProfileResumeRole[];
  quantifiedHighlights: string[];
  educationAndCerts: string[];
};

export type ProfileResumeMeta = {
  fileName: string;
  fileSizeBytes: number;
  pageCount: number;
  wordCount: number;
  summaryStatus: ProfileResumeSummaryStatus;
  structuredSummary: ProfileResumeSummary;
  updatedAt: string;
};

export type ProfileResumeRecord = ProfileResumeMeta & {
  userId: string;
  storagePath: string;
  extractedText: string;
  createdAt: string;
};

const KNOWN_SKILL_TERMS = [
  "Product Management",
  "Product Strategy",
  "Go-to-Market",
  "Growth",
  "Program Management",
  "Project Management",
  "System Design",
  "Data Analytics",
  "Financial Modeling",
  "FP&A",
  "SQL",
  "Python",
  "TypeScript",
  "React",
  "Node.js",
  "AWS",
  "Kubernetes",
  "Cloud Architecture",
  "Machine Learning",
  "AI",
  "Talent Acquisition",
  "HRBP",
  "Org Design",
  "Supply Chain",
  "Operations",
  "B2B Sales",
  "Enterprise Sales",
  "Marketing",
  "SEO",
  "Content Strategy",
  "UX Design",
  "Figma",
  "Excel",
  "Tableau",
  "Power BI",
  "Salesforce",
  "HubSpot",
  "Jira",
];

/** Builds the user-scoped private Storage object path for a member's resume PDF. */
export function buildProfileResumeStoragePath(
  userId: string,
  timestampMs: number = Date.now(),
): string {
  const safeUser = userId.trim();
  const ts = Math.max(0, Math.trunc(timestampMs));
  return `${safeUser}/resume-${ts}.pdf`;
}

/** Verifies a Storage path belongs strictly to the owning user and points to a PDF inside their folder. */
export function isOwnedResumeStoragePath(storagePath: string, userId: string): boolean {
  const path = storagePath.trim();
  const owner = userId.trim();
  if (!path || !owner || owner.includes("/") || owner.includes("..")) {
    return false;
  }
  if (!path.startsWith(`${owner}/`) || path.includes("..") || path.includes("?")) {
    return false;
  }
  const rest = path.slice(owner.length + 1);
  return rest.length > 4 && !rest.includes("/") && /^[a-z0-9._-]+\.pdf$/i.test(rest);
}

/** Normalizes an uploaded resume filename for safe storage and display. */
export function sanitizeResumeFileName(rawName: string): string {
  const segment = rawName.split(/[\\/]/).pop() ?? "resume.pdf";
  const withoutControls = Array.from(segment)
    .filter((ch) => {
      const code = ch.charCodeAt(0);
      return code >= 32 && code !== 127;
    })
    .join("")
    .trim();
  const cleaned = withoutControls.replace(/\s+/g, " ").trim() || "resume.pdf";
  const withPdf = cleaned.toLowerCase().endsWith(".pdf") ? cleaned : `${cleaned}.pdf`;
  if (withPdf.length <= 120) {
    return withPdf;
  }
  const stem = withPdf.slice(0, -4).slice(0, 116).trimEnd();
  return `${stem || "resume"}.pdf`;
}

const EMAIL_RE = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi;
const INTL_PHONE_RE =
  /(?:(?:\+|00)\d{1,3}[\s.-]?)?(?:\(\d{2,5}\)[\s.-]?|\b\d{3,5}[\s.-])\d{3,5}(?:[\s.-]?\d{3,5})?\b|\b(?:\+91[\s-]?)?[6-9]\d{9}\b/g;

/**
 * Redacts personal email addresses and phone numbers from extracted resume text
 * before sending it into downstream AI prompts, while preserving career metrics and year ranges.
 */
export function redactResumeContactPii(text: string): string {
  const withoutEmails = text.replace(EMAIL_RE, "[email redacted]");
  return withoutEmails.replace(INTL_PHONE_RE, (match) => {
    const digitsOnly = match.replace(/\D/g, "");
    // Avoid masking 4-digit year spans like 2019-2024 or numeric counts.
    if (digitsOnly.length < 10 || digitsOnly.length > 15) {
      return match;
    }
    if (/^(19|20)\d{2}[-–—](19|20)\d{2}$/.test(match.trim())) {
      return match;
    }
    return "[phone redacted]";
  });
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Deterministic fallback extractor used when AI structured extraction fails or times out. */
export function buildFallbackProfileResumeSummary(
  extractedText: string,
  hints?: {
    jobTitle?: string | null;
    industry?: string | null;
    yearsExperience?: number | null;
  },
): ProfileResumeSummary {
  const lines = extractedText
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const lowerText = extractedText.toLowerCase();
  const matchedSkills = KNOWN_SKILL_TERMS.filter((term) => {
    const re = new RegExp(`(^|[^a-z0-9])${escapeRegExp(term.toLowerCase())}([^a-z0-9]|$)`, "i");
    return re.test(lowerText);
  });

  const metricLineRe =
    /(\d+%|\b\d+x\b|₹\s?\d+|\$\s?\d+|\b\d+\s?(?:crore|lakh|cr|k|m|million|engineers|clients|users|teams)\b)/i;
  const quantifiedHighlights = lines
    .filter((line) => line.length >= 24 && line.length <= 240 && metricLineRe.test(line))
    .slice(0, 5)
    .map((line) => line.replace(/^[•●◦▪▫■□–—*-]\s*/, "").trim());

  const currentRole = hints?.jobTitle?.trim() || null;
  const domains = hints?.industry?.trim() ? [hints.industry.trim()] : [];
  const headline =
    currentRole && domains[0]
      ? `${currentRole} · ${domains[0]}`
      : currentRole ||
        (matchedSkills.length
          ? `${matchedSkills.slice(0, 3).join(" · ")} Specialist`
          : "Saved Career Resume");

  return {
    headline,
    currentRole,
    yearsExperience: hints?.yearsExperience ?? null,
    domains,
    skills: matchedSkills.slice(0, 10),
    tools: [],
    roles: currentRole ? [{ title: currentRole, company: null, duration: null, focus: null }] : [],
    quantifiedHighlights,
    educationAndCerts: [],
  };
}

/** Formats a ProfileResumeSummary (and optional redacted excerpt) for AI prompt grounding. */
export function formatProfileResumePromptContext(
  summary: ProfileResumeSummary,
  options?: { redactedText?: string; maxTextChars?: number },
): string {
  const parts: string[] = [];
  if (summary.headline) parts.push(`Headline: ${summary.headline}`);
  if (summary.currentRole) parts.push(`Current role: ${summary.currentRole}`);
  if (summary.yearsExperience != null) parts.push(`Experience: ${summary.yearsExperience} years`);
  if (summary.domains.length) parts.push(`Domains: ${summary.domains.join(", ")}`);
  if (summary.skills.length) parts.push(`Skills: ${summary.skills.join(", ")}`);
  if (summary.tools.length) parts.push(`Tools: ${summary.tools.join(", ")}`);
  if (summary.roles.length) {
    parts.push(
      `Recent roles: ${summary.roles
        .slice(0, 4)
        .map((r) => [r.title, r.company, r.duration].filter(Boolean).join(" @ "))
        .join(" | ")}`,
    );
  }
  if (summary.quantifiedHighlights.length) {
    parts.push(
      `Key resume highlights:\n${summary.quantifiedHighlights
        .slice(0, 5)
        .map((h) => `- ${h}`)
        .join("\n")}`,
    );
  }
  if (summary.educationAndCerts.length) {
    parts.push(`Education/Certs: ${summary.educationAndCerts.slice(0, 4).join(", ")}`);
  }
  if (options?.redactedText?.trim()) {
    const cap = Math.max(500, options.maxTextChars ?? 8000);
    parts.push(`Resume excerpt:\n${options.redactedText.trim().slice(0, cap)}`);
  }
  return parts.join("\n");
}
