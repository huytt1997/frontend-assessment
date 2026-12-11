import { useRef, type PointerEvent, type PointerEventHandler } from 'react'
import { frameAfterDrag } from './spinMath'

export type SpinPointerOptions = {
  index: number
  count: number
  onIndexChange: (index: number) => void
}

export type SpinPointerHandlers = {
  onPointerDown: PointerEventHandler<HTMLCanvasElement>
  onPointerMove: PointerEventHandler<HTMLCanvasElement>
  onPointerUp: PointerEventHandler<HTMLCanvasElement>
  onPointerCancel: PointerEventHandler<HTMLCanvasElement>
}

type Drag = { pointerId: number; startX: number; startIndex: number }

// Horizontal drag rotates the product. Vertical movement never changes the frame, so the page
// keeps its own vertical scrolling. The frame is computed from the press point, so a drag
// lands on the same frame however many moves it took.
export function useSpinPointer({
  index,
  count,
  onIndexChange,
}: SpinPointerOptions): SpinPointerHandlers {
  const dragRef = useRef<Drag | null>(null)

  const endDrag = (event: PointerEvent<HTMLCanvasElement>) => {
    if (dragRef.current?.pointerId === event.pointerId) dragRef.current = null
  }

  return {
    onPointerDown: (event) => {
      dragRef.current = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startIndex: index,
      }
      capturePointer(event.currentTarget, event.pointerId)
    },
    onPointerMove: (event) => {
      const drag = dragRef.current
      if (drag === null || drag.pointerId !== event.pointerId) return
      const next = frameAfterDrag(
        drag.startIndex,
        event.clientX - drag.startX,
        count,
      )
      if (next !== index) onIndexChange(next)
    },
    onPointerUp: endDrag,
    onPointerCancel: endDrag,
  }
}

// Keeps the drag on the stage when the pointer leaves it. jsdom has no pointer capture.
function capturePointer(element: HTMLElement, pointerId: number) {
  if (typeof element.setPointerCapture === 'function') {
    element.setPointerCapture(pointerId)
  }
}
