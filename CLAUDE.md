# frontend-assessment

- Stack: Vite 8, React 19, TypeScript 6 (strict), Tailwind v4, React Router, TanStack Query, Zod, Vitest and Testing Library, Playwright. A single-page web app that calls the Phiro mock backend (`VITE_API_BASE_URL`) from the browser. Its only persistent state is the tracked-job list in `localStorage` under `phiro.trackedJobs` (D-02, a disposable client cache).
- Package manager: pnpm. Node 24, pinned in `.nvmrc`.
- Layout: a simple monolith with a flat `src/` (entry `src/main.tsx`, root component `src/App.tsx`, theme tokens in `src/index.css`). Folders such as `lib/`, `types/` and `test/` hold shared code; the `@/` alias points at `src/`. The monolithic layout is decision D13 in `.claude/README.md`. Also `e2e/` (Playwright), `docs/` (usage docs, index in `docs/README.md`), `scripts/` and `docker/`.

## Commands

- `pnpm dev`: Vite dev server. Long-running, not a gate.
- `pnpm build`: `tsc -b && vite build`. Runs the typecheck and the production build.
- `pnpm typecheck`: `tsc -b`, the typecheck on its own.
- `pnpm lint`: ESLint over the repo (150-line file ceiling, `no-console` except error and warn, no explicit `any`).
- `pnpm format` / `pnpm format:check`: Prettier write / check.
- `pnpm test`: Vitest in watch mode. Long-running, not a gate.
- `pnpm test:run`: Vitest once, in jsdom, with shuffled order.
- `pnpm test:coverage`: Vitest once with V8 coverage.
- `pnpm test:e2e`: Playwright in Chromium against the production build. It starts its own `vite preview` on port 4173 (set `E2E_PORT` to change it). Run it after routing or layout changes.
- `pnpm preview`: serves the production build. Long-running, not a gate.
- `pnpm docker:build` / `pnpm docker:up` / `pnpm docker:down`: build the nginx image, start it detached on `APP_PORT` (default 8080), stop it. `VITE_*` values are baked in at build time. See `docs/docker.md`.
- `pnpm docker:smoke`: starts the Compose stack, checks the SPA routes and cache headers, and always tears the stack down. Needs a running Docker daemon.
- `bash scripts/check-docs.sh`: checks the README and PREPARATION_NOTES headings, relative links in `docs/`, that every component folder is documented, and that every dependency is named in PREPARATION_NOTES. Run it after editing docs.
- Before claiming work is done, run `pnpm lint && pnpm format:check && pnpm build && pnpm test:run`. All must pass.

## Always

- Every file in `.claude/rules/` loads each session and is mandatory, not reference material.
- A library or tool named in a rule is an example, never a requirement.
- Diverge from a rule only with an explicit, documented reason, recorded in `.claude/README.md`.
- Conditional rules state whether they are active in this repo. Check the `Applies:` line first.
- If a request conflicts with a rule or is ambiguous, stop and ask first. See `.claude/rules/engineering-best-practices.md`.
- Never edit `.claude/settings.json` or `.claude/hooks/` to get past a block.

## Rules index

Read the file for the full text.

| Rule file                                     | Covers                                                |
| --------------------------------------------- | ----------------------------------------------------- |
| `.claude/rules/engineering-best-practices.md` | Ambiguity, scope, debug code, tokens, destructive ops |
| `.claude/rules/type-safety.md`                | Strict typing, exhaustive unions, shared types        |
| `.claude/rules/architecture-structure.md`     | Monolithic layout, entry points, size limits          |
| `.claude/rules/component-design.md`           | Async states, error isolation, component layout       |
| `.claude/rules/naming-conventions.md`         | File casing by role, structured keys                  |
| `.claude/rules/error-handling.md`             | Never defeat checks, catching and logging             |
| `.claude/rules/security.md`                   | Code injection, log contents, secrets, storage        |
| `.claude/rules/data-integrity.md`             | Runtime validation at trust boundaries                |
| `.claude/rules/contract-compatibility.md`     | Keeping API and data contracts stable                 |
| `.claude/rules/data-migrations.md`            | Rollback safety for persisted data changes            |
| `.claude/rules/testing-practices.md`          | Behavior tests, edge cases, determinism               |
| `.claude/rules/accessibility.md`              | Semantic elements, labels, focus, keyboard            |
| `.claude/rules/performance.md`                | Profiling before optimizing, measured changes         |
| `.claude/rules/dependency-management.md`      | Deliberate dependency additions                       |
| `.claude/rules/documentation-maintenance.md`  | Docs updated in the same change                       |

## Enforcement

- `.claude/settings.json` prompts before destructive git commands and hook bypasses.
- `.claude/hooks/pre-commit-check.sh` blocks Claude's own commits when `pnpm lint` or `tsc -b` fails.

## Maintaining this config

- `.claude/README.md` holds the structure, traceability, decisions, conflicts, gaps and known violations.
- Personal overrides go in `CLAUDE.local.md` or `.claude/settings.local.json`. Both are gitignored.

## Config checks

- `bash .claude/checks/check-claude-config.sh invariants`: fast structural checks. Safe to run at any time.
- `bash .claude/checks/check-claude-config.sh all`: full completeness check. Run it after editing any rule.
- `bash .claude/hooks/pre-commit-check.test.sh`: behaviour test for the commit hook.
