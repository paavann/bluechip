import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  toggleSprintStepList,
  type MoonlightCalibration,
  type MoonlightOpportunity,
  type MoonlightRunnableServiceSlug,
  type MoonlightServiceRunRecord,
} from "@bluechip/shared/moonlight";
import { redactResumeContactPii, type ProfileResumeMeta } from "@bluechip/shared/profile-resume";
import type { createSupabaseUserClient } from "@bluechip/supabase/server";
import type { Json } from "@bluechip/supabase/types";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { generateAiObject } from "./ai-provider.server";
import {
  bioCopyAiSchema,
  buildMoonlightServicePrompts,
  buildOpportunityRadarPrompts,
  icpPlatformsAiSchema,
  mapDbCalibrationRow,
  mapDbOpportunityRow,
  mapDbServiceRunRow,
  MOONLIGHT_AI_TIMEOUT_MS,
  moonlightCalibrationInputSchema,
  normalizeMoonlightServiceOutput,
  normalizeOpportunityRadarItems,
  offerBuilderAiSchema,
  opportunityRadarAiSchema,
  outreachKitAiSchema,
  rateModelerAiSchema,
  runMoonlightServiceInputSchema,
  safetyPlannerAiSchema,
  skillAuditAiSchema,
  type MoonlightTelemetryContext,
} from "./moonlight-helpers";
import { parseStoredProfileResumeMeta } from "./profile-resume-helpers";

type AuthedSupabaseClient = ReturnType<typeof createSupabaseUserClient>;

const SERVICE_SCHEMA_MAP: Record<MoonlightRunnableServiceSlug, z.ZodTypeAny> = {
  skill_audit: skillAuditAiSchema,
  offer_builder: offerBuilderAiSchema,
  rate_modeler: rateModelerAiSchema,
  bio_copy: bioCopyAiSchema,
  icp_platforms: icpPlatformsAiSchema,
  outreach_kit: outreachKitAiSchema,
  safety_planner: safetyPlannerAiSchema,
};

export async function loadMoonlightTelemetry(
  supabase: AuthedSupabaseClient,
  userId: string,
): Promise<{
  ctx: MoonlightTelemetryContext;
  resumeMeta: ProfileResumeMeta | null;
  proofsCount: number;
}> {
  const [profileRes, scoresRes, resumeRes, proofsRes, revenueRes, coursesRes, calibrationRes] =
    await Promise.all([
      supabase
        .from("profiles")
        .select(
          "first_name, job_title, industry, current_company, city, years_experience, target_role, primary_goal, biggest_challenge, cpi_score",
        )
        .eq("id", userId)
        .maybeSingle(),
      supabase
        .from("career_scores")
        .select("clarity, authority, reach, evidence, energy, revenue")
        .eq("user_id", userId)
        .maybeSingle(),
      supabase
        .from("member_resumes")
        .select(
          "file_name, file_size_bytes, page_count, word_count, extracted_text, structured_summary, summary_status, updated_at",
        )
        .eq("user_id", userId)
        .maybeSingle(),
      supabase
        .from("career_proofs")
        .select("title, metric, impact, polished_bullet")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(12),
      supabase
        .from("revenue_sessions")
        .select("current_ctc, market_range_median")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
      supabase
        .from("user_courses")
        .select("course_slug, course_completed_at")
        .eq("user_id", userId)
        .not("course_completed_at", "is", null),
      supabase.from("moonlight_profiles").select("*").eq("user_id", userId).maybeSingle(),
    ]);

  if (profileRes.error) throw new Error(profileRes.error.message);
  if (scoresRes.error) throw new Error(scoresRes.error.message);
  if (resumeRes.error) throw new Error(resumeRes.error.message);
  if (proofsRes.error) throw new Error(proofsRes.error.message);
  if (revenueRes.error) throw new Error(revenueRes.error.message);
  if (coursesRes.error) throw new Error(coursesRes.error.message);
  if (calibrationRes.error) throw new Error(calibrationRes.error.message);

  const profileRow = profileRes.data;
  const scoresRow = scoresRes.data;
  const scores = {
    clarity: scoresRow?.clarity ?? 0,
    authority: scoresRow?.authority ?? 0,
    reach: scoresRow?.reach ?? 0,
    evidence: scoresRow?.evidence ?? 0,
    energy: scoresRow?.energy ?? 0,
    revenue: scoresRow?.revenue ?? 0,
  };

  const hints = {
    jobTitle: profileRow?.job_title ?? null,
    industry: profileRow?.industry ?? null,
    yearsExperience: profileRow?.years_experience ?? null,
  };

  const resumeMeta = resumeRes.data ? parseStoredProfileResumeMeta(resumeRes.data, hints) : null;
  const calibration = mapDbCalibrationRow(calibrationRes.data);
  const proofs = proofsRes.data ?? [];

  const ctx: MoonlightTelemetryContext = {
    profile: {
      firstName: profileRow?.first_name ?? "Operator",
      jobTitle: profileRow?.job_title ?? null,
      industry: profileRow?.industry ?? null,
      currentCompany: profileRow?.current_company ?? null,
      city: profileRow?.city ?? null,
      yearsExperience: profileRow?.years_experience ?? null,
      targetRole: profileRow?.target_role ?? null,
      primaryGoal: profileRow?.primary_goal ?? null,
      biggestChallenge: profileRow?.biggest_challenge ?? null,
    },
    cpiScore: profileRow?.cpi_score ?? 0,
    scores,
    resume:
      resumeRes.data && resumeMeta
        ? {
            fileName: resumeMeta.fileName,
            summary: resumeMeta.structuredSummary,
            redactedText: redactResumeContactPii(resumeRes.data.extracted_text),
          }
        : null,
    proofs: proofs.map((p) => ({
      title: p.title,
      metric: p.metric,
      impact: p.impact,
      polishedBullet: p.polished_bullet,
    })),
    latestRevenue: revenueRes.data
      ? {
          currentCtcLakhs: revenueRes.data.current_ctc,
          marketMedianLakhs: revenueRes.data.market_range_median,
        }
      : null,
    completedCourses: (coursesRes.data ?? []).map((c) => c.course_slug),
    calibration,
  };

  return {
    ctx,
    resumeMeta,
    proofsCount: proofs.length,
  };
}

