import logoImg from "@/assets/logo.jpg";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  /** Visual size preset of the lotus emblem container */
  size?: "sm" | "md" | "lg";
  /** Optional small uppercase eyebrow below the wordmark (e.g., "Member Portal") */
  subtitle?: string;
  /** Render emblem only without adjacent text lockup */
  iconOnly?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<BrandLogoProps["size"]>, { box: string; radius: string }> = {
  sm: { box: "size-8", radius: "rounded-lg" },
  md: { box: "size-10", radius: "rounded-lg" },
  lg: { box: "size-11", radius: "rounded-xl" },
};

/**
 * Shared BlueChip brand lockup displaying the lotus emblem from logo.jpg
 * alongside the executive serif wordmark.
 */
export function BrandLogo({
  size = "md",
  subtitle,
  iconOnly = false,
  className,
}: BrandLogoProps) {
  const { box, radius } = SIZE_CLASSES[size];

  return (
    <div className={cn("flex items-center gap-3 min-w-0", className)}>
      <div
        aria-hidden={iconOnly ? undefined : true}
        className={cn(
          "shrink-0 border border-gold/45 bg-white overflow-hidden relative shadow-sm",
          box,
          radius,
        )}
      >
        <img
          src={logoImg}
          alt={iconOnly ? "BlueChip CareerOS" : ""}
          width={1024}
          height={1024}
          className="pointer-events-none select-none absolute left-1/2 top-[-24%] h-auto w-[166%] max-w-none -translate-x-1/2 [clip-path:inset(0_0_33%_0)]"
        />
      </div>

      {!iconOnly && (
        <div className="min-w-0">
          <div className="font-display text-lg font-semibold tracking-tight text-foreground leading-tight truncate">
            BlueChip CareerOS
            <span className="font-sans text-[10px] font-medium text-gold/85 align-top ml-0.5">
              ™
            </span>
          </div>
          {subtitle && (
            <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold/90 mt-0.5 truncate">
              {subtitle}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
