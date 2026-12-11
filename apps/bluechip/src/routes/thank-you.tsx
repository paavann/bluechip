import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { WhatsAppCta } from "@/components/WhatsAppCta";
import { BlueChipLogo, FlankedEyebrow } from "@/components/brand/BrandPrimitives";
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

        {/* Hero block */}
        <div className="text-center">
          <FlankedEyebrow>Registration Confirmed</FlankedEyebrow>
          <h1 className="mt-5 font-display text-4xl md:text-6xl font-bold tracking-tight text-ivory">
            You&apos;re <span className="gradient-gold-text italic">In!</span> 🎉
          </h1>
          <p className="mt-6 text-lg text-muted-foreground leading-relaxed">
            Your seat for the masterclass is confirmed. But before you go —
            there&apos;s a free bonus waiting for you.
          </p>

          <WhatsAppCta
            url={whatsappUrl}
            label="Join WhatsApp & Claim eBook"
            note="Free • Private group • Unsubscribe anytime"
          />
        </div>

        {/* Bonus card */}
        <div className="relative mt-12 rounded-3xl emerald-card-elevated p-8 md:p-10">
          <div className="text-center">
            <FlankedEyebrow>Free Bonus</FlankedEyebrow>
            <h2 className="mt-4 font-display text-2xl md:text-3xl font-bold tracking-tight text-ivory">
              Claim Your Free Registration Bonus
            </h2>
            <p className="mt-4 text-muted-foreground">
              As a thank-you for registering, we&apos;re gifting you our exclusive eBook:
            </p>

            <div className="mt-6 rounded-2xl border border-gold/30 bg-emerald-deep/80 px-6 py-5">
              <p className="font-display text-xl md:text-2xl font-bold gradient-gold-text">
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

        <p className="mt-10 text-center text-sm text-muted-foreground">
          Join the WhatsApp community for masterclass session details and updates.
        </p>
      </div>
    </main>
  );
}
