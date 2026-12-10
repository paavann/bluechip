import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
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
    // Re-check every second so the link flips live when the window changes.
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <main className="relative min-h-screen overflow-hidden bg-background px-6 py-24 md:py-32">
      {/* Ambient background */}
      <div className="pointer-events-none absolute inset-0 grid-bg opacity-40" />
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[60vh]"
        style={{ background: "var(--gradient-hero)" }}
      />

      <div className="relative container mx-auto max-w-2xl">
        <div className="text-center">
          <p className="text-xs uppercase tracking-[0.3em] text-electric font-semibold">
            Private Community
          </p>
          <h1 className="mt-5 text-4xl md:text-6xl font-bold tracking-tight">
            Join Our <span className="gradient-text">WhatsApp</span> Group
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
              className="inline-flex items-center justify-center gap-2 rounded-xl gradient-electric px-8 py-4 text-base font-semibold text-primary-foreground glow-electric transition hover:scale-[1.02]"
            >
              Join WhatsApp Group
              <span aria-hidden>→</span>
            </a>
            <p className="mt-3 text-xs text-muted-foreground">
              Free • Private group • Unsubscribe anytime
            </p>
          </div>
        </div>

        {/* What you'll get card */}
        <div className="relative mt-12 rounded-2xl glass-strong border-glow p-8 md:p-10 shadow-elegant">
          <ul className="space-y-4 text-muted-foreground">
            <li className="flex items-start gap-3">
              <span className="text-electric">✓</span>
              <span>Weekly AI career tips and recruiter-psychology breakdowns</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-electric">✓</span>
              <span>First access to live masterclass schedules and bonuses</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-electric">✓</span>
              <span>Peer network of ambitious mid-to-senior professionals</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-electric">✓</span>
              <span>Download links to free resources and blueprints</span>
            </li>
          </ul>

          <div className="mt-8 text-center">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl gradient-electric px-8 py-4 text-base font-semibold text-primary-foreground glow-electric transition hover:scale-[1.02]"
            >
              Join WhatsApp Group
              <span aria-hidden>→</span>
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}
