import { createServerFn } from "@tanstack/react-start";
import {
  buildDeterministicBriefingFallback,
  type BriefingPayload,
  type BriefingResponse,
  type BriefingTelemetrySnapshot,
} from "@bluechip/shared/briefings";
import { getIstDateIso } from "@bluechip/shared/rewards";
import type { createSupabaseUserClient } from "@bluechip/supabase/server";
import type { Json } from "@bluechip/supabase/types";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { generateAiObject, getAiModelId } from "./ai-provider.server";
import {
  buildBriefingTelemetrySnapshot,
  buildDailyBriefingPrompts,
  DAILY_BRIEFING_MAX_TOKENS,
  DAILY_BRIEFING_TEMPERATURE,
  DAILY_BRIEFING_TIMEOUT_MS,
  dailyBriefingAiSchema,
  normalizeDailyBriefingOutput,
  parseCachedBriefingPayload,
} from "./briefings-helpers";

const TIMELINE_WEEKS: Record<string, number> = {
  "3 months": 13,
  "6 months": 26,
  "12 months": 52,
};

function computeDayStats(
  createdAt: string | null | undefined,
  targetTimeline: string | null | undefined,
  istDate: string,
): { dayNumber: number; totalGoalDays: number | null } {
  const createdIst =
    createdAt && Number.isFinite(Date.parse(createdAt))
      ? getIstDateIso(new Date(createdAt))
      : istDate;
  const startMs = Date.parse(`${createdIst}T00:00:00Z`);
  const endMs = Date.parse(`${istDate}T00:00:00Z`);
  const diffDays =
    Number.isFinite(startMs) && Number.isFinite(endMs)
      ? Math.max(0, Math.floor((endMs - startMs) / 86_400_000))
      : 0;
  const totalWeeks = targetTimeline ? (TIMELINE_WEEKS[targetTimeline] ?? null) : null;
  return {
    dayNumber: Math.max(1, diffDays + 1),
    totalGoalDays: totalWeeks ? totalWeeks * 7 : null,
  };
}

function buildReadyResponse(params: {
  istDate: string;
  dayNumber: number;
  totalGoalDays: number | null;
  source: "ai" | "fallback";
  payload: BriefingPayload;
}): BriefingResponse {
  return {
    kind: "ready",
    istDate: params.istDate,
    dayNumber: params.dayNumber,
    totalGoalDays: params.totalGoalDays,
    source: params.source,
    payload: params.payload,
  };
}

type AuthedSupabaseClient = ReturnType<typeof createSupabaseUserClient>;

async function loadBriefingSnapshot(
  supabase: AuthedSupabaseClient,
  userId: string,
  istDate: string,
): Promise<
  { onboardingRequired: true } | { onboardingRequired: false; snapshot: BriefingTelemetrySnapshot }
