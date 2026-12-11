# frontend-assessment: Phiro Furniture Catalog

## Overview

The Phiro Furniture Catalog is a single-page React and TypeScript app for an international furniture business. It has three pages: a product catalog, a product detail page with a 360-degree viewer, and a job status page.

The app has no backend of its own and no persistent store. It calls the Phiro mock backend at `VITE_API_BASE_URL` (default `http://localhost:8000`). The UI components, hooks and utilities under `src/` serve the three pages.

What it covers:

- Multi-page routing, shared layout, providers and an app-level error boundary.
- A typed API client with timeouts, abort support and typed errors.
- Validated environment configuration (`VITE_*` variables).
- Accessible UI primitives and patterns, built to WAI-ARIA practice.
- Forms with React Hook Form and Zod.
- Tests with Vitest, Testing Library and Playwright.
- A production Docker image served by nginx, with Compose.

For what was prepared in advance, what is partial and the known limitations, read [PREPARATION_NOTES.md](PREPARATION_NOTES.md).

## Tech stack

| Technology                 | Why it is here                                                               |
| -------------------------- | ---------------------------------------------------------------------------- |
| React 19                   | The UI library.                                                              |
| TypeScript 6 (strict)      | Compile-time types with `strict` set explicitly.                             |
| Vite 8                     | Fast dev server and the production build.                                    |
| React Router               | Client-side routes, with a route error element.                              |
| Tailwind CSS v4            | Utility styling, with theme tokens in the `@theme` block of `src/index.css`. |
| Lucide React               | Icon set.                                                                    |
| TanStack Query             | Server-state caching for the API layer.                                      |
| React Hook Form and Zod    | Form state and runtime schema validation, bridged by `@hookform/resolvers`.  |
| Vitest and Testing Library | Unit and component tests in jsdom.                                           |
| Playwright                 | End-to-end tests in Chromium against the production build.                   |
| ESLint and Prettier        | Linting, including the jsx-a11y rules, and formatting.                       |
| Docker and Compose         | Multi-stage image served by nginx with an SPA fallback.                      |

## Folder structure

The source is a flat `src/` folder. This is a deliberate choice for a simple monolith (see `.claude/README.md`, decision D13).

```
.
├── src/
│   ├── main.tsx              # mounts <Root /> in StrictMode
│   ├── Root.tsx              # environment check, then the app-level error boundary
│   ├── App.tsx               # AppProviders around RouterProvider
│   ├── index.css            # Tailwind v4 theme tokens (@theme block)
│   ├── api/                  # fetch client, URL building, errors, QueryClient
│   ├── config/               # env.ts: Zod-validated VITE_* environment
│   ├── components/
│   │   ├── ui/<Name>/        # one folder per reusable component, with index.ts
│   │   ├── layout/           # AppLayout, MainNav, MobileNav, SkipLink, RouteFocusManager
│   │   ├── ErrorBoundary/    # section error boundary
│   │   ├── LazySection/      # lazy-loaded section with retry
│   │   └── shortcuts/        # shortcuts provider and help dialog
│   ├── hooks/                # reusable hooks, each with a test file
│   ├── lib/                  # cn, assertNever, and format/, file/, data/, hotkeys/
│   ├── pages/                # CatalogPage, ProductDetailPage, JobsPage, NotFoundPage
│   ├── providers/            # AppProviders
│   ├── routes/               # paths.ts, navItems.ts, routes.tsx, router.tsx
│   ├── test/                 # Vitest setup and the test render helper
│   └── types/                # shared UI types
├── e2e/                      # Playwright specs
├── docs/                     # usage documentation (index: docs/README.md)
├── public/                   # static files (favicon.svg)
├── docker/                   # nginx.conf
├── scripts/                  # docker-smoke.sh, check-docs.sh
├── Dockerfile
├── docker-compose.yml
└── .env.example
```

The `@/` import alias points at `src/`, so `import { Button } from '@/components/ui/Button'` works from any file.

## Getting started

Requirements:

- Node 24. The version is pinned in `.nvmrc`. Use `nvm use` or install that version.
- pnpm 11, pinned by the `packageManager` field. Run `corepack enable` once and pnpm is available.

```sh
corepack enable
pnpm install
pnpm dev
```

`pnpm dev` starts Vite on `http://localhost:5173`. Routes survive a browser refresh in dev, in `pnpm preview`, and in the Docker image.

To run the end-to-end tests for the first time, install the Chromium browser once:

```sh
pnpm exec playwright install chromium
```

## Scripts

| Script               | What it does                                                                      |
| -------------------- | --------------------------------------------------------------------------------- |
| `pnpm dev`           | Start the Vite dev server (long-running).                                         |
| `pnpm build`         | Typecheck with `tsc -b`, then build the production bundle.                        |
| `pnpm typecheck`     | Typecheck only.                                                                   |
| `pnpm lint`          | Run ESLint over the repo.                                                         |
| `pnpm format`        | Format the repo with Prettier (writes files).                                     |
| `pnpm format:check`  | Check formatting without writing files.                                           |
| `pnpm test`          | Run Vitest in watch mode (long-running).                                          |
| `pnpm test:run`      | Run Vitest once, in jsdom, with shuffled order.                                   |
| `pnpm test:coverage` | Run Vitest once with V8 coverage.                                                 |
| `pnpm test:e2e`      | Run Playwright in Chromium against the production build.                          |
| `pnpm preview`       | Serve the production build (long-running).                                        |
| `pnpm docker:build`  | Build the Docker image.                                                           |
| `pnpm docker:up`     | Build if needed and start the stack detached on `APP_PORT` (default 8080).        |
| `pnpm docker:down`   | Stop and remove the stack.                                                        |
| `pnpm docker:smoke`  | Start the stack, check the SPA routes and cache headers, and always tear it down. |

