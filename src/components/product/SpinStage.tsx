import { useEffect, useId, useRef, type RefObject } from 'react'
import { frameImage } from '@/lib/preloadImage'
import { clearFrame, drawFrame } from './drawFrame'
import type { SpinGestureHandlers } from './useSpinGestures'
import { MIN_ZOOM, type ZoomState } from './zoomPan'

export type SpinStageProps = SpinGestureHandlers & {
  // Resolved url of the frame to draw, or '' while no frame has loaded.
  src: string
  // Accessible name. A canvas has no alt text, so this becomes its aria-label.
  alt: string
  // The untransformed box that clips the canvas. Zoom and pan are measured against it.
  stageRef: RefObject<HTMLDivElement | null>
  zoom: ZoomState
}

// The one canvas on screen is the stage: it draws the nearest loaded frame, so a frame that has
// not arrived yet never leaves a blank stage. It is redrawn when the frame changes and when its
// CSS box resizes. Zoom and pan are a CSS transform on the canvas. At 100% touch-pan-y keeps
// vertical swipes for the page; zoomed, touch-none hands every touch to the viewer.
export function SpinStage({
  src,
  alt,
  stageRef,
  zoom,
  ...gestures
}: SpinStageProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const hintId = useId()
  const zoomed = zoom.scale > MIN_ZOOM

  useEffect(() => {
    const canvas = canvasRef.current
    if (canvas === null) return undefined
    if (src === '') {
      clearFrame(canvas)
      return undefined
    }
    const image = frameImage(src)
    // A frame decoded again on demand is still loading. Until it arrives, the canvas keeps the
    // frame it shows rather than clearing to blank.
    const ready = () => image.complete !== false
    const draw = () => {
      if (ready()) drawFrame(canvas, image)
    }
    if (ready()) draw()
    else image.onload = draw
    const observer =
      typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(draw)
    observer?.observe(canvas)
    return () => {
      observer?.disconnect()
      // A load that lands after the frame changed must not draw the stale frame.
      image.onload = null
    }
  }, [src])

  return (
    <div ref={stageRef} className="overflow-hidden rounded-sm bg-muted">
      <canvas
        {...gestures}
        ref={canvasRef}
        role="img"
        tabIndex={0}
        aria-label={alt}
        aria-describedby={hintId}
        data-frame-url={src || undefined}
        style={{
          transform: `translate(${zoom.x}px, ${zoom.y}px) scale(${zoom.scale})`,
        }}
        className={`aspect-square w-full select-none ${zoomed ? 'touch-none' : 'touch-pan-y'}`}
      />
      <span id={hintId} className="sr-only">
        Plus and minus zoom, 0 resets the zoom. Arrow keys pan when zoomed and
        rotate at 100%.
      </span>
    </div>
  )
}
