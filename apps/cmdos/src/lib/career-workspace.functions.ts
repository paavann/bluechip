import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  clampScore,
  computeCpi,
  computeVaultEvidenceScore,
  type CpiPillar,
} from "@bluechip/shared/cpi";
import {
  PILLAR_CONFIG,
  PILLARS,
  type Assessment,
  type EvidenceEntry,
  type JsonValue,
  type Pillar,
  type WorkspaceSnapshot,
} from "@bluechip/shared/career-workspace";
import { getIstWeekStartIso, REWARD_BY_KEY } from "@bluechip/shared/rewards";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { buildUpdatedCareerScores, normalizeCheckedPillars } from "./cpi-helpers";
import { grantCareerRewardForUser } from "./rewards.functions";
import {
  deleteUnifiedProofForUser,
  listUnifiedProofsForUser,
  saveUnifiedProofForUser,
} from "./vault-sync.server";

const pillarSchema = z.enum(PILLARS);
const analysisInput = z.object({
  pillar: pillarSchema.exclude(["evidence"]),
  formData: z.record(z.string(), z.unknown()),
  followupTranscript: z
    .array(z.object({ role: z.string(), content: z.string() }))
    .max(4)
    .default([]),
});

async function admin() {
  return (await import("@bluechip/supabase/server")).supabaseAdmin;
}

function asString(value: unknown, fallback = ""): string {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value.map(String).join("\n");
  if (value === null || value === undefined) return fallback;
  return String(value);
}

function asNumber(value: unknown, fallback = 0): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function asIntRange(value: unknown, min = 0, max = 100): number {
  return clampScore(asNumber(value, min), min, max);
}

function asStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.map(String) : [];
}

function cleanJson(text: string): Record<string, JsonValue> {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i)?.[1] ?? text;
  const start = fenced.indexOf("{");
  const end = fenced.lastIndexOf("}");
  if (start < 0 || end < start) {
    throw new Error("The analysis returned an incomplete result. Please try again.");
  }
  return JSON.parse(fenced.slice(start, end + 1)) as Record<string, JsonValue>;
}

async function callAi(system: string, input: Record<string, JsonValue>) {
  const key = process.env.LOVABLE_API_KEY;
  if (!key) throw new Error("AI Gateway not configured.");
  const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "google/gemini-2.5-flash",
      messages: [
        { role: "system", content: system },
        { role: "user", content: `Return JSON only. Member context:\n${JSON.stringify(input)}` },
      ],
    }),
  });
  if (response.status === 429) throw new Error("Rate limit reached. Try again shortly.");
  if (response.status === 402) {
    throw new Error("AI credits exhausted. Add credits in Lovable settings.");
  }
  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as {
      message?: string;
      error?: { message?: string };
    };
    throw new Error(
      body.message ?? body.error?.message ?? "BlueChip AI could not complete this analysis.",
    );
  }
  const body = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  return cleanJson(body.choices?.[0]?.message?.content ?? "");
}

function assessmentFrom(
  row: Record<string, JsonValue>,
  pillar: Pillar,
  overrideScore?: number,
): Assessment {
  const score = overrideScore ?? Number(row[`${pillar}_score`] ?? row["total_score"] ?? 0);
  const breakdown = Object.entries(row)
    .filter(
      ([key, value]) =>
        key.endsWith("_score") &&
        key !== `${pillar}_score` &&
        key !== "total_score" &&
        typeof value === "number",
    )
    .map(([key, value]) => ({
      label: key.replace(/_score$/, "").replaceAll("_", " "),
      score: Number(value),
      reasoning: String(row["score_reasoning"] ?? ""),
    }));
  return {
    id: String(row.id),
    pillar,
    score,
    createdAt: String(row.created_at),
    verdict: String(row["verdict"] ?? row["score_reasoning"] ?? "Your next move is now clear."),
    reasoning: String(row["score_reasoning"] ?? ""),
    breakdown,
    contentJson: JSON.stringify(row),
  };
}

