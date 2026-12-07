import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildQuotaBlockedMessage,
  buildResumeAnalysisPrompts,
  buildSafeAnalysisError,
  hasTargetJobContext,
  mapRawQuotaRow,
  normalizeResumeAnalysisResult,
  resumeCheckAiOutputSchema,
  resumeCheckInputSchema,
} from "../src/lib/resume-studio-helpers.ts";

describe("resume-studio server helpers", () => {
  it("validates resume input payload sizes and detects job context", () => {
    assert.equal(hasTargetJobContext({}), false);
    assert.equal(hasTargetJobContext({ jdText: "  Looking for React Lead " }), true);
    assert.equal(hasTargetJobContext({ targetRole: "Staff Frontend Engineer" }), true);

    assert.throws(() =>
      resumeCheckInputSchema.parse({
        resumeText: "Too short",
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

    const parsed = resumeCheckInputSchema.parse({
      resumeText:
        "Senior Product Engineer with 8 years shipping B2B SaaS platforms.\n• Led payments API migration cutting checkout latency by 34% across 120k daily orders.",
      layoutMeta: {
        pageCount: 1,
        wordCount: 25,
        lineCount: 2,
        bulletLineCount: 1,
        detectedHeadings: ["Experience"],
        avgWordsPerLine: 12.5,
        hasVeryLongParagraphs: false,
      },
      targetCompany: "Stripe",
      targetRole: "Staff Product Engineer",
      jdText: null,
      allowCoinSpend: true,
    });

    assert.equal(parsed.allowCoinSpend, true);
    assert.equal(parsed.targetCompany, "Stripe");

    const fromProfile = resumeCheckInputSchema.parse({
      useProfileResume: true,
      targetCompany: "Razorpay",
      allowCoinSpend: false,
    });
    assert.equal(fromProfile.useProfileResume, true);
    assert.equal(fromProfile.resumeText, undefined);
  });

  it("builds prompts with non-sensitive profile context only and enforces anti-fabrication", () => {
    const { system, prompt, hasJobContext } = buildResumeAnalysisPrompts({
      resumeText: "Built scalable APIs and mentored 4 engineers across checkout infrastructure.",
      layoutMeta: {
        pageCount: 1,
        wordCount: 11,
        lineCount: 1,
        bulletLineCount: 0,
        detectedHeadings: ["Experience"],
        avgWordsPerLine: 11,
        hasVeryLongParagraphs: false,
      },
      profileContext: {
        job_title: "Senior Software Engineer",
        industry: "Fintech",
        years_experience: 6,
        target_role: "Staff Engineer",
      },
      targetCompany: "Razorpay",
      targetRole: "Staff Backend Engineer",
      jdText: "Need Go/Postgres ledger systems experience.",
    });

    assert.equal(hasJobContext, true);
    assert.match(system, /Q-STAR/i);
    assert.match(system, /Never invent companies, titles/i);
    assert.match(prompt, /Fintech/);
    assert.match(prompt, /Razorpay/);
  });

  it("normalizes AI output criteria ordering and nulls jobMatch without JD context", () => {
    const raw = resumeCheckAiOutputSchema.parse({
      overallScore: 78.6,
      summary:
        "Strong ownership across backend systems with clear room for quantified business deltas.",
      criteria: [
        {
          key: "field_fit",
          score: 82,
          verdict: "Strong distributed systems match",
          improvementHint: "Highlight Postgres scale figures",
        },
        {
          key: "results_with_numbers",
          score: 68,
          verdict: "Some numbers present",
          improvementHint: "Add latency/cost percentages",
        },
        {
          key: "clear_layout",
          score: 84,
          verdict: "Clean section order",
          improvementHint: "Keep bullets crisp under 2 lines",
        },
        {
          key: "confident_tone",
          score: 77,
          verdict: "Direct action verbs",
          improvementHint: "Replace Helped with Directed",
        },
      ],
      topFixes: [
        "Quantify throughput gains on settlement service",
        "Trim summary to 2 lines",
        "Front-load Postgres partitioning experience",
      ],
      qstarRewrites: [
        {
          sectionLabel: "Experience — Payments",
          whyWeak: "Passive verb and no metric",
          before: "Helped build payout pipeline.",
          afterQStar:
            "Architected high-throughput payout pipeline processing [X] daily transfers, reducing settlement errors by [Y%].",
        },
        {
          sectionLabel: "Experience — Auth",
          whyWeak: "Lacks scope",
          before: "Worked on SSO login.",
          afterQStar:
            "Implemented OIDC SSO across [N] enterprise tenants, cutting login support tickets by [X%].",
        },
        {
          sectionLabel: "Experience — Observability",
          whyWeak: "Unclear impact",
          before: "Added alerting dashboards.",
          afterQStar:
            "Standardized OpenTelemetry alerting across [N] services, improving MTTR by [X%].",
        },
      ],
      jobMatch: {
        matchPercent: 85,
        matchingStrengths: ["Node.js"],
        missingSkills: ["Go"],
        honestEdits: ["Highlight ledger consistency guarantees"],
      },
    });

    const withoutJd = normalizeResumeAnalysisResult(raw, { hasJobContext: false });
    assert.equal(withoutJd.overallScore, 79);
    assert.equal(withoutJd.criteria[0].key, "results_with_numbers");
    assert.equal(withoutJd.criteria[1].key, "confident_tone");
    assert.equal(withoutJd.criteria[2].key, "clear_layout");
    assert.equal(withoutJd.criteria[3].key, "field_fit");
    assert.equal(withoutJd.jobMatch, null);

    const withJd = normalizeResumeAnalysisResult(raw, {
      hasJobContext: true,
      targetCompany: "Razorpay",
      targetRole: "Staff Backend Engineer",
    });
    assert.ok(withJd.jobMatch);
    assert.equal(withJd.jobMatch.matchPercent, 85);
    assert.equal(withJd.jobMatch.targetCompany, "Razorpay");
  });

  it("formats Coin block notices accurately and strips resume/JD leaks from errors", () => {
    const coinsRequiredQuota = mapRawQuotaRow({
      ist_date: "2026-12-04",
      free_used: 2,
      free_remaining: 0,
      extra_credits: 0,
      coins: 90,
    });
    assert.match(
      buildQuotaBlockedMessage(coinsRequiredQuota, "coins_required"),
      /Spend 50 Career Coins/i,
    );

    const insufficientQuota = mapRawQuotaRow({
      ist_date: "2026-12-04",
      free_used: 2,
      free_remaining: 0,
      extra_credits: 0,
      coins: 30,
    });
    assert.match(
      buildQuotaBlockedMessage(insufficientQuota, "insufficient_coins"),
      /20 more Career Coins.*00:00 IST/i,
    );

    const err = buildSafeAnalysisError(
      new Error("Timeout processing Led SecretProject Alpha migration saving $900k annually"),
      {
        resumeText: "Led SecretProject Alpha migration saving $900k annually across Europe.",
        jdText: "Looking for secret stealth founder.",
      },
    );
    assert.doesNotMatch(err.message, /SecretProject|\$900k/i);
    assert.match(err.message, /No check or Career Coins were used/i);
  });
});
