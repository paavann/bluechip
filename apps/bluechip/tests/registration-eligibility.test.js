import { describe, expect, test } from "bun:test";
import { isEligibleForRegistration, registrationEligibilityQuestion } from "../src/lib/registration-schema";

describe("registration work-status eligibility", () => {
  test("currently working visitors can continue", () => {
    expect(isEligibleForRegistration(registrationEligibilityQuestion.options[0])).toBe(true);
  });

  test("job seekers do not continue to the registration questions", () => {
    expect(isEligibleForRegistration(registrationEligibilityQuestion.options[1])).toBe(false);
  });
});