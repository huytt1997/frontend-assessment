# Image viewer: ImagePreview and CanvasImageViewer

Two components for looking at images in more detail than a grid tile allows. Import from the folder, for example `import { ImagePreview } from '@/components/ui/ImagePreview'` or `import { CanvasImageViewer } from '@/components/ui/CanvasImageViewer'`.

The showcase demos `src/pages/showcase/demos/ImagePreviewDemo.tsx` and `CanvasImageViewerDemo.tsx` are deletable examples. Their images are the placeholder SVGs in `public/demo-images/`.

## ImagePreview

A lightbox over a list of images. It is built on `Modal`, so the dialog is labelled by the current image's alt text, focus is trapped while it is open, Escape closes it, and focus returns to the element that opened it.

The parent owns the open index. `index={null}` closes the preview, and changing it is the parent's job through `onIndexChange`.

```tsx
const [index, setIndex] = useState<number | null>(null)

<ImageGrid items={items} onItemClick={setIndex} />
<ImagePreview
  images={items}
  index={index}
  onIndexChange={setIndex}
  onClose={() => setIndex(null)}
/>
```

- **Navigation:** Previous and Next buttons, and the ArrowLeft and ArrowRight keys. Navigation does not wrap: Previous is disabled on the first image and Next on the last.
- **Counter:** "3 of 10" sits in a polite live region, so each change is announced.
- **Zoom:** a "Zoom 2×" toggle with `aria-pressed`. It switches the image between fit and 2×. The enlarged image scrolls; it scales from the top-left corner. Changing the image resets the zoom to fit.
- **Captions:** an optional `caption` per image is shown under the picture.
- **Size:** the dialog uses the `lg` Modal size. The `Size` type has no larger value, so the lightbox is not wider than that.

## CanvasImageViewer

A zoomable, pannable view of one large image, drawn on a `<canvas>`.

```tsx
<CanvasImageViewer
  src="/photos/harbour.jpg"
  alt="Harbour at dusk"
  height={400}
/>
```

Props: `src` and `alt` (required), `height` (CSS pixels, default 400), and `imageSize` (see below).

Controls, all of which give the same result:

| Action       | Pointer                   | Keyboard   | Button   |
| ------------ | ------------------------- | ---------- | -------- |
| Zoom in      | Wheel up over the image   | `+` or `=` | Zoom in  |
| Zoom out     | Wheel down over the image | `-`        | Zoom out |
| Pan          | Drag                      | Arrow keys | (none)   |
| Reset to fit | (none)                    | `0`        | Reset    |

The canvas is focusable (`tabIndex={0}`), named by `alt`, and described by a short usage hint. The zoom level, for example "Zoom 188%", is text in a polite live region, so a screen reader hears each change that a sighted user sees.

Zoom is clamped between 10% and 800%. Each zoom step is 1.25×. Pan steps are 40 CSS pixels.

### States

- **Loading:** a spinner in a frame of the same height.
- **Error:** an error message "Image could not be loaded". Nothing is retried automatically.
- **No canvas support:** a plain `<img>` with the same alt text, without the toolbar.

### Intrinsic size

The browser reports an image's size as `naturalWidth` and `naturalHeight`. An SVG with only a `viewBox` and no `width` or `height` reports 200x150, not its viewBox size. If it were drawn at that size it would be blurry when zoomed. Pass `imageSize` with the real size to draw at that size instead:

```tsx
<CanvasImageViewer
  src="/demo-images/sunset.svg"
  alt="Sunset"
  imageSize={{ width: 400, height: 300 }}
/>
```

Raster images such as JPEG and PNG report their real size, so they do not need `imageSize`.

### Limitations

- No rotation and no pinch zoom. A one-finger drag pans, because the canvas uses pointer events.
- The image is drawn from its loaded size. Very large images are not tiled, so memory use grows with the image.
- Pan has no bounds: the image can be moved fully out of view. Reset to fit recovers it.
- The canvas is redrawn on each change. No measurement justifies optimising this yet (performance.md §1).
