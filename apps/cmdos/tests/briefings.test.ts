import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildBriefingTelemetrySnapshot,
  buildDailyBriefingPrompts,
  dailyBriefingAiSchema,
  normalizeDailyBriefingOutput,
  parseCachedBriefingPayload,
} from "../src/lib/briefings-helpers.ts";

describe("briefings server helpers", () => {
  it("builds a PII-free snapshot and IST-dated mission counts", () => {
    const snapshot = buildBriefingTelemetrySnapshot({
      istDate: "2026-12-06",
      profile: {
        first_name: "Priya",
        job_title: "Engineering Manager",
        industry: "Tech",
        target_role: "VP Engineering",
        primary_goal: "Get promoted",
        biggest_challenge: "Invisible to leadership",
        target_timeline: "3 months",
        linkedin_status: "Needs work",
        last_promotion: "1–3 years",
        years_experience: 10,
        streak_days: 7,
        cpi_score: 64,
        created_at: "2026-12-01T10:00:00Z",
      },
      scores: {
        clarity: 80,
        authority: 52,
        reach: 52,
        evidence: 70,
        energy: 65,
        revenue: 65,
        checked_pillars: ["clarity", "authority"],
      },
      goal: {
        title: "VP Promotion Readiness",
        target_role: "VP Engineering",
        target_date: "2027-03-01",
        progress: 40,
        milestones: [
          { title: "Done step", target_date: "2026-12-02", completed: true, sort_order: 0 },
          { title: "Overdue step", target_date: "2026-12-04", completed: false, sort_order: 1 },
        ],
      },
      jobs: [
        { company: "Acme", role: "VP Eng", stage: "applied", follow_up_date: "2026-12-05" },
        { company: "ClosedCo", role: "Director", stage: "closed", follow_up_date: "2026-12-01" },
        { company: "Beta", role: "Head of Eng", stage: "interview", follow_up_date: "2026-12-09" },
      ],
      weeklyReview: {
        week_start: "2026-11-30",
        moved_forward: "Aligned roadmap with CEO",
        blockers: "Need board metrics narrative",
        next_priority: "Draft Q1 KPI review",
      },
      proofs: [
        { title: "Scaled platform", metric: "42% lower latency" },
        { title: "Mentored leads", impact: "Promoted 3 managers" },
      ],
      userMissions: [
        { category: "daily", status: "completed", completed_at: "2026-12-05T10:00:00Z" },
        { category: "daily", status: "completed", completed_at: "2026-12-06T03:00:00Z" },
      ],
      goalCompletionsToday: ["promo_visibility"],
      userCourses: [
        { completed_modules: [0, 1], course_completed_at: null },
        { completed_modules: [0, 1, 2], course_completed_at: "2026-12-03T10:00:00Z" },
      ],
    });

    assert.equal(snapshot.dayNumber, 6);
    assert.equal(snapshot.totalGoalDays, 91);
    assert.equal(snapshot.weakestPillar.key, "reach");
    assert.equal(snapshot.goal?.overdueMilestones, 1);
    assert.equal(snapshot.jobs.overdueFollowUps.length, 1);
    assert.equal(snapshot.jobs.overdueFollowUps[0]?.company, "Acme");
    assert.equal(snapshot.jobs.activeInterviews.length, 1);
    assert.equal(snapshot.activity.dailyMissionsCompletedToday, 1);
    assert.equal(snapshot.activity.goalActionsCompletedToday, 1);
    assert.equal(snapshot.activity.coursesInProgress, 1);
    assert.equal(snapshot.activity.coursesCompleted, 1);

    const { system, prompt } = buildDailyBriefingPrompts(snapshot);
    assert.match(system, /Deepa/);
    assert.match(system, /<member_data>/);
    assert.match(prompt, /<member_data>[\s\S]*<\/member_data>/);
    assert.doesNotMatch(prompt, /email|lastName|recruiter_contact|@/);
  });

  it("validates AI schema output, discards invalid action targets, and parses cached payloads", () => {
    const aiRaw = dailyBriefingAiSchema.parse({
      focusToday: "Follow up with Acme on your VP Eng application.",
      focusTarget: "https://evil.example/hijack",
      focusActionLabel: "Click here",
      whereYouStand: "CPI 64/100 on Day 6 with 1 active interview at Beta.",
      edgeThisWeek: "Resolve your board metrics narrative blocker before Friday.",
      edgeTarget: "weekly_review_modal",
      edgeActionLabel: "Update Review",
      closer: "Keep compounding today, Priya.",
      strategistHeadline: "Reach is your lowest unchecked lever at 52.",
      strategistNextStep: "Send your Acme follow-up and prep Beta stories.",
    });

    const normalized = normalizeDailyBriefingOutput(aiRaw);
    assert.deepEqual(normalized.focusAction, { target: "none", label: null });
    assert.deepEqual(normalized.edgeAction, {
      target: "weekly_review_modal",
      label: "Update Review",
    });

    const roundTrip = parseCachedBriefingPayload(normalized);
    assert.deepEqual(roundTrip, normalized);
    assert.equal(parseCachedBriefingPayload({ broken: true }), null);
  });
});
