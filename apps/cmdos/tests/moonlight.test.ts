import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { DAY_JOB_SAFETY_DISCLAIMER } from "@bluechip/shared/moonlight";
import {
  buildMoonlightServicePrompts,
  buildOpportunityRadarPrompts,
  mapDbCalibrationRow,
  moonlightCalibrationInputSchema,
  normalizeMoonlightServiceOutput,
  normalizeOpportunityRadarItems,
  opportunityRadarAiSchema,
  runMoonlightServiceInputSchema,
  type MoonlightTelemetryContext,
} from "../src/lib/moonlight-helpers.ts";

function makeContext(
  overrides: Partial<MoonlightTelemetryContext> = {},
): MoonlightTelemetryContext {
  return {
    profile: {
      firstName: "Asha",
      jobTitle: "Senior Product Manager",
      industry: "Tech",
      currentCompany: "Acme SaaS",
      city: "Bengaluru",
      yearsExperience: 8,
      targetRole: "Director of Product",
      primaryGoal: "Grow my consulting income",
      biggestChallenge: "No personal brand online",
    },
    cpiScore: 71,
    scores: {
      clarity: 78,
      authority: 68,
      reach: 52,
      evidence: 80,
      energy: 72,
      revenue: 76,
    },
    resume: {
      fileName: "asha-pm.pdf",
      summary: {
        headline: "Senior PM · B2B SaaS & Onboarding",
        currentRole: "Senior Product Manager",
        yearsExperience: 8,
        domains: ["B2B SaaS", "PLG"],
        skills: ["Onboarding", "Activation", "SQL", "Pricing"],
        tools: ["Mixpanel", "Amplitude"],
        roles: [
          {
            title: "Senior Product Manager",
            company: "Acme SaaS",
            duration: "2021–Present",
            focus: "Self-serve monetization",
          },
        ],
        quantifiedHighlights: ["Lifted self-serve conversion by 24% across 80k trial signups."],
        educationAndCerts: ["IIM Kozhikode"],
      },
      redactedText:
        "Asha Rao | asha@acme.com | +91 98765 43210\nSenior PM at Acme SaaS leading PLG pricing and activation.",
    },
    proofs: [
      {
        title: "Self-serve funnel revamp",
        metric: "+24% conversion",
        impact: "Added ₹1.8Cr ARR",
        polishedBullet: "Redesigned B2B onboarding adding ₹1.8Cr ARR.",
      },
    ],
    latestRevenue: { currentCtcLakhs: 42, marketMedianLakhs: 46 },
    completedCourses: ["negotiate-director"],
    calibration: {
      weeklyHours: 6,
      monthlyTargetInr: 75_000,
      visibilityMode: "stealth_b2b",
      dayJobConstraints: "Avoid direct HR-tech competitors",
      preferredFormats: ["advisory", "audits"],
      additionalNotes: "",
    },
    ...overrides,
  };
}

