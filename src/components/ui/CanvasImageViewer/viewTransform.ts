export type Size2D = { width: number; height: number }

export type ViewTransform = { scale: number; offsetX: number; offsetY: number }

export const MIN_SCALE = 0.1
export const MAX_SCALE = 8
export const ZOOM_STEP = 1.25
export const PAN_STEP_PX = 40

// Contains the image in the view (no cropping) and centers it. Not clamped, so the
// whole image stays visible even when it is far larger than the view.
export function fitToView(image: Size2D, view: Size2D): ViewTransform {
  const scale = Math.min(view.width / image.width, view.height / image.height)
  return {
    scale,
    offsetX: (view.width - image.width * scale) / 2,
    offsetY: (view.height - image.height * scale) / 2,
  }
}

// A view with no width or height cannot be fitted or zoomed, so nothing is drawn.
export function hasArea(view: Size2D): boolean {
  return view.width > 0 && view.height > 0
}

export function clampScale(scale: number): number {
  return Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale))
}

// Multiplies the scale by factor and keeps the view point under the same image pixel.
export function zoomAt(
  transform: ViewTransform,
  factor: number,
  point: { x: number; y: number },
): ViewTransform {
  const scale = clampScale(transform.scale * factor)
  const imageX = (point.x - transform.offsetX) / transform.scale
  const imageY = (point.y - transform.offsetY) / transform.scale
  return {
    scale,
    offsetX: point.x - imageX * scale,
    offsetY: point.y - imageY * scale,
  }
}

export function panBy(
  transform: ViewTransform,
  dx: number,
  dy: number,
): ViewTransform {
  return {
    scale: transform.scale,
    offsetX: transform.offsetX + dx,
    offsetY: transform.offsetY + dy,
  }
}
