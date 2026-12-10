import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader, getRequestUrl, setResponseHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { requiresConsent, PIXEL_ID } from "./advertising";

function verifyOrigin() {
  const origin = getRequestHeader("origin");
  if (origin && origin !== getRequestUrl().origin) throw new Error("Invalid request origin");
  setResponseHeader("cache-control", "no-store");
}
export const getAdvertisingStatus = createServerFn({ method: "GET" }).handler(async () => {
  verifyOrigin();
  const country = getRequestHeader("cf-ipcountry")?.toUpperCase();
  return { country: country ?? null };
});
export const sendAdvertisingEvent = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => z.object({ name: z.enum(["PageView", "Lead"]), id: z.string().uuid(), path: z.string().max(500), fbp: z.string().max(200).optional(), fbc: z.string().max(500).optional() }).strict().parse(input))
  .handler(async ({ data }) => {
    verifyOrigin();
    const country = getRequestHeader("cf-ipcountry")?.toUpperCase();
    if (requiresConsent(country) || getRequestHeader("sec-gpc") === "1") return { sent: false, reason: "consent" };
    const url = new URL(data.path, getRequestUrl().origin);
    if (url.origin !== getRequestUrl().origin || !data.path.startsWith("/") || data.path.startsWith("//")) throw new Error("Invalid page address");
    url.search = ""; url.hash = "";
    const token = process.env['META_CAPI_ACCESS_TOKEN'];
    if (!token) return { sent: false, reason: "configuration" };
    const ip = getRequestHeader("cf-connecting-ip");
    const agent = getRequestHeader("user-agent");
    if (!ip || !agent) return { sent: false, reason: "request_metadata" };
    const userData = { client_ip_address: ip, client_user_agent: agent, fbp: data.fbp, fbc: data.fbc };
    const response = await fetch(`https://graph.facebook.com/v26.0/${PIXEL_ID}/events`, {
      method: "POST", headers: { "content-type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ data: [{ event_name: data.name, event_id: data.id, event_time: Math.floor(Date.now() / 1000), action_source: "website", event_source_url: url.href, user_data: userData }], ...(process.env['META_CAPI_TEST_EVENT_CODE'] ? { test_event_code: process.env['META_CAPI_TEST_EVENT_CODE'] } : {}) }),
      signal: AbortSignal.timeout(8000),
    });
    const result = await response.json() as { events_received?: number; error?: { code?: number; message?: string } };
    if (!response.ok) {
      // Never log raw provider payloads or credentials.
      console.error("Meta CAPI request failed", { status: response.status, code: result.error?.code });
      return { sent: false, reason: "meta_rejected" };
    }
    return { sent: result.events_received === 1, reason: "processed" };
  });
