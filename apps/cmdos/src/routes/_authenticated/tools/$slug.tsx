import { useState } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, CheckCircle as CheckCircle2, Sparkle as Sparkles } from "@phosphor-icons/react";
import { EngineModal } from "@/components/engines/EngineModal";
import { useMe } from "@/components/layout/AppShell";
import { TOOLS } from "./index";

export const Route = createFileRoute("/_authenticated/tools/$slug")({
  loader: ({ params }) => {
    const tool = TOOLS.find((t) => t.slug === params.slug);
    if (!tool) throw notFound();
    return { slug: tool.slug, name: tool.name };
  },
  head: ({ loaderData }) => ({
    meta: [{ title: `${loaderData?.name ?? "Tool"} — Bluechip CareerOS™` }],
  }),
  component: ToolDetail,
  notFoundComponent: () => (
    <div className="max-w-3xl mx-auto px-6 py-20 text-center">
      <h1 className="text-2xl font-display font-bold">Tool not found</h1>
      <Link to="/tools" className="text-royal-text hover:underline mt-4 inline-block">
        ← Back to ecosystem
      </Link>
    </div>
  ),
});

function ToolDetail() {
  const { slug } = Route.useLoaderData();
  const tool = TOOLS.find((t) => t.slug === slug) ?? TOOLS[0]!;
  const { data } = useMe();
  const [engineOpen, setEngineOpen] = useState(false);
  const Icon = tool.icon;
  const liveScore = data?.scores[tool.slug] ?? 0;

  return (
    <div className="max-w-5xl mx-auto px-6 py-10 space-y-8">
      <Link
        to="/tools"
        className="bc-eyebrow text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5"
      >
        <ArrowLeft className="size-3" /> Ecosystem
      </Link>

      <div className="bc-card rounded-xl p-8 relative overflow-hidden">
        <div className="relative flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="size-14 rounded-xl bg-royal/15 grid place-items-center border border-royal/35">
              <Icon className="size-7 text-royal-text" />
            </div>
            <div>
              <div className="bc-eyebrow text-gold">
                {tool.letter} · {tool.domain}
              </div>
              <h1 className="font-display font-bold text-3xl md:text-4xl tracking-tight mt-1 text-foreground">
                {tool.name}
              </h1>
              <p className="text-muted-foreground mt-2 max-w-xl">{tool.desc}</p>
            </div>
          </div>
          <div className="text-right">
            <div className="font-display font-bold text-6xl text-gold tabular-nums">{liveScore}</div>
            <div className="bc-eyebrow text-muted-foreground">
              your score
            </div>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-5">
        <div className="md:col-span-2 bc-card rounded-xl p-6">
          <h2 className="font-semibold flex items-center gap-2">
            <Sparkles className="size-4 text-gold" /> Engine outputs
          </h2>
          <div className="grid sm:grid-cols-2 gap-3 mt-5">
            {tool.outputs.map((o: string) => (
              <div
                key={o}
                className="flex items-center gap-3 p-3 rounded-lg bg-accent/30 border border-border"
              >
                <CheckCircle2 className="size-4 text-success shrink-0" />
                <span className="text-sm">{o}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="bc-card rounded-xl p-6 flex flex-col">
          <div className="bc-eyebrow text-muted-foreground">
            Recruiter lens
          </div>
          <p className="font-display font-semibold text-lg mt-2 leading-snug">
            "Would I shortlist this person first?"
          </p>
          <button
            type="button"
            onClick={() => setEngineOpen(true)}
            className="mt-auto pt-6 w-full text-left cursor-pointer"
          >
            <span className="bc-btn-motion bc-btn-gold inline-flex w-full items-center justify-center py-3 rounded-lg font-semibold text-sm text-center">
              Run engine →
            </span>
          </button>
        </div>
      </div>

      <EngineModal
        pillar={engineOpen ? tool.slug : null}
        currentScore={liveScore}
        onClose={() => setEngineOpen(false)}
      />
    </div>
  );
}
