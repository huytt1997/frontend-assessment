# Lazy loading

The showcase demos are code-split. Each `src/pages/showcase/demos/*Demo.tsx` file is its own chunk, fetched only when its component page opens. No showcase demo code is in the main bundle. Page routes (`src/routes/routes.tsx`) are still imported eagerly. See "Why pages are not lazy yet" below.

## Chunk size: the main bundle is above 500 kB

Vite prints a chunk-size warning ("Some chunks are larger than 500 kB") on every `pnpm build`. The build still succeeds. The warning is current and has not been silenced. `build.chunkSizeWarningLimit` is deliberately left at its default, so the signal stays visible.

The main entry (`dist/assets/index-*.js`) crossed 500 kB in two steps. The figures are the production `pnpm build` output recorded in each plan's ledger entry:

| Stage                                                             | Main JS                    |
| ----------------------------------------------------------------- | -------------------------- |
| Demos made lazy (plan 15, before its change)                      | 509.77 kB (gzip 156.10 kB) |
| Demos made lazy (plan 15, after its change)                       | 466.43 kB (gzip 144.69 kB) |
| React Hook Form and Zod example added (plan 16, plan 17 baseline) | 519.32 kB (gzip 162.45 kB) |
| Shortcuts provider mounted eagerly (plan 21, current)             | 528.18 kB (gzip 165.45 kB) |

Current state (`pnpm build`): main JS 528.18 kB (gzip 165.45 kB), CSS 25.54 kB (gzip 5.87 kB). The warning is shown.

Why the main chunk is over the limit:

- **React Hook Form and Zod (plan 16).** `FormExamplePage` is a page route, and page routes are imported eagerly by `src/routes/routes.tsx`. So `react-hook-form`, `@hookform/resolvers` and the example's Zod schema join the main entry. Zod also validates `VITE_*` values in `src/config/env.ts`, which runs at start-up, so Zod is in the main entry regardless.
- **Shortcuts provider (plan 21).** `AppProviders` mounts `ShortcutsProvider` on every page, so the help dialog must be available without a round trip. Its `Modal`, focus trap and icon add about 7.7 kB raw (about 2.6 kB gzip) to the main entry.

The trade-off is deliberate. Each option below has a cost:

- Lazy-loading the form example would need page-level lazy routes first. That conflicts with `RouteFocusManager` (see "Why pages are not lazy yet"), so it is not done.
- Lazy-loading the help dialog would add a network round trip before `?` can open it. The dialog must work on every page, so it stays eager.
- Raising the warning limit would hide the signal. It is not done.

If the main bundle becomes a real problem, the first step is page-level lazy routes, which also removes the form example from the main entry.

## Adding a demo

Create `src/pages/showcase/demos/<Name>Demo.tsx` with a default-exported component. The registry (`src/pages/showcase/demoRegistry.ts`) finds it through `import.meta.glob`, derives the id and title from the file name, and loads it on demand. Nothing else needs to change.

A module whose default export is not a component fails its load with an error that names the file. The section then shows the error state with a Retry action, and the rest of the page keeps working.

## LazySection

`src/components/LazySection` loads one section on demand:

- While the import runs, a centered spinner labelled "Loading…" is shown.
- If the import fails, an `ErrorState` is shown inside the section's own error boundary. Sibling sections and the page chrome keep rendering.
- Retry re-creates the lazy import. `React.lazy` caches a rejected import for the life of its wrapper, so retrying the same wrapper can never succeed. `src/lib/lazyWithRetry.ts` returns a fresh wrapper from `retry()`, and `LazySection` swaps it in before resetting the boundary.

Give each `LazySection` a `key` that changes when its loader changes. `ShowcaseDemoPage` uses `key={demo.id}`, so opening another demo shows that demo and not the one loaded before. Without the key, React reuses the previous loaded component.

## Why pages are not lazy yet

Lazy page routes would be the next step, but they conflict with `RouteFocusManager` (`src/components/layout`). After each navigation it reads the new page's `<h1>` to set `document.title`, move focus to `<main>`, and announce the page. If the page is still loading, the `<h1>` is not in the DOM yet. The title stays on the old value and the keyboard walkthrough in `e2e/accessibility.spec.ts` fails.

To enable page-level lazy loading, `RouteFocusManager` must first wait for the new page's heading. Then the route elements can become `<LazySection load={...} />`, keyed per route.

## Testing

- `src/lib/lazyWithRetry.test.tsx`: a rejected factory is re-invoked by `retry()`, and the rejected wrapper is not.
- `src/components/LazySection/LazySection.test.tsx`: fallback then content, recovery on retry, repeated failure, and isolation from siblings.
- `src/pages/showcase/demos.render.test.tsx`: every demo loads and renders.
- `e2e/lazy-loading.spec.ts`: a demo chunk that fails is shown as an error, the rest of the page still works, Retry recovers it, and switching demos shows the new demo.
