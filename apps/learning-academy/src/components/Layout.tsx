import { Link } from "@tanstack/react-router";
import { ArrowRight, Menu, MessageCircle, X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { DISCLAIMER, LINKS, PIXEL_ID, SITE, trackCTA } from "@/content";
import logoUrl from "@/assets/bluechip-logo.jpg";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/programs", label: "Programs" },
  { to: "/stories", label: "Stories" },
  { to: "/contact", label: "Contact" },
] as const;

export function ReserveButton({ className = "", ghost = false }: { className?: string; ghost?: boolean }) {
  return (
    <a
      href="/programs"
      onClick={() => trackCTA("Reserve My Seat")}
      className={
        ghost
          ? `inline-flex min-h-12 items-center justify-center rounded-md border border-gold px-6 py-3 font-medium text-gold transition-all hover:-translate-y-0.5 hover:bg-gold/10 ${className}`
          : `btn-gold btn-gold-hover inline-flex min-h-12 items-center justify-center rounded-md px-6 py-3 font-semibold transition-all hover:-translate-y-0.5 ${className}`
      }
    >
      Reserve My Seat <ArrowRight className="ml-2" size={16} />
    </a>
  );
}

export function DiagnosisButton({ className = "" }: { className?: string }) {
  if (!LINKS.DIAGNOSIS_URL) return null;
  return (
    <a
      href={LINKS.DIAGNOSIS_URL}
      onClick={() => trackCTA("Career Clarity Diagnosis")}
      className={`inline-flex min-h-12 items-center justify-center rounded-md border border-gold px-6 py-3 font-medium text-gold transition-all hover:-translate-y-0.5 hover:bg-gold/10 ${className}`}
    >
      Take the Career Clarity Diagnosis
    </a>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 border-b border-cream/10 bg-navy-deep/95 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1120px] items-center justify-between px-4 sm:px-6">
        <Link to="/" className="group flex items-center gap-3" aria-label="Deepa Rajan home">
          <img src={logoUrl} alt="BlueChipCareer" className="h-12 w-12 rounded-sm object-contain" />
          <span className="font-serif text-xl font-bold text-cream">Deepa <span className="font-medium text-cream/45">Rajan</span></span>
        </Link>
        <nav className="hidden items-center gap-8 md:flex">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className="text-sm font-medium text-cream/55 transition-colors hover:text-cream"
              activeProps={{ className: "text-gold" }}
            >
              {n.label}
            </Link>
          ))}
          <ReserveButton className="min-h-10 px-4 py-2 text-sm" />
        </nav>
        <Button
          variant="ghost"
          size="icon"
          className="min-h-12 min-w-12 text-cream hover:bg-cream/10 hover:text-gold md:hidden"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </Button>
      </div>
      {open && (
        <nav className="border-t border-gold/20 bg-navy px-4 py-4 md:hidden">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              onClick={() => setOpen(false)}
              className="block py-3 text-base font-medium text-cream/90 hover:text-gold"
            >
              {n.label}
            </Link>
          ))}
          <ReserveButton className="mt-3 w-full" />
        </nav>
      )}
    </header>
  );
}

function Footer() {
  const socials = [
    { url: LINKS.LINKEDIN_URL, label: "LinkedIn" },
    { url: LINKS.INSTAGRAM_URL, label: "Instagram" },
    { url: LINKS.YOUTUBE_URL, label: "YouTube" },
  ].filter((s) => s.url);
  const legal = [
    { url: LINKS.PRIVACY_URL, label: "Privacy" },
    { url: LINKS.TERMS_URL, label: "Terms" },
    { url: LINKS.REFUND_URL, label: "Refund" },
  ].filter((l) => l.url);
  return (
    <footer className="bg-navy-deep pb-24 pt-14 text-cream/70 md:pb-14">
      <div className="mx-auto max-w-[1120px] px-4 sm:px-6">
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <img src={logoUrl} alt="BlueChipCareer" className="mb-5 h-24 w-24 rounded-sm object-contain" loading="lazy" />
            <span className="font-serif text-xl font-bold text-cream">{SITE.name}</span>
            <span className="mt-0.5 block h-0.5 w-10 bg-gold" />
            <p className="mt-4 max-w-xs text-sm leading-relaxed">{SITE.bio}</p>
          </div>
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-gold">Explore</h3>
            <nav className="mt-4 grid gap-2">
              {NAV.map((n) => (
                <Link key={n.to} to={n.to} className="text-sm hover:text-gold">
                  {n.label}
                </Link>
              ))}
            </nav>
          </div>
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-gold">Connect</h3>
            <div className="mt-4 grid gap-2">
              {LINKS.CONTACT_EMAIL && (
                <a href={`mailto:${LINKS.CONTACT_EMAIL}`} className="text-sm hover:text-gold">
                  {LINKS.CONTACT_EMAIL}
                </a>
              )}
              {socials.map((s) => (
                <a key={s.label} href={s.url} target="_blank" rel="noreferrer" className="text-sm hover:text-gold">
                  {s.label}
                </a>
              ))}
              {legal.map((l) => (
                <a key={l.label} href={l.url} className="text-sm hover:text-gold">
                  {l.label}
                </a>
              ))}
            </div>
          </div>
        </div>
        <p className="mt-12 border-t border-cream/10 pt-6 text-xs leading-relaxed text-cream/40">{DISCLAIMER}</p>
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
    <div className="min-h-screen bg-cream font-sans text-navy antialiased">
      <Header />
      <main>{children}</main>
      <Footer />
      {/* Mobile sticky CTA bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-gold/30 bg-navy p-3 md:hidden">
        <ReserveButton className="w-full" />
      </div>
      {/* WhatsApp floating button */}
      {LINKS.WHATSAPP_URL && (
        <a
          href={LINKS.WHATSAPP_URL}
          target="_blank"
          rel="noreferrer"
          aria-label="Chat on WhatsApp"
          className="fixed bottom-20 right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-gold text-navy shadow-xl transition-transform hover:scale-105 md:bottom-6 md:right-6"
        >
          <MessageCircle size={26} />
        </a>
      )}
    </div>
  );
}
