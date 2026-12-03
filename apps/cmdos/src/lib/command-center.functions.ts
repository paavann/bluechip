import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { CPI_PILLARS, isQuantifiedProof } from "@bluechip/shared/cpi";
import { getIstDateIso, getIstWeekStartIso, REWARD_BY_KEY } from "@bluechip/shared/rewards";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  evaluateFoundationMilestones,
  normalizeCheckedPillars,
  type MilestoneProgress,
} from "./cpi-helpers";
import { grantCareerRewardForUser } from "./rewards.functions";
import {
  deleteUnifiedProofForUser,
  saveUnifiedProofForUser,
} from "./vault-sync.server";

const milestoneSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(1).max(160),
  description: z.string().trim().max(600).default(""),
  targetDate: z.string().date().nullable().optional(),
  sortOrder: z.number().int().min(0).max(20),
});

const goalSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(1).max(180),
  targetRole: z.string().trim().max(160).default(""),
  targetDate: z.string().date(),
  timeline: z.string().trim().max(40).default("90 days"),
  milestones: z.array(milestoneSchema).min(3).max(5),
});

export type DiamondGoal = {
  id: string;
  title: string;
  target_role: string | null;
  target_date: string;
  timeline: string | null;
  progress: number;
  status: string;
  milestones: Array<{
    id: string;
    title: string;
    description: string;
    target_date: string | null;
    completed: boolean;
    completed_at: string | null;
    sort_order: number;
  }>;
};

export type FoundationAction = MilestoneProgress;

export type CareerProof = {
  id: string;
  title: string;
  proof_type: string;
  category: string | null;
  description: string;
  impact: string;
  metric: string;
  proof_date: string | null;
  polished_bullet: string;
  quality_score: number | null;
  quality_note: string;
  raw_input: string;
  created_at: string;
};

export type WeeklyReview = {
  id: string;
  week_start: string;
  moved_forward: string;
  blockers: string;
  next_priority: string;
};

const proofSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(1).max(160),
  proofType: z.string().trim().min(1).max(60),
  category: z.string().trim().max(60).nullable().optional(),
  description: z.string().trim().max(1200).default(""),
  impact: z.string().trim().max(600).default(""),
  metric: z.string().trim().max(160).default(""),
  proofDate: z.string().date().nullable().optional(),
  rawInput: z.string().trim().max(2000).default(""),
  polishedBullet: z.string().trim().max(1200).default(""),
  qualityScore: z.number().min(0).max(100).nullable().optional(),
  qualityNote: z.string().trim().max(600).default(""),
});

const weeklyReviewSchema = z.object({
  movedForward: z.string().trim().max(1200).default(""),
  blockers: z.string().trim().max(1200).default(""),
  nextPriority: z.string().trim().max(600).default(""),
});

function startOfWeekIso() {
  return getIstWeekStartIso();
}

