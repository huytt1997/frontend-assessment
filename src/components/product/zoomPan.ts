// Pure zoom and pan math for the 360 viewer. The stage transforms its canvas with
// translate(x, y) scale(scale) about the canvas centre, so x and y are measured from the stage
// centre in CSS pixels.

export type ZoomState = { scale: number; x: number; y: number }

export type StageSize = { width: number; height: number }

export const MIN_ZOOM = 1
export const MAX_ZOOM = 4
// Each "Zoom in" button press multiplies the scale by this factor (100, 150, 225, 338, 400%).
export const ZOOM_STEP = 1.5
// Each Ctrl+wheel notch multiplies the scale by this factor.
export const WHEEL_ZOOM_STEP = 1.1
// Each arrow-key press pans the zoomed image by this many pixels.
export const PAN_STEP_PX = 40

export const ZOOM_IDENTITY: ZoomState = { scale: 1, x: 0, y: 0 }

const clamp = (value: number, low: number, high: number) =>
  Math.min(high, Math.max(low, value))

// Translation is limited so the scaled canvas always covers the stage. At MIN_ZOOM the limit is
// zero, which centres the image again.
export function clampToStage(state: ZoomState, stage: StageSize): ZoomState {
  const scale = clamp(state.scale, MIN_ZOOM, MAX_ZOOM)
  const maxX = ((scale - MIN_ZOOM) * stage.width) / 2
  const maxY = ((scale - MIN_ZOOM) * stage.height) / 2
  // `|| 0` turns a clamped -0 into 0, so a centred state equals ZOOM_IDENTITY.
  return {
    scale,
    x: clamp(state.x, -maxX, maxX) || 0,
    y: clamp(state.y, -maxY, maxY) || 0,
  }
}

// Scales by `factor` around `focal` (measured from the stage centre), so the image point under
// the focal point stays under it: t' = f - (f - t) * (s' / s).
export function zoomAround(
  state: ZoomState,
  factor: number,
  focal: { x: number; y: number },
  stage: StageSize,
): ZoomState {
  const scale = clamp(state.scale * factor, MIN_ZOOM, MAX_ZOOM)
  const ratio = scale / state.scale
  return clampToStage(
    {
      scale,
      x: focal.x - (focal.x - state.x) * ratio,
      y: focal.y - (focal.y - state.y) * ratio,
    },
    stage,
  )
}

export function panWithin(
  state: ZoomState,
  dx: number,
  dy: number,
  stage: StageSize,
): ZoomState {
  return clampToStage(
    { scale: state.scale, x: state.x + dx, y: state.y + dy },
    stage,
  )
}

// Whole-percent label for the live region, e.g. 1.5 -> "150%".
export function formatZoom(scale: number): string {
  return `${Math.round(scale * 100)}%`
}

export type Point = { x: number; y: number }

// Stage box in client coordinates. left and top place the stage on the page.
export type StageBox = StageSize & { left: number; top: number }

export const CENTRE: Point = { x: 0, y: 0 }

export function distance(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

// A client point expressed from the stage centre, the frame zoomAround works in.
export function fromCentre(
  box: StageBox,
  clientX: number,
  clientY: number,
): Point {
  return {
    x: clientX - box.left - box.width / 2,
    y: clientY - box.top - box.height / 2,
  }
}

const ARROW_PAN: Partial<Record<string, Point>> = {
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
}

// The zoom that a key press asks for, or null when the key is not a zoom key. Arrows pan only
// while zoomed; at 100% they rotate instead, which the hook handles.
export function keyboardZoom(
  key: string,
  zoom: ZoomState,
  box: StageBox,
): ZoomState | null {
  if (key === '+' || key === '=')
    return zoomAround(zoom, ZOOM_STEP, CENTRE, box)
  if (key === '-') return zoomAround(zoom, 1 / ZOOM_STEP, CENTRE, box)
  if (key === '0') return ZOOM_IDENTITY
  const pan = ARROW_PAN[key]
  if (pan === undefined || zoom.scale <= MIN_ZOOM) return null
  return panWithin(zoom, pan.x * PAN_STEP_PX, pan.y * PAN_STEP_PX, box)
}

// Layout box of the stage. The stage is never transformed; only the canvas inside it is.
export function readStageBox(element: HTMLElement | null): StageBox {
  const rect = element?.getBoundingClientRect()
  return {
    width: rect?.width ?? 0,
    height: rect?.height ?? 0,
    left: rect?.left ?? 0,
    top: rect?.top ?? 0,
  }
}
