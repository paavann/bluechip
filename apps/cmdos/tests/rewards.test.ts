import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildDailyRewardStatus,
  mapGrantRewardRow,
  mapStorePurchaseRow,
  normalizeTransactionRows,
} from "../src/lib/rewards-helpers.ts";

describe("cmdos reward helper functions", () => {
  it("computes remaining daily XP and Coin headroom and detects cap", () => {
    const status = buildDailyRewardStatus(
      [
        { amount: 100, coins_delta: 25 },
        { amount: 150, coins_delta: 25 },
      ],
      2,
      new Date("2026-12-03T18:30:00Z"), // 2026-12-04 00:00 IST
    );

    assert.equal(status.istDate, "2026-12-04");
    assert.equal(status.xpEarnedToday, 250);
    assert.equal(status.coinsEarnedToday, 50);
    assert.equal(status.xpRemaining, 0);
    assert.equal(status.coinsRemaining, 0);
    assert.equal(status.proofsRewardedToday, 2);
    assert.equal(status.dailyCapReached, true);
  });

  it("maps RPC reward and purchase rows safely", () => {
    const reward = mapGrantRewardRow({
      awarded_xp: 20,
      awarded_coins: 5,
      xp_capped: true,
      coins_capped: true,
      daily_cap_reached: true,
      daily_xp_used: 250,
      daily_coins_used: 50,
      already_claimed: false,
      action_limit_reached: false,
      new_xp: 520,
      new_level: 2,
      new_coins: 80,
      new_streak: 4,
      shield_used: false,
    });
    assert.equal(reward.awardedXp, 20);
    assert.equal(reward.dailyCapReached, true);
    assert.equal(reward.newLevel, 2);

    const purchase = mapStorePurchaseRow({
      ok: true,
      item_slug: "streak_shield",
      coins_spent: 75,
      new_coins: 5,
      streak_shields: 1,
      extra_resume_checks: 0,
    });
    assert.equal(purchase.itemSlug, "streak_shield");
    assert.equal(purchase.coinsSpent, 75);
    assert.equal(purchase.streakShields, 1);
  });

  it("normalizes transaction history rows with readable display labels", () => {
    const rows = normalizeTransactionRows([
      {
        id: "t1",
        amount: 0,
        coins_delta: -75,
        event_kind: "spend",
        source: "store:streak_shield",
        reason: "Coin Store: Streak Shield",
        ist_date: "2026-12-03",
        created_at: "2026-12-03T06:00:00Z",
      },
      {
        id: "t2",
        amount: 30,
        coins_delta: 0,
        event_kind: "legacy",
        source: "job_stage:applied",
        reason: null,
        ist_date: "2026-12-02",
        created_at: "2026-12-02T10:00:00Z",
      },
    ]);

    assert.equal(rows[0]?.displayLabel, "Coin Store: Streak Shield");
    assert.equal(rows[0]?.coins_delta, -75);
    assert.equal(rows[1]?.event_kind, "legacy");
    assert.equal(rows[1]?.displayLabel, "Submitted job application");
  });
});
