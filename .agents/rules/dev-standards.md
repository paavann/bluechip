---
trigger: always_on
description: Rules and conventions for developing in the `bluechip-monorepo` (`pnpm` + `Turborepo`).
---

# Monorepo Development Standards

**MUST / NEVER are hard rules.** If a task seems to require breaking one, stop and report the conflict instead of working around it. Every boundary rule below should also be enforced by tooling (lint, typecheck, CI). If you add a prose rule that a tool could check, add the check too.

## 0. Core Principles

1. **Dependency direction is one-way.** `apps/*` → `packages/*`, and higher-level packages → lower-level packages. Never the reverse, never sideways between apps.
2. **Every package has a public API.** The `exports` map in `package.json` is the contract. Anything not exported is private.
3. **No cycles.** Neither between packages nor between files.
4. **The task graph must be truthful.** Declared dependencies, inputs, outputs and env vars must match what the code actually uses, or Turborepo caching gives wrong results.
5. **Smallest correct diff.** Do not mix refactors with feature work.

## 1. Package Manager & Toolchain

- **Use `pnpm` only** (`pnpm@10.31.0`, Node `>=22.0.0`; both pinned via `packageManager` / `engines`). Never run `npm` or `yarn`, and never commit `package-lock.json` or `yarn.lock`.
- **Lockfile:** Commit `pnpm-lock.yaml` together with the `package.json` change that caused it. Never hand-edit it. Resolve conflicts by re-running `pnpm install`, never by deleting the file. Non-interactive environments use `pnpm install --frozen-lockfile`.
- **Strict dependency resolution:** NEVER use `shamefully-hoist`, `public-hoist-pattern`, or `node-linker=hoisted` to make an import work. If an import fails because a dependency is undeclared, add it to the `package.json` of the package that imports it.
- **Declare what you import:** Every package lists everything it imports in its own `dependencies`, `devDependencies` or `peerDependencies`. Do not rely on another workspace's install.
- **Internal links:** Reference monorepo packages with `"workspace:*"` (e.g. `"@bluechip/shared": "workspace:*"`).
- **Version consistency:** Any external dependency used by more than one workspace uses the pnpm `catalog:` protocol, so one version is declared in `pnpm-workspace.yaml`. Do not introduce a second version of the same dependency without a written reason.
- **Dependency placement:** Install app-specific dependencies in the target workspace (`pnpm --filter @bluechip/cmdos add <pkg>`). Only monorepo-wide dev tooling (`prettier`, `turbo`, `typescript`) goes in the root `package.json`. Packages must never import something that is only installed at the root.
- **Shared configs:** Every app and package extends `@bluechip/typescript-config` and `@bluechip/eslint-config`. Do not duplicate compiler or lint rules.

## 2. Layering & Code Placement

### Dependency layers (lower layers never import higher ones)

| Layer | Contents | May depend on |
| --- | --- | --- |
| 0 | `@bluechip/typescript-config`, `@bluechip/eslint-config` | nothing internal |
| 1 | `@bluechip/shared` (pure domain logic) | layer 0 only |
| 2 | `@bluechip/supabase` (clients, generated types, migrations) | layers 0–1 |
| 3 | Reusable UI/hook packages under `packages/` | layers 0–1 (never `supabase/server`) |
| 4 | `apps/*` | any package |

`shared` NEVER imports `supabase`, React, DOM APIs, or app code. It stays pure so it is testable and portable.

### Where code lives

**Never dump shared types, utilities, domain logic, or reusable building blocks into `apps/*`.** Treat `apps/*` as a thin layer that composes `packages/*`.

| What you are writing | Where it MUST live |
| --- | --- |
| Domain types, interfaces, enums, constants, scoring, validation, pure utility functions | `packages/shared/src/<module>.ts` (exported via `packages/shared/package.json`) |
| Supabase clients, generated DB types, SQL migrations | `packages/supabase/` |
| ESLint / TypeScript configs | `packages/eslint-config/` & `packages/typescript-config/` |
| Reusable UI components / hooks intended for sharing across apps | A dedicated workspace package under `packages/` |
| App routes, pages, app-specific layouts/components, server functions, API endpoints, thin wiring | `apps/<app>/src/` |

When unsure: pure logic with no framework dependency goes in `shared`; anything else stays in the app. If it is genuinely ambiguous, ask.

### Mandatory rules

- **No domain/utility dumping in `apps/*/src/lib/`:** If a function, type, constant or helper does not depend on TanStack Router, React UI, or app-specific server bindings, it MUST live in `packages/shared/src/` and be imported via `@bluechip/shared/<module>`.
- **Extract what you touch:** When your change modifies a file in `apps/*/src/lib/` that contains pure logic, extract that logic into `packages/shared/` as part of the change. Do NOT go refactoring unrelated files. Mention them in your final summary instead.
- **Keep `shared` cohesive:** `shared` is a set of focused modules, not a junk drawer. If a group of modules forms its own domain (or gains its own dependencies), propose splitting it into its own package instead of growing `shared`.
- **No cross-app imports:** Never import from one app into another. Promote shared code to `packages/*`.

## 3. Package Boundaries & Public API

- **Import only through package names and exported subpaths:** `@bluechip/shared/<module>`. NEVER use:
  - relative paths that cross a package boundary (`../../packages/...`)
  - deep imports into internals (`@bluechip/shared/src/...`)
  - `tsconfig` `paths` aliases that point at another package's source