export type MoonlightWorkspaceData = {
  hasResume: boolean;
  resumeMeta: ProfileResumeMeta | null;
  profileSummary: {
    jobTitle: string | null;
    industry: string | null;
    city: string | null;
    yearsExperience: number | null;
    cpiScore: number;
    scores: Record<string, number>;
    proofsCount: number;
  };
  calibration: MoonlightCalibration;
  opportunities: MoonlightOpportunity[];
  serviceRuns: MoonlightServiceRunRecord[];
};

export const getMoonlightWorkspace = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<MoonlightWorkspaceData> => {
    const { supabase, userId } = context;
    const [{ ctx, resumeMeta, proofsCount }, oppRes, runRes] = await Promise.all([
      loadMoonlightTelemetry(supabase, userId),
      supabase
        .from("moonlight_opportunities")
        .select("*")
        .eq("user_id", userId)
        .order("is_saved", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(40),
      supabase
        .from("moonlight_service_runs")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(40),
    ]);

    if (oppRes.error) throw new Error(oppRes.error.message);
    if (runRes.error) throw new Error(runRes.error.message);

    const opportunities = (oppRes.data ?? []).map(mapDbOpportunityRow);
    const serviceRuns = (runRes.data ?? [])
      .map(mapDbServiceRunRow)
      .filter((r): r is MoonlightServiceRunRecord => r !== null);

    return {
      hasResume: Boolean(resumeMeta),
      resumeMeta,
      profileSummary: {
        jobTitle: ctx.profile.jobTitle,
        industry: ctx.profile.industry,
        city: ctx.profile.city,
        yearsExperience: ctx.profile.yearsExperience,
        cpiScore: ctx.cpiScore,
        scores: ctx.scores,
        proofsCount,
      },
      calibration: ctx.calibration,
      opportunities,
      serviceRuns,
    };
  });

export const saveMoonlightCalibration = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => moonlightCalibrationInputSchema.parse(d))
  .handler(async ({ data, context }): Promise<MoonlightCalibration> => {
    const { supabase, userId } = context;
    const { data: saved, error } = await supabase
      .from("moonlight_profiles")
      .upsert(
        {
          user_id: userId,
          weekly_hours: data.weeklyHours,
          monthly_target_inr: data.monthlyTargetInr,
          visibility_mode: data.visibilityMode,
          day_job_constraints: data.dayJobConstraints,
          preferred_formats: data.preferredFormats,
          additional_notes: data.additionalNotes,
        },
        { onConflict: "user_id" },
      )
      .select("*")
      .single();

    if (error) throw new Error(error.message);
    return mapDbCalibrationRow(saved);
  });

