import { useEffect, useState } from "react";
import {
  buildChromeIntentUrl,
  detectBrowserEnv,
  type BrowserEnv,
} from "@/lib/in-app-browser";

const ESCAPE_FLAG = "bc-chrome-escape";

// Memoised so every component on the page agrees on whether Chrome is already
// being handed the page — the redirect itself must only ever fire once.
let escapeOutcome: boolean | null = null;

function escapeToChrome(env: BrowserEnv): boolean {
  if (escapeOutcome !== null) return escapeOutcome;

  if (!env.isInApp || !env.isAndroid) {
    escapeOutcome = false;
    return false;
  }

  let alreadyTried = false;
  try {
    alreadyTried = sessionStorage.getItem(ESCAPE_FLAG) === "1";
    sessionStorage.setItem(ESCAPE_FLAG, "1");
  } catch {
    // Private mode / storage blocked — the memo above still stops repeat jumps.
  }

  const intent = alreadyTried ? null : buildChromeIntentUrl(window.location.href);
  if (!intent) {
    escapeOutcome = false;
    return false;
  }

  escapeOutcome = true;
  window.location.href = intent;
  return true;
}

/**
 * Detects the Facebook / Instagram in-app browser on the client.
 *
 * On Android, in-app browsers can be handed straight to Chrome with an
 * `intent://` URL, so we do that once per page load (a sessionStorage flag
 * stops a failed hand-off from looping). On iOS Apple blocks that silently,
 * so callers show a manual "open in external browser" hint instead.
 */
export function useBrowserEnv() {
  const [state, setState] = useState<{
    env: BrowserEnv | null;
    escapedToChrome: boolean;
  }>({ env: null, escapedToChrome: false });

  useEffect(() => {
    const env = detectBrowserEnv(navigator.userAgent);
    setState({ env, escapedToChrome: escapeToChrome(env) });
  }, []);

  return { env: state.env, ready: state.env !== null, escapedToChrome: state.escapedToChrome };
}