const tableFor: Record<Exclude<Pillar, "evidence">, string> = {
  clarity: "clarity_sessions",
  authority: "authority_sessions",
  reach: "reach_sessions",
  energy: "energy_sessions",
  revenue: "revenue_sessions",
};

function buildSessionInsertRow(
  pillar: Exclude<Pillar, "evidence">,
  userId: string,
  formData: Record<string, unknown>,
  followupTranscript: Array<{ role: string; content: string }>,
  output: Record<string, JsonValue>,
): { row: Record<string, unknown>; score: number } {
  const serializedForm = JSON.parse(JSON.stringify(formData)) as JsonValue;
  const serializedTranscript = JSON.parse(JSON.stringify(followupTranscript)) as JsonValue;

  switch (pillar) {
    case "clarity": {
      const score = asIntRange(output.clarity_score, 1, 100);
      return {
        score,
        row: {
          user_id: userId,
          clarity_score: score,
          specificity_score: asIntRange(output.specificity_score, 0, 100),
          market_gap_score: asIntRange(output.market_gap_score, 0, 100),
          velocity_score: asIntRange(output.velocity_score, 0, 100),
          north_star_role: asString(output.north_star_role, "Target Role"),
          persona_statement: asString(output.persona_statement),
          market_gap_analysis: asString(output.market_gap_analysis),
          upskill_plan: asString(output.upskill_plan),
          score_reasoning: asString(output.score_reasoning || output.verdict),
          positioning_headlines: asStringArray(output.positioning_headlines),
          power_signals: asStringArray(output.power_signals),
          form_data: serializedForm,
          followup_transcript: serializedTranscript,
        },
      };
    }
    case "authority": {
      const score = asIntRange(output.authority_score, 1, 100);
      return {
        score,
        row: {
          user_id: userId,
          authority_score: score,
          thought_leadership_score: asIntRange(output.thought_leadership_score, 0, 100),
          consistency_score: asIntRange(output.consistency_score, 0, 100),
          recognition_score: asIntRange(output.recognition_score, 0, 100),
          framework_strength_score: asIntRange(output.framework_strength_score, 0, 100),
          framework_name: asString(output.framework_name, "Signature Framework"),
          framework_illustration: asString(output.framework_illustration),
          framework_structure: asStringArray(output.framework_structure),
          authority_audit: asString(output.authority_audit),
          this_weeks_action: asString(output.this_weeks_action),
          score_reasoning: asString(output.score_reasoning || output.verdict),
          form_data: serializedForm,
          followup_transcript: serializedTranscript,
        },
      };
    }
    case "reach": {
      const brand = asIntRange(output.brand_score, 0, 25);
      const findPeople = asIntRange(output.find_people_score, 0, 25);
      const insights = asIntRange(output.insights_score ?? output.engage_insights_score, 0, 25);
      const relationships = asIntRange(
        output.relationships_score ?? output.build_relationships_score,
        0,
        25,
      );
      const rawTotal = output.reach_score ?? brand + findPeople + insights + relationships;
      const score = asIntRange(rawTotal, 1, 100);
      return {
        score,
        row: {
          user_id: userId,
          reach_score: score,
          brand_score: brand,
          find_people_score: findPeople,
          insights_score: insights,
          relationships_score: relationships,
          visibility_audit: asString(output.visibility_audit),
          seven_day_sprint: asStringArray(output.seven_day_sprint),
          thirty_day_trajectory: asStringArray(output.thirty_day_trajectory),
          score_reasoning: asString(output.score_reasoning || output.verdict),
          form_data: serializedForm,
          followup_transcript: serializedTranscript,
        },
      };
    }
    case "energy": {
      const clarityThought = asIntRange(output.clarity_thought_score, 0, 20);
      const command = asIntRange(output.command_room_score ?? output.command_score, 0, 20);
      const composure = asIntRange(output.composure_score, 0, 20);
      const conviction = asIntRange(output.conviction_score, 0, 20);
      const consideration = asIntRange(output.consideration_score, 0, 20);
      const rawTotal =
        output.energy_score ?? clarityThought + command + composure + conviction + consideration;
      const score = asIntRange(rawTotal, 1, 100);
      return {
        score,
        row: {
          user_id: userId,
          energy_score: score,
          clarity_thought_score: clarityThought,
          command_room_score: command,
          composure_score: composure,
          conviction_score: conviction,
          consideration_score: consideration,
          presence_audit: asString(output.presence_audit),
          fixes_list: asStringArray(output.fixes_list ?? output.five_fixes),
          weekly_practice: asStringArray(output.weekly_practice),
          practice_checks: {},
          score_reasoning: asString(output.score_reasoning || output.verdict),
          form_data: serializedForm,
          followup_transcript: serializedTranscript,
        },
      };
    }
    case "revenue": {
      const score = asIntRange(output.revenue_score, 1, 100);
      return {
        score,
        row: {
          user_id: userId,
          revenue_score: score,
          market_alignment_score: asIntRange(output.market_alignment_score, 0, 100),
          negotiation_readiness_score: asIntRange(output.negotiation_readiness_score, 0, 100),
          current_ctc: asNumber(output.current_ctc ?? formData.current_ctc, 0),
          market_range_low: asNumber(output.market_range_low ?? output.range_low, 0),
          market_range_median: asNumber(output.market_range_median ?? output.range_median, 0),
          market_range_high: asNumber(output.market_range_high ?? output.range_high, 0),
          gap_analysis: asString(output.gap_analysis),
          leverage_points: asStringArray(output.leverage_points),
          sources_used: asStringArray(output.sources_used ?? output.sources),
          score_reasoning: asString(output.score_reasoning || output.verdict),
          form_data: serializedForm,
        },
      };
    }
  }
}

