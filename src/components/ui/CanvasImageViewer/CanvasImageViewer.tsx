import { useState } from 'react'
import { ErrorState } from '@/components/ui/ErrorState'
import { Spinner } from '@/components/ui/Spinner'
import { ViewerSurface } from './ViewerSurface'
import { useLoadedImage } from './useLoadedImage'
import type { Size2D } from './viewTransform'

export type CanvasImageViewerProps = {
  src: string
  // Required: the canvas has no content for assistive tech, so alt names it.
  alt: string
  // Height of the viewing area in CSS pixels.
  height?: number
  // Intrinsic size to draw at. Needed for an SVG without width and height, which the browser
  // reports as 200x150 (a raster bitmap, blurry when zoomed). Defaults to the reported size.
  imageSize?: Size2D
}

const DEFAULT_HEIGHT = 400
const LOAD_ERROR_TITLE = 'Image could not be loaded'

// Zoomable, pannable view of one image. Without 2D canvas support it renders a plain img.
export function CanvasImageViewer({
  src,
  alt,
  height = DEFAULT_HEIGHT,
  imageSize,
}: CanvasImageViewerProps) {
  const [supported] = useState(canvasSupported)
  if (!supported) {
    return <img src={src} alt={alt} className="block w-full rounded-md" />
  }
  // Keyed by src, so a new image starts fresh (fit view, no stale load).
  return (
    <LoadedViewer
      key={src}
      src={src}
      alt={alt}
      height={height}
      imageSize={imageSize}
    />
  )
}

function canvasSupported(): boolean {
  return document.createElement('canvas').getContext('2d') !== null
}

type LoadedViewerProps = {
  src: string
  alt: string
  height: number
  imageSize: Size2D | undefined
}

function LoadedViewer({ src, alt, height, imageSize }: LoadedViewerProps) {
  const load = useLoadedImage(src)

  if (load.status === 'loading') {
    return (
      <div
        className="flex items-center justify-center rounded-md bg-muted"
        style={{ height }}
      >
        <Spinner />
      </div>
    )
  }
  if (load.status === 'error') {
    return <ErrorState title={LOAD_ERROR_TITLE} />
  }
  return (
    <ViewerSurface
      image={load.image}
      alt={alt}
      height={height}
      imageSize={imageSize}
    />
  )
}
