import { createFileRoute } from "@tanstack/react-router";
import { DiamondLanding } from "@/components/diamond-landing";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      {
        title: "BlueChip Diamond Elite | Your Next Three Years Can Redefine Your Next Thirty",
      },
      {
        name: "description",
        content:
          "Discover how experienced professionals can combine human intelligence, artificial intelligence and a powerful career ecosystem to become visible, valuable and future-ready.",
      },
      {
        property: "og:title",
        content: "BlueChip Diamond Elite | From Employable to Irreplaceable",
      },
      {
        property: "og:description",
        content:
          "Build your next career and income chapter faster with AI, visibility, execution and a strong network.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return <DiamondLanding />;
}
