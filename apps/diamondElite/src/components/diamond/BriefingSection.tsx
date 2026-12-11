import { FlankedEyebrow } from "@bluechip/ui";
import { m as motion } from "framer-motion";
import { Check, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { resolveVideoEmbed, trackDiamondEvent } from "@/components/diamond/actions";
import { settings } from "@/content";

const briefingHighlights = [
  "What Diamond is",
  "Who it is for",
  "Why it is the fast track",
  "What result it helps create",
];

export function BriefingSection() {
  const resolvedVideo = resolveVideoEmbed(settings.videoUrl);
  const [isPlaying, setIsPlaying] = useState(false);
  const [posterSrc, setPosterSrc] = useState<string | null>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (isPlaying) {
      iframeRef.current?.focus({ preventScroll: true });
    }
  }, [isPlaying]);

  return (
    <section id="video" className="relative py-20 sm:py-24">
      <div className="container mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.55 }}
          className="overflow-hidden rounded-3xl emerald-card-elevated"
        >
          <div className="grid items-center gap-0 lg:grid-cols-[1.18fr_0.82fr]">
            {/* Left Video / Cinema Theatre */}
            <div className="relative border-b border-ivory/12 bg-emerald-deep/75 p-4 sm:p-6 lg:border-b-0 lg:border-r">
              {resolvedVideo?.kind === "youtube" ? (
                isPlaying ? (
                  <div className="aspect-video w-full overflow-hidden rounded-2xl border border-gold/30 bg-emerald-deep">
                    <iframe
                      ref={iframeRef}
                      tabIndex={-1}
                      src={resolvedVideo.embedUrl}
                      title="Diamond Elite introduction briefing"
                      loading="lazy"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      referrerPolicy="strict-origin-when-cross-origin"
                      allowFullScreen
                      className="h-full w-full border-0"
                    />
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      trackDiamondEvent("VideoPlay");
                      setIsPlaying(true);
                    }}
                    aria-label="Play The Diamond Briefing video (5 minutes)"
                    className="group relative flex aspect-video w-full cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border border-gold/30 bg-emerald-deep text-center transition hover:border-gold/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                  >
                    <img
                      src={posterSrc ?? resolvedVideo.posterUrl}
                      alt=""
                      width={1280}
                      height={720}
                      loading="lazy"
                      onError={() => {
                        if (posterSrc !== resolvedVideo.fallbackPosterUrl) {
                          setPosterSrc(resolvedVideo.fallbackPosterUrl);
                        }
                      }}
                      className="absolute inset-0 h-full w-full object-cover motion-safe:transition motion-safe:duration-500 motion-safe:group-hover:scale-[1.02]"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 block bg-gradient-to-t from-emerald-deep/90 via-emerald-deep/55 to-emerald-deep/40 transition duration-300 group-hover:via-emerald-deep/45"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 block stage-vignette"
                    />

                    <span className="relative z-10 flex flex-col items-center px-6">
                      <span className="amber-tile flex h-16 w-16 items-center justify-center rounded-full shadow-2xl motion-safe:transition motion-safe:duration-300 motion-safe:group-hover:scale-105">
                        <Play
                          className="h-6 w-6 translate-x-0.5"
                          fill="currentColor"
                          aria-hidden="true"
                        />
                      </span>
                      <span className="mt-5 block rounded-2xl border border-gold/25 bg-emerald-deep/85 px-5 py-2.5 backdrop-blur-sm">
                        <span className="inline-flex items-center justify-center gap-3 text-[11px] font-semibold uppercase tracking-[0.26em] text-soft">
                          <span aria-hidden="true" className="h-px w-7 bg-gold/55" />
                          <span>The Diamond Briefing</span>
                          <span aria-hidden="true" className="h-px w-7 bg-gold/55" />
                        </span>
                        <span className="mt-1.5 block font-slab text-xs font-bold uppercase tracking-[0.2em] text-gold">
                          Watch Briefing · 5 Minutes
                        </span>
                      </span>
                    </span>
                  </button>
                )
              ) : resolvedVideo?.kind === "iframe" ? (
                <div className="aspect-video w-full overflow-hidden rounded-2xl border border-gold/25 bg-emerald-deep">
                  <iframe
                    src={resolvedVideo.embedUrl}
                    title="Diamond Elite introduction"
                    loading="lazy"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                    className="h-full w-full border-0"
                  />
                </div>
              ) : (
                <div className="relative flex aspect-video w-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-gold/30 bg-emerald-deep p-6 text-center">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        "radial-gradient(circle at 50% 42%, oklch(0.76 0.125 68 / 20%), transparent 65%)",
                    }}
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 stage-vignette"
                  />

                  <div className="relative flex flex-col items-center">
                    <span className="amber-tile flex h-16 w-16 items-center justify-center rounded-full shadow-2xl">
                      <Play
                        className="h-6 w-6 translate-x-0.5"
                        fill="currentColor"
                        aria-hidden="true"
                      />
                    </span>
                    <FlankedEyebrow className="mt-6">The Diamond Briefing</FlankedEyebrow>
                    <p className="mt-2 font-slab text-sm font-bold uppercase tracking-[0.2em] text-gold">
                      5 Minutes
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Right Editorial Takeaways */}
            <div className="p-7 sm:p-10">
              <FlankedEyebrow>Start Here</FlankedEyebrow>
              <h2 className="mt-4 font-display text-2xl sm:text-3xl font-bold leading-tight text-ivory">
                Watch this first. It takes{" "}
                <span className="gradient-gold-text italic font-semibold">5 minutes.</span>
              </h2>

              <ul className="mt-7 divide-y divide-ivory/10">
                {briefingHighlights.map((item, idx) => (
                  <li key={item} className="flex items-center gap-3.5 py-3.5">
                    <span className="font-slab text-xs font-bold text-gold/80">0{idx + 1}</span>
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-gold/35 bg-emerald-deep text-gold">
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <span className="text-sm sm:text-base font-medium text-ivory/95">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