export const getCommandCenter = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const weekStart = startOfWeekIso();
    const todayIst = getIstDateIso();
    const [goalRes, scoresRes, xpRes, proofRes, reviewRes, weeklyCompletionRes, claimsRes] =
      await Promise.all([
        supabase
          .from("diamond_goals")
          .select("id, title, target_role, target_date, timeline, progress, status, goal_milestones(id, title, description, target_date, completed, completed_at, sort_order)")
          .eq("member_id", userId)
          .eq("status", "active")
          .order("updated_at", { ascending: false })
          .limit(1)
          .maybeSingle(),
        supabase
          .from("career_scores")
          .select("clarity, authority, reach, evidence, energy, revenue, checked_pillars")
          .eq("user_id", userId)
          .maybeSingle(),
        supabase
          .from("xp_events")
          .select("id, amount, coins_delta, event_kind, source, reason, ist_date, created_at")
          .eq("user_id", userId)
          .order("created_at", { ascending: false })
          .limit(50),
        supabase
          .from("career_proofs")
          .select(
            "id, title, proof_type, category, description, impact, metric, proof_date, polished_bullet, quality_score, quality_note, raw_input, created_at",
          )
          .eq("user_id", userId)
          .order("proof_date", { ascending: false, nullsFirst: false })
          .order("created_at", { ascending: false }),
        supabase
          .from("weekly_reviews")
          .select("id, week_start, moved_forward, blockers, next_priority")
          .eq("user_id", userId)
          .eq("week_start", weekStart)
          .maybeSingle(),
        supabase
          .from("goal_mission_completions")
          .select("mission_slug, xp_awarded, completed_on")
          .eq("user_id", userId)
          .like("mission_slug", "%:weekly:%")
          .gte("completed_on", weekStart),
        supabase
          .from("reward_claims")
          .select("action_type, claim_key, ist_date")
          .eq("user_id", userId)
          .gte("ist_date", weekStart),
      ]);

    if (goalRes.error) throw new Error(goalRes.error.message);
    if (scoresRes.error) throw new Error(scoresRes.error.message);
    if (xpRes.error) throw new Error(xpRes.error.message);
    if (proofRes.error) throw new Error(proofRes.error.message);
    if (reviewRes.error) throw new Error(reviewRes.error.message);
    if (weeklyCompletionRes.error) throw new Error(weeklyCompletionRes.error.message);
    if (claimsRes.error) throw new Error(claimsRes.error.message);

    const row = goalRes.data as any;
    const goal: DiamondGoal | null = row
      ? {
          id: row.id,
          title: row.title,
          target_role: row.target_role,
          target_date: row.target_date,
          timeline: row.timeline,
          progress: row.progress,
          status: row.status,
          milestones: [...(row.goal_milestones ?? [])].sort((a: any, b: any) => a.sort_order - b.sort_order),
        }
      : null;
    const proofs = (proofRes.data ?? []) satisfies CareerProof[];
    const quantifiedProofCount = proofs.filter(isQuantifiedProof).length;
    const actions = evaluateFoundationMilestones({
      scores: scoresRes.data,
      checkedPillars: scoresRes.data?.checked_pillars,
      hasActiveGoal: Boolean(goal),
      quantifiedProofCount,
    });
    const claims = claimsRes.data ?? [];
    const proofsRewardedToday = claims.filter(
      (claim) => claim.action_type === "career_proof" && claim.ist_date === todayIst,
    ).length;
    const pillarChecksThisWeek = claims
      .filter((claim) => claim.action_type === "pillar_check" && claim.claim_key)
      .map((claim) => String(claim.claim_key).split(":")[1] ?? "")
      .filter(Boolean);

    return {
      goal,
      actions,
      quantifiedProofCount,
      recentXp: xpRes.data ?? [],
      proofs,
      weeklyReview: (reviewRes.data ?? null) as WeeklyReview | null,
      proofsRewardedToday,
      pillarChecksThisWeek,
      weeklyProgress: {
        weekStart,
        completedActions: (weeklyCompletionRes.data ?? []).length,
        completedSlugs: (weeklyCompletionRes.data ?? []).map((item) => item.mission_slug.split(":weekly:")[0]),
        xp: (xpRes.data ?? [])
          .filter(
            (event) =>
              (event.ist_date ?? event.created_at.slice(0, 10)) >= weekStart &&
              (event.event_kind === "earn" || event.event_kind === "legacy"),
          )
          .reduce((sum, event) => sum + event.amount, 0),
      },
    };
  });

export const saveCareerProof = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => proofSchema.parse(input))
  .handler(async ({ data, context }) => {
    return saveUnifiedProofForUser(context.userId, {
      id: data.id,
      title: data.title,
      proofType: data.proofType,
      category: data.category ?? null,
      description: data.description,
      impact: data.impact,
      metric: data.metric,
      proofDate: data.proofDate ?? null,
      rawInput: data.rawInput,
      polishedBullet: data.polishedBullet,
      qualityScore: data.qualityScore ?? null,
      qualityNote: data.qualityNote,
    });
  });

export const deleteCareerProof = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    return deleteUnifiedProofForUser(context.userId, data.id);
  });

export const saveWeeklyReview = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => weeklyReviewSchema.parse(input))
  .handler(async ({ data, context }) => {
    const weekStart = startOfWeekIso();
    const { error } = await context.supabase.from("weekly_reviews").upsert({
      user_id: context.userId,
      week_start: weekStart,
      moved_forward: data.movedForward,
      blockers: data.blockers,
      next_priority: data.nextPriority,
    }, { onConflict: "user_id,week_start" });
    if (error) throw new Error(error.message);

    const hasContent = Boolean(
      data.movedForward.trim() || data.blockers.trim() || data.nextPriority.trim(),
    );
    if (!hasContent) {
      return {
        ok: true,
        xpAwarded: 0,
        coinsAwarded: 0,
        dailyCapReached: false,
        alreadyClaimed: false,
        emptyReflection: true,
        dailyXpUsed: 0,
        dailyCoinsUsed: 0,
      };
    }

    const rule = REWARD_BY_KEY.weekly_review;
    const reward = await grantCareerRewardForUser({
      userId: context.userId,
      actionType: "weekly_review",
      requestedXp: rule.xp,
      requestedCoins: rule.coins,
      claimKey: `weekly_review:${weekStart}`,
      source: `weekly_review:${weekStart}`,
      reason: `Weekly Career Review (${weekStart})`,
    });

    return {
      ok: true,
      xpAwarded: reward.awardedXp,
      coinsAwarded: reward.awardedCoins,
      dailyCapReached: reward.dailyCapReached,
      alreadyClaimed: reward.alreadyClaimed,
      emptyReflection: false,
      dailyXpUsed: reward.dailyXpUsed,
      dailyCoinsUsed: reward.dailyCoinsUsed,
    };
  });

