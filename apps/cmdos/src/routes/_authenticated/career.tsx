import { createFileRoute } from "@tanstack/react-router";
import { CareerWorkspace } from "@/components/career/CareerWorkspace";

export const Route = createFileRoute("/_authenticated/career")({
  head: () => ({
    meta: [
      { title: "C.A.R.E.E.R. Engine | BlueChip CareerOS" },
      {
        name: "description",
        content:
          "Assess and strengthen six dimensions of career market power with BlueChip CareerOS.",
      },
      { property: "og:title", content: "C.A.R.E.E.R. Engine | BlueChip CareerOS" },
      {
        property: "og:description",
        content:
          "An authenticated six-pillar career intelligence workspace for BlueChip Members.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CareerWorkspace,
});
