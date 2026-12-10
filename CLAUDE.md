# frontend-assessment

- Stack: Vite 8, React 19 and TypeScript 6, a single-page web app. No backend and no persistent store.
- Package manager: pnpm. Node 24, pinned in `.nvmrc`.
- Layout: a simple monolith with a flat `src/` (entry `src/main.tsx`, root component `src/App.tsx`, theme tokens in `src/index.css`). Folders such as `lib/`, `types/` and `test/` hold shared code; the `@/` alias points at `src/`. The monolithic layout is decision D13 in `.claude/README.md`. Also `e2e/` (Playwright), `docs/` (usage docs, index in `docs/README.md`), `scripts/` and `docker/`.

## Commands

- `pnpm dev`: Vite dev server. Long-running, not a gate.
- `pnpm build`: `tsc -b && vite build`. This is the only typecheck entry point.
- `pnpm lint`: ESLint over the repo.
- `pnpm preview`: serves the production build. Long-running, not a gate.
- No test runner and no formatter exist yet (gaps G2 and G3 in `.claude/README.md`).
- Before claiming work is done, run `pnpm lint && pnpm build`. Both must pass.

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