- **New modules must be exported:** Add every new module in `packages/shared/src/` to `exports` in `packages/shared/package.json`, and add unit tests in `packages/shared/tests/`. Export only what consumers need.
- **Changing a public API:** Update all consumers in the same change. Do not leave the workspace in a broken state.
- **Package hygiene:** Every package has a scoped name (`@bluechip/*`), `"private": true` unless it is intentionally published, an explicit `exports` map, and the standard scripts (`build`, `lint`, `typecheck`, `test`, plus `dev` where relevant) with consistent names.
- **Build strategy:** Follow the strategy a package already uses (source exported and compiled by the consuming app, or built to `dist`). Do not switch a package's strategy as a side effect of another task.
- **No circular dependencies:** Between packages or files. Fix cycles by moving the shared piece down a layer, never by lazy-import tricks.

### New package checklist

1. Placed in the correct layer, with no upward imports.
2. `package.json` has scoped name, `private`, `exports`, standard scripts, and extends both shared configs.
3. All imports declared as dependencies. Internal ones use `workspace:*`, shared externals use `catalog:`.
4. Consumers reference it via `workspace:*`.
5. Tests live in the package's `tests/`.
6. `turbo.json` still correct: outputs and inputs updated if it produces new artifacts.

## 4. Server vs. Client Boundaries

- **Never leak server code to client bundles:** Do not import `@bluechip/supabase/server`, `*.server.ts` files, or server secrets from client components or `@bluechip/shared`.
- **Protect SSR / Edge bundles:** Keep browser-only APIs and libraries (DOM, canvas, PDF generation) in `*.client.ts` modules or behind client-only guards (`typeof window !== "undefined"` / dynamic imports).
- **Packages must not read `process.env` directly.** Packages receive configuration as parameters. Apps read and validate env vars at their own boundary.

## 5. Environment Variables

- Store local variables in the **monorepo root `.env`** (never commit it).
- Update `.env.example` whenever adding or renaming a variable.
- Prefix client-exposed variables with `VITE_`. Secrets are unprefixed and server-only.
- Declare every variable a task depends on in `turbo.json` (`env` / `globalEnv`). An undeclared variable means the cache can serve stale output after the value changes.

## 6. Turborepo & Commands

- **Run workspace-wide checks from the repo root:**
  - `pnpm dev`: run dev servers
  - `pnpm build`: build all apps and packages (respects `^build` order)
  - `pnpm lint`: lint all workspaces
  - `pnpm typecheck`: type-check all workspaces
  - `pnpm format`: format with Prettier
  - `pnpm clean`: clean build artifacts
- **Root scripts delegate to `turbo`.** Do not write root scripts that loop over packages and bypass the cache.
- **Keep the task graph truthful in `turbo.json`:**
  - Declare `dependsOn` explicitly (e.g. `build` depends on `^build`).
  - List every artifact a task writes under `outputs`. A task that writes files not listed there is a bug.
  - Add `inputs` for relevant files outside the package default (configs, env files).
  - `dev` and other long-running tasks are `cache: false` and `persistent: true`.
- **Scope local iteration:**
  - `pnpm --filter <pkg> <script>` for one package.
  - `--filter <pkg>...` to include its dependencies.
  - `--filter ...<pkg>` to include its dependents. Use this when you change a shared package, because consumers can break.
  - `turbo run <task> --affected` to run only what your change impacts.

## 7. TypeScript, Lint & Enforcement

- `strict` stays on. No `any`, `@ts-ignore`, or disabled lint rules to make a check pass. If a suppression is truly necessary, use `@ts-expect-error` or an inline disable with a one-line reason.
- Boundary rules should be mechanically enforced. Prefer `no-restricted-imports` (client code importing `@bluechip/supabase/server`, cross-app imports, deep imports) and a cycle check (`import/no-cycle`). Where configured, also run `knip` (unused deps and exports) and `sherif` or `syncpack` (version consistency).
- If you find a boundary violation that tooling does not catch, fix the violation and propose the lint rule.

## 8. Database (Supabase)

- Migrations and generated DB types live only in `packages/supabase/`.
- Never edit a migration that has already been applied. Add a new one.
- Regenerate DB types after every schema change and commit the result with the migration.

## 9. Specs, Testing & Verification

- **Specs first:** Check `openspec/specs/` and active `openspec/changes/` before modifying core behavior.
- **Test where logic lives:** Domain unit tests in `packages/shared/tests/`, app-specific helper tests in `apps/<app>/tests/`.
- **While iterating:** Run `pnpm turbo run typecheck lint test --affected`, or a `--filter` scoped to what you changed.
- **Definition of done:** Before concluding, run `pnpm typecheck`, `pnpm lint` and `pnpm build` (plus affected tests) from the repo root so cross-package regressions are caught.

## 10. Agent Working Rules

- **Stay in scope.** Touch only what the task requires. Report unrelated problems you notice in your summary instead of fixing them.
- **Protect shared infrastructure.** Do not modify `turbo.json`, `pnpm-workspace.yaml`, root configs, or `packages/eslint-config` / `packages/typescript-config` unless the task requires it, and call it out explicitly if you do.
- **Never commit** `.env`, `dist/`, `.turbo/`, or other generated artifacts.
- **Do not bypass checks.** Do not skip hooks, disable rules, or weaken configs to get green.
- **Final summary must include:** packages touched, any new or changed exports, any new dependencies, and which verification commands you ran with their results.