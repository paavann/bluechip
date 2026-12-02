import { isKnownWalledJobPortal } from "@bluechip/shared/jobs";

export type UrlExtractionResult = {
  ok: boolean;
  company?: string;
  role?: string;
  jd_text?: string;
  reason?: "invalid_url" | "unsafe_url" | "walled_portal" | "blocked_or_empty" | "network_error";
  message?: string;
};

const MAX_HTML_BYTES = 512 * 1024;
const MAX_JD_CHARS = 20000;
const FETCH_TIMEOUT_MS = 4500;
const MAX_REDIRECTS = 2;

const BLOCKED_HOSTNAMES = new Set([
  "localhost",
  "localhost.localdomain",
  "ip6-localhost",
  "ip6-loopback",
  "metadata.google.internal",
  "metadata",
]);

function isIpLiteralOrNumericHost(host: string): boolean {
  const clean = host.toLowerCase().replace(/^\[|\]$/g, "");
  if (clean.includes(":")) return true; // IPv6 literal
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(clean)) return true; // IPv4 dotted quad
  if (/^(0x[0-9a-f]+|0[0-7]+|\d+)$/i.test(clean)) return true; // Integer / hex / octal IP
  return false;
}

/** Validates that a URL targets a public HTTP(S) hostname without SSRF risk vectors. */
export function validateSafeExternalUrl(
  rawUrl: string,
): { ok: true; url: URL } | { ok: false; reason: "invalid_url" | "unsafe_url"; message: string } {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { ok: false, reason: "invalid_url", message: "Enter a job URL first." };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      ok: false,
      reason: "invalid_url",
      message: "Enter a full URL starting with https:// or http://.",
    };
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return {
      ok: false,
      reason: "unsafe_url",
      message: "Only public http:// and https:// URLs are supported.",
    };
  }

  if (parsed.username || parsed.password) {
    return {
      ok: false,
      reason: "unsafe_url",
      message: "URLs with embedded credentials cannot be fetched.",
    };
  }

  if (parsed.port && parsed.port !== "80" && parsed.port !== "443") {
    return {
      ok: false,
      reason: "unsafe_url",
      message: "Non-standard ports cannot be fetched automatically.",
    };
  }

  const host = parsed.hostname.toLowerCase().replace(/\.+$/, "");
  if (
    !host ||
    !host.includes(".") ||
    BLOCKED_HOSTNAMES.has(host) ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".localdomain") ||
    host.endsWith(".internal") ||
    host.endsWith(".arpa") ||
    isIpLiteralOrNumericHost(host)
  ) {
    return {
      ok: false,
      reason: "unsafe_url",
      message: "Private, local, or IP-address URLs cannot be fetched automatically.",
    };
  }

  return { ok: true, url: parsed };
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (_, num: string) => {
      const code = Number(num);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff
        ? String.fromCodePoint(code)
        : "";
    })
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff
        ? String.fromCodePoint(code)
        : "";
    });
}

/** Converts HTML or HTML-escaped fragments into clean plain text capped at 20,000 characters. */
export function htmlToPlainText(raw: string): string {
  const decodedFirstPass = decodeHtmlEntities(raw);
  const formatted = decodedFirstPass
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<li[^>]*>/gi, "\n- ")
    .replace(/<\/(p|div|li|h[1-6]|section|article|tr)>/gi, "\n")
    .replace(/<[^>]+>/g, " ");

  return decodeHtmlEntities(formatted)
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n[ \t]+/g, "\n")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, MAX_JD_CHARS);
}

type JsonRecord = Record<string, unknown>;

function collectJobPostings(node: unknown, out: JsonRecord[]): void {
  if (!node) return;
  if (Array.isArray(node)) {
    for (const item of node) collectJobPostings(item, out);
    return;
  }
  if (typeof node !== "object") return;
  const obj = node as JsonRecord;
  const rawType = obj["@type"];
  const types = Array.isArray(rawType) ? rawType : rawType ? [rawType] : [];
  if (types.some((t) => typeof t === "string" && t.toLowerCase() === "jobposting")) {
    out.push(obj);
  }
  if (Array.isArray(obj["@graph"])) {
    collectJobPostings(obj["@graph"], out);
  }
}

