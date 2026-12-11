import { createFileRoute, Link } from "@tanstack/react-router";
import { BlueChipLogo, FlankedEyebrow } from "@/components/brand/BrandPrimitives";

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
    <main id="main-content" className="relative min-h-screen bg-background px-6 py-24 sm:py-32">
      <div className="container mx-auto max-w-3xl text-center">
        <div className="mb-12 flex justify-center">
          <BlueChipLogo />
        </div>
        <FlankedEyebrow>Career Blog</FlankedEyebrow>
        <h1 className="mt-5 font-display text-4xl md:text-5xl font-bold tracking-tight text-ivory">
          Coming <span className="gradient-gold-text italic">Soon.</span>
        </h1>
        <p className="mt-5 text-base text-muted-foreground">
          Deep dives on recruiter psychology, LinkedIn authority, and senior salary
          negotiation are on the way. In the meantime, join the free live masterclass.
        </p>
        <div className="mt-10">
          <Link
            to="/"
            className="inline-flex min-h-11 items-center gap-2 rounded-full pill-ivory px-7 py-3 text-sm font-bold transition-transform hover:scale-[1.02]"
          >
            Back to BlueChip Career OS™
          </Link>
        </div>
      </div>
    </main>
  );
}
