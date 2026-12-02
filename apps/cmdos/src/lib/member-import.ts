import { isValidEmail, normalizeEmail } from "@bluechip/shared/membership";

export interface ParsedMemberCandidate {
  email: string;
  displayName?: string;
  note?: string;
}

export interface EmailBatchSummary {
  validEntries: ParsedMemberCandidate[];
  validCount: number;
  duplicateCount: number;
  invalidCount: number;
  existingCount: number;
  newCount: number;
  summaryText: string;
}

const HEADER_IGNORE_TOKENS = new Set([
  "email",
  "e-mail",
  "email address",
  "mail",
  "name",
  "full name",
  "display name",
  "display_name",
  "note",
  "notes",
  "batch",
  "referrer",
  "referred by",
  "status",
  "end date",
  "expires at",
  "expires_at",
]);

function cleanCell(value: unknown): string {
  if (value == null) return "";
  return String(value).trim();
}

/** Parses CSV/TSV text respecting RFC-4180 quoted cells. */
export function parseDelimitedRows(text: string): string[][] {
  const delimiter = detectDelimiter(text);
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(cell.trim());
      cell = "";
    } else if (ch === "\r" && next === "\n") {
      row.push(cell.trim());
      if (row.some((v) => v.length > 0)) rows.push(row);
      row = [];
      cell = "";
      i++;
    } else if (ch === "\n" || ch === "\r") {
      row.push(cell.trim());
      if (row.some((v) => v.length > 0)) rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }

  row.push(cell.trim());
  if (row.some((v) => v.length > 0)) rows.push(row);
  return rows;
}

function detectDelimiter(text: string): string {
  const firstLine = text.split(/\r?\n/, 1)[0] ?? "";
  const counts: Record<string, number> = {
    ",": (firstLine.match(/,/g) ?? []).length,
    "\t": (firstLine.match(/\t/g) ?? []).length,
    ";": (firstLine.match(/;/g) ?? []).length,
  };
  let best = ",";
  let bestCount = 0;
  for (const [sep, count] of Object.entries(counts)) {
    if (count > bestCount) {
      best = sep;
      bestCount = count;
    }
  }
  return best;
}

function findHeaderMapping(headerRow: string[]) {
  const normalized = headerRow.map((cell) => cell.toLowerCase().trim());
  const emailCol = normalized.findIndex((h) =>
    ["email", "e-mail", "email address", "mail"].includes(h),
  );
  if (emailCol < 0) return null;

  const nameCol = normalized.findIndex((h) =>
    ["name", "full name", "display name", "display_name", "member name"].includes(h),
  );
  const noteCol = normalized.findIndex((h) =>
    ["note", "notes", "batch", "batch year", "referrer", "referred by"].includes(h),
  );
  return { emailCol, nameCol, noteCol };
}

function extractAddressToken(raw: string): string {
  const trimmed = raw.trim();
  const angleMatch = /<([^<>]+)>/.exec(trimmed);
  return normalizeEmail(angleMatch ? angleMatch[1] : trimmed);
}

/**
 * Extracts, validates, normalizes, and deduplicates member candidates from 2D spreadsheet rows
 * (either `.xlsx` sheet rows or delimited CSV/TSV rows), returning an import summary.
 */
export function summarizeSpreadsheetRows(
  rawRows: unknown[][],
  existingEmails: Iterable<string> = [],
): EmailBatchSummary {
  const rows = rawRows.map((row) => row.map(cleanCell)).filter((row) => row.some(Boolean));
  if (rows.length === 0) {
    return buildSummary([], 0, 0, existingEmails);
  }

  const headerMap = findHeaderMapping(rows[0]);
  const startIndex = headerMap ? 1 : 0;

  const deduped = new Map<string, ParsedMemberCandidate>();
  let duplicateCount = 0;
  let invalidCount = 0;

  for (let i = startIndex; i < rows.length; i++) {
    const row = rows[i];

    if (headerMap) {
      const rawEmail = row[headerMap.emailCol] ?? "";
      if (!rawEmail) continue;
      const email = extractAddressToken(rawEmail);
      if (!isValidEmail(email)) {
        invalidCount++;
        continue;
      }
      if (deduped.has(email)) {
        duplicateCount++;
        continue;
      }
      const displayName = headerMap.nameCol >= 0 ? row[headerMap.nameCol] || undefined : undefined;
      const note = headerMap.noteCol >= 0 ? row[headerMap.noteCol] || undefined : undefined;
      deduped.set(email, { email, displayName, note });
      continue;
    }

    for (const cell of row) {
      if (!cell) continue;
      const tokens = cell.split(/[\s,;]+/).filter(Boolean);
      for (const token of tokens) {
        const lower = token.toLowerCase().trim();
        if (!lower || HEADER_IGNORE_TOKENS.has(lower)) continue;
        const candidate = extractAddressToken(token);
        if (!isValidEmail(candidate)) {
          invalidCount++;
          continue;
        }
        if (deduped.has(candidate)) {
          duplicateCount++;
          continue;
        }
        deduped.set(candidate, { email: candidate });
      }
    }
  }

  return buildSummary(Array.from(deduped.values()), duplicateCount, invalidCount, existingEmails);
}

