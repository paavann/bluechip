# Monorepo Development Standards

Rules and conventions for developing in the `bluechip-monorepo` (`pnpm` + `Turborepo`).

## 1. Package Manager & Dependencies

- **Use `pnpm` only** (`pnpm@10.31.0`, Node `>=22.0.0`). Do not run `npm` or `yarn`, and never commit `package-lock.json` or `yarn.lock`.
- **Internal workspace links:** Always reference monorepo packages using `"workspace:*"` (e.g., `"@bluechip/shared": "workspace:*"`, `"@bluechip/supabase": "workspace:*"`).
- **Shared configs:** Extend `@bluechip/typescript-config` and `@bluechip/eslint-config` in every app and package instead of duplicating compiler or lint rules.
- **Dependency placement:** Install app-specific dependencies in the target workspace (`pnpm --filter @bluechip/cmdos add <pkg>`). Only add monorepo-wide dev tooling (e.g., `prettier`, `turbo`, `typescript`) to the root `package.json`.

## 2. STRICT Code Separation (`packages/` vs. `apps/`)

**Never dump shared types, utilities, domain logic, or reusable building blocks into `apps/*`.** Treat `apps/*` as a thin application layer that composes `packages/*`.

Before creating a new file, type, helper, or component inside `apps/*`, check where it belongs:

| What you are writing | Where it MUST live |
| --- | --- |
| Domain types, interfaces, enums, constants, scoring, validation, pure utility functions | `packages/shared/src/<module>.ts` (exported via `packages/shared/package.json`) |
| Supabase clients, generated DB types, SQL migrations | `packages/supabase/` |
| ESLint / TypeScript configs | `packages/eslint-config/` & `packages/typescript-config/` |
| Reusable UI components / hooks intended for sharing across apps | A dedicated workspace package under `packages/` (do not trap them inside a single app) |
| App routes, pages, app-specific layouts/components, server functions, API endpoints, thin wiring | `apps/<app>/src/` |

### Mandatory Rules

- **No domain/utility dumping in `apps/*/src/lib/`:** If a function, type, constant, or helper does not depend on TanStack Router, React UI, or app-specific server bindings, it **MUST** be placed in `packages/shared/src/` and imported via `@bluechip/shared/<module>`.
- **Expose shared modules properly:** Add every new module in `packages/shared/src/` to `exports` in `packages/shared/package.json` and add corresponding unit tests in `packages/shared/tests/`.
- **Refactor on sight:** When adding features to `apps/*`, if you notice pure business logic, types, or generic helpers sitting in `apps/*/src/lib/`, extract them into `packages/shared/` rather than adding more onto them.
- **No cross-app imports:** Never import files from one app into another; promote shared code to `packages/*` instead.

## 3. Server vs. Client Boundaries

- **Never leak server code to client bundles:** Do not import `@bluechip/supabase/server`, `*.server.ts` files, or server secrets from client components or `@bluechip/shared`.
- **Protect SSR / Edge bundles:** Keep browser-only APIs and libraries (DOM/canvas/PDF generation) in `*.client.ts` modules or behind client-only guards (`typeof window !== "undefined"` / dynamic imports).

## 4. Environment Variables

- Store local environment variables in the **monorepo root `.env`** (never commit `.env`).
- Update `.env.example` whenever adding or renaming an environment variable.
- Prefix client-exposed variables with `VITE_`; keep all secrets unprefixed and server-only.
- If a build task depends on new client env patterns, ensure `turbo.json` declares them under `env`.

## 5. Turborepo & Commands

- Run workspace-wide checks from the repository root:
  - `pnpm dev` — Run dev servers
  - `pnpm build` — Build all apps and packages (respects `^build` dependency order)
  - `pnpm lint` — Lint all workspaces
  - `pnpm typecheck` — Type-check all workspaces
  - `pnpm format` — Format code with Prettier
  - `pnpm clean` — Clean build artifacts
- Target a single package with `pnpm --filter <pkg> <script>` when iterating locally.
- Keep `turbo.json` `outputs` and `inputs` accurate if adding new build artifacts or packages.

## 6. Specs, Testing & Verification

- **Specs first:** Check `openspec/specs/` and active `openspec/changes/` before modifying core behavior.
- **Test where logic lives:** Put domain unit tests in `packages/shared/tests/` and app-specific helper tests in `apps/<app>/tests/`.
- **Definition of done:** Run `pnpm typecheck`, `pnpm lint`, and `pnpm build` (plus affected tests) from the root before concluding a task so cross-package regressions are caught.
