# Architecture & Code Structure

Source: foundational rules, architecture-structure §1–§5, rewritten as directives. §1 and §2 are replaced to match this repo's simple monolithic architecture (D13); §3–§5 are carried over.

## Simple Monolithic Structure [architecture-structure §1]

- Rule: The app is a simple monolith: one single-page application, built and deployed as one unit, with a flat `src/` organized by technical role.
- Applies: Any new file, folder or module. Active in this repo.
- Do:
  - Keep `src/main.tsx` and `src/App.tsx` at the top, and place code in the existing folders: `src/api/`, `src/components/`, `src/hooks/`, `src/lib/`, `src/pages/`, `src/routes/`, `src/test/` and `src/types/`.
  - Import what you need directly, through the `@/` alias.
  - Add a new top-level folder only when no existing one fits.
- Avoid: Restructuring `src/` around another architectural pattern, or adding structure for a size this app does not have.
- Verify: Review that new files sit in the folder matching their role.
- Exceptions: A change of architecture that the user has asked for or approved, recorded in `.claude/README.md`.

## Component Folder Entry Points [architecture-structure §2]

- Rule: A component folder that has an `index.ts` entry point exports its public surface there with named exports.
- Applies: Folders under `src/components/ui/`, plus `ErrorBoundary` and `shortcuts` under `src/components/`. `src/components/layout/`, `src/components/catalog/`, `src/components/product/`, `src/components/jobs/`, `src/hooks/` and `src/lib/` files are imported directly (D-09: the feature folders have no `index.ts`). Active in this repo. `LazySection` was removed as unreachable dead code in plan 07 (D17 in `.claude/README.md`).
- Do:
  - Export from `index.ts` only what code outside the folder needs.
  - Cite contract-compatibility §2 when changing a folder's exported surface.
- Avoid: `export *`, which exposes every internal symbol by default.
- Verify: Grep `src/` for `export *`; it must return nothing.
- Exceptions: Files within one folder import each other with relative paths.

## File Size Ceiling & Single Responsibility [architecture-structure §3]

- Rule: Keep each file small enough to have one clear responsibility, with a size ceiling that is capped and enforced rather than left to grow indefinitely.
- Applies: Any source file, especially UI components mixing layout, data, and logic. Active in this repo.
- Do:
  - Set an explicit line-count ceiling (a common starting point is roughly 150 lines) and split a file along natural seams (presentation, data-fetching, business logic, pure helpers) before it reaches that ceiling.
  - This repo: the ceiling is 150 lines for every source file, CSS included (D2).
- Avoid: A single file that does layout and data-fetching and business logic and styling. That combination is itself a signal to split, independent of line count.
- Verify: A line-count check (CI or lint) on changed files reports no file over the project's ceiling. This repo: ESLint `max-lines` (150) enforces every TS and TSX file. CSS is checked with `wc -l` on changed files. The template `src/App.css` (V1) was removed in 01-foundation.
- Exceptions: If a file genuinely cannot be split below the ceiling without harming clarity (e.g. a large generated file, or a single cohesive state machine), flag the architectural tension for discussion rather than silently exceeding the limit or splitting arbitrarily. The exception requires that you flag the tension. You must not silently exceed the ceiling.

## Data Access Isolated Behind Hooks/Services [architecture-structure §4]

- Rule: Presentational and UI code never talks to a data source directly; it goes through dedicated data-access code.
- Applies: Any React project with client-side data fetching (REST, GraphQL, a database SDK, local storage, etc.). Active in this repo.
- Do:
  - Wrap all calls to a given data source in hooks or service functions kept in a dedicated segment (e.g. an `api/` folder).
  - UI components consume those hooks or services, never the raw client.
  - This repo (D13): data access lives in `src/api/` (client, URL building, errors, QueryClient factory). Components reach data only through hooks built on it.
- Avoid: A presentational component importing a database or HTTP client directly and calling it inline.
- Verify: A grep for the raw client's import or call pattern inside UI-only directories returns nothing.
- Exceptions: A thin, purely presentational demo or storybook file calling a mock directly for isolated preview purposes is not the same concern this rule targets.

## Centralize Cross-Cutting Formatting and Derived Logic [architecture-structure §5]

- Rule: Logic that derives a value the same way in multiple places (formatting a date, a currency amount, a display label) lives in one shared utility, not re-implemented per call site.
- Applies: Any value formatted or derived in more than one place in the codebase. Active in this repo.
- Do:
  - Extract repeated formatting or derivation logic into a shared utility function.
  - Import that utility everywhere the value is produced.
  - This repo (D13): shared formatters and derived-value helpers live in `src/lib/` (for example `src/lib/format/`).
- Avoid: Inlining date, number, or currency formatting (or other repeated derivations) separately in each component that displays the value.
- Verify: A grep for the underlying formatting primitive (e.g. a locale-aware number formatter) outside the shared utility module returns nothing. This repo: grep for `Intl.` outside `src/lib/`.
- Exceptions: A one-off, genuinely unique formatting need used in exactly one place does not need premature extraction. This rule targets logic that is actually duplicated, not every formatting call.
