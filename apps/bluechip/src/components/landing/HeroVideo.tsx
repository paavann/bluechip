import { useState } from "react";
import { Play } from "lucide-react";
import { FlankedEyebrow } from "@/components/brand/BrandPrimitives";

const HERO_VIDEO_ID = "iwMRYE4JqiM";
const HERO_VIDEO_THUMB_PRIMARY = `https://i.ytimg.com/vi/${HERO_VIDEO_ID}/maxresdefault.jpg`;
const HERO_VIDEO_THUMB_FALLBACK = `https://i.ytimg.com/vi/${HERO_VIDEO_ID}/hqdefault.jpg`;
const HERO_VIDEO_EMBED_URL = `https://www.youtube-nocookie.com/embed/${HERO_VIDEO_ID}?autoplay=1&rel=0`;

export function HeroVideo() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [thumbSrc, setThumbSrc] = useState(HERO_VIDEO_THUMB_PRIMARY);

  return (
    <div className="relative w-full">
      {/* Subtle warm radial spotlight behind the executive video dossier */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-6 rounded-full opacity-45 blur-3xl"
        style={{
          background: "radial-gradient(circle, oklch(0.76 0.125 68 / 22%), transparent 70%)",
        }}
      />

      <div className="relative emerald-card-elevated rounded-3xl p-3.5 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ivory/12 pb-3">
          <FlankedEyebrow className="text-[10px] tracking-[0.22em]">
            Executive Briefing
          </FlankedEyebrow>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/25 bg-emerald-deep/70 px-3 py-1 text-[11px] font-semibold text-gold">
            <span
              aria-hidden="true"
              className={`h-1.5 w-1.5 rounded-full bg-gold ${isPlaying ? "animate-pulse" : ""}`}
            />
            <span>{isPlaying ? "Now Playing" : "Inside BlueChip"}</span>
          </span>
        </div>

        <div className="relative mt-3.5 aspect-video w-full overflow-hidden rounded-2xl border border-ivory/15 bg-emerald-deep shadow-2xl">
          {isPlaying ? (
            <iframe
              src={HERO_VIDEO_EMBED_URL}
              title="Inside the BlueChip Career System — Deepa Rajan"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
              className="block h-full w-full border-0"
            />
          ) : (
            <button
              type="button"
              onClick={() => setIsPlaying(true)}
              aria-label="Play video: Inside the BlueChip Career System by Deepa Rajan"
              className="group relative block h-full w-full cursor-pointer overflow-hidden text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              <img
                src={thumbSrc}
                onError={() => {
                  if (thumbSrc !== HERO_VIDEO_THUMB_FALLBACK) {
                    setThumbSrc(HERO_VIDEO_THUMB_FALLBACK);
                  }
                }}
                alt="Inside the BlueChip Career System — Deepa Rajan video preview"
                width={1280}
                height={720}
                fetchPriority="high"
                loading="eager"
                decoding="async"
                className="block h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-emerald-deep/65 via-emerald-deep/10 to-emerald-deep/15 transition-opacity duration-300 group-hover:opacity-80"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center justify-center"
              >
                <span className="flex h-20 w-20 items-center justify-center rounded-full bg-gold/20 backdrop-blur-xs transition-transform duration-300 group-hover:scale-110 sm:h-24 sm:w-24">
                  <span className="amber-tile flex h-14 w-14 items-center justify-center rounded-full sm:h-16 sm:w-16">
                    <Play className="ml-0.5 h-6 w-6 fill-current" />
                  </span>
                </span>
              </span>
            </button>
          )}
        </div>

        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 border-t border-ivory/10 pt-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="amber-tile flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-slab text-xs font-extrabold">
              DR
            </div>
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-semibold text-ivory">
                Deepa Rajan · BlueChip Career OS
              </p>
              <p className="truncate text-xs text-muted-foreground">
                How senior leaders unlock ₹50L–₹2Cr opportunities
              </p>
            </div>
          </div>
          <div className="shrink-0 rounded-full pill-ivory px-3 py-1.5 font-slab text-[11px] font-bold">
            12,000+ Coached
          </div>
        </div>
      </div>
    </div>
  );
}
