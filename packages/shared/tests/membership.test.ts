import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  computeExpiryIsoFromPreset,
  dateInputToEndOfIstIso,
  isValidEmail,
  MEMBERSHIP_ERROR_CODES,
  normalizeEmail,
  parseMembershipLockReason,
  resolveEffectiveMembershipStatus,
  toIstDateInputValue,
} from "../src/membership.ts";

describe("membership shared helpers", () => {
  it("normalizes and validates emails cleanly", () => {
    assert.equal(normalizeEmail("  Alice.Smith@Example.COM \n"), "alice.smith@example.com");
    assert.equal(isValidEmail("  user+tag@company.co.in "), true);
    assert.equal(isValidEmail("not-an-email"), false);
    assert.equal(isValidEmail("bad..dots@example.com"), false);
    assert.equal(isValidEmail("user@-bad.com"), false);
  });

  it("evaluates effective status against end-of-access timestamps", () => {
    const now = new Date("2026-12-02T12:00:00Z");
    assert.equal(
      resolveEffectiveMembershipStatus({ status: "paused", expires_at: "2027-01-01T00:00:00Z" }, now),
      "paused",
    );
    assert.equal(
      resolveEffectiveMembershipStatus({ status: "active", expires_at: "2026-12-02T12:00:00Z" }, now),
      "expired",
    );
    assert.equal(
      resolveEffectiveMembershipStatus({ status: "active", expires_at: "2026-12-02T18:29:59Z" }, now),
      "active",
    );
    assert.equal(resolveEffectiveMembershipStatus({ status: "active", expires_at: null }, now), "active");
  });

  it("computes end-of-day IST presets and date conversions accurately", () => {
    const base = new Date("2026-08-31T20:00:00Z"); // 2026-09-01 01:30 IST
    assert.equal(toIstDateInputValue(base.toISOString()), "2026-09-01");
    assert.equal(computeExpiryIsoFromPreset("none", base), null);
    assert.equal(computeExpiryIsoFromPreset("90d", base), "2026-11-30T23:59:59+05:30");
    assert.equal(computeExpiryIsoFromPreset("6m", base), "2027-03-01T23:59:59+05:30");
    assert.equal(computeExpiryIsoFromPreset("1y", base), "2027-09-01T23:59:59+05:30");
    assert.equal(dateInputToEndOfIstIso("2026-12-31"), "2026-12-31T23:59:59+05:30");
    assert.throws(() => dateInputToEndOfIstIso("2026-02-30"));
  });

  it("parses lock reason markers from thrown errors", () => {
    assert.equal(parseMembershipLockReason(new Error(MEMBERSHIP_ERROR_CODES.PAUSED)), "paused");
    assert.equal(parseMembershipLockReason(new Error(`Wrapped: ${MEMBERSHIP_ERROR_CODES.EXPIRED}`)), "expired");
    assert.equal(parseMembershipLockReason(new Error("Other error")), null);
  });
});
