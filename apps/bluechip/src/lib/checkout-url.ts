import { useEffect, useState } from "react";

export const CHECKOUT_BASE_URL =
  "https://learn.bluechipcircle.net/web/checkout/6995ea87f1f0f39f2e4f765c?purchaseNow=true";

const PASSTHROUGH_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "fbclid",
];

export function buildCheckoutUrl(search: string): string {
  if (!search) return CHECKOUT_BASE_URL;
  const incoming = new URLSearchParams(search);
  const url = new URL(CHECKOUT_BASE_URL);
  for (const key of PASSTHROUGH_KEYS) {
    const value = incoming.get(key);
    if (value) url.searchParams.set(key, value);
  }
  return url.toString();
}

export function useCheckoutUrl(): string {
  const [url, setUrl] = useState<string>(CHECKOUT_BASE_URL);
  useEffect(() => {
    setUrl(buildCheckoutUrl(window.location.search));
  }, []);
  return url;
}
