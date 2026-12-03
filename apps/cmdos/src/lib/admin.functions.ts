import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  computeExpiryIsoFromPreset,
  dateInputToEndOfIstIso,
  isValidEmail,
  normalizeEmail,
  resolveEffectiveMembershipStatus,
  type MembershipStatus,
} from "@bluechip/shared/membership";
import { getIstDateIso } from "@bluechip/shared/rewards";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

async function assertAdmin(supabase: any, userId: string) {
  const { data, error } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .eq("role", "admin")
    .maybeSingle();
  if (error || !data) throw new Error("Forbidden: admin only");
}

async function getAdmin() {
  const mod = await import("@bluechip/supabase/server");
  return mod.supabaseAdmin;
}

export type AdminMemberRow = {
  id: string;
  email: string;
  display_name: string;
  stored_status: MembershipStatus;
  effective_status: MembershipStatus;
  expires_at: string | null;
  note: string;
  user_id: string | null;
  created_at: string;
  updated_at: string;
  // Linked profile & coaching telemetry (null/defaults before first sign-in)
  first_name: string | null;
  last_name: string | null;
  headline: string | null;
  job_title: string | null;
  industry: string | null;
  current_company: string | null;
  city: string | null;
  years_experience: number | null;
  linkedin_url: string | null;
  linkedin_status: string | null;
  primary_goal: string | null;
  biggest_challenge: string | null;
  target_role: string | null;
  target_timeline: string | null;
  last_promotion: string | null;
  onboarding_completed: boolean;
  last_active_date: string | null;
  xp: number;
  level: number;
  coins: number;
  streak_days: number;
  cpi_score: number;
  scores: {
    clarity: number;
    authority: number;
    reach: number;
    evidence: number;
    energy: number;
    revenue: number;
  };
  missions_completed: number;
  jobs_total: number;
  jobs_active: number;
  jobs_interview: number;
  jobs_offer: number;
  courses_in_progress: number;
  courses_completed: number;
  ai_conversations: number;
  is_admin: boolean;
};

export const adminOverview = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);
    const admin = await getAdmin();

    const [users, today, xpAgg, top] = await Promise.all([
      admin.from("profiles").select("id", { count: "exact", head: true }),
      admin
        .from("profiles")
        .select("id", { count: "exact", head: true })
        .eq("last_active_date", getIstDateIso()),
      admin.from("xp_events").select("amount"),
      admin
        .from("profiles")
        .select("id, display_name, xp, level")
        .order("xp", { ascending: false })
        .limit(10),
    ]);

    const totalXp = (xpAgg.data ?? []).reduce((s: number, r: any) => s + (r.amount || 0), 0);

    return {
      totalUsers: users.count ?? 0,
      activeToday: today.count ?? 0,
      totalXp,
      topUsers: top.data ?? [],
    };
  });

