import { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";
import { FlankedEyebrow } from "@/components/brand/BrandPrimitives";

interface LegalLayoutProps {
  eyebrow?: string;
  title: string;
  updated?: string;
  children: ReactNode;
}

export function LegalLayout({ eyebrow = "Legal", title, updated, children }: LegalLayoutProps) {
  return (
    <main id="main-content" className="relative min-h-screen overflow-hidden bg-background">
      <Navbar />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[50vh]"
        style={{ background: "var(--gradient-hero)" }}
      />

      <section className="relative container mx-auto max-w-3xl px-6 pt-32 pb-24">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-gold"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to home
        </Link>

        <div className="mt-8">
          <FlankedEyebrow>{eyebrow}</FlankedEyebrow>
          <h1 className="mt-4 font-display text-4xl md:text-5xl font-bold tracking-tight text-ivory">
            <span className="gradient-gold-text">{title}</span>
          </h1>
          {updated && (
            <p className="mt-3 text-sm text-muted-foreground">Last updated: {updated}</p>
          )}
        </div>

        <article className="prose prose-invert mt-10 max-w-none text-muted-foreground leading-relaxed [&_h2]:mt-10 [&_h2]:mb-3 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:text-ivory [&_h3]:mt-6 [&_h3]:mb-2 [&_h3]:font-display [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-ivory [&_p]:mb-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-4 [&_ul>li]:mb-2 [&_a]:text-gold [&_a]:underline hover:[&_a]:opacity-80 [&_strong]:text-ivory">
          {children}
        </article>
      </section>

      <Footer />
    </main>
  );
}
