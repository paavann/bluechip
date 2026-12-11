import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "./utils";

/**
 * Crisp ivory pill badge matching the signature BlueChip mark,
 * featuring deep emerald lettering and a warm amber-gold four-point sparkle over the "i".
 */
export function BlueChipLogo({
  subtitle = "Career OS™",
  className,
}: {
  subtitle?: string;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-3", className)}>
      <span className="relative inline-flex items-center rounded-lg bg-ivory px-3 py-1.5 shadow-sm ring-1 ring-black/10">
        <span className="font-sans text-[15px] font-extrabold tracking-tight text-ivory-foreground leading-none">
          BlueCh
          <span className="relative inline-block">
            i
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              className="pointer-events-none absolute -top-1.5 -right-1 h-3 w-3 text-gold"
              fill="currentColor"
            >
              <path d="M8 0L9.8 6.2L16 8L9.8 9.8L8 16L6.2 9.8L0 8L6.2 6.2L8 0Z" />
            </svg>
          </span>
          p
        </span>
      </span>
      {subtitle && (
        <span className="hidden sm:inline-block text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
          {subtitle}
        </span>
      )}
    </span>
  );
}

/**
 * Editorial flanked eyebrow (`— LABEL —`) with burnished gold hairline rules.
 */
export function FlankedEyebrow({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "inline-flex items-center justify-center gap-3 text-[11px] font-semibold uppercase tracking-[0.26em] text-soft",
        className,
      )}
    >
      <span aria-hidden="true" className="h-px w-7 bg-gold/55" />
      <span>{children}</span>
      <span aria-hidden="true" className="h-px w-7 bg-gold/55" />
    </div>
  );
}

/**
 * Tactile amber-ochre rounded tile with bold deep-emerald slab-serif glyph.
 */
export function LetterTile({
  letter,
  size = "md",
  className,
}: {
  letter: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const sizes = {
    sm: "h-10 w-10 rounded-xl text-xl",
    md: "h-14 w-14 rounded-2xl text-3xl",
    lg: "h-20 w-20 sm:h-24 sm:w-24 rounded-2xl text-4xl sm:text-5xl",
  }[size];

  return (
    <div
      aria-hidden="true"
      className={cn(
        "amber-tile inline-flex shrink-0 items-center justify-center font-slab font-extrabold leading-none select-none",
        sizes,
        className,
      )}
    >
      {letter}
    </div>
  );
}

/**
 * Signature transformation bridge (`[ Left Pill ] -> [ Right Highlight Pill ]`).
 */
export function PositioningBridge({
  from,
  toPrefix,
  toEmphasis,
  className,
  compact = false,
}: {
  from: string;
  toPrefix?: string;
  toEmphasis: string;
  className?: string;
  compact?: boolean;
}) {
  return (
    <div
      className={cn("inline-flex flex-wrap items-center justify-center gap-3 sm:gap-4", className)}
    >
      <span
        className={cn(
          "pill-emerald-outline inline-flex items-center rounded-full font-display font-medium",
          compact ? "px-4 py-1.5 text-sm" : "px-5 py-2.5 text-base sm:text-lg",
        )}
      >
        {from}
      </span>
      <ArrowRight
        aria-hidden="true"
        className={cn("shrink-0 text-gold", compact ? "h-4 w-4" : "h-5 w-5")}
      />
      <span
        className={cn(
          "pill-ivory inline-flex items-center gap-1.5 rounded-full font-display font-bold",
          compact ? "px-4 py-1.5 text-sm" : "px-6 py-2.5 text-base sm:text-lg",
        )}
      >
        {toPrefix && <span>{toPrefix}</span>}
        <span className="font-slab uppercase tracking-wide">{toEmphasis}</span>
      </span>
    </div>
  );
}

/** Shared Heritage Emerald 404 fallback card for route boundaries. */
export function BrandNotFoundCard({ action }: { action?: ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 text-foreground">
      <div className="max-w-md rounded-3xl emerald-card-elevated p-8 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">404</p>
        <h1 className="mt-3 font-display text-4xl font-bold text-ivory">Page not found</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <div className="mt-7">
          {action ?? (
            <a
              href="/"
              className="inline-flex min-h-11 items-center justify-center rounded-full pill-ivory px-6 py-2.5 text-sm font-semibold transition-transform hover:scale-[1.02]"
            >
              Go home
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

/** Shared Heritage Emerald error fallback card for root route boundaries. */
export function BrandErrorCard({
  onRetry,
  homeHref = "/",
}: {
  onRetry: () => void;
  homeHref?: string;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 text-foreground">
      <div className="max-w-md rounded-3xl emerald-card-elevated p-8 text-center">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-ivory">
          This page didn&apos;t load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex min-h-11 items-center justify-center rounded-full pill-ivory px-5 py-2.5 text-sm font-semibold transition-transform hover:scale-[1.02]"
          >
            Try again
          </button>
          <a
            href={homeHref}
            className="inline-flex min-h-11 items-center justify-center rounded-full pill-emerald-outline px-5 py-2.5 text-sm font-medium transition-colors hover:bg-white/10"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}
