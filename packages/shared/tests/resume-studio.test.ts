import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { FREE_DAILY_RESUME_CHECKS, getStoreItem } from "../src/rewards.ts";
import {
  analyzeTextStructure,
  buildResumeQuotaStatus,
  EXTRA_RESUME_CHECK_COIN_COST,
  FREE_DAILY_RESUME_CHECKS_LIMIT,
  MAX_RESUME_TEXT_CHARS,
  normalizeResumeText,
  PRIVACY_GUARANTEE_TEXT,
  RESUME_CRITERIA_META,
  sanitizeResumeErrorMessage,
  validateExtractedResumeText,
} from "../src/resume-studio.ts";

describe("resume-studio shared domain helpers", () => {
  it("matches canonical quota constants and exact privacy guarantee copy", () => {
    assert.equal(
      PRIVACY_GUARANTEE_TEXT,
      "Zero-Storage Privacy Guarantee: Your resume is processed in temporary memory and is never stored on our servers. Your data is discarded immediately after analysis.",
    );
    assert.equal(FREE_DAILY_RESUME_CHECKS_LIMIT, FREE_DAILY_RESUME_CHECKS);
    assert.equal(FREE_DAILY_RESUME_CHECKS_LIMIT, 2);

    const storeItem = getStoreItem("extra_resume_check");
    assert.ok(storeItem);
    assert.equal(EXTRA_RESUME_CHECK_COIN_COST, storeItem.priceCoins);
    assert.equal(EXTRA_RESUME_CHECK_COIN_COST, 50);

    assert.deepEqual(
      RESUME_CRITERIA_META.map((c) => c.key),
      ["results_with_numbers", "confident_tone", "clear_layout", "field_fit"],
    );
  });

  it("extracts structural layout metrics cleanly and flags long paragraphs", () => {
    const sample = [
      "Experience",
      "- Led migration of 14 microservices cutting latency by 38%",
      "• Managed quarterly hiring roadmap across 3 product squads",
      "■ Built automated aerospace test consoles reducing verification time 45%",
      "■Languages: TypeScript, Python",
      "Education",
      "B.Tech Computer Science",
      "Skills",
      "TypeScript, React, Postgres, Distributed Systems",
      "Very dense paragraph " + Array.from({ length: 70 }, () => "word").join(" "),
    ].join("\n");

    const meta = analyzeTextStructure(sample, 2);
    assert.equal(meta.pageCount, 2);
    assert.equal(meta.lineCount, 10);
    assert.equal(meta.bulletLineCount, 4);
    assert.deepEqual(meta.detectedHeadings, ["Experience", "Education", "Skills"]);
    assert.equal(meta.hasVeryLongParagraphs, true);
    assert.ok(meta.wordCount >= 90);
    assert.ok(meta.avgWordsPerLine > 10);
  });

  it("rejects short image-only extracted text and truncates overly large payloads", () => {
    const tooShort = validateExtractedResumeText("   Page 1   \n\n  Name  ");
    assert.equal(tooShort.ok, false);
    if (!tooShort.ok) {
      assert.equal(tooShort.code, "too_short");
      assert.match(tooShort.message, /text-selectable PDF/i);
    }

    const valid = validateExtractedResumeText(
      "Senior Backend Engineer\nExperience\n- Built high-throughput Kafka ingestion pipeline serving 2.4M events/minute with 99.98% SLA.",
    );
    assert.equal(valid.ok, true);

    const oversized = "a ".repeat(MAX_RESUME_TEXT_CHARS);
    assert.ok(normalizeResumeText(oversized).length <= MAX_RESUME_TEXT_CHARS);
  });

  it("computes IST quota state transitions across free, credit, inline Coins, and blocked states", () => {
    const freeState = buildResumeQuotaStatus({
      ist_date: "2026-12-04",
      free_used: 1,
      free_remaining: 1,
      extra_credits: 2,
      coins: 120,
    });
    assert.equal(freeState.canRunFree, true);
    assert.equal(freeState.canRunWithCredit, false);
    assert.equal(freeState.canRunWithCoins, false);
    assert.equal(freeState.coinsNeeded, 0);

    const creditState = buildResumeQuotaStatus({
      ist_date: "2026-12-04",
      free_used: 2,
      free_remaining: 0,
      extra_credits: 1,
      coins: 120,
    });
    assert.equal(creditState.canRunFree, false);
    assert.equal(creditState.canRunWithCredit, true);
    assert.equal(creditState.canRunWithCoins, false);
    assert.equal(creditState.coinsNeeded, 0);

    const coinUnlockState = buildResumeQuotaStatus({
      ist_date: "2026-12-04",
      free_used: 2,
      free_remaining: 0,
      extra_credits: 0,
      coins: 65,
    });
    assert.equal(coinUnlockState.canRunFree, false);
    assert.equal(coinUnlockState.canRunWithCredit, false);
    assert.equal(coinUnlockState.canRunWithCoins, true);
    assert.equal(coinUnlockState.coinsNeeded, 0);

    const blockedState = buildResumeQuotaStatus({
      ist_date: "2026-12-04",
      free_used: 2,
      free_remaining: 0,
      extra_credits: 0,
      coins: 35,
    });
    assert.equal(blockedState.canRunFree, false);
    assert.equal(blockedState.canRunWithCredit, false);
    assert.equal(blockedState.canRunWithCoins, false);
    assert.equal(blockedState.coinsNeeded, 15);
  });

  it("strips leaked resume or JD snippets, secrets, and stack traces from errors", () => {
    const secretResume =
      "Jane Confidential Led Acme Payments Migration $4.2M ARR\nBuilt distributed settlement ledger across 6 regions.";
    const leaked = sanitizeResumeErrorMessage(
      new Error(
        "Provider failed near: Distributed settlement ledger across 6 regions for Jane Confidential",
      ),
      [secretResume],
    );
    assert.doesNotMatch(leaked, /Jane Confidential|settlement ledger/i);
    assert.match(leaked, /No check or Career Coins were used/i);

    assert.doesNotMatch(sanitizeResumeErrorMessage("Auth error nvapi-1234567890abcdef"), /nvapi-/);
    assert.equal(sanitizeResumeErrorMessage("MEMBERSHIP_EXPIRED"), "MEMBERSHIP_EXPIRED");
  });
});
