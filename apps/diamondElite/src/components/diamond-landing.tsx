import { useEffect } from "react";
import { settings } from "@/content";
import { trackDiamondEvent } from "@/components/diamond/actions";
import { DiamondHeader } from "@/components/diamond/DiamondHeader";
import { DiamondHero } from "@/components/diamond/DiamondHero";
import { ShowcaseInviteSection } from "@/components/diamond/ShowcaseInviteSection";
import { BriefingSection } from "@/components/diamond/BriefingSection";
import { ResultsSection } from "@/components/diamond/ResultsSection";
import { RelevanceGapSection } from "@/components/diamond/RelevanceGapSection";
import { EnginesSection } from "@/components/diamond/EnginesSection";
import { IntelligenceSection } from "@/components/diamond/IntelligenceSection";
import { FormulaSection } from "@/components/diamond/FormulaSection";
import { CareerOsSection } from "@/components/diamond/CareerOsSection";
import { StagesSection } from "@/components/diamond/StagesSection";
import { ComparisonSection } from "@/components/diamond/ComparisonSection";
import { FitSection } from "@/components/diamond/FitSection";
import { GuideSection } from "@/components/diamond/GuideSection";
import { FaqSection } from "@/components/diamond/FaqSection";
import { DiamondFooter, FinalInviteSection } from "@/components/diamond/DiamondFooter";

export function DiamondLanding() {
  useEffect(() => {
    if (settings.pixelId) {
      const script = document.createElement("script");
      script.async = true;
      script.src = "https://connect.facebook.net/en_US/fbevents.js";
      document.head.appendChild(script);
      window.fbq =
        window.fbq ??
        function (...args: unknown[]) {
          const fbq = window.fbq as unknown as { queue?: unknown[] };
          fbq.queue = fbq.queue ?? [];
          fbq.queue.push(args);
        };
      window.fbq("init", settings.pixelId);
      window.fbq("track", "PageView");
    }

    let fired = false;
    const onScroll = () => {
      if (
        !fired &&
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight / 2
      ) {
        fired = true;
        trackDiamondEvent("ViewContent");
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="relative min-h-screen">
      <DiamondHeader />
      <main id="main-content">
        <DiamondHero />
        <ShowcaseInviteSection />
        <BriefingSection />
        <ResultsSection />
        <RelevanceGapSection />
        <EnginesSection />
        <IntelligenceSection />
        <FormulaSection />
        <CareerOsSection />
        <StagesSection />
        <ComparisonSection />
        <FitSection />
        <GuideSection />
        <FaqSection />
        <FinalInviteSection />
      </main>
      <DiamondFooter />
      {settings.whatsappUrl && (
        <a
          className="fixed right-5 bottom-5 z-40 inline-flex min-h-12 items-center gap-2 rounded-full pill-ivory px-4 py-2 text-xs font-bold shadow-2xl"
          href={settings.whatsappUrl}
          aria-label="Open WhatsApp"
        >
          WhatsApp
        </a>
      )}
    </div>
  );
}