describe("moonlight server helpers", () => {
  it("validates calibration and service run inputs cleanly", () => {
    const cal = moonlightCalibrationInputSchema.parse({
      weeklyHours: "8",
      monthlyTargetInr: "90000",
      visibilityMode: "stealth_b2b",
      dayJobConstraints: "No fintech rivals",
      preferredFormats: ["advisory", "audits"],
    });
    assert.equal(cal.weeklyHours, 8);
    assert.equal(cal.monthlyTargetInr, 90000);
    assert.equal(cal.visibilityMode, "stealth_b2b");

    const svc = runMoonlightServiceInputSchema.parse({
      serviceSlug: "offer_builder",
      customFocus: "Focus on Series A B2B SaaS",
    });
    assert.equal(svc.serviceSlug, "offer_builder");

    const fallbackCal = mapDbCalibrationRow(null);
    assert.equal(fallbackCal.weeklyHours, 5);
    assert.equal(fallbackCal.visibilityMode, "balanced");
  });

  it("builds Opportunity Radar prompts with PII redacted and anti-fabrication guardrails", () => {
    const ctx = makeContext();
    const { system, prompt } = buildOpportunityRadarPrompts(ctx);

    assert.match(system, /STRICT TRUTHFULNESS & ANTI-FABRICATION/);
    assert.ok(!prompt.includes("asha@acme.com"));
    assert.ok(!prompt.includes("98765"));
    assert.match(prompt, /Avoid direct HR-tech competitors/);
    assert.match(prompt, /Self-serve funnel revamp/);
    assert.match(prompt, /₹1.8Cr ARR/);
  });

  it("normalizes Opportunity Radar output and preserves safety disclaimer", () => {
    const radarRaw = opportunityRadarAiSchema.parse({
      opportunities: [
        {
          title: "B2B Onboarding Teardown Audit",
          category: "audits",
          tagline: "72-hour funnel teardown for Seed-Series A SaaS.",
          fitRationale: "Directly leverages your +24% PLG conversion proof.",
          resumeSignals: ["Lifted self-serve conversion by 24%"],
          estMonthlyMinInr: 50000,
          estMonthlyMaxInr: 40000, // inverted deliberately to test normalization
          estHourlyInr: 4500.6,
          hoursPerWeek: 5,
          timeToFirstRupee: "2–3 weeks",
          conflictRisk: "low",
          visibilityFit: "stealth_b2b",
        },
        {
          title: "Fractional Growth PM Advisor",
          category: "advisory",
          tagline: "Monthly advisory calls for founder-led SaaS.",
          fitRationale: "Matches 8 yrs B2B SaaS experience.",
          resumeSignals: ["8 yrs B2B SaaS"],
          estMonthlyMinInr: 60000,
          estMonthlyMaxInr: 100000,
          estHourlyInr: 6000,
          hoursPerWeek: 4,
          timeToFirstRupee: "3–4 weeks",
          conflictRisk: "low",
          visibilityFit: "stealth_b2b",
        },
        {
          title: "1:1 PM Portfolio & Case Study Coach",
          category: "coaching",
          tagline: "Weekend coaching for mid-career PMs.",
          fitRationale: "Strong evidence and clarity scores.",
          resumeSignals: ["Product leadership"],
          estMonthlyMinInr: 30000,
          estMonthlyMaxInr: 60000,
          estHourlyInr: 3000,
          hoursPerWeek: 4,
          timeToFirstRupee: "1–2 weeks",
          conflictRisk: "low",
          visibilityFit: "balanced",
        },
        {
          title: "Pricing & Packaging Workshop",
          category: "workshops",
          tagline: "Half-day live workshop for startup teams.",
          fitRationale: "Uses pricing & monetization skills.",
          resumeSignals: ["Pricing strategy"],
          estMonthlyMinInr: 40000,
          estMonthlyMaxInr: 80000,
          estHourlyInr: 5000,
          hoursPerWeek: 3,
          timeToFirstRupee: "3–5 weeks",
          conflictRisk: "low",
          visibilityFit: "public_brand",
        },
        {
          title: "PLG Onboarding Playbook Kit",
          category: "digital_assets",
          tagline: "Templates and Mixpanel event schemas.",
          fitRationale: "Productizes your existing Mixpanel experience.",
          resumeSignals: ["Mixpanel", "Onboarding"],
          estMonthlyMinInr: 15000,
          estMonthlyMaxInr: 45000,
          estHourlyInr: 2000,
          hoursPerWeek: 4,
          timeToFirstRupee: "4 weeks",
          conflictRisk: "low",
          visibilityFit: "public_brand",
        },
        {
          title: "SaaS Product Teardown Ghostwriting",
          category: "writing",
          tagline: "Deep-dive PLG teardowns for B2B newsletters.",
          fitRationale: "High analytical depth without video calls.",
          resumeSignals: ["PLG", "Activation"],
          estMonthlyMinInr: 25000,
          estMonthlyMaxInr: 55000,
          estHourlyInr: 2500,
          hoursPerWeek: 5,
          timeToFirstRupee: "2–3 weeks",
          conflictRisk: "low",
          visibilityFit: "stealth_b2b",
        },
      ],
    });

    const normalized = normalizeOpportunityRadarItems(radarRaw, "batch-1");
    assert.equal(normalized.length, 6);
    assert.equal(normalized[0]!.estMonthlyMaxInr, 50000);
    assert.equal(normalized[0]!.estHourlyInr, 4501);
    assert.equal(normalized[0]!.sprintSteps.length, 6);

    const { system } = buildMoonlightServicePrompts("safety_planner", makeContext());
    assert.match(system, /Never give binding legal or tax advice/i);

    const safety = normalizeMoonlightServiceOutput("safety_planner", {
      overallRiskLevel: "low",
      guardrailsChecklist: [
        { area: "Non-compete", statusNote: "Low overlap", actionItem: "Avoid HR-tech clients" },
        {
          area: "Time boundary",
          statusNote: "6 hrs/wk",
          actionItem: "Weekends + Tue/Thu evenings",
        },
        {
          area: "IP separation",
          statusNote: "Critical",
          actionItem: "Use personal device & repos",
        },
      ],
      weeklyTimeBlocks: [
        { slot: "Tue & Thu 8–9:30 PM", hours: 3, focus: "Client outreach & calls" },
        { slot: "Sat 9 AM–12 PM", hours: 3, focus: "Deep delivery sprint" },
      ],
    });
    assert.equal(safety.slug, "safety_planner");
    if (safety.slug === "safety_planner") {
      assert.equal(safety.data.disclaimer, DAY_JOB_SAFETY_DISCLAIMER);
    }
  });
});
