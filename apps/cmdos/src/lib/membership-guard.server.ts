import {
  MEMBERSHIP_ERROR_CODES,
  normalizeEmail,
  resolveEffectiveMembershipStatus,
  type AccessLockReason,
} from "@bluechip/shared/membership";
import { supabaseAdmin } from "@bluechip/supabase/server";

export type MemberAccessDecision =
  | { allowed: true; isAdmin: boolean; email: string | null }
  | { allowed: false; reason: AccessLockReason };

async function findApprovedMemberForUser(userId: string, emailHint?: string | null) {
  const { data: byUserId, error: byIdError } = await supabaseAdmin
    .from("approved_members")
    .select("id, email, status, expires_at, user_id")
    .eq("user_id", userId)
    .maybeSingle();
  if (byIdError) throw new Error(byIdError.message);
  if (byUserId) return byUserId;

  let resolvedEmail = emailHint ? normalizeEmail(emailHint) : "";
  if (!resolvedEmail) {
    const { data: authData } = await supabaseAdmin.auth.admin.getUserById(userId);
    resolvedEmail = authData.user?.email ? normalizeEmail(authData.user.email) : "";
  }
  if (!resolvedEmail) return null;

  const { data: byEmail, error: byEmailError } = await supabaseAdmin
    .from("approved_members")
    .select("id, email, status, expires_at, user_id")
    .eq("email", resolvedEmail)
    .maybeSingle();
  if (byEmailError) throw new Error(byEmailError.message);

  if (byEmail && byEmail.user_id !== userId) {
    await supabaseAdmin.from("approved_members").update({ user_id: userId }).eq("id", byEmail.id);
  }
  return byEmail;
}

/**
 * Resolves whether an authenticated user currently holds active access.
 * Administrators in `user_roles` are exempt from membership pause/expiry lockout.
 */
export async function resolveMemberAccess(params: {
  userId: string;
  emailHint?: string | null;
}): Promise<MemberAccessDecision> {
  const { userId, emailHint } = params;

  const { data: adminRole, error: roleError } = await supabaseAdmin
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .eq("role", "admin")
    .maybeSingle();
  if (roleError) throw new Error(roleError.message);

  if (adminRole) {
    return {
      allowed: true,
      isAdmin: true,
      email: emailHint ? normalizeEmail(emailHint) : null,
    };
  }

  const member = await findApprovedMemberForUser(userId, emailHint);
  if (!member) {
    return { allowed: false, reason: "paused" };
  }

  const effective = resolveEffectiveMembershipStatus({
    status: member.status,
    expires_at: member.expires_at,
  });

  if (effective === "active") {
    return { allowed: true, isAdmin: false, email: member.email };
  }
  return { allowed: false, reason: effective };
}

/** Throws a coded membership error if the user is paused, expired, or removed from the allowlist. */
export async function assertActiveMemberAccess(params: {
  userId: string;
  emailHint?: string | null;
}): Promise<{ isAdmin: boolean; email: string | null }> {
  const decision = await resolveMemberAccess(params);
  if (decision.allowed) {
    return { isAdmin: decision.isAdmin, email: decision.email };
  }
  throw new Error(
    decision.reason === "expired" ? MEMBERSHIP_ERROR_CODES.EXPIRED : MEMBERSHIP_ERROR_CODES.PAUSED,
  );
}
