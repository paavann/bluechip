import { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";

interface LegalLayoutProps {
  eyebrow?: string;
  title: string;
  updated?: string;
  children: ReactNode;
}

export function LegalLayout({ eyebrow = "Legal", title, updated, children }: LegalLayoutProps) {
  return (
    <main className="relative min-h-screen overflow-hidden bg-background">
      <Navbar />
      <div className="pointer-events-none absolute inset-0 grid-bg opacity-30" />
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[50vh]"
        style={{ background: "var(--gradient-hero)" }}
      />

      <section className="relative container mx-auto max-w-3xl px-6 pt-32 pb-24">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition"
        >
          <ArrowLeft className="h-4 w-4" /> Back to home
        </Link>

        <div className="mt-8">
          <p className="text-xs uppercase tracking-[0.3em] text-electric font-semibold">
            {eyebrow}
          </p>
          <h1 className="mt-4 text-4xl md:text-5xl font-bold tracking-tight">
            <span className="gradient-text">{title}</span>
          </h1>
          {updated && (
            <p className="mt-3 text-sm text-muted-foreground">Last updated: {updated}</p>
          )}
        </div>

        <article className="prose prose-invert mt-10 max-w-none text-muted-foreground leading-relaxed [&_h2]:mt-10 [&_h2]:mb-3 [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:text-foreground [&_h3]:mt-6 [&_h3]:mb-2 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-foreground [&_p]:mb-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-4 [&_ul>li]:mb-2 [&_a]:text-electric [&_a]:underline hover:[&_a]:opacity-80 [&_strong]:text-foreground">
          {children}
        </article>
      </section>

      <Footer />
    </main>
  );
}
