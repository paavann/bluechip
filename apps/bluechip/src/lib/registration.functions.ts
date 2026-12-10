import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader, getRequestUrl, setResponseHeader } from "@tanstack/react-start/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { registrationSchema } from "./registration-schema";
import { getNextMasterclass } from "./masterclass-schedule";

export const submitRegistration = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => registrationSchema.parse(input))
  .handler(async ({ data }) => {
    setResponseHeader("cache-control", "no-store");
    const origin = getRequestHeader("origin");
    const requestOrigin = getRequestUrl().origin;
    const isAllowedOrigin = (value: string) => {
      try {
        const host = new URL(value).hostname;
        return host === new URL(requestOrigin).hostname
          || host === "bluechipcircle.net"
          || host === "www.bluechipcircle.net";
      } catch {
        return false;
      }
    };
    if (!origin || !isAllowedOrigin(origin)) throw new Error("Invalid request origin");
    const ip = getRequestHeader("cf-connecting-ip") ?? getRequestHeader("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
    const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ip));
    const hash = Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, "0")).join("");
    // Public, write-only registration: validate the origin and payload before privileged access.
    // No registrant data is returned and the database enforces an atomic hourly rate limit.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const client: SupabaseClient = supabaseAdmin;
    const sessionAt = new Date(getNextMasterclass().utcMs).toISOString();
    const { data: saved, error } = await client.rpc("submit_masterclass_registration", {
      p_data: data, p_hash: hash, p_session_at: sessionAt,
    });
    if (error) {
      console.error("Registration could not be saved", { code: error.code });
      return { success: false, message: "We couldn't save your registration. Please try again." };
    }
    if (saved !== true) return { success: false, message: "Too many registration attempts. Please try again in an hour." };
    const { sendZaptickContact } = await import("./zaptick.server");
    const sent = await sendZaptickContact(data, sessionAt);
    if (!sent.ok) return { success: false, message: sent.message };
    return { success: true, message: "Registration confirmed" };
  });