import {
  useEffect,
  useEffectEvent,
  useRef,
  type KeyboardEvent,
  type PointerEvent,
  type RefObject,
} from 'react'
import {
  PAN_STEP_PX,
  ZOOM_STEP,
  panBy,
  zoomAt,
  type ViewTransform,
} from './viewTransform'

export type ViewUpdate = (current: ViewTransform) => ViewTransform

export type ViewerInputOptions = {
  canvasRef: RefObject<HTMLCanvasElement | null>
  enabled: boolean
  // Size of the view in CSS pixels, used to zoom from its center with the keyboard.
  viewCenter: { x: number; y: number }
  // Applies a change to the current transform.
  update: (change: ViewUpdate) => void
  onReset: () => void
}

type Point = { x: number; y: number }

function pointerPoint(
  canvas: HTMLCanvasElement,
  clientX: number,
  clientY: number,
): Point {
  const rect = canvas.getBoundingClientRect()
  return { x: clientX - rect.left, y: clientY - rect.top }
}

// Keyboard, mouse-wheel and drag input for the canvas. Returns the React handlers; the wheel
// listener is attached natively because it must be non-passive to call preventDefault.
export function useViewerInput({
  canvasRef,
  enabled,
  viewCenter,
  update,
  onReset,
}: ViewerInputOptions) {
  const dragFrom = useRef<Point | null>(null)

  const onWheel = useEffectEvent((event: WheelEvent) => {
    const canvas = canvasRef.current
    if (!enabled || !canvas) return
    event.preventDefault()
    const factor = event.deltaY < 0 ? ZOOM_STEP : 1 / ZOOM_STEP
    const point = pointerPoint(canvas, event.clientX, event.clientY)
    update((current) => zoomAt(current, factor, point))
  })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    canvas.addEventListener('wheel', onWheel, { passive: false })
    return () => {
      canvas.removeEventListener('wheel', onWheel)
    }
  }, [canvasRef])

  const onKeyDown = (event: KeyboardEvent<HTMLCanvasElement>) => {
    if (event.key === '0') {
      event.preventDefault()
      onReset()
      return
    }
    if (!enabled) return
    switch (event.key) {
      case '+':
      case '=':
        update((current) => zoomAt(current, ZOOM_STEP, viewCenter))
        break
      case '-':
        update((current) => zoomAt(current, 1 / ZOOM_STEP, viewCenter))
        break
      case 'ArrowLeft':
        update((current) => panBy(current, -PAN_STEP_PX, 0))
        break
      case 'ArrowRight':
        update((current) => panBy(current, PAN_STEP_PX, 0))
        break
      case 'ArrowUp':
        update((current) => panBy(current, 0, -PAN_STEP_PX))
        break
      case 'ArrowDown':
        update((current) => panBy(current, 0, PAN_STEP_PX))
        break
      default:
        return
    }
    event.preventDefault()
  }

  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!enabled) return
    dragFrom.current = { x: event.clientX, y: event.clientY }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const onPointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    const from = dragFrom.current
    if (!from) return
    const dx = event.clientX - from.x
    const dy = event.clientY - from.y
    dragFrom.current = { x: event.clientX, y: event.clientY }
    update((current) => panBy(current, dx, dy))
  }

  const endDrag = () => {
    dragFrom.current = null
  }

  return {
    onKeyDown,
    onPointerDown,
    onPointerMove,
    onPointerUp: endDrag,
    onPointerCancel: endDrag,
  }
}
