import { BlueChipLogo, FloatingHeaderShell } from "@bluechip/ui";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Menu, MessageCircle, X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { DISCLAIMER, LINKS, PIXEL_ID, SITE, trackCTA } from "@/content";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/programs", label: "Programs" },
  { to: "/stories", label: "Stories" },
  { to: "/contact", label: "Contact" },
] as const;

export function ReserveButton({
  className = "",
  ghost = false,
}: {
  className?: string;
  ghost?: boolean;
}) {
  return (
    <Link
      to="/programs"
      onClick={() => trackCTA("Reserve My Seat")}
      className={
        ghost
          ? `inline-flex min-h-12 items-center justify-center gap-2 rounded-full pill-emerald-outline px-6 py-3 text-sm font-semibold transition-colors hover:bg-white/10 ${className}`
          : `group inline-flex min-h-12 items-center justify-center gap-2 rounded-full pill-ivory px-6 py-3 text-sm font-bold transition-transform hover:scale-[1.02] ${className}`
      }
    >
      <span>Reserve My Seat</span>
      <ArrowRight
        className={`h-4 w-4 transition-transform group-hover:translate-x-0.5 ${
          ghost ? "text-gold" : "text-gold-deep"
        }`}
        aria-hidden="true"
      />
    </Link>
  );
}

export function DiagnosisButton({ className = "" }: { className?: string }) {
  if (!LINKS.DIAGNOSIS_URL) return null;
  return (
    <a
      href={LINKS.DIAGNOSIS_URL}
      onClick={() => trackCTA("Career Clarity Diagnosis")}
      className={`inline-flex min-h-12 items-center justify-center rounded-full pill-emerald-outline px-6 py-3 text-sm font-semibold transition-colors hover:bg-white/10 ${className}`}
    >
      Take the Career Clarity Diagnosis
    </a>
  );
}

