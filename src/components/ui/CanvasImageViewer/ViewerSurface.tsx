import { useId, useRef, useState } from 'react'
import { ViewerToolbar } from './ViewerToolbar'
import { useCanvasDraw } from './useCanvasDraw'
import { useElementSize } from './useElementSize'
import { useViewerInput, type ViewUpdate } from './useViewerInput'
import {
  ZOOM_STEP,
  fitToView,
  hasArea,
  zoomAt,
  type Size2D,
  type ViewTransform,
} from './viewTransform'

export type ViewerSurfaceProps = {
  image: HTMLImageElement
  alt: string
  height: number
  imageSize: Size2D | undefined
}

const PERCENT = 100

// Canvas view of a loaded image with a toolbar. The canvas is the picture; the toolbar and the
// keyboard give the same pan and zoom without a pointer.
export function ViewerSurface({
  image,
  alt,
  height,
  imageSize,
}: ViewerSurfaceProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const hintId = useId()
  const view = useElementSize(canvasRef)
  // null means "fit to view". It is stored only after a zoom, pan or reset.
  const [override, setOverride] = useState<ViewTransform | null>(null)
  const size = imageSize ?? {
    width: image.naturalWidth,
    height: image.naturalHeight,
  }

  const fit = hasArea(view) ? fitToView(size, view) : null
  const transform = override ?? fit
  const enabled = transform !== null
  const viewCenter = { x: view.width / 2, y: view.height / 2 }

  const update = (change: ViewUpdate) => {
    setOverride((previous) => {
      const current = previous ?? fit
      return current ? change(current) : null
    })
  }
  const reset = () => {
    setOverride(null)
  }

  useCanvasDraw(canvasRef, image, size, transform, view)
  const input = useViewerInput({
    canvasRef,
    enabled,
    viewCenter,
    update,
    onReset: reset,
  })

  return (
    <div className="flex flex-col gap-3">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={alt}
        aria-describedby={hintId}
        tabIndex={0}
        style={{ height }}
        className="block w-full cursor-grab touch-none rounded-md bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        {...input}
      />
      <p id={hintId} className="text-sm text-muted-foreground">
        Drag or scroll to pan and zoom. Keys: plus and minus zoom, 0 resets,
        arrow keys pan.
      </p>
      <ViewerToolbar
        zoomPercent={transform ? Math.round(transform.scale * PERCENT) : null}
        disabled={!enabled}
        onZoomIn={() => {
          update((current) => zoomAt(current, ZOOM_STEP, viewCenter))
        }}
        onZoomOut={() => {
          update((current) => zoomAt(current, 1 / ZOOM_STEP, viewCenter))
        }}
        onReset={reset}
      />
    </div>
  )
}
