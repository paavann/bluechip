import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { computeCpi, CPI_PILLARS } from "@bluechip/shared/cpi";
import {
  buildUpdatedCareerScores,
  computeOnboardingBaseline,
  normalizeCheckedPillars,
} from "../src/lib/cpi-helpers.ts";

describe("cmdos CPI server helpers", () => {
  it("computes 1-100 onboarding baseline scores directly without *4 multiplier", () => {
    const strong = computeOnboardingBaseline({
      primary_goal: "Get promoted",
      biggest_challenge: "Invisible to leadership",
      target_timeline: "3 months",
      linkedin_status: "Active",
      last_promotion: "Within 1 year",
    });

    for (const pillar of CPI_PILLARS) {
      assert.ok(strong[pillar] >= 1 && strong[pillar] <= 100, `${pillar} out of 1-100 range`);
    }
    assert.deepEqual(strong, {
      clarity: 80,
      authority: 32,
      reach: 80,
      evidence: 44,
      energy: 88,
      revenue: 72,
    });
    assert.equal(computeCpi(strong), 66);

    const weakest = computeOnboardingBaseline({
      primary_goal: "Find a new job",
      biggest_challenge: "Can't negotiate my worth",
      target_timeline: "12 months",
      linkedin_status: "Not started",
      last_promotion: "Never promoted here",
    });
    for (const pillar of CPI_PILLARS) {
      assert.ok(weakest[pillar] >= 1 && weakest[pillar] <= 100, `${pillar} out of 1-100 range`);
    }
    assert.equal(computeCpi(weakest), Math.round(Object.values(weakest).reduce((a, b) => a + b, 0) / 6));
  });

  it("updates single pillar score on 1-100 scale, tracks checked_pillars, and recalculates plain CPI", () => {
    const baseline = computeOnboardingBaseline({
      primary_goal: "Get a salary raise",
      biggest_challenge: "Stuck in same role 3+ years",
      target_timeline: "6 months",
      linkedin_status: "Needs work",
      last_promotion: "1–3 years",
    });

    const first = buildUpdatedCareerScores(
      { ...baseline, checked_pillars: [] },
      "clarity",
      80,
    );
    assert.equal(first.nextScores.clarity, 80);
    assert.equal(first.nextScores.authority, baseline.authority);
    assert.deepEqual(first.nextCheckedPillars, ["clarity"]);
    assert.equal(
      first.cpi,
      Math.round(
        (80 +
          baseline.authority +
          baseline.reach +
          baseline.evidence +
          baseline.energy +
          baseline.revenue) /
          6,
      ),
    );

    const second = buildUpdatedCareerScores(
      { ...first.nextScores, checked_pillars: first.nextCheckedPillars },
      "clarity",
      90,
    );
    assert.deepEqual(second.nextCheckedPillars, ["clarity"]);
    assert.equal(second.nextScores.clarity, 90);
  });

  it("normalizes and deduplicates checked_pillars cleanly", () => {
    assert.deepEqual(
      normalizeCheckedPillars(["revenue", "clarity", "unknown", "clarity", "evidence"]),
      ["clarity", "evidence", "revenue"],
    );
    assert.deepEqual(normalizeCheckedPillars(null), []);
  });
});
