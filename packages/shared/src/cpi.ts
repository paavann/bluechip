export const CPI_PILLARS = [
  "clarity",
  "authority",
  "reach",
  "evidence",
  "energy",
  "revenue",
] as const;

export type CpiPillar = (typeof CPI_PILLARS)[number];
export type PillarScores = Record<CpiPillar, number>;

export type ProofQuantifiableFields = {
  metric?: string | null;
  impact?: string | null;
  description?: string | null;
  polished_bullet?: string | null;
};

export type VaultEvidenceInput = ProofQuantifiableFields & {
  category?: string | null;
  proof_type?: string | null;
  quality_score?: number | null;
};

const PLACEHOLDER_NUMBER_RE = /\[ADD\s+NUMBER[^\]]*\]/gi;
const RANGE_LITERAL_RE = /\b[01]\s*(?:-|–|to)\s*100\b/gi;

/** Clamps an integer score into an inclusive range. */
export function clampScore(value: number, min = 0, max = 100): number {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, Math.round(value)));
}

/** Computes the canonical Career Power Index (CPI) as the rounded average of all six 1-100 area scores. */
export function computeCpi(scores: Partial<Record<CpiPillar, number | null | undefined>>): number {
  let total = 0;
  for (const pillar of CPI_PILLARS) {
    total += clampScore(Number(scores[pillar] ?? 0), 0, 100);
  }
  return Math.round(total / CPI_PILLARS.length);
}

/** Returns true when a proof/achievement entry contains real numeric digits outside unreplaced placeholders. */
export function isQuantifiedProof(entry: ProofQuantifiableFields): boolean {
  const fields = [
    entry.metric,
    entry.impact,
    entry.polished_bullet?.replace(PLACEHOLDER_NUMBER_RE, ""),
    entry.description,
  ];
  return fields.some((value) => Boolean(value && /\d/.test(value)));
}

/** Computes the 1-100 Evidence area score from unified Achievement Vault entries (0 when empty). */
export function computeVaultEvidenceScore(entries: readonly VaultEvidenceInput[]): number {
  if (entries.length === 0) return 0;

  let qualitySum = 0;
  const categories = new Set<string>();
  for (const entry of entries) {
    const q =
      typeof entry.quality_score === "number" && Number.isFinite(entry.quality_score)
        ? clampScore(entry.quality_score, 0, 100)
        : isQuantifiedProof(entry)
          ? 80
          : 55;
    qualitySum += q;
    const cat = (entry.category || entry.proof_type || "Achievement").trim().toLowerCase();
    categories.add(cat || "achievement");
  }

  const avgQuality = qualitySum / entries.length;
  const quantity = Math.min(40, entries.length * 5);
  const quality = Math.round(avgQuality * 0.4);
  const diversity = Math.min(20, categories.size * 4);
  return clampScore(quantity + quality + diversity, 1, 100);
}

function validScore(n: number): number | null {
  if (!Number.isInteger(n) || n < 1 || n > 100) return null;
  return n;
}

function sanitizeScoreFragment(raw: string): string {
  return raw
    .replace(RANGE_LITERAL_RE, " ")
    .replace(/\bP(?:25|50|75|90)\b/gi, " ")
    .replace(/[₹$€£]\s*\d+(?:[.,]\d+)?\s*[lLkKmMbB]?\b/g, " ");
}

function hasDisallowedFractionOnly(line: string): boolean {
  const has100 = /\b\d{1,3}\s*(?:\/\s*100|out\s+of\s+100)\b/i.test(line);
  if (has100) return false;
  return /\b\d{1,3}\s*(?:\/\s*(?:5|10|20|25|50)|out\s+of\s+(?:5|10|20|25|50))\b/i.test(line);
}