export const runOpportunityRadar = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<MoonlightOpportunity[]> => {
    const { supabase, userId } = context;
    const { ctx } = await loadMoonlightTelemetry(supabase, userId);

    if (!ctx.resume) {
      throw new Error(
        "Please attach your Profile Resume first so Opportunity Radar can tailor moonlighting paths to your actual background.",
      );
    }

    const { system, prompt } = buildOpportunityRadarPrompts(ctx);
    const rawOutput = await generateAiObject({
      system,
      prompt,
      schema: opportunityRadarAiSchema,
      timeoutMs: MOONLIGHT_AI_TIMEOUT_MS,
      maxOutputTokens: 3200,
      temperature: 0.35,
    });

    const batchId = crypto.randomUUID();
    const items = normalizeOpportunityRadarItems(rawOutput, batchId);

    // Clear previous unsaved radar batches while preserving all saved paths & sprint progress.
    const { error: pruneErr } = await supabase
      .from("moonlight_opportunities")
      .delete()
      .eq("user_id", userId)
      .eq("is_saved", false);
    if (pruneErr) throw new Error(pruneErr.message);

    const insertPayload = items.map((item) => ({
      user_id: userId,
      batch_id: item.batchId,
      title: item.title,
      category: item.category,
      tagline: item.tagline,
      fit_rationale: item.fitRationale,
      resume_signals: item.resumeSignals,
      est_monthly_min_inr: item.estMonthlyMinInr,
      est_monthly_max_inr: item.estMonthlyMaxInr,
      est_hourly_inr: item.estHourlyInr,
      hours_per_week: item.hoursPerWeek,
      time_to_first_rupee: item.timeToFirstRupee,
      conflict_risk: item.conflictRisk,
      visibility_fit: item.visibilityFit,
      is_saved: false,
      sprint_steps: item.sprintSteps as unknown as Json,
    }));

    const { error: insErr } = await supabase.from("moonlight_opportunities").insert(insertPayload);
    if (insErr) throw new Error(insErr.message);

    const { data: allRows, error: listErr } = await supabase
      .from("moonlight_opportunities")
      .select("*")
      .eq("user_id", userId)
      .order("is_saved", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(40);
    if (listErr) throw new Error(listErr.message);

    return (allRows ?? []).map(mapDbOpportunityRow);
  });

export const runMoonlightService = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => runMoonlightServiceInputSchema.parse(d))
  .handler(async ({ data, context }): Promise<MoonlightServiceRunRecord> => {
    const { supabase, userId } = context;
    const { ctx } = await loadMoonlightTelemetry(supabase, userId);

    let selectedOpportunity: MoonlightOpportunity | null = null;
    if (data.opportunityId) {
      const { data: oppRow, error: oppErr } = await supabase
        .from("moonlight_opportunities")
        .select("*")
        .eq("id", data.opportunityId)
        .eq("user_id", userId)
        .maybeSingle();
      if (oppErr) throw new Error(oppErr.message);
      if (!oppRow) throw new Error("Selected Moonlight opportunity was not found.");
      selectedOpportunity = mapDbOpportunityRow(oppRow);
    }

    const { system, prompt } = buildMoonlightServicePrompts(data.serviceSlug, ctx, {
      opportunity: selectedOpportunity,
      customFocus: data.customFocus ?? null,
    });

    const schema = SERVICE_SCHEMA_MAP[data.serviceSlug];
    const raw = await generateAiObject({
      system,
      prompt,
      schema,
      timeoutMs: MOONLIGHT_AI_TIMEOUT_MS,
      maxOutputTokens: 2800,
      temperature: 0.3,
    });

    const normalized = normalizeMoonlightServiceOutput(data.serviceSlug, raw);

    const { data: savedRun, error: insErr } = await supabase
      .from("moonlight_service_runs")
      .insert({
        user_id: userId,
        opportunity_id: selectedOpportunity?.id ?? null,
        service_slug: data.serviceSlug,
        input_payload: {
          customFocus: data.customFocus?.trim() || null,
          opportunityTitle: selectedOpportunity?.title ?? null,
        } as unknown as Json,
        output_payload: normalized.data as unknown as Json,
      })
      .select("*")
      .single();

    if (insErr) throw new Error(insErr.message);
    const mapped = mapDbServiceRunRow(savedRun);
    if (!mapped) throw new Error("Could not map saved service run.");
    return mapped;
  });

export const toggleSaveOpportunity = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z.object({ opportunityId: z.string().uuid(), isSaved: z.boolean() }).parse(d),
  )
  .handler(async ({ data, context }): Promise<MoonlightOpportunity> => {
    const { supabase, userId } = context;
    const { data: updated, error } = await supabase
      .from("moonlight_opportunities")
      .update({ is_saved: data.isSaved })
      .eq("id", data.opportunityId)
      .eq("user_id", userId)
      .select("*")
      .maybeSingle();

    if (error) throw new Error(error.message);
    if (!updated) throw new Error("Moonlight opportunity not found.");
    return mapDbOpportunityRow(updated);
  });

export const toggleMoonlightSprintStep = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z.object({ opportunityId: z.string().uuid(), stepId: z.string().min(1).max(60) }).parse(d),
  )
  .handler(async ({ data, context }): Promise<MoonlightOpportunity> => {
    const { supabase, userId } = context;
    const { data: existing, error: fetchErr } = await supabase
      .from("moonlight_opportunities")
      .select("*")
      .eq("id", data.opportunityId)
      .eq("user_id", userId)
      .maybeSingle();

    if (fetchErr) throw new Error(fetchErr.message);
    if (!existing) throw new Error("Moonlight opportunity not found.");

    const current = mapDbOpportunityRow(existing);
    const toggled = toggleSprintStepList(current.sprintSteps, data.stepId);

    const { data: updated, error: updErr } = await supabase
      .from("moonlight_opportunities")
      .update({
        is_saved: true,
        sprint_steps: toggled.steps as unknown as Json,
      })
      .eq("id", data.opportunityId)
      .eq("user_id", userId)
      .select("*")
      .single();

    if (updErr) throw new Error(updErr.message);
    return mapDbOpportunityRow(updated);
  });