export const adminListMemberships = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z
      .object({
        search: z.string().max(160).optional(),
        status: z.enum(["all", "active", "paused", "expired"]).optional(),
        goal: z.string().max(80).optional(),
        industry: z.string().max(80).optional(),
      })
      .parse(d ?? {}),
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const admin = await getAdmin();

    const { data: allowlist, error } = await admin
      .from("approved_members")
      .select("id, email, display_name, status, expires_at, note, user_id, created_at, updated_at")
      .order("created_at", { ascending: false })
      .limit(2000);
    if (error) throw new Error(error.message);

    const linkedIds = Array.from(
      new Set((allowlist ?? []).flatMap((m) => (m.user_id ? [m.user_id] : []))),
    );

    const [profilesR, scoresR, missionsR, jobsR, coursesR, convR, rolesR] = linkedIds.length
      ? await Promise.all([
          admin.from("profiles").select("*").in("id", linkedIds),
          admin.from("career_scores").select("*").in("user_id", linkedIds),
          admin
            .from("user_missions")
            .select("user_id, status")
            .in("user_id", linkedIds)
            .eq("status", "completed"),
          admin.from("jobs").select("user_id, stage").in("user_id", linkedIds),
          admin
            .from("user_courses")
            .select("user_id, course_completed_at")
            .in("user_id", linkedIds),
          admin.from("ai_conversations").select("user_id").in("user_id", linkedIds),
          admin
            .from("user_roles")
            .select("user_id, role")
            .in("user_id", linkedIds)
            .eq("role", "admin"),
        ])
      : [
          { data: [] as any[] },
          { data: [] as any[] },
          { data: [] as any[] },
          { data: [] as any[] },
          { data: [] as any[] },
          { data: [] as any[] },
          { data: [] as any[] },
        ];

    const profileBy: Record<string, any> = {};
    (profilesR.data ?? []).forEach((p: any) => {
      profileBy[p.id] = p;
    });
    const scoreBy: Record<string, any> = {};
    (scoresR.data ?? []).forEach((s: any) => {
      scoreBy[s.user_id] = s;
    });
    const missionBy: Record<string, number> = {};
    (missionsR.data ?? []).forEach((m: any) => {
      missionBy[m.user_id] = (missionBy[m.user_id] ?? 0) + 1;
    });
    const jobBy: Record<
      string,
      { total: number; active: number; interview: number; offer: number }
    > = {};
    (jobsR.data ?? []).forEach((j: any) => {
      const b = jobBy[j.user_id] ?? (jobBy[j.user_id] = { total: 0, active: 0, interview: 0, offer: 0 });
      b.total++;
      if (!["closed", "offer"].includes(j.stage)) b.active++;
      if (j.stage === "interview") b.interview++;
      if (j.stage === "offer") b.offer++;
    });
    const courseBy: Record<string, { inProgress: number; done: number }> = {};
    (coursesR.data ?? []).forEach((c: any) => {
      const b = courseBy[c.user_id] ?? (courseBy[c.user_id] = { inProgress: 0, done: 0 });
      if (c.course_completed_at) b.done++;
      else b.inProgress++;
    });
    const convBy: Record<string, number> = {};
    (convR.data ?? []).forEach((c: any) => {
      convBy[c.user_id] = (convBy[c.user_id] ?? 0) + 1;
    });
    const adminSet = new Set((rolesR.data ?? []).map((r: any) => r.user_id));

    const now = new Date();
    const counts = { all: 0, active: 0, paused: 0, expired: 0 };

    const allRows: AdminMemberRow[] = (allowlist ?? []).map((m) => {
      const p = m.user_id ? profileBy[m.user_id] : null;
      const s = m.user_id ? scoreBy[m.user_id] : null;
      const j = (m.user_id ? jobBy[m.user_id] : null) ?? {
        total: 0,
        active: 0,
        interview: 0,
        offer: 0,
      };
      const c = (m.user_id ? courseBy[m.user_id] : null) ?? { inProgress: 0, done: 0 };
      const effective_status = resolveEffectiveMembershipStatus(
        { status: m.status, expires_at: m.expires_at },
        now,
      );

      counts.all++;
      counts[effective_status]++;

      return {
        id: m.id,
        email: m.email,
        display_name: p?.display_name || m.display_name || m.email.split("@")[0] || "Member",
        stored_status: m.status,
        effective_status,
        expires_at: m.expires_at,
        note: m.note ?? "",
        user_id: m.user_id,
        created_at: m.created_at,
        updated_at: m.updated_at,
        first_name: p?.first_name ?? null,
        last_name: p?.last_name ?? null,
        headline: p?.headline ?? null,
        job_title: p?.job_title ?? null,
        industry: p?.industry ?? null,
        current_company: p?.current_company ?? null,
        city: p?.city ?? null,
        years_experience: p?.years_experience ?? null,
        linkedin_url: p?.linkedin_url ?? null,
        linkedin_status: p?.linkedin_status ?? null,
        primary_goal: p?.primary_goal ?? null,
        biggest_challenge: p?.biggest_challenge ?? null,
        target_role: p?.target_role ?? null,
        target_timeline: p?.target_timeline ?? null,
        last_promotion: p?.last_promotion ?? null,
        onboarding_completed: Boolean(p?.onboarding_completed),
        last_active_date: p?.last_active_date ?? null,
        xp: p?.xp ?? 0,
        level: p?.level ?? 1,
        coins: p?.coins ?? 0,
        streak_days: p?.streak_days ?? 0,
        cpi_score: p?.cpi_score ?? 0,
        scores: {
          clarity: s?.clarity ?? 0,
          authority: s?.authority ?? 0,
          reach: s?.reach ?? 0,
          evidence: s?.evidence ?? 0,
          energy: s?.energy ?? 0,
          revenue: s?.revenue ?? 0,
        },
        missions_completed: m.user_id ? missionBy[m.user_id] ?? 0 : 0,
        jobs_total: j.total,
        jobs_active: j.active,
        jobs_interview: j.interview,
        jobs_offer: j.offer,
        courses_in_progress: c.inProgress,
        courses_completed: c.done,
        ai_conversations: m.user_id ? convBy[m.user_id] ?? 0 : 0,
        is_admin: m.user_id ? adminSet.has(m.user_id) : false,
      };
    });

    const query = data.search?.trim().toLowerCase() ?? "";
    const filtered = allRows.filter((row) => {
      if (data.status && data.status !== "all" && row.effective_status !== data.status) {
        return false;
      }
      if (data.goal && row.primary_goal !== data.goal) return false;
      if (data.industry && row.industry !== data.industry) return false;
      if (query) {
        const hay = `${row.email} ${row.display_name} ${row.note} ${row.headline ?? ""}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    return { counts, rows: filtered };
  });

const expiryInputSchema = z.object({
  preset: z.enum(["90d", "6m", "1y", "none"]).optional(),
  customEndDate: z.string().max(20).optional(),
});

function resolveExpiryFromInput(input: z.infer<typeof expiryInputSchema>): string | null | undefined {
  if (input.preset) return computeExpiryIsoFromPreset(input.preset);
  if (input.customEndDate !== undefined) {
    return input.customEndDate.trim() ? dateInputToEndOfIstIso(input.customEndDate) : null;
  }
  return undefined;
}

export const adminAddMember = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    expiryInputSchema
      .extend({
        email: z.string().trim().min(1).max(320),
        displayName: z.string().trim().max(120).optional(),
        note: z.string().trim().max(500).optional(),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const admin = await getAdmin();

    const email = normalizeEmail(data.email);
    if (!isValidEmail(email)) {
      throw new Error("Please enter a valid email address.");
    }

    const expiresAt = resolveExpiryFromInput(data) ?? null;

    const { data: inserted, error } = await admin
      .from("approved_members")
      .insert({
        email,
        display_name: data.displayName || null,
        status: "active",
        expires_at: expiresAt,
        note: data.note ?? "",
        created_by: context.userId,
      })
      .select("id, user_id")
      .single();

    if (error) {
      if ((error as { code?: string }).code === "23505") {
        throw new Error("This email is already on the approved member list.");
      }
      throw new Error(error.message);
    }

    if (inserted?.user_id) {
      await admin.auth.admin.updateUserById(inserted.user_id, { ban_duration: "none" });
    }

    return { id: inserted.id };
  });

export const adminBatchImportMembers = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    expiryInputSchema
      .extend({
        entries: z
          .array(
            z.object({
              email: z.string().trim().min(1).max(320),
              displayName: z.string().trim().max(120).optional(),
              note: z.string().trim().max(500).optional(),
            }),
          )
          .min(1)
          .max(2000),
        defaultNote: z.string().trim().max(500).optional(),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const admin = await getAdmin();

    const deduped = new Map<string, { email: string; displayName?: string; note?: string }>();
    for (const raw of data.entries) {
      const email = normalizeEmail(raw.email);
      if (!isValidEmail(email) || deduped.has(email)) continue;
      deduped.set(email, {
        email,
        displayName: raw.displayName || undefined,
        note: raw.note || data.defaultNote || undefined,
      });
    }

    const candidates = Array.from(deduped.values());
    if (candidates.length === 0) {
      throw new Error("No valid email addresses found in the batch.");
    }

    const existingEmails = new Set<string>();
    const emails = candidates.map((c) => c.email);
    for (let i = 0; i < emails.length; i += 250) {
      const slice = emails.slice(i, i + 250);
      const { data: existingRows, error: lookupErr } = await admin
        .from("approved_members")
        .select("email")
        .in("email", slice);
      if (lookupErr) throw new Error(lookupErr.message);
      for (const row of existingRows ?? []) {
        existingEmails.add(row.email);
      }
    }

    const newCandidates = candidates.filter((c) => !existingEmails.has(c.email));
    const expiresAt = resolveExpiryFromInput(data) ?? null;

    if (newCandidates.length > 0) {
      const payload = newCandidates.map((c) => ({
        email: c.email,
        display_name: c.displayName ?? null,
        status: "active" as const,
        expires_at: expiresAt,
        note: c.note ?? "",
        created_by: context.userId,
      }));

      const { data: insertedRows, error: insertErr } = await admin
        .from("approved_members")
        .insert(payload)
        .select("user_id");
      if (insertErr) throw new Error(insertErr.message);

      const linkedUsers = (insertedRows ?? []).flatMap((r) => (r.user_id ? [r.user_id] : []));
      await Promise.all(
        linkedUsers.map((uid) => admin.auth.admin.updateUserById(uid, { ban_duration: "none" })),
      );
    }

    return {
      insertedCount: newCandidates.length,
      skippedExistingCount: existingEmails.size,
      totalValidCount: candidates.length,
    };
  });

export const adminSetMemberStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z
      .object({
        id: z.string().uuid(),
        status: z.enum(["active", "paused"]),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const admin = await getAdmin();

    const { data: member, error: fetchErr } = await admin
      .from("approved_members")
      .select("id, email, status, expires_at, user_id")
      .eq("id", data.id)
      .maybeSingle();
    if (fetchErr || !member) throw new Error(fetchErr?.message ?? "Member record not found");

    if (data.status === "paused") {
      if (member.user_id === context.userId) {
        throw new Error("You cannot pause your own administrator account.");
      }
      if (member.user_id) {
        const { data: targetAdminRole } = await admin
          .from("user_roles")
          .select("role")
          .eq("user_id", member.user_id)
          .eq("role", "admin")
          .maybeSingle();
        if (targetAdminRole) {
          throw new Error("Revoke admin role before pausing this staff account.");
        }
      }
    }

    const patch: { status: MembershipStatus; expires_at?: string | null } = {
      status: data.status,
    };

    let clearedExpiredDate = false;
    if (
      data.status === "active" &&
      member.expires_at &&
      Date.parse(member.expires_at) <= Date.now()
    ) {
      patch.expires_at = null;
      clearedExpiredDate = true;
    }

    const { error: updErr } = await admin
      .from("approved_members")
      .update(patch)
      .eq("id", data.id);
    if (updErr) throw new Error(updErr.message);

    if (member.user_id) {
      await admin.auth.admin.updateUserById(member.user_id, {
        ban_duration: data.status === "paused" ? "876600h" : "none",
      });
    }

    return { ok: true, clearedExpiredDate };
  });

export const adminSetMemberExpiry = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    expiryInputSchema
      .extend({
        id: z.string().uuid(),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const admin = await getAdmin();

    const { data: member, error: fetchErr } = await admin
      .from("approved_members")
      .select("id, status, user_id")
      .eq("id", data.id)
      .maybeSingle();
    if (fetchErr || !member) throw new Error(fetchErr?.message ?? "Member record not found");

    const nextExpiresAt = resolveExpiryFromInput(data);
    if (nextExpiresAt === undefined) {
      throw new Error("Provide a duration preset or end date.");
    }

    if (member.user_id) {
      const { data: targetAdminRole } = await admin
        .from("user_roles")
        .select("role")
        .eq("user_id", member.user_id)
        .eq("role", "admin")
        .maybeSingle();
      if (targetAdminRole && nextExpiresAt !== null) {
        throw new Error("Administrators cannot be given an expiration date while holding admin access.");
      }
    }

    const isPastDate = nextExpiresAt !== null && Date.parse(nextExpiresAt) <= Date.now();
    const nextStatus: MembershipStatus =
      member.status === "paused" ? "paused" : isPastDate ? "expired" : "active";

    const { error: updErr } = await admin
      .from("approved_members")
      .update({
        expires_at: nextExpiresAt,
        status: nextStatus,
      })
      .eq("id", data.id);
    if (updErr) throw new Error(updErr.message);

    if (member.user_id) {
      const shouldBan = nextStatus !== "active";
      await admin.auth.admin.updateUserById(member.user_id, {
        ban_duration: shouldBan ? "876600h" : "none",
      });
    }

    return { ok: true, expires_at: nextExpiresAt, status: nextStatus };
  });

export const adminUpdateMemberNote = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z
      .object({
        id: z.string().uuid(),
        note: z.string().trim().max(500),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const admin = await getAdmin();
    const { error } = await admin
      .from("approved_members")
      .update({ note: data.note })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const adminAdjustUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z
      .object({
        userId: z.string().uuid(),
        xp: z.number().int().min(0).max(1_000_000).optional(),
        coins: z.number().int().min(0).max(1_000_000).optional(),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const admin = await getAdmin();
    const { data: current, error: readErr } = await admin
      .from("profiles")
      .select("xp, coins")
      .eq("id", data.userId)
      .maybeSingle();
    if (readErr) throw new Error(readErr.message);
    if (!current) throw new Error("Member profile not found");

    const patch: { xp?: number; level?: number; coins?: number } = {};
    if (data.xp !== undefined) {
      patch.xp = data.xp;
      patch.level = Math.max(1, 1 + Math.floor(data.xp / 500));
    }
    if (data.coins !== undefined) patch.coins = data.coins;
    if (Object.keys(patch).length === 0) return { ok: true };

    const xpDelta = data.xp !== undefined ? data.xp - (current.xp ?? 0) : 0;
    const coinsDelta = data.coins !== undefined ? data.coins - (current.coins ?? 0) : 0;

    const { error } = await admin.from("profiles").update(patch).eq("id", data.userId);
    if (error) throw new Error(error.message);

    if (xpDelta !== 0 || coinsDelta !== 0) {
      const { error: logErr } = await admin.from("xp_events").insert({
        user_id: data.userId,
        amount: xpDelta,
        coins_delta: coinsDelta,
        event_kind: "admin",
        source: "admin:adjustment",
        reason: "Admin balance adjustment",
        ist_date: getIstDateIso(),
      });
      if (logErr) throw new Error(logErr.message);
    }

    return { ok: true };
  });

export const adminGrantRole = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z
      .object({
        userId: z.string().uuid(),
        role: z.enum(["admin", "member"]),
        action: z.enum(["grant", "revoke"]),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    if (
      data.userId === context.userId &&
      data.role === "admin" &&
      data.action === "revoke"
    ) {
      throw new Error("You cannot revoke your own administrator role.");
    }

    const admin = await getAdmin();
    if (data.action === "grant") {
      const { error } = await admin
        .from("user_roles")
        .upsert({ user_id: data.userId, role: data.role }, { onConflict: "user_id,role" });
      if (error) throw new Error(error.message);
      if (data.role === "admin") {
        await admin
          .from("approved_members")
          .update({ status: "active", expires_at: null })
          .eq("user_id", data.userId);
        await admin.auth.admin.updateUserById(data.userId, { ban_duration: "none" });
      }
    } else {
      const { error } = await admin
        .from("user_roles")
        .delete()
        .eq("user_id", data.userId)
        .eq("role", data.role);
      if (error) throw new Error(error.message);
    }
    return { ok: true };
  });

export const adminListMissions = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);
    const admin = await getAdmin();
    const { data, error } = await admin
      .from("missions")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const adminUpsertMission = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z
      .object({
        id: z.string().uuid().optional(),
        title: z.string().min(1).max(160),
        description: z.string().max(800).optional().nullable(),
        xp_reward: z.number().int().min(0).max(10000),
        coin_reward: z.number().int().min(0).max(10000),
        category: z.string().min(1).max(40),
        active: z.boolean(),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const admin = await getAdmin();
    if (data.id) {
      const { error } = await admin
        .from("missions")
        .update({
          title: data.title,
          description: data.description ?? null,
          xp_reward: data.xp_reward,
          coin_reward: data.coin_reward,
          category: data.category,
          active: data.active,
        })
        .eq("id", data.id);
      if (error) throw new Error(error.message);
      return { id: data.id };
    } else {
      const { data: row, error } = await admin
        .from("missions")
        .insert({
          title: data.title,
          description: data.description ?? null,
          xp_reward: data.xp_reward,
          coin_reward: data.coin_reward,
          category: data.category,
          active: data.active,
        })
        .select("id")
        .single();
      if (error) throw new Error(error.message);
      return { id: row.id };
    }
  });

export const adminDeleteMission = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const admin = await getAdmin();
    const { error } = await admin.from("missions").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const adminAiUsage = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);
    const admin = await getAdmin();

    const [convRes, msgRes] = await Promise.all([
      admin.from("ai_conversations").select("copilot_slug, user_id"),
      admin.from("ai_messages").select("id", { count: "exact", head: true }),
    ]);

    const byCopilot: Record<string, number> = {};
    const uniqueUsers = new Set<string>();
    (convRes.data ?? []).forEach((c: any) => {
      byCopilot[c.copilot_slug] = (byCopilot[c.copilot_slug] ?? 0) + 1;
      uniqueUsers.add(c.user_id);
    });

    return {
      totalMessages: msgRes.count ?? 0,
      totalConversations: convRes.data?.length ?? 0,
      uniqueUsers: uniqueUsers.size,
      byCopilot: Object.entries(byCopilot)
        .map(([slug, count]) => ({ slug, count }))
        .sort((a, b) => b.count - a.count),
    };
  });
