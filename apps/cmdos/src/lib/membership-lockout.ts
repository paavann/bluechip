import type { QueryClient } from "@tanstack/react-query";
import { parseMembershipLockReason, type AccessLockReason } from "@bluechip/shared/membership";
import { supabase } from "@bluechip/supabase";

let lockoutInFlight: Promise<void> | null = null;

/**
 * Signs out the current browser session, clears cached queries, and redirects to `/login?reason=...`
 * when a server RPC, API response, or route check reports paused/expired membership.
 */
export async function triggerMembershipLockout(
  reason: AccessLockReason,
  queryClient?: QueryClient,
): Promise<void> {
  if (typeof window === "undefined") return;
  if (lockoutInFlight) return lockoutInFlight;

  lockoutInFlight = (async () => {
    try {
      await supabase.auth.signOut({ scope: "local" });
    } catch {
      // Clear local session state even if network signOut fails
    } finally {
      queryClient?.clear();
      const target = `/login?reason=${encodeURIComponent(reason)}`;
      if (
        !window.location.pathname.startsWith("/login") ||
        window.location.search !== `?reason=${reason}`
      ) {
        window.location.replace(target);
      }
      lockoutInFlight = null;
    }
  })();

  return lockoutInFlight;
}

/** Handles an unknown error if it indicates paused/expired membership and returns whether lockout triggered. */
export function handlePossibleLockoutError(err: unknown, queryClient?: QueryClient): boolean {
  const reason = parseMembershipLockReason(err);
  if (!reason) return false;
  void triggerMembershipLockout(reason, queryClient);
  return true;
}
