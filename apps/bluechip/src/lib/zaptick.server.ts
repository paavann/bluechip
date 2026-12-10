import type { z } from "zod";
import type { registrationSchema } from "./registration-schema";

type Registration = z.infer<typeof registrationSchema>;

export function buildZaptickContact(data: Registration, sessionAt: string) {
  return {
    name: data.name,
    phone: data.phone,
    email: data.email,
    tags: ["lovable-lead", "Source: BlueChip Masterclass Landing Page", `Persona: ${data.currentLevel}`],
    customFields: {
      currentLevel: data.currentLevel,
      experience: data.experience,
      compensation: data.compensation,
      motivation: data.motivation,
      timeline: data.timeline,
      sessionAt,
      page: "BlueChip Career Reset Masterclass",
      ...data.attribution,
    },
    upsert: true,
  };
}

export async function sendZaptickContact(data: Registration, sessionAt: string): Promise<{ ok: true } | { ok: false; message: string }> {
  const key = process.env["ZAPTICK_API_KEY"];
  if (!key) {
    console.error("Zaptick key missing");
    return { ok: false, message: "We couldn't complete your registration. Please try again." };
  }
  try {
    const response = await fetch("https://zaptick.io/api/contacts", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-API-Key": key },
      body: JSON.stringify(buildZaptickContact(data, sessionAt)),
      signal: AbortSignal.timeout(20000),
    });
    if (response.ok) return { ok: true };
    const body = await response.json().catch(() => null) as { message?: unknown; error?: unknown } | null;
    const raw = typeof body?.message === "string" ? body.message : typeof body?.error === "string" ? body.error : "";
    console.error("Zaptick contact failed", { status: response.status });
    return { ok: false, message: raw ? raw.slice(0, 200) : "We couldn't complete your registration. Please try again." };
  } catch (error) {
    console.error("Zaptick contact request failed", { kind: error instanceof Error ? error.name : "UnknownError" });
    return { ok: false, message: "We couldn't complete your registration. Please try again." };
  }
}