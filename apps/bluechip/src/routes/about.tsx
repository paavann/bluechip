import { createFileRoute } from "@tanstack/react-router";
import { LegalLayout } from "@/components/legal/LegalLayout";

export const Route = createFileRoute("/about")({
  component: AboutPage,
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "About BlueChipCircle — Career OS™ for Senior Professionals in India" },
      {
        name: "description",
        content:
          "BlueChipCircle helps senior professionals in India land ₹50L+ roles through AI-powered career strategy, recruiter insider knowledge, and hands-on coaching.",
      },
      { property: "og:title", content: "About BlueChipCircle — Career OS™" },
      {
        property: "og:description",
        content:
          "Founded by Deepa Rajan with 20+ years of corporate recruiting experience, BlueChipCircle is the career OS for ambitious senior professionals in India.",
      },
    ],
  }),
});

function AboutPage() {
  return (
    <LegalLayout eyebrow="About us" title="Built for the next decade of your career." updated="July 9, 2026">
      <p>
        BlueChipCircle is a career strategy company built for senior professionals in India who
        are done playing small. We help mid-to-senior professionals with 8–20 years of
        experience get recruited for ₹30L–₹2Cr roles without relying on job boards.
      </p>

      <h2>Our mission</h2>
      <p>
        Your career should not depend on luck. We combine 20+ years of insider recruiter
        knowledge with modern AI tools to give ambitious professionals a repeatable system for
        visibility, authority, and high-income opportunities.
      </p>

      <h2>Who we serve</h2>
      <ul>
        <li>Mid-to-senior professionals in India with 8+ years of experience.</li>
        <li>Leaders switching industries, functions, or targeting a step-change in salary.</li>
        <li>Professionals returning to work or navigating layoffs at senior levels.</li>
      </ul>

      <h2>Founded by Deepa Rajan</h2>
      <p>
        Deepa Rajan is a career coach and former corporate recruiter with over 20 years of
        experience hiring for India's top companies. She has personally guided thousands of
        senior professionals into ₹50L+ roles, and now leads the BlueChip Career OS™ — the
        system behind our masterclasses and private coaching.
      </p>

      <h2>What we offer</h2>
      <ul>
        <li><strong>Free live masterclass</strong> — the 90-minute career reset for senior professionals.</li>
        <li><strong>BlueChip Career OS™</strong> — the flagship AI-powered career operating system.</li>
        <li><strong>1:1 coaching</strong> — hands-on strategy with Deepa and the BlueChip team.</li>
        <li><strong>Playbooks &amp; templates</strong> — LinkedIn, resume, negotiation, and interview scripts used by our members.</li>
      </ul>

      <h2>Our values</h2>
      <ul>
        <li><strong>Insider truth over generic advice.</strong></li>
        <li><strong>Positioning over applying.</strong></li>
        <li><strong>Compounding career equity — not one-off wins.</strong></li>
      </ul>

      <p>
        Ready to start? Explore the{" "}
        <a href="/#masterclass">free masterclass</a> or{" "}
        <a href="/contact">get in touch</a>.
      </p>
    </LegalLayout>
  );
}
