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
import displayFont from "@fontsource-variable/fraunces/files/fraunces-latin-wght-normal.woff2?url";
import slabFont from "@fontsource-variable/roboto-slab/files/roboto-slab-latin-wght-normal.woff2?url";
import bodyFont from "@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?url";
import { AdvertisingTracking } from "@/components/AdvertisingTracking";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 text-foreground">
      <div className="max-w-md rounded-3xl emerald-card-elevated p-8 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">404</p>
        <h1 className="mt-3 font-display text-4xl font-bold text-ivory">Page not found</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-7">
          <Link
            to="/"
            className="inline-flex min-h-11 items-center justify-center rounded-full pill-ivory px-6 py-2.5 text-sm font-semibold transition-transform hover:scale-[1.02]"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: unknown; reset: () => void }) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 text-foreground">
      <div className="max-w-md rounded-3xl emerald-card-elevated p-8 text-center">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-ivory">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex min-h-11 items-center justify-center rounded-full pill-ivory px-5 py-2.5 text-sm font-semibold transition-transform hover:scale-[1.02]"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex min-h-11 items-center justify-center rounded-full pill-emerald-outline px-5 py-2.5 text-sm font-medium transition-colors hover:bg-white/10"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "theme-color", content: "#034235" },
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
      { rel: "preload", as: "font", type: "font/woff2", href: displayFont, crossOrigin: "anonymous" },
      { rel: "preload", as: "font", type: "font/woff2", href: slabFont, crossOrigin: "anonymous" },
      { rel: "preload", as: "font", type: "font/woff2", href: bodyFont, crossOrigin: "anonymous" },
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
