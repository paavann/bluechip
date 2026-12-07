import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  BookmarkSimple,
  ChatText,
  Compass,
  CircleNotch as Loader2,
  RocketLaunch,
} from "@phosphor-icons/react";
import { useMe } from "@/components/layout/AppShell";
import { MoonlightCalibrationBar } from "@/components/moonlight/MoonlightCalibrationBar";
import { MoonlightCoachChat } from "@/components/moonlight/MoonlightCoachChat";
import { MoonlightDiscoverView } from "@/components/moonlight/MoonlightDiscoverView";
import { MoonlightLaunchStudioView } from "@/components/moonlight/MoonlightLaunchStudioView";
import { MoonlightTrackerView } from "@/components/moonlight/MoonlightTrackerView";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getMoonlightWorkspace } from "@/lib/moonlight.functions";
import { PageHeader } from "./tools/index";

const moonlightSearchSchema = z.object({
  tab: z.enum(["discover", "studio", "tracker", "chat"]).optional(),
  opportunityId: z.string().uuid().optional(),
});

export const Route = createFileRoute("/_authenticated/moonlight")({
  validateSearch: (search) => moonlightSearchSchema.parse(search),
  head: () => ({ meta: [{ title: "Moonlight — Bluechip CareerOS™" }] }),
  component: MoonlightPage,
});

type MoonlightTab = "discover" | "studio" | "tracker" | "chat";

function MoonlightPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data: meData } = useMe();
  const fetchWorkspace = useServerFn(getMoonlightWorkspace);

  const workspaceQuery = useQuery({
    queryKey: ["moonlight-workspace"],
    queryFn: () => fetchWorkspace(),
    staleTime: 20_000,
  });

  const activeTab: MoonlightTab = search.tab ?? "discover";
  const [selectedOpportunityId, setSelectedOpportunityId] = useState<string | null>(
    search.opportunityId ?? null,
  );

  useEffect(() => {
    if (search.opportunityId) {
      setSelectedOpportunityId(search.opportunityId);
    }
  }, [search.opportunityId]);

  function switchTab(nextTab: MoonlightTab, oppId?: string | null) {
    if (oppId !== undefined) {
      setSelectedOpportunityId(oppId);
    }
    void navigate({
      search: (prev) => ({
        ...prev,
        tab: nextTab === "discover" ? undefined : nextTab,
        opportunityId: oppId !== undefined ? (oppId ?? undefined) : prev.opportunityId,
      }),
      replace: true,
    });
  }

  if (workspaceQuery.isLoading || !workspaceQuery.data || !meData) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-20 grid place-items-center">
        <Loader2 className="size-5 animate-spin text-gold" aria-hidden="true" />
      </div>
    );
  }

  const workspace = workspaceQuery.data;
  const savedCount = workspace.opportunities.filter((o) => o.isSaved).length;
  const latestSkillAudit =
    workspace.serviceRuns.find((r) => r.serviceSlug === "skill_audit") ?? null;

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 space-y-8">
      <PageHeader
        eyebrow="Side-Income Engine"
        title="Moonlight"
        subtitle="Discover realistic side-income paths from your Profile Resume, package and price offers, verify day-job safety, and brainstorm live with your Moonlight Coach."
      />

      <MoonlightCalibrationBar userId={meData.profile.id} workspace={workspace} />

      <Tabs
        value={activeTab}
        onValueChange={(next) => switchTab(next as MoonlightTab)}
        className="space-y-6"
      >
        <div className="border-b border-border pb-3">
          <TabsList className="h-auto bg-card/50 border border-border p-1 rounded-xl">
            <TabsTrigger
              value="discover"
              className="gap-2 px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em]"
            >
              <Compass className="size-4" aria-hidden="true" />
              Discover ({workspace.opportunities.length})
            </TabsTrigger>
            <TabsTrigger
              value="studio"
              className="gap-2 px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em]"
            >
              <RocketLaunch className="size-4" aria-hidden="true" />
              Launch Studio
            </TabsTrigger>
            <TabsTrigger
              value="tracker"
              className="gap-2 px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em]"
            >
              <BookmarkSimple className="size-4" aria-hidden="true" />
              Saved Paths ({savedCount})
            </TabsTrigger>
            <TabsTrigger
              value="chat"
              className="gap-2 px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em]"
            >
              <ChatText className="size-4" aria-hidden="true" />
              Moonlight Coach
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="discover" className="mt-0">
          <MoonlightDiscoverView
            hasResume={workspace.hasResume}
            opportunities={workspace.opportunities}
            latestSkillAudit={latestSkillAudit}
            onOpenLaunchStudio={(oppId) => switchTab("studio", oppId)}
            onOpenCoachChat={(oppId) => switchTab("chat", oppId)}
          />
        </TabsContent>

        <TabsContent value="studio" className="mt-0">
          <MoonlightLaunchStudioView
            hasResume={workspace.hasResume}
            opportunities={workspace.opportunities}
            selectedOpportunityId={selectedOpportunityId}
            onSelectOpportunity={setSelectedOpportunityId}
            serviceRuns={workspace.serviceRuns}
          />
        </TabsContent>

        <TabsContent value="tracker" className="mt-0">
          <MoonlightTrackerView
            opportunities={workspace.opportunities}
            onOpenLaunchStudio={(oppId) => switchTab("studio", oppId)}
            onOpenCoachChat={(oppId) => switchTab("chat", oppId)}
            onSwitchToDiscover={() => switchTab("discover")}
          />
        </TabsContent>

        <TabsContent value="chat" className="mt-0">
          <MoonlightCoachChat
            hasResume={workspace.hasResume}
            opportunities={workspace.opportunities}
            selectedOpportunityId={selectedOpportunityId}
            onSelectOpportunity={setSelectedOpportunityId}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
