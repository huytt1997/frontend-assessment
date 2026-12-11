import { useEffect, useRef } from 'react'
import { frameImage } from '@/lib/preloadImage'
import { clearFrame, drawFrame } from './drawFrame'
import type { SpinPointerHandlers } from './useSpinPointer'

export type SpinStageProps = SpinPointerHandlers & {
  // Resolved url of the frame to draw, or '' while no frame has loaded.
  src: string
  // Accessible name. A canvas has no alt text, so this becomes its aria-label.
  alt: string
}

// The one canvas on screen. It draws the nearest loaded frame, so a frame that has not arrived
// yet never leaves a blank stage. It is redrawn when the frame changes and when its CSS box
// resizes. touch-pan-y keeps vertical swipes for the page.
export function SpinStage({ src, alt, ...pointer }: SpinStageProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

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
    <canvas
      {...pointer}
      ref={canvasRef}
      role="img"
      aria-label={alt}
      data-frame-url={src || undefined}
      className="aspect-square w-full touch-pan-y rounded-sm bg-muted select-none"
    />
  )
}
