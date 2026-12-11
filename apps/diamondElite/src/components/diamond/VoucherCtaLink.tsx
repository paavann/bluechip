import type { ReactNode } from "react";
import { resolveVoucherFormUrl, trackDiamondEvent } from "@/components/diamond/actions";
import { settings } from "@/content";

/**
 * External CTA link routing users to the Diamond Elite voucher Google Form
 * while preserving native link semantics and conversion tracking.
 */
export function VoucherCtaLink({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const href = resolveVoucherFormUrl(settings.voucherFormUrl);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackDiamondEvent("VoucherCTAClick")}
      className={className}
    >
      {children}
      <span className="sr-only"> (opens Google Form in a new tab)</span>
    </a>
  );
}
