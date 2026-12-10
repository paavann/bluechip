// Facebook / Instagram in-app browser detection + Chrome "escape" helpers.
// These read navigator.userAgent and window.location, so only call them from
// the browser (inside useEffect or an event handler), never during SSR.

// FB_IAB = Android in-app browser, FBAV/FBAN = Facebook in-app (Android/iOS),
// FBIOS = Facebook in-app iOS, Instagram = Instagram in-app browser.
const IN_APP_UA = /FB_IAB|FBAV|FBAN|FBIOS|Instagram/i;

export interface BrowserEnv {
  /** Visitor is inside the Facebook or Instagram in-app browser. */
  isInApp: boolean;
  isIOS: boolean;
  isAndroid: boolean;
}

export function detectBrowserEnv(userAgent: string): BrowserEnv {
  return {
    isInApp: IN_APP_UA.test(userAgent),
    isIOS: /iPhone|iPad|iPod/i.test(userAgent),
    isAndroid: /Android/i.test(userAgent),
  };
}

/**
 * Builds an Android `intent://` URL that hands the current page to Chrome,
 * escaping the Facebook/Instagram in-app browser. If Chrome isn't installed
 * the system opens `fallbackUrl` instead, so the visitor is never stranded.
 */
export function buildChromeIntentUrl(targetUrl: string): string | null {
  try {
    const url = new URL(targetUrl);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    const path = `${url.host}${url.pathname}${url.search}${url.hash}`;
    const fallback = encodeURIComponent(targetUrl);
    return `intent://${path}#Intent;scheme=${url.protocol.replace(
      ":",
      "",
    )};package=com.android.chrome;S.browser_fallback_url=${fallback};end`;
  } catch {
    return null;
  }
}
