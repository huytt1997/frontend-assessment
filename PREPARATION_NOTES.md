# Preparation notes

This document is transparent about what this starter kit is. It was built **in advance**, as a preparation project. Nothing in it was written during a timed technical assessment. Its purpose is to save setup time when a new assessment starts, not to answer any assessment task.

## Status legend

- **Completed**: implemented, tested, and documented in this repository.
- **Partially completed**: implemented, with a scope gap stated in the row or under "Limitations and incomplete items".
- **Not implemented**: not present. No item in the scope of this kit is in this state.

## Prepared components and utilities

The scope follows `tasks/front-end-starter.md`, section 3. Priorities P0, P1 and P2 are as the brief defines them. Each reusable component has a folder in `src/components/ui/`, a test, and a demo under `src/pages/showcase/demos/`. Its documentation is in `docs/components/`.

### P0: essential foundation

| Item                                                                                                                   | Status    | Where                                                                                    | Notes                                                                     |
| ---------------------------------------------------------------------------------------------------------------------- | --------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| Button                                                                                                                 | Completed | `src/components/ui/Button`                                                               | Variants, sizes, loading and disabled states.                             |
| Input                                                                                                                  | Completed | `src/components/ui/Input`                                                                | Validation state, error text, linked description and label.               |
| Textarea                                                                                                               | Completed | `src/components/ui/Textarea`                                                             | Same contract as Input.                                                   |
| Select                                                                                                                 | Completed | `src/components/ui/Select`                                                               | Native element. Custom popups are out of scope.                           |
| Checkbox                                                                                                               | Completed | `src/components/ui/Checkbox`                                                             | Indeterminate state is out of scope.                                      |
| RadioGroup                                                                                                             | Completed | `src/components/ui/RadioGroup`                                                           | Fieldset with group label and error.                                      |
| Badge                                                                                                                  | Completed | `src/components/ui/Badge`                                                                | Tone variants.                                                            |
| Avatar                                                                                                                 | Completed | `src/components/ui/Avatar`                                                               | Image or initials.                                                        |
| Spinner                                                                                                                | Completed | `src/components/ui/Spinner`                                                              | Announces loading through `role="status"`.                                |
| Skeleton                                                                                                               | Completed | `src/components/ui/Skeleton`                                                             | Decorative and hidden from assistive technology.                          |
| Card                                                                                                                   | Completed | `src/components/ui/Card`                                                                 |                                                                           |
| Container, Stack, Flex, Grid                                                                                           | Completed | `src/components/ui/Container`, `Stack`, `Flex`, `Grid`                                   | Layout primitives for responsive layouts.                                 |
| PageHeader, PageLayout                                                                                                 | Completed | `src/components/ui/PageHeader`, `PageLayout`                                             |                                                                           |
| Modal                                                                                                                  | Completed | `src/components/ui/Modal`                                                                | Focus trap, return focus, Escape to close, page scroll locked while open. |
| ConfirmDialog                                                                                                          | Completed | `src/components/ui/ConfirmDialog`                                                        | Built on Modal. Cancel has initial focus.                                 |
| Dropdown                                                                                                               | Completed | `src/components/ui/Dropdown`                                                             | Keyboard and outside-click handling.                                      |
| Tabs                                                                                                                   | Completed | `src/components/ui/Tabs`                                                                 | Keyboard navigation.                                                      |
| Toast                                                                                                                  | Completed | `src/components/ui/Toast`                                                                | Provider, duration and a maximum number of visible toasts.                |
| Pagination                                                                                                             | Completed | `src/components/ui/Pagination`                                                           |                                                                           |
| Breadcrumb                                                                                                             | Completed | `src/components/ui/Breadcrumb`                                                           |                                                                           |
| EmptyState, ErrorState                                                                                                 | Completed | `src/components/ui/EmptyState`, `ErrorState`                                             | Used for the empty and error views.                                       |
| SearchInput                                                                                                            | Completed | `src/components/ui/SearchInput`                                                          | Debounced value.                                                          |
| useDebounce, useToggle, useDisclosure, usePrevious                                                                     | Completed | `src/hooks/`                                                                             | Each has a test file.                                                     |
| useClickOutside, useMediaQuery, useOnKeyPress                                                                          | Completed | `src/hooks/`                                                                             | DOM and `matchMedia` behaviour tested with stubs.                         |
| useLocalStorage                                                                                                        | Completed | `src/hooks/useLocalStorage.ts`                                                           | Optional validator. Invalid stored data falls back to the initial value.  |
| formatDate, formatDateTime, formatCurrency, formatFileSize, truncateText                                               | Completed | `src/lib/format/`                                                                        |                                                                           |
| downloadFile, getFileExtension, getFileType, validateFile, createObjectUrl, revokeObjectUrl                            | Completed | `src/lib/file/`                                                                          |                                                                           |
| groupBy, sortBy, uniqueBy                                                                                              | Completed | `src/lib/data/`                                                                          |                                                                           |
| `cn` class-name helper                                                                                                 | Completed | `src/lib/cn.ts`                                                                          | No Tailwind conflict merging. See limitations.                            |
| API client, base URL, typed requests and responses, typed errors, timeout, AbortController, query parameters           | Completed | `src/api/`                                                                               | See `docs/api.md`.                                                        |
| Multi-page routing, shared layout, providers, env config, strict TypeScript, ESLint, Prettier, path alias, npm scripts | Completed | `src/routes/`, `src/components/layout/`, `src/providers/`, `src/config/`, `package.json` |                                                                           |
| Testing setup: Vitest, Testing Library, test utilities, example component and hook tests, navigation E2E               | Completed | `src/test/`, `e2e/`                                                                      |                                                                           |
| Docker: multi-stage Dockerfile, Compose, nginx SPA fallback, `.dockerignore`, `.env.example`                           | Completed | `Dockerfile`, `docker-compose.yml`, `docker/nginx.conf`, `.dockerignore`, `.env.example` | Verified in "Verification results".                                       |

