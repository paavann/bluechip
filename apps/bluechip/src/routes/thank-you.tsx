import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { WhatsAppCta } from "@/components/WhatsAppCta";
import { getWhatsAppUrl } from "@/lib/whatsapp-schedule";

export const Route = createFileRoute("/thank-you")({
  component: ThankYouPage,
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "You're In! — BlueChip Career OS™" },
      {
        name: "description",
        content:
          "Your masterclass seat is confirmed. Claim your free registration bonus — the Double Your Salary Blueprint eBook.",
      },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "You're In! — BlueChip Career OS™" },
      {
        property: "og:description",
        content:
          "Your masterclass seat is confirmed. Claim your free registration bonus inside our private WhatsApp community.",
      },
    ],
  }),
});

function ThankYouPage() {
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
        {/* Hero block */}
        <div className="text-center">
          <p className="text-xs uppercase tracking-[0.3em] text-electric font-semibold">
            Registration Confirmed
          </p>
          <h1 className="mt-5 text-4xl md:text-6xl font-bold tracking-tight">
            You're <span className="gradient-text">In!</span> 🎉
          </h1>
          <p className="mt-6 text-lg text-muted-foreground leading-relaxed">
            Your seat for the masterclass is confirmed. But before you go —
            there's a free bonus waiting for you.
          </p>

          <WhatsAppCta
            url={whatsappUrl}
            label="Join WhatsApp & Claim eBook"
            note="Free • Private group • Unsubscribe anytime"
          />
        </div>

        {/* Bonus card */}
        <div className="relative mt-12 rounded-2xl glass-strong border-glow p-8 md:p-10 shadow-elegant">
          <div className="text-center">
            <p className="text-xs uppercase tracking-[0.25em] text-electric font-semibold">
              Free Bonus
            </p>
            <h2 className="mt-3 text-2xl md:text-3xl font-bold tracking-tight">
              Claim Your Free Registration Bonus
            </h2>
            <p className="mt-4 text-muted-foreground">
              As a thank-you for registering, we're gifting you our exclusive eBook:
            </p>

            <div className="mt-6 rounded-xl bg-accent/40 border border-border px-6 py-5">
              <p className="text-xl md:text-2xl font-bold gradient-text font-display">
                Double Your Salary Blueprint in Just 90 Days
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                A step-by-step playbook to engineer a 2× salary jump in your next move.
              </p>
            </div>

            <p className="mt-6 text-muted-foreground">
              Join our private WhatsApp Community to download it — the eBook link is
              pinned in the group description.
            </p>

            <WhatsAppCta
              url={whatsappUrl}
              label="Join WhatsApp & Claim eBook"
              note="Free • Private group • Unsubscribe anytime"
            />
          </div>
        </div>

        {/* Closing note */}
        <p className="mt-10 text-center text-sm text-muted-foreground">
          Join the WhatsApp community for masterclass session details and updates.
        </p>
      </div>
    </main>
  );
}
