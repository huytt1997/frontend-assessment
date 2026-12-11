# App structure

How the app is wired together: routes, the shared layout, providers, error handling, the showcase and the data example. For the API client itself see [api.md](api.md). For the component library see [components/](components/).

## Folder map

| Path                            | Holds                                                                                                                                |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `src/main.tsx`                  | Mounts `<Root />` in `StrictMode`.                                                                                                   |
| `src/Root.tsx`                  | Checks the environment, then renders the app inside an app-level error boundary.                                                     |
| `src/App.tsx`                   | `AppProviders` around `RouterProvider`.                                                                                              |
| `src/providers/`                | `AppProviders`: the TanStack Query client, the toast provider and the shortcuts provider.                                            |
| `src/routes/`                   | `paths.ts` (URLs), `navItems.ts` (nav links), `routes.tsx` (route table), `router.tsx` (browser router).                             |
| `src/components/layout/`        | `AppLayout` (skip link, header, `MainNav`, `MobileNav`, `RouteFocusManager`, `<main>`, footer).                                      |
| `src/api/`                      | The fetch client, URL building, typed errors, the QueryClient factory, and the demo service. See [api.md](api.md).                   |
| `src/config/`                   | `env.ts`: the Zod-validated `VITE_*` environment.                                                                                    |
| `src/hooks/`                    | Reusable hooks, each with a test file beside it. See [hooks.md](hooks.md).                                                           |
| `src/lib/`                      | Shared utilities: `cn`, `assertNever`, and the `format/`, `file/`, `data/` and `hotkeys/` folders. See [utilities.md](utilities.md). |
| `src/test/`                     | The Vitest setup and the test render helper.                                                                                         |
| `src/components/ErrorBoundary/` | The section error boundary and `describeError`, which logs only names and messages.                                                  |
| `src/pages/`                    | Page components: `HomePage`, `NotFoundPage`, `RouteErrorPage`, `ConfigErrorPage`.                                                    |
| `src/pages/examples/`           | The data example page and the React Hook Form plus Zod example page (demo content).                                                  |
| `src/pages/showcase/`           | The component showcase index and demo page, plus `demos/` (demo content).                                                            |
| `e2e/`                          | Playwright specs and the console-error helper.                                                                                       |

Imports use the `@/` alias, which points at `src/`.

## Routes

`src/routes/routes.tsx` holds the route table. Every page renders inside `AppLayout` through the root route.

| URL                   | Page                |
| --------------------- | ------------------- |
| `/`                   | `HomePage`          |
| `/components`         | `ShowcaseIndexPage` |
| `/components/:demoId` | `ShowcaseDemoPage`  |
| `/examples/data`      | `DataExamplePage`   |
| `/examples/form`      | `FormExamplePage`   |
| any other path        | `NotFoundPage`      |

`paths` in `src/routes/paths.ts` is the single source of URLs. Link targets and route definitions both read from it, and `demoPath(id)` builds a showcase link.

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
- **Section.** `ErrorBoundary` takes a `fallback` that receives `reset`. `ShowcaseDemoPage` wraps each demo in one, keyed by demo id, so a broken demo leaves the page chrome and other demos usable.

The only logs are `console.error` on failures (`ErrorBoundary` and `RouteErrorPage`) and `console.warn` for recoverable degradation: a stored `useLocalStorage` value that is ignored, and a duplicate shortcut combo (`ShortcutsProvider`). Each logs the operation name and the error's name and message, never the error object or the stored payload.

## Async data states

`DataExamplePage` maps `useDemoUsers()` to one of four views: loading (skeletons with `aria-busy` and a screen-reader label), error (`ErrorState` with "Try again" that calls `refetch`), empty (`EmptyState`), and success (a grid of `DemoUserCard`). Cached users stay on screen if a later refetch fails. Copy this pattern for any new data-driven page.

## Showcase

Each reusable component has one deletable usage example in `src/pages/showcase/demos/<Name>Demo.tsx`.

- The file must default-export a component.
- The name must end in `Demo.tsx`. Helper files in that folder must not.
- The route id is the file name in kebab case: `ConfirmDialogDemo.tsx` is served at `/components/confirm-dialog`, and its title is `ConfirmDialog`.
- Demos that need a provider wrap themselves in it. `ToastDemo` does this.
- `demoRegistry.ts` discovers demos with `import.meta.glob`. Each demo loads on demand. A module whose default export is not a function fails its load with an error that names the file. That section then shows an error state with Retry, and the rest of the page keeps working (see [lazy-loading.md](lazy-loading.md)).
- An unknown id shows "Demo not found".

## End-to-end tests

`pnpm test:e2e` runs Playwright (Chromium only) against the production build. The `webServer` entry in `playwright.config.ts` runs `pnpm build` and then `pnpm preview --port 4173 --strictPort`. Set `E2E_PORT` to use another port when a preview is already running. Outside CI an existing server on that port is reused. Specs in `e2e/` fail on any console error or uncaught page error.

If the browser is missing, run `pnpm exec playwright install chromium` once.

Deep links work after a reload because `vite preview` falls back to `index.html`. The Docker image needs its own fallback rule, because its web server does not read `vite preview`.
