# Claude Code configuration: maintainer summary

This file is for people. Claude Code does not load it. The always-loaded entry point is the root `CLAUDE.md`. It is the written summary of how the project's engineering rules were turned into enforced Claude Code configuration.

## Structure

```
CLAUDE.md                          root entry point: stack, commands, always-follow list, rules index
.claude/
  README.md                        this file (not loaded by Claude Code)
  rules/                           15 always-on rule files, one per foundational topic
    engineering-best-practices.md  ... plus the other 14 topic files (see Traceability)
  settings.json                    permission rules: ask before destructive git, hook bypasses
  hooks/
    pre-commit-check.sh            PreToolUse hook: blocks Claude's git commit if lint or tsc fails
    pre-commit-check.test.sh       behaviour test for the hook (written before the hook)
  checks/
    check-claude-config.sh         structural checker (invariants, rules, enforcement, entry, all)
    check-claude-config.test.sh    fixture tests for the checker itself
    manifest.txt                   section tag -> home file -> required key phrases
.gitignore                         adds local secrets and personal Claude overrides
```

Outside this configuration: `README.md` and `PREPARATION_NOTES.md` sit at the root, the usage docs are in `docs/` (index `docs/README.md`), `scripts/check-docs.sh` checks them, and the application code is in `src/`, with Playwright specs in `e2e/` and the image files in `docker/`.

## Loading mechanism

- Rules auto-load recursively from `.claude/rules/` at session launch, with the same priority as `.claude/CLAUDE.md`.
- No rule uses `paths:` frontmatter (D9). A path-scoped rule loads only after Claude touches a matching file, so the first edit could miss a mandatory rule. Every rule is therefore always-on.
- `CLAUDE.md` lists rule files in backticks and never uses `@`-imports. An `@`-import expands the file into context, so importing a file that `.claude/rules/` already loads would load it twice.
- The root `CLAUDE.md` is loaded at launch and re-read after `/compact`. Keep it short: the recommended size per file is under 200 lines.
- Permission rules in `settings.json` are evaluated deny, then ask, then allow. An `ask` rule prompts on every matching call. Bash rules are text-prefix matches, so they miss some equivalent forms (gap G8).
- A `PreToolUse` command hook blocks the tool call when it exits with code 2; its stderr is shown to Claude. The hook's `if` field takes one permission-rule pattern and is `"Bash(git *)"`. It was broadened from `"Bash(git commit *)"` to close a gap: that literal prefix match never routed rewritten commit forms (`git -C <dir> commit`, `git -c k=v commit`, `git --no-pager commit`) to the hook at all. The hook script runs only when `if` matches. It does not compensate for filter misses. It exits 0 at once for any command that is not a commit, so the broader filter adds almost no cost to other git commands. Residual evasion of the filter is gap G10.
- To confirm what loaded: run `/context all` in a session and read the Memory files section. Run `/memory` to view and edit the loaded memory files.
- Not used, and why: output styles (they replace parts of the system prompt), skills (they load only when invoked, so they cannot carry always-on rules), and path-scoped rules (see D9).

## Traceability

Each row maps one tag from the source foundational rules to the `.claude/rules/` file that carries it. Tags name source sections (`type-safety §1` is section 1 of the `type-safety` topic file). The original source files are an external input and are not stored in this repo.