export const saveDiamondGoal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => goalSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    let goalId = data.id;

    if (goalId) {
      const { data: updated, error } = await supabase
        .from("diamond_goals")
        .update({
          title: data.title,
          target_role: data.targetRole || null,
          target_date: data.targetDate,
          timeline: data.timeline || "90 days",
        })
        .eq("id", goalId)
        .eq("member_id", userId)
        .select("id")
        .single();
      if (error || !updated) throw new Error(error?.message ?? "Goal not found");
    } else {
      const { data: created, error } = await supabase
        .from("diamond_goals")
        .insert({
          member_id: userId,
          title: data.title,
          target_role: data.targetRole || null,
          target_date: data.targetDate,
          timeline: data.timeline || "90 days",
        })
        .select("id")
        .single();
      if (error || !created) throw new Error(error?.message ?? "Could not create goal");
      goalId = created.id;
    }

    if (!goalId) throw new Error("Goal could not be saved");

    const incomingIds = data.milestones.flatMap((milestone) => milestone.id ? [milestone.id] : []);
    let deleteQuery = supabase.from("goal_milestones").delete().eq("goal_id", goalId);
    if (incomingIds.length) deleteQuery = deleteQuery.not("id", "in", `(${incomingIds.join(",")})`);
    const { error: deleteError } = await deleteQuery;
    if (deleteError) throw new Error(deleteError.message);

    const rows = data.milestones.map((milestone) => ({
      ...(milestone.id ? { id: milestone.id } : {}),
      goal_id: goalId,
      title: milestone.title,
      description: milestone.description,
      target_date: milestone.targetDate ?? null,
      sort_order: milestone.sortOrder,
    }));
    const { error: milestoneError } = await supabase.from("goal_milestones").upsert(rows, { onConflict: "id" });
    if (milestoneError) throw new Error(milestoneError.message);

    const { data: profile, error: profileReadError } = await supabase
      .from("profiles")
      .select("primary_goal, target_role")
      .eq("id", userId)
      .single();
    if (profileReadError) throw new Error(profileReadError.message);
    if (!profile.primary_goal || !profile.target_role) {
      const { supabaseAdmin } = await import("@bluechip/supabase/server");
      const { error: profileError } = await supabaseAdmin
        .from("profiles")
        .update({
          primary_goal: profile.primary_goal || data.title,
          target_role: profile.target_role || data.targetRole || null,
        })
        .eq("id", userId);
      if (profileError) throw new Error(profileError.message);
    }

    return { id: goalId };
  });

export const toggleGoalMilestone = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ id: z.string().uuid(), completed: z.boolean() }).parse(input))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: milestone, error } = await supabase
      .from("goal_milestones")
      .update({ completed: data.completed, completed_at: data.completed ? new Date().toISOString() : null })
      .eq("id", data.id)
      .select("id, goal_id, diamond_goals!inner(member_id)")
      .single();
    if (error || !milestone || (milestone as any).diamond_goals?.member_id !== userId) {
      throw new Error(error?.message ?? "Milestone not found");
    }
    return { ok: true };
  });

export const completeFoundationAction = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ slug: z.enum(["career-checkup", "ninety-day-goal", "achievement-stack"]) }).parse(input))
  .handler(async ({ data, context }) => {
    const { userId } = context;
    const { supabaseAdmin } = await import("@bluechip/supabase/server");

    if (data.slug === "ninety-day-goal") {
      const { count, error } = await supabaseAdmin
        .from("diamond_goals")
        .select("id", { count: "exact", head: true })
        .eq("member_id", userId)
        .eq("status", "active");
      if (error) throw new Error(error.message);
      if (!count) throw new Error("Set an active 90-day goal first");
    }
    if (data.slug === "career-checkup") {
      const { data: scores, error } = await supabaseAdmin
        .from("career_scores")
        .select("clarity, authority, reach, evidence, energy, revenue, checked_pillars")
        .eq("user_id", userId)
        .maybeSingle();
      if (error) throw new Error(error.message);
      const checked = new Set(normalizeCheckedPillars(scores?.checked_pillars));
      const allDone =
        Boolean(scores) &&
        CPI_PILLARS.every((pillar) => checked.has(pillar) && Number(scores![pillar]) > 0);
      if (!allDone) throw new Error("Complete all six C.A.R.E.E.R. checks first");
    }
    if (data.slug === "achievement-stack") {
      const { data: proofRows, error } = await supabaseAdmin
        .from("career_proofs")
        .select("metric, impact, description, polished_bullet")
        .eq("user_id", userId);
      if (error) throw new Error(error.message);
      const quantifiedCount = (proofRows ?? []).filter(isQuantifiedProof).length;
      if (quantifiedCount < 3) {
        throw new Error("Save at least three achievements with numbers first");
      }
    }

    const missionSlug = `diamond-foundation:${data.slug}`;
    const { error: insertError } = await supabaseAdmin.from("goal_mission_completions").insert({
      user_id: userId,
      mission_slug: missionSlug,
      completed_on: getIstDateIso(),
      xp_awarded: 0,
    });
    if (insertError) {
      if ((insertError as any).code === "23505") return { alreadyDone: true, xp: 0 };
      throw new Error(insertError.message);
    }

    return { alreadyDone: false, xp: 0 };
  });