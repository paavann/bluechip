import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { createSupabaseClient } from "@bluechip/supabase";
import { supabaseAdmin } from "@bluechip/supabase/server";
import {
  isValidEmail,
  MEMBERSHIP_RESERVED_MESSAGE,
  normalizeEmail,
  resolveEffectiveMembershipStatus,
} from "@bluechip/shared/membership";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

async function ensureProvisionedAndUnbannedAuthUser(params: {
  email: string;
  displayName: string | null;
  existingUserId: string | null;
  approvedMemberId: string;
}): Promise<string> {
  const { email, displayName, existingUserId, approvedMemberId } = params;

  if (existingUserId) {
    await supabaseAdmin.auth.admin.updateUserById(existingUserId, {
      ban_duration: "none",
    });
    return existingUserId;
  }

  const { data: created, error: createError } = await supabaseAdmin.auth.admin.createUser({
    email,
    email_confirm: true,
    user_metadata: displayName ? { display_name: displayName } : {},
  });

  let userId = created.user?.id ?? null;
  if (createError && !userId) {
    const { data: lookedUpId, error: lookupError } = await supabaseAdmin.rpc(
      "lookup_auth_user_id_by_email",
      { _email: email },
    );
    if (lookupError || !lookedUpId) {
      throw new Error(createError.message);
    }
    userId = lookedUpId;
    await supabaseAdmin.auth.admin.updateUserById(userId, { ban_duration: "none" });
  }

  if (userId) {
    await supabaseAdmin
      .from("approved_members")
      .update({ user_id: userId })
      .eq("id", approvedMemberId);
  }

  if (!userId) {
    throw new Error("Unable to provision member account");
  }
  return userId;
}

/**
 * Checks whether an email belongs to an active allowlisted member before requesting a 6-digit OTP.
 * Returns a reserved-access message without calling Supabase Auth if unlisted, paused, or expired.
 */
export const requestLoginOtp = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ email: z.string().trim().min(1).max(320) }).parse(d))
  .handler(async ({ data }) => {
    const email = normalizeEmail(data.email);
    if (!isValidEmail(email)) {
      return { ok: false as const, message: "Please enter a valid email address." };
    }

    const { data: member, error } = await supabaseAdmin
      .from("approved_members")
      .select("id, email, display_name, status, expires_at, user_id")
      .eq("email", email)
      .maybeSingle();
    if (error) throw new Error(error.message);

    if (
      !member ||
      resolveEffectiveMembershipStatus({
        status: member.status,
        expires_at: member.expires_at,
      }) !== "active"
    ) {
      return {
        ok: false as const,
        message: MEMBERSHIP_RESERVED_MESSAGE,
      };
    }

    await ensureProvisionedAndUnbannedAuthUser({
      email,
      displayName: member.display_name,
      existingUserId: member.user_id,
      approvedMemberId: member.id,
    });

    const authClient = createSupabaseClient();
    const { error: otpError } = await authClient.auth.signInWithOtp({
      email,
      options: { shouldCreateUser: false },
    });

    if (otpError) {
      return {
        ok: false as const,
        message: otpError.message || "Could not send verification code. Please try again shortly.",
      };
    }

    return { ok: true as const, email };
  });

/** Verifies active membership status on protected navigation and returns admin flag. */
export const checkMyAccess = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    return { ok: true as const, isAdmin: context.isAdmin };
  });
