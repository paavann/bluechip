import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { BlueChipLogo, FlankedEyebrow } from "@/components/brand/BrandPrimitives";
import { getWhatsAppUrl } from "@/lib/whatsapp-schedule";

export const Route = createFileRoute("/join-whatsapp")({
  component: JoinWhatsAppPage,
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Join Our Private WhatsApp Community — BlueChip Career OS™" },
      {
        name: "description",
        content:
          "Get exclusive career insights, AI-powered strategies, and live masterclass updates inside our private WhatsApp community.",
      },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "Join Our Private WhatsApp Community — BlueChip Career OS™" },
      {
        property: "og:description",
        content:
          "Get exclusive career insights, AI-powered strategies, and live masterclass updates inside our private WhatsApp community.",
      },
    ],
  }),
});

function JoinWhatsAppPage() {
  const [whatsappUrl, setWhatsappUrl] = useState(() => getWhatsAppUrl());

  useEffect(() => {
    const update = () => setWhatsappUrl(getWhatsAppUrl());
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <main id="main-content" className="relative min-h-screen overflow-hidden bg-background px-6 py-20 md:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[60vh]"
        style={{ background: "var(--gradient-hero)" }}
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 stage-vignette" />

      <div className="relative container mx-auto max-w-2xl">
        <div className="mb-10 flex justify-center">
          <BlueChipLogo />
        </div>

        <div className="text-center">
          <FlankedEyebrow>Private Community</FlankedEyebrow>
          <h1 className="mt-5 font-display text-4xl md:text-6xl font-bold tracking-tight text-ivory">
            Join Our <span className="gradient-gold-text italic">WhatsApp</span> Group
          </h1>
          <p className="mt-6 text-lg text-muted-foreground leading-relaxed">
            Get insider career strategies, AI-powered job-search frameworks, and
            live masterclass updates — directly on WhatsApp.
          </p>

          <div className="mt-10">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full pill-ivory px-8 py-4 text-base font-bold transition-transform hover:scale-[1.02]"
            >
              <span>Join WhatsApp Group</span>
              <span aria-hidden="true" className="text-gold-deep">→</span>
            </a>
            <p className="mt-3 text-xs text-muted-foreground">
              Free • Private group • Unsubscribe anytime
            </p>
          </div>
        </div>

        <div className="relative mt-12 rounded-3xl emerald-card-elevated p-8 md:p-10">
          <ul className="space-y-4 text-soft">
            {[
              "Weekly AI career tips and recruiter-psychology breakdowns",
              "First access to live masterclass schedules and bonuses",
              "Peer network of ambitious mid-to-senior professionals",
              "Download links to free resources and blueprints",
            ].map((item) => (
              <li key={item} className="flex items-start gap-3">
                <Check className="mt-0.5 h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="mt-8 text-center">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full pill-ivory px-8 py-4 text-base font-bold transition-transform hover:scale-[1.02]"
            >
              <span>Join WhatsApp Group</span>
              <span aria-hidden="true" className="text-gold-deep">→</span>
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}