function extractScoreFromLine(rawLine: string, allowLooseInteger = false): number | null {
  const clean = sanitizeScoreFragment(rawLine);
  if (!clean.trim()) return null;
  if (hasDisallowedFractionOnly(clean)) return null;

  // 1. Explicit X/100 or "X out of 100" -> take numerator X
  const outOf100 = clean.match(/\b(\d{1,3})\s*(?:\/\s*100|out\s+of\s+100)\b/i);
  if (outOf100?.[1]) {
    const score = validScore(parseInt(outOf100[1], 10));
    if (score !== null) return score;
  }

  // 2. Bold number like **78** (avoiding **78%** or currency already stripped)
  const bold = clean.match(/\*\*(\d{1,3})\*\*(?!\s*%)/);
  if (bold?.[1]) {
    const score = validScore(parseInt(bold[1], 10));
    if (score !== null) return score;
  }

  // 3. Standalone integer line (optionally with bullet/dash or "points"/"pts")
  const standalone = clean.match(
    /^\s*(?:[-–—•]\s*)?\*{0,2}(\d{1,3})\*{0,2}(?:\s*(?:pts|points))?\.?\s*$/i,
  );
  if (standalone?.[1]) {
    const score = validScore(parseInt(standalone[1], 10));
    if (score !== null) return score;
  }

  // 4. Labelled separator ("Score: 78", "Clarity Score — 78")
  const afterSep = clean.match(/[:\-–=]\s*\*{0,2}(\d{1,3})\*{0,2}(?!\s*(?:%|\/))/);
  if (afterSep?.[1]) {
    const score = validScore(parseInt(afterSep[1], 10));
    if (score !== null) return score;
  }

  if (allowLooseInteger) {
    const tokens = clean.match(/\b(\d{1,3})\b(?!\s*%)/g);
    if (tokens) {
      for (const token of tokens) {
        const score = validScore(parseInt(token, 10));
        if (score !== null) return score;
      }
    }
  }

  return null;
}

function isHeadingLine(line: string): boolean {
  return /^\s{0,3}#{1,6}\s+\S/.test(line);
}

function isAllCapsScoreHeader(line: string): boolean {
  const trimmed = line
    .replace(/\*\*/g, "")
    .replace(/[:\-–]+$/, "")
    .trim();
  if (trimmed.length < 5) return false;
  if (!/SCORE/i.test(trimmed)) return false;
  return !/[a-z]/.test(trimmed);
}

function classifyHeadingPriority(headingText: string, pillar?: CpiPillar): number {
  const upper = headingText.toUpperCase();
  if (!/(SCORE|RATING|INDEX)/.test(upper)) return 0;
  if (/SUB[-\s]?SCORES?|BREAKDOWN|COMPONENT/i.test(upper)) return 0;

  if (pillar && upper.includes(pillar.toUpperCase())) return 4;
  if (/(?:YOUR|OVERALL|FINAL|COMPOSITE|TOTAL)\s+(?:[A-Z]+\s+)?SCORE/.test(upper)) return 3;
  if (/LEVERAGE\s+SCORE|DISCOVERABILITY\s+SCORE/.test(upper)) return 1;
  return 2;
}

function extractFromHeadingSections(lines: string[], pillar?: CpiPillar): number | null {
  const candidates: Array<{ index: number; priority: number }> = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!;
    if (!isHeadingLine(line) && !isAllCapsScoreHeader(line)) continue;
    const priority = classifyHeadingPriority(line, pillar);
    if (priority > 0) {
      candidates.push({ index: i, priority });
    }
  }

  // Highest priority first; ties prefer the later (closing) heading
  candidates.sort((a, b) =>
    b.priority !== a.priority ? b.priority - a.priority : b.index - a.index,
  );

  for (const { index } of candidates) {
    const headingLine = lines[index]!;
    const inlineScore = extractScoreFromLine(headingLine.replace(/^\s*#{1,6}\s+/, ""), false);
    if (inlineScore !== null) return inlineScore;

    let inspected = 0;
    for (let j = index + 1; j < lines.length && inspected < 4; j++) {
      const bodyLine = lines[j]!;
      if (isHeadingLine(bodyLine) || isAllCapsScoreHeader(bodyLine)) break;
      if (!bodyLine.trim()) continue;
      inspected++;

      const score = extractScoreFromLine(bodyLine, inspected === 1);
      if (score !== null) return score;
    }
  }

  return null;
}

const SUBSCORE_LINE_RE =
  /^\s*[-–—*•]?\s*(?:thought\s+leadership|content\s+consistency|industry\s+recognition|signature\s+framework|profile\s+strength|network\s+building|engaging\s+insights|building\s+relationships|gravitas|communication\s+clarity|composure|decisiveness|room[-\s]reading|leverage|recruiter\s+discoverability|market\s+alignment|negotiation\s+readiness)\b/i;

function extractFromLabelledFields(lines: string[], pillar?: CpiPillar): number | null {
  const pillarPattern = pillar ? `${pillar}` : "clarity|authority|reach|evidence|energy|revenue";
  const labelRe = new RegExp(
    `(?:(?:your|overall|final|composite|total)\\s+(?:(?:${pillarPattern})\\s+)?score|(?:${pillarPattern})\\s+score|^\\s*(?:\\*\\*)?score(?:\\*\\*)?|overall\\s+(?:rating|index))\\s*(?:is|[:\\-–=])\\s*(.+)$`,
    "i",
  );

  for (let i = lines.length - 1; i >= 0; i--) {
    const line = lines[i]!;
    if (SUBSCORE_LINE_RE.test(line)) continue;
    const match = line.match(labelRe);
    if (!match?.[1]) continue;

    const score = extractScoreFromLine(match[1], true);
    if (score !== null) return score;
  }

  return null;
}

function extractFromBoldNumbers(lines: string[]): number | null {
  const startIdx = Math.floor(lines.length / 2);

  // First pass: standalone bold score lines anywhere from bottom up
  for (let i = lines.length - 1; i >= 0; i--) {
    const line = lines[i]!;
    if (SUBSCORE_LINE_RE.test(line) || /^\s*\d+[.)]\s/.test(line)) continue;
    if (hasDisallowedFractionOnly(line)) continue;

    const standaloneBold = line.match(
      /^\s*(?:[-–—•]\s*)?\*\*(\d{1,3})(?:\s*(?:\/\s*100|out\s+of\s+100))?\*\*(?:\s*(?:pts|points))?\.?\s*$/i,
    );
    if (standaloneBold?.[1]) {
      const score = validScore(parseInt(standaloneBold[1], 10));
      if (score !== null) return score;
    }
  }

  // Second pass: bold X/100 or bold number in a score/summary sentence in closing half
  for (let i = lines.length - 1; i >= startIdx; i--) {
    const line = lines[i]!;
    if (SUBSCORE_LINE_RE.test(line) || /^\s*\d+[.)]\s/.test(line)) continue;
    if (hasDisallowedFractionOnly(line)) continue;

    const clean = sanitizeScoreFragment(line);
    const boldOutOf100 = clean.match(/\*\*(\d{1,3})\s*(?:\/\s*100|out\s+of\s+100)\*\*/i);
    if (boldOutOf100?.[1]) {
      const score = validScore(parseInt(boldOutOf100[1], 10));
      if (score !== null) return score;
    }

    if (/(score|overall|rating|index|summary|cpi)/i.test(clean)) {
      const boldNum = clean.match(/\*\*(\d{1,3})\*\*(?!\s*%)/);
      if (boldNum?.[1]) {
        const score = validScore(parseInt(boldNum[1], 10));
        if (score !== null) return score;
      }
    }
  }

  return null;
}