export const getCareerWorkspace = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<WorkspaceSnapshot> => {
    const { userId } = context;
    const db = await admin();

    const [{ data: profile }, { data: scoreRow }, proofs, { data: rewrites }] = await Promise.all([
      db
        .from("profiles")
        .select("id, job_title, industry, primary_goal, target_timeline, cpi_score")
        .eq("id", userId)
        .maybeSingle(),
      db.from("career_scores").select("*").eq("user_id", userId).maybeSingle(),
      listUnifiedProofsForUser(userId),
      db
        .from("energy_rewrites")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(20),
    ]);

    const scores: Record<Pillar, number> = {
      clarity: scoreRow?.clarity ?? 0,
      authority: scoreRow?.authority ?? 0,
      reach: scoreRow?.reach ?? 0,
      evidence: scoreRow?.evidence ?? 0,
      energy: scoreRow?.energy ?? 0,
      revenue: scoreRow?.revenue ?? 0,
    };
    const checkedPillars = normalizeCheckedPillars(scoreRow?.checked_pillars);

    const sessionResults = await Promise.all(
      (["clarity", "authority", "reach", "energy", "revenue"] as const).map(async (pillar) => {
        const { data: rows } = await db
          .from(tableFor[pillar] as "clarity_sessions")
          .select("*")
          .eq("user_id", userId)
          .order("created_at", { ascending: false })
          .limit(1);
        return { pillar, row: (rows?.[0] ?? null) as unknown as Record<string, JsonValue> | null };
      }),
    );

    const latest: Partial<Record<Pillar, Assessment>> = {};
    for (const { pillar, row } of sessionResults) {
      if (row) {
        latest[pillar] = assessmentFrom(row, pillar, scores[pillar] || undefined);
      }
    }

    const evidence: EvidenceEntry[] = proofs.map((entry) => ({
      id: entry.id,
      title: entry.title,
      proof_type: entry.proof_type,
      category: entry.category || entry.proof_type || "Achievement",
      description: entry.description,
      impact: entry.impact,
      metric: entry.metric,
      proof_date: entry.proof_date,
      polished_bullet: entry.polished_bullet || entry.impact || entry.description || entry.title,
      quality_score: entry.quality_score,
      quality_note: entry.quality_note || entry.metric,
      raw_input: entry.raw_input || entry.description,
      created_at: entry.created_at,
    }));

    if (evidence.length > 0) {
      const vaultScore = computeVaultEvidenceScore(evidence);
      const qualities = evidence.map((entry) =>
        typeof entry.quality_score === "number" ? entry.quality_score : 75,
      );
      const avg = qualities.reduce((sum, q) => sum + q, 0) / evidence.length;
      const quantity = Math.min(40, evidence.length * 5);
      const quality = Math.round(avg * 0.4);
      const diversity = Math.min(20, new Set(evidence.map((entry) => entry.category)).size * 4);
      latest.evidence = {
        id: "vault",
        pillar: "evidence",
        score: scores.evidence || vaultScore,
        createdAt: String(evidence[0]!.created_at),
        verdict: `${evidence.length} proof points are now working for you.`,
        reasoning:
          "Evidence is scored from vault quantity, average quality and category diversity.",
        breakdown: [
          {
            label: "Quantity",
            score: quantity,
            reasoning: `${evidence.length} saved achievements`,
          },
          { label: "Quality", score: quality, reasoning: `${Math.round(avg)} average quality` },
          {
            label: "Diversity",
            score: diversity,
            reasoning: `${new Set(evidence.map((entry) => entry.category)).size} evidence categories`,
          },
        ],
        contentJson: JSON.stringify({ entries: evidence }),
      };
    }

    return {
      member: {
        id: userId,
        role_title: profile?.job_title ?? null,
        industry: profile?.industry ?? null,
        career_goal: profile?.primary_goal ?? null,
        target_timeline: profile?.target_timeline ?? null,
      },
      cpi: computeCpi(scores),
      checkedPillars,
      scores,
      latest,
      evidence,
      rewrites: (rewrites ?? []).map((r) => ({
        id: r.id,
        context_type: r.context_type,
        rewritten_text: r.rewritten_text,
        original_text: r.original_text,
        created_at: r.created_at,
      })),
    };
  });

