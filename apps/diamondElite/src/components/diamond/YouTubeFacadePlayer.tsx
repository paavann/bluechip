import { Play } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import type { ResolvedVideoEmbed } from "./actions";

export type YouTubeEmbed = Extract<ResolvedVideoEmbed, { kind: "youtube" }>;

interface YouTubeFacadePlayerProps {
  embed: YouTubeEmbed;
  iframeTitle: string;
  playAriaLabel: string;
  onPlay?: () => void;
  posterAlt?: string;
  playBadgeSize?: "md" | "lg";
  children?: ReactNode;
}

/**
 * Renders a privacy-preserving click-to-play YouTube facade using youtube-nocookie.com
 * with lazy thumbnail loading, hqdefault fallback, and keyboard focus handoff on play.
 */
export function YouTubeFacadePlayer({
  embed,
  iframeTitle,
  playAriaLabel,
  onPlay,
  posterAlt = "",
  playBadgeSize = "lg",
  children,
}: YouTubeFacadePlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [posterSrc, setPosterSrc] = useState<string | null>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (isPlaying) {
      iframeRef.current?.focus({ preventScroll: true });
    }
  }, [isPlaying]);

  if (isPlaying) {
    return (
      <div className="aspect-video w-full overflow-hidden rounded-2xl border border-gold/30 bg-emerald-deep">
        <iframe
          ref={iframeRef}
          tabIndex={-1}
          src={embed.embedUrl}
          title={iframeTitle}
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          className="block h-full w-full border-0"
        />
      </div>
    );
  }

  const badgeSizeClasses = playBadgeSize === "lg" ? "h-16 w-16" : "h-14 w-14";
  const iconSizeClasses = playBadgeSize === "lg" ? "h-6 w-6" : "h-5 w-5";

  return (
    <button
      type="button"
      onClick={() => {
        onPlay?.();
        setIsPlaying(true);
      }}
      aria-label={playAriaLabel}
      className="group relative flex aspect-video w-full cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border border-gold/30 bg-emerald-deep text-center transition hover:border-gold/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
    >
      <img
        src={posterSrc ?? embed.posterUrl}
        alt={posterAlt}
        width={1280}
        height={720}
        loading="lazy"
        decoding="async"
        onError={() => {
          if (posterSrc !== embed.fallbackPosterUrl) {
            setPosterSrc(embed.fallbackPosterUrl);
          }
        }}
        className="absolute inset-0 block h-full w-full object-cover motion-safe:transition motion-safe:duration-500 motion-safe:group-hover:scale-[1.02]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 block bg-gradient-to-t from-emerald-deep/90 via-emerald-deep/45 to-emerald-deep/30 transition duration-300 group-hover:via-emerald-deep/35"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 block stage-vignette"
      />

      <span className="relative z-10 flex flex-col items-center px-6">
        <span
          className={`amber-tile flex ${badgeSizeClasses} items-center justify-center rounded-full shadow-2xl motion-safe:transition motion-safe:duration-300 motion-safe:group-hover:scale-105`}
        >
          <Play
            className={`${iconSizeClasses} translate-x-0.5`}
            fill="currentColor"
            aria-hidden="true"
          />
        </span>
        {children}
      </span>
    </button>
  );
}