function extractFromClosingSummary(lines: string[]): number | null {
  const nonEmpty = lines.filter((line) => line.trim().length > 0);
  const tail = nonEmpty.slice(-6);

  // Prefer explicit X/100 or "X out of 100" in closing summary
  for (let i = tail.length - 1; i >= 0; i--) {
    const clean = sanitizeScoreFragment(tail[i]!);
    if (hasDisallowedFractionOnly(clean) || SUBSCORE_LINE_RE.test(clean)) continue;
    const m = clean.match(/\b(\d{1,3})\s*(?:\/\s*100|out\s+of\s+100)\b/i);
    if (m?.[1]) {
      const score = validScore(parseInt(m[1], 10));
      if (score !== null) return score;
    }
  }

  // Then check standalone 1-100 integer lines in closing summary
  for (let i = tail.length - 1; i >= 0; i--) {
    const clean = sanitizeScoreFragment(tail[i]!);
    const m = clean.match(/^\s*\*{0,2}(\d{1,3})\*{0,2}\s*$/);
    if (m?.[1]) {
      const score = validScore(parseInt(m[1], 10));
      if (score !== null) return score;
    }
  }

  // Finally check prose sentences in closing summary that explicitly name score/rating/index
  for (let i = tail.length - 1; i >= 0; i--) {
    const clean = sanitizeScoreFragment(tail[i]!);
    if (hasDisallowedFractionOnly(clean) || SUBSCORE_LINE_RE.test(clean)) continue;
    if (!/(score|rating|index|stands\s+at)/i.test(clean)) continue;
    const m = clean.match(
      /(?:score|rating|index|stands\s+at|is)\s*(?:of|at|is|:|=|-)?\s*\*{0,2}(\d{1,3})\*{0,2}\b(?!\s*%)/i,
    );
    if (m?.[1]) {
      const score = validScore(parseInt(m[1], 10));
      if (score !== null) return score;
    }
  }

  return null;
}

/**
 * Extracts a 1-100 area score from an AI engine reply by checking:
 * 1. Title / heading lines
 * 2. Labelled score fields
 * 3. Bold score values
 * 4. Closing summary lines
 */
export function extractEngineScore(text: string, pillar?: CpiPillar): number | null {
  if (!text || !text.trim()) return null;
  const lines = text.replace(/\r\n/g, "\n").split("\n");

  return (
    extractFromHeadingSections(lines, pillar) ??
    extractFromLabelledFields(lines, pillar) ??
    extractFromBoldNumbers(lines) ??
    extractFromClosingSummary(lines)
  );
}
