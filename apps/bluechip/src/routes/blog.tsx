import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/blog")({
  component: BlogPage,
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Career Blog — BlueChip Career OS™" },
      {
        name: "description",
        content:
          "Insights on recruiter psychology, LinkedIn authority, salary negotiation, and senior career strategy from Deepa Rajan.",
      },
      { property: "og:title", content: "Career Blog — BlueChip Career OS™" },
      {
        property: "og:description",
        content:
          "Insights on recruiter psychology, LinkedIn authority, salary negotiation, and senior career strategy.",
      },
      { property: "og:url", content: "https://bluechipcircle.net/blog" },
    ],
    links: [
      { rel: "canonical", href: "https://bluechipcircle.net/blog" },
    ],
  }),
});

function BlogPage() {
  return (
    <main className="relative min-h-screen bg-background px-6 py-32">
      <div className="container mx-auto max-w-3xl text-center">
        <p className="text-xs uppercase tracking-[0.3em] text-electric font-semibold">
          Career Blog
        </p>
        <h1 className="mt-4 text-4xl md:text-5xl font-bold tracking-tight">
          Coming <span className="gradient-text">Soon.</span>
        </h1>
        <p className="mt-5 text-muted-foreground">
          Deep dives on recruiter psychology, LinkedIn authority, and senior salary
          negotiation are on the way. In the meantime, join the free live masterclass.
        </p>
        <div className="mt-10">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl gradient-electric px-6 py-3 text-sm font-semibold text-primary-foreground glow-electric-sm transition hover:scale-[1.02]"
          >
            Back to BlueChip Career OS™
          </Link>
        </div>
      </div>
    </main>
  );
}
