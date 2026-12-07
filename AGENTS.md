# AGENTS.md — Bluechip Monorepo

This repository is a pnpm + Turborepo monorepo (`bluechip-monorepo`) powering the Bluechip career coaching community platform.

- **Node:** `>=22.0.0`
- **Package Manager:** `pnpm@10.31.0`
- **Orchestration:** Turborepo (`turbo.json`)

## Folder Structure

```text
.
├── apps/
│   └── cmdos/                # @bluechip/cmdos — Member & admin Career Command OS web app (see apps/cmdos/AGENTS.md)
├── packages/
│   ├── shared/               # @bluechip/shared — Pure TypeScript domain models, rules, and helpers
│   ├── supabase/             # @bluechip/supabase — Supabase clients (browser & server/admin), DB types, and migrations
│   ├── eslint-config/        # @bluechip/eslint-config — Shared ESLint flat configs (base.js, react.js)
│   └── typescript-config/    # @bluechip/typescript-config — Shared tsconfig presets (base.json, react.json)
├── openspec/                 # OpenSpec spec-driven development artifacts
│   ├── specs/                # Canonical capability specifications
│   ├── changes/              # Active & archived proposals, designs, and task lists
│   └── config.yaml           # OpenSpec workflow configuration
├── .agents/                  # Workspace agent skills
├── package.json              # Root scripts and monorepo devDependencies
├── pnpm-workspace.yaml       # Workspace globs (apps/*, packages/*) and hoisting rules
├── turbo.json                # Turborepo task graph and env/output configuration
└── .env.example              # Reference environment variables (apps load .env from monorepo root)
```

## Packages Overview

- **`apps/cmdos` (`@bluechip/cmdos`)**: The primary TanStack Start + React 19 application deployed to Cloudflare Workers via Nitro. Refer to [`apps/cmdos/AGENTS.md`](apps/cmdos/AGENTS.md) for app-specific architecture, routes, and conventions.
- **`packages/shared` (`@bluechip/shared`)**: Framework-agnostic domain logic exported via subpath exports (`./copilots`, `./courses`, `./engines`, `./goal-tracks`, `./career-workspace`, `./membership`, `./jobs`, `./rewards`, `./resume-studio`, `./briefings`, `./cpi`), with tests in `packages/shared/tests/`.
- **`packages/supabase` (`@bluechip/supabase`)**:
  - `src/client.ts` (`.` / `./client`) — Browser/anon Supabase client.
  - `src/client.server.ts` (`./server`) — Server/admin Supabase client (never import in client bundles).
  - `src/types.ts` (`./types`) — Generated Supabase database types.
  - `supabase/migrations/` — SQL migrations and Supabase CLI config (`supabase/config.toml`).
- **`packages/eslint-config` & `packages/typescript-config`**: Shared lint and TypeScript base configurations extended by all apps and packages.

## Root Commands

Run these from the repository root:

```bash
pnpm dev        # Run dev servers via Turborepo
pnpm build      # Build all apps and packages
pnpm lint       # Lint all workspaces
pnpm typecheck  # Type-check all workspaces
pnpm format     # Format files with Prettier
pnpm clean      # Clean build artifacts across workspaces
```

To target a single workspace, use `pnpm --filter @bluechip/cmdos <script>` (or `@bluechip/shared`, `@bluechip/supabase`).

## Workspace Conventions

1. **Internal Dependencies:** Reference workspace packages with `"workspace:*"` in `package.json`.
2. **Keep Domain Logic Shared:** Pure business rules, scoring, validation, and shared types belong in `packages/shared/src/` (exposed via `exports` in `packages/shared/package.json`), not duplicated inside `apps/`.
3. **Database Changes:** Add schema changes as migrations under `packages/supabase/supabase/migrations/` and keep `packages/supabase/src/types.ts` in sync.
4. **Environment Variables:** Store local secrets in the root `.env` (never commit `.env`; update `.env.example` when adding new variables). Client-exposed variables must use the `VITE_` prefix (declared in `turbo.json`).
5. **Specs First (OpenSpec):** Feature specs and active change proposals live in `openspec/specs/` and `openspec/changes/`. Check relevant specs before making behavioral changes.
