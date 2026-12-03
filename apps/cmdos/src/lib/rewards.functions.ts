import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getIstDateIso, type DailyRewardStatus } from "@bluechip/shared/rewards";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  buildDailyRewardStatus,
  mapGrantRewardRow,
  mapStorePurchaseRow,
  normalizeTransactionRows,
  type GrantRewardResult,
  type StorePurchaseResult,
  type TransactionListItem,
} from "./rewards-helpers";

export type { GrantRewardResult, StorePurchaseResult, TransactionListItem };

export async function fetchDailyRewardStatusForUser(userId: string): Promise<DailyRewardStatus> {
  const { supabaseAdmin } = await import("@bluechip/supabase/server");
  const todayIst = getIstDateIso();

  const [earnedRes, proofClaimsRes] = await Promise.all([
    supabaseAdmin
      .from("xp_events")
      .select("amount, coins_delta")
      .eq("user_id", userId)
      .eq("ist_date", todayIst)
      .eq("event_kind", "earn"),
    supabaseAdmin
      .from("reward_claims")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("action_type", "career_proof")
      .eq("ist_date", todayIst),
  ]);

  if (earnedRes.error) throw new Error(earnedRes.error.message);
  if (proofClaimsRes.error) throw new Error(proofClaimsRes.error.message);

  return buildDailyRewardStatus(earnedRes.data ?? [], proofClaimsRes.count ?? 0);
}

export async function grantCareerRewardForUser(params: {
  userId: string;
  actionType: "career_proof" | "job_stage" | "weekly_review" | "pillar_check";
  requestedXp: number;
  requestedCoins: number;
  claimKey?: string | null;
  source: string;
  reason: string;
}): Promise<GrantRewardResult> {
  const { supabaseAdmin } = await import("@bluechip/supabase/server");
  const { data, error } = await supabaseAdmin.rpc("grant_career_reward", {
    _user_id: params.userId,
    _action_type: params.actionType,
    _requested_xp: params.requestedXp,
    _requested_coins: params.requestedCoins,
    _claim_key: params.claimKey ?? undefined,
    _source: params.source,
    _reason: params.reason,
  });

  if (error) throw new Error(error.message);
  const row = Array.isArray(data) ? data[0] : data;
  if (!row) throw new Error("Failed to evaluate career reward");
  return mapGrantRewardRow(row as unknown as Record<string, unknown>);
}

export async function consumeExtraResumeCheckForUser(
  userId: string,
): Promise<{ consumed: boolean; remainingCredits: number }> {
  const { supabaseAdmin } = await import("@bluechip/supabase/server");
  const { data, error } = await supabaseAdmin.rpc("consume_extra_resume_check", {
    _user_id: userId,
  });
  if (error) throw new Error(error.message);
  const row = Array.isArray(data) ? data[0] : data;
  return {
    consumed: Boolean(row?.consumed),
    remainingCredits: Number(row?.remaining_credits ?? 0),
  };
}

export const getDailyRewardStatus = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabaseAdmin } = await import("@bluechip/supabase/server");
    const [status, profileRes] = await Promise.all([
      fetchDailyRewardStatusForUser(context.userId),
      supabaseAdmin
        .from("profiles")
        .select("coins, streak_shields, extra_resume_checks")
        .eq("id", context.userId)
        .maybeSingle(),
    ]);
    if (profileRes.error) throw new Error(profileRes.error.message);

    return {
      ...status,
      coins: profileRes.data?.coins ?? 0,
      streakShields: profileRes.data?.streak_shields ?? 0,
      extraResumeChecks: profileRes.data?.extra_resume_checks ?? 0,
    };
  });

export const buyStoreItem = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z.object({ itemSlug: z.enum(["extra_resume_check", "streak_shield"]) }).parse(d),
  )
  .handler(async ({ data, context }): Promise<StorePurchaseResult> => {
    const { supabaseAdmin } = await import("@bluechip/supabase/server");
    const { data: rpcData, error } = await supabaseAdmin.rpc("purchase_store_item", {
      _user_id: context.userId,
      _item_slug: data.itemSlug,
    });
    if (error) throw new Error(error.message);
    const row = Array.isArray(rpcData) ? rpcData[0] : rpcData;
    if (!row) throw new Error("Store purchase could not be completed");
    return mapStorePurchaseRow(row as unknown as Record<string, unknown>);
  });

export const consumeExtraResumeCheck = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    return consumeExtraResumeCheckForUser(context.userId);
  });

export const listTransactions = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z
      .object({
        filter: z.enum(["all", "earn", "spend"]).default("all"),
        limit: z.number().int().min(1).max(100).default(50),
        offset: z.number().int().min(0).default(0),
      })
      .default({ filter: "all", limit: 50, offset: 0 })
      .parse(d),
  )
  .handler(
    async ({
      data,
      context,
    }): Promise<{ items: TransactionListItem[]; total: number; hasMore: boolean }> => {
      const { supabase, userId } = context;

      let query = supabase
        .from("xp_events")
        .select("id, amount, coins_delta, event_kind, source, reason, ist_date, created_at", {
          count: "exact",
        })
        .eq("user_id", userId);

      if (data.filter === "earn") {
        query = query.or("event_kind.eq.earn,event_kind.eq.legacy,amount.gt.0,coins_delta.gt.0");
      } else if (data.filter === "spend") {
        query = query.or("event_kind.eq.spend,coins_delta.lt.0");
      }

      const {
        data: rows,
        count,
        error,
      } = await query
        .order("created_at", { ascending: false })
        .range(data.offset, data.offset + data.limit - 1);

      if (error) throw new Error(error.message);

      const items = normalizeTransactionRows(rows ?? []);
      const total = count ?? items.length;
      return {
        items,
        total,
        hasMore: data.offset + items.length < total,
      };
    },
  );