function Header() {
  const [open, setOpen] = useState(false);

  return (
    <FloatingHeaderShell>
      <Link
        to="/"
        aria-label="BlueChip Learning Academy — Deepa Rajan Home"
        className="rounded-lg shrink-0"
      >
        <BlueChipLogo subtitle="Learning Academy" />
      </Link>

      <nav aria-label="Primary" className="hidden md:flex items-center gap-6">
        {NAV.map((n) => (
          <Link
            key={n.to}
            to={n.to}
            activeOptions={{ exact: n.to === "/" }}
            className="inline-flex min-h-10 items-center border-b-2 border-transparent text-sm font-medium text-soft transition-colors hover:text-gold"
            activeProps={{
              className:
                "inline-flex min-h-10 items-center border-b-2 border-gold text-sm font-semibold text-ivory",
            }}
          >
            {n.label}
          </Link>
        ))}
      </nav>

      <div className="flex items-center gap-2.5">
        <ReserveButton className="hidden sm:inline-flex min-h-10 px-4 py-2 text-xs sm:text-sm" />
        <button
          type="button"
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full pill-emerald-outline text-ivory transition-colors hover:bg-white/10 md:hidden cursor-pointer"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-controls="mobile-primary-nav"
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
        >
          {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
        </button>
      </div>

      {open && (
        <nav
          id="mobile-primary-nav"
          aria-label="Mobile navigation"
          className="absolute inset-x-4 top-full mt-2 rounded-3xl emerald-card-elevated p-5 shadow-2xl md:hidden"
        >
          <ul className="space-y-1">
            {NAV.map((n) => (
              <li key={n.to}>
                <Link
                  to={n.to}
                  activeOptions={{ exact: n.to === "/" }}
                  onClick={() => setOpen(false)}
                  className="flex min-h-11 items-center justify-between rounded-xl px-4 py-2.5 text-base font-medium text-soft transition-colors hover:bg-white/5 hover:text-gold"
                  activeProps={{
                    className:
                      "flex min-h-11 items-center justify-between rounded-xl bg-white/8 px-4 py-2.5 text-base font-semibold text-ivory border-l-2 border-gold",
                  }}
                >
                  <span>{n.label}</span>
                </Link>
              </li>
            ))}
          </ul>
          <ReserveButton className="mt-4 w-full" />
        </nav>
      )}
    </FloatingHeaderShell>
  );
}

function Footer() {
  const socials = [
    { url: LINKS.LINKEDIN_URL, label: "LinkedIn" },
    { url: LINKS.INSTAGRAM_URL, label: "Instagram" },
    { url: LINKS.YOUTUBE_URL, label: "YouTube" },
  ].filter((s) => s.url);
  const legal = [
    { url: LINKS.PRIVACY_URL, label: "Privacy Policy" },
    { url: LINKS.TERMS_URL, label: "Terms of Service" },
    { url: LINKS.REFUND_URL, label: "Refund Policy" },
  ].filter((l) => l.url);

  return (
    <footer className="relative border-t border-ivory/12 bg-emerald-deep/65 pb-24 pt-16 md:pb-14">
      <div className="container mx-auto max-w-7xl px-6">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <BlueChipLogo subtitle="Learning Academy" />
            <p className="mt-4 font-display text-lg font-semibold text-ivory">{SITE.name}</p>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
              {SITE.bio}
            </p>
          </div>

          <div>
            <p className="font-display text-sm font-semibold text-ivory">Explore</p>
            <nav aria-label="Footer navigation" className="mt-4">
              <ul className="space-y-2.5">
                {NAV.map((n) => (
                  <li key={n.to}>
                    <Link
                      to={n.to}
                      className="text-sm text-muted-foreground transition-colors hover:text-gold"
                    >
                      {n.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <div>
            <p className="font-display text-sm font-semibold text-ivory">Connect</p>
            <div className="mt-4 space-y-2.5">
              {LINKS.CONTACT_EMAIL && (
                <div>
                  <a
                    href={`mailto:${LINKS.CONTACT_EMAIL}`}
                    className="text-sm text-muted-foreground transition-colors hover:text-gold"
                  >
                    {LINKS.CONTACT_EMAIL}
                  </a>
                </div>
              )}
              {socials.map((s) => (
                <div key={s.label}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm text-muted-foreground transition-colors hover:text-gold"
                  >
                    {s.label}
                  </a>
                </div>
              ))}
              {!LINKS.CONTACT_EMAIL && socials.length === 0 && (
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-1.5 text-sm text-gold transition-colors hover:text-ivory"
                >
                  Write to Deepa
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              )}
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-ivory/10 pt-6">
          {legal.length > 0 && (
            <div className="mb-4 flex flex-wrap gap-6 text-xs text-muted-foreground">
              {legal.map((l) => (
                <a key={l.label} href={l.url} className="transition-colors hover:text-ivory">
                  {l.label}
                </a>
              ))}
            </div>
          )}
          <p className="text-xs leading-relaxed text-muted-foreground">{DISCLAIMER}</p>
        </div>
      </div>
    </footer>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  // Meta Pixel base code, only when PIXEL_ID is set.
  useEffect(() => {
    if (!PIXEL_ID || typeof window === "undefined") return;
    const w = window as unknown as { fbq?: unknown; _fbq?: unknown };
    if (w.fbq) return;
    const fbq = function (...args: unknown[]) {
      (fbq.queue as unknown[]).push(args);
    } as unknown as { queue: unknown[]; loaded?: boolean; version?: string };
    fbq.queue = [];
    fbq.loaded = true;
    fbq.version = "2.0";
    w.fbq = fbq;
    w._fbq = fbq;
    const s = document.createElement("script");
    s.async = true;
    s.src = "https://connect.facebook.net/en_US/fbevents.js";
    document.head.appendChild(s);
    (w.fbq as (...a: unknown[]) => void)("init", PIXEL_ID);
    (w.fbq as (...a: unknown[]) => void)("track", "PageView");
  }, []);

  return (
    <div className="relative min-h-screen">
      <Header />
      <main id="main-content">{children}</main>
      <Footer />

      {/* Mobile sticky CTA bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-ivory/15 bg-emerald-deep/95 p-3 backdrop-blur-md md:hidden">
        <ReserveButton className="w-full" />
      </div>

      {/* WhatsApp floating button */}
      {LINKS.WHATSAPP_URL && (
        <a
          href={LINKS.WHATSAPP_URL}
          target="_blank"
          rel="noreferrer"
          aria-label="Chat on WhatsApp"
          className="fixed bottom-20 right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full pill-ivory shadow-2xl transition-transform hover:scale-105 md:bottom-6 md:right-6"
        >
          <MessageCircle size={24} className="text-ivory-foreground" aria-hidden="true" />
        </a>
      )}
    </div>
  );
}
