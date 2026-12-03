import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  computeCpi,
  computeVaultEvidenceScore,
  CPI_PILLARS,
  extractEngineScore,
  isQuantifiedProof,
} from "../src/cpi.ts";

describe("shared CPI helpers", () => {
  it("computes plain rounded average across all six 1-100 areas", () => {
    assert.equal(CPI_PILLARS.length, 6);
    assert.equal(
      computeCpi({
        clarity: 80,
        authority: 70,
        reach: 90,
        evidence: 60,
        energy: 85,
        revenue: 75,
      }),
      77,
    );

    assert.equal(computeCpi({}), 0);
    assert.equal(
      computeCpi({
        clarity: 100,
        authority: 100,
        reach: 100,
        evidence: 100,
        energy: 100,
        revenue: 100,
      }),
      100,
    );
    // Clamps out-of-range inputs safely
    assert.equal(
      computeCpi({
        clarity: 140,
        authority: -10,
        reach: 60,
        evidence: 60,
        energy: 60,
        revenue: 60,
      }),
      Math.round((100 + 0 + 60 + 60 + 60 + 60) / 6),
    );
  });

  it("detects quantified proofs while rejecting text-only and [ADD NUMBER] placeholders", () => {
    assert.equal(isQuantifiedProof({ metric: "₹2.4Cr ARR, 28% faster" }), true);
    assert.equal(isQuantifiedProof({ impact: "Cut onboarding time by 35%" }), true);
    assert.equal(isQuantifiedProof({ polished_bullet: "Led 12-person squad delivering $4M savings." }), true);
    assert.equal(isQuantifiedProof({ description: "Scaled throughput from 200 to 900 req/s." }), true);

    assert.equal(
      isQuantifiedProof({
        metric: "",
        impact: "Improved stakeholder alignment",
        description: "Led cross-functional launch cleanly",
        polished_bullet: "",
      }),
      false,
    );

    // Must ignore unreplaced placeholder even when placeholder example includes digits
    assert.equal(
      isQuantifiedProof({
        metric: "",
        impact: "",
        description: "",
        polished_bullet: "Rebuilt billing pipeline, reducing failures by [ADD NUMBER: e.g. 20%].",
      }),
      false,
    );
  });

  it("computes unified Achievement Vault Evidence score cleanly", () => {
    assert.equal(computeVaultEvidenceScore([]), 0);

    // 1 quantified manual entry (no quality_score): quantity=5 + quality=Math.round(80*0.4)=32 + diversity=4 => 41
    assert.equal(
      computeVaultEvidenceScore([
        { proof_type: "Achievement", metric: "25% faster", quality_score: null },
      ]),
      41,
    );

    // 3 AI-polished entries across 3 categories
    assert.equal(
      computeVaultEvidenceScore([
        { category: "Revenue", quality_score: 90, polished_bullet: "Grew ARR by 40%" },
        { category: "Cost", quality_score: 80, polished_bullet: "Saved ₹1.2Cr annually" },
        { category: "Leadership", quality_score: 85, polished_bullet: "Mentored 8 engineers" },
      ]),
      15 + Math.round(((90 + 80 + 85) / 3) * 0.4) + 12,
    );
  });
});

describe("extractEngineScore multi-strategy parser", () => {
  it("extracts standalone integer under standard engine headings across all six pillars", () => {
    assert.equal(
      extractEngineScore(
        "## YOUR CLARITY SCORE\n78\n\nKeep sharpening your positioning.",
        "clarity",
      ),
      78,
    );

    assert.equal(
      extractEngineScore(
        "## SUB-SCORES\n- Thought Leadership: 65/100\n- Content Consistency: 50/100\n\n## YOUR AUTHORITY SCORE\n72",
        "authority",
      ),
      72,
    );

    assert.equal(
      extractEngineScore(
        "## SSI BREAKDOWN\n- Profile Strength: 20/25\n- Network Building: 18/25\n\n## RECRUITER DISCOVERABILITY SCORE\n64/100\n\n## OVERALL REACH SCORE\n69",
        "reach",
      ),
      69,
    );

    assert.equal(
      extractEngineScore(
        "## YOUR ACHIEVEMENT VAULT\n**Win 1 — Launch**\n- Result: +40% adoption\n\n## YOUR EVIDENCE SCORE\n81",
        "evidence",
      ),
      81,
    );

    assert.equal(
      extractEngineScore(
        "## SUB-SCORES\n- Gravitas: 80/100\n\n## YOUR ENERGY SCORE\n84",
        "energy",
      ),
      84,
    );

    assert.equal(
      extractEngineScore(
        "## INDIA MARKET BAND\n- P25: ₹28 L\n- P50 (median): ₹36 L\n\n## YOUR LEVERAGE SCORE\n7/10 strong leverage.\n\n## YOUR REVENUE SCORE\n76",
        "revenue",
      ),
      76,
    );
  });

  it("extracts numerator from X/100 and X out of 100 instead of 100", () => {
    assert.equal(
      extractEngineScore("## YOUR CLARITY SCORE\n**78/100**", "clarity"),
      78,
    );
    assert.equal(
      extractEngineScore("## YOUR CLARITY SCORE (1-100)\n83 out of 100", "clarity"),
      83,
    );
    assert.equal(
      extractEngineScore("### Overall Authority Score: 67/100", "authority"),
      67,
    );
  });

  it("ignores trailing numbers in closing action steps", () => {
    const reply = `
## YOUR REACH SCORE
74/100

Next steps:
1. Publish 3 posts this week
2. Connect with 15 hiring managers over the next 7 days.
`;
    assert.equal(extractEngineScore(reply, "reach"), 74);
  });

  it("extracts from labelled fields when headings are phrased differently", () => {
    const reply = `
### Assessment Summary
You have strong domain depth and clear executive presence.

Overall Clarity Score: **86/100**
Focus on 2 interviews this month.
`;
    assert.equal(extractEngineScore(reply, "clarity"), 86);

    const genericLabel = `
Summary of findings:
Score = 71
Keep pushing for 5 days.
`;
    assert.equal(extractEngineScore(genericLabel), 71);
  });

  it("extracts bold score values and closing summary lines without headings", () => {
    const boldOnly = `
Your positioning stands out in fintech.
**79**
`;
    assert.equal(extractEngineScore(boldOnly), 79);

    const closingProse = `
Great momentum across your portfolio.
In summary, your overall rating stands at 88/100 after this review.
`;
    assert.equal(extractEngineScore(closingProse), 88);
  });

  it("returns null cleanly when no valid 1-100 overall score exists", () => {
    assert.equal(extractEngineScore(""), null);
    assert.equal(
      extractEngineScore("Great job! Focus on 3 actions over the next 7 days."),
      null,
    );
    assert.equal(
      extractEngineScore("## SSI BREAKDOWN\n- Profile Strength: 21/25\n- Leverage: 8/10"),
      null,
    );
  });
});
