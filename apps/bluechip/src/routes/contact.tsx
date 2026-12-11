import { createFileRoute } from "@tanstack/react-router";
import { Mail, MessageCircle, MapPin, Clock } from "lucide-react";
import { LegalLayout } from "@/components/legal/LegalLayout";

export const Route = createFileRoute("/contact")({
  component: ContactPage,
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Contact Us — BlueChipCircle Career OS™" },
      {
        name: "description",
        content:
          "Get in touch with the BlueChipCircle team for support, coaching enquiries, partnerships, or billing questions.",
      },
      { property: "og:title", content: "Contact Us — BlueChipCircle" },
      {
        property: "og:description",
        content:
          "Reach BlueChipCircle by email or WhatsApp for support, coaching enquiries, and partnerships.",
      },
    ],
  }),
});

function ContactPage() {
  return (
    <LegalLayout eyebrow="Get in touch" title="Contact Us" updated="July 9, 2026">
      <p>
        We&apos;re here to help. Whether you have a question about a masterclass, need support with
        an order, or want to explore coaching, reach out through any of the channels below.
      </p>

      <div className="not-prose mt-8 grid gap-4 sm:grid-cols-2">
        <a
          href="mailto:hello@bluechipcircle.net"
          className="emerald-card rounded-2xl p-6 transition-colors hover:border-gold/45"
        >
          <Mail className="h-5 w-5 text-gold" aria-hidden="true" />
          <p className="mt-3 text-xs uppercase tracking-widest text-muted-foreground">Email</p>
          <p className="mt-1 font-semibold text-ivory">hello@bluechipcircle.net</p>
          <p className="mt-1 text-sm text-muted-foreground">Replies within 1 business day</p>
        </a>

        <div className="emerald-card rounded-2xl p-6">
          <MessageCircle className="h-5 w-5 text-gold" aria-hidden="true" />
          <p className="mt-3 text-xs uppercase tracking-widest text-muted-foreground">WhatsApp</p>
          <p className="mt-1 font-semibold text-ivory">+91 [TODO: phone]</p>
          <p className="mt-1 text-sm text-muted-foreground">Mon–Sat, 10 AM – 7 PM IST</p>
        </div>

        <div className="emerald-card rounded-2xl p-6">
          <MapPin className="h-5 w-5 text-gold" aria-hidden="true" />
          <p className="mt-3 text-xs uppercase tracking-widest text-muted-foreground">Registered address</p>
          <p className="mt-1 font-semibold text-ivory">BlueChipCircle</p>
          <p className="mt-1 text-sm text-muted-foreground">
            [TODO: Street, City, State, PIN], India
          </p>
        </div>

        <div className="emerald-card rounded-2xl p-6">
          <Clock className="h-5 w-5 text-gold" aria-hidden="true" />
          <p className="mt-3 text-xs uppercase tracking-widest text-muted-foreground">Business hours</p>
          <p className="mt-1 font-semibold text-ivory">Mon – Sat</p>
          <p className="mt-1 text-sm text-muted-foreground">10:00 AM – 7:00 PM IST</p>
        </div>
      </div>

      <h2>What to include in your message</h2>
      <ul>
        <li>Your full name and registered email</li>
        <li>Transaction ID (for billing or access issues)</li>
        <li>A clear description of your question</li>
      </ul>

      <p>
        For partnership or media enquiries, please use the same email with the subject line
        starting with <em>&ldquo;Partnership:&rdquo;</em> or <em>&ldquo;Media:&rdquo;</em>.
      </p>
    </LegalLayout>
  );
}
