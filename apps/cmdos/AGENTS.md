# AGENTS.md — `@bluechip/cmdos`

`apps/cmdos` is the **Career Command OS** web application for members of the career coaching community (users who have opted into a career coaching membership). It gives members a single workspace to track job applications, set and execute career goals, build resumes, complete coaching courses/missions, use AI career copilots, and earn/redeem community rewards—alongside an admin workspace for managing member access and operations.

## Tech Stack

- **Framework:** TanStack Start (`@tanstack/react-start`), TanStack Router (`@tanstack/react-router`), TanStack Query (`@tanstack/react-query`), React 19, TypeScript
- **Build & Runtime:** Vite 7 + Nitro (`cloudflare-module` preset with `nodejs_compat`), deployed as a Cloudflare Worker (`wrangler.jsonc`, entry `src/server.ts`)
- **Styling & UI:** Tailwind CSS v4 (`@tailwindcss/vite`, `src/styles.css`), shadcn/ui (`components.json`, `new-york` style, `src/components/ui/`), Lucide & Phosphor icons
- **Backend & Auth:** Supabase via `@bluechip/supabase` (OTP auth + `approved_members` allowlist/membership enforcement)
- **AI:** Vercel AI SDK (`ai`, `@ai-sdk/openai-compatible`) via `src/routes/api/ai/chat.ts` and `src/lib/ai-provider.server.ts`
- **Documents & Data:** `jspdf`, `pdfjs-dist`, `html-to-image`, `read-excel-file`, `recharts`, `zod`, `react-hook-form`

## Product Areas & Routes (`src/routes/`)

Routes use TanStack Router file-based routing. `src/routeTree.gen.ts` is auto-generated—never edit it manually.

- **`__root.tsx`**: Root document shell and global providers.
- **`login.tsx`**: Public OTP login page and membership lockout messaging.
- **`_authenticated.tsx`**: Auth and active-membership layout guard. Verifies Supabase session + `approved_members` status on navigation and re-verifies on interactive clicks so paused/expired memberships lock out immediately.
- **Member Routes (`_authenticated/`)**:
  - `index.tsx` — Command Center: Today's Brief, Career Execution Engine, and Career Progress Index (CPI).
  - `jobs.tsx` — Job Tracker: application pipeline, status tracking, and URL job-detail extraction.
  - `missions.tsx` & `journey.tsx` — Career Goals, Goal Tracks, Missions, and Foundation Milestones.
  - `resume-studio.tsx` — Private Resume Studio with PDF export.
  - `ai/index.tsx` & `ai/$slug.tsx` — Career AI Copilots (backed by `src/routes/api/ai/chat.ts`).
  - `tools/index.tsx` & `tools/$slug.tsx` — Career execution tools/engines.
  - `courses.tsx` & `courses.$slug.tsx` — Coaching curriculum and lesson viewer.
  - `store.tsx` & `profile.tsx` — Points/coins rewards store and member profile.
- **Admin Routes (`_authenticated/admin/`)**:
  - `admin.tsx`, `admin/index.tsx` — Admin shell and overview.
  - `admin/members.tsx` — Member allowlist CRUD, status/expiry presets, and Excel/CSV batch import.
  - `admin/missions.tsx` — Mission configuration.
  - `admin/ai-usage.tsx` — AI usage monitoring.

## Directory Layout (`apps/cmdos/`)

```text
apps/cmdos/
├── src/
│   ├── routes/                  # TanStack Router pages, layouts, and API routes
│   ├── components/
│   │   ├── admin/               # Member dialogs, batch import, detail drawer
│   │   ├── dashboard/           # TodaysBrief, CareerExecutionEngine
│   │   ├── engines/             # EngineModal and execution engine UI
│   │   ├── layout/              # AppShell, BrandLogo
│   │   ├── onboarding/          # OnboardingModal
│   │   └── ui/                  # shadcn/ui primitives
│   ├── lib/
│   │   ├── *.functions.ts       # TanStack Start server functions (RPC endpoints)
│   │   ├── *.server.ts          # Server-only modules (admin DB, AI provider, membership guard, vault sync)
│   │   ├── *.client.ts          # Browser-only modules (e.g., resume-pdf.client.ts)
│   │   └── *-helpers.ts         # Shared client/server helpers
│   ├── integrations/supabase/   # Auth middleware & attacher for server functions
│   ├── data/                    # Static coaching/course content (courseContent.ts)
│   ├── hooks/                   # Custom React hooks
│   ├── server.ts                # Cloudflare Worker fetch entry & SSR error normalization
│   ├── start.ts                 # TanStack Start request/function middleware registration
│   └── router.tsx               # QueryClient & Router setup (includes global lockout error handling)
├── tests/                       # App-level unit/helper tests
├── components.json              # shadcn/ui configuration
├── vite.config.ts               # Vite + TanStack Start + Nitro config (loads root .env)
└── wrangler.jsonc               # Cloudflare Workers deployment config
```

## Key Conventions & Guardrails

1. **Enforce Membership Access Everywhere:**
   - Membership is gated by `approved_members` (`status`, `expires_at`).
   - Any new authenticated server function or API route must validate both the authenticated user and active membership (and admin role for `/admin/*` operations) using `src/lib/membership-guard.server.ts` and the auth middleware in `src/integrations/supabase/`.
   - Handle lockout errors consistently via `src/lib/membership-lockout.ts`.
2. **Respect Server/Client Boundaries:**
   - Never import `@bluechip/supabase/server`, `*.server.ts`, or secret env vars into client components or shared client bundles.
   - Keep browser-only libraries (e.g., `jspdf`, `pdfjs-dist`, `html-to-image`, DOM APIs) in `*.client.ts` or guarded behind `typeof window !== "undefined"` / dynamic imports so SSR and Cloudflare Worker builds succeed.
   - Remember the runtime target is **Cloudflare Workers** (`nodejs_compat`); avoid Node-only filesystem or long-lived process assumptions in request handlers.
3. **STRICT Code Separation — Use `packages/` First:**
   - **Never dump shared types, constants, validation, scoring, or pure utility functions into `apps/cmdos/src/lib/`.**
   - Any pure TypeScript domain logic, shared type, or framework-agnostic helper **MUST** be created in `packages/shared/src/` (and exported via `packages/shared/package.json`), then imported from `@bluechip/shared/*`.
   - Keep `apps/cmdos/src/` strictly for app-level concerns: routes, UI components, TanStack Start server functions/API handlers, and thin wiring to `@bluechip/*` packages.
4. **Path Aliases & Imports:**
   - Use `@/*` for internal `apps/cmdos/src/*` imports (`tsconfig.json` & `vite.config.ts`).
5. **UI & Styling:**
   - Build on existing primitives in `src/components/ui/` and Tailwind v4 utilities in `src/styles.css`. Use `components.json` conventions when adding shadcn components.

## Commands

Run from `apps/cmdos` (or from root with `pnpm --filter @bluechip/cmdos <script>`):

```bash
pnpm dev        # Start Vite dev server on port 8080 (loads .env from monorepo root)
pnpm build      # Build TanStack Start + Nitro Cloudflare Worker bundle
pnpm typecheck  # Run TypeScript check (tsc --noEmit)
pnpm lint       # Run ESLint
pnpm clean      # Remove dist, .output, .vinxi, .nitro, .tanstack
```
