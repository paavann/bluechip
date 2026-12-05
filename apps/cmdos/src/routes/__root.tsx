import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect } from "react";
import { IconContext } from "@phosphor-icons/react";

import appCss from "../styles.css?url";
import { supabase } from "@bluechip/supabase";
import { Toaster } from "@/components/ui/sonner";
import { handlePossibleLockoutError } from "@/lib/membership-lockout";

function NotFoundComponent() {
  return (
    <div className="bc-theme flex min-h-screen items-center justify-center px-4">
      <div className="bc-card w-full max-w-md rounded-xl p-8 text-center">
        <p className="bc-eyebrow text-gold">Navigation Error</p>
        <h1 className="mt-2 font-display text-6xl font-bold text-gold tabular-nums">404</h1>
        <h2 className="mt-3 font-display text-xl font-semibold text-foreground">Signal lost</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          That coordinate does not exist in BlueChip CareerOS™.
        </p>
        <Link
          to="/"
          className="bc-btn-motion bc-btn-gold mt-6 inline-flex items-center justify-center rounded-lg px-5 py-2.5 text-sm font-semibold"
        >
          Return to Command
        </Link>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  const queryClient = router.options.context?.queryClient as QueryClient | undefined;
  useEffect(() => {
    handlePossibleLockoutError(error, queryClient);
  }, [error, queryClient]);
  return (
    <div className="bc-theme flex min-h-screen items-center justify-center px-4">
      <div className="bc-card w-full max-w-md rounded-xl p-8 text-center">
        <p className="bc-eyebrow text-destructive">System Interrupt</p>
        <h1 className="mt-2 font-display text-2xl font-semibold text-foreground">
          Something glitched
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          An unexpected error interrupted this view. Retry to reload safely.
        </p>
        <button
          onClick={() => { router.invalidate(); reset(); }}
          className="bc-btn-motion bc-btn-gold mt-6 inline-flex cursor-pointer items-center justify-center rounded-lg px-5 py-2.5 text-sm font-semibold"
        >
          Retry
        </button>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "color-scheme", content: "dark" },
      { title: "Bluechip CareerOS™ — Build Your Career Market Power" },
      { name: "description", content: "The AI-powered gamified career transformation operating system. Build authority, visibility, and revenue with the C.A.R.E.E.R.™ Framework." },
      { name: "author", content: "Bluechip CareerOS" },
      { property: "og:title", content: "Bluechip CareerOS™ — Build Your Career Market Power" },
      { property: "og:description", content: "The AI-powered gamified career transformation operating system. Build authority, visibility, and revenue with the C.A.R.E.E.R.™ Framework." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:title", content: "Bluechip CareerOS™ — Build Your Career Market Power" },
      { name: "twitter:description", content: "The AI-powered gamified career transformation operating system. Build authority, visibility, and revenue with the C.A.R.E.E.R.™ Framework." },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;600;700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

const ICON_CONTEXT_VALUE = { weight: "fill", size: "1em" } as const;

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <IconContext.Provider value={ICON_CONTEXT_VALUE}>
      <QueryClientProvider client={queryClient}>
        <AuthSync />
        <Outlet />
        <Toaster />
      </QueryClientProvider>
    </IconContext.Provider>
  );
}

function AuthSync() {
  const router = useRouter();
  const queryClient = useQueryClient();
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      router.invalidate();
      queryClient.invalidateQueries();
    });
    return () => subscription.unsubscribe();
  }, [router, queryClient]);
  return null;
}
