import { describe, expect, test } from "bun:test";
import { registrationSchema } from "../src/lib/registration-schema";
import { buildZaptickContact, sendZaptickContact } from "../src/lib/zaptick.server";

const registration = {
  name: "Integration Test", email: "test@example.com", phone: "+1 (202) 555-0199",
  currentLevel: "Team Lead / Manager", experience: "5–10 years", compensation: "₹15–30L",
  motivation: "I want to move faster into my next role", timeline: "Within 3 months",
  submissionId: "ac246897-927f-48de-adea-a19dc0daac70", website: "", attribution: { utm_source: "test" },
};

describe("Zaptick registration contract", () => {
  test("uses E.164 phone", () => {
    expect(registrationSchema.parse(registration).phone).toBe("+12025550199");
  });
  test("normalizes local India numbers", () => {
    expect(registrationSchema.parse({ ...registration, phone: "9876543210" }).phone).toBe("+919876543210");
  });
  test("always upserts contacts", () => {
    expect(buildZaptickContact(registrationSchema.parse(registration), "2026-10-18T05:30:00Z").upsert).toBe(true);
  });
  test("uses routing prefix tags", () => {
    expect(buildZaptickContact(registrationSchema.parse(registration), "2026-10-18T05:30:00Z").tags).toEqual([
      "lovable-lead", "Source: BlueChip Masterclass Landing Page", "Persona: Team Lead / Manager",
    ]);
  });
  test("sends every extra answer in customFields, not template variables", () => {
    const payload = buildZaptickContact(registrationSchema.parse(registration), "2026-10-18T05:30:00Z");
    expect(payload.customFields).toEqual({
      currentLevel: "Team Lead / Manager", experience: "5–10 years", compensation: "₹15–30L",
      motivation: "I want to move faster into my next role", timeline: "Within 3 months",
      sessionAt: "2026-10-18T05:30:00Z", page: "BlueChip Career Reset Masterclass", utm_source: "test",
    });
    expect(payload).not.toHaveProperty("variables");
  });
  test("provider failures are not confirmed and return provider messages", async () => {
    const originalFetch = globalThis.fetch;
    const oldKey = process.env["ZAPTICK_API_KEY"];
    process.env["ZAPTICK_API_KEY"] = "test-only-not-a-credential";
    globalThis.fetch = (() => Promise.resolve(Response.json({ error: "Invalid phone" }, { status: 400 })));
    try {
      expect(await sendZaptickContact(registrationSchema.parse(registration), "2026-10-18T05:30:00Z")).toEqual({ ok: false, message: "Invalid phone" });
    } finally {
      globalThis.fetch = originalFetch;
      if (oldKey === undefined) delete process.env["ZAPTICK_API_KEY"];
      else process.env["ZAPTICK_API_KEY"] = oldKey;
    }
  });
});