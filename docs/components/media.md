# Media: Image

One image component under `src/components/ui/Image/`. Import it from the folder: `import { Image } from '@/components/ui/Image'`.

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

## Tests

jsdom never fires image `load`, so tests call `fireEvent.load` or `fireEvent.error` directly.

Run with `pnpm test:run src/components/ui/Image`.