function readAttr(tag: string, attrName: string): string | null {
  const re = new RegExp(`${attrName}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i");
  const match = re.exec(tag);
  return match ? (match[1] ?? match[2] ?? match[3] ?? "") : null;
}

function extractMetaMap(html: string): Map<string, string> {
  const map = new Map<string, string>();
  const metaTags = html.match(/<meta\b[^>]*>/gi) ?? [];
  for (const tag of metaTags) {
    const key = (readAttr(tag, "property") ?? readAttr(tag, "name") ?? "").trim().toLowerCase();
    const content = (readAttr(tag, "content") ?? "").trim();
    if (key && content && !map.has(key)) {
      map.set(key, decodeHtmlEntities(content));
    }
  }
  return map;
}

const GENERIC_ATS_NAMES = new Set([
  "greenhouse",
  "greenhouse job board",
  "lever",
  "ashby",
  "workday",
  "smartrecruiters",
  "jobs",
  "careers",
]);

/** Extracts role, company, and job description text from JobPosting JSON-LD and HTML metadata. */
export function extractJobMetadataFromHtml(html: string): {
  company?: string;
  role?: string;
  jd_text?: string;
} {
  let company: string | undefined;
  let role: string | undefined;
  let jdText: string | undefined;

  const jsonLdPattern =
    /<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let scriptMatch: RegExpExecArray | null;
  while ((scriptMatch = jsonLdPattern.exec(html)) !== null) {
    const body = scriptMatch[1]?.trim();
    if (!body) continue;
    try {
      const parsed = JSON.parse(body) as unknown;
      const postings: JsonRecord[] = [];
      collectJobPostings(parsed, postings);
      for (const posting of postings) {
        if (!role && typeof posting.title === "string" && posting.title.trim()) {
          role = decodeHtmlEntities(posting.title).replace(/\s+/g, " ").trim().slice(0, 160);
        }
        if (!company) {
          const org = posting.hiringOrganization;
          if (typeof org === "string" && org.trim()) {
            company = decodeHtmlEntities(org).replace(/\s+/g, " ").trim().slice(0, 120);
          } else if (
            org &&
            typeof org === "object" &&
            typeof (org as JsonRecord).name === "string" &&
            ((org as JsonRecord).name as string).trim()
          ) {
            company = decodeHtmlEntities((org as JsonRecord).name as string)
              .replace(/\s+/g, " ")
              .trim()
              .slice(0, 120);
          }
        }
        if (!jdText && typeof posting.description === "string" && posting.description.trim()) {
          const cleaned = htmlToPlainText(posting.description);
          if (cleaned) jdText = cleaned;
        }
      }
    } catch {
      // Ignore malformed JSON-LD blocks and continue checking fallbacks.
    }
  }

  const meta = extractMetaMap(html);
  const titleMatch = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html);
  const rawTitle =
    meta.get("og:title") ??
    meta.get("twitter:title") ??
    (titleMatch ? decodeHtmlEntities(titleMatch[1] ?? "").trim() : "");

  if (!company) {
    const siteName = meta.get("og:site_name")?.trim();
    if (siteName && !GENERIC_ATS_NAMES.has(siteName.toLowerCase())) {
      company = siteName.slice(0, 120);
    }
  }

  if (!role && rawTitle) {
    let cleanedTitle = rawTitle.replace(/\s+/g, " ").trim();
    if (company) {
      const escapedCompany = company.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      cleanedTitle = cleanedTitle
        .replace(new RegExp(`\\s*(?:\\||-|–|—|at|@)\\s*${escapedCompany}$`, "i"), "")
        .trim();
    }
    if (cleanedTitle) role = cleanedTitle.slice(0, 160);
  }

  if (!jdText) {
    const desc = (meta.get("og:description") ?? meta.get("description") ?? "").trim();
    if (desc.length >= 40) {
      jdText = htmlToPlainText(desc);
    }
  }

  return {
    ...(company ? { company } : {}),
    ...(role ? { role } : {}),
    ...(jdText ? { jd_text: jdText } : {}),
  };
}

async function readBodyCapped(res: Response, maxBytes: number): Promise<string> {
  if (!res.body) {
    const text = await res.text();
    return text.slice(0, maxBytes);
  }
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;
      if (total + value.byteLength > maxBytes) {
        const sliced = value.subarray(0, maxBytes - total);
        chunks.push(sliced);
        total += sliced.byteLength;
        await reader.cancel().catch(() => {});
        break;
      }
      chunks.push(value);
      total += value.byteLength;
    }
  } finally {
    reader.releaseLock();
  }

  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder("utf-8", { fatal: false }).decode(merged);
}

/** Fetches a public career URL with strict SSRF, redirect, timeout, and size guards and extracts job fields without throwing. */
export async function extractJobFromUrlSafe(
  rawUrl: string,
  fetchImpl: typeof fetch = fetch,
): Promise<UrlExtractionResult> {
  const validated = validateSafeExternalUrl(rawUrl);
  if (!validated.ok) {
    return validated;
  }

  let currentUrl = validated.url.toString();
  if (isKnownWalledJobPortal(currentUrl)) {
    return {
      ok: false,
      reason: "walled_portal",
      message:
        "This job board blocks automated reading. Enter the company, role, and paste the JD manually below.",
    };
  }

  try {
    let response: Response | null = null;
    for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
      const res = await fetchImpl(currentUrl, {
        method: "GET",
        redirect: "manual",
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; BluechipCareerOS/1.0)",
          Accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.8",
        },
      });

      if (res.status >= 300 && res.status < 400) {
        const location = res.headers.get("location");
        if (!location || hop === MAX_REDIRECTS) {
          return {
            ok: false,
            reason: "blocked_or_empty",
            message:
              "Couldn't pull details automatically from this link. Please enter the details manually.",
          };
        }
        const resolved = new URL(location, currentUrl).toString();
        const nextValidation = validateSafeExternalUrl(resolved);
        if (!nextValidation.ok) {
          return nextValidation;
        }
        if (isKnownWalledJobPortal(nextValidation.url.toString())) {
          return {
            ok: false,
            reason: "walled_portal",
            message:
              "This link redirects to a portal that blocks automated reading. Enter the details manually below.",
          };
        }
        currentUrl = nextValidation.url.toString();
        continue;
      }

      response = res;
      break;
    }

    if (!response || !response.ok) {
      return {
        ok: false,
        reason: "blocked_or_empty",
        message:
          "Couldn't pull details automatically from this site. Please enter the details manually.",
      };
    }

    const contentType = (response.headers.get("content-type") ?? "").toLowerCase();
    if (
      contentType &&
      !contentType.includes("text/html") &&
      !contentType.includes("application/xhtml+xml")
    ) {
      return {
        ok: false,
        reason: "blocked_or_empty",
        message: "This link did not return a readable job page. Enter the details manually.",
      };
    }

    const html = await readBodyCapped(response, MAX_HTML_BYTES);
    const extracted = extractJobMetadataFromHtml(html);
    if (!extracted.company && !extracted.role && !extracted.jd_text) {
      return {
        ok: false,
        reason: "blocked_or_empty",
        message:
          "No structured job details were found on this page. Please fill in the fields manually.",
      };
    }

    return {
      ok: true,
      ...extracted,
    };
  } catch {
    return {
      ok: false,
      reason: "network_error",
      message:
        "Timed out or blocked while reading the page. You can enter the details manually below.",
    };
  }
}
