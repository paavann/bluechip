import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildFallbackProfileResumeSummary,
  buildProfileResumeStoragePath,
  formatProfileResumePromptContext,
  isOwnedResumeStoragePath,
  MAX_PROFILE_RESUME_BYTES,
  PROFILE_RESUME_BUCKET,
  redactResumeContactPii,
  sanitizeResumeFileName,
} from "../src/profile-resume.ts";

describe("profile-resume shared domain helpers", () => {
  it("builds and verifies strict user-owned PDF storage paths", () => {
    const userId = "8c2f3f0c-8c1a-4b42-9c8b-2d4f0c111111";
    const path = buildProfileResumeStoragePath(userId, 1733570000000);
    assert.equal(path, `${userId}/resume-1733570000000.pdf`);
    assert.equal(PROFILE_RESUME_BUCKET, "resumes");
    assert.equal(MAX_PROFILE_RESUME_BYTES, 10 * 1024 * 1024);

    assert.equal(isOwnedResumeStoragePath(path, userId), true);
    assert.equal(isOwnedResumeStoragePath(`${userId}/../other/resume.pdf`, userId), false);
    assert.equal(isOwnedResumeStoragePath(`other-user/resume.pdf`, userId), false);
    assert.equal(isOwnedResumeStoragePath(`${userId}/sub/resume.pdf`, userId), false);
    assert.equal(isOwnedResumeStoragePath(`${userId}/resume.txt`, userId), false);
  });

  it("sanitizes filenames safely and preserves pdf extension", () => {
    assert.equal(sanitizeResumeFileName("C:\\fakepath\\Priya Sharma CV"), "Priya Sharma CV.pdf");
    assert.equal(sanitizeResumeFileName("../../secret\nresume.PDF"), "secretresume.PDF");
    const veryLong = `${"a".repeat(150)}.pdf`;
    const sanitizedLong = sanitizeResumeFileName(veryLong);
    assert.ok(sanitizedLong.length <= 120);
    assert.ok(sanitizedLong.endsWith(".pdf"));
  });

  it("redacts emails and phone numbers without corrupting years or business metrics", () => {
    const raw = [
      "Priya Sharma | priya.sharma@example.com | +91 98765 43210 | (415) 555-0199",
      "Senior Product Manager (2019-2024)",
      "- Scaled ARR by 38% to ₹120L across 14 enterprise accounts and 250,000 users.",
    ].join("\n");

    const redacted = redactResumeContactPii(raw);
    assert.ok(!redacted.includes("priya.sharma@example.com"));
    assert.ok(!redacted.includes("98765"));
    assert.ok(!redacted.includes("555-0199"));
    assert.match(redacted, /\[email redacted\]/);
    assert.match(redacted, /\[phone redacted\]/);
    assert.match(redacted, /2019-2024/);
    assert.match(redacted, /38%/);
    assert.match(redacted, /₹120L/);
    assert.match(redacted, /250,000/);
  });

  it("extracts deterministic fallback summary and formats prompt context cleanly", () => {
    const text = [
      "Senior Product Manager with 9 years in Fintech & SaaS",
      "Skills: Product Management, Go-to-Market, SQL, Python, Figma",
      "- Reduced onboarding drop-off by 28% across 140k monthly signups.",
      "- Saved ₹45L annually by redesigning vendor SLA workflows.",
    ].join("\n");

    const summary = buildFallbackProfileResumeSummary(text, {
      jobTitle: "Senior Product Manager",
      industry: "Tech",
      yearsExperience: 9,
    });
    assert.equal(summary.currentRole, "Senior Product Manager");
    assert.ok(summary.skills.includes("Product Management"));
    assert.ok(summary.skills.includes("SQL"));
    assert.equal(summary.quantifiedHighlights.length, 2);

    const context = formatProfileResumePromptContext(summary, {
      redactedText: redactResumeContactPii(text),
    });
    assert.match(context, /Senior Product Manager · Tech/);
    assert.match(context, /28%/);
  });
});
