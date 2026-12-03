import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { CPI_PILLARS, extractEngineScore } from "@bluechip/shared/cpi";
import { getIstWeekStartIso, REWARD_BY_KEY } from "@bluechip/shared/rewards";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { buildUpdatedCareerScores } from "./cpi-helpers";
import { grantCareerRewardForUser } from "./rewards.functions";

const inputSchema = z.object({
  pillar: z.enum(CPI_PILLARS),
  inputs: z.record(z.string().min(1).max(120), z.string().max(4000)),
});

export const runEngineAnalysis = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => inputSchema.parse(d))
  .handler(async ({ data, context }) => {
    const { userId } = context;
    const { ENGINES } = await import("@bluechip/shared/engines");
    const engine = ENGINES[data.pillar];
    if (!engine) throw new Error("Unknown engine");

    const LOVABLE_API_KEY = process.env.LOVABLE_API_KEY;
    if (!LOVABLE_API_KEY) throw new Error("AI Gateway not configured");

    const userBlock = Object.entries(data.inputs)
      .map(([k, v]) => `**${k}**: ${v}`)
      .join("\n");

    const aiRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: engine.systemPrompt },
          { role: "user", content: `Engine: ${engine.name}\n\nUser inputs:\n${userBlock}` },
        ],
      }),
    });

    if (aiRes.status === 429) throw new Error("Rate limit reached. Try again shortly.");
    if (aiRes.status === 402) throw new Error("AI credits exhausted. Add credits in Lovable settings.");
    if (!aiRes.ok) {
      const t = await aiRes.text().catch(() => "");
      throw new Error(`AI error: ${t.slice(0, 200)}`);
    }
    const json = (await aiRes.json()) as any;
    const content: string = json.choices?.[0]?.message?.content ?? "";
    if (!content) throw new Error("Empty AI response");

    const score = extractEngineScore(content, data.pillar);

    // Update career_scores + checked_pillars + recompute CPI and award weekly pillar check reward when we got a valid score
    let updatedScores: Record<string, number> | null = null;
    let checkedPillars: string[] | null = null;
    let newCpi: number | null = null;
    let xpAwarded = 0;
    let coinsAwarded = 0;
    let dailyCapReached = false;
    let alreadyClaimed = false;
    if (score !== null) {
      const { supabaseAdmin } = await import("@bluechip/supabase/server");
      const { data: existing } = await supabaseAdmin
        .from("career_scores")
        .select("*")
        .eq("user_id", userId)
        .maybeSingle();

      const { nextScores, nextCheckedPillars, cpi } = buildUpdatedCareerScores(
        existing,
        data.pillar,
        score,
      );

      const { error: upErr } = await supabaseAdmin
        .from("career_scores")
        .upsert(
          {
            user_id: userId,
            ...nextScores,
            checked_pillars: nextCheckedPillars,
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

      const weekStart = getIstWeekStartIso();
      const rule = REWARD_BY_KEY.pillar_check;
      const reward = await grantCareerRewardForUser({
        userId,
        actionType: "pillar_check",
        requestedXp: rule.xp,
        requestedCoins: rule.coins,
        claimKey: `pillar_check:${data.pillar}:${weekStart}`,
        source: `pillar_check:${data.pillar}`,
        reason: `Pillar check: ${engine.domain}`,
      });
      xpAwarded = reward.awardedXp;
      coinsAwarded = reward.awardedCoins;
      dailyCapReached = reward.dailyCapReached;
      alreadyClaimed = reward.alreadyClaimed;

      updatedScores = nextScores;
      checkedPillars = nextCheckedPillars;
      newCpi = cpi;
    }

    return {
      analysis: content,
      score,
      pillar: data.pillar,
      updatedScores,
      checkedPillars,
      cpi: newCpi,
      xpAwarded,
      coinsAwarded,
      dailyCapReached,
      alreadyClaimed,
    };
  });