/** Parses pasted email text (lists, CSVs, multi-line emails, or `Name <email>`) and summarizes. */
export function summarizePastedEmailText(
  text: string,
  existingEmails: Iterable<string> = [],
): EmailBatchSummary {
  const trimmed = text.trim();
  if (!trimmed) return buildSummary([], 0, 0, existingEmails);

  const delimited = parseDelimitedRows(trimmed);
  if (delimited.length > 0 && findHeaderMapping(delimited[0])) {
    return summarizeSpreadsheetRows(delimited, existingEmails);
  }

  const deduped = new Map<string, ParsedMemberCandidate>();
  let duplicateCount = 0;
  let invalidCount = 0;

  // Support lines like "Alice Smith <alice@company.com>" cleanly before tokenizing loose whitespace.
  const segments = trimmed
    .split(/[\r\n,;]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  for (const seg of segments) {
    const angleMatch = /^(.*?)\s*<([^<>]+)>$/.exec(seg);
    if (angleMatch) {
      const displayName =
        angleMatch[1]
          .trim()
          .replace(/^["']|["']$/g, "")
          .trim() || undefined;
      const email = normalizeEmail(angleMatch[2]);
      if (!isValidEmail(email)) {
        invalidCount++;
      } else if (deduped.has(email)) {
        duplicateCount++;
      } else {
        deduped.set(email, { email, displayName });
      }
      continue;
    }

    const subTokens = seg.split(/\s+/).filter(Boolean);
    for (const token of subTokens) {
      const lower = token.toLowerCase();
      if (HEADER_IGNORE_TOKENS.has(lower)) continue;
      const candidate = normalizeEmail(token);
      if (!isValidEmail(candidate)) {
        invalidCount++;
      } else if (deduped.has(candidate)) {
        duplicateCount++;
      } else {
        deduped.set(candidate, { email: candidate });
      }
    }
  }

  return buildSummary(Array.from(deduped.values()), duplicateCount, invalidCount, existingEmails);
}

function buildSummary(
  validEntries: ParsedMemberCandidate[],
  duplicateCount: number,
  invalidCount: number,
  existingEmails: Iterable<string>,
): EmailBatchSummary {
  const existingSet = new Set(Array.from(existingEmails, (e) => normalizeEmail(e)));
  let existingCount = 0;
  for (const entry of validEntries) {
    if (existingSet.has(entry.email)) existingCount++;
  }
  const validCount = validEntries.length;
  const newCount = validCount - existingCount;

  const parts = [`${validCount} valid ${validCount === 1 ? "email" : "emails"} found`];
  if (duplicateCount > 0) {
    parts.push(`${duplicateCount} ${duplicateCount === 1 ? "repeat" : "repeats"} removed`);
  }
  if (invalidCount > 0) {
    parts.push(`${invalidCount} invalid skipped`);
  }
  let summaryText = parts.join(", ") + ".";
  if (existingCount > 0) {
    summaryText += ` (${newCount} new, ${existingCount} already on list — existing statuses preserved.)`;
  }

  return {
    validEntries,
    validCount,
    duplicateCount,
    invalidCount,
    existingCount,
    newCount,
    summaryText,
  };
}

/** Reads an uploaded `.csv`, `.tsv`, `.txt`, or `.xlsx` file in the browser and returns a batch summary. */
export async function parseUploadedMemberFile(
  file: File,
  existingEmails: Iterable<string> = [],
): Promise<EmailBatchSummary> {
  const lowerName = file.name.toLowerCase();
  if (lowerName.endsWith(".xls")) {
    throw new Error(
      "Legacy binary .xls files are not supported. Please save as .xlsx or .csv and upload again.",
    );
  }

  if (lowerName.endsWith(".xlsx")) {
    const { readSheet } = await import("read-excel-file/browser");
    const rows = await readSheet(file);
    return summarizeSpreadsheetRows(rows, existingEmails);
  }

  const text = await file.text();
  const delimited = parseDelimitedRows(text);
  if (delimited.length > 0 && findHeaderMapping(delimited[0])) {
    return summarizeSpreadsheetRows(delimited, existingEmails);
  }
  return summarizePastedEmailText(text, existingEmails);
}