> {
  const { data: profileRow, error: profileErr } = await supabase
    .from("profiles")
    .select(
      "first_name, job_title, industry, target_role, primary_goal, biggest_challenge, target_timeline, linkedin_status, last_promotion, years_experience, streak_days, cpi_score, created_at, onboarding_completed",
    )
    .eq("id", userId)
    .maybeSingle();
  if (profileErr) throw new Error(profileErr.message);
  if (!profileRow?.onboarding_completed) {
    return { onboardingRequired: true };
  }

  const [scoresRes, goalRes, jobsRes, reviewRes, proofsRes, missionsRes, goalDoneRes, coursesRes] =
    await Promise.all([
      supabase
        .from("career_scores")
        .select("clarity, authority, reach, evidence, energy, revenue, checked_pillars")
        .eq("user_id", userId)
        .maybeSingle(),
      supabase
        .from("diamond_goals")
        .select(
          "title, target_role, target_date, progress, goal_milestones(title, target_date, completed, sort_order)",
        )
        .eq("member_id", userId)
        .eq("status", "active")
        .order("updated_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
      supabase
        .from("jobs")
        .select("company, role, stage, follow_up_date")
        .eq("user_id", userId)
        .order("updated_at", { ascending: false })
        .limit(40),
      supabase
        .from("weekly_reviews")
        .select("week_start, moved_forward, blockers, next_priority")
        .eq("user_id", userId)
        .order("week_start", { ascending: false })
        .limit(1)
        .maybeSingle(),
      supabase
        .from("career_proofs")
        .select("title, metric, impact, description, polished_bullet")
        .eq("user_id", userId)
        .order("proof_date", { ascending: false, nullsFirst: false })
        .order("created_at", { ascending: false })
        .limit(30),
      supabase
        .from("user_missions")
        .select("status, completed_at, mission:missions(category, active)")
        .eq("user_id", userId),
      supabase
        .from("goal_mission_completions")
        .select("mission_slug")
        .eq("user_id", userId)
        .eq("completed_on", istDate),
      supabase
        .from("user_courses")
        .select("completed_modules, course_completed_at")
        .eq("user_id", userId),
    ]);

  if (scoresRes.error) throw new Error(scoresRes.error.message);
  if (goalRes.error) throw new Error(goalRes.error.message);
  if (jobsRes.error) throw new Error(jobsRes.error.message);
  if (reviewRes.error) throw new Error(reviewRes.error.message);
  if (proofsRes.error) throw new Error(proofsRes.error.message);
  if (missionsRes.error) throw new Error(missionsRes.error.message);
  if (goalDoneRes.error) throw new Error(goalDoneRes.error.message);
  if (coursesRes.error) throw new Error(coursesRes.error.message);

  const rawGoal = goalRes.data as {
    title: string;
    target_role?: string | null;
    target_date: string;
    progress?: number | null;
    goal_milestones?: Array<{
      title: string;
      target_date?: string | null;
      completed: boolean;
      sort_order?: number | null;
    }> | null;
  } | null;

  type MissionRow = {
    status: string | null;
    completed_at: string | null;
    mission: { category: string | null; active: boolean | null } | null;
  };
  const activeUserMissions = ((missionsRes.data ?? []) as unknown as MissionRow[])
    .filter((m): m is MissionRow & { mission: { category: string | null; active: true } } =>
      Boolean(m.mission && m.mission.active),
    )
    .map((m) => ({
      category: m.mission.category,
      status: m.status,
      completed_at: m.completed_at,
    }));

  const snapshot = buildBriefingTelemetrySnapshot({
    istDate,
    profile: profileRow,
    scores: scoresRes.data ?? null,
    goal: rawGoal
      ? {
          title: rawGoal.title,
          target_role: rawGoal.target_role,
          target_date: rawGoal.target_date,
          progress: rawGoal.progress,
          milestones: rawGoal.goal_milestones ?? [],
        }
      : null,
    jobs: jobsRes.data ?? [],
    weeklyReview: reviewRes.data ?? null,
    proofs: proofsRes.data ?? [],
    userMissions: activeUserMissions,
    goalCompletionsToday: (goalDoneRes.data ?? []).map((r) => String(r.mission_slug)),
    userCourses: coursesRes.data ?? [],
  });

  return { onboardingRequired: false, snapshot };
}

async function generateBriefingWithAi(
  snapshot: BriefingTelemetrySnapshot,
): Promise<{ payload: BriefingPayload; modelId: string }> {
  const { system, prompt } = buildDailyBriefingPrompts(snapshot);
  const modelId = getAiModelId();
  const rawOutput = await generateAiObject({
    system,
    prompt,
    schema: dailyBriefingAiSchema,
    model: modelId,
    timeoutMs: DAILY_BRIEFING_TIMEOUT_MS,
    maxOutputTokens: DAILY_BRIEFING_MAX_TOKENS,
    temperature: DAILY_BRIEFING_TEMPERATURE,
  });
  return {
    payload: normalizeDailyBriefingOutput(rawOutput),
    modelId,
  };
}

export const getDailyBriefing = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<BriefingResponse> => {
    const { supabase, userId } = context;
    const istDate = getIstDateIso();

    const [profileRes, cachedRes] = await Promise.all([
      supabase
        .from("profiles")
        .select("onboarding_completed, created_at, target_timeline")
        .eq("id", userId)
        .maybeSingle(),
      supabase
        .from("user_briefings")
        .select("payload")
        .eq("user_id", userId)
        .eq("ist_date", istDate)
        .maybeSingle(),
    ]);

    if (profileRes.error) throw new Error(profileRes.error.message);
    if (cachedRes.error) throw new Error(cachedRes.error.message);

    if (!profileRes.data?.onboarding_completed) {
      return { kind: "onboarding_required" };
    }

    const { dayNumber, totalGoalDays } = computeDayStats(
      profileRes.data.created_at,
      profileRes.data.target_timeline,
      istDate,
    );

    if (cachedRes.data) {
      const parsed = parseCachedBriefingPayload(cachedRes.data.payload);
      if (parsed) {
        return buildReadyResponse({
          istDate,
          dayNumber,
          totalGoalDays,
          source: "ai",
          payload: parsed,
        });
      }
    }

    const loaded = await loadBriefingSnapshot(supabase, userId, istDate);
    if (loaded.onboardingRequired) {
      return { kind: "onboarding_required" };
    }

    try {
      const { payload, modelId } = await generateBriefingWithAi(loaded.snapshot);
      const { supabaseAdmin } = await import("@bluechip/supabase/server");

      // Insert once per IST day; never overwrite if a concurrent load persisted first
      const { error: upsertErr } = await supabaseAdmin.from("user_briefings").upsert(
        {
          user_id: userId,
          ist_date: istDate,
          payload: payload as unknown as Json,
          model_id: modelId,
        },
        { onConflict: "user_id,ist_date", ignoreDuplicates: true },
      );
      if (upsertErr) {
        console.warn("[daily-briefing] failed to cache briefing:", upsertErr.message);
      } else {
        const { data: persisted } = await supabaseAdmin
          .from("user_briefings")
          .select("payload")
          .eq("user_id", userId)
          .eq("ist_date", istDate)
          .maybeSingle();
        const persistedPayload = persisted ? parseCachedBriefingPayload(persisted.payload) : null;
        if (persistedPayload) {
          return buildReadyResponse({
            istDate,
            dayNumber: loaded.snapshot.dayNumber,
            totalGoalDays: loaded.snapshot.totalGoalDays,
            source: "ai",
            payload: persistedPayload,
          });
        }
      }

      return buildReadyResponse({
        istDate,
        dayNumber: loaded.snapshot.dayNumber,
        totalGoalDays: loaded.snapshot.totalGoalDays,
        source: "ai",
        payload,
      });
    } catch (err) {
      console.warn(
        "[daily-briefing] falling back to deterministic brief:",
        err instanceof Error ? err.message : "unknown error",
      );
      const fallbackPayload = buildDeterministicBriefingFallback(loaded.snapshot);
      return buildReadyResponse({
        istDate,
        dayNumber: loaded.snapshot.dayNumber,
        totalGoalDays: loaded.snapshot.totalGoalDays,
        source: "fallback",
        payload: fallbackPayload,
      });
    }
  });
