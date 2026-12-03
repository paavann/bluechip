import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  clampDailyReward,
  DAILY_COIN_CAP,
  DAILY_LIMIT_MESSAGE,
  DAILY_XP_CAP,
  formatRewardFeedback,
  formatTransactionLabel,
  getIstDateIso,
  getIstWeekStartIso,
  getStoreItem,
  MAX_STREAK_SHIELDS,
  PROOF_DAILY_LIMIT,
  REWARD_BY_KEY,
  REWARD_MATRIX,
  STORE_ITEMS,
} from "../src/rewards.ts";
import { JOB_STAGE_COINS, JOB_STAGE_XP } from "../src/jobs.ts";

describe("rewards shared helpers", () => {
  it("defines canonical 6-action reward rules and job stage coins", () => {
    assert.equal(REWARD_MATRIX.length, 6);
    assert.equal(DAILY_XP_CAP, 250);
    assert.equal(DAILY_COIN_CAP, 50);
    assert.equal(PROOF_DAILY_LIMIT, 3);
    assert.equal(MAX_STREAK_SHIELDS, 2);

    assert.deepEqual(
      { xp: REWARD_BY_KEY.career_proof.xp, coins: REWARD_BY_KEY.career_proof.coins },
      { xp: 25, coins: 5 },
    );
    assert.deepEqual(
      { xp: REWARD_BY_KEY.job_applied.xp, coins: REWARD_BY_KEY.job_applied.coins },
      { xp: JOB_STAGE_XP.applied, coins: JOB_STAGE_COINS.applied },
    );
    assert.deepEqual(
      { xp: REWARD_BY_KEY.job_interview.xp, coins: REWARD_BY_KEY.job_interview.coins },
      { xp: JOB_STAGE_XP.interview, coins: JOB_STAGE_COINS.interview },
    );
    assert.deepEqual(
      { xp: REWARD_BY_KEY.job_offer.xp, coins: REWARD_BY_KEY.job_offer.coins },
      { xp: JOB_STAGE_XP.offer, coins: JOB_STAGE_COINS.offer },
    );
    assert.deepEqual(
      { xp: REWARD_BY_KEY.weekly_review.xp, coins: REWARD_BY_KEY.weekly_review.coins },
      { xp: 50, coins: 10 },
    );
    assert.deepEqual(
      { xp: REWARD_BY_KEY.pillar_check.xp, coins: REWARD_BY_KEY.pillar_check.coins },
      { xp: 50, coins: 10 },
    );
  });

  it("computes Asia/Kolkata (IST) calendar dates and Monday weeks across 18:30 UTC", () => {
    // 2026-12-06 is Sunday in IST until 18:29:59Z; 18:30:00Z is Monday 2026-12-07 00:00 IST.
    const beforeIstMidnight = new Date("2026-12-06T18:29:59Z");
    const atIstMidnight = new Date("2026-12-06T18:30:00Z");

    assert.equal(getIstDateIso(beforeIstMidnight), "2026-12-06");
    assert.equal(getIstDateIso(atIstMidnight), "2026-12-07");

    assert.equal(getIstWeekStartIso(beforeIstMidnight), "2026-11-30");
    assert.equal(getIstWeekStartIso(atIstMidnight), "2026-12-07");

    // Wednesday 2026-12-02 23:00 IST -> 17:30 UTC
    assert.equal(getIstWeekStartIso(new Date("2026-12-02T17:30:00Z")), "2026-11-30");
  });

  it("clamps daily XP and Coins independently against remaining headroom", () => {
    assert.deepEqual(
      clampDailyReward({
        requestedXp: 100,
        requestedCoins: 25,
        earnedXpToday: 230,
        earnedCoinsToday: 45,
      }),
      {
        awardedXp: 20,
        awardedCoins: 5,
        xpCapped: true,
        coinsCapped: true,
        dailyCapReached: true,
      },
    );

    // XP still available when Coins already hit 50/day
    assert.deepEqual(
      clampDailyReward({
        requestedXp: 25,
        requestedCoins: 5,
        earnedXpToday: 200,
        earnedCoinsToday: 50,
      }),
      {
        awardedXp: 25,
        awardedCoins: 0,
        xpCapped: false,
        coinsCapped: true,
        dailyCapReached: true,
      },
    );

    // Already at both caps -> 0 granted, cap reached
    assert.deepEqual(
      clampDailyReward({
        requestedXp: 50,
        requestedCoins: 10,
        earnedXpToday: 250,
        earnedCoinsToday: 50,
      }),
      {
        awardedXp: 0,
        awardedCoins: 0,
        xpCapped: true,
        coinsCapped: true,
        dailyCapReached: true,
      },
    );
  });

  it("exposes Coin Store catalog items with exact pricing and reserve limits", () => {
    assert.equal(STORE_ITEMS.length, 2);
    assert.deepEqual(getStoreItem("extra_resume_check"), {
      slug: "extra_resume_check",
      name: "Extra Resume Check",
      description: "One more full resume check on top of the 2 free ones each day.",
      priceCoins: 50,
      maxReserve: null,
    });
    assert.deepEqual(getStoreItem("streak_shield"), {
      slug: "streak_shield",
      name: "Streak Shield",
      description:
        "Protects your daily streak automatically if an urgent work matter stops you from logging in for a day.",
      priceCoins: 75,
      maxReserve: 2,
    });
    assert.equal(getStoreItem("unknown_item"), undefined);
  });

  it("formats transaction labels for custom reasons, new sources, and legacy prefixes", () => {
    assert.equal(
      formatTransactionLabel({ source: "career_proof", reason: "Career Proof: Launched Q3 API" }),
      "Career Proof: Launched Q3 API",
    );
    assert.equal(
      formatTransactionLabel({ source: "job_stage:applied" }),
      "Submitted job application",
    );
    assert.equal(
      formatTransactionLabel({ source: "job_stage:interview" }),
      "Reached Interview stage",
    );
    assert.equal(
      formatTransactionLabel({ source: "job_stage:offer" }),
      "Formal job offer received",
    );
    assert.equal(
      formatTransactionLabel({ source: "pillar_check:clarity" }),
      "Pillar check: Clarity",
    );
    assert.equal(
      formatTransactionLabel({ source: "store:extra_resume_check" }),
      "Coin Store: Extra Resume Check",
    );
    assert.equal(
      formatTransactionLabel({ source: "streak_shield:used" }),
      "Streak Shield protected your daily streak",
    );
    assert.equal(formatTransactionLabel({ source: "mission:Daily Reach" }), "Mission: Daily Reach");
    assert.equal(
      formatTransactionLabel({ source: "goal_mission:promo_senior_feedback:weekly:2026-11-30" }),
      "Goal action: promo senior feedback",
    );
    assert.equal(
      formatTransactionLabel({ source: "course:resume-magnet:m1" }),
      "Course progress: resume magnet",
    );
  });

  it("formats reward and daily limit feedback cleanly", () => {
    assert.deepEqual(
      formatRewardFeedback({
        actionLabel: "Career proof added",
        xpAwarded: 25,
        coinsAwarded: 5,
        dailyCapReached: false,
      }),
      {
        title: "Career proof added · +25 XP · +5 Coins",
        tone: "reward",
      },
    );
    assert.deepEqual(
      formatRewardFeedback({
        actionLabel: "Career proof added",
        xpAwarded: 0,
        coinsAwarded: 0,
        dailyCapReached: true,
      }),
      {
        title: "Career proof added",
        detail: DAILY_LIMIT_MESSAGE,
        tone: "cap",
      },
    );
  });
});
