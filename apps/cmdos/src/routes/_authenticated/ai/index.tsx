import { createFileRoute, Link } from "@tanstack/react-router";
import { COPILOTS } from "@bluechip/shared/copilots";
import { Brain, ShieldCheck } from "@phosphor-icons/react";
import { PageHeader } from "../tools/index";

export const Route = createFileRoute("/_authenticated/ai/")({
  head: () => ({ meta: [{ title: "AI Hub — Bluechip CareerOS™" }] }),
  component: AIHub,
});

function AIHub() {
  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      <PageHeader
        eyebrow="Intelligence Layer"
        title="AI Hub"
        subtitle="Enterprise-grade copilots, tuned to the C.A.R.E.E.R.™ Framework."
      />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mt-10">
        {COPILOTS.map((c) => {
          const isPrivateResumeStudio = c.slug === "resume-reviewer";
          return (
            <Link
              key={c.slug}
              to={isPrivateResumeStudio ? "/resume-studio" : "/ai/$slug"}
              params={isPrivateResumeStudio ? undefined : { slug: c.slug }}
              className="group bc-card bc-btn-motion text-left rounded-xl p-6 hover:border-border-control transition-colors relative overflow-hidden"
            >
              <div className="relative">
                <div className="size-10 rounded-lg bg-gold/15 border border-gold/40 grid place-items-center mb-5">
                  {isPrivateResumeStudio ? (
                    <ShieldCheck className="size-5 text-gold" />
                  ) : (
                    <Brain className="size-5 text-gold" />
                  )}
                </div>
                <h3 className="font-display font-bold text-lg">{c.name}</h3>
                <p className="text-sm text-muted-foreground mt-2">{c.tagline}</p>
                <div className="mt-5 bc-eyebrow text-gold">
                  {isPrivateResumeStudio ? "Open Resume Studio →" : "Launch →"}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
