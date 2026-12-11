# Docker

The app ships as a production image: a Node 24 build stage produces the Vite `dist/` output, and a minimal nginx 1.29 stage serves it. nginx falls back to `index.html` for unknown paths, so a deep route such as `/jobs` still loads on a direct visit or a refresh. For the app's routes see [app-structure.md](app-structure.md).

Files: `Dockerfile`, `docker-compose.yml`, `docker/nginx.conf`, `.dockerignore`, `scripts/docker-smoke.sh`.

## Commands

All commands run from the repository root and need a running Docker daemon.

| Command             | What it does                                                                 |
| ------------------- | ---------------------------------------------------------------------------- |
| `pnpm docker:build` | Builds the image (`docker compose build`).                                   |
| `pnpm docker:up`    | Builds if needed and starts the stack detached on `APP_PORT` (default 8080). |
| `pnpm docker:down`  | Stops and removes the stack.                                                 |
| `pnpm docker:smoke` | Starts the stack, runs the smoke checks, and always tears the stack down.    |

Open the app at `http://localhost:8080` (or the port you set with `APP_PORT`).

To change the port:

```sh
APP_PORT=9090 pnpm docker:up
```

## Build-time configuration (limitation)

The `VITE_*` values are read at build time and baked into the JavaScript bundle. The container does not read them at start-up. To change one, rebuild the image:

```sh
VITE_APP_NAME="My App" pnpm docker:up
```

Compose reads these variables from the shell or from a Compose `.env` file for interpolation only. Their defaults match `.env.example`:

| Variable              | Default                   |
| --------------------- | ------------------------- |
| `VITE_API_BASE_URL`   | `http://localhost:8000`   |
| `VITE_API_TIMEOUT_MS` | `10000`                   |
| `VITE_APP_NAME`       | `Phiro Furniture Catalog` |

Build args are visible in `docker history`. Never put a secret in a `VITE_*` value: every one of them ships to the browser (security §3). The build context excludes `.env*` files (except `.env.example`), so a local `.env.local` is never copied into the image.

## Healthcheck

The image has a `HEALTHCHECK` that requests `/` every 10 seconds. Check it with `docker ps` (the STATUS column shows `healthy` or `unhealthy`).

## Smoke script

`pnpm docker:smoke` runs `scripts/docker-smoke.sh`, which:

1. Runs `docker compose up -d --build`.
2. Polls `http://localhost:${APP_PORT}/` until it responds, for up to `SMOKE_MAX_ATTEMPTS` (default 30) attempts, one per second.
3. Checks that `/`, `/products/ast_00001`, `/jobs` and `/does-not-exist` each return HTTP 200 with the SPA shell (`<div id="root">`).
4. Checks that `/` sends `Cache-Control: no-cache`.
5. Checks that the first `/assets/*.js` bundle referenced by `index.html` returns `Cache-Control` containing `immutable`.
6. Checks that the served `<title>` is `Phiro Furniture Catalog`.
7. Checks that the main module bundle (the `<script type="module">` in `index.html`) contains the default API base `http://localhost:8000`, which proves the build-time value was baked in.
8. Waits for the container health to report `healthy`.

A cleanup trap runs `docker compose down --remove-orphans` on every exit, including failures. If the stack does not come up, the script prints the last 50 log lines.

## Caching and headers

- `/assets/*` (content-hashed files from Vite): `Cache-Control: public, max-age=31536000, immutable`.
- Everything else, including `index.html` and the SPA fallback: `Cache-Control: no-cache`, so a new deploy is picked up.
- Responses carry `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin` and `X-Frame-Options: DENY`. `server_tokens` is off.
- Text responses are gzipped.

## Image contents

The final image holds only nginx and `/usr/share/nginx/html` (the built `dist/`). It has no `node_modules` and no source. The `build` stage installs with `pnpm install --frozen-lockfile`, so the lockfile fixes every dependency version.

The build context includes `e2e/` and `playwright.config.ts`. The root `tsconfig.json` references the e2e project, and `pnpm build` runs `tsc -b`, so the build needs them. The context excludes everything else that is not needed to build (see `.dockerignore`).
