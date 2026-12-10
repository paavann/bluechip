import { useEffect, useRef, useState } from "react";
import { useLocation } from "@tanstack/react-router";
import { PIXEL_ID, requiresConsent } from "@/lib/advertising";
import { getAdvertisingStatus, sendAdvertisingEvent } from "@/lib/advertising.functions";

type Pixel = ((...args: unknown[]) => void) & { queue?: unknown[][]; callMethod?: (...args: unknown[]) => void; loaded?: boolean; version?: string; push?: Pixel };
declare global { interface Window { fbq?: Pixel; _fbq?: Pixel } }
function pixel() {
  if (window.fbq) return window.fbq;
  const fbq: Pixel = (...args: unknown[]) => { if (fbq.callMethod) fbq.callMethod(...args); else fbq.queue?.push(args); };
  fbq.queue = []; fbq.loaded = true; fbq.version = "2.0"; fbq.push = fbq;
  window.fbq = fbq; window._fbq = fbq;
  const script = document.createElement("script"); script.async = true; script.src = "https://connect.facebook.net/en_US/fbevents.js"; document.head.appendChild(script);
  fbq("init", PIXEL_ID); return fbq;
}
function cookie(name: string) { return document.cookie.split("; ").find(part => part.startsWith(`${name}=`))?.slice(name.length + 1); }
function optedOut() { return (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true; }

// Region permission resolved by AdvertisingTracking; Lead is blocked until known.
let trackingAllowed = false;
function send(name: "PageView" | "Lead") {
  const id = crypto.randomUUID();
  pixel()("track", name, {}, { eventID: id });
  void sendAdvertisingEvent({ data: { name, id, path: window.location.pathname, fbp: cookie("_fbp"), fbc: cookie("_fbc") } }).catch(() => console.warn("Server advertising event unavailable"));
}
/** Fire Lead only after a successful registration submission. */
export function trackLead() {
  if (!trackingAllowed || optedOut()) return;
  send("Lead");
}

// India-only campaigns: no consent banner. Tracking runs where consent is not
// legally required and stays blocked in consent-required or unknown regions.
export function AdvertisingTracking() {
  const location = useLocation();
  const [allowed, setAllowed] = useState(false);
  const [ready, setReady] = useState(false);
  const visit = useRef({ key: "", handled: false });
  const enabled = ready && allowed && !optedOutSafe();

  useEffect(() => {
    let active = true;
    async function refresh() {
      try {
        const status = await getAdvertisingStatus();
        let country = status.country;
        if (!country) {
          try { const response = await fetch("/cdn-cgi/trace", { signal: AbortSignal.timeout(2000) }); if (response.ok) country = (await response.text()).match(/^loc=([A-Z]{2})$/m)?.[1] ?? null; } catch { /* Unknown regions stay blocked. */ }
        }
        if (!active) return;
        const ok = !requiresConsent(country ?? undefined);
        trackingAllowed = ok;
        setAllowed(ok); setReady(true);
      } catch { if (active) setReady(false); }
    }
    void refresh();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const key = location.href;
    if (visit.current.key !== key) visit.current = { key, handled: false };
    if (!ready || visit.current.handled) return;
    visit.current.handled = true;
    if (!enabled) return; // Never replay visits blocked in consent regions.
    send("PageView");
  }, [location.href, enabled, ready]);

  return null;
}
function optedOutSafe() { return typeof navigator !== "undefined" && optedOut(); }
