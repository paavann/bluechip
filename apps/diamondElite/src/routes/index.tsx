import { createFileRoute } from "@tanstack/react-router";
import { DiamondLanding } from "@/components/diamond-landing";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "BlueChip Diamond Elite | How to Become Irreplaceable in the Evolving Market" },
      { name: "description", content: "The implementation fast track for experienced professionals who want to build their next career and income chapter faster, using AI, visibility and a strong network." },
      { property: "og:title", content: "BlueChip Diamond Elite | How to Become Irreplaceable" },
      { property: "og:description", content: "Build your next career and income chapter faster with AI, visibility, execution and a strong network." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return <DiamondLanding />;
}
