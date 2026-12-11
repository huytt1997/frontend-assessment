# Catalog page

The catalog is the route `/` (`src/pages/CatalogPage.tsx`). It lists the backend's products newest first, in a window-virtualized grid with infinite scroll, server-side name search and lazy images. Each card links to `/products/<id>`.

## Data flow

- `fetchProductPage` (`src/api/catalog/fetchProductPage.ts`) calls `GET /api/assets` with `limit=48`, and `q` and `cursor` only when they are set. It maps each snake_case item to a camelCase `Product` and resolves the relative image URL with `resolveAssetUrl` (`src/api/assetUrl.ts`).
- The wire shapes are Zod schemas in `src/types/catalog.ts`. A malformed page fails with an `invalid-response` `ApiError`; it never reaches the grid.
- `useProductCatalog(query)` (`src/api/catalog/useProductCatalog.ts`) wraps TanStack Query's `useInfiniteQuery`. The query is part of the cache key (`catalogKeys.list`), so a response for an old search never answers a newer one. Products repeated across pages are kept once.
- Errors from `src/api/` carry the backend `code`, and a 429 carries `retryAfterMs` from `Retry-After`. `retryDelay` waits that long before retrying; other 4xx responses are not retried.

## Search

- The search box (`SearchInput`, label "Search products by name") writes to `?q=` after a 300 ms debounce. Typing does not fill the browser history: the URL is replaced.
- `normalizeSearchQuery` (`src/lib/normalizeSearchQuery.ts`) trims the query and caps it at 100 characters, the backend limit. A longer `?q=` is trimmed before it is sent.
- A search scrolls the page back to the top. Loading `/?q=...` directly prefills the box and sends the same query.

## Grid and infinite scroll

- `CatalogGrid` mounts only the rows near the viewport (`useWindowVirtualRows`, `getVirtualRange` in `src/lib/getVirtualRange.ts`). Padding keeps the full list height, so the grid stays a plain `ul` of cards.
- Layout constants are named in `src/components/catalog/catalogLayout.ts`: the gap, the 64 px caption height, the overscan of 2 rows, and the load-ahead of 3 rows. Columns are 2 below 640 px, 3 below 1024 px, 4 below 1200 px and 6 from 1200 px. Six columns start at 1200 px so a 1440 px screen shows at least 10 whole cards.
- When the rendered range comes within 3 rows of the loaded end, the next page is requested. The trigger stays off while a next-page error is showing, so a failing request is not retried in a loop.

## States

| State                  | What the user sees                                                                                                     |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Loading the first page | A grid of placeholder tiles, announced as "Loading products".                                                          |
| First page failed      | An alert with the message and a "Try again" button. A 429 names the wait: "The server is busy. Retrying in N seconds." |
| No match               | "No products match “q”" with a "Clear search" button.                                                                  |
| Next page failed       | An inline alert, "Couldn't load more products.", with "Try again". Loaded cards stay visible.                          |
| Loading more           | "Loading more products…" under the grid.                                                                               |
| All loaded             | "You've seen all N products".                                                                                          |

The summary above the grid reads "N products" for the whole catalog, or "N results for “q”" while searching.

## Images and cards

- Each card's photo uses `Image` with `loading="lazy"`, so only cards near the viewport request their image.
- A card is a tile with no card background: the square photo sits on the canvas, then a two-line caption (name, then id) over a hairline rule. The accessible name also includes the project.

## Tests

- Unit and integration tests sit beside the code (`src/api/catalog`, `src/components/catalog`, `src/pages/CatalogPage.test.tsx`). `fetch` is stubbed, and the viewport is set in jsdom.
- `e2e/catalog.spec.ts` runs against the production build with the mock backend in `e2e/support/mockBackend.ts`, which serves 150 generated assets.
