import { useEffect, type RefObject } from 'react'
import type { Size2D, ViewTransform } from './viewTransform'

// Draws `image` at `imageSize` through `transform` (null while the view has no size yet). The
// canvas backing store is sized in device pixels so the image stays sharp on high-DPI screens;
// the ratio is read once per draw.
export function useCanvasDraw(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  image: HTMLImageElement,
  imageSize: Size2D,
  transform: ViewTransform | null,
  view: Size2D,
): void {
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || transform === null) return
    const context = canvas.getContext('2d')
    if (!context) return

    const ratio = window.devicePixelRatio || 1
    // Assigning width or height clears the canvas, so this also clears the previous frame.
    canvas.width = Math.round(view.width * ratio)
    canvas.height = Math.round(view.height * ratio)
    context.setTransform(
      ratio * transform.scale,
      0,
      0,
      ratio * transform.scale,
      ratio * transform.offsetX,
      ratio * transform.offsetY,
    )
    context.drawImage(image, 0, 0, imageSize.width, imageSize.height)
  }, [canvasRef, image, imageSize, transform, view])
}
