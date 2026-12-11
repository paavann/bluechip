import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { LazyMotion, MotionConfig, domAnimation } from "framer-motion";
import { useEffect, type ReactNode } from "react";
import { BrandErrorCard, BrandNotFoundCard } from "@bluechip/ui";
import { BRAND_THEME_COLOR, brandFontPreloadLinks } from "@bluechip/ui/fonts";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";

function NotFoundComponent() {
  return (
    <BrandNotFoundCard
      action={
        <Link
          to="/"
          className="inline-flex min-h-11 items-center justify-center rounded-full pill-ivory px-6 py-2.5 text-sm font-semibold transition-transform hover:scale-[1.02]"
        >
          Go home
        </Link>
      }
    />
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <BrandErrorCard
      onRetry={() => {
        router.invalidate();
        reset();
      }}
    />
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "theme-color", content: BRAND_THEME_COLOR },
      { title: "BlueChip Diamond Elite | Become Irreplaceable" },
      {
        name: "description",
        content: "The implementation fast track for experienced professionals.",
      },
      { name: "author", content: "BlueChip Circle" },
      { property: "og:title", content: "BlueChip Diamond Elite" },
      {
        property: "og:description",
        content: "The implementation fast track for experienced professionals.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      ...brandFontPreloadLinks,
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-full focus:bg-ivory focus:px-5 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-ivory-foreground"
        >
          Skip to main content
        </a>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <LazyMotion features={domAnimation} strict>
        <MotionConfig reducedMotion="user">
          {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
          <Outlet />
        </MotionConfig>
      </LazyMotion>
    </QueryClientProvider>
  );
}
