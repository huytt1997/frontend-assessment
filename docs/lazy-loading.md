# Lazy loading

No section is code-split yet. Page routes (`src/routes/routes.tsx`) are imported eagerly, and the main entry holds every page. `LazySection` and `lazyWithRetry` are available for any section that is worth splitting out. See "Why pages are not lazy yet" below.

## Chunk size: the main bundle is under 500 kB

Vite prints a chunk-size warning ("Some chunks are larger than 500 kB") on every `pnpm build` when a chunk is above that limit. `build.chunkSizeWarningLimit` is left at its default, so the signal stays visible if a chunk grows past it.

Current state (`pnpm build`, after plan 01 "Phiro shell"): main JS 443.99 kB (gzip 137.91 kB), CSS 32.76 kB (gzip 6.84 kB). The warning is not shown. The fonts are emitted as separate files and downloaded only when a glyph needs them.

If the main bundle grows past the limit, the first step is page-level lazy routes. Raising the warning limit would hide the signal, so it is not done.

## LazySection

`src/components/LazySection` loads one section on demand:

- While the import runs, a centered spinner labelled "Loading…" is shown.
- If the import fails, an `ErrorState` is shown inside the section's own error boundary. Sibling sections and the page chrome keep rendering.
- Retry re-creates the lazy import. `React.lazy` caches a rejected import for the life of its wrapper, so retrying the same wrapper can never succeed. `src/lib/lazyWithRetry.ts` returns a fresh wrapper from `retry()`, and `LazySection` swaps it in before resetting the boundary.

Give each `LazySection` a `key` that changes when its loader changes. Without the key, React reuses the previously loaded component.

## Why pages are not lazy yet

Lazy page routes would be the next step, but they conflict with `RouteFocusManager` (`src/components/layout`). After each navigation it reads the new page's `<h1>` to set `document.title`, move focus to `<main>`, and announce the page. If the page is still loading, the `<h1>` is not in the DOM yet. The title stays on the old value and the keyboard walkthrough in `e2e/accessibility.spec.ts` fails.

To enable page-level lazy loading, `RouteFocusManager` must first wait for the new page's heading. Then the route elements can become `<LazySection load={...} />`, keyed per route.

## Testing

- `src/lib/lazyWithRetry.test.tsx`: a rejected factory is re-invoked by `retry()`, and the rejected wrapper is not.
- `src/components/LazySection/LazySection.test.tsx`: fallback then content, recovery on retry, repeated failure, and isolation from siblings.
