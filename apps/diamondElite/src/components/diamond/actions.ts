declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

export const DIAMOND_CTA_LABEL = "Claim Your Diamond Voucher";

export function trackDiamondEvent(event: string): void {
  window.fbq?.("trackCustom", event);
}

export function scrollToSection(selector: string, trackingEvent?: string): void {
  if (trackingEvent) {
    trackDiamondEvent(trackingEvent);
  }
  document.querySelector(selector)?.scrollIntoView({ behavior: "smooth" });
}

export function scrollToVoucher(): void {
  scrollToSection("#voucher", "VoucherCTAClick");
}
