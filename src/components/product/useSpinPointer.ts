import { useRef, type PointerEventHandler, type RefObject } from 'react'
import { frameAfterDrag } from './spinMath'
import {
  MIN_ZOOM,
  distance,
  fromCentre,
  panWithin,
  readStageBox,
  zoomAround,
  type Point,
  type ZoomState,
} from './zoomPan'

export type SpinPointerOptions = {
  stageRef: RefObject<HTMLDivElement | null>
  index: number
  count: number
  onIndexChange: (index: number) => void
  zoom: ZoomState
  onZoomChange: (zoom: ZoomState) => void
}

export type SpinPointerHandlers = {
  onPointerDown: PointerEventHandler<HTMLCanvasElement>
  onPointerMove: PointerEventHandler<HTMLCanvasElement>
  onPointerUp: PointerEventHandler<HTMLCanvasElement>
  onPointerCancel: PointerEventHandler<HTMLCanvasElement>
}

type DragGesture = {
  kind: 'drag'
  pointerId: number
  last: Point
  startX: number
  startIndex: number
}
type PinchGesture = {
  kind: 'pinch'
  startDistance: number
  startZoom: ZoomState
}
type Gesture = { kind: 'idle' } | DragGesture | PinchGesture

// Pointer input for the stage. One pointer drags: it rotates at 100% and pans when zoomed. Two
// pointers pinch around their midpoint. Vertical drags at 100% never change the frame, so the
// page keeps its own vertical scrolling.
export function useSpinPointer({
  stageRef,
  index,
  count,
  onIndexChange,
  zoom,
  onZoomChange,
}: SpinPointerOptions): SpinPointerHandlers {
  const pointers = useRef(new Map<number, Point>())
  const gesture = useRef<Gesture>({ kind: 'idle' })
  const zoomed = zoom.scale > MIN_ZOOM

  // Restarts from the pointers still down, so a lifted finger never makes the other one jump.
  const beginGesture = () => {
    const [first, second] = [...pointers.current.entries()]
    if (first !== undefined && second === undefined) {
      const [pointerId, last] = first
      gesture.current = {
        kind: 'drag',
        pointerId,
        last,
        startX: last.x,
        startIndex: index,
      }
    } else if (first !== undefined && second !== undefined) {
      gesture.current = {
        kind: 'pinch',
        startDistance: distance(first[1], second[1]),
        startZoom: zoom,
      }
    } else {
      gesture.current = { kind: 'idle' }
    }
  }

  const moveDrag = (drag: DragGesture, point: Point) => {
    if (zoomed) {
      const dx = point.x - drag.last.x
      const dy = point.y - drag.last.y
      onZoomChange(panWithin(zoom, dx, dy, readStageBox(stageRef.current)))
    } else {
      const next = frameAfterDrag(drag.startIndex, point.x - drag.startX, count)
      if (next !== index) onIndexChange(next)
    }
    gesture.current = { ...drag, last: point }
  }

  const movePinch = (pinch: PinchGesture) => {
    const [first, second] = [...pointers.current.values()]
    if (first === undefined || second === undefined) return
    if (pinch.startDistance === 0) return
    const box = readStageBox(stageRef.current)
    const midpoint = fromCentre(
      box,
      (first.x + second.x) / 2,
      (first.y + second.y) / 2,
    )
    const factor = distance(first, second) / pinch.startDistance
    onZoomChange(zoomAround(pinch.startZoom, factor, midpoint, box))
  }

  const onPointerDown: PointerEventHandler<HTMLCanvasElement> = (event) => {
    pointers.current.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
    })
    capturePointer(event.currentTarget, event.pointerId)
    beginGesture()
  }

  const onPointerMove: PointerEventHandler<HTMLCanvasElement> = (event) => {
    if (!pointers.current.has(event.pointerId)) return
    const point = { x: event.clientX, y: event.clientY }
    pointers.current.set(event.pointerId, point)
    const active = gesture.current
    if (active.kind === 'drag' && active.pointerId === event.pointerId) {
      moveDrag(active, point)
    } else if (active.kind === 'pinch') {
      movePinch(active)
    }
  }

  const onPointerUp: PointerEventHandler<HTMLCanvasElement> = (event) => {
    if (!pointers.current.delete(event.pointerId)) return
    beginGesture()
  }

  // The browser took the gesture over: forget every pointer.
  const onPointerCancel: PointerEventHandler<HTMLCanvasElement> = () => {
    pointers.current.clear()
    gesture.current = { kind: 'idle' }
  }

  return { onPointerDown, onPointerMove, onPointerUp, onPointerCancel }
}

// Keeps the gesture on the stage when the pointer leaves it. jsdom has no pointer capture.
function capturePointer(element: HTMLElement, pointerId: number) {
  if (typeof element.setPointerCapture === 'function') {
    element.setPointerCapture(pointerId)
  }
}