| Source section                | Title                                                   | Home file                                     | Notes                                                                                                                                                                                                        |
| ----------------------------- | ------------------------------------------------------- | --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| type-safety §1                | Strict Type-Checking, No Escape Hatches                 | `.claude/rules/type-safety.md`                | Active. Keeps strict mode (G5). Related: data-integrity §1                                                                                                                                                   |
| type-safety §2                | Exhaustive Discriminated-Union Handling                 | `.claude/rules/type-safety.md`                | Active. Home of O1                                                                                                                                                                                           |
| type-safety §3                | Centralized Domain Types                                | `.claude/rules/type-safety.md`                | Active. Component-local props exception points to component-design §3 (O7)                                                                                                                                   |
| architecture-structure §1     | Simple Monolithic Structure                             | `.claude/rules/architecture-structure.md`     | Active. Replaces the source section (D13)                                                                                                                                                                    |
| architecture-structure §2     | Component Folder Entry Points                           | `.claude/rules/architecture-structure.md`     | Active. Replaces the source section (D13). Home of O6                                                                                                                                                        |
| architecture-structure §3     | File Size Ceiling & Single Responsibility               | `.claude/rules/architecture-structure.md`     | Active. D2. Enforced by ESLint `max-lines` for TS and TSX. V1 resolved                                                                                                                                       |
| architecture-structure §4     | Data Access Isolated Behind Hooks/Services              | `.claude/rules/architecture-structure.md`     | Active. Data access lives in `src/api/` (D13)                                                                                                                                                                |
| architecture-structure §5     | Centralize Cross-Cutting Formatting and Derived Logic   | `.claude/rules/architecture-structure.md`     | Active. Shared formatters in `src/lib/` (D13)                                                                                                                                                                |
| component-design §1           | Explicit Handling of All Async Data States              | `.claude/rules/component-design.md`           | Active. Tests and manual forcing of each state (G2 closed)                                                                                                                                                   |
| component-design §2           | Isolate Independent or Risky UI Sections                | `.claude/rules/component-design.md`           | Active. Lazy chunk retry must re-create the import                                                                                                                                                           |
| component-design §3           | Consistent Component File Conventions                   | `.claude/rules/component-design.md`           | Active. Home of O7. D3                                                                                                                                                                                       |
| component-design §4           | Narrowest-First Platform Divergence                     | `.claude/rules/component-design.md`           | Not active: web-only. Becomes active when a second render target is added. Home of O8                                                                                                                        |
| performance §1                | Profile Before Optimizing or Memoizing                  | `.claude/rules/performance.md`                | Active. React Compiler is not enabled                                                                                                                                                                        |
| performance §2                | Evidence-Based Performance Changes                      | `.claude/rules/performance.md`                | Active. Record before/after numbers                                                                                                                                                                          |
| error-handling §1             | Exhaustiveness as Compile-Time Error Prevention         | `.claude/rules/error-handling.md`             | Pointer only. Home is type-safety §2 (O1)                                                                                                                                                                    |
| error-handling §2             | Never Defeat a Failing Check to Reach Green             | `.claude/rules/error-handling.md`             | Active. Home of O3. D11. Hook: G9                                                                                                                                                                            |
| error-handling §3             | Error Handling and Observability                        | `.claude/rules/error-handling.md`             | Active. Home of O5. D4 (C2). Log contents: O2                                                                                                                                                                |
| naming-conventions §1         | Consistent File Naming by Role                          | `.claude/rules/naming-conventions.md`         | Active. D3. Framework-mandated names are the exception                                                                                                                                                       |
| naming-conventions §2         | Consistent Key Naming for Structured Lookups            | `.claude/rules/naming-conventions.md`         | Not active: no i18n, feature-flag or structured-log keys                                                                                                                                                     |
| testing-practices §1          | Behavior-Based Testing                                  | `.claude/rules/testing-practices.md`          | Active. No test runner yet (G2)                                                                                                                                                                              |
| testing-practices §2          | Edge Case and Failure-Path Testing                      | `.claude/rules/testing-practices.md`          | Active. No coverage tool yet (G2)                                                                                                                                                                            |
| testing-practices §3          | Deterministic and Isolated Tests                        | `.claude/rules/testing-practices.md`          | Active. Shuffle check waits on the runner (G2)                                                                                                                                                               |
| testing-practices §4          | Regression Testing                                      | `.claude/rules/testing-practices.md`          | Active. Pre-fix run needs a runner (G2)                                                                                                                                                                      |
| data-integrity §1             | Runtime Validation at System Boundaries                 | `.claude/rules/data-integrity.md`             | Active at each trust boundary. `import.meta.env` is an example (D5)                                                                                                                                          |
| contract-compatibility §1     | Preserve API and Data Contracts                         | `.claude/rules/contract-compatibility.md`     | Active. Consumer check via `pnpm build`                                                                                                                                                                      |
| contract-compatibility §2     | Backward Compatibility                                  | `.claude/rules/contract-compatibility.md`     | Active for component folder entry points. Cross-references architecture-structure §2 (O6)                                                                                                                    |
| data-migrations §1            | Safe Data Migrations                                    | `.claude/rules/data-migrations.md`            | Not active: no persistent store. Browser-storage question is G6                                                                                                                                              |
| accessibility §1              | Accessible Interfaces                                   | `.claude/rules/accessibility.md`              | Web branch active. Native branch not active. Cross-references component-design §4 (O8). No jsx-a11y (G1)                                                                                                     |
| dependency-management §1      | Deliberate Dependency Addition                          | `.claude/rules/dependency-management.md`      | Active. Use `pnpm add`. Record bundle impact                                                                                                                                                                 |
| documentation-maintenance §1  | Documentation Kept in Sync                              | `.claude/rules/documentation-maintenance.md`  | Active. `README.md` is still the template (G7, V5)                                                                                                                                                           |
| security §1                   | No Dynamic Code Execution or Unsanitized HTML Injection | `.claude/rules/security.md`                   | Active. Grep-based review (G1)                                                                                                                                                                               |
| security §2                   | No Sensitive Data in Logs                               | `.claude/rules/security.md`                   | Active. Home of O2. Allowed logging calls in error-handling §3 must follow it                                                                                                                                |
| security §3                   | Secrets Never Reach Client-Exposed Code                 | `.claude/rules/security.md`                   | Active. Home of O4. D5 (`VITE_*` only)                                                                                                                                                                       |
| security §4                   | Secure Storage for Sensitive Client-Side Data           | `.claude/rules/security.md`                   | Web clause active. Native clause not active                                                                                                                                                                  |
| engineering-best-practices §1 | Resolve Ambiguity Before Implementing                   | `.claude/rules/engineering-best-practices.md` | Active. Ask before implementing                                                                                                                                                                              |
| engineering-best-practices §2 | Scope Discipline                                        | `.claude/rules/engineering-best-practices.md` | Active. D7 (C1). Violations go to Known existing violations                                                                                                                                                  |
| engineering-best-practices §3 | No Debug Artifacts or Magic Values in Committed Code    | `.claude/rules/engineering-best-practices.md` | Active. D4 (C2). Cross-references error-handling §3 (O5). No lint (G1)                                                                                                                                       |
| engineering-best-practices §4 | Design-Token Discipline                                 | `.claude/rules/engineering-best-practices.md` | Active (conditional rule, D6). Tokens are the `:root` block in `src/index.css`. V2                                                                                                                           |
| engineering-best-practices §5 | Safety Guardrails for Irreversible Operations           | `.claude/rules/engineering-best-practices.md` | Active. Cross-references error-handling §2 (O3) and security §3 (O4). D11                                                                                                                                    |
| README meta                   | Source README meta guidance (not a topic section)       | `CLAUDE.md`                                   | Three instructions: a named tool is an example; diverge only with a documented reason; conditional rules state whether they are active. The source's reference-not-restate bullet is not traced here: see C5 |