### P1: useful reusable features

| Item                                        | Status              | Where                                                               | Notes                                                                                                                                                    |
| ------------------------------------------- | ------------------- | ------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| DataTable                                   | Completed           | `src/components/ui/DataTable`                                       | Sorting, with loading, error and empty states.                                                                                                           |
| FilterBar                                   | Completed           | `src/components/ui/FilterBar`                                       | Debounced search, selects and reset.                                                                                                                     |
| Image with loading and fallback             | Completed           | `src/components/ui/Image`                                           | Reserved aspect ratio, error fallback.                                                                                                                   |
| ImageGrid                                   | Completed           | `src/components/ui/ImageGrid`                                       | Loads more through an intersection observer, with a button fallback.                                                                                     |
| useIntersectionObserver                     | Completed           | `src/hooks/useIntersectionObserver.ts`                              | Without an observer, content still renders.                                                                                                              |
| Lazy loading                                | Partially completed | `src/components/LazySection`, `src/lib/lazyWithRetry.ts`            | Showcase demos and the P2 demos load on demand, with retry. Page routes are still eager, so the main bundle is above 500 kB. See `docs/lazy-loading.md`. |
| React Hook Form and Zod integration example | Completed           | `src/pages/examples/FormExamplePage.tsx`, `src/hooks/useZodForm.ts` | Example page at `/examples/form`. It is eager, which contributes to the main bundle size.                                                                |
| Responsive navigation                       | Completed           | `src/components/layout/MainNav.tsx`, `MobileNav.tsx`                | A menu button on narrow screens.                                                                                                                         |
| Basic keyboard accessibility patterns       | Completed           | `SkipLink`, `RouteFocusManager`, Modal, Dropdown, Tabs              | See `docs/accessibility.md`.                                                                                                                             |

### P2: advanced features

| Item                            | Status    | Where                                                                                | Notes                                                                                        |
| ------------------------------- | --------- | ------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| Virtualized list                | Completed | `src/components/ui/VirtualList`                                                      | Fixed row height only. Only the visible window is in the DOM.                                |
| Drag and drop                   | Completed | `src/components/ui/SortableList`, `src/components/ui/FileDropzone`                   | Pointer and keyboard reordering, and a file drop zone. The keyboard move has no blur cancel. |
| Multi-file upload with progress | Completed | `src/components/ui/FileUploader`, `src/hooks/useUploadQueue.ts`, `src/api/upload.ts` | Concurrency limit, per-file progress.                                                        |
| Upload retry and cancellation   | Completed | same as above                                                                        | Cancel aborts the request. Retry restarts from zero. No resumable uploads.                   |
| Advanced image preview          | Completed | `src/components/ui/ImagePreview`                                                     | Lightbox with previous and next, keys, and a 2x zoom toggle.                                 |
| Canvas-based image viewer       | Completed | `src/components/ui/CanvasImageViewer`                                                | Zoom, pan and keys. A deliberately limited feature set: no rotation and no pinch zoom.       |
| Advanced keyboard shortcuts     | Completed | `src/hooks/useHotkeys.ts`, `src/components/shortcuts/`, `src/lib/hotkeys/`           | Registry, `?` help dialog, and guards for text fields and open modals. No key sequences.     |

