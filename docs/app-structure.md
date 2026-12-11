# App structure

How the app is wired together: routes, the shared layout, providers, error handling and the three pages. For the API client itself see [api.md](api.md). For the component library see [components/](components/).

## Folder map

| Path                            | Holds                                                                                                                                |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `src/main.tsx`                  | Mounts `<Root />` in `StrictMode`.                                                                                                   |
| `src/Root.tsx`                  | Checks the environment, then renders the app inside an app-level error boundary.                                                     |
| `src/App.tsx`                   | `AppProviders` around `RouterProvider`.                                                                                              |
| `src/providers/`                | `AppProviders`: the TanStack Query client, the toast provider and the shortcuts provider.                                            |
| `src/routes/`                   | `paths.ts` (URLs), `navItems.ts` (nav links), `routes.tsx` (route table), `router.tsx` (browser router).                             |
| `src/components/layout/`        | `AppLayout` (skip link, header, `MainNav`, `MobileNav`, `RouteFocusManager`, `<main>`, footer).                                      |
| `src/api/`                      | The fetch client, URL building, typed errors, and the QueryClient factory. See [api.md](api.md).                                     |
| `src/config/`                   | `env.ts`: the Zod-validated `VITE_*` environment.                                                                                    |
| `src/hooks/`                    | Reusable hooks, each with a test file beside it. See [hooks.md](hooks.md).                                                           |
| `src/lib/`                      | Shared utilities: `cn`, `assertNever`, and the `format/`, `file/`, `data/` and `hotkeys/` folders. See [utilities.md](utilities.md). |
| `src/test/`                     | The Vitest setup and the test render helper.                                                                                         |
| `src/components/ErrorBoundary/` | The section error boundary and `describeError`, which logs only names and messages.                                                  |
| `src/pages/`                    | The three Phiro pages (`CatalogPage`, `ProductDetailPage`, `JobsPage`) plus `NotFoundPage`, `RouteErrorPage` and `ConfigErrorPage`.  |
| `e2e/`                          | Playwright specs and the console-error helper.                                                                                       |

Imports use the `@/` alias, which points at `src/`.

## Routes

`src/routes/routes.tsx` holds the route table. Every page renders inside `AppLayout` through the root route.

| URL                    | Page                |
| ---------------------- | ------------------- |
| `/`                    | `CatalogPage`       |
| `/products/:productId` | `ProductDetailPage` |
| `/jobs`                | `JobsPage`          |
| any other path         | `NotFoundPage`      |

`paths` in `src/routes/paths.ts` is the single source of URLs. Link targets and route definitions both read from it, and `productPath(id)` builds a product link.

### Adding a page

1. Create `src/pages/<Name>Page.tsx` with a named export.
2. Add a URL to `paths` in `src/routes/paths.ts`.
3. Add a child route in `src/routes/routes.tsx`. Keep the `*` catch-all last.
4. For a top-level link, add an entry to `navItems` in `src/routes/navItems.ts`. Set `end: true` only for the home link.
5. Add a test in `src/pages/pages.test.tsx` that renders the route with `createMemoryRouter(routes, { initialEntries })`.

## Layout and providers

`AppLayout` renders, in order: a `SkipLink` to `#main-content`, the header with the app name from `getEnv().appName`, the desktop `MainNav`, and the `MobileNav` (a menu button that opens the same links on narrow screens). `NavLink` sets `aria-current="page"` on the active link. `RouteFocusManager` runs after each navigation: it sets `document.title` from the page's `<h1>` (also on first load) and moves focus to `<main>`, so screen-reader users hear the new page. The page sits in `<main id="main-content" tabIndex={-1}>`, and the footer follows.

`AppProviders` creates one TanStack Query client per mount with `createQueryClient()`, held in `useState`, so the cache survives re-renders. It wraps `ToastProvider` and then `ShortcutsProvider`, which registers the keyboard shortcuts and the `?` help dialog. Tests can pass their own `queryClient` (for example one with retries off) through the optional `queryClient` prop.

Known limitation: the route `errorElement` (`RouteErrorPage`) sits outside `AppLayout`, so `RouteFocusManager` does not run on the error page and the document title can stay stale there.

## Error handling

Failures are isolated at four levels, from the outermost to the innermost:

- **Environment.** `Root` calls `getEnv()` once. An `EnvConfigError` renders `ConfigErrorPage`, which lists each issue by variable name and rule. Other errors are bugs and are rethrown.
- **App.** `Root` wraps the app in an `ErrorBoundary`. A crash outside the routes shows an `ErrorState` with a retry action, not a blank page.
- **Route.** The root route sets `errorElement: <RouteErrorPage />`. A page that throws shows a message and a link home. It logs the error name and message.
- **Section.** `ErrorBoundary` takes a `fallback` that receives `reset`. Use one around any section that can fail on its own, so the rest of the page stays usable.

The only logs are `console.error` on failures (`ErrorBoundary` and `RouteErrorPage`) and `console.warn` for recoverable degradation: a stored `useLocalStorage` value that is ignored, and a duplicate shortcut combo (`ShortcutsProvider`). Each logs the operation name and the error's name and message, never the error object or the stored payload.

## End-to-end tests

`pnpm test:e2e` runs Playwright (Chromium only) against the production build. The `webServer` entry in `playwright.config.ts` runs `pnpm build` and then `pnpm preview --port 4173 --strictPort`. Set `E2E_PORT` to use another port when a preview is already running. Outside CI an existing server on that port is reused. Specs in `e2e/` fail on any console error or uncaught page error. Every API call goes to the fake origin in `e2e/support/mockBackend.ts`, which serves images and answers any other unmocked call with a 404 recorded in `mock.unhandled`, and the tests assert that list is empty.

If the browser is missing, run `pnpm exec playwright install chromium` once.

Deep links work after a reload because `vite preview` falls back to `index.html`. The Docker image needs its own fallback rule, because its web server does not read `vite preview`.
