import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildProfileResumeSummaryPrompts,
  normalizeProfileResumeSummary,
  parseStoredProfileResumeMeta,
  profileResumeSummaryAiSchema,
  saveProfileResumeInputSchema,
} from "../src/lib/profile-resume-helpers.ts";

describe("profile-resume server helpers", () => {
  it("validates saveProfileResume input bounds and sanitizes filenames", () => {
    const parsed = saveProfileResumeInputSchema.parse({
      storagePath: "user-123/resume-1733570000000.pdf",
      fileName: "C:\\fakepath\\My Resume Final",
      fileSizeBytes: 245_000,
      extractedText:
        "Senior Product Manager with 8 years in B2B SaaS.\n• Led enterprise onboarding overhaul improving activation by 32% across 500+ accounts.",
      layoutMeta: {
        pageCount: 2,
        wordCount: 380,
        lineCount: 24,
        bulletLineCount: 14,
        detectedHeadings: ["Experience", "Skills", "Education"],
        avgWordsPerLine: 15.8,
        hasVeryLongParagraphs: false,
      },
    });

    assert.equal(parsed.fileName, "My Resume Final.pdf");
    assert.equal(parsed.layoutMeta.pageCount, 2);

    assert.throws(() =>
      saveProfileResumeInputSchema.parse({
        storagePath: "user-123/resume.pdf",
        fileName: "tiny.pdf",
        fileSizeBytes: 500,
        extractedText: "Too short",
        layoutMeta: {
          pageCount: 1,
          wordCount: 2,
          lineCount: 1,
          bulletLineCount: 0,
          detectedHeadings: [],
          avgWordsPerLine: 2,
          hasVeryLongParagraphs: false,
        },
      }),
    );
  });

  it("redacts contact PII and enforces anti-fabrication in summary prompts", () => {
    const { system, prompt } = buildProfileResumeSummaryPrompts({
      extractedText:
        "Priya Sharma | priya@acme.io | +91 98765 43210\nStaff Product Manager leading platform billing (2020-2025) saving ₹40L/yr.",
      layoutMeta: {
        pageCount: 1,
        wordCount: 24,
        lineCount: 2,
        bulletLineCount: 0,
        detectedHeadings: ["Experience"],
        avgWordsPerLine: 12,
        hasVeryLongParagraphs: false,
      },
      profileHints: {
        jobTitle: "Staff Product Manager",
        industry: "Tech",
        yearsExperience: 9,
      },
    });

    assert.match(system, /STRICT ANTI-FABRICATION/i);
    assert.ok(!prompt.includes("priya@acme.io"));
    assert.ok(!prompt.includes("98765"));
    assert.match(prompt, /₹40L\/yr/);
    assert.match(prompt, /2020-2025/);
  });

  it("normalizes AI summary output and falls back cleanly on stored metadata parsing", () => {
    const aiOut = profileResumeSummaryAiSchema.parse({
      headline: "Staff PM · Fintech & Payments",
      currentRole: "Staff Product Manager",
      yearsExperience: 8.6,
      domains: ["Fintech", "fintech", "B2B SaaS"],
      skills: ["Product Strategy", "SQL", "sql"],
      tools: ["Figma", "Mixpanel"],
      roles: [
        {
          title: "Staff Product Manager",
          company: "Razorpay",
          duration: "2022–Present",
          focus: "Checkout reliability",
        },
      ],
      quantifiedHighlights: ["Improved checkout conversion by 11% across ₹2,000Cr GMV."],
      educationAndCerts: ["IIT Madras"],
    });

    const normalized = normalizeProfileResumeSummary(aiOut);
    assert.equal(normalized.yearsExperience, 9);
    assert.deepEqual(normalized.domains, ["Fintech", "B2B SaaS"]);
    assert.deepEqual(normalized.skills, ["Product Strategy", "SQL"]);

    const metaFromReady = parseStoredProfileResumeMeta({
      file_name: "priya.pdf",
      file_size_bytes: 120_000,
      page_count: 2,
      word_count: 520,
      structured_summary: normalized,
      summary_status: "ready",
      updated_at: "2026-12-07T10:00:00Z",
    });
    assert.equal(metaFromReady.summaryStatus, "ready");
    assert.equal(metaFromReady.structuredSummary.headline, "Staff PM · Fintech & Payments");

    const metaFromFallback = parseStoredProfileResumeMeta(
      {
        file_name: "priya.pdf",
        file_size_bytes: 120_000,
        page_count: 1,
        word_count: 200,
        extracted_text: "Led analytics with SQL and Python cutting cloud spend 24%.",
        structured_summary: {},
        summary_status: "fallback",
        updated_at: "2026-12-07T10:00:00Z",
      },
      { jobTitle: "Data Lead", industry: "Tech", yearsExperience: 7 },
    );
    assert.equal(metaFromFallback.summaryStatus, "fallback");
    assert.equal(metaFromFallback.structuredSummary.currentRole, "Data Lead");
    assert.ok(metaFromFallback.structuredSummary.skills.includes("SQL"));
  });
});