## Third-party dependencies

Each dependency was added for the purpose below, after checking that the existing dependencies or the platform did not already cover the need (dependency-management §1). Versions are in `package.json` and `pnpm-lock.yaml`.

Runtime dependencies (shipped in the browser bundle):

| Package                  | Purpose                                                                                                                           |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| `react`                  | UI library.                                                                                                                       |
| `react-dom`              | DOM renderer for React.                                                                                                           |
| `react-router`           | Client-side routing: the route table and the route error element.                                                                 |
| `@tanstack/react-query`  | Server-state cache and retry policy for the API layer.                                                                            |
| `react-hook-form`        | Form state and field registration for the form example.                                                                           |
| `@hookform/resolvers`    | Bridges React Hook Form to a Zod schema.                                                                                          |
| `zod`                    | Runtime validation of `VITE_*` environment values and form input.                                                                 |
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

Measured with `pnpm build` on the current tree. The brief's stack list is covered by these packages, and no other runtime package was added.

| Output                      | Template (plan 01, before) | Current                                         |
| --------------------------- | -------------------------- | ----------------------------------------------- |
| Main JS                     | 221.92 kB (gzip 69.16 kB)  | 528.18 kB (gzip 165.45 kB)                      |
| Main CSS                    | 4.10 kB (gzip 1.47 kB)     | 25.54 kB (gzip 5.87 kB)                         |
| Showcase and P2 demo chunks | none                       | one lazy chunk per demo, about 0.2 to 6 kB each |

The main JS grew because of the form example (React Hook Form and Zod, eager route), the shared components, and the eager shortcuts provider. The Vite warning for chunks over 500 kB is shown on every build. See `docs/lazy-loading.md` for the breakdown and the trade-off.

## AI tools used

- **Claude Code**, Anthropic's command-line coding agent, was used to write most of the code and documentation in this repository.
- The work was run through an agentic harness that split it into ordered plans. Its roles were architect (plans and rulings), executor (implementation and tests, one plan at a time) and reviewer (gate checks). Commits carry `Harness-Feature` or `Harness-Test` trailers, and the ledger is in `.agentic/progress.md`.
- Architectural and scope decisions are recorded in `.claude/README.md` (the "Project decisions" section) and in `.agentic/decisions.md`.
- All output is in the git history and open to human review. This document does not claim a review beyond that record.

## Reused code and external sources

- The starting point is the Vite React and TypeScript template: `index.html`, the base `eslint.config.js`, the `tsconfig` files and the `public/favicon.svg` asset. The template's `App.css` and sample content were removed.
- All other source files in this repository were written for it. No code was copied from another project or from a tutorial.
- Accessibility patterns (Modal focus handling, Tabs, Dropdown, the drag-and-drop keyboard model) follow the WAI-ARIA Authoring Practices as a written specification. The code is original.
- Demo content is invented. `public/mock-api/users.json` is sample data, and `public/demo-images/` holds placeholder SVGs.
- If a snippet adapted from external documentation is added later, cite its source next to it. None is recorded now.

## Limitations and incomplete items

Product and scope limitations:

- No dark mode, no internationalization, and no theme switching beyond the `@theme` tokens.
- No backend, no authentication and no persistent store. `useLocalStorage` stores plain JSON and is not for secrets.
- Environment values are fixed at build time. The Docker image cannot change them at start-up (see `docs/docker.md`).
- `cn` does not merge conflicting Tailwind utilities. Do not rely on `className` to override a prop's class.
- `Checkbox` has no indeterminate state. `Select` is the native element, with no custom popup.
- Routing and pages: page routes are eager (`src/routes/routes.tsx`). The main bundle is above 500 kB (528.18 kB). Making page routes lazy needs `RouteFocusManager` to wait for the new page heading first.
- The route error page sits outside `AppLayout`, so the document title and focus are not updated there.

Component limitations:

- `VirtualList` needs a fixed row height, and only the visible window is in the DOM. Browser find-in-page sees only mounted rows.
- Drag and drop: a keyboard move has no blur cancel. The dropzone's rejection message is not cleared when the zone is disabled. Pointer reordering uses HTML5 drag and drop, which was not tested on touch devices.
- Upload: no resumable or chunked uploads, retry restarts from zero, and the rejection list belongs to the last drop or pick.
- Canvas image viewer: no rotation, no pinch zoom, unbounded pan, and the whole image is drawn at its loaded size.
- Shortcuts: no key sequences such as `g h`. The help dialog is part of the main bundle, which is about 7.7 kB raw of the increase.

