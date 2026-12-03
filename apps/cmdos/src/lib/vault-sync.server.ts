import {
  computeVaultEvidenceScore,
  type CpiPillar,
  type PillarScores,
} from "@bluechip/shared/cpi";
import { REWARD_BY_KEY } from "@bluechip/shared/rewards";
import { buildUpdatedCareerScores, normalizeCheckedPillars } from "./cpi-helpers";
import { grantCareerRewardForUser } from "./rewards.functions";

export type UnifiedProofInput = {
  id?: string;
  title: string;
  proofType: string;
  category?: string | null;
  description?: string;
  impact?: string;
  metric?: string;
  proofDate?: string | null;
  rawInput?: string;
  polishedBullet?: string;
  qualityScore?: number | null;
  qualityNote?: string;
};

export async function listUnifiedProofsForUser(userId: string) {
  const { supabaseAdmin } = await import("@bluechip/supabase/server");
  const { data, error } = await supabaseAdmin
    .from("career_proofs")
    .select(
      "id, title, proof_type, category, description, impact, metric, proof_date, polished_bullet, quality_score, quality_note, raw_input, created_at",
    )
    .eq("user_id", userId)
    .order("proof_date", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function syncVaultEvidenceScoreForUser(userId: string): Promise<{
  evidenceScore: number;
  cpi: number;
  scores: PillarScores;
  checkedPillars: CpiPillar[];
}> {
  const { supabaseAdmin } = await import("@bluechip/supabase/server");
  const [{ data: proofRows, error: proofErr }, { data: existing, error: scoreErr }] =
    await Promise.all([
      supabaseAdmin
        .from("career_proofs")
        .select("category, proof_type, metric, impact, description, polished_bullet, quality_score")
        .eq("user_id", userId),
      supabaseAdmin
        .from("career_scores")
        .select("*")
        .eq("user_id", userId)
        .maybeSingle(),
    ]);

  if (proofErr) throw new Error(proofErr.message);
  if (scoreErr) throw new Error(scoreErr.message);

  const proofs = proofRows ?? [];
  const evidenceScore = computeVaultEvidenceScore(proofs);

  const { nextScores, nextCheckedPillars, cpi } = buildUpdatedCareerScores(
    existing,
    "evidence",
    evidenceScore,
    { markChecked: proofs.length > 0 },
  );

  const finalCheckedPillars =
    proofs.length > 0
      ? nextCheckedPillars
      : normalizeCheckedPillars(nextCheckedPillars.filter((p) => p !== "evidence"));

  const { error: upErr } = await supabaseAdmin
    .from("career_scores")
    .upsert(
      {
        user_id: userId,
        ...nextScores,
        checked_pillars: finalCheckedPillars,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" },
    );
  if (upErr) throw new Error(upErr.message);

  const { error: pErr } = await supabaseAdmin
    .from("profiles")
    .update({ cpi_score: cpi })
    .eq("id", userId);
  if (pErr) throw new Error(pErr.message);

  return {
    evidenceScore,
    cpi,
    scores: nextScores,
    checkedPillars: finalCheckedPillars,
  };
}

export async function saveUnifiedProofForUser(userId: string, input: UnifiedProofInput) {
  const { supabaseAdmin } = await import("@bluechip/supabase/server");
  const row = {
    user_id: userId,
    title: input.title.trim(),
    proof_type: input.proofType.trim(),
    category: input.category ?? null,
    description: input.description ?? "",
    impact: input.impact ?? "",
    metric: input.metric ?? "",
    proof_date: input.proofDate ?? null,
    raw_input: input.rawInput ?? "",
    polished_bullet: input.polishedBullet ?? "",
    quality_score: input.qualityScore ?? null,
    quality_note: input.qualityNote ?? "",
  };

  if (input.id) {
    const { data: updated, error } = await supabaseAdmin
      .from("career_proofs")
      .update(row)
      .eq("id", input.id)
      .eq("user_id", userId)
      .select("id")
      .single();
    if (error || !updated) throw new Error(error?.message ?? "Career proof not found");

    const synced = await syncVaultEvidenceScoreForUser(userId);
    return {
      ok: true,
      id: updated.id,
      xpAwarded: 0,
      coinsAwarded: 0,
      dailyCapReached: false,
      actionLimitReached: false,
      dailyXpUsed: 0,
      dailyCoinsUsed: 0,
      evidenceScore: synced.evidenceScore,
      cpi: synced.cpi,
    };
  }

  const { data: inserted, error } = await supabaseAdmin
    .from("career_proofs")
    .insert(row)
    .select("id")
    .single();
  if (error || !inserted) throw new Error(error?.message ?? "Could not save career proof");

  const rule = REWARD_BY_KEY.career_proof;
  const reward = await grantCareerRewardForUser({
    userId,
    actionType: "career_proof",
    requestedXp: rule.xp,
    requestedCoins: rule.coins,
    claimKey: null,
    source: "career_proof",
    reason: `Career Proof: ${row.title}`,
  });

  const synced = await syncVaultEvidenceScoreForUser(userId);

  return {
    ok: true,
    id: inserted.id,
    xpAwarded: reward.awardedXp,
    coinsAwarded: reward.awardedCoins,
    dailyCapReached: reward.dailyCapReached,
    actionLimitReached: reward.actionLimitReached,
    dailyXpUsed: reward.dailyXpUsed,
    dailyCoinsUsed: reward.dailyCoinsUsed,
    evidenceScore: synced.evidenceScore,
    cpi: synced.cpi,
  };
}

export async function deleteUnifiedProofForUser(userId: string, proofId: string) {
  const { supabaseAdmin } = await import("@bluechip/supabase/server");
  const { error } = await supabaseAdmin
    .from("career_proofs")
    .delete()
    .eq("id", proofId)
    .eq("user_id", userId);
  if (error) throw new Error(error.message);

  const synced = await syncVaultEvidenceScoreForUser(userId);
  return {
    ok: true,
    evidenceScore: synced.evidenceScore,
    cpi: synced.cpi,
  };
}