## Overlaps

Each overlap has one home that holds the full text. Other files cross-reference it with a short pointer.

| Id  | Concern                            | Home                                            | Cross-referenced from                                                  |
| --- | ---------------------------------- | ----------------------------------------------- | ---------------------------------------------------------------------- |
| O1  | Exhaustive union handling          | type-safety §2                                  | error-handling §1 (pointer section)                                    |
| O2  | What logs may contain              | security §2                                     | error-handling §3                                                      |
| O3  | Never bypass hooks / `--no-verify` | error-handling §2                               | engineering-best-practices §5                                          |
| O4  | Never commit secrets               | security §3                                     | engineering-best-practices §5                                          |
| O5  | Allowed logging calls (D4)         | error-handling §3                               | engineering-best-practices §3                                          |
| O6  | Public module surface              | architecture-structure §2 (entry point exports) | contract-compatibility §2 (change compatibility); each cites the other |
| O7  | Component-local props type         | component-design §3                             | type-safety §3 exception                                               |
| O8  | Platform divergence                | component-design §4                             | accessibility §1                                                       |

## Project decisions

- D2 (user-approved): 150-line ceiling per source file, CSS included.
- D3 (user-approved): PascalCase component files, camelCase modules and hooks, `.test.ts` / `.test.tsx` test suffix.
- D4 (user-approved): only `console.error` and `console.warn`, only inside error-handling paths, always with context. `console.log`, `console.info` and `console.debug` are never committed.
- D5 (user-approved): only `VITE_*` env vars are client-exposed, and they must never hold secrets.
- D6 (user-approved, updated by D14): the design-token system is in `src/index.css`, so engineering-best-practices §4 is active. The `:root` form named here was replaced by the Tailwind `@theme` block.
- D7 (user-approved, resolves C1): existing violations are recorded in this file under "Known existing violations" and are not silently fixed.
- D8 (user-approved): enforcement covers `ask` rules, `.gitignore` fixes and a PreToolUse lint/typecheck hook. The follow-ups it named were ESLint plugins, a test runner, a formatter and explicit `"strict": true`. All four are now done (G1 partly, G2, G3 and G5 closed). CI is still open (G4).
- D9 (architect's call): all rules are always-on, with no `paths:` frontmatter, so no mandatory rule is absent on a first edit.
- D10 (architect's call): the PreToolUse hook triggers on `Bash` with `if: "Bash(git *)"` (broadened from `"Bash(git commit *)"`, see Loading mechanism), not on Edit/Write. An edit-time hook would lint the old content and could block the edit that fixes the error.
- D11 (architect's call): the ask-list also covers `git clean -f`, remote branch deletion and `git commit -n`. `.gitignore` adds `!.env.example`.
- D12 (architect's call): the structural checker and its manifest live in `.claude/checks/` and are committed, so they keep guarding the rules against drift. The manifest cites section tags only.
- D13 (user-approved, 01-foundation, extended 2026-12-11): the app is a simple monolith with a flat, conventional layout (`src/` with `api/`, `components/`, `lib/`, `pages/`, `types/` and similar folders). Reason: this repo is the Phiro Furniture Catalog app, built from a starter kit whose showcase was removed (T-20261211-1021), and a flat structure is clearer for a single app of this size. architecture-structure §1 and §2 were rewritten to describe this layout, a documented divergence from their source sections. §3 (150-line ceiling), §4 (data access in `src/api/`) and §5 (formatting in `src/lib/`) stay active.
- D14 (architect's call, 01-foundation, updates D6): the design tokens are the Tailwind v4 `@theme static` block in `src/index.css`, not the former `:root` custom properties. `static` keeps every token emitted as a CSS variable even when no utility uses it yet. Raw colors appear only inside that block.
- D15 (architect's call, 01-foundation): the `@/` alias maps to `src/` in both Vite and `tsconfig.app.json` `paths`. Imports use `@/...` paths. The alias is a path mapping only.
- D16 (architect's call, 22-docs-final): the user-facing docs are `README.md` and `PREPARATION_NOTES.md` at the root, plus the usage docs in `docs/` with an index in `docs/README.md`. `scripts/check-docs.sh` is the structural check for them. It is a shell script, not a rule file, and it fails on a missing heading, a broken relative link, an undocumented component folder, or a dependency not named in PREPARATION_NOTES.
- D17 (architect's call, 22-docs-final): the `>500 kB` main-chunk warning is kept visible, not silenced by raising `build.chunkSizeWarningLimit`. The main chunk is 528.18 kB. Making page routes lazy would fix it, but needs `RouteFocusManager` to wait for the new page heading first. Recorded in `docs/lazy-loading.md`.

## Conflicts

- C1: Scope discipline (engineering-best-practices §2: match existing style, do not fix unrelated code) conflicts with the zero-violation rules (architecture-structure §3, type-safety §1). Resolved by the user as D7: record existing violations here and do not fix them in this change. Applied in engineering-best-practices §2 and in Known existing violations.
- C2: engineering-best-practices §3 exempts "allowed logging calls covered by error-handling.md", but error-handling never defined them. Resolved by the user as D4: only `console.error` and `console.warn`, inside error-handling paths, with context. Applied in error-handling §3 and engineering-best-practices §3.
- C3: The source README's "Conditional rules" list omits three rules that their own topic files mark conditional: engineering-best-practices §4, component-design §4 and naming-conventions §2. Resolution: documented, source unchanged. Every rule file states each section's applicability and whether it is active here. Who: the architect, at the plan phase. The overview records no user ruling for C3.
- C4: The user's global instructions ("every PR must have tests", "never commit unformatted code") conflict with a configuration-only task that has no test runner or formatter. Resolved by the user: verification is a structural check plus `pnpm lint && pnpm build`. The missing formatter stays a gap (G3). Applied in the Verification section below.
- C5: The source README's "How these rules relate to a specific project's own rules" section tells a project ruleset to "Reference these files rather than re-stating their content." Every `.claude/rules/*.md` file restates the source content instead, except architecture-structure §1 and §2 (D13). Resolved by the user at gate 1: the source is not committed to this repo, so there is nothing in the repo to reference, and restating is unavoidable. This was the user's existing decision, not a new one, so this entry only records it. The cost is drift: nothing in the repo can be re-diffed against the source, so the structural checker (`.claude/checks/check-claude-config.sh`, manifest `.claude/checks/manifest.txt`) is the guard that every source section stays carried by its home rule file. Applied in the `Source:` header of every rule file, and cross-referenced from the README meta row in Traceability.

## Gaps and follow-ups

Gaps are not fixed by this configuration. Each item says what to add and which rule it would enforce.

- G1 (partly closed by 01-foundation): ESLint now enforces `max-lines` (150 lines, TS and TSX), `no-console` (only `error` and `warn`), the `any` and `@ts-ignore` bans, and the jsx-a11y recommended set. Still open: magic-number detection and naming lint. They would enforce engineering-best-practices §3, naming-conventions §1 and the remaining checks named in each rule.
- G2 (closed by 01-foundation): Vitest with jsdom and Testing Library is installed. `pnpm test:run` runs it once with shuffled order, and `pnpm test:coverage` gives V8 branch coverage. The command is documented in `CLAUDE.md`. It enforces testing-practices §1–§4 and the verification steps of component-design §1–§2.
- G3 (closed by 01-foundation): Prettier is installed with `pnpm format` and `pnpm format:check`, and the Tailwind class-order plugin is on. This lets the global "never commit unformatted code" instruction be checked (C4).
- G4: No CI. Add a workflow that runs the fast gate on every push, so a bypassed local hook is still caught.
- G5 (closed by 01-foundation): `"strict": true` is set explicitly in `tsconfig.app.json`, which makes type-safety §1 visible in config.
- G6: It is undecided whether versioned data persisted in browser storage triggers data-migrations §1. The rule tells Claude to ask. Decide when the first persisted data appears, then update that rule.
  - Decided for `phiro.trackedJobs` (T-20261211-1021, D-02): data-migrations §1 does not apply. It is a disposable client cache; a value with an unknown version or failed validation is discarded and the list starts empty. Documented in `docs/jobs.md`.
- G7 (closed by 22-docs-final): `README.md` covers the overview, stack, folder structure, setup, scripts, testing, Docker, using the kit, configuration and the starting-a-new-app checklist. It links every file in `docs/` through `docs/README.md`, and `scripts/check-docs.sh` keeps those links and headings from drifting (documentation-maintenance §1).
- G8: Bash permission rules are text-prefix matches only. For example, `git -C . push --force` evades them. Confirm such commands explicitly (engineering-best-practices §5), or add a hook that matches normalized commands.
- G9: The hook gates only commits made through Claude's Bash tool, not commits made from a human terminal. Add a git-side pre-commit check or CI so that error-handling §2 covers all commits.
- G10: The hook's `if` is a literal text-prefix match, now `"Bash(git *)"`. It catches rewritten commit forms such as `git -C <dir> commit`, but a sufficiently indirect invocation can still evade it. Examples are piping the command through `sh -c`, `xargs`, or another shell layer. This is narrower than G8: it concerns only whether the commit hook is routed, not `ask`-rule prefix matching for destructive operations. Closing it needs a hook that matches normalized commands, or a git-side check (G9).

## Known existing violations

These are recorded, not fixed (D7). Each one is a violation of a mandatory rule in the current code, and the fix belongs to a separate, scoped change.

- V1 (resolved in 01-foundation, `src/App.css` deleted): `src/App.css` was 184 lines, over the 150-line ceiling (D2). Rule: architecture-structure §3.
- V2 (resolved in 01-foundation): raw `px` values for spacing and typography in `src/App.css` and outside the old `:root` block in `src/index.css`. The template CSS was deleted and `src/index.css` was rewritten around the Tailwind `@theme` block. Rule: engineering-best-practices §4.
- V3 (resolved in 01-foundation): `width="170" height="179"` literals in `src/App.tsx`. The template App was replaced. Rule: engineering-best-practices §3.
- V5 (resolved by 22-docs-final): `README.md` was template boilerplate, then a skeleton. It is now complete. Rule: documentation-maintenance §1.

- V6 (open, found in 01-shell-cleanup): the `:focus-visible` rule in `src/index.css` sets `outline: 2px solid` and `outline-offset: 2px`, raw `px` values outside the `@theme` block (engineering-best-practices §4). It came with the starter kit and the Phiro theme change does not touch it. Fix in a separate scoped change.

Status check at 22-docs-final: V1, V2, V3 and V5 were each verified against the tree. None is present now: `src/App.css` is deleted, the template px values and literals are gone, the template App is replaced, and the README is complete.

## Documented divergences

These are reviewed exceptions to a rule, each with its reason. They are recorded here, not silently allowed (engineering-best-practices §2 and error-handling §2).

- **`jsx-a11y/no-noninteractive-tabindex` suppressed in two places.** `DataTable.tsx` and `VirtualList.tsx` each carry one `eslint-disable-next-line` on a keyboard-scrollable region (`tabIndex={0}` on a scroll container). The rule does not model a scrollable region, and WCAG 2.1.1 requires the region to be keyboard reachable. The exception is scoped to that one line and explained in `docs/components/data-table.md` and `docs/components/virtual-list.md`. Rule: accessibility §1. Cost if wrong: a reviewer may find a new region with the same pattern; the keyboard path is covered by the e2e suite.

## Verification

Run these commands from the repo root:

- `bash .claude/checks/check-claude-config.test.sh`: fixture tests for the checker.
- `bash .claude/checks/check-claude-config.sh all`: the full structural check (invariants, rules, enforcement, entry).
- `bash .claude/hooks/pre-commit-check.test.sh`: behaviour test for the commit hook.
- `pnpm lint && pnpm format:check && pnpm build && pnpm test:run`: the fast gate (lint, formatting, typecheck and build, tests).
- `pnpm test:coverage`: the same tests with V8 branch coverage.
- `pnpm format:check && pnpm typecheck`: formatting and the type checker on their own.
- `pnpm test:e2e`: the Playwright suite against the production build. Outside CI it reuses a server on `E2E_PORT`, and it starts its own `pnpm preview` on port 4173 otherwise.
- `pnpm docker:smoke`: builds and starts the Compose stack, checks the SPA routes and cache headers, and tears it down. It needs a running Docker daemon.
- `bash scripts/check-docs.sh`: README and PREPARATION_NOTES headings, relative links in `docs/`, component documentation coverage, and dependency mentions.

The full final gate, run at 22-docs-final, is `pnpm lint && pnpm format:check && pnpm build && pnpm test:run && pnpm test:e2e && bash .claude/checks/check-claude-config.sh all`, with `pnpm docker:smoke` and `bash scripts/check-docs.sh` as well.

The original configuration-only task had no application code and no test runner, so its rule-file changes were verified structurally (C4). Since 01-foundation the gate above also covers the app code. The rule-file edits of 01-foundation are checked by `check-claude-config.sh all`. The checker proves that every source section is carried by its home rule file with its required phrases, that no `@`-import or frontmatter appears in loaded files, that `CLAUDE.md` is small and indexes every rule file, and that the enforcement config is present.