Documented lint exceptions (reviewed, see `docs/components/data-table.md` and `docs/components/virtual-list.md`):

- `jsx-a11y/no-noninteractive-tabindex` is suppressed on one scroll container each in `DataTable` and `VirtualList`. Both regions are keyboard-scrollable by design, and the rule does not model that case.

Process and tooling gaps:

- There is no CI workflow (G4). The fast gate is run locally, and the pre-commit hook covers only commits made through Claude's tool calls (G9).
- The `Harness-Feature` commits do not follow a separate RED commit for each test, because the pre-commit hook runs `tsc -b`, which fails on a test that imports a module not yet written. Tests and implementation for a feature are committed together.
- The browser-storage question for data migrations is open (G6). The kit persists no versioned data, so `data-migrations.md` is not active.

Deferred follow-ups, recorded during the build and not done in this task:

- Test gap: no test covers a simultaneous abort and timeout race in `src/api/requestControl.ts` (found by the plan 04 verifier).
- Test gap: the 204 success case was dropped from the upload transport tests to keep the file under 150 lines. Only 200 is covered (plan 19).
- Test gap: `fakeUploadTransport.ts`, the demo transport, has no unit test. It was checked in the browser.
- Code cleanup: `RadioGroup` calls `useFieldIds()` but uses only its description and error ids (plan 07).
- Component API: `SearchInput` exposes no `ref` or `id` prop, so the shortcuts demo focuses its search field through a wrapper and `querySelector`. A `ref` prop would remove that query (plan 21).
- Shortcuts: the `?` help dialog could be lazy-loaded to shrink the main bundle. It stays eager because it must work on every page without a round trip (plan 21).
- Route error page: `RouteErrorPage` sits outside `AppLayout`, so the title and focus are not reset there (plan 14).

## Verification results

Recorded on 2026-12-11 from the repository root, Node 24 (`.nvmrc`), pnpm 11.24.0, on macOS (Darwin). Each row is a command that was run, with its real outcome.

| Check                    | Command                                                                     | Result                                                                                                                                                                          |
| ------------------------ | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dependencies             | `pnpm install --frozen-lockfile`                                            | Passed. Lockfile up to date.                                                                                                                                                    |
| Dev server               | `pnpm dev --port 5199 --strictPort`, then HTTP GET `/` and `/examples/data` | Passed. Both returned 200 (the SPA shell). The server was stopped afterwards.                                                                                                   |
| Production build         | `pnpm build`                                                                | Passed (`tsc -b` and `vite build`). Main JS 528.18 kB (gzip 165.45 kB), CSS 25.54 kB (gzip 5.87 kB). The chunk-size warning is shown, as recorded in `docs/lazy-loading.md`.    |
| Typecheck                | `pnpm typecheck`                                                            | Passed, zero errors.                                                                                                                                                            |
| Lint                     | `pnpm lint`                                                                 | Passed.                                                                                                                                                                         |
| Formatting               | `pnpm format:check`                                                         | Passed.                                                                                                                                                                         |
| Unit and component tests | `pnpm test:run`, run twice                                                  | Passed both times: 114 files, 463 tests.                                                                                                                                        |
| End-to-end               | `E2E_PORT=<port> pnpm test:e2e`                                             | Passed: 18 of 18 in Chromium, against the production build.                                                                                                                     |
| Docker smoke             | `pnpm docker:smoke`                                                         | Passed. SPA routes return the shell, `no-cache` on the HTML, `immutable` on hashed assets, the mock JSON is served, and the container reports healthy. The stack was torn down. |
| Config checker           | `bash .claude/checks/check-claude-config.sh all`                            | `OK all`. Its fixture tests (`check-claude-config.test.sh`) and the hook test (`pre-commit-check.test.sh`) also passed.                                                         |
| Documentation check      | `bash scripts/check-docs.sh`                                                | `check-docs: OK`.                                                                                                                                                               |

Note on the end-to-end run: Playwright starts its own `vite preview` on port 4173. If another Vite preview is already running, `pnpm test:e2e` refuses to start with "Found another Vite preview process". In that case set `E2E_PORT` to a free port, or stop the other preview. The run above used a free port.
