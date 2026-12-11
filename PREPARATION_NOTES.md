# Preparation notes

This document is transparent about what this starter kit is. It was built **in advance**, as a preparation project. Nothing in it was written during a timed technical assessment. Its purpose is to save setup time when a new assessment starts, not to answer any assessment task.

## Status legend

- **Completed**: implemented, tested, and documented in this repository.
- **Partially completed**: implemented, with a scope gap stated in the row or under "Limitations and incomplete items".
- **Not implemented**: not present. No item in the scope of this app is in this state.

## Prepared components and utilities

Everything below is implemented and tested in this repository. The starter-kit showcase and its generic components were removed in plan 07 because no page used them.

| Area                                                                                                                      | Status    | Where                                                                                        |
| ------------------------------------------------------------------------------------------------------------------------- | --------- | -------------------------------------------------------------------------------------------- |
| Pages: catalog, product detail with the 360 viewer, job status                                                            | Completed | `src/pages/`, `src/components/catalog/`, `src/components/product/`, `src/components/jobs/`   |
| Catalog: newest first, virtualized grid, infinite scroll, debounced search in `?q=`, lazy images                          | Completed | `src/components/catalog/`, `src/lib/getVirtualRange.ts`, `src/hooks/useWindowVirtualRows.ts` |
| 360 viewer: canvas frames, drag and keyboard rotation, zoom and pan, touch gestures, preloading                           | Completed | `src/components/product/`                                                                    |
| Jobs: creation, live updates over SSE with polling fallback, cancel, retained list                                        | Completed | `src/api/jobs/`, `src/providers/JobsProvider.tsx`, `src/components/jobs/`                    |
| Shared UI: Button, Spinner, Badge, Container, Stack, PageHeader, EmptyState, ErrorState, Image, Modal, Toast, SearchInput | Completed | `src/components/ui/`                                                                         |
| Error boundary and route error page                                                                                       | Completed | `src/components/ErrorBoundary/`, `src/routes/`                                               |
| Keyboard shortcuts and help dialog                                                                                        | Completed | `src/components/shortcuts/`, `src/hooks/useHotkeys.ts`                                       |
| Runtime validation with Zod at each boundary                                                                              | Completed | `src/types/`, `src/api/`, `src/config/env.ts`, `src/hooks/localStorageIO.ts`                 |
| Responsive layout at 390, 820 and 1440 px                                                                                 | Completed | `e2e/responsive.spec.ts`                                                                     |
| Docker image: nginx, SPA fallback, cache headers, smoke test                                                              | Completed | `Dockerfile`, `docker/nginx.conf`, `docker-compose.yml`, `scripts/docker-smoke.sh`           |

## Third-party dependencies

Each dependency was added for the purpose below, after checking that the existing dependencies or the platform did not already cover the need (dependency-management §1). Versions are in `package.json` and `pnpm-lock.yaml`.

Runtime dependencies (shipped in the browser bundle):

| Package                  | Purpose                                                                                                                           |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| `react`                  | UI library.                                                                                                                       |
| `react-dom`              | DOM renderer for React.                                                                                                           |
| `react-router`           | Client-side routing: the route table and the route error element.                                                                 |
| `@tanstack/react-query`  | Server-state cache and retry policy for the API layer.                                                                            |
| `zod`                    | Runtime validation of API responses, the SSE stream, route and query parameters, stored job data and `VITE_*` values.             |
| `lucide-react`           | Icon set used by primitives and layout components.                                                                                |
| `@fontsource/newsreader` | Self-hosted serif typeface for headings (`--font-display`), so the app makes no runtime Google Fonts call. Weights 400, 500, 600. |
| `@fontsource/archivo`    | Self-hosted grotesk typeface for body text and controls (`--font-sans`). Weights 400, 500, 600.                                   |

Development and tooling dependencies:

| Package                                           | Purpose                                              |
| ------------------------------------------------- | ---------------------------------------------------- |
| `vite`                                            | Dev server and production bundler.                   |
| `@vitejs/plugin-react`                            | React support for Vite.                              |
| `@tailwindcss/vite`                               | Tailwind CSS v4 Vite plugin.                         |
| `tailwindcss`                                     | Utility CSS and the `@theme` token system.           |
| `prettier-plugin-tailwindcss`                     | Sorts Tailwind classes in Prettier output.           |
| `typescript`                                      | Type checker (strict mode).                          |
| `typescript-eslint`                               | TypeScript-aware ESLint rules.                       |
| `@types/react`, `@types/react-dom`, `@types/node` | Type definitions.                                    |
| `eslint`                                          | Linter.                                              |
| `@eslint/js`                                      | Base ESLint rule set.                                |
| `eslint-plugin-react-hooks`                       | Rules of hooks.                                      |
| `eslint-plugin-react-refresh`                     | Fast refresh export rules.                           |
| `eslint-plugin-jsx-a11y`                          | Accessibility lint for JSX.                          |
| `globals`                                         | Environment globals for ESLint.                      |
| `prettier`                                        | Code formatter (`pnpm format`, `pnpm format:check`). |
| `vitest`                                          | Unit and component test runner.                      |
| `@vitest/coverage-v8`                             | Coverage for `pnpm test:coverage`.                   |
| `jsdom`                                           | DOM environment for Vitest.                          |
| `@testing-library/react`                          | Renders components in tests by role and label.       |
| `@testing-library/dom`                            | Query and event helpers used by Testing Library.     |
| `@testing-library/jest-dom`                       | DOM matchers such as `toBeInTheDocument`.            |
| `@testing-library/user-event`                     | Realistic keyboard and pointer events in tests.      |
| `@playwright/test`                                | End-to-end test runner (Chromium).                   |

### Bundle impact

Measured with `pnpm build` before and after the plan 07 prune, on the same tree apart from the prune itself.

| Output   | Before the prune           | After the prune            |
| -------- | -------------------------- | -------------------------- |
| Main JS  | 512.65 kB (gzip 158.68 kB) | 512.65 kB (gzip 158.68 kB) |
| Main CSS | 35.48 kB (gzip 7.33 kB)    | 31.66 kB (gzip 6.75 kB)    |

The pruned modules and the two removed packages (React Hook Form and its resolver) were not in the main chunk, so the JS size is unchanged. The CSS shrinks because Tailwind no longer generates classes for the removed components. The Vite warning for chunks over 500 kB is still shown on every build (decision D17 in `.claude/README.md`).

## AI tools used

- **Claude Code**, Anthropic's command-line coding agent, was used to write most of the code and documentation in this repository.
- The work was run through an agentic harness that split it into ordered plans. Its roles were architect (plans and rulings), executor (implementation and tests, one plan at a time) and reviewer (gate checks). Commits carry `Harness-Feature` or `Harness-Test` trailers, and the ledger is in `.agentic/progress.md`.
- Architectural and scope decisions are recorded in `.claude/README.md` (the "Project decisions" section) and in `.agentic/decisions.md`.
- All output is in the git history and open to human review. This document does not claim a review beyond that record.

## Reused code and external sources

- The starting point is the Vite React and TypeScript template: `index.html`, the base `eslint.config.js`, the `tsconfig` files and the `public/favicon.svg` asset. The template's `App.css` and sample content were removed.
- All other source files in this repository were written for it. No code was copied from another project or from a tutorial.
- Accessibility patterns (Modal focus handling, the nested Escape stack, the native search field) follow the WAI-ARIA Authoring Practices as a written specification. The code is original.
- Catalog, frame and job data come from the Phiro mock backend, which is not part of this repository. The fixtures in `e2e/support/` are invented test data.
- If a snippet adapted from external documentation is added later, cite its source next to it. None is recorded now.

## Limitations and incomplete items

Product and scope limitations:

