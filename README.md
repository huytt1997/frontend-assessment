# Phiro Furniture Catalog

## Overview

A single-page web app for an international furniture business. It has three pages: a catalog of 10,000 products with search and infinite scroll, a product detail page with a 360-degree viewer (drag, keyboard, slider and buttons, plus zoom and pan) and a "Create 360° Product View" job button, and a job status page that tracks those jobs live and lets you cancel them.

The app has no backend of its own. It calls the Phiro mock backend (`phiro-mock-backend`) directly from the browser at `VITE_API_BASE_URL`. The only persistent state is the list of tracked jobs, kept in the browser's `localStorage` under `phiro.trackedJobs`.

## Tech stack

- Vite 8, React 19, TypeScript 6 in strict mode
- Tailwind CSS v4 with theme tokens in `src/index.css`
- React Router and TanStack Query
- Zod for validation of every API response, the SSE stream, route parameters, query parameters and stored data
- Vitest and Testing Library (unit and integration tests), Playwright (end-to-end tests)
- ESLint (with `jsx-a11y`), Prettier, Docker (nginx image and Compose)

## Folder structure

```text
src/
  main.tsx, App.tsx        entry point and root component
  api/                     typed HTTP client, URL building, errors, query client, catalog and job calls
  components/              catalog/, product/ (360 viewer), jobs/, layout/, ErrorBoundary/, shortcuts/
  components/ui/           shared primitives (Button, Spinner, Badge, Modal, Toast, SearchInput, ...)
  config/                  environment variables, validated at startup
  hooks/                   shared hooks (debounce, hotkeys, local storage, virtual rows)
  lib/                     pure helpers (formatting, virtual range, class names, assertNever)
  pages/                   the three pages
  routes/, providers/      router configuration and app-wide providers
  test/                    Vitest setup and shared test helpers
  types/                   domain types and their Zod schemas
e2e/                       Playwright specs and the mock backend used by them
docs/                      usage documentation, index in docs/README.md
scripts/                   documentation check and Docker smoke test
docker/                    nginx configuration for the production image
```

## Getting started

You need Node 24 (pinned in `.nvmrc`), pnpm, and Docker (for the backend and the optional image). The frontend needs a running backend to show any data.

### 1. Start the backend

1. Clone the backend. It uses the SHA-256 object format, so it needs git 2.42 or newer:

   ```sh
   git clone https://github.com/Phiro-An/phiro-mock-backend.git
   cd phiro-mock-backend
   ```

2. Download the image ZIP from the Google Drive folder linked in the task specification, and extract it inside the backend folder so that `./assets/manifest.json` exists.
3. Start the backend:

   ```sh
   docker compose up --build -d
   ```

4. Check that it is ready. The response must be `{"status":"ok","assets_loaded":10000}`:

   ```sh
   curl http://localhost:8000/health
   ```

The backend listens on port 8000. If you change it with `API_PORT`, set `VITE_API_BASE_URL` in this repo to match. To stop the backend, use the last step of the Testing section below.

### 2. Run the frontend

1. Clone this repo, then install the dependencies:

   ```sh
   pnpm install
   ```

2. Optional: copy `.env.example` to `.env.local` and change the values (see Configuration).
3. Start the Vite dev server:

   ```sh
   pnpm dev
   ```

4. Open `http://localhost:5173`. The catalog is at `/`, a product at `/products/ast_00001`, and the job status page at `/jobs`.

## Scripts

| Script         | What it does                                                         |
| -------------- | -------------------------------------------------------------------- |
| `pnpm dev`     | Vite dev server with hot reload (port 5173).                         |
| `pnpm build`   | Typecheck (`tsc -b`) and the production build into `dist/`.          |
| `pnpm preview` | Serves the production build (port 4173). Stop it before running e2e. |

The check, test and Docker scripts are listed in the Testing and Docker sections.

## Testing

Every command below runs from the repo root, in this order, from a fresh clone. No test calls a live backend, so the unit and e2e tests pass whether or not the backend is running.

1. Install the dependencies and the Chromium browser used by Playwright:

   ```sh
   pnpm install
   pnpm exec playwright install chromium
   ```

2. Run the static checks:

   ```sh
   pnpm typecheck
   pnpm lint
   pnpm format:check
   ```

3. Run the unit and integration tests once (Vitest with jsdom, shuffled order), then with coverage:

   ```sh
   pnpm test:run
   pnpm test:coverage
   ```

4. Run the end-to-end tests:

   ```sh
   pnpm test:e2e
   ```

   The e2e suite builds the app against `http://api.e2e.test` and answers every backend call with a mock (`e2e/support/mockBackend.ts`). It needs no live server. It starts its own `vite preview` on port 4173. If a preview is already running on that port, Playwright reuses it, and that preview may point at the live backend. Stop it first, or set another port with `E2E_PORT=4174 pnpm test:e2e`.

5. Build and smoke-test the Docker image. This needs the Docker daemon running:

   ```sh
   pnpm docker:up
   pnpm docker:down
   ```

6. Stop everything. Stop the dev server or preview if one is still running (Ctrl+C), then stop the backend from its folder:

   ```sh
   docker compose down
   ```

## Docker

The Dockerfile builds the app and serves it with nginx, with an SPA fallback so every route returns `index.html`. The image listens on port 80 inside the container, and Compose publishes it on `http://localhost:${APP_PORT:-8080}`.

- `pnpm docker:build` builds the image.
- `pnpm docker:up` builds and starts it detached. `pnpm docker:down` stops it.
- `pnpm docker:smoke` starts the stack, checks the three routes, the SPA fallback, the cache headers, the page title and the API base URL baked into the bundle, then always tears the stack down.

The browser calls the backend at the baked `VITE_API_BASE_URL`, which defaults to `http://localhost:8000`. The backend must therefore be running on the host when you use the container. `VITE_*` values are fixed at build time: to change them, set them and rebuild. See `docs/docker.md`.

## Configuration

Only `VITE_*` variables reach the browser bundle. Every value is public, so never put a secret in one.

| Variable              | Default                   | Meaning                                           |
| --------------------- | ------------------------- | ------------------------------------------------- |
| `VITE_API_BASE_URL`   | `http://localhost:8000`   | Backend base URL, absolute or a same-origin path. |
| `VITE_API_TIMEOUT_MS` | `10000`                   | Request timeout in milliseconds.                  |
| `VITE_APP_NAME`       | `Phiro Furniture Catalog` | App name in the header and the document title.    |

Other settings: `E2E_PORT` (the e2e preview port, default 4173), `APP_PORT` (the Docker host port, default 8080) and `API_PORT` (the backend host port, set in the backend repo).

## Pages and features

- **Catalog (`/`).** Products newest first in a responsive grid, loaded in pages with infinite scroll. Search by name in `?q=` (debounced, with an empty-result state). Each card opens its product, and Back returns to the same scroll position.
- **Product (`/products/:productId`).** The product name, project and status when the catalog has already loaded them, otherwise the id. The 360-degree viewer shows 36 frames, rotated by drag, keyboard, slider or buttons; pinch, the plus and minus buttons, Ctrl+wheel or the keyboard zoom it, and drag pans while zoomed. "Create 360° Product View" starts a backend job, and a link opens its status.
- **Jobs (`/jobs`).** Every tracked job with its status (Queued, In progress, Completed, Cancelled, Failed) and a live progress bar. Queued or running jobs can be cancelled. Finished jobs stay listed, even after the server purges them.

Known limits (catalog filters, the per-browser job list and the size of the frame sets) are listed in `PREPARATION_NOTES.md`. More detail is in `docs/README.md`.
