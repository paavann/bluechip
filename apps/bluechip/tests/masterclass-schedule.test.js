import { describe, expect, test } from "bun:test";
import { getNextMasterclass } from "../src/lib/masterclass-schedule";

describe("masterclass date switches at 3 PM IST", () => {
  test("regular Thursday stays until 3 PM and then switches to Monday", () => {
    expect(getNextMasterclass(Date.parse("2026-10-29T14:59:59.999+05:30")).utcMs)
      .toBe(Date.parse("2026-10-29T19:30:00+05:30"));
    expect(getNextMasterclass(Date.parse("2026-10-29T15:00:00+05:30")).utcMs)
      .toBe(Date.parse("2026-11-02T19:30:00+05:30"));
  });
  test("regular Monday switches to Thursday at exactly 3 PM IST", () => {
    expect(getNextMasterclass(Date.parse("2026-11-02T14:59:59.999+05:30")).utcMs)
      .toBe(Date.parse("2026-11-02T19:30:00+05:30"));
    expect(getNextMasterclass(Date.parse("2026-11-02T15:00:00+05:30")).utcMs)
      .toBe(Date.parse("2026-11-05T19:30:00+05:30"));
  });
  test("3 PM flip happens two hours earlier than the old 5 PM flip", () => {
    // At 4 PM IST on a session day the next session is already shown.
    expect(getNextMasterclass(Date.parse("2026-11-05T16:00:00+05:30")).utcMs)
      .toBe(Date.parse("2026-11-09T19:30:00+05:30"));
  });
});
