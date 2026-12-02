import { createFileRoute, Outlet, redirect, useRouterState } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { parseMembershipLockReason } from "@bluechip/shared/membership";
import { supabase } from "@bluechip/supabase";
import { AppShell, useMe } from "@/components/layout/AppShell";
import { OnboardingModal } from "@/components/onboarding/OnboardingModal";
import { checkMyAccess } from "@/lib/auth.functions";
import { handlePossibleLockoutError, triggerMembershipLockout } from "@/lib/membership-lockout";

export const Route = createFileRoute("/_authenticated")({
  beforeLoad: async ({ context, location }) => {
    if (typeof window === "undefined") return;
    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session?.access_token) {
      throw redirect({ to: "/login", search: { redirect: location.href } });
    }
    try {
      await checkMyAccess();
    } catch (err) {
      const reason = parseMembershipLockReason(err);
      if (reason) {
        await triggerMembershipLockout(reason, context.queryClient);
        throw redirect({ to: "/login", search: { reason } });
      }
      await supabase.auth.signOut({ scope: "local" }).catch(() => {});
      throw redirect({ to: "/login", search: { redirect: location.href } });
    }
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) {
      await supabase.auth.signOut({ scope: "local" }).catch(() => {});
      throw redirect({ to: "/login", search: { redirect: location.href } });
    }
  },
  component: AuthLayout,
});

function AuthLayout() {
  const [mounted, setMounted] = useState(false);
  const queryClient = useQueryClient();
  const inFlightRef = useRef(false);

  useEffect(() => setMounted(true), []);

  // Re-verify active membership on every interactive element click so pausing/expiry locks out immediately.
  useEffect(() => {
    if (!mounted) return;
    const verify = () => {
      if (inFlightRef.current) return;
      inFlightRef.current = true;
      void checkMyAccess()
        .catch((err) => {
          handlePossibleLockoutError(err, queryClient);
        })
        .finally(() => {
          inFlightRef.current = false;
        });
    };

    const onClick = (ev: MouseEvent) => {
      const target = ev.target as Element | null;
      if (!target?.closest("button, a, [role='button'], [role='tab'], [role='menuitem'], select")) {
        return;
      }
      verify();
    };

    const onFocus = () => verify();

    window.addEventListener("click", onClick, true);
    window.addEventListener("focus", onFocus);
    return () => {
      window.removeEventListener("click", onClick, true);
      window.removeEventListener("focus", onFocus);
    };
  }, [mounted, queryClient]);

  if (!mounted) return null;
  return (
    <AppShell>
      <OnboardingGate>
        <Outlet />
      </OnboardingGate>
    </AppShell>
  );
}

function OnboardingGate({ children }: { children: React.ReactNode }) {
  const { data, isLoading } = useMe();
  const [dismissed, setDismissed] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/");
  const needs =
    !isLoading && data && !data.profile.onboarding_completed && !dismissed && !isAdminRoute;
  return (
    <>
      {children}
      {needs && <OnboardingModal onDone={() => setDismissed(true)} />}
    </>
  );
}
