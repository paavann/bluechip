import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";

import appCss from "../styles.css?url";
import { LazyMotion, MotionConfig, domAnimation } from "framer-motion";
import { BrandErrorCard, BrandNotFoundCard } from "@bluechip/ui";
import { BRAND_THEME_COLOR, brandFontPreloadLinks } from "@bluechip/ui/fonts";
import { AdvertisingTracking } from "@/components/AdvertisingTracking";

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

function ErrorComponent({ error, reset }: { error: unknown; reset: () => void }) {
  console.error(error);
  const router = useRouter();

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
      { name: "description", content: "BlueChip Career OS™ is an AI-powered platform for ambitious professionals seeking career acceleration." },
      { name: "author", content: "Deepa Rajan" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:site", content: "@deepa.bluechipcareer" },
      { name: "twitter:title", content: "BlueChip Career OS™ by Deepa Rajan" },
      { name: "twitter:description", content: "BlueChip Career OS™ is an AI-powered platform for ambitious professionals seeking career acceleration." },
      { title: "BlueChip Career OS™ by Deepa Rajan" },
      { property: "og:title", content: "BlueChip Career OS™ by Deepa Rajan" },
      { property: "og:description", content: "BlueChip Career OS™ is an AI-powered platform for ambitious professionals seeking career acceleration." },
    ],
    links: [
      ...brandFontPreloadLinks,
      {
        rel: "stylesheet",
        href: appCss,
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
          <Outlet />
          <AdvertisingTracking />
        </MotionConfig>
      </LazyMotion>
    </QueryClientProvider>
  );
}
