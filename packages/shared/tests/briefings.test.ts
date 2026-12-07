import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  BRIEFING_ACTION_METADATA,
  BRIEFING_ACTION_TARGETS,
  buildDeterministicBriefingFallback,
  normalizeBriefingAction,
  type BriefingTelemetrySnapshot,
} from "../src/briefings.ts";

function makeSnapshot(
  overrides: Partial<BriefingTelemetrySnapshot> = {},
): BriefingTelemetrySnapshot {
  return {
    istDate: "2026-12-06",
    dayNumber: 12,
    totalGoalDays: 91,
    weeksLeft: 11,
    profile: {
      firstName: "Asha",
      jobTitle: "Senior Product Manager",
      industry: "Tech",
      targetRole: "Director of Product",
      primaryGoal: "Get promoted",
      biggestChallenge: "Invisible to leadership",
      targetTimeline: "3 months",
      linkedinStatus: "Needs work",
      lastPromotion: "1–3 years",
      yearsExperience: 8,
      streakDays: 4,
      cpiScore: 62,
      ...(overrides.profile ?? {}),
    },
    scores: {
      clarity: 72,
      authority: 55,
      reach: 48,
      evidence: 70,
      energy: 65,
      revenue: 62,
      ...(overrides.scores ?? {}),
    },
    checkedPillars: overrides.checkedPillars ?? ["clarity", "evidence"],
    weakestPillar: overrides.weakestPillar ?? {
      key: "reach",
      label: "Reach",
      score: 48,
      checked: false,
    },
    goal:
      overrides.goal !== undefined
        ? overrides.goal
        : {
            title: "Earn Director Promotion",
            targetRole: "Director of Product",
            targetDate: "2027-03-01",
            progress: 33,
            totalMilestones: 3,
            completedMilestones: 1,
            overdueMilestones: 0,
            nextMilestoneTitle: "Present Q1 product vision to VP",
            nextMilestoneTargetDate: "2027-01-15",
          },
    jobs: overrides.jobs ?? {
      total: 0,
      stageCounts: { saved: 0, applied: 0, interview: 0, offer: 0 },
      overdueFollowUps: [],
      activeInterviews: [],
    },
    weeklyReview: overrides.weeklyReview ?? null,
    proofs: overrides.proofs ?? {
      totalCount: 4,
      quantifiedCount: 3,
      latestTitles: ["Cut onboarding drop-off 22%"],
    },
    activity: overrides.activity ?? {
      dailyMissionsCompletedToday: 0,
      dailyMissionsTotal: 3,
      goalActionsCompletedToday: 0,
      coursesInProgress: 1,
      coursesCompleted: 0,
    },
  };
}

describe("briefings shared contract and deterministic fallback", () => {
  it("normalizes allowlisted action targets and strips external or invalid URLs", () => {
    for (const target of BRIEFING_ACTION_TARGETS) {
      if (target === "none") {
        assert.deepEqual(normalizeBriefingAction(target, "Ignored"), {
          target: "none",
          label: null,
        });
      } else {
        const res = normalizeBriefingAction(target);
        assert.equal(res.target, target);
        assert.equal(res.label, BRIEFING_ACTION_METADATA[target].defaultLabel);
      }
    }

    assert.deepEqual(normalizeBriefingAction("  JOBS  ", "Follow up now"), {
      target: "jobs",
      label: "Follow up now",
    });
    assert.deepEqual(normalizeBriefingAction("https://evil.example/phish", "Click"), {
      target: "none",
      label: null,
    });
    assert.deepEqual(normalizeBriefingAction("/admin/members", "Admin"), {
      target: "none",
      label: null,
    });
    assert.deepEqual(normalizeBriefingAction("unknown_target", "Nope"), {
      target: "none",
      label: null,
    });
  });

  it("prioritizes overdue job follow-ups and weekly review blockers over generic defaults", () => {
    const snap = makeSnapshot({
      jobs: {
        total: 3,
        stageCounts: { saved: 1, applied: 1, interview: 1, offer: 0 },
        overdueFollowUps: [
          {
            company: "Stripe",
            role: "Staff PM",
            stage: "applied",
            followUpDate: "2026-12-05",
          },
        ],
        activeInterviews: [{ company: "Razorpay", role: "Director PM" }],
      },
      weeklyReview: {
        weekStart: "2026-11-30",
        movedForward: "Shipped roadmap deck",
        blockers: "Need executive sponsor buy-in on platform metrics",
        nextPriority: "Meet SVP on Thursday",
      },
      activity: {
        dailyMissionsCompletedToday: 1,
        dailyMissionsTotal: 3,
        goalActionsCompletedToday: 1,
        coursesInProgress: 1,
        coursesCompleted: 0,
      },
    });

    const brief = buildDeterministicBriefingFallback(snap);
    assert.match(brief.focusToday, /Stripe/);
    assert.equal(brief.focusAction.target, "jobs");
    assert.match(brief.whereYouStand, /CPI 62\/100/);
    assert.match(brief.whereYouStand, /1 applied, 1 in interview/);
    assert.match(brief.edgeThisWeek, /executive sponsor buy-in/);
    assert.equal(brief.edgeAction.target, "weekly_review_modal");
    assert.match(brief.closer, /2 actions today/);
    assert.match(brief.strategistHeadline, /CPI is 62/);
    assert.match(brief.strategistNextStep, /Stripe/);
  });

  it("prioritizes overdue goal milestones, missing goals, proofs, and EDGE_FALLBACK_MAP cleanly", () => {
    const overdueGoalSnap = makeSnapshot({
      goal: {
        title: "Land Staff Role",
        targetRole: "Staff Engineer",
        targetDate: "2027-02-01",
        progress: 25,
        totalMilestones: 4,
        completedMilestones: 1,
        overdueMilestones: 2,
        nextMilestoneTitle: "Finish portfolio case study",
        nextMilestoneTargetDate: "2026-12-01",
      },
    });
    const overdueBrief = buildDeterministicBriefingFallback(overdueGoalSnap);
    assert.match(overdueBrief.focusToday, /2 milestones/);
    assert.equal(overdueBrief.focusAction.target, "goal_modal");

    const noGoalSnap = makeSnapshot({ goal: null });
    const noGoalBrief = buildDeterministicBriefingFallback(noGoalSnap);
    assert.equal(noGoalBrief.focusAction.target, "goal_modal");
    assert.equal(noGoalBrief.edgeAction.target, "engine_reach");
    assert.match(noGoalBrief.edgeThisWeek, /stakeholder coffee/i);

    const lowProofSnap = makeSnapshot({
      proofs: { totalCount: 1, quantifiedCount: 1, latestTitles: [] },
    });
    const lowProofBrief = buildDeterministicBriefingFallback(lowProofSnap);
    assert.equal(lowProofBrief.focusAction.target, "proof_modal");
    assert.match(lowProofBrief.focusToday, /1\/3 quantified wins/);
  });
});
