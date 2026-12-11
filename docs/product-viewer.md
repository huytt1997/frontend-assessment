# Product viewer

The product detail page at `/products/:productId` shows one product and its 360-degree view.
Source: `src/pages/ProductDetailPage.tsx` and `src/components/product/`.

## Data

- The page reads the product's name, project and status from the catalog query cache
  (`useCachedProduct`). There is no single-product endpoint, so a cold deep link has no
  metadata and shows `Product <id>` with the viewer only. No request is made to look it up.
- The frames come from `GET /api/products/{id}/frames` through `useProductFrames`. The
  response is Zod-validated, sorted by `index`, and its relative image URLs are resolved
  against the API origin. The query never refetches on its own (`staleTime: Infinity`).
- The route id is parsed with Zod (`parseProductId`): trimmed, 1 to 64 characters, no slash.
  An invalid id shows `Product not found` without a request.

## Preloading

- Frames load in list order, starting with frame 0, at most 4 at a time
  (`FRAME_PRELOAD_CONCURRENCY`). Each load resolves after the image is decoded.
- The stage is a single `<canvas>`. It draws, with `drawImage`, the nearest loaded frame to
  the current position, sized to its CSS box times the device pixel ratio so it stays sharp
  when zoomed. Its `data-frame-url` attribute holds the url being drawn. Rotation never waits
  for a download. Until the first frame loads, the stage is empty (a muted background).
  The loaded frame elements are kept in memory for the page's lifetime so they can be drawn
  without a second fetch.
- A counter reads `Loading views N of 36` while frames are pending. Failed frames are
  counted (`N of 36 views could not be loaded`) and `Retry` reloads only those frames.

## Interactions

- Drag: a horizontal drag of 8 px moves one frame. Dragging left advances the angle.
  Vertical movement does not rotate, and the stage uses `touch-pan-y`, so vertical swipes
  still scroll the page.
- Buttons `Rotate left` and `Rotate right` wrap from 0° to 350° and back.
- The slider (`Rotation angle`) takes the keyboard arrows and reaches every frame.
- The readout `NNN°` and the tick rail show the real `angle` of each frame. The active tick
  is in the primary colour.

## States

| State                               | What the page shows                                                            |
| ----------------------------------- | ------------------------------------------------------------------------------ |
| Loading frames                      | The header, and a pulsing placeholder in the viewer section                    |
| Frames error (not 404)              | The header, and an error with `Try again` in the viewer section                |
| Unknown product (404) or invalid id | `Product not found` and `Browse the catalog`                                   |
| No frames                           | `No 360° view is available for this product`                                   |
| Viewer crash                        | `The 360° viewer stopped working` with `Try again`; the rest of the page stays |

The viewer section is wrapped in `ErrorBoundary`, so a render error in the viewer leaves the
header, the back link and the `Product actions` aside on screen.

## Files

- `src/api/product/`: frames fetch, query hook, cache lookup and query keys.
- `src/types/product.ts`: the frames wire schema and the `ProductFrame` type.
- `src/components/product/`: `SpinViewer` and its stage, controls, load status, pointer hook,
  the pure rotation math (`spinMath.ts`) and the preloader hook.
- `src/lib/preloadImage.ts`: loads and decodes one image, and keeps the loaded element for drawing.
- `e2e/product.spec.ts`: end-to-end coverage, run against the mock backend in
  `e2e/support/mockFrames.ts` and `e2e/support/touch.ts`.