export const askCareerFollowup = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v) => analysisInput.parse(v))
  .handler(async ({ data }) => {
    const followupContext = JSON.parse(
      JSON.stringify({ form_data: data.formData, transcript: data.followupTranscript }),
    ) as Record<string, JsonValue>;
    const output = await callAi(
      `You are a direct, warm BlueChip ${data.pillar} expert. Ask exactly one short question that will materially sharpen this assessment. Do not repeat a form question. This is follow-up ${Math.floor(data.followupTranscript.length / 2) + 1} of 2. Return JSON with one key: question.`,
      followupContext,
    );
    return {
      question: String(
        output.question ?? "What outcome would make this analysis most valuable right now?",
      ),
    };
  });

export const generateCareerAssessment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v) => analysisInput.parse(v))
  .handler(async ({ data, context: serverContext }) => {
    const { userId } = serverContext;
    const db = await admin();

    const aiContext = JSON.parse(JSON.stringify(data.formData)) as Record<string, JsonValue>;
    const { data: profile } = await db
      .from("profiles")
      .select(
        "id, job_title, industry, years_experience, primary_goal, target_timeline, target_role",
      )
      .eq("id", userId)
      .maybeSingle();

    if (data.pillar !== "clarity") {
      const { data: clarity } = await db
        .from("clarity_sessions")
        .select("persona_statement, north_star_role")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      Object.assign(aiContext, { base_profile: profile, clarity_context: clarity });
    }
    if (["reach", "energy"].includes(data.pillar)) {
      const { data: authority } = await db
        .from("authority_sessions")
        .select("framework_name")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      aiContext.authority_context = authority;
    }

    const prompts: Record<Exclude<Pillar, "evidence">, string> = {
      clarity:
        "You are BlueChip CareerOS's Career Clarity Strategist. Score specificity, market gap and velocity 0-100 and calculate clarity_score (1-100). Return JSON keys: clarity_score, specificity_score, market_gap_score, velocity_score, score_reasoning, verdict, persona_statement, positioning_headlines (3), north_star_role, power_signals (3), market_gap_analysis, upskill_plan (4-5 timeline-bound actions). Be direct, warm and specific to an Indian senior professional.",
      authority:
        "You are BlueChip CareerOS's Authority Strategist. Framework strength matters most. Return JSON keys: authority_score (1-100), thought_leadership_score, consistency_score, recognition_score, framework_strength_score, score_reasoning, verdict, framework_name, framework_structure (3-5 elements), framework_illustration, authority_audit, this_weeks_action. Scores are 0-100.",
      reach:
        "You are BlueChip CareerOS's Visibility Strategist. Score four SSI-aligned pillars 0-25. Return JSON keys: reach_score (1-100), brand_score, find_people_score, engage_insights_score, build_relationships_score, score_reasoning, verdict, visibility_audit, seven_day_sprint (7 exact actions), thirty_day_trajectory (4 weekly milestones). The reach_score is the sum.",
      energy:
        "You are BlueChip CareerOS's Executive Presence Coach. Score five elements 0-20. Return JSON keys: energy_score (1-100), clarity_thought_score, command_score, composure_score, conviction_score, consideration_score, score_reasoning, verdict, presence_audit, five_fixes (5), weekly_practice (Monday-Friday actions). The energy_score is the sum.",
      revenue:
        "You are BlueChip CareerOS's India Compensation Strategist. Ground estimates in current Indian market conventions and clearly label estimates when live verification is unavailable. Return JSON keys: revenue_score (1-100), market_alignment_score, negotiation_readiness_score, score_reasoning, verdict, range_low, range_median, range_high (numbers in INR Lakhs), current_ctc, gap_analysis, leverage_points (3-5), sources (array of source names/URLs or labeled estimate basis), transparency_line.",
    };

    const output = await callAi(prompts[data.pillar], {
      ...aiContext,
      followup_transcript: data.followupTranscript,
    });

    const { row, score } = buildSessionInsertRow(
      data.pillar,
      userId,
      data.formData,
      data.followupTranscript,
      output,
    );

    if (data.pillar === "clarity") {
      const profilePatch: {
        job_title?: string;
        industry?: string;
        years_experience?: number;
        primary_goal?: string;
        target_timeline?: string;
      } = {};
      if (data.formData.role_title) profilePatch.job_title = String(data.formData.role_title);
      if (data.formData.industry) profilePatch.industry = String(data.formData.industry);
      if (data.formData.years_experience !== undefined && data.formData.years_experience !== "") {
        profilePatch.years_experience = Math.max(
          0,
          Math.round(Number(data.formData.years_experience) || 0),
        );
      }
      if (data.formData.career_goal) profilePatch.primary_goal = String(data.formData.career_goal);
      if (data.formData.target_timeline) {
        profilePatch.target_timeline = String(data.formData.target_timeline);
      }
      if (Object.keys(profilePatch).length > 0) {
        await db.from("profiles").update(profilePatch).eq("id", userId);
      }
    }

    const { data: saved, error } = await db
      .from(tableFor[data.pillar] as "clarity_sessions")
      .insert(row as never)
      .select("*")
      .single();
    if (error || !saved) throw new Error(error?.message ?? "The assessment could not be saved.");

    const { data: existingScores } = await db
      .from("career_scores")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle();

    const { nextScores, nextCheckedPillars, cpi } = buildUpdatedCareerScores(
      existingScores,
      data.pillar as CpiPillar,
      score,
    );

    const { error: scoreUpErr } = await db.from("career_scores").upsert(
      {
        user_id: userId,
        ...nextScores,
        checked_pillars: nextCheckedPillars,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" },
    );
    if (scoreUpErr) throw new Error(scoreUpErr.message);

    const { error: profileUpErr } = await db
      .from("profiles")
      .update({ cpi_score: cpi })
      .eq("id", userId);
    if (profileUpErr) throw new Error(profileUpErr.message);

    const weekStart = getIstWeekStartIso();
    const rule = REWARD_BY_KEY.pillar_check;
    const reward = await grantCareerRewardForUser({
      userId,
      actionType: "pillar_check",
      requestedXp: rule.xp,
      requestedCoins: rule.coins,
      claimKey: `pillar_check:${data.pillar}:${weekStart}`,
      source: `pillar_check:${data.pillar}`,
      reason: `Pillar check: ${PILLAR_CONFIG[data.pillar].name}`,
    });

    return {
      assessment: assessmentFrom(saved as unknown as Record<string, JsonValue>, data.pillar, score),
      score,
      cpi,
      updatedScores: nextScores,
      checkedPillars: nextCheckedPillars,
      xpAwarded: reward.awardedXp,
      coinsAwarded: reward.awardedCoins,
      dailyCapReached: reward.dailyCapReached,
      alreadyClaimed: reward.alreadyClaimed,
    };
  });

export const polishEvidence = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v) =>
    z
      .object({
        rawInput: z.string().min(10),
        numbers: z.string().optional(),
        category: z.string().min(1),
      })
      .parse(v),
  )
  .handler(async ({ data }) => {
    const output = await callAi(
      "You are an executive resume writer. Turn the achievement into one concise Q-STAR bullet. Never invent numbers; use [ADD NUMBER: e.g. X%] where proof is missing. Return JSON keys polished_bullet, quality_score (0-100), quality_note.",
      JSON.parse(JSON.stringify(data)) as Record<string, JsonValue>,
    );
    return {
      polished_bullet: String(output.polished_bullet ?? ""),
      quality_score: clampScore(Number(output.quality_score ?? 0), 0, 100),
      quality_note: String(output.quality_note ?? ""),
    };
  });

