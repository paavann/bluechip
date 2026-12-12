declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

export const DIAMOND_CTA_LABEL = "Claim My Diamond Showcase Voucher";

export function trackDiamondEvent(event: string): void {
  window.fbq?.("trackCustom", event);
}

export function scrollToSection(selector: string, trackingEvent?: string): void {
  if (trackingEvent) {
    trackDiamondEvent(trackingEvent);
  }
  document.querySelector(selector)?.scrollIntoView({ behavior: "smooth" });
}

const DEFAULT_VOUCHER_FORM_URL = "https://docs.google.com/forms/";

/**
 * Validates external voucher Google Form URLs against http/https protocols,
 * falling back safely to Google Forms if blank or unsafe.
 */
export function resolveVoucherFormUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return DEFAULT_VOUCHER_FORM_URL;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
  } catch {
    // Fall through to safe default when URL parsing fails.
  }

  return DEFAULT_VOUCHER_FORM_URL;
}

export type ResolvedVideoEmbed =
  | {
      kind: "youtube";
      videoId: string;
      embedUrl: string;
      posterUrl: string;
      fallbackPosterUrl: string;
    }
  | {
      kind: "iframe";
      embedUrl: string;
    };

const YOUTUBE_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;

/**
 * Normalizes supported video links (including youtu.be and youtube.com watch/shorts URLs)
 * into a privacy-enhanced embeddable URL. Returns null for empty or invalid URLs.
 */
export function resolveVideoEmbed(rawUrl: string): ResolvedVideoEmbed | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return null;
  }

  const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
  let youtubeId: string | null = null;

  if (host === "youtu.be") {
    youtubeId = parsed.pathname.split("/").filter(Boolean)[0] ?? null;
  } else if (
    host === "youtube.com" ||
    host === "m.youtube.com" ||
    host === "youtube-nocookie.com"
  ) {
    const segments = parsed.pathname.split("/").filter(Boolean);
    if (segments[0] === "watch") {
      youtubeId = parsed.searchParams.get("v");
    } else if (segments[0] === "embed" || segments[0] === "shorts" || segments[0] === "live") {
      youtubeId = segments[1] ?? null;
    }
  }

  if (youtubeId && YOUTUBE_ID_PATTERN.test(youtubeId)) {
    return {
      kind: "youtube",
      videoId: youtubeId,
      embedUrl: `https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0`,
      posterUrl: `https://i.ytimg.com/vi/${youtubeId}/maxresdefault.jpg`,
      fallbackPosterUrl: `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`,
    };
  }

  return {
    kind: "iframe",
    embedUrl: parsed.toString(),
  };
}
