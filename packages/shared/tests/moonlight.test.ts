import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildDefaultMoonlightSprintSteps,
  buildMoonlightCoachContextBlock,
  computeMonthlyEarningsCapacity,
  DAY_JOB_SAFETY_DISCLAIMER,
  formatInrCompact,
  MOONLIGHT_SERVICES,
  toggleSprintStepList,
} from "../src/moonlight.ts";

describe("moonlight shared domain helpers", () => {
  it("exposes all 9 structured discovery and execution services", () => {
    assert.equal(MOONLIGHT_SERVICES.length, 9);
    const slugs = new Set(MOONLIGHT_SERVICES.map((s) => s.slug));
    assert.equal(slugs.size, 9);
    assert.ok(slugs.has("opportunity_radar"));
    assert.ok(slugs.has("skill_audit"));
    assert.ok(slugs.has("offer_builder"));
    assert.ok(slugs.has("rate_modeler"));
    assert.ok(slugs.has("bio_copy"));
    assert.ok(slugs.has("icp_platforms"));
    assert.ok(slugs.has("outreach_kit"));
    assert.ok(slugs.has("safety_planner"));
    assert.ok(slugs.has("launch_tracker"));
    assert.match(DAY_JOB_SAFETY_DISCLAIMER, /not legal/i);
  });

  it("creates 30-day sprint steps and toggles completion accurately", () => {
    const steps = buildDefaultMoonlightSprintSteps("Fractional PM Audit", "audits");
    assert.equal(steps.length, 6);
    assert.ok(steps.every((s) => s.completed === false));

    const firstId = steps[0]!.id;
    const afterOne = toggleSprintStepList(steps, firstId);
    assert.equal(afterOne.completedCount, 1);
    assert.equal(afterOne.totalCount, 6);
    assert.equal(afterOne.progressPercent, 17);

    const toggledBack = toggleSprintStepList(afterOne.steps, firstId);
    assert.equal(toggledBack.completedCount, 0);
    assert.equal(toggledBack.progressPercent, 0);
  });

  it("formats INR values compactly and computes monthly capacity conservatively", () => {
    assert.equal(formatInrCompact(45000), "₹45,000");
    assert.equal(formatInrCompact(125000), "₹1.3L");
    assert.equal(formatInrCompact(1500000), "₹15L");
    // 5000/hr * 6 hrs/wk * 4.3 wks * 0.7 billable = 90,300
    assert.equal(computeMonthlyEarningsCapacity(5000, 6, 0.7), 90300);
  });

  it("formats Moonlight Coach context block cleanly with calibration and active opportunity", () => {
    const context = buildMoonlightCoachContextBlock({
      calibration: {
        weeklyHours: 6,
        monthlyTargetInr: 80_000,
        visibilityMode: "stealth_b2b",
        dayJobConstraints: "No fintech competitors",
        preferredFormats: ["advisory", "audits"],
        additionalNotes: "",
      },
      careerProfile: {
        jobTitle: "Staff Engineer",
        industry: "Tech",
        yearsExperience: 10,
        city: "Bengaluru",
        cpiScore: 74,
        scores: { clarity: 80, authority: 70, reach: 60, evidence: 85, energy: 72, revenue: 77 },
      },
      resumeSummaryText: "Built payment ledger systems.",
      proofTitles: ["Cut p99 latency 42%"],
      activeOpportunity: {
        title: "Architecture Audit Retainer",
        category: "audits",
        tagline: "48-hour reliability & cost review for Series A SaaS.",
        estMonthlyMinInr: 60_000,
        estMonthlyMaxInr: 120_000,
        hoursPerWeek: 5,
        conflictRisk: "low",
      },
      recentServicesSummary: ["Offer Builder: 3 tiers drafted"],
    });

    assert.match(context, /Staff Engineer/);
    assert.match(context, /Stealth \/ Behind-the-Scenes/);
    assert.match(context, /No fintech competitors/);
    assert.match(context, /Architecture Audit Retainer/);
    assert.match(context, /Cut p99 latency 42%/);
  });
});