- No catalog filters by project or status (out of scope, decision D-12). Search is by product name only.
- The tracked-job list lives in `localStorage` (`phiro.trackedJobs`), so it is per browser and is not synced across tabs or devices. It is a disposable cache: an unknown version or invalid data is discarded on read.
- The backend keeps jobs in memory and purges finished jobs after 600 s, and a backend restart loses them. A job the server no longer knows is kept in the list and marked "No longer tracked by the server". The mock never reports `failed`, but the UI handles it.
- The product detail page has no product lookup endpoint. On a cold deep link it shows `Product <id>` and the viewer only; name, project and status appear when the catalog was loaded first.
- Each product's 360 frame set is about 34 MB (36 frames of about 950 KB). It is slow on mobile. The viewer shows frame 0 first and rotates only among the frames that have loaded.
- The backend allows 120 `/api/*` requests per minute per IP. The app debounces search, loads 48 products per page, opens at most 3 SSE streams and pauses polling on HTTP 429.
- No dark mode, no internationalization, and no theme switching beyond the `@theme` tokens.
- Environment values are fixed at build time. The Docker image cannot change them at start-up (see `docs/docker.md`).
- `cn` does not merge conflicting Tailwind utilities. Do not rely on `className` to override a prop's class.
- The main JS chunk is above 500 kB (512.65 kB). Page routes are eager (`src/routes/routes.tsx`); making them lazy needs `RouteFocusManager` to wait for the new page heading first.

Process and tooling gaps:

- There is no CI workflow. The fast gate and the e2e suite are run locally, and the pre-commit hook covers only commits made through Claude's tool calls.
- The browser-storage question for data migrations was resolved for this app: the tracked-job list is a disposable cache, so `data-migrations.md` does not apply to it (decision D-02).

## Verification results

Recorded on 2026-12-11 from the repository root, Node 24 (`.nvmrc`), pnpm 11.24.0, on macOS (Darwin), after the plan 07 prune and the README and Docker work.

| Check                    | Command                                                 | Result                                                                                        |
| ------------------------ | ------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Typecheck                | `pnpm typecheck`                                        | Passed, zero errors.                                                                          |
| Lint                     | `pnpm lint`                                             | Passed.                                                                                       |
| Formatting               | `pnpm format:check`                                     | Passed.                                                                                       |
| Unit and component tests | `pnpm test:run`                                         | Passed: 106 files, 453 tests.                                                                 |
| Production build         | `pnpm build`                                            | Passed after the prune. Main JS 512.65 kB (gzip 158.68 kB), main CSS 31.66 kB (gzip 6.75 kB). |
| Responsive layout        | `pnpm exec playwright test e2e/responsive.spec.ts`      | Passed: 3 of 3 (desktop, mobile and tablet projects).                                         |
| Docker smoke             | `pnpm docker:smoke`                                     | Passed: routes, SPA fallback, cache headers, title, baked API base, health; stack torn down.  |
| Documentation check      | `bash scripts/check-docs.sh`                            | `check-docs: OK`.                                                                             |
| Config checker           | `bash .claude/checks/check-claude-config.sh invariants` | `OK invariants`.                                                                              |
| End-to-end, full suite   | `pnpm test:e2e`                                         | 41 passed, 10 failed. See the note below.                                                     |

Note on the end-to-end run: Playwright starts its own `vite preview` on port 4173. If another Vite preview is already running, `pnpm test:e2e` reuses it, so stop it or set `E2E_PORT`.

Note on the 10 failures: 9 are in `e2e/navigation.spec.ts` ("deep routes survive reload", which does not install the frame mock, so the product page shows "Product not found") and `e2e/job-create.spec.ts` (the "Jobs" heading selector also matches "No jobs yet", and the server-slow and phone tests). The same 9 fail on the commit before the prune, so the prune did not cause them. The tenth is `e2e/catalog.spec.ts` "back from a product restores the scroll position". These are recorded here and not yet fixed.