Before you commit, run the fast gate:

```sh
pnpm lint && pnpm format:check && pnpm build && pnpm test:run
```

## Testing

- **Unit and component tests** use Vitest with jsdom and Testing Library. Most tests sit beside the code they cover (`Name.test.tsx`). `pnpm test:run` runs them once in shuffled order, so tests must not depend on each other. Time and randomness are faked or injected.
- **Coverage** comes from `pnpm test:coverage`, which reports V8 branch coverage.
- **End-to-end tests** live in `e2e/`. Playwright runs them in Chromium against the production build. Its `webServer` runs `pnpm build` and then `pnpm preview` on port 4173. Set `E2E_PORT` to use another port. Outside CI, an existing server on that port is reused. Every spec fails on a console error or an uncaught page error.
- **Lint** includes the jsx-a11y recommended rules. ESLint also caps every source file at 150 lines.

## Docker

The image has two stages. A Node 24 stage builds the Vite output, and a minimal nginx stage serves it. nginx falls back to `index.html` for unknown paths, so a deep link such as `/jobs` loads on a direct visit or a refresh.

All commands run from the repo root and need a running Docker daemon.

```sh
pnpm docker:build        # build the image
pnpm docker:up           # start detached on http://localhost:8080
pnpm docker:down         # stop and remove
pnpm docker:smoke        # start, run the smoke checks, always tear down
APP_PORT=9090 pnpm docker:up   # use another host port
```

`VITE_*` values are read at build time and baked into the bundle. Changing one means rebuilding the image. See [docs/docker.md](docs/docker.md) for details.

## Using the kit

### Components, hooks and utilities

- Reusable components live in `src/components/ui/<Name>/`. Import from the folder's `index.ts`, for example `import { Modal } from '@/components/ui/Modal'`.
- Hooks live in `src/hooks/`. Utilities live in `src/lib/`.
- Each doc below has usage examples and the props or options of the API:
  - [Primitives](docs/components/primitives.md), [layout and page states](docs/components/layout.md), [form controls](docs/components/forms.md), [overlays](docs/components/overlays.md), [navigation](docs/components/navigation.md).
  - [Data table](docs/components/data-table.md), [media](docs/components/media.md), [image viewer](docs/components/image-viewer.md), [virtual list](docs/components/virtual-list.md), [drag and drop](docs/components/drag-drop.md), [upload](docs/components/upload.md).
  - [Hooks](docs/hooks.md), [utilities](docs/utilities.md), [forms](docs/forms.md), [keyboard shortcuts](docs/shortcuts.md).
  - [API layer](docs/api.md), [app structure](docs/app-structure.md), [lazy loading](docs/lazy-loading.md), [accessibility](docs/accessibility.md), [Docker](docs/docker.md).
- The full index is in [docs/README.md](docs/README.md).

### Adding a page

1. Add an entry to `paths` in `src/routes/paths.ts`, and a child route in `src/routes/routes.tsx`.
2. Add the page component under `src/pages/`, with a test beside it.
3. Run the fast gate, then `pnpm test:e2e`.

## Configuration

Copy `.env.example` to `.env.local` to override the defaults. `.env*` files are git-ignored, except `.env.example`.

| Variable              | Default                   | Meaning                                                             |
| --------------------- | ------------------------- | ------------------------------------------------------------------- |
| `VITE_API_BASE_URL`   | `http://localhost:8000`   | Absolute `http(s)` URL, or a same-origin path that starts with `/`. |
| `VITE_API_TIMEOUT_MS` | `10000`                   | Positive whole number of milliseconds before a request times out.   |
| `VITE_APP_NAME`       | `Phiro Furniture Catalog` | Shown in the header and the document title.                         |

Rules:

- Only `VITE_*` variables reach the browser bundle, and every one of them is public. Never put a secret in a `VITE_*` value.
- `src/config/env.ts` validates these values at start-up. An invalid value shows a configuration error page that names each bad variable, instead of a broken app.
- Values are read at build time. Restart `pnpm dev` after a change. For Docker, rebuild the image.

To call a real API, set `VITE_API_BASE_URL` to its URL. A cross-origin API must allow the app's origin through CORS. `src/api/` holds the client, the URL builder and the error types. Add your service's calls there as functions or hooks, and keep components away from the raw client. See [docs/api.md](docs/api.md).

## Documentation

- [docs/README.md](docs/README.md): index of all usage docs.
- [PREPARATION_NOTES.md](PREPARATION_NOTES.md): what was prepared, dependencies, limitations and verification results.
- [CLAUDE.md](CLAUDE.md): project rules and commands for AI coding tools.