export const saveEvidence = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v) =>
    z
      .object({
        id: z.string().uuid().optional(),
        title: z.string().trim().max(160).optional(),
        rawInput: z.string().min(1),
        polishedBullet: z.string().min(1),
        qualityScore: z.number().min(0).max(100),
        qualityNote: z.string(),
        category: z.string(),
        metric: z.string().max(160).optional(),
      })
      .parse(v),
  )
  .handler(async ({ data, context }) => {
    const derivedTitle =
      data.title?.trim() || data.polishedBullet.trim().slice(0, 80) || "Career Achievement";
    return saveUnifiedProofForUser(context.userId, {
      id: data.id,
      title: derivedTitle,
      proofType: data.category || "Achievement",
      category: data.category,
      description: data.rawInput,
      impact: data.polishedBullet,
      metric: data.metric ?? "",
      rawInput: data.rawInput,
      polishedBullet: data.polishedBullet,
      qualityScore: Math.round(data.qualityScore),
      qualityNote: data.qualityNote,
    });
  });

export const deleteEvidence = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v) => z.object({ id: z.string().uuid() }).parse(v))
  .handler(async ({ data, context }) => {
    return deleteUnifiedProofForUser(context.userId, data.id);
  });

export const rewriteExecutiveMessage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v) =>
    z.object({ text: z.string().min(10), contextType: z.string().min(1) }).parse(v),
  )
  .handler(async ({ data, context }) => {
    const output = await callAi(
      "You are an Indian corporate executive communication coach. Preserve meaning, remove hedging, increase clarity and authority. Return JSON keys rewritten_text and what_changed (array of specific changes).",
      JSON.parse(JSON.stringify(data)) as Record<string, JsonValue>,
    );
    const db = await admin();
    const { data: saved, error } = await db
      .from("energy_rewrites")
      .insert({
        user_id: context.userId,
        original_text: data.text,
        context_type: data.contextType,
        rewritten_text: String(output.rewritten_text ?? ""),
        what_changed: asStringArray(output.what_changed),
      })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return saved;
  });
