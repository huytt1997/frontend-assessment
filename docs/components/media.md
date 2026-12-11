# Media: Image, ImageGrid and useIntersectionObserver

Two image components under `src/components/ui/<Name>/` and one hook in `src/hooks/useIntersectionObserver.ts`. Import from the folder, for example `import { Image } from '@/components/ui/Image'` or `import { ImageGrid } from '@/components/ui/ImageGrid'`.

The showcase demos `src/pages/showcase/demos/ImageDemo.tsx` and `ImageGridDemo.tsx` are deletable examples. Their images are the placeholder SVGs in `public/demo-images/`, which are assets rather than app styling.

## Image

A lazy-loaded `<img>` with a loading overlay and a fallback on error. The frame reserves its aspect ratio before the image loads, so the layout does not shift.

```tsx
<Image src={photo.url} alt={photo.description} aspectRatio="video" />
<Image src={icon.url} alt="" aspectRatio="square" />
```

| Prop                 | Type                                          | Default   | Notes                                                                    |
| -------------------- | --------------------------------------------- | --------- | ------------------------------------------------------------------------ |
| `src`                | `string`                                      | required  | Changing it restarts loading and clears any earlier error.               |
| `alt`                | `string`                                      | required  | Required by the type. Pass `""` for a decorative image.                  |
| `aspectRatio`        | `'square' \| 'video' \| 'portrait' \| 'auto'` | `'video'` | `portrait` is 3:4. `auto` keeps the natural ratio with a minimum height. |
| `fallback`           | `ReactNode`                                   | none      | Replaces the default fallback on error.                                  |
| `onLoad` / `onError` | image event handlers                          | none      | Called before the component updates its own state.                       |

Other `<img>` attributes pass through. The component always sets `loading="lazy"` and `decoding="async"`.

### States

| State   | What renders                                                                                                          |
| ------- | --------------------------------------------------------------------------------------------------------------------- |
| Loading | A pulsing overlay (`aria-hidden`, `data-testid="image-skeleton"`) over the frame. The image is hidden until it loads. |
| Loaded  | The image, `object-cover` in the frame.                                                                               |
| Error   | The `fallback`, or the default: an icon and "Image unavailable" with `role="img"` named by `alt`.                     |

With an empty `alt` the default fallback is `aria-hidden`, so a decorative image that fails is silent for assistive technology. The sighted text stays visible.

The loading overlay is a plain element, not `Skeleton`. `Skeleton` has a fixed height, and `cn` does not merge Tailwind classes, so it cannot fill an aspect-ratio frame.

## ImageGrid

A responsive `ul` of images with loading, empty and optional load-more states.

```tsx
<ImageGrid
  items={photos}
  loading={isPending}
  onItemClick={(index) => openPreview(index)}
  hasMore={hasNextPage}
  loadingMore={isFetchingNextPage}
  onLoadMore={() => void fetchNextPage()}
/>
```

| Prop          | Type                       | Default  | Notes                                                                                    |
| ------------- | -------------------------- | -------- | ---------------------------------------------------------------------------------------- |
| `items`       | `readonly ImageGridItem[]` | required | `ImageGridItem` is `{ id, src, alt, caption? }`. `id` is the React key.                  |
| `loading`     | `boolean`                  | `false`  | Shows six skeleton tiles and sets `aria-busy="true"` on the list.                        |
| `onItemClick` | `(index: number) => void`  | none     | When set, each tile is a `<button>` named by its `alt`. It reports the index in `items`. |
| `hasMore`     | `boolean`                  | `false`  | Shows the load-more sentinel and the "Load more" button.                                 |
| `loadingMore` | `boolean`                  | `false`  | While `true`, nothing requests a page. The button shows a spinner and is disabled.       |
| `onLoadMore`  | `() => void`               | none     | Called when the sentinel scrolls into view, or when the button is pressed.               |

### States

| State   | What renders                                                                                   |
| ------- | ---------------------------------------------------------------------------------------------- |
| Loading | Six skeleton tiles. Load more is hidden.                                                       |
| Empty   | `EmptyState` titled "No images".                                                               |
| Items   | One `<li>` per item. A tile is a `<button>` when `onItemClick` is set, otherwise a `<figure>`. |

### Load more

- With `hasMore`, a sentinel sits below the grid. The observer starts loading 200 px before it reaches the viewport.
- The observer is off while `loadingMore` is `true`, so a sentinel that stays visible cannot request a second page during a load.
- When a page finishes and the sentinel is still visible, the observer runs again and requests the next page. This fills the viewport on tall screens.
- The "Load more" button calls the same handler. It is the fallback for keyboard users and for browsers without `IntersectionObserver`.
- **Caller responsibility.** If a page request fails and `hasMore` stays `true`, the sentinel is observed again and may retry at once. Set `hasMore` to `false`, or stop the automatic retry, when a page fails. The button still works.

## useIntersectionObserver

Reports whether a node is in view. It is in `src/hooks/useIntersectionObserver.ts`, and `ImageGridLoadMore` uses it.

```tsx
const { ref, isIntersecting, entry } = useIntersectionObserver({ rootMargin: '200px', once: true })

<div ref={ref}>{isIntersecting ? 'Visible' : 'Not yet'}</div>
```

| Option       | Type                 | Default | Notes                                                                    |
| ------------ | -------------------- | ------- | ------------------------------------------------------------------------ |
| `root`       | `Element \| null`    | `null`  | The scroll container. `null` means the viewport.                         |
| `rootMargin` | `string`             | `'0px'` | Margin around the root, in CSS pixel syntax.                             |
| `threshold`  | `number \| number[]` | `0`     | Passed to the observer as given.                                         |
| `enabled`    | `boolean`            | `true`  | `false` attaches no observer. The last reported state is kept.           |
| `once`       | `boolean`            | `false` | Disconnects after the first intersection. `isIntersecting` stays `true`. |

Return value: `ref` is a callback ref. Pass it to one element. `isIntersecting` is the latest state. `entry` is the latest `IntersectionObserverEntry`, or `null` before the first callback.

- The observer follows the node. It disconnects when the node changes, when `enabled` becomes `false`, and on unmount.
- **Unsupported environments.** With no `IntersectionObserver` (jsdom, old browsers), `isIntersecting` is `true` and `entry` is `null`, so content still renders.

## Tests

Tests stub the observer with a controllable fake. jsdom never fires image `load`, so tests call `fireEvent.load` or `fireEvent.error` directly. The fake for ImageGrid is `src/components/ui/ImageGrid/intersectionObserverFake.ts`. It is test-only and no production code imports it.

Run with `pnpm test:run src/components/ui/Image src/components/ui/ImageGrid src/hooks/useIntersectionObserver`.
